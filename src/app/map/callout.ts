// 확대 상자와 잇는 선(전국 지도의 울릉도·독도 — 2027-01-02 사용자 지시): 지도에서 아주 작은 섬에 작은 네모를 두르고, 크게 옮겨 그린 상자까지 선으로 잇는다.
// 이 파일은 순수 함수만 둔다(그리기는 svgmap setCallout). 섬 상자(isles.ts)·확대 상자(zoombox.ts)와 달리 본 지도의 섬도 그대로 남는다(실제 자리를 알 수 있게)
import type { Box } from './project.ts';
import type { Size } from './view.ts';

/** at = 섬의 경도·위도 범위 [서, 남, 동, 북], w·h·d = 상자 그림(긴 변 1000) */
export interface CalloutShape { at: [number, number, number, number]; w: number; h: number; d: string }
export interface Rect { x: number; y: number; w: number; h: number }
/** 상자 하나: 자리 · 그림 자리(상자 안 px) · 이름 줄 높이 · 섬의 네모 · 잇는 선 */
export interface CalloutBox { box: Rect; pad: number; cap: number; mark: Rect; line: [number, number, number, number] }

/** svgmap setCallout 에 넘기는 것. box = 섬의 범위(지도 단위), cell = 두 섬이 든 칸(상자 안 섬의 색), onPlace = 자리를 정했을 때(둘 자리가 없으면 false) */
export interface Callout {
  cell: string;
  items: { text: string; box: Box; w: number; h: number; d: string }[];
  place: typeof calloutPlace;
  onPlace?(shown: boolean): void;
}

/** 섬 고리들(경도·위도) → 범위와 그림 */
export function isleShape(rings: [number, number][][]): CalloutShape {
  const all = rings.flat(), lon = all.map((p) => p[0]), lat = all.map((p) => p[1]);
  const at: CalloutShape['at'] = [Math.min(...lon), Math.min(...lat), Math.max(...lon), Math.max(...lat)];
  const kx = Math.cos((((at[1] + at[3]) / 2) * Math.PI) / 180), sx = (at[2] - at[0]) * kx, sy = at[3] - at[1], k = 1000 / Math.max(sx, sy);
  const d = rings.map((r) => `M${r.slice(0, -1).map(([x, y]) => `${Math.round((x - at[0]) * kx * k)} ${Math.round((at[3] - y) * k)}`).join('L')}Z`).join('');
  return { at: at.map((v) => +v.toFixed(5)) as CalloutShape['at'], w: Math.round(sx * k), h: Math.round(sy * k), d };
}

/**
 * 상자 크기 단계(큰 것부터): w·h 상자, c 이름 줄, p 그림 둘레, m 지도 칸 가장자리와의 틈, t 위·아래 틈, g 상자 사이, near 섬 네모와의 틈(되도록), least 선의 가장 짧은 길이, o 육지와의 틈
 */
interface Step { w: number; h: number; c: number; p: number; m: number; t: number; g: number; near: number; least: number; o: number }
const STEPS: Step[] = [
  { w: 102, h: 92, c: 23, p: 8, m: 12, t: 8, g: 8, near: 32, least: 14, o: 4 },
  { w: 64, h: 58, c: 21, p: 5, m: 8, t: 4, g: 6, near: 24, least: 9, o: 4 },
  { w: 52, h: 52, c: 21, p: 4, m: 6, t: 4, g: 4, near: 16, least: 8, o: 4 },
  { w: 42, h: 47, c: 20, p: 3, m: 3, t: 3, g: 3, near: 12, least: 8, o: 2 },
  // 좁은 폰의 영어 이름(Ulleungdo): 위가 비어 있으면 육지에서 더 떨어지게 올린다
  { w: 42, h: 47, c: 20, p: 3, m: 3, t: 3, g: 3, near: 60, least: 8, o: 2 },
];
/** 큰 상자를 쓰는 지도 칸 폭(px) */
export const CALLOUT_WIDE = 480;

const hitRect = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** 선이 네모를 지나는가(24 점 표본) */
const crosses = ([x0, y0, x1, y1]: [number, number, number, number], r: Rect) => {
  for (let i = 0; i <= 24; i++) { const x = x0 + ((x1 - x0) * i) / 24, y = y0 + ((y1 - y0) * i) / 24; if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true; }
  return false;
};

