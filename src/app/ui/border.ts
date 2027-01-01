// 접경지역 찾기 화면(#/border, 2027-01-01 사용자 승인 시안 — docs/border-mockup/border-1.png). 처음 열 때만 받는다(main.ts loadBorder).
// 이름을 대고 하나를 찾는 판이 아니라 한 지도에서 접경지역을 '모두' 찾아 칠하는 판이라 문제 화면(ui/play.ts)과 따로 둔다. 모양은 그 화면의 것을 그대로 쓴다(app.css .play).
// 강원 → 경기 → 인천. 맞히면 칸을 칠하고(맞닿은 곳 진초록 · 지정한 곳 연초록) 이름을 적는다. 틀리면 ✕ 를 보이고 계속 찾는다. 숙달·복습·오늘 푼 수는 바꾸지 않는다
import type { Tap } from '../core/judge.ts';
import { arrowOf, moveCursor, startCursor } from '../core/keynav.ts';
import { BORDER, BORDER_TOTAL, isLast, leftOf, newRound, nextRegion, placeAt, tapPlace, tellPlace, type BorderRound } from '../border.ts';
import { boxOf, project, unionBox, type Box } from '../map/project.ts';
import type { Shapes } from '../map/shapes.ts';
import { createSvgMap, type SvgMap } from '../map/svgmap.ts';
import type { Pad } from '../map/view.ts';
import { L, ctxNamer } from '../text/ui.ts';
import { track } from '../analytics.ts';
import type { Ctx } from './ctx.ts';
import { ICON, esc } from './dom.ts';
import { STAGE_SCALE_MIN, insetPad, shapesOf, wholeView } from './maps.ts';

export { newRound };
export interface BorderHooks { onRound(r: BorderRound): void; onEnd(alone: number, total: number): void; onExit(): void; onFail(): void }

/**
 * 지도에 적는 '북한'의 자리(경도·위도). 지도 자료의 자리는 지역 전체 보기의 위쪽 밖이라 이름이 안 보인다 — 이 판은 어느 쪽이 북한인지가 길잡이라 보이는 땅 안으로 옮긴다.
 * 모양 자료는 다른 화면과 나눠 쓰므로 고치지 않고 이름 목록만 바꾼 사본을 쓴다
 */
const NORTH: Record<string, [number, number]> = { gangwon: [127.72, 38.47], gyeonggi: [126.58, 38.1], incheon: [126.5, 37.9] };
const withNorth = (s: Shapes, key: string): Shapes => {
  const [x, y] = project(...NORTH[key]);
  return { ...s, names: s.names.map((n) => (n.sido === 'kp' ? { ...n, x, y } : n)) };
};

