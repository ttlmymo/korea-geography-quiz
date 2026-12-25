// 정적 쪽의 읍·면·동 지도(2026-12-26, 서울 구 쪽부터): 앱의 동 단원과 같은 경계 자료(판 emd/{코드}.topo.json)를 빌드 때 그림 하나로 바꾼다.
// 모양은 앱의 '지도 보기'와 같다: 흰 칸 · 가는 먹선 · 굵은 둘레 · 면색 이웃 땅(이웃끼리 경계 없음) · 이웃 이름 · 한강 · 축척 막대. 글자에 상자·후광 없음.
// 이름은 그 폭에서 칸 안에 온전히 들 때만 보이고, 안 들면 같은 자리에 번호가 보인다(번호는 지도 아래 표와 같다) — 폰에서도 모든 칸을 알아볼 수 있게.
// 이 파일은 순수 함수만 둔다(파일 읽기는 lib/geo.ts — 노드 시험이 바로 부른다)
import { feature } from 'topojson-client';
import { project } from '../app/map/project.ts';
import { labelBox, staticLabel } from '../app/map/labelfit.ts';
import { boxHits, boxInside, edgeDist, ringsOfD } from '../app/map/poly.ts';

type Ring = [number, number][];
type Geo = { type: string; coordinates: unknown } | null;
export interface DongTopo { objects: Record<string, unknown> }
export interface DongMapInput {
  topo: DongTopo;
  /** 칸 이름(지도에 쓸 글)과 번호. 두 줄로도 써 볼 글이 있으면 two */
  items: { id: string; text: string; two?: string | null; no: number }[];
  /** 이름표 점: 경도·위도·내접원 */
  labels: Record<string, number[]>;
  /** 이름을 달 이웃(맞닿은 곳만): 곳 id → 글 */
  touch: Record<string, string>;
  river: string;
}
export interface Spot { text: string; min: number; x: string; y: string }
export interface DongMapDraw {
  vb: [number, number, number, number]; maxW: number;
  cells: { id: string; d: string }[]; out: string; water: string;
  /** min = 이름이 보이기 시작하는 지도 폭(px, 끝내 안 들면 null). 그보다 좁으면 번호 */
  names: { id: string; no: number; text: string; min: number | null; x: string; y: string; nx: string; ny: string }[];
  neighbors: Spot[]; river: Spot | null;
  scale: { km: number; x0: number; x1: number; y: number; x: string; ty: string } | null;
}

/** 지도 폭의 위 한계 · 높이의 위 한계 · 이름 글자 · 번호 글자 · 이웃 이름 글자 · 폰 지도 폭(여기서 축척 막대 자리를 잰다) */
const MAX_W = 760, MAX_H = 760, NAME_PX = 14, NO_PX = 13, NB_PX = 13, PHONE_W = 340;
const PAD = 0.1;   // 둘레 여백: 긴 변의 10%(경계 자료의 이웃 땅은 폭의 15% 넘게 있다)

