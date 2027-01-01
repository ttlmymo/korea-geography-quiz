// 기후 그래프 찾기 화면(#/climate, 2027-01-01 사용자 승인 시안 — docs/climate-mockup/climate-1.png). 처음 열 때만 받는다(main.ts loadClimate).
// 문제 화면(ui/play.ts)은 지도를 누르는 판이라 나눠 쓰지 않고, 머리·문제 줄·보기·판정 글의 모양(app.css)만 같이 쓴다.
// 좁은 화면: 문제 → 그래프 → 보기 넷 | 작은 지도 → 모르겠어요. 넓은 화면: 왼쪽 열(문제 · 보기 | 지도) | 오른쪽 그래프.
// 답한 뒤: 보기 자리에 판정 글, 그래프에는 근거가 되는 달의 띠, 지도에는 정답 자리. 숙달·복습·오늘 푼 수는 바꾸지 않는다
import { answer, current, isDone, progress, summary, type Answer, type Deck, type Summary } from '../core/deck.ts';
import type { Question } from '../core/questions.ts';
import { PIN_R, climateQuestions, graphSvg, spreadPins, stationOf, type Station } from '../climate.ts';
import { snapD } from '../map/locator.ts';
import { project } from '../map/project.ts';
import type { Shapes } from '../map/shapes.ts';
import { L } from '../text/ui.ts';
import { track } from '../analytics.ts';
import type { Ctx } from './ctx.ts';
import { ICON, esc } from './dom.ts';
import { KOREA_MAP, shapesOf } from './maps.ts';

export { climateQuestions };
export interface ClimateHooks { onDeck(d: Deck): void; onEnd(s: Summary): void; onExit(): void }

const en = L.lang === 'en';
const nameOf = (s: Station) => (en ? s.en : s.ko);
const optOf = (s: Station) => (en ? s.optEn : s.optKo) ?? nameOf(s);

/** 작은 지도의 범위: 백령도(서) ~ 울릉도(동) · 서귀포(남) ~ 철원(북)이 번호 동그라미까지 들어온다 */
const [X0, Y0] = project(124.35, 38.65), [X1, Y1] = project(131.5, 32.55);

