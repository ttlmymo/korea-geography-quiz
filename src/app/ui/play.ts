// 문제 화면(합본 디자인 — docs/REDESIGN_PLAN_2026-11-13.md 3.3): 머리(그만하기 · 과 이름 · n / 전체 · 진행 막대) + 본문.
// 넓은 화면(1024px 이상)은 왼쪽 열(문제 · 단추·판정 · 이번 판의 곳) | 오른쪽 틀 있는 큰 지도(캡션·범례 · 조작 안내),
// 좁은 화면은 문제 줄 → 지도(남은 높이) → 범례 한 줄 → 단추 띠. 판정 글과 [다음]은 단추 자리에 나오고 지도를 덮지 않는다
// (좁은 화면은 단추 띠가 위로 늘어나고 지도 칸이 줄어든다). 같은 DOM 을 CSS 가 두 배치로 놓는다(app.css).
// 답 하나는 core/session 의 step() 으로 판·숙달·오늘 푼 수에 함께 반영하고 곧바로 저장한다(문제마다 저장).
// 지도는 같은 지역이면 그대로 두고 상태만 바꾼다
import { current, isNamed, manualNext, progress, type Answer, type Deck, type Summary } from '../core/deck.ts';
import { get } from '../core/mastery.ts';
import type { Question } from '../core/questions.ts';
import { step } from '../core/session.ts';
import { wrongInfo, type Tap } from '../core/judge.ts';
import { narrowCandidates, pickHintRef, seenInRound } from '../core/hint.ts';
import { loadStories, storyOf } from '../story.ts';
import { arrowOf, moveCursor, startCursor } from '../core/keynav.ts';
import { boxOf, type Box } from '../map/project.ts';
import type { Shapes } from '../map/shapes.ts';
import { createSvgMap, type SvgMap } from '../map/svgmap.ts';
import type { Pad } from '../map/view.ts';
import { L, ctxNamer, enNameOf, mixPre, placeName } from '../text/ui.ts';
import { judgeTyped, letterCount, typeHint } from '../core/typing.ts';
import { fillsOf, type Ctx } from './ctx.ts';
import { track } from '../analytics.ts';
import { devLog } from '../devlog.ts';
import { perf } from '../perf.ts';
import { ICON, esc } from './dom.ts';
import { STAGE_SCALE_MIN, insetPad, shapesOf, wholeView } from './maps.ts';
import { gaArgs } from '../core/units.ts';

export type Slot = 'lesson' | 'other' | 'check' | 'type' | 'named';
export interface PlayEnd { deck: Deck; finished: Summary; newly: string[] }
type Phase = 'ask' | 'met' | 'ok' | 'wrong' | 'dk' | 'fixed' | 'cok' | 'cno' | 'tok' | 'tno';

const AUTO_MS = 900, CHECK_MS = 600, MEET_MS = 700;

/**
 * 곳 이름 HTML(문제 큰 이름·고르기 보기): 영어는 가운뎃점 뒤에 줄바꿈 자리(<wbr>)를 둔다. '·'는 줄을 바꿀 자리가 아니어서
 * 'Yongdam·Myeongam·Sanseong-dong' 이 한 덩어리로 칸을 넘으면 낱말 가운데서 끊겼다(EN_EMD 점검 A). 한국어는 이스케이프만(전과 같음)
 */
const nameHtml = (s: string) => (L.lang === 'en' ? esc(s).replace(/·/g, '·<wbr>') : esc(s));
/**
 * 영어 보기 단추의 긴 이름: 끊을 수 없는 가장 긴 조각(빈칸·가운뎃점에서 나누고 붙임표는 뒤에 붙여 셈 — 'Cheongunhyoja-')이 이 글자 수를 넘으면
 * 좁은 화면에서 글자를 조금 줄인다(app.css .opt.long). 폰 두 칸 보기(안쪽 약 110px)에 16px 로 11자 남짓이 든다
 */
const OPT_LONG = 11;
const optLong = (s: string) => L.lang === 'en' && Math.max(...s.split(/[\s·]+/).flatMap((w) => w.split(/(?<=-)/)).map((x) => x.length)) > OPT_LONG;
/** 넓은 화면 배치(왼쪽 열 | 지도)가 시작되는 폭 — app.css 의 분기와 같다 */
const WIDE_MQ = '(min-width: 1024px)';