export function buildDongMap(inp: DongMapInput): DongMapDraw {
  const fc = (k: string): { properties: { id?: string } | null; geometry: Geo }[] => (inp.topo.objects[k] ? (feature(inp.topo, inp.topo.objects[k]) as { features: { properties: { id?: string } | null; geometry: Geo }[] }).features : []);
  const polys = (g: Geo): Ring[][] => (!g ? [] : g.type === 'Polygon' ? [g.coordinates as Ring[]] : g.type === 'MultiPolygon' ? (g.coordinates as Ring[][]) : []);
  const emd = fc('emd');
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const f of emd) for (const p of polys(f.geometry)) for (const c of p[0]) { const [x, y] = project(c[0], c[1]); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
  const s = 1000 / (b[2] - b[0]), W = 1000, H = (b[3] - b[1]) * s;
  const at = (c: readonly number[]): [number, number] => { const [x, y] = project(c[0], c[1]); return [(x - b[0]) * s, (y - b[1]) * s]; };
  const dOf = (g: Geo) => polys(g).flat().map((r) => `M${r.slice(0, -1).map((c) => at(c).map(Math.round).join(' ')).join('L')}Z`).join('');
  const pad = Math.round(Math.max(W, H) * PAD);
  const vb: DongMapDraw['vb'] = [-pad, -pad, W + 2 * pad, Math.round(H) + 2 * pad];
  const maxW = Math.min(MAX_W, Math.round((MAX_H * vb[2]) / vb[3]));
  const px = (x: number) => `${(((x - vb[0]) / vb[2]) * 100).toFixed(2)}%`, py = (y: number) => `${(((y - vb[1]) / vb[3]) * 100).toFixed(2)}%`;

  const cells = inp.items.map((it) => {
    const f = emd.find((e) => e.properties?.id === it.id);
    if (!f) throw new Error(`동 지도: 경계 자료에 ${it.text}(${it.id}) 칸이 없음`);
    return { id: it.id, d: dOf(f.geometry) };
  });
  if (emd.length !== cells.length) throw new Error(`동 지도: 경계 자료의 칸 ${emd.length}개와 표의 ${cells.length}곳이 다름`);

  const names = inp.items.map((it, i) => {
    const rings = ringsOfD(cells[i].d);
    let cb: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of rings) for (let k = 0; k < r.length; k += 2) cb = [Math.min(cb[0], r[k]), Math.min(cb[1], r[k + 1]), Math.max(cb[2], r[k]), Math.max(cb[3], r[k + 1])];
    const p = at(inp.labels[it.id]);
    const fit = (t: string, size: number) => { const l = staticLabel(rings, cb, p, t, size, vb[2], 240, maxW); return l && { t, ...l }; };
    // 한 줄이 들면 한 줄. 두 줄이 훨씬(80px 넘게) 좁은 지도에서부터 들면 두 줄
    const one = fit(it.text, NAME_PX), two = it.two ? fit(it.two, NAME_PX) : null;
    const pick = one && two ? (two.minWidth + 80 < one.minWidth ? two : one) : (one ?? two);
    const no = fit(String(it.no), NO_PX);
    return { id: it.id, no: it.no, text: pick?.t ?? it.text, min: pick?.minWidth ?? null, x: px(pick?.x ?? p[0]), y: py(pick?.y ?? p[1]), nx: px(no?.x ?? p[0]), ny: py(no?.y ?? p[1]) };
  });

  // 이웃 이름·강 이름: 그 땅(물) 안이고 틀 안에 온전히 드는 자리 가운데 경계에서 가장 먼 곳. 가장 좁은 지도 폭부터 찾는다
  const taken: { x: number; y: number; w: number; h: number; min: number }[] = [];
  const free = (x: number, y: number, w: number, h: number, pw: number) => taken.every((t) => { const q = vb[2] / Math.max(t.min, pw), r = vb[2] / pw; return Math.abs(t.x - x) > (t.w * q + w * r) / 2 || Math.abs(t.y - y) > (t.h * q + h * r) / 2; });
  const place = (text: string, rings: Float64Array[], size: number): Spot | null => {
    const bx = labelBox(text, size);
    for (let pw = 300; pw <= maxW; pw += 20) {
      const k = vb[2] / pw, w = bx.w * k, h = bx.h * k, m = 5 * k, step = 7 * k;
      let best: [number, number] | null = null, bd = -1;
      for (let x = vb[0] + m + w / 2; x <= vb[0] + vb[2] - m - w / 2; x += step) for (let y = vb[1] + m + h / 2; y <= vb[1] + vb[3] - m - h / 2; y += step) {
        if (!boxInside(rings, x, y, w, h) || !free(x, y, bx.w, bx.h, pw)) continue;
        const e = Math.min(edgeDist(rings, x, y), 60 * k);
        if (e > bd) { bd = e; best = [x, y]; }
      }
      if (best) { taken.push({ x: best[0], y: best[1], w: bx.w, h: bx.h, min: pw }); return { text, min: pw, x: px(best[0]), y: py(best[1]) }; }
    }
    return null;
  };
  const outs = fc('out'), water = fc('water').map((f) => dOf(f.geometry)).join('');
  const neighbors = Object.entries(inp.touch).flatMap(([id, text]) => {
    const f = outs.find((o) => o.properties?.id === id);
    const sp = f ? place(text, ringsOfD(dOf(f.geometry)), NB_PX) : null;
    return sp ? [sp] : [];
  });
  const riverSpot = water ? place(inp.river, ringsOfD(water), NB_PX) : null;

  // 축척 막대: 지도 폭의 8~30%가 되는 길이, 칸과 이름에 닿지 않는 구석(오른쪽 아래부터). 폰 폭에서 잰다
  const all = cells.flatMap((c) => ringsOfD(c.d));
  let scale: DongMapDraw['scale'] = null;
  const len = [1, 2, 0.5].find((km) => { const r = (km * 1000 * s) / vb[2]; return r >= 0.08 && r <= 0.3; });
  if (len) {
    const k = vb[2] / PHONE_W, bw = len * 1000 * s, w = Math.max(bw, 34 * k) + 6 * k, h = 26 * k, m = 7 * k;
    const xs = [vb[0] + vb[2] - m - w / 2, vb[0] + m + w / 2], ys = [vb[1] + vb[3] - m - h / 2, vb[1] + m + h / 2];
    const cand: [number, number][] = [[xs[0], ys[0]], [xs[1], ys[0]], [xs[0], ys[1]], [xs[1], ys[1]]];
    for (let i = 1; i < 12; i++) for (const y of ys) cand.push([xs[1] + ((xs[0] - xs[1]) * i) / 12, y]);
    const spot = cand.find(([x, y]) => !boxHits(all, x, y, w, h) && taken.every((t) => { const q = vb[2] / Math.max(t.min, PHONE_W); return Math.abs(t.x - x) > (t.w * q + w) / 2 || Math.abs(t.y - y) > (t.h * q + h) / 2; }));
    if (spot) { const y = spot[1] + h / 2 - 4 * k; scale = { km: len, x0: Math.round(spot[0] - bw / 2), x1: Math.round(spot[0] + bw / 2), y: Math.round(y), x: px(spot[0]), ty: py(y) }; }
  }
  return { vb, maxW, cells, out: outs.map((f) => dOf(f.geometry)).join('') + fc('far').map((f) => dOf(f.geometry)).join(''), water, names, neighbors, river: riverSpot, scale };
}