export function mountBorder(root: HTMLElement, ctx: Ctx, first: BorderRound, on: BorderHooks) {
  let round = first;
  let map: SvgMap | null = null;
  let shapes: Shapes | null = null;
  let home: Box | null = null;
  let cells: string[] = [];
  let curPad: Pad = { t: 12, r: 12, b: 12, l: 12 };
  let last: string | null = null;      // 마지막으로 칠하거나 다시 누른 곳(굵은 테두리)
  let wrong: string | null = null;     // 방금 잘못 누른 칸(✕)
  let cursor: string | null = null, kbd = false;
  let alive = true, toastTimer = 0;

  const t = L.border;
  const name = (id: string) => L.name(ctx.reg.place(id)!.item);
  root.innerHTML = `<div class="play brd">
    <header class="play-top"><div class="pt-in">
      <button class="pt-exit" type="button" data-pact="exit" aria-label="${esc(L.exitAria)}"><span class="pt-x">${ICON.close}</span><span class="pt-xt" aria-hidden="true">← ${esc(L.exitAria)}</span></button>
      <span class="pt-title"></span><span class="pn num"></span>
      <span class="h-bar pt-bar" aria-hidden="true"><i></i><b></b></span></div></header>
    <div class="play-body">
      <div class="play-left">
        <div class="pl-q"><p class="pl-eye"><span class="pl-title"></span></p><h1 class="play-q" aria-live="polite"><span class="pq-mid"></span></h1></div>
        <div class="pl-act" aria-live="polite"></div>
      </div>
      <div class="play-right">
        <div class="pr-cap"><span class="legend pr-key" role="group" aria-label="${esc(L.legendAria)}"><span><i class="sw s-touch" aria-hidden="true"></i>${esc(t.touch)}</span><span><i class="sw s-learning" aria-hidden="true"></i>${esc(t.near)}</span></span></div>
        <div class="play-stage"><div class="play-map" tabindex="0" role="group" aria-label="${esc(t.mapKeys)}"></div><p class="visually-hidden pl-sr" aria-live="polite"></p>
          <button class="map-reset" type="button" data-pact="reset" hidden>${esc(L.resetView)}</button>
          <div class="play-toast" role="status" hidden></div></div>
        <p class="pr-help"><span class="hm">${esc(L.mapHelp[0])}</span><span class="ht">${esc(L.mapHelp[1])}</span></p>
      </div>
    </div>
    <div class="scrim" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="pq">
      <h2 id="pq">${esc(L.exitQ)}</h2><p class="pq-t">${esc(t.exit)}</p>
      <div class="row"><button class="btn2 half" type="button" data-pact="stay">${esc(L.stay)}</button><button class="btn half" type="button" data-pact="leave">${esc(L.leave)}</button></div></div></div>
  </div>`;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const ui = {
    barDone: $('.pt-bar i'), pn: $('.pn'), title: $('.pt-title'), eye: $('.pl-title'), ask: $('.pq-mid'), act: $('.pl-act'),
    mapHost: $('.play-map'), sr: $('.pl-sr'), reset: $('.map-reset'), toast: $('.play-toast'), scrim: $('.scrim'),
  };

  function toast(msg: string) {
    ui.toast.textContent = msg;
    ui.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { ui.toast.hidden = true; }, 1800);
  }

  function paintTop() {
    const r = BORDER[round.at], head = `${L.kind.border} · ${L.region(ctx.reg.region(r.key)!)}`;
    ui.title.textContent = ui.eye.textContent = head;
    ui.ask.textContent = t.ask(r.places.length);
    ui.barDone.style.width = `${((round.done.length / BORDER_TOTAL) * 100).toFixed(2)}%`;
    ui.pn.innerHTML = `<b>${round.done.length}</b> / ${BORDER_TOTAL}<span class="pn-u"> ${esc(t.unit)}</span>`;
  }

  /** 단추·판정 띠. 지역을 다 찾으면 '모르겠어요' 대신 [다음] */
  function paintAct(title = '', line = '') {
    const left = leftOf(round).length;
    ui.act.innerHTML = `${title ? `<p class="fb-title">${esc(title)}</p>` : ''}${line ? `<p class="${title ? 'fb-line' : 'fb-hint'}">${esc(line)}</p>` : ''}${left
      ? `<div class="pl-btns"><button class="btn-text pl-dk" type="button" data-pact="dk">${esc(L.dontKnowBtn)}</button></div>`
      : `<button class="btn pl-next" type="button" data-pact="next">${esc(L.next)}</button>`}`;
  }

  function paintMap() {
    if (!map) return;
    const done = BORDER[round.at].places.filter((p) => round.done.includes(p.id));
    map.setFills(Object.fromEntries(done.map((p) => [p.id, p.touch ? 3 : 1])));
    map.setBold(last ? [last] : null);
    map.clearMarks();
    if (wrong) map.mark({ no: wrong });
    map.setLabels([...done.map((p) => p.id), ...(wrong ? [wrong] : [])].map((id) => ({ id, text: L.short(ctx.reg.place(id)!.item) })));
  }

  const placePad = (): Pad => {
    const m = matchMedia('(min-width: 1024px)').matches ? 24 : 12, base: Pad = { t: m, r: m, b: m, l: m };
    return home && shapes ? insetPad(ui.mapHost, shapes, home, cells, base) : base;
  };

  async function show() {
    const at = round.at, key = BORDER[at].key, r = ctx.reg.region(key)!;
    last = wrong = cursor = null;
    paintTop();
    paintAct('', t.hint(leftOf(round).length));
    let s: Shapes;
    try { s = await shapesOf(ctx, key); } catch { if (alive) on.onFail(); return; }
    if (!alive || round.at !== at) return;
    map?.destroy();
    ui.mapHost.replaceChildren();
    ui.reset.hidden = true;
    shapes = s;
    cells = r.items.map((i) => i.id);
    // 인천은 강화도 바로 위에서 보기가 끝나 북한 땅이 안 든다: '북한' 글자가 들 만큼(위도 0.03도) 위로 넓힌다. 강원·경기는 이미 들어 그대로다
    const [nx, ny] = project(NORTH[key][0], NORTH[key][1] + 0.03);
    home = unionBox(boxOf(wholeView(r).fit), [nx, ny, nx, ny]);
    map = createSvgMap(ui.mapHost, {
      shapes: withNorth(s, key), interaction: 'full', contextNames: true, scaleBar: true, scaleMinWidth: STAGE_SCALE_MIN, ctxName: ctxNamer(ctx.reg), insetNote: L.inset, isleNote: L.isles, insetAlways: true,
      onTap, onZoomed: (z) => { ui.reset.hidden = !z; },
    });
    map.setActive(cells);
    map.setHome(home, curPad = placePad());
    paintMap();
  }

  /* ---------- 답 ---------- */

  /** 찾은 곳의 설명: 맞닿은 곳 · 가까워서 지정한 곳(· 새로 들어간 때) */
  const why = (id: string) => { const p = placeAt(round, id)!; return [p.touch ? t.whyTouch : t.whyNear, p.since ? t.since(p.since[0], p.since[1]) : ''].filter(Boolean).join(' '); };

  function found(r: BorderRound, id: string, title: string) {
    round = r;
    last = id;
    wrong = null;
    on.onRound(round);
    paintTop();
    paintAct(title, why(id));
    paintMap();
    if (!leftOf(round).length) ui.act.querySelector<HTMLElement>('.pl-next')?.focus({ preventScroll: true });
    // 키워 둔 채로 알려 준 곳이 화면 밖일 수 있다. 전체를 보고 있으면 그대로 둔다
    requestAnimationFrame(() => requestAnimationFrame(() => { if (alive && map?.isZoomed()) map.reveal([id], curPad); }));
  }

  function onTap(tap: Tap) {
    if (!alive || !ui.scrim.hidden) return;
    if (tap.type !== 'cell') return toast(L.tap(tap.type));
    const id = tap.id, { round: r, result } = tapPlace(round, id);
    if (result !== 'wrong') {
      if (result === 'found') track('practice_answer', { mode: 'find', region: BORDER[round.at].key, lesson: 'border', correct: true, hint: 0 });
      return found(r, id, `○ ${name(id)}`);
    }
    // 다 찾은 뒤에는 더 물을 것이 없다: 다른 칸을 눌러도 틀렸다고 하지 않는다
    if (!leftOf(round).length) return;
    track('practice_answer', { mode: 'find', region: BORDER[round.at].key, lesson: 'border', correct: false, hint: 0 });
    last = null;
    wrong = id;
    paintAct(t.no(name(id)), t.again(leftOf(round).length));
    paintMap();
  }

  function tell() {
    const r = tellPlace(round);
    if (!r || !map) return;
    found(r.round, r.id, L.typeTell(name(r.id)));
  }

  function next() {
    if (!alive || leftOf(round).length) return;
    if (isLast(round)) return on.onEnd(BORDER_TOTAL - round.told.length, BORDER_TOTAL);
    round = nextRegion(round);
    on.onRound(round);
    void show();
  }

  function askExit() {
    ui.scrim.hidden = false;
    $('[data-pact="stay"]').focus();
  }

  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-pact]')?.dataset.pact;
    if (!alive || !a) return;
    if (a === 'exit') askExit();
    else if (a === 'stay') ui.scrim.hidden = true;
    else if (a === 'leave') on.onExit();
    else if (a === 'next') next();
    else if (a === 'dk') tell();
    else if (a === 'reset') map?.resetView(true);
  };
  root.addEventListener('click', onClick);

  /* ---------- 키보드(문제 화면과 같은 규칙 — core/keynav.ts) ---------- */

  function showCursor(say: boolean) {
    const vis = kbd && document.activeElement === ui.mapHost && !!cursor;
    map?.setCursor(vis ? cursor : null);
    if (vis && say) ui.sr.textContent = L.cursorAt(cells.indexOf(cursor!) + 1, cells.length);
  }
  ui.mapHost.addEventListener('focus', () => {
    try { kbd = ui.mapHost.matches(':focus-visible'); } catch { kbd = false; }
    if (!kbd) return;
    cursor ??= startCursor(ctx.reg, cells);
    showCursor(false);
  });
  ui.mapHost.addEventListener('pointerdown', () => { kbd = false; map?.setCursor(null); });
  ui.mapHost.addEventListener('blur', () => map?.setCursor(null));

  // 지도 칸의 폭이 바뀌면(창 크기 · 회전) 섬 상자 자리와 여백을 다시 정한다. 높이만 바뀌는 것은 지도가 스스로 맞춘다(ui/play.ts 와 같다)
  let hostW = 0;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    const w = ui.mapHost.clientWidth;
    if (w === hostW) return;
    hostW = w;
    if (map) map.setPad(curPad = placePad(), false);
  }) : null;
  ro?.observe(ui.mapHost);

  void show();

  return {
    /** 지도에 초점: 화살표 = 칸 옮기기 · Enter·Space = 누르기 / 그 밖: Enter·Space = 다음 · Esc = 그만하기 */
    key(e: KeyboardEvent): boolean {
      if (e.key === 'Escape') { if (ui.scrim.hidden) askExit(); else ui.scrim.hidden = true; return true; }
      if (!ui.scrim.hidden) return false;
      const enter = e.key === 'Enter' || e.key === ' ';
      if (document.activeElement === ui.mapHost && map) {
        const a = arrowOf(e.key);
        if (a) { kbd = true; cursor = moveCursor(ctx.reg, cursor ?? startCursor(ctx.reg, cells)!, cells, a); showCursor(true); return true; }
        if (enter && leftOf(round).length) {
          // 커서가 안 보이는 상태에서는 안 보이는 칸을 답으로 내지 않고, 먼저 커서를 보인다
          if (!kbd) { kbd = true; cursor ??= startCursor(ctx.reg, cells); showCursor(true); return true; }
          if (cursor) onTap({ type: 'cell', id: cursor });
          return true;
        }
      }
      if (enter && !leftOf(round).length && !(e.target as HTMLElement)?.closest?.('button')) { next(); return true; }
      return false;
    },
    destroy() {
      alive = false;
      root.removeEventListener('click', onClick);
      clearTimeout(toastTimer);
      ro?.disconnect();
      map?.destroy();
    },
  };
}