export function mountPlay(root: HTMLElement, ctx: Ctx, slot: Slot, onEnd: (e: PlayEnd) => void, onExit: () => void) {
  root.innerHTML = `<div class="play">
    <header class="play-top"><div class="pt-in">
      <button class="pt-exit" type="button" data-pact="exit" aria-label="${esc(L.exitAria)}"><span class="pt-x">${ICON.close}</span><span class="pt-xt" aria-hidden="true">← ${esc(L.exitAria)}</span></button>
      <span class="pt-title"></span><span class="pn num"></span>
      <span class="h-bar pt-bar" aria-hidden="true"><i></i><b></b></span></div></header>
    <div class="play-body">
      <div class="play-left">
        <div class="pl-q"><p class="pl-eye"><span class="pl-mode"></span><span class="pl-title"></span></p><h1 class="play-q" aria-live="polite"></h1><p class="pl-note"></p></div>
        <div class="pl-opts" hidden></div>
        <div class="pl-act" aria-live="polite"></div>
        <section class="pl-list" aria-labelledby="pl-lh"><h2 class="pl-lh" id="pl-lh">${esc(L.sideAria)}</h2><div class="pl-scroll"><ul class="side-list"></ul><div class="pl-conf"></div></div></section>
      </div>
      <div class="play-right">
        <div class="pr-cap"><span class="pr-ct"></span><span class="legend pr-key" role="group" aria-label="${esc(L.legendAria)}"></span></div>
        <div class="play-stage"><div class="play-map" tabindex="0" role="group" aria-label="${esc(L.mapKeys)}"></div><p class="visually-hidden pl-sr" aria-live="polite"></p>
          <button class="map-reset" type="button" data-pact="reset" hidden>${esc(L.resetView)}</button>
          <div class="play-toast" role="status" hidden></div></div>
        <p class="pr-help"><span class="hm">${esc(L.mapHelp[0])}</span><span class="ht">${esc(L.mapHelp[1])}</span></p>
      </div>
    </div>
    <div class="scrim" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="pq">
      <h2 id="pq">${esc(L.exitQ)}</h2><p class="pq-t"></p>
      <div class="row"><button class="btn2 half" type="button" data-pact="stay">${esc(L.stay)}</button><button class="btn half" type="button" data-pact="leave">${esc(L.leave)}</button></div></div></div>
  </div>`;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const ui = {
    play: $<HTMLElement>('.play'), left: $<HTMLElement>('.play-left'),
    barDone: $<HTMLElement>('.pt-bar i'), barNow: $<HTMLElement>('.pt-bar b'), pn: $<HTMLElement>('.pn'), title: $<HTMLElement>('.pt-title'),
    mode: $<HTMLElement>('.pl-mode'), eyeTitle: $<HTMLElement>('.pl-title'), band: $<HTMLElement>('.play-q'), note: $<HTMLElement>('.pl-note'),
    opts: $<HTMLElement>('.pl-opts'), act: $<HTMLElement>('.pl-act'),
    list: $<HTMLElement>('.side-list'), conf: $<HTMLElement>('.pl-conf'), scroll: $<HTMLElement>('.pl-scroll'),
    capTitle: $<HTMLElement>('.pr-ct'), key: $<HTMLElement>('.pr-key'), mapHost: $<HTMLElement>('.play-map'), help: $<HTMLElement>('.pr-help'),
    reset: $<HTMLButtonElement>('.map-reset'), toast: $<HTMLElement>('.play-toast'), scrim: $<HTMLElement>('.scrim'),
  };

  // 쓰기 연습 입력칸(2026-12-22): 판 내내 같은 요소를 둔다 — 문제마다 새로 그리면 초점이 빠져 폰 키보드가 닫혔다 열린다.
  // 판정은 form 의 submit 으로(한글 조합 중 Enter 도 조합을 끝낸 뒤 한 번 들어온다)
  const typeForm = document.createElement('form');
  typeForm.className = 'pl-type';
  typeForm.setAttribute('autocomplete', 'off');
  // name·자리 글에 '이름'을 쓰지 않는다 — 아이폰이 사람 이름 칸으로 보고 연락처 자동 완성 줄을 띄워 키보드 위 한 줄을 더 먹었다(2026-12-22 사용자 폰)
  typeForm.innerHTML = `<input class="pl-in" name="answer" type="text" enterkeyhint="done" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${esc(L.typeAria)}" placeholder="${esc(L.typePh)}"><button class="btn pl-ok" type="submit">${esc(L.typeOk)}</button>`;
  const typeIn = typeForm.querySelector('input') as HTMLInputElement;
  /** 판정한 때 — 조합 끝 Enter 와 이어진 Enter 가 겹쳐 들어와 판정 글을 보기도 전에 넘어가지 않게 */
  let judgedAt = 0;
  const deckOf = (): Deck | null => (slot === 'lesson' ? ctx.lessonDeck : slot === 'other' ? ctx.otherDeck : slot === 'type' ? ctx.typeDeck : slot === 'named' ? ctx.namedDeck : ctx.checkDeck);
  const setDeck = (d: Deck | null) => {
    if (slot === 'lesson') ctx.lessonDeck = d;
    else if (slot === 'other') ctx.otherDeck = d;
    else if (slot === 'type') ctx.typeDeck = d;
    else if (slot === 'named') ctx.namedDeck = d;
    else ctx.checkDeck = d;
  };
  const nm = (id: string) => placeName(ctx.reg, id);
  /** 단원이 섞이는 판(오늘 복습)의 곳 이름: 동은 '종로구 청운효자동'(계획서 N12). 과·단원 판은 동 이름만 */
  const listName = (id: string) => (deckOf()?.kind === 'review' || isNamed(deckOf()?.kind) ? L.fullName(ctx.reg, id) : nm(id));

  let map: SvgMap | null = null;
  let shapes: Shapes | null = null;      // 지금 지도의 칸 모양(섬 상자 자리 고르기에 쓴다)
  let mapRegion: string | null = null;
  let q: Question | null = null;
  let qPos = 0, qTotal = 0;
  let phase: Phase = 'ask';
  let picked: string | null = null;
  // 찾기 힌트(core/hint.ts): 0 = 안 씀, 1 = 기준 칸 + 방향 문장, 2 = 후보 좁히기. 한 번이라도 쓰면 맞혀도 상자를 올리지 않는다(전과 같음)
  let hintLevel = 0;
  let hintText: { clue: string; ref: string } | null = null;
  const hintUsed = () => hintLevel > 0;
  // 키보드 커서 칸(core/keynav.ts): 지도에 초점이 있을 때만 보인다. 문제가 바뀌면 처음 자리로
  let cursor: string | null = null;
  /** 키보드로 만지는 중일 때만 커서(파란 테두리)를 보인다. 손가락·마우스로 눌러 지도에 초점이 간 것만으로는 보이지 않는다 — 정답·표시 칸으로 오해한다(2026-11-23 사용자 지적) */
  let kbd = false;
  let scope: string[] = [];
  let fitBox: Box | null = null;          // 지금 문제의 기본 보기(과·화면 범위)
  let natArea: string | null = null;      // 전국 시·군·구 쓰기 판에서 지금 지역(바뀌면 이름 알림)
  let screenKey: string | null = null;   // 지역 전체를 묻는 판에서 지금 보이는 화면
  let curIsles: string[] = [];           // 지금 문제의 섬 상자 곳(동 단원의 섬)
  let ended: PlayEnd | null = null;
  let timer = 0, toastTimer = 0, token = 0;
  let alive = true;

  function toast(msg: string) {
    ui.toast.textContent = msg;
    ui.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { ui.toast.hidden = true; }, 1800);
  }

  /** 지금 문제의 지도 여백(show 가 문제마다 정한다). 판정 뒤 칸 보이기도 같은 여백을 쓴다 */
  let curPad: Pad = { t: 12, r: 12, b: 12, l: 12 };
  const pad = () => curPad;

  /**
   * 지도 여백과 섬 상자 자리. 판정 글은 지도 밖(왼쪽 열·아래 띠)에 있으니 네 변이 같다(넓은 화면 24, 좁은 화면 12).
   * 섬 상자(인천 먼 섬)가 보이면 고를 칸이 상자 밑에 깔리지 않게 상자 자리와 여백을 고른다(maps.ts insetPad — 둘러보기·쪽 지도와 같은 규칙)
   */
  function placeMap(): Pad {
    const m = matchMedia(WIDE_MQ).matches ? 24 : 12;
    const base: Pad = { t: m, r: m, b: m, l: m };
    return fitBox && shapes ? insetPad(ui.mapHost, shapes, fitBox, scope, base) : base;
  }

  /** 단추 띠가 바뀐 뒤(좁은 화면은 지도 칸 높이가 바뀌고 지도가 스스로 다시 맞춘다) 그 크기로 할 일 */
  function afterLayout(f: () => void) {
    const my = token;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (alive && my === token) f(); }));
  }

  async function ensureMap(region: string) {
    if (map && mapRegion === region) return;
    const s = await shapesOf(ctx, region);
    if (!alive) return;
    map?.destroy();
    ui.mapHost.replaceChildren();
    mapRegion = region;
    shapes = s;
    // 위치 지도(map/locator.ts — 2026-11-15 사용자 지시): 과·화면 범위로 확대한 문제 지도의 귀퉁이에 지역(단원) 전체 모양 + 이번 과·화면.
    // 오른쪽 위는 '⤢ 전체 보기'(.map-reset — 지도 칸 밖 요소) 자리라 쓰지 않는다
    const r = ctx.reg.region(region);
    map = createSvgMap(ui.mapHost, {
      shapes: s, interaction: 'full', contextNames: true, scaleBar: true, scaleMinWidth: STAGE_SCALE_MIN, ctxName: ctxNamer(ctx.reg), insetNote: L.inset, isleNote: L.isles, ...(r?.unit?.far ? { farIsles: r.unit.far } : {}), onTap, onZoomed: (z) => { ui.reset.hidden = !z; }, plateHome: r?.layer === 'sido',
      ...(r ? { locator: { whole: boxOf(wholeView(r).fit), avoid: ['tr'] } } : {}),
    });
  }

  /* ---------- 문제 · 단추·판정 자리 ---------- */

  /** 판 제목: '서울 2과 · 남동쪽' · '서울 전체 연습' · '서울 시험' · '오늘 복습' */
  function boardTitle(d: Deck): string {
    const r = d.region ? ctx.reg.region(d.region) : null;
    const l = r && d.lesson !== null ? ctx.reg.lesson(r.key, d.lesson) : null;
    // 전국 시·군·구 쓰기 연습(지역 없는 쓰기 판, 2026-12-26): '전국 시·군·구 쓰기 연습'
    if (d.kind === 'type' && !r) return `${L.typeNatName} ${L.kind.type}`;
    // 옛 이름·세계유산 찾기: '옛 이름 찾기 · 강원'(지금 문제의 지역 — 어느 지도인지 알려 준다)
    const at = isNamed(d.kind) && q ? ctx.reg.place(q.id)?.region : null;
    if (at) return [L.kind[d.kind], L.region(at), isNamed(d.kind) && L.named[d.kind].asOfShort].filter(Boolean).join(' · ');
    return l ? `${L.region(r!)} ${L.lessonNo(l.no)} · ${L.lesson(l)}` : `${r ? `${L.region(r)} ` : ''}${L.kind[d.kind] ?? ''}`;
  }

  /**
   * 문제: 이름은 큰 글씨, 나머지는 작은 글씨(고르기는 이름 없이 한 문장). 문장은 text/ui.ts 의 promptParts(이어 붙이면 prompt).
   * 큰 이름이 길면(영어) 왼쪽 열 폭에 맞춰 줄인다: --n = 글자 폭 어림(한글 1, 그 밖 0.6 글자)
   */
  function band(): string {
    if (!q) return '';
    const nk = deckOf()?.kind;
    const p = q.named && isNamed(nk) ? { pre: q.named.pre ?? '', big: q.named.name, post: L.named[nk].ask } : L.promptParts(ctx.reg, q.mode, q.id);
    // 오늘 복습(단원이 섞임)의 동 문제는 단원 이름을 앞에 한 번(N12: '종로구 · 청운효자동을 찾아 누르세요'), 일반구 문제는 시 이름('수원시 · 장안구를'),
    // 여러 지역에 같은 이름이 있는 시·군·구는 지역 이름('부산 · 중구를' — E11, 영어 'Busan ·'). 동 단원 이름은 L.unitName(영어 'Jongno-gu ·' — EN_EMD 7.1)
    // 앞 이름 셈은 text/ui.ts mixPre(시험이 두 말 출력을 견준다)
    const unitName = deckOf()?.kind !== 'review' ? undefined : mixPre(ctx.reg, q.id);
    if (unitName) p.pre = p.pre ? `${unitName} · ${p.pre}` : `${unitName} ·`;
    if (!p.big) return `<span class="pq-mid">${esc(p.post)}</span>`;
    const n = [...p.big].reduce((s, ch) => s + (ch.codePointAt(0)! >= 0x1100 ? 1 : 0.6), 0);
    return [p.pre && `<span class="pq-s">${esc(p.pre)}</span>`, `<span class="pq-big" style="--n:${n.toFixed(1)}">${nameHtml(p.big)}</span>`, p.post && `<span class="pq-s">${esc(p.post)}</span>`].filter(Boolean).join(' ');
  }

  /**
   * 오답 위치 글: 정답이나 누른(고른) 곳이 섬 상자에 있으면 방위 문장 대신 정답이 그려진 자리(섬 상자 · 본 지도)를 말한다.
   * 섬 상자는 지리 차례로 놓지만 자리는 실제 방위와 다르다(격자의 '대청면은 백령면에서 남쪽' 이 화면에서는 오른쪽 — E5 검수)
   */
  const whereOf = (where: string, id: string) =>
    curIsles.length && (curIsles.includes(id) || (!!picked && curIsles.includes(picked))) ? L.isleWhere(ctx.reg, id, curIsles.includes(id)) : where;

  /** 맞힌 뒤 [다음]을 눌러야 넘어가는가. 쓰기 연습은 이름을 익히는 판이고 판이 매번 새로라(모든 곳이 '처음 맞힘') 멈추지 않는다 */
  const holdNext = (d: Deck, id: string) => d.kind !== 'type' && manualNext(d, id);
  const nextBtn = () => `<button class="btn pl-next" type="button" data-pact="next">${esc(L.next)}</button>`;
  const title = (t: string) => `<p class="fb-title">${t}</p>`;
  const hintP = (t: string) => `<p class="fb-hint">${esc(t)}</p>`;

  /** 단추·판정 자리: 묻는 동안은 안내 + 단추, 답한 뒤는 판정 글 + [다음] */
  function actHtml(): string {
    if (!q) return '';
    const d = deckOf()!;
    const id = q.id, name = esc(nm(id));
    // 위치 한 줄(영어 화면에는 없음)
    const lineText = L.line(ctx.reg, id);
    // 이름 이야기 한 줄(app/story.ts — 원문 확인한 소개 글의 한 문장): 만나기·고르기 맞음·모르겠어요·고침·손으로 넘기는 맞음 카드에만.
    // 틀린 뒤·자동으로 넘어가는 맞음·시험에는 싣지 않는다(판정 글에 눈이 가게)
    // 옛 이름·세계유산 찾기는 그 이름의 설명을 싣는다
    const storyText = q.named?.story ?? storyOf(id, L.lang);
    const story = storyText ? `<p class="fb-story"><span class="st-tag">${esc(isNamed(d.kind) ? L.named[d.kind].tag : L.storyTag)}</span>${esc(storyText)}</p>` : '';
    const line = lineText ? `<p class="fb-line">${esc(lineText)}</p>` : '';
    if (q.mode === 'meet') {
      if (phase === 'ask') return `${line}${story}${hintP(L.meetAct)}`;
      return `${title(`○ ${name}`)}${line}${story}`;
    }
    if (q.mode === 'type') return typeAct(d, id, line, story);
    if (q.mode === 'choose') {
      // 보기는 읽기 자리(aria-live) 밖의 .pl-opts 에 있다(paintOpts·markOpts). 여기에는 판정 글과 [다음]만
      if (phase === 'ask') return '';
      if (phase === 'cok') return `${title(`○ ${esc(L.right(ctx.reg, id, true))}`)}${line}${story}${nextBtn()}`;
      const t = L.wrong(ctx.reg, wrongInfo(ctx.reg, id, picked!), true);
      return `${title(`✕ ${esc(t.title)}`)}<p class="fb-line">${esc(whereOf(t.where, id))}</p>${hintP(t.act)}${nextBtn()}`;
    }
    if (phase === 'ask') {
      if (d.kind === 'check') return hintP(L.checkNote);
      if (q.pass) return hintP(L.quickNote);
      // 힌트 = 보조 단추(먹 테두리), 모르겠어요 = 밑줄 글자 단추(시안)
      // 힌트 글: 1단계 = 기준 칸에서 본 방향 + 점선 칸 이름, 2단계 = 밝게 남은 칸 안내를 덧붙인다
      const clue = hintText ? `<p class="fb-hint pl-clue">${esc(hintText.clue)}</p>${hintText.ref ? `<p class="fb-note">${esc(hintText.ref)}</p>` : ''}` : '';
      const narrow = hintLevel >= 2 ? `<p class="fb-note">${esc(L.hintNarrow)}</p>` : '';
      const label = hintLevel === 0 ? L.hint : hintLevel === 1 ? L.hintMore : L.hintUsed;
      return `${clue}${narrow}<div class="pl-btns"><button class="btn2 pl-hint" type="button" data-pact="hint" ${hintLevel >= 2 ? 'disabled' : ''}>${esc(label)}</button><button class="btn-text pl-dk" type="button" data-pact="dk">${esc(L.dontKnowBtn)}</button></div>`;
    }
    if (phase === 'tok') return title(`○ ${name}`);
    if (phase === 'tno') return title('✕');
    if (phase === 'ok') {
      if (manualNext(d, id)) return `${title(`○ ${esc(L.right(ctx.reg, id, true))}`)}${line}${d.kind === 'check' ? '' : story}${nextBtn()}`;
      return `${title(`○ ${name}`)}${ctx.settings.autoNext ? `<p class="fb-note">${esc(L.autoNote)}</p>` : nextBtn()}`;
    }
    if (phase === 'wrong') {
      const t = L.wrong(ctx.reg, wrongInfo(ctx.reg, id, picked!), false);
      const tell = q.named && isNamed(d.kind) ? `<p class="fb-line">${esc(L.named[d.kind].tell(q.named.name, nm(id)))}</p>` : '';
      return `${title(`✕ ${esc(t.title)}`)}${tell}<p class="fb-line">${esc(whereOf(t.where, id))}</p>${hintP(`○ ${t.act}`)}`;
    }
    if (phase === 'dk') { const t = L.dontKnow(ctx.reg, id); return `${title(esc(t.title))}${line}${story}${hintP(t.act)}`; }
    if (phase === 'fixed') return `${title(`○ ${esc(L.fixed(ctx.reg, id))}`)}${line}${story}${nextBtn()}`;
    return '';
  }

  /** 쓰기 연습의 단추·판정 자리: 묻는 동안 힌트 · 모르겠어요, 답한 뒤 판정 글(틀림·모르겠어요는 '따라 써 보세요') */
  function typeAct(d: Deck, id: string, line: string, story: string): string {
    const name = esc(nm(id));
    if (phase === 'ask') {
      const clue = hintText ? `<p class="fb-hint pl-clue">${esc(hintText.clue)}</p>` : '';
      const label = hintLevel === 0 ? L.typeHintBtn[0] : hintLevel === 1 ? L.typeHintBtn[1] : L.hintUsed;
      return `${clue}<div class="pl-btns"><button class="btn2 pl-hint" type="button" data-pact="hint" ${hintLevel >= 2 ? 'disabled' : ''}>${esc(label)}</button><button class="btn-text pl-dk" type="button" data-pact="dk">${esc(L.dontKnowBtn)}</button></div>`;
    }
    if (phase === 'ok') {
      if (holdNext(d, id)) return `${title(`○ ${esc(L.right(ctx.reg, id, true))}`)}${line}${story}${nextBtn()}`;
      return `${title(`○ ${name}`)}${ctx.settings.autoNext ? `<p class="fb-note">${esc(L.autoNote)}</p>` : nextBtn()}`;
    }
    if (phase === 'wrong') {
      const t = L.wrong(ctx.reg, wrongInfo(ctx.reg, id, picked!), false);
      return `${title(`✕ ${esc(L.typeWrong(nm(picked!)))}`)}<p class="fb-line">${esc(L.typeTell(nm(id)))}</p><p class="fb-line">${esc(whereOf(t.where, id))}</p>${hintP(L.typeFollow)}`;
    }
    if (phase === 'dk') return `${title(esc(L.dontKnow(ctx.reg, id).title))}${line}${hintP(L.typeFollow)}`;
    if (phase === 'fixed') return `${title(`○ ${esc(L.fixed(ctx.reg, id))}`)}${line}${story}${nextBtn()}`;
    return '';
  }

  /**
   * 고르기 보기: 읽기 자리(.pl-act, aria-live) 밖에 문제마다 한 번 그리고, 답한 뒤에는 다시 그리지 않고 상태만 바꾼다(markOpts).
   * 화면 읽기 프로그램이 보기 넷을 다시 읽지 않고 판정 글만 읽게 한다. data-pact='choose'·1~4 키는 그대로
   */
  function paintOpts() {
    if (q?.mode === 'type') {
      ui.opts.hidden = false;
      ui.opts.classList.add('typing');
      if (typeForm.parentNode !== ui.opts) ui.opts.replaceChildren(typeForm);
      typeIn.value = '';
      typeIn.placeholder = L.typePh;
      typeIn.classList.remove('follow', 'ok');
      // 마우스·키보드 기기(PC)만 입력칸에 바로 초점. 폰은 처음에 키보드가 지도를 가리지 않게 누를 때 연다(2026-12-22 사용자 폰) —
      // 한 번 누른 뒤에는 입력칸이 판 내내 같은 요소라 Enter 로 이어 쓰는 동안 키보드가 그대로 있다
      if (document.activeElement !== typeIn && ui.scrim.hidden && matchMedia('(hover: hover) and (pointer: fine)').matches) typeIn.focus({ preventScroll: true });
      return;
    }
    ui.opts.classList.remove('typing');
    const on = q?.mode === 'choose';
    ui.opts.hidden = !on;
    ui.opts.innerHTML = on
      ? `<div class="opts">${(q!.options ?? []).map((o, i) => `<button class="opt${optLong(nm(o)) ? ' long' : ''}" type="button" data-pact="choose" data-arg="${o}"><span class="k" aria-hidden="true">${i + 1}</span><span class="sym"></span>${nameHtml(nm(o))}</button>`).join('')}</div>`
      : '';
  }

  /** 답한 뒤 보기: 정답 = ○ + 굵은 테두리, 고른 오답 = ✕ + 점선, 나머지 = 흐리게(넓은 화면은 숨김, app.css) — 색 글자 없음 */
  function markOpts() {
    if (!q || q.mode !== 'choose') return;
    for (const b of ui.opts.querySelectorAll<HTMLButtonElement>('.opt')) {
      const o = b.dataset.arg!;
      const c = phase === 'ask' ? '' : o === q.id ? 'ok' : o === picked ? 'no' : 'off';
      b.className = c ? `opt ${c}` : 'opt';
      b.disabled = phase !== 'ask';
      b.querySelector('.sym')!.textContent = c === 'ok' ? '○ ' : c === 'no' ? '✕ ' : '';
    }
  }

  /** 단추·판정 자리의 단추(보기 포함)를 눌러 바뀐 것이면 그 단추의 data-pact. 바뀐 뒤 초점을 둘 곳을 정한다(setAct) */
  let focusFrom: string | null = null;

  function setAct(html: string) {
    ui.act.innerHTML = html;
    // 판정 글이 머무는 상태(.judged): 좁은 화면은 고르기 보기를 접고 낮은 폰은 범례 줄을 접는다.
    // 저절로 곧 넘어가는 상태 — 만나기 직후(0.7초)·시험 판정(0.6초)·자동 넘김을 켠 찾기 정답(0.9초) — 는 빼서 그 사이 배치가 출렁이지 않게
    const autoOk = phase === 'ok' && !!q && ctx.settings.autoNext && !holdNext(deckOf()!, q.id);
    ui.play.classList.toggle('judged', !['ask', 'met', 'tok', 'tno'].includes(phase) && !autoOk);
    paintSide();
    // 단추로 답했으면(키보드 Enter·마우스) 초점을 [다음]으로 — 눌렀던 단추가 지워지거나 막혀 초점이 몸통으로 사라지지 않게.
    // 힌트를 켜면 힌트 단추가 막히므로 '모르겠어요'로. 지도를 눌러 답한 경우는 옮기지 않는다
    if (focusFrom) {
      const to = q?.mode === 'type' && ['ask', 'wrong', 'dk'].includes(phase) ? typeIn : phase !== 'ask' ? ui.act.querySelector<HTMLElement>('[data-pact="next"]') : focusFrom === 'hint' ? ui.act.querySelector<HTMLElement>('[data-pact="dk"]') : null;
      to?.focus({ preventScroll: true });
      focusFrom = null;
    }
    // 넓은 화면에서 왼쪽 열이 창보다 길면(낮은 창의 고르기 판정 등) 열만 스크롤해 [다음]이 보이게. 새 문제는 맨 위부터
    const col = ui.left;
    if (phase === 'ask') col.scrollTop = 0;
    else if (col.scrollHeight > col.clientHeight) {
      const nb = ui.act.querySelector<HTMLElement>('[data-pact="next"]') ?? ui.act.lastElementChild as HTMLElement | null;
      const r = nb?.getBoundingClientRect(), c = col.getBoundingClientRect();
      if (r && r.bottom > c.bottom) col.scrollTop += r.bottom - c.bottom + 8;
    }
  }

  /** 머리: 진행 막대(지난 문제 = 옅은 초록, 지금 문제 = 먹색) · '17 / 19 문제' · 판 제목 */
  function paintTop() {
    const d = deckOf();
    const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
    const done = qTotal ? qPos / qTotal : 0, now = qTotal ? 1 / qTotal : 0;
    ui.barDone.style.width = pct(done);
    ui.barNow.style.left = pct(done);
    ui.barNow.style.width = pct(now);
    ui.pn.innerHTML = `<b>${qPos + 1}</b> / ${qTotal}<span class="pn-u"> ${esc(L.qUnit)}</span>`;
    const t = d ? boardTitle(d) : '';
    ui.title.textContent = t;
    ui.eyeTitle.textContent = t;
    // 이번 판의 곳은 setAct 가 그린다(show 는 paintTop 다음에 setAct 를 부른다)
  }

  /**
   * 이번 판의 곳(넓은 화면 왼쪽 열 아래): 곳마다 ○ 맞힘 / ✕ 헷갈림 / 만남 / 아직 — 기호와 글(색 글자 없음). 지금 묻는 곳은 옅은 노랑 띠 + '지금 문제'.
   * 그리기는 폭과 상관없이 늘 하고 보이기만 CSS 가 정한다(창을 넓히거나 태블릿을 돌려도 비어 보이지 않게).
   * 긴 판(전체 연습·시험 25~31곳)은 목록만 스크롤하고 지금 문제 줄을 따라간다
   */
  function paintSide() {
    const d = deckOf();
    if (!d) return;
    const ids: string[] = [];
    for (const v of d.queue) if (!ids.includes(v.id)) ids.push(v.id);
    const met = new Set(d.queue.slice(0, d.pos).filter((v) => v.mode === 'meet').map((v) => v.id));
    const st = (id: string) => {
      const logs = d.log.filter((x) => x.id === id);
      if (logs.some((x) => x.result !== 'correct' || x.hint)) return ['no', L.st.no];
      if (logs.length) return ['ok', L.st.ok];
      return met.has(id) ? ['met', L.st.met] : ['', L.st.new];
    };
    const pairs: string[] = [];
    for (const x of d.log) if (x.result === 'wrong' && x.tapped) { const k = `${nm(x.id)} ↔ ${nm(x.tapped)}`; if (!pairs.includes(k)) pairs.push(k); }
    // 쓰기 연습·옛 이름 찾기·세계유산 찾기는 이름이 곧 답이라, 아직 답하지 않은 곳과 지금 풀고 있는 곳(다시 낸 문제 포함)의 이름을 가린다
    const hide = (id: string) => (d.kind === 'type' || isNamed(d.kind)) && (!d.log.some((x) => x.id === id) || (q?.id === id && phase === 'ask'));
    ui.list.innerHTML = ids.map((id) => {
      const [c, t] = st(id);
      const now = q?.id === id;
      return `<li class="${c}${now ? ' now' : ''}"${now ? ' aria-current="true"' : ''}>${hide(id) ? `<span class="ln-hid">${esc(L.stHidden)}</span>` : `<span>${esc(listName(id))}</span>`}<span class="ls">${esc(now && phase === 'ask' ? L.stNow : t)}</span></li>`;
    }).join('');
    ui.conf.innerHTML = pairs.length ? `<h3 class="pl-lh">${esc(L.confused)}</h3><ul class="pl-pairs">${pairs.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : '';
    const li = ui.list.querySelector<HTMLElement>('li.now');
    const u = ui.scroll;
    if (li && u.clientHeight) {
      if (li.offsetTop < u.scrollTop) u.scrollTop = li.offsetTop;
      else if (li.offsetTop + li.offsetHeight > u.scrollTop + u.clientHeight) u.scrollTop = li.offsetTop + li.offsetHeight - u.clientHeight;
    }
    fadeSide();
  }

  /** 목록 칸 아래에 더 있으면(.more) 바닥을 흐리게(app.css) — 마지막 줄이 반쯤 잘린 채 멈춘 것처럼 보이지 않게 */
  function fadeSide() {
    const u = ui.scroll;
    u.classList.toggle('more', u.clientHeight > 0 && u.scrollTop + u.clientHeight < u.scrollHeight - 2);
  }
  ui.scroll.addEventListener('scroll', fadeSide, { passive: true });
  const sideRo = typeof ResizeObserver === 'function' ? new ResizeObserver(fadeSide) : null;
  sideRo?.observe(ui.scroll);

  /**
   * 지도 캡션과 범례: 찾기 = 고를 칸, 만나기·고르기 = 테두리 친 칸. 과 판 = 이번 과 아님(오늘 복습 판은 '다른 과' — 머리가 '오늘 복습'이라),
   * 화면을 나눈 넓은 판 = 이번 화면 아님. 물이 있으면 한강
   */
  function paintKey(wide: boolean, split: boolean, review: boolean) {
    if (!q) return;
    ui.capTitle.textContent = L.mapCap(q.mode);
    const items: [string, string][] = [q.mode === 'find' ? ['pick', L.playKey.pick] : ['next', L.playKey.outlined]];
    if (!wide) items.push(['ctx', review ? L.playKey.ctxOther : L.playKey.ctxLesson]);
    else if (split) items.push(['ctx', L.playKey.ctxScreen]);
    if (ui.mapHost.querySelector('.cm-water')) items.push(['water', L.legendRiver]);
    ui.key.innerHTML = items.map(([s, t]) => `<span><i class="sw s-${s}" aria-hidden="true"></i>${esc(t)}</span>`).join('');
  }

  /* ---------- 문제 보이기 ---------- */

  async function show() {
    clearTimeout(timer);
    if (!alive) return;
    const d = deckOf();
    if (!d) return;
    q = current(d);
    if (!q) return finish();
    const my = ++token;
    const t0 = performance.now();
    const p = progress(d);
    qPos = p.n - 1;
    qTotal = p.total;
    phase = 'ask';
    picked = null;
    hintLevel = 0;
    hintText = null;
    cursor = null;
    const place = ctx.reg.place(q.id)!;
    const wide = d.kind === 'mix' || d.kind === 'check' || d.kind === 'type' || (d.kind === 'review' && q.scope === 'wide');
    // 넓은 판은 그곳이 든 화면(경기 북서부 등)만 밝게, 과 판은 그 과만
    const scr = wide ? ctx.reg.screenOf(q.id) : undefined;
    scope = scr ? scr.items : wide ? place.region.items.map((it) => it.id) : place.lesson.items;
    const fit = scr ? scr.fit : wide ? place.region.fit : place.lesson.fit;
    const split = wide && place.region.screens.length > 1;
    const newScreen = split && screenKey !== `${place.region.key}:${scr?.key}`;
    screenKey = wide ? `${place.region.key}:${scr?.key}` : null;
    await ensureMap(place.region.key);
    if (!alive || my !== token || !map) return;
    ui.band.innerHTML = band();
    ui.mode.textContent = L.modeLabel[q.mode] ?? '';
    // 찾기 안내 한 줄(넓은 화면, 묻는 동안만): 소리 내 읽는 자리(aria-live) 밖이라 문제마다 되풀이해 읽히지 않는다
    ui.note.textContent = q.mode === 'find' && d.kind !== 'check' && !q.pass ? L.findNote : q.mode === 'type' ? L.typeNote : '';
    paintTop();
    paintOpts();
    setAct(actHtml());
    map.clearMarks();
    map.setHint(null);
    map.setRef(null);
    map.setCursor(null);
    // 고를 칸 묶음(과·화면)만 밝고 둘레가 굵다. 나머지는 바탕색·옅은 선(지도가 알아서 그린다)
    map.setActive(scope);
    // 섬 상자(동 단원의 섬, 계획서 N8 · E5): 화면·과의 insets. 고를 칸이 모두 섬이면 상자 격자, 일부면 가장자리 줄(map/isles.ts)
    curIsles = (scr ? scr.insets : wide ? wholeView(place.region).isles : place.lesson.insets) ?? [];
    map.setIsles(curIsles);
    // 키보드로 풀고 있으면(지도에 초점) 새 문제의 커서를 바로 보인다
    if (kbd && document.activeElement === ui.mapHost) { cursor = placeCursor(); showCursor(true); }
    // 섬 상자 격자에서는 본 지도를 숨기고 끌기·확대를 막는다 — '끌어서 옮기고, 휠로 확대해요' 안내를 감춘다(자리는 두어 배치가 출렁이지 않게)
    ui.help.classList.toggle('off', map.isIsleGrid());
    // 이번 과 밖에서 이미 칠한 곳은 흐린 이름으로(길잡이). 지역 전체를 묻는 판에는 과 밖이 없다.
    // 길잡이는 칸 안에 들 때만 그린다: 영어는 짧은 이름('Jongno' — 과 카드와 같은 L.short)이라야 휴대폰 칸에 든다(한국어는 그대로)
    const f = fillsOf(ctx.mastery, place.region);
    const guide = L.lang === 'en' ? L.short : L.name;
    map.setDimLabels(wide ? [] : place.region.items.filter((it) => !scope.includes(it.id) && f[it.id] > 0).map((it) => ({ id: it.id, text: guide(it) })));
    paintKey(wide, split, d.kind === 'review' || isNamed(d.kind));
    fitBox = boxOf(fit);
    curPad = placeMap();
    map.setHome(fitBox, curPad, map.isZoomed());
    if (newScreen && scr) toast(L.screenName(L.region(place.region), scr));
    // 전국 시·군·구 쓰기 판: 다른 지역으로 넘어가면 지역 이름을 알린다(화면 알림이 없을 때)
    else if (d.kind === 'type' && !d.region && natArea !== place.region.key) toast(L.region(place.region));
    if (d.kind === 'type' && !d.region) natArea = place.region.key;
    perf('question', performance.now() - t0, place.region.key);
    if (q.mode === 'meet') {
      map.setQuestion(q.id, { breathe: d.pos < 2 });
      map.setLabels([{ id: q.id, text: nm(q.id) }]);
    } else {
      map.setQuestion(q.mode === 'choose' || q.mode === 'type' ? q.id : null);
      map.setLabels([]);
    }
  }

  /* ---------- 답 ---------- */

  function apply(a: Answer) {
    const d = deckOf();
    if (!d) return;
    const before = ctx.mastery;
    const q0 = current(d);
    // 과·복습·전체 연습의 답(설계서 9 practice_answer). 시험은 game_complete 로 몰아서
    if (q0 && d.kind !== 'check') {
      track('practice_answer', {
        mode: q0.mode, ...gaArgs(ctx.reg, ctx.reg.place(q0.id)?.region.key ?? '', true), lesson: d.lesson ?? d.kind,
        correct: a.result === 'correct', hint: a.hint ? hintLevel : 0, box: get(before, q0.id).box,
      });
    }
    const r = step(ctx.reg, d, ctx.mastery, ctx.daily, a, ctx.today(), ctx.dailyEmd);
    setDeck(r.deck);
    ctx.mastery = r.mastery;
    ctx.daily = r.daily;
    ctx.dailyEmd = r.dailyEmd;
    if (r.finished) {
      const ids = d.region && d.lesson !== null ? ctx.reg.lesson(d.region, d.lesson)?.items ?? [] : [];
      ended = { deck: r.deck, finished: r.finished, newly: ids.filter((id) => get(before, id).hi === 0 && get(r.mastery, id).hi > 0) };
    }
    ctx.save();
  }

  function after(ms: number) {
    clearTimeout(timer);
    timer = window.setTimeout(next, ms);
  }

  function next() {
    clearTimeout(timer);
    if (!alive) return;
    if (ended) return finish();
    show();
  }

  function finish() {
    clearTimeout(timer);
    const e = ended;
    if (!e) return;
    ended = null;
    onEnd(e);
  }

  /** 커서 처음 자리: 만나기는 테두리 친 칸, 그 밖은 범위 가운데쯤 */
  const placeCursor = (): string | null => (q?.mode === 'meet' ? q.id : startCursor(ctx.reg, scope));
  /** 커서 칸을 지도에 그리고(초점이 지도에 있을 때만) 읽기 자리에 몇 번째 칸인지 알린다 — 이름은 말하지 않는다(찾기 문제의 답이 되므로) */
  function showCursor(announce: boolean) {
    if (!map) return;
    const on = kbd && document.activeElement === ui.mapHost && !!cursor;
    map.setCursor(on ? cursor : null);
    const sr = root.querySelector<HTMLElement>('.pl-sr');
    if (on && announce && sr) sr.textContent = L.cursorAt(scope.indexOf(cursor!) + 1, scope.length);
  }
  // 초점이 키보드(Tab)로 왔을 때만 커서를 보인다(:focus-visible). 누르기(손가락·마우스)로 온 초점은 커서 없이 둔다
  ui.mapHost.addEventListener('focus', () => {
    try { kbd = ui.mapHost.matches(':focus-visible'); } catch { kbd = false; }
    if (!kbd) return;
    if (!cursor) cursor = placeCursor();
    showCursor(false);
  });
  ui.mapHost.addEventListener('pointerdown', () => { kbd = false; map?.setCursor(null); });
  ui.mapHost.addEventListener('blur', () => map?.setCursor(null));

  /** 판정 뒤 이 칸들이 보이게(좁은 화면은 단추 띠가 늘어 지도 칸이 줄어든 뒤에 잰다) */
  const reveal = (ids: string[]) => afterLayout(() => map?.reveal(ids, pad()));

  function onTap(tap: Tap) {
    if (!q || !map || !ui.scrim.hidden) return;
    // 다음 문제의 지역 지도를 받는 동안은 앞 문제의 지도가 남아 있다: 그 지도의 누름은 답이 아니다
    if (ctx.reg.place(q.id)?.region.key !== mapRegion) return;
    devLog('ans', { q: q.id, mode: q.mode, phase, tap: tap.type === 'cell' ? tap.id : tap.type });
    if (q.mode === 'type') return toast(L.typeUseInput);
    if (tap.type !== 'cell') return toast(L.tap(tap.type));
    const id = tap.id;
    const d = deckOf()!;
    if (phase === 'wrong' || phase === 'dk') {
      if (id === q.id) {
        phase = 'fixed';
        setAct(actHtml());
      } else toast(L.tapMarked);
      return;
    }
    if (phase !== 'ask') return;
    if (q.mode === 'meet') {
      if (id !== q.id) return toast(L.tapOutlined);
      apply({ result: 'correct' });
      phase = 'met';
      map.setQuestion(null);
      map.mark({ ok: q.id, pencil: true });
      setAct(actHtml());
      return after(MEET_MS);
    }
    if (q.mode === 'choose') return toast(L.useOptions);
    const isCheck = d.kind === 'check';
    if (id === q.id) {
      apply({ result: 'correct', hint: hintUsed() });
      map.setHint(null);
      map.setRef(null);
      map.mark({ ok: q.id, pencil: !isCheck });
      if (isCheck) { phase = 'tok'; setAct(actHtml()); return after(CHECK_MS); }
      phase = 'ok';
      const manual = manualNext(deckOf()!, q.id);
      setAct(actHtml());
      reveal([q.id]);
      if (!manual && ctx.settings.autoNext) after(AUTO_MS);
      return;
    }
    picked = id;
    apply({ result: 'wrong', tapped: id, hint: hintUsed() });
    map.setHint(null);
    map.setRef(null);
    if (isCheck) { phase = 'tno'; map.mark({ no: id }); setAct(actHtml()); return after(CHECK_MS); }
    phase = 'wrong';
    map.mark({ ok: q.id, no: id, arrow: true });
    setAct(actHtml());
    reveal([id, q.id]);
  }

  function choose(opt: string) {
    if (!alive || !q || q.mode !== 'choose' || phase !== 'ask' || !map) return;
    if (opt === q.id) {
      apply({ result: 'correct' });
      phase = 'cok';
      map.setQuestion(null);
      map.mark({ ok: q.id, pencil: true });
    } else {
      picked = opt;
      apply({ result: 'wrong', tapped: opt });
      phase = 'cno';
      map.setQuestion(null);
      // 고른 보기가 이번 과 밖이면 지도에 ✕ 칸이 없다: 정답 칸은 '알려 주기'(노랑)로 — 안 주면 맞힌 칸(초록)으로 그린다
      map.mark(scope.includes(opt) ? { ok: q.id, no: opt, arrow: true } : { ok: q.id, tell: true });
    }
    markOpts();
    setAct(actHtml());
    reveal(phase === 'cno' && scope.includes(opt) ? [opt, q.id] : [q.id]);
  }

  /**
   * 쓰기 연습 답(입력칸 submit). 맞음 → 맞힌 칸 + 이름표. 같은 지역의 다른 곳 이름 → 그곳 ✕ + 화살표(범위 밖이면 정답만 알려 주기) 뒤 따라 쓰기.
   * 이 지역에 없는 이름(오타)은 시도로 세지 않는다. 판정 글이 떠 있으면 Enter 는 다음 문제로
   */
  function onTyped() {
    if (!alive || !q || q.mode !== 'type' || !map || !ui.scrim.hidden) return;
    const now = performance.now();
    if (phase === 'ok' || phase === 'fixed') { if (now - judgedAt > 350) next(); return; }
    const r = judgeTyped(ctx.reg, q.id, typeIn.value, enNameOf);
    if (r.type === 'empty') return;
    if (phase === 'wrong' || phase === 'dk') {
      if (r.type !== 'right') { toast(L.typeFollowWrong); typeIn.select(); return; }
      phase = 'fixed';
      judgedAt = now;
      typeIn.classList.replace('follow', 'ok');
      setAct(actHtml());
      return;
    }
    if (phase !== 'ask') return;
    if (r.type === 'unknown') { toast(L.typeUnknown); typeIn.select(); return; }
    judgedAt = now;
    map.setQuestion(null);
    if (r.type === 'right') {
      apply({ result: 'correct', hint: hintUsed() });
      phase = 'ok';
      typeIn.classList.add('ok');
      map.mark({ ok: q.id, pencil: true });
      map.setLabels([{ id: q.id, text: nm(q.id) }]);
      setAct(actHtml());
      reveal([q.id]);
      if (!holdNext(deckOf()!, q.id) && ctx.settings.autoNext) after(AUTO_MS);
      return;
    }
    picked = r.id;
    apply({ result: 'wrong', tapped: r.id, hint: hintUsed() });
    phase = 'wrong';
    const inScope = scope.includes(r.id);
    map.mark(inScope ? { ok: q.id, no: r.id, arrow: true } : { ok: q.id, tell: true });
    map.setLabels(inScope ? [{ id: r.id, text: nm(r.id) }, { id: q.id, text: nm(q.id) }] : [{ id: q.id, text: nm(q.id) }]);
    followMode();
    setAct(actHtml());
    reveal(inScope ? [r.id, q.id] : [q.id]);
  }

  /** 따라 쓰기: 입력칸을 비우고 정답 이름을 흐린 안내 글로(점선 칸) */
  function followMode() {
    typeIn.value = '';
    typeIn.placeholder = q ? nm(q.id) : '';
    typeIn.classList.add('follow');
  }
  typeForm.addEventListener('submit', (e) => { e.preventDefault(); onTyped(); });

  /**
   * 힌트 두 단계(HINT_PLAN 2026-11-16 · core/hint.ts). 1단계: 이미 아는 곳(이번 판에서 본 곳 → 잘 아는 곳 → 같은 과의 곳)을
   * 점선으로 두르고 '정답은 그곳의 ○쪽 옆이에요'. 정답이 섬 상자에 있으면 방향 대신 '따로 그린 섬 상자에 있어요'.
   * 2단계(한 번 더): 정답과 가까운 곳만 밝게 남긴다(범위가 3곳이면 2곳, 2곳 이하면 정답만). 기준을 못 고르면 바로 2단계
   */
  function hint() {
    if (!alive || !q || !map || hintLevel >= 2 || phase !== 'ask') return;
    // 시험과 바로 찾기(q.pass)에는 힌트 단추가 없다. H 키로도 켜지지 않게 같은 조건을 여기서 막는다
    const d = deckOf();
    if (!d || d.kind === 'check' || q.pass) return;
    if (q.mode === 'type') {
      hintLevel++;
      const name = nm(q.id);
      hintText = { clue: L.typeHintText(typeHint(name, hintLevel as 1 | 2, L.lang), letterCount(name)), ref: '' };
      setAct(actHtml());
      return;
    }
    const t = q.id;
    // 옛 이름·세계유산 찾기는 1단계 문장이 지금 이름을 말해 답이 드러나므로 바로 후보 좁히기로
    if (hintLevel === 0 && !q.named) {
      if (curIsles.includes(t)) {
        hintLevel = 1;
        hintText = { clue: L.isleWhere(ctx.reg, t, true), ref: '' };
      } else {
        const ref = pickHintRef(ctx.reg, t, scope, seenInRound(d.queue.slice(0, d.pos), d.log), (id) => get(ctx.mastery, id).box, new Set(curIsles));
        if (ref) {
          hintLevel = 1;
          hintText = L.hintClue(ctx.reg, ref, t);
          map.setRef(ref.ref);
        }
      }
      if (hintLevel === 1) { hintKey(); setAct(actHtml()); return; }
    }
    hintLevel = 2;
    map.setHint(narrowCandidates(ctx.reg, t, scope));
    hintKey();
    setAct(actHtml());
  }

  /** 범례에 힌트 견본을 덧붙인다(기준 칸 점선 · 힌트로 뺀 칸). 문제가 바뀌면 paintKey 가 범례를 새로 쓰므로 지워진다 */
  function hintKey() {
    for (const e of ui.key.querySelectorAll('.k-hint')) e.remove();
    const add = (s: string, t: string) => ui.key.insertAdjacentHTML('beforeend', `<span class="k-hint"><i class="sw s-${s}" aria-hidden="true"></i>${esc(t)}</span>`);
    if (hintLevel >= 1 && hintText?.ref) add('hintref', L.playKey.hintRef);
    if (hintLevel >= 2) add('hintoff', L.playKey.hintOff);
  }

  function dontKnow() {
    if (!alive || !q || !map || phase !== 'ask') return;
    apply({ result: 'dontknow' });
    phase = 'dk';
    map.setHint(null);
    map.setRef(null);
    map.mark({ ok: q.id, blink: true });
    if (q.mode === 'type') { map.setQuestion(null); map.setLabels([{ id: q.id, text: nm(q.id) }]); followMode(); }
    setAct(actHtml());
    reveal([q.id]);
  }

  function askExit() {
    const d = deckOf();
    root.querySelector('.pq-t')!.textContent = d?.kind === 'check' ? L.exitCheck : d?.kind === 'type' ? L.exitType : isNamed(d?.kind) ? L.exitNamed : L.exitSaved;
    ui.scrim.hidden = false;
    (root.querySelector('[data-pact="stay"]') as HTMLElement).focus();
  }

  // 수신기는 공용 #app 에 붙으므로 destroy 에서 꼭 뗀다(안 떼면 끝난 판의 수신기가 다음 판의 누름에 다시 답을 넣는다 — main 때부터 있던 결함)
  const onClick = (e: MouseEvent) => {
    if (!alive) return;
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pact]');
    if (!b) return;
    const a = b.dataset.pact;
    // 단추·판정 자리(보기 포함)의 단추로 바뀌는 것이면 바뀐 뒤 초점을 옮긴다(setAct)
    focusFrom = (ui.act.contains(b) || ui.opts.contains(b)) && a !== 'next' ? a ?? null : null;
    if (a === 'exit') askExit();
    else if (a === 'stay') ui.scrim.hidden = true;
    else if (a === 'leave') { ui.scrim.hidden = true; if (slot === 'check' || slot === 'type' || slot === 'named') setDeck(null); onExit(); }
    else if (a === 'next') next();
    else if (a === 'hint') hint();
    else if (a === 'dk') dontKnow();
    else if (a === 'choose') choose(b.dataset.arg!);
    else if (a === 'reset') map?.resetView();
  };
  root.addEventListener('click', onClick);

  // 지도 칸의 폭이 바뀌면(창 크기·태블릿 회전 — 넓은·좁은 화면 경계를 넘는 것도) 지도 여백(24/12)과 섬 상자 자리를 바로 다시 정한다(다음 문제까지 기다리지 않게).
  // 높이만 바뀌는 것(좁은 화면에서 판정 띠가 늘고 줄 때)은 지도가 스스로 다시 맞추고 상자 자리는 그대로 둔다 — 한 문제 안에서 상자가 옮겨 다니지 않게
  let hostW = 0;
  const hostRo = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    const w = ui.mapHost.clientWidth;
    if (w === hostW) return;
    hostW = w;
    if (!map || !fitBox) return;
    curPad = placeMap();
    map.setPad(curPad, false);
  }) : null;
  hostRo?.observe(ui.mapHost);

  // 폰 키보드(쓰기 연습): 키보드가 덮은 만큼 화면(#app)을 보이는 높이에 맞추고(html.kb), 판 이름·범례 줄은 접는다(app.css).
  // iOS 는 키보드가 떠도 고정 요소의 높이가 그대로라 입력칸·판정 글이 키보드 밑에 깔린다
  const vv = window.visualViewport;
  const onVv = () => {
    if (!vv) return;
    const kb = slot === 'type' && window.innerHeight - vv.height > 120;
    const html = document.documentElement;
    html.classList.toggle('kb', kb);
    if (kb) { html.style.setProperty('--vvh', `${Math.round(vv.height)}px`); html.style.setProperty('--vvt', `${Math.round(vv.offsetTop)}px`); }
  };
  vv?.addEventListener('resize', onVv);
  vv?.addEventListener('scroll', onVv);
  const vvOff = () => {
    vv?.removeEventListener('resize', onVv);
    vv?.removeEventListener('scroll', onVv);
    document.documentElement.classList.remove('kb');
  };

  show();
  // 이름 이야기는 받는 대로 지금 카드에 더한다(받기 전에는 카드가 전과 같다). 묻는 중·판정 뒤 모두 actHtml 이 그린다
  loadStories(ctx.base, () => { if (alive && q) setAct(actHtml()); });

  return {
    /** 키보드(설계서 4.4): Enter·Space 다음, 1~4 보기, H 힌트, Esc 그만하기 */
    key(e: KeyboardEvent): boolean {
      // 쓰기 입력칸의 글쇠는 입력칸 것(Space·Enter·H·숫자를 가로채지 않는다). Esc 만 그만하기
      if (e.target === typeIn) { if (e.key === 'Escape' && ui.scrim.hidden) { askExit(); return true; } return false; }
      if (e.key === 'Escape') { if (ui.scrim.hidden) askExit(); else ui.scrim.hidden = true; return true; }
      if (!ui.scrim.hidden) return false;
      // 지도에 초점: 화살표 = 커서 칸 옮기기, Enter·Space = 커서 칸 누르기(만나기는 테두리 친 칸에서 시작)
      if (document.activeElement === ui.mapHost && q && map) {
        const a = arrowOf(e.key);
        if (a) { kbd = true; cursor = moveCursor(ctx.reg, cursor ?? placeCursor()!, scope, a); showCursor(true); return true; }
        if ((e.key === 'Enter' || e.key === ' ') && !root.querySelector('[data-pact="next"]')) {
          // 커서가 안 보이는 상태(눌러서 초점이 온 뒤)에서는 안 보이는 칸을 답으로 내지 않고, 먼저 커서를 보인다
          if (!kbd) { kbd = true; cursor = placeCursor(); showCursor(true); return true; }
          const id = cursor ?? placeCursor();
          if (id) onTap({ type: 'cell', id });
          return true;
        }
      }
      // 만나기: 단추가 아닌 곳에서 Enter·Space = 테두리 친 칸 누르기(키보드만으로도 만나기가 넘어가게)
      if ((e.key === 'Enter' || e.key === ' ') && q?.mode === 'meet' && phase === 'ask' && !(e.target as HTMLElement)?.closest?.('button, a, input')) { onTap({ type: 'cell', id: q.id }); return true; }
      const nb = root.querySelector<HTMLButtonElement>('[data-pact="next"]');
      if ((e.key === 'Enter' || e.key === ' ') && nb && !(e.target as HTMLElement)?.closest?.('button')) { next(); return true; }
      if (/^[1-4]$/.test(e.key) && q?.mode === 'choose' && phase === 'ask') { const o = q.options?.[Number(e.key) - 1]; if (o) choose(o); return true; }
      if ((e.key === 'h' || e.key === 'H') && q?.mode === 'find') { hint(); return true; }
      return false;
    },
    destroy() {
      alive = false;
      root.removeEventListener('click', onClick);
      clearTimeout(timer);
      clearTimeout(toastTimer);
      hostRo?.disconnect();
      sideRo?.disconnect();
      vvOff();
      map?.destroy();
    },
  };
}