export function mountClimate(root: HTMLElement, ctx: Ctx, first: Deck, on: ClimateHooks) {
  let deck = first;
  let q: Question | null = null;
  let picked: string | null = null;
  let judged = false;
  let shapes: Shapes | null = null;
  let alive = true;

  const t = L.climate;
  const head = `${L.kind.climate} · ${t.span}`;
  root.innerHTML = `<div class="play clim">
    <header class="play-top"><div class="pt-in">
      <button class="pt-exit" type="button" data-pact="exit" aria-label="${esc(L.exitAria)}"><span class="pt-x">${ICON.close}</span><span class="pt-xt" aria-hidden="true">← ${esc(L.exitAria)}</span></button>
      <span class="pt-title">${esc(head)}</span><span class="pn num"></span>
      <span class="h-bar pt-bar" aria-hidden="true"><i></i><b></b></span></div></header>
    <div class="cl-body">
      <div class="pl-q"><p class="pl-eye">${esc(head)}</p><h1 class="play-q"><span class="pq-mid">${esc(t.ask)}</span></h1></div>
      <div class="cl-graph"><div class="cl-svg"></div><div class="cl-table visually-hidden"></div>
        <p class="cl-key" aria-hidden="true"><span><i class="ck-rain"></i>${esc(t.keyRain)}</span><span><i class="ck-temp"></i>${esc(t.keyTemp)}</span></p></div>
      <div class="cl-ans"><div class="cl-row">
        <div class="cl-side"><div class="opts" role="group" aria-label="${esc(t.opts)}"></div><div class="cl-fb" aria-live="polite"></div></div>
        <div class="cl-map" role="img" aria-label="${esc(t.map)}" hidden></div></div>
        <div class="cl-act"></div></div>
    </div>
    <div class="scrim" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="pq">
      <h2 id="pq">${esc(L.exitQ)}</h2><p class="pq-t">${esc(L.exitNamed)}</p>
      <div class="row"><button class="btn2 half" type="button" data-pact="stay">${esc(L.stay)}</button><button class="btn half" type="button" data-pact="leave">${esc(L.leave)}</button></div></div></div>
  </div>`;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const ui = {
    play: $('.play'), body: $('.cl-body'), barDone: $('.pt-bar i'), barNow: $('.pt-bar b'), pn: $('.pn'),
    graph: $('.cl-graph'), svg: $('.cl-svg'), table: $('.cl-table'), ans: $('.cl-ans'), opts: $('.opts'), fb: $('.cl-fb'), map: $('.cl-map'), row: $('.cl-row'), act: $('.cl-act'), scrim: $('.scrim'),
  };

  /* ---------- 그리기 ---------- */

  function paintGraph() {
    if (!q) return;
    const w = ui.svg.clientWidth;
    if (!w) return;
    // 두 단(넓은 화면 · 눕힌 폰)은 남은 높이에 맞추고, 한 단은 폰 214(낮은 폰은 줄여 보기 넷이 한 화면에 들게) · 태블릿 300
    const two = getComputedStyle(ui.body).getPropertyValue('--cols').trim() === '2';
    const h = two ? Math.round(Math.max(170, Math.min(ui.svg.clientHeight, w * 0.64, 480))) : w > 520 ? 300 : Math.max(170, Math.min(214, 214 - (720 - window.innerHeight)));
    ui.svg.innerHTML = graphSvg(stationOf(q.id), w, h, t.graph, { fs: two && w > 520 ? 16 : 14, mark: judged ? stationOf(q.id).mark : [] });
  }

  /** 화면 읽기 프로그램에는 그래프 대신 달마다 값을 적은 표를 준다 */
  function paintTable(s: Station) {
    ui.table.innerHTML = `<table><caption>${esc(t.table)}</caption><thead><tr>${t.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.temp.map((v, i) => `<tr><th scope="row">${esc(t.month(i + 1))}</th><td>${v.toFixed(1)}</td><td>${s.rain[i].toFixed(1)}</td></tr>`).join('')}</tbody></table>`;
  }

  let land = { w: 0, far: '', out: '', cells: '' };
  function paintMap() {
    if (!q || !shapes) return;
    ui.map.hidden = false;
    const w = Math.round(Math.min(ui.row.clientWidth * 0.44, 220));
    if (w < 60) return;
    const k = w / (X1 - X0), h = Math.round((Y1 - Y0) * k);
    if (land.w !== w) {
      const f = { w, h, k, x0: X0, y0: Y0, ox: 0, oy: 0 };
      land = { w, far: snapD(shapes.farRings, f, true), out: snapD(shapes.outRings, f, true), cells: shapes.ids.map((id) => `<path d="${snapD(shapes!.cells.get(id)!.rings, f, true)}"/>`).join('') };
    }
    const ids = q.options!;
    const at = spreadPins(ids.map((id) => { const s = stationOf(id), [x, y] = project(s.lon, s.lat); return [(x - X0) * k, (y - Y0) * k] as [number, number]; }), w, h);
    const sym = (x: number, y: number, c: string, text: string) => `<circle class="${c}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${PIN_R}"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle">${text}</text>`;
    const pins = ids.map((id, i) => {
      const [x, y] = at[i];
      if (!judged) return [1, sym(x, y, 'cp', String(i + 1))] as const;
      if (id === q!.id) return [3, sym(x, y, 'cp ok', '○')] as const;
      if (id === picked) return [2, sym(x, y, 'cp no', '✕')] as const;
      return [0, `<circle class="cp off" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`] as const;
    }).sort((a, b) => a[0] - b[0]).map((p) => p[1]).join('');
    ui.map.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g class="cm-out"><path d="${land.far}"/><path d="${land.out}"/></g><g class="cm-land">${land.cells}</g>${pins}</svg>`;
  }

  function paintTop() {
    const p = progress(deck), pct = (v: number) => `${(v * 100).toFixed(2)}%`;
    ui.barDone.style.width = ui.barNow.style.left = pct((p.n - 1) / p.total);
    ui.barNow.style.width = pct(1 / p.total);
    ui.pn.innerHTML = `<b>${p.n}</b> / ${p.total}<span class="pn-u"> ${esc(L.qUnit)}</span>`;
  }

  function show() {
    q = current(deck);
    if (!q) return;
    picked = null;
    judged = false;
    ui.play.classList.remove('judged');
    paintTop();
    ui.opts.hidden = false;
    ui.opts.innerHTML = q.options!.map((id, i) => `<button class="opt" type="button" data-pact="choose" data-arg="${id}"><span class="k" aria-hidden="true">${i + 1}</span>${esc(optOf(stationOf(id)))}</button>`).join('');
    ui.fb.innerHTML = '';
    ui.act.innerHTML = `<button class="btn-text pl-dk" type="button" data-pact="dk">${esc(L.dontKnowBtn)}</button>`;
    paintTable(stationOf(q.id));
    paintGraph();
    paintMap();
    ui.body.scrollTop = ui.ans.scrollTop = 0;
  }

  /* ---------- 답 ---------- */

  function judge(a: Answer) {
    if (!alive || !q || judged || !ui.scrim.hidden) return;
    const s = stationOf(q.id), ok = a.result === 'correct';
    judged = true;
    picked = a.tapped ?? null;
    track('practice_answer', { mode: 'choose', region: 'korea', lesson: 'climate', correct: ok, hint: 0 });
    deck = answer(deck, a);
    on.onDeck(deck);
    const at = en ? s.atEn : s.atKo;
    // 시·도 이름이 곧 정답인 곳(서울·부산)은 영어 행정구역 줄을 비운다
    const title = ok ? `○ ${nameOf(s)}` : picked ? `✕ ${t.picked(nameOf(stationOf(picked)))}` : t.tell(nameOf(s));
    ui.play.classList.add('judged');
    ui.opts.hidden = true;
    ui.fb.innerHTML = `<p class="fb-title">${esc(title)}</p>${!ok && picked ? `<p class="fb-line"><b>${esc(t.tell(nameOf(s)))}</b></p>` : ''}${at ? `<p class="fb-line">${esc(at)}</p>` : ''}<p class="fb-story"><span class="st-tag">${esc(t.tag)}</span>${esc(en ? s.storyEn : s.storyKo)}</p>`;
    ui.act.innerHTML = `<button class="btn pl-next" type="button" data-pact="next">${esc(L.next)}</button>`;
    paintGraph();
    paintMap();
    const next = ui.act.querySelector<HTMLElement>('.pl-next')!;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  }

  const choose = (id: string) => judge(id === q?.id ? { result: 'correct' } : { result: 'wrong', tapped: id });

  function next() {
    if (!alive || !judged) return;
    if (isDone(deck)) return on.onEnd(summary(deck));
    show();
  }

  function askExit() {
    ui.scrim.hidden = false;
    $('[data-pact="stay"]').focus();
  }

  const onClick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pact]');
    if (!alive || !b) return;
    const a = b.dataset.pact;
    if (a === 'exit') askExit();
    else if (a === 'stay') ui.scrim.hidden = true;
    else if (a === 'leave') on.onExit();
    else if (a === 'next') next();
    else if (a === 'dk') judge({ result: 'dontknow' });
    else if (a === 'choose') choose(b.dataset.arg!);
  };
  root.addEventListener('click', onClick);

  // 폭·높이가 바뀌면(창 크기 · 회전) 그래프와 지도를 그 크기로 다시 그린다
  let box = '';
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    const b = `${ui.body.clientWidth}x${ui.body.clientHeight}`;
    if (b === box) return;
    box = b;
    paintGraph();
    paintMap();
  }) : null;
  ro?.observe(ui.body);

  show();
  // 작은 지도는 받는 대로 그린다. 받지 못하면 지도 자리를 비운다(보기 이름만으로도 풀 수 있다)
  shapesOf(ctx, KOREA_MAP).then((s) => { if (!alive) return; shapes = s; paintMap(); }, () => {});

  return {
    /** 1~4 보기 · Enter·Space 다음 · Esc 그만하기 */
    key(e: KeyboardEvent): boolean {
      if (e.key === 'Escape') { if (ui.scrim.hidden) askExit(); else ui.scrim.hidden = true; return true; }
      if (!ui.scrim.hidden) return false;
      if ((e.key === 'Enter' || e.key === ' ') && judged && !(e.target as HTMLElement)?.closest?.('button')) { next(); return true; }
      if (/^[1-4]$/.test(e.key) && !judged) { const o = q?.options?.[Number(e.key) - 1]; if (o) choose(o); return true; }
      return false;
    },
    destroy() {
      alive = false;
      root.removeEventListener('click', onClick);
      ro?.disconnect();
    },
  };
}
