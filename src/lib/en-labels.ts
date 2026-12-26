// 영어 지도의 이름표 자리: 로마자 이름은 한글보다 길어 칸 안에 다 안 드는 일이 많다. 그런 이름(force)을 어디에 놓을지 고른다.
// 1) 글자 가운데가 이웃 칸에 드는 자리는 쓰지 않는다 — 그 칸의 이름으로 읽힌다(2026-12-26 에 31곳이 그랬다)
// 2) PC 의 지도 폭(WIDE_FROM 이상)에서 다른 이름과 겹치지 않고, 제 칸을 가장 덜 벗어나는 자리
// 3) 그보다 좁은 폭에서만 겹치면 그 폭에서는 이름을 감춘다(한글 지도도 좁으면 이름을 감춘다)
import { inside, ringsOfD } from '../app/map/poly.ts';
import { labelBox } from '../app/map/labelfit.ts';

export interface EnName { id: string; text: string; min: number; force: boolean; at: string[] }
interface Box { x: number; y: number; w: number; h: number; min: number }   // 자리는 지도 폭·높이의 %, 크기는 px

/** % 자리가 드는 칸의 id(바다·지역 밖이면 '') */
export function cellFinder(items: { id: string; d: string }[], vb: number[]) {
  const cells = items.map((it) => ({ id: it.id, rings: ringsOfD(it.d) }));
  return (x: number, y: number) => cells.find((c) => inside(c.rings, vb[0] + (x / 100) * vb[2], vb[1] + (y / 100) * vb[3]))?.id ?? '';
}

/** 이름표끼리 겹치는지 보는 지도 폭들 */
const WIDTHS = [400, 440, 480, 520, 560, 600, 640, 700, 760, 840];
const WIDE_FROM = 560;

export function placeForced(names: EnName[], cellAt: (x: number, y: number) => string, vb: number[], o: { px: number; from: number; wide: number }): void {
  const high = vb[3] / vb[2], refs = WIDTHS.map((w) => Math.round(w * o.wide)), pc = WIDE_FROM * o.wide;
  const memo = new Map<string, string>();
  const near = (x: number, y: number) => { const a = Math.round(x * 4), b = Math.round(y * 4), k = `${a} ${b}`; let v = memo.get(k); if (v === undefined) memo.set(k, v = cellAt(a / 4, b / 4)); return v; };
  const boxOf = (n: EnName): Box => { const b = labelBox(n.text, o.px); return { x: parseFloat(n.at[0]), y: parseFloat(n.at[1]), w: b.w, h: b.h, min: n.min }; };
  const hit = (a: Box, b: Box, W: number) => W >= b.min && Math.abs(a.x - b.x) * W / 100 < (a.w + b.w) / 2 - 2 && Math.abs(a.y - b.y) * W * high / 100 < (a.h + b.h) / 2 - 3;
  const forced = names.filter((n) => n.force).map((n) => ({ n, first: { ...boxOf(n), min: n.min > 0 ? Math.max(o.from, n.min) : 0 } }));
  const now = new Map<EnName, Box>(names.map((n) => [n, boxOf(n)]));
  for (const f of forced) now.delete(f.n);
  // 한 바퀴 돌며 놓은 뒤, 뒤에 놓인 이름까지 보고 두 바퀴 더 고쳐 놓는다
  for (let round = 0; round < 3; round++) for (const { n, first } of forced) {
    const others = [...now].filter(([k]) => k !== n).map(([, b]) => b);
    const from = Math.max(o.from, first.min), mx = ((first.w / 2 + 2) / from) * 100, my = ((first.h / 2 + 2) / (from * high)) * 100;
    const W = Math.max(from, 640 * o.wide), hw = ((first.w - 8) / 2 / W) * 100, hh = ((first.h - 6) / 2 / (W * high)) * 100;
    // 글자가 제 칸에서 벗어난 정도(0~1): 글자 상자의 열다섯 점 가운데 남의 칸은 1, 바다·지역 밖은 0.4
    const stray = (x: number, y: number) => { let c = 0; for (const i of [-1, -0.5, 0, 0.5, 1]) for (const j of [-1, 0, 1]) { const id = near(x + i * hw, y + j * hh); c += id === n.id ? 0 : id ? 1 : 0.4; } return c / 15; };
    let best = first, bestScore = Infinity;
    for (let dx = -13; dx <= 13; dx++) for (let dy = -13; dy <= 13; dy++) {
      const x = first.x + dx, y = first.y + dy;
      if ((dx || dy) && (x < mx || x > 100 - mx || y < my || y > 100 - my)) continue;
      let score = Math.hypot(dx, dy) * 0.01, min = first.min;
      const t = { ...first, x, y };
      for (const w of refs) if (w >= min && others.some((b) => hit(t, b, w))) { if (w >= pc) score += 4; else { score += 0.05; if (first.min > 0) min = refs[refs.indexOf(w) + 1]; } }
      if (score >= bestScore) continue;
      const mid = cellAt(x, y);
      if (mid && mid !== n.id) continue;
      score += stray(x, y) * 3;
      if (score < bestScore) { best = { ...t, min }; bestScore = score; }
    }
    now.set(n, best);
  }
  for (const { n } of forced) { const b = now.get(n)!; n.at = [`${b.x.toFixed(2)}%`, `${b.y.toFixed(2)}%`]; n.min = b.min; }
}
