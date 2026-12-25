// 정적 쪽의 읍·면·동 지도(2026-12-26, 서울 구 쪽부터): 앱의 동 단원과 같은 경계 자료(판 emd/{코드}.topo.json)를 빌드 때 그림 하나로 바꾼다.
// 모양은 앱의 '지도 보기'와 같다: 흰 칸 · 가는 먹선 · 굵은 둘레 · 면색 이웃 땅(이웃끼리 경계 없음) · 이웃 이름 · 한강 · 축척 막대. 글자에 상자·후광 없음.
// 이름은 그 폭에서 칸 안에 온전히 들 때만 보이고, 안 들면 같은 자리에 번호가 보인다(번호는 지도 아래 표와 같다) — 폰에서도 모든 칸을 알아볼 수 있게.
// 섬뿐인 읍·면(옹진군·서도면)은 이름을 섬 옆 바다에 놓고, 작은 동이 몰린 곳은 확대 지도(focus)를 따로 그린다(2026-12-26, 인천·경기).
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
  /** 다른 칸·이웃과 맞닿지 않는 섬: 이름이 칸에 안 들면 섬 옆 바다에 놓는다 */
  isles?: string[];
  /** 확대 지도: 이 칸들만 화면에 채운다(나머지 칸은 이름만, 번호 없이) */
  focus?: string[];
  /** 큰 지도에서 확대 지도로 따로 보일 칸 묶음: 네모 틀을 그리고, 안에 드는 이름만 남긴다(번호 없음) */
  zooms?: string[][];
  /** 북한 쪽 경계 자료의 틈(물이 아닌데 바다색으로 보이는 곳)을 메울 땅: 경도·위도 고리 */
  patch?: [number, number][][];
  /** 칸 이름 말고 따로 이름을 다는 섬(울릉군의 독도): 섬 왼쪽 바다에 늘 보인다. 경도·위도 */
  tags?: { text: string; at: [number, number] }[];
}
export interface Spot { text: string; min: number; x: string; y: string }
export interface DongMapDraw {
  vb: [number, number, number, number]; maxW: number;
  /** out = 이웃 땅, far = 그 바깥의 먼 땅(+ 틈 메움). 서로 겹치고 고리 방향이 달라 한 도형으로 합치면 겹친 자리가 비어 보인다 — 따로 그린다 */
  /** tone = 섬이 흩어진 읍·면을 색으로 가른 확대 지도(같은 읍·면의 섬은 같은 색) */
  cells: { id: string; d: string; tone?: number }[]; out: string; far: string; water: string;
  /** min = 이름이 보이기 시작하는 지도 폭(px, 끝내 안 들면 null). 그보다 좁으면 번호 */
  /** no = null 이면 번호가 없는 칸(확대 지도에서 보인다), off = 섬 옆 바다에 놓은 이름을 섬 가장자리에서 띄운 px */
  names: { id: string; no: number | null; text: string; min: number | null; x: string; y: string; nx: string; ny: string; off?: [number, number]; noOff?: [number, number] }[];
  /** 확대 지도로 보일 네모 틀(지도 좌표) */
  frames: [number, number, number, number][];
  /** 땅이 지도의 아주 작은 몫이면(먼 섬들) 둘레 선을 가늘게 */
  fine: boolean;
  patch: string;
  neighbors: Spot[]; river: Spot | null;
  tags: { text: string; x: string; y: string; off: [number, number] }[];
  scale: { km: number; x0: number; x1: number; y: number; x: string; ty: string } | null;
}

/** 지도 폭의 위 한계 · 높이의 위 한계 · 이름 글자 · 번호 글자 · 이웃 이름 글자 · 폰 지도 폭(여기서 축척 막대 자리를 잰다) */
const MAX_W = 760, MAX_H = 760, NAME_PX = 14, NO_PX = 13, NB_PX = 13, PHONE_W = 340;
/** 섬 이름의 가장자리가 섬에서 이보다 멀면 더 가까운 자리를 찾는다(px) */
const FAR_PX = 14;
/** 가장 가까운 자리도 이보다 멀면 이름을 놓지 않고 번호만 둔다(px) */
const DROP_PX = 20;
const PAD = 0.1;   // 둘레 여백: 긴 변의 10%(경계 자료의 이웃 땅은 폭의 15% 넘게 있다)