/**
 * 상자 자리: 섬 위쪽 → 오른쪽(세로로 쌓음) → 아래쪽 차례로, 큰 상자부터 본다. 지도 칸 안에 들고, 칸(hits)·가장자리에 붙은 것(avoid)·다른 섬의 네모와 겹치지 않는 첫 자리. 없으면 null(상자를 두지 않는다).
 * isles = 섬의 화면 자리(px, 왼쪽 섬부터), textW = 이름 글자 폭
 */
export function calloutPlace(o: { size: Size; isles: Rect[]; textW: number[]; avoid?: Rect[]; hits(r: Rect): boolean }): CalloutBox[] | null {
  const { size, isles, textW } = o, wide = size.w >= CALLOUT_WIDE;
  const pad = wide ? 5 : 3, min = wide ? 14 : 10;
  const marks = isles.map((b): Rect => { const w = Math.max(min, b.w + 2 * pad), h = Math.max(min, b.h + 2 * pad); return { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h }; });
  if (marks.some((m) => m.x < 0 || m.y < 0 || m.x + m.w > size.w || m.y + m.h > size.h)) return null;
  const cx = (m: Rect) => m.x + m.w / 2, cy = (m: Rect) => m.y + m.h / 2;
  const top0 = Math.min(...marks.map((m) => m.y)), end0 = Math.max(...marks.map((m) => m.y + m.h)), right0 = Math.max(...marks.map((m) => m.x + m.w));
  const ok = (boxes: Rect[], lines: CalloutBox['line'][], gap: number) => boxes.every((b, i) => b.x >= 0 && b.y >= 0 && b.x + b.w <= size.w && b.y + b.h <= size.h
    && !marks.some((m) => hitRect(b, m)) && !(o.avoid ?? []).some((a) => hitRect(b, a)) && !o.hits({ x: b.x - gap, y: b.y - gap, w: b.w + 2 * gap, h: b.h + 2 * gap })
    && !marks.some((m, j) => j !== i && crosses(lines[i], m)) && !boxes.some((c, j) => j !== i && crosses(lines[i], c)));
  // edge = 마지막 상자를 그 섬 위(아래)에 맞추지 않고 지도 칸 오른쪽 끝에 붙인다(육지에서 더 멀어진다)
  for (const mode of ['above', 'side', 'below'] as const) for (const s of wide ? STEPS : STEPS.slice(1)) for (const edge of mode === 'side' ? [false] : [false, true]) {
    const ws = textW.map((t) => Math.max(s.w, Math.ceil(t) + (s.o < 4 ? 5 : 8)));
    const boxes: Rect[] = [];
    if (mode === 'side') {
      const w = Math.max(...ws), total = isles.length * s.h + (isles.length - 1) * s.g;
      const x = Math.min(size.w - s.m - w, right0 + s.near);
      if (x < right0 + s.least) continue;
      const y = clamp((top0 + end0) / 2 - total / 2, s.t, size.h - s.t - total);
      isles.forEach((_, i) => boxes.push({ x, y: y + i * (s.h + s.g), w, h: s.h }));
    } else {
      const total = ws.reduce((a, b) => a + b, 0) + (ws.length - 1) * s.g, last = marks[marks.length - 1];
      let x = (edge ? size.w - s.m : Math.min(size.w - s.m, cx(last) + ws[ws.length - 1] / 2)) - total;
      const y = mode === 'above' ? Math.max(s.t, top0 - s.near - s.h) : end0 + s.near;
      if (mode === 'above' ? y + s.h + s.least > top0 : y + s.h + s.t > size.h) continue;
      for (const w of ws) { boxes.push({ x, y, w, h: s.h }); x += w + s.g; }
    }
    const lines = marks.map((m, i): CalloutBox['line'] => {
      const b = boxes[i];
      if (mode === 'side') return [b.x, clamp(cy(m), b.y + 10, b.y + b.h - 10), m.x + m.w, cy(m)];
      return [clamp(cx(m), b.x + 10, b.x + b.w - 10), mode === 'above' ? b.y + b.h : b.y, cx(m), mode === 'above' ? m.y : m.y + m.h];
    });
    if (ok(boxes, lines, s.o)) return boxes.map((box, i) => ({ box, pad: s.p, cap: s.c, mark: marks[i], line: lines[i] }));
  }
  return null;
}