export function buildDongMap(inp: DongMapInput): DongMapDraw {
  const fc = (k: string): { properties: { id?: string } | null; geometry: Geo }[] => (inp.topo.objects[k] ? (feature(inp.topo, inp.topo.objects[k]) as { features: { properties: { id?: string } | null; geometry: Geo }[] }).features : []);
  const polys = (g: Geo): Ring[][] => (!g ? [] : g.type === 'Polygon' ? [g.coordinates as Ring[]] : g.type === 'MultiPolygon' ? (g.coordinates as Ring[][]) : []);
  const emd = fc('emd');
  const inFocus = (id?: string) => !inp.focus || inp.focus.includes(id ?? '');
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const f of emd) if (inFocus(f.properties?.id)) for (const p of polys(f.geometry)) for (const c of p[0]) { const [x, y] = project(c[0], c[1]); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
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
    // 확대 지도에 여러 조각의 섬 읍·면이 둘 이상이면 색으로 가른다
    const isleFocus = inp.focus?.filter((x) => inp.isles?.includes(x)) ?? [];
    return { id: it.id, d: dOf(f.geometry), ...(isleFocus.length > 1 && isleFocus.includes(it.id) ? { tone: (isleFocus.indexOf(it.id) % 4) + 1 } : {}) };
  });
  if (emd.length !== cells.length) throw new Error(`동 지도: 경계 자료의 칸 ${emd.length}개와 표의 ${cells.length}곳이 다름`);

  const taken: { x: number; y: number; w: number; h: number; min: number; fix?: boolean }[] = [];
  const free = (x: number, y: number, w: number, h: number, pw: number) => taken.every((t) => { const q = vb[2] / (t.fix ? t.min : Math.max(t.min, pw)), r = vb[2] / pw; return Math.abs(t.x - x) > (t.w * q + w * r) / 2 || Math.abs(t.y - y) > (t.h * q + h * r) / 2; });
  const boxOf = (rings: Float64Array[]) => {
    let cb: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of rings) for (let k = 0; k < r.length; k += 2) cb = [Math.min(cb[0], r[k]), Math.min(cb[1], r[k + 1]), Math.max(cb[2], r[k]), Math.max(cb[3], r[k + 1])];
    return cb;
  };
  const tags = (inp.focus ? [] : inp.tags ?? []).map((t) => {
    const [x, y] = at(t.at), bx = labelBox(t.text, NAME_PX), ox = -Math.round(bx.w / 2 + 7);
    taken.push({ x: x + (ox * vb[2]) / PHONE_W, y, w: bx.w, h: bx.h, min: PHONE_W });
    return { text: t.text, x: px(x), y: py(y), off: [ox, 0] as [number, number] };
  });
  const outs = fc('out');
  const outD = outs.map((f) => dOf(f.geometry)).join('');
  const farD = fc('far').map((f) => dOf(f.geometry)).join(''), patchD = (inp.patch ?? []).map((r) => dOf({ type: 'Polygon', coordinates: [r] })).join('');
  // 섬 이름: 가장 큰 섬(비슷하게 큰 섬이 더 있으면 그 섬도)의 둘레(옆·위아래·귀퉁이) 바다에서 땅에도 다른 이름에도 닿지 않는 자리.
  // 섬 가장자리에서 글자까지는 px 로 띄워(ox·oy) 지도가 넓어져도 섬에 붙어 있게 하고, 그 폭부터 가장 넓은 폭까지 모두 비는지 본다. 한 줄이 안 되면 두 줄
  const land = inp.isles?.length ? [...cells.flatMap((c) => ringsOfD(c.d)), ...ringsOfD(outD + farD)] : [];
  const isleBoxes = (inp.isles ?? []).flatMap((id) => { const c = cells.find((q) => q.id === id)!; return ringsOfD(c.d).map((r) => ({ id, q: boxOf([r]) })); });
  const beside = (id: string, rings: Float64Array[], texts: string[]) => {
    const size = (q: number[]) => (q[2] - q[0]) * (q[3] - q[1]);
    const all = rings.map((r) => boxOf([r])).sort((p, q) => size(q) - size(p)), big = all.filter((q) => size(q) >= size(all[0]) * 0.6);
    // 다른 읍·면의 (눈에 띄는 크기의) 섬이 내 섬보다 이름에 더 가까우면 그 섬의 이름으로 읽힌다 — 버린다
    const gap = (q: number[], x: number, y: number, w: number, h: number) => Math.hypot(Math.max(q[0] - x - w / 2, x - w / 2 - q[2], 0), Math.max(q[1] - y - h / 2, y - h / 2 - q[3], 0));
    const rivals = isleBoxes.filter((o) => o.id !== id && size(o.q) >= size(all[0]) * 0.05).map((o) => o.q);
    const mine = (x: number, y: number, w: number, h: number) => { const d = Math.min(...big.map((q) => gap(q, x, y, w, h))), c = Math.min(...big.map((q) => gap(q, x, y, 0, 0))); return rivals.every((q) => gap(q, x, y, w, h) > d * 1.6 + 2 && gap(q, x, y, 0, 0) > c * 1.2); };
    const free1 = (ax: number, ay: number, ox: number, oy: number, bx: { w: number; h: number }, pw: number) => {
      const k = vb[2] / pw, x = ax + ox * k, y = ay + oy * k, w = bx.w * k, h = bx.h * k, e = 3 * k;
      return x - w / 2 >= vb[0] + e && x + w / 2 <= vb[0] + vb[2] - e && y - h / 2 >= vb[1] + e && y + h / 2 <= vb[1] + vb[3] - e && !boxHits(land, x, y, w - 4 * k, h - 4 * k) && free(x, y, bx.w, bx.h, pw) && mine(x, y, w, h);
    };
    type Anchor = [number, number, number, number];
    const find = (spots: (bx: { w: number; h: number }, g: number) => Anchor[][], last = maxW) => {
      for (const steps of [[280, 300, 320, 340], [380, 440, 500, 560, 620, 680, 740].filter((v) => v <= maxW)]) for (const pw of steps) for (const text of texts) {
        if (pw > last) return null;
        const bx = labelBox(text, NAME_PX), byGap = [1, 7, 14, 22, 30].map((g) => spots(bx, g));
        for (const i of big.keys()) for (const sets of byGap) for (const [ax, ay, ox, oy] of sets[i]) {
          let ok = true;
          for (let v = pw; ok && v <= maxW; v = v < maxW ? Math.min(maxW, v + 60) : v + 1) ok = free1(ax, ay, ox, oy, bx, v);
          if (ok) return { text, pw, bx, ax, ay, ox, oy };
        }
      }
      return null;
    };
    let hit = find((bx, g) => big.map((m) => {
      const cx = (m[0] + m[2]) / 2, cy = (m[1] + m[3]) / 2, W2 = bx.w / 2 + g, H2 = bx.h / 2 + g;
      return [[m[2], cy, W2, 0], [m[0], cy, -W2, 0], [cx, m[3], 0, H2], [cx, m[1], 0, -H2], [m[2], m[3], W2 - 6, H2 - 6], [m[2], m[1], W2 - 6, 6 - H2], [m[0], m[3], 6 - W2, H2 - 6], [m[0], m[1], 6 - W2, 6 - H2]];
    }));
    if (!hit) return null;
    // 섬의 네모 테두리에 붙인 이름이 실제 섬 모양에서는 멀 때(비스듬한 섬 — 여수 남면·군산 옥도면): 섬 모양의 끝점에 붙여 더 가까운 자리를 찾는다
    const away = (h: NonNullable<typeof hit>) => Math.max(...[h.pw, maxW].map((v) => {
      const k = vb[2] / v, x = h.ax + h.ox * k, y = h.ay + h.oy * k, w = h.bx.w * k / 2, t = (h.bx.h / 2 - 4) * k; let d = Infinity;
      for (const r of rings) for (let i = 0; i < r.length; i += 2) d = Math.min(d, Math.hypot(Math.max(Math.abs(r[i] - x) - w, 0), Math.max(Math.abs(r[i + 1] - y) - t, 0)));
      return d / k;
    }));
    if (away(hit) > FAR_PX) {
      const shapes = rings.map((r) => ({ r, q: boxOf([r]) })).sort((p, q) => size(q.q) - size(p.q)).slice(0, big.length).map((o) => o.r);
      const tip = (r: Float64Array, dx: number, dy: number) => { let j = 0; for (let i = 2; i < r.length; i += 2) if (r[i] * dx + r[i + 1] * dy > r[j] * dx + r[j + 1] * dy) j = i; return [r[j], r[j + 1]]; };
      const near = find((bx, g) => shapes.map((r) => ([[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dy]): Anchor => { const [x, y] = tip(r, dx, dy); return [x, y, dx * (bx.w / 2 + g), dy * (bx.h / 2 - 4 + g)]; })), hit.pw);
      if (near && away(near) < away(hit)) hit = near;
    }
    const { text, pw, bx, ax, ay, ox, oy } = hit, k = vb[2] / pw;
    taken.push({ x: ax + ox * k, y: ay + oy * k, w: bx.w, h: bx.h, min: pw, fix: true });
    return { text, min: pw, x: ax, y: ay, off: [Math.round(ox), Math.round(oy)] as [number, number], far: away(hit) };
  };
  const names: DongMapDraw['names'] = inp.items.flatMap((it, i) => {
    const rings = ringsOfD(cells[i].d);
    if (!inFocus(it.id)) return [];   // 확대 지도의 바깥 칸은 아래에서 이름만 놓는다
    const cb = boxOf(rings);
    const p = at(inp.labels[it.id]);
    const fit = (t: string, size: number) => { const l = staticLabel(rings, cb, p, t, size, vb[2], 240, maxW); return l && { t, ...l }; };
    // 한 줄이 들면 한 줄. 두 줄이 훨씬(80px 넘게) 좁은 지도에서부터 들면 두 줄
    const one = fit(it.text, NAME_PX), two = it.two ? fit(it.two, NAME_PX) : null;
    const pick = one && two ? (two.minWidth + 80 < one.minWidth ? two : one) : (one ?? two);
    const no = fit(String(it.no), NO_PX), zoomed = inp.zooms?.some((z) => z.includes(it.id));
    const spot = { id: it.id, no: zoomed ? null : it.no, nx: px(no?.x ?? p[0]), ny: py(no?.y ?? p[1]) };
    if (!pick && !zoomed && inp.isles?.includes(it.id)) {
      let s = beside(it.id, rings, it.two ? [it.text, it.two] : [it.text]);
      if (s && s.far > DROP_PX) { taken.pop(); s = null; }   // 다른 섬 쪽으로 밀려난 이름(신안 자은면)은 어느 섬의 이름인지 헷갈린다
      // 번호가 섬 안에 안 들면(폰) 번호도 섬 옆에
      const inNo = no && no.minWidth <= PHONE_W, n = inNo || (s && s.min <= 300) ? null : beside(it.id, rings, [String(it.no)]);
      if (n) Object.assign(spot, { nx: px(n.x), ny: py(n.y), noOff: n.off });
      if (s) return [{ ...spot, text: s.text, min: s.min, x: px(s.x), y: py(s.y), off: s.off }];
    }
    return [{ ...spot, text: pick?.t ?? it.text, min: pick?.minWidth ?? null, x: px(pick?.x ?? p[0]), y: py(pick?.y ?? p[1]) }];
  });
  const frames: DongMapDraw['frames'] = (inp.zooms ?? []).map((z) => {
    const q = boxOf(cells.filter((c) => z.includes(c.id)).flatMap((c) => ringsOfD(c.d))), m = vb[2] * 0.012;
    return [Math.round(q[0] - m), Math.round(q[1] - m), Math.round(q[2] - q[0] + 2 * m), Math.round(q[3] - q[1] + 2 * m)];
  });

  // 이웃 이름·강 이름: 그 땅(물) 안이고 틀 안에 온전히 드는 자리 가운데 경계에서 가장 먼 곳. 가장 좁은 지도 폭부터 찾는다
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
  const water = fc('water').map((f) => dOf(f.geometry)).join('');
  if (inp.focus) for (const [i, it] of inp.items.entries()) if (!inFocus(it.id)) {
    const sp = place(it.text, ringsOfD(cells[i].d), NAME_PX);
    if (sp) names.push({ id: it.id, no: null, text: sp.text, min: sp.min, x: sp.x, y: sp.y, nx: sp.x, ny: sp.y });
  }
  const neighbors = Object.entries(inp.touch).flatMap(([id, text]) => {
    const f = outs.find((o) => o.properties?.id === id);
    const sp = f ? place(text, ringsOfD(dOf(f.geometry)), NB_PX) : null;
    return sp ? [sp] : [];
  });
  const riverSpot = water ? place(inp.river, ringsOfD(water), NB_PX) : null;

  // 축척 막대: 지도 폭의 8~30%가 되는 길이, 칸과 이름에 닿지 않는 구석(오른쪽 아래부터). 폰 폭에서 잰다
  const all = cells.flatMap((c) => ringsOfD(c.d));
  let scale: DongMapDraw['scale'] = null;
  const len = [1, 2, 0.5, 5, 10, 20, 50].find((km) => { const r = (km * 1000 * s) / vb[2]; return r >= 0.08 && r <= 0.3; });
  if (len) {
    const k = vb[2] / PHONE_W, bw = len * 1000 * s, w = Math.max(bw, 34 * k) + 6 * k, h = 26 * k, m = 7 * k;
    const xs = [vb[0] + vb[2] - m - w / 2, vb[0] + m + w / 2], ys = [vb[1] + vb[3] - m - h / 2, vb[1] + m + h / 2];
    const cand: [number, number][] = [[xs[0], ys[0]], [xs[1], ys[0]], [xs[0], ys[1]], [xs[1], ys[1]]];
    for (let i = 1; i < 12; i++) for (const y of ys) cand.push([xs[1] + ((xs[0] - xs[1]) * i) / 12, y]);
    const spot = cand.find(([x, y]) => !boxHits(all, x, y, w, h) && frames.every((f) => x + w / 2 < f[0] || x - w / 2 > f[0] + f[2] || y + h / 2 < f[1] || y - h / 2 > f[1] + f[3]) && taken.every((t) => { const q = vb[2] / Math.max(t.min, PHONE_W); return Math.abs(t.x - x) > (t.w * q + w) / 2 || Math.abs(t.y - y) > (t.h * q + h) / 2; }));
    if (spot) { const y = spot[1] + h / 2 - 4 * k; scale = { km: len, x0: Math.round(spot[0] - bw / 2), x1: Math.round(spot[0] + bw / 2), y: Math.round(y), x: px(spot[0]), ty: py(y) }; }
  }
  // 땅의 몫: 고리 넓이(바깥 − 구멍)를 지도 넓이로 나눈 값
  const areaOf = (r: Float64Array) => { let v = 0; for (let k = 0, j = r.length - 2; k < r.length; j = k, k += 2) v += r[j] * r[k + 1] - r[k] * r[j + 1]; return Math.abs(v) / 2; };
  const fine = !inp.focus && all.reduce((v, r) => v + areaOf(r), 0) / (vb[2] * vb[3]) < 0.06;
  return { vb, maxW, cells, out: outD, far: farD, patch: patchD, water, names, frames, fine, neighbors, river: riverSpot, tags, scale };
}
