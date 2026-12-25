// 시·군·구 쪽의 동 지도와 지도 글(2026-12-26, 서울 → 인천·경기…): 글이 말한 지도 사실(src/data/*-map-notes.ts 의 facts)을 앱과 같은 경계 자료로 하나씩 확인한다.
// 경계 자료의 판이 바뀌어 어긋나면 여기서 멈춘다 — 글을 고치고 다시 돌린다.
// '무엇이 어느 동에 있다'(marks)는 원본 경계와 바깥 지도가 있어야 해서 tools/check-dong-marks.mjs 가 본다. 여기서는 동 이름이 있는지와 글에 나오는지만 본다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { feature } from 'topojson-client';
import { DATA_VER } from '../../src/consts.ts';
import { project } from '../../src/app/map/project.ts';
import { emdShortEn } from '../../src/app/text/ui.ts';
import { buildDongMap, type DongTopo } from '../../src/lib/dong-map.ts';
import { MAP_NOTES as SEOUL_NOTES } from '../../src/data/seoul-map-notes.ts';
import { NOTES_BY_REGION } from '../../src/data/map-notes.ts';

const ROOT = path.join(import.meta.dirname, '../..');
const J = (f: string) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const GEO = `public/data/geo/${DATA_VER}/`;
type Geom = { properties: { id: string }; arcs: unknown };
type Pt = [number, number];
const DONGS = J('src/data/seoul-dong-map.json').byGu as Record<string, { adm: string; legal: string[] }[]>;
const LEGAL = J('src/data/legal-dong-seoul.json').byGu as Record<string, string[]>;
const HARD = J('src/data/hard-words.json').words as string[];
const REGIONS = J(`${GEO}units.json`).regions as { key: string; items: { id: string; ko: string }[] }[];
const SEOUL = REGIONS.find((r) => r.key === 'seoul')!.items;
/** 모든 지역의 글 */
const MAP_NOTES = Object.values(NOTES_BY_REGION).flat();
/** 일반구(…시 …구) 글은 시 쪽 한 절에 여러 개가 이어져 짧게 쓴다 */
const isGu = (id: string) => !REGIONS.some((r) => r.items.some((x) => x.id === id));

const arcsOf = (g: { arcs: unknown }) => new Set(((g.arcs ?? []) as unknown[]).flat(9).map((a) => ((a as number) < 0 ? ~(a as number) : (a as number))));
const share = (a: Set<number>, b: Set<number>) => [...a].filter((x) => b.has(x));

interface Gu { ko: string; names: string[]; box: Record<string, number[]>; area: Record<string, number>; at: Record<string, Pt>; nb: Record<string, string[]>; isle: string[]; meet: Record<string, string[]>; river: string[]; out: string[]; total: number; ratio: number }
const cache = new Map<string, Gu>();
function guOf(id: string): Gu {
  if (cache.has(id)) return cache.get(id)!;
  const c = id.split(':').pop()!;
  const u = J(`${GEO}emd/${c}.json`), t = J(`${GEO}emd/${c}.topo.json`);
  const ko = Object.fromEntries((u.items as { id: string; ko: string }[]).map((x) => [x.id, x.ko]));
  const E = t.objects.emd.geometries as Geom[];
  const g: Gu = { ko: u.ko, names: Object.values(ko), box: {}, area: {}, at: {}, nb: {}, isle: [], meet: {}, river: [], out: Object.values(u.outside as Record<string, { ko: string }>).map((x) => x.ko), total: 0, ratio: 0 };
  const pts = (t.arcs as unknown[]).length;
  assert.ok(pts > 0);
  const water = new Set(((t.objects.water?.geometries ?? []) as Geom[]).flatMap((x) => [...arcsOf(x)]));
  const outs = ((t.objects.out?.geometries ?? []) as Geom[]).filter((o) => u.outside[o.properties.id]).map((o) => ({ ko: u.outside[o.properties.id].ko as string, a: arcsOf(o) }));
  const F = (feature(t, t.objects.emd) as unknown as { features: { properties: { id: string }; geometry: { type: string; coordinates: Pt[][] | Pt[][][] } }[] }).features;
  const W: [number, string][] = [];
  for (const f of F) {
    const n = ko[f.properties.id], geom = E.find((x) => x.properties.id === f.properties.id)!, a = arcsOf(geom);
    const P = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as Pt[][][];
    let b = [Infinity, Infinity, -Infinity, -Infinity], s = 0;
    for (const p of P) p.forEach((r, i) => { let v = 0; for (let k = 1; k < r.length; k++) { const A = project(...r[k - 1]), B = project(...r[k]); v += A[0] * B[1] - B[0] * A[1]; b = [Math.min(b[0], A[0]), Math.min(b[1], A[1]), Math.max(b[2], A[0]), Math.max(b[3], A[1])]; } s += (i ? -1 : 1) * Math.abs(v) / 2; });
    g.box[n] = b; g.area[n] = s; g.total += s;
    g.at[n] = project(u.labels[f.properties.id][0], u.labels[f.properties.id][1]) as Pt;
    g.nb[n] = (u.neighbors[f.properties.id] as string[]).map((x) => ko[x]);
    g.meet[n] = outs.filter((o) => share(a, o.a).length).map((o) => o.ko);
    if (!g.nb[n].length && !g.meet[n].length) g.isle.push(n);
    const wet = share(a, water);
    if (wet.length) {   // 물가의 가운데 경도(서쪽부터 세는 차례)
      const one = feature(t, { type: 'GeometryCollection', geometries: wet.map((k) => ({ type: 'LineString', arcs: [k] })) } as never) as unknown as { features: { geometry: { coordinates: Pt[] } }[] };
      const xs = one.features.flatMap((x) => x.geometry.coordinates.map((p) => p[0]));
      W.push([(Math.min(...xs) + Math.max(...xs)) / 2, n]);
    }
  }
  g.river = W.sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  const B = Object.values(g.box); const w = Math.max(...B.map((b) => b[2])) - Math.min(...B.map((b) => b[0])), h = Math.max(...B.map((b) => b[3])) - Math.min(...B.map((b) => b[1]));
  g.ratio = h / w;
  cache.set(id, g);
  return g;
}
const sorted = (x: string[]) => [...x].sort();
/** 사실 하나를 확인해 어긋난 까닭을 돌려준다(맞으면 null) */
function wrong(id: string, fact: string): string | null {
  const g = guOf(id), [kind, ...rest] = fact.split(' '), last = rest.join(' ');
  const L = (s: string) => s.split(/,(?!\d)/);   // '두류1,2동'은 이름 하나
  const has = (ns: string[]) => ns.filter((n) => !g.names.includes(n));
  const same = (a: string[], b: string[], what: string) => (JSON.stringify(sorted(a)) === JSON.stringify(sorted(b)) ? null : `${what}: 자료는 ${b.join('·') || '없음'}`);
  const byArea = [...g.names].sort((a, b) => g.area[b] - g.area[a]);
  const admOf = (l: string) => DONGS[g.ko].filter((r) => r.legal.includes(l)).map((r) => r.adm);
  switch (kind) {
    case '수': return g.names.length === +last ? null : `동 ${g.names.length}`;
    case '넓은': return byArea[0] === last ? null : `가장 넓은 동 ${byArea[0]}`;
    case '넓은둘': return byArea.slice(0, 2).join(',') === last ? null : `넓은 둘 ${byArea.slice(0, 2)}`;
    case '좁은': return byArea.at(-1) === last ? null : `가장 좁은 동 ${byArea.at(-1)}`;
    case '몫': { const s = L(rest.slice(1).join(' ')).reduce((v, n) => v + g.area[n], 0) / g.total; return s > +rest[0] && s < +rest[0] + 0.12 ? null : `몫 ${s.toFixed(3)}`; }
    case '끝': { const k = { 북: [1, -1], 남: [3, 1], 동: [2, 1], 서: [0, -1] }[rest[0]]!; const top = [...g.names].sort((a, b) => k[1] * (g.box[b][k[0]] - g.box[a][k[0]]))[0]; return top === rest[1] ? null : `끝은 ${top}`; }
    case '한강': return last === '없음' ? (g.river.length ? `한강 ${g.river}` : null) : g.river.join(',') === last ? null : `한강 ${g.river}`;
    case '닿음': { const o = rest.slice(0, -1).join(' '); return g.out.includes(o) ? same(L(rest.at(-1)!), g.names.filter((n) => g.meet[n].includes(o)), o) : `${o} 와 맞닿지 않음`; }
    case '닿음한곳': { const o = rest.slice(0, -1).join(' '); return g.meet[rest.at(-1)!]?.includes(o) ? null : `${o}: ${g.names.filter((n) => g.meet[n].includes(o))}`; }
    case '이웃구': { const miss = L(last).filter((o) => !g.out.some((x) => x === o || x.startsWith(`${o} `))); return miss.length ? `맞닿은 곳에 없음 ${miss}` : null; }
    case '안쪽': return !g.names.includes(last) ? '없는 동' : g.meet[last].length || g.river.includes(last) ? `맞닿음 ${g.meet[last]}` : null;
    case '안쪽수': { const n = g.names.filter((x) => !g.meet[x].length && !g.river.includes(x)); return n.length === +last ? null : `안쪽 ${n}`; }
    case '섬': return g.out.length || g.names.some((n) => g.meet[n].length) ? `맞닿은 곳 ${g.out}` : null;
    case '섬들': return same(L(last), g.isle, '섬인 읍·면·동');
    case '이웃구수': return g.out.length === +last ? null : `이웃 ${g.out}`;
    case '넓이차례': { const v = L(last).map((n) => g.area[n]); return v.every((x, i) => !i || x < v[i - 1]) ? null : `넓이 ${v}`; }
    case '이웃': return g.nb[rest[0]]?.length === +rest[1] ? null : `이웃 ${g.nb[rest[0]]?.length}: ${g.nb[rest[0]]}`;
    case '맞붙음': return g.nb[rest[0]]?.includes(rest[1]) ? null : `이웃 ${g.nb[rest[0]]}`;
    case '차례': { const v = L(rest[1]).map((n) => (rest[0] === '동' ? g.at[n][0] : -g.at[n][1])); return v.every((x, i) => !i || x > v[i - 1]) ? null : `차례 ${v}`; }
    case '평균북': { const v = L(last).map((b) => { const m = g.names.filter((n) => n.startsWith(b)); return -m.reduce((s, n) => s + g.at[n][1], 0) / m.length; }); return v.every((x, i) => !i || x > v[i - 1]) ? null : `차례 ${v}`; }
    case '법정동': return same(L(rest[1]), admOf(rest[0]), rest[0]);
    case '법정동수': return LEGAL[g.ko].length === +last ? null : `법정동 ${LEGAL[g.ko].length}`;
    case '맡음': return same(L(rest[1]), DONGS[g.ko].find((r) => r.adm === rest[0])?.legal ?? [], rest[0]);
    case '이름': { const m = has(L(last)); return m.length ? `없는 동 ${m}` : null; }
    case '없음': return g.names.includes(last) ? '있는 동' : null;
    case '번호': { const n = g.names.filter((x) => /\d/.test(x)); return last === '없음' ? (n.length ? `번호 ${n}` : null) : same(L(last), n, '번호'); }
    case '모양': return (last === '세로' ? g.ratio > 1.15 : g.ratio < 0.87) ? null : `높이/폭 ${g.ratio.toFixed(2)}`;
    case '서울': { const v = SEOUL.map((s) => { const q = guOf(s.id); return { ko: q.ko, v: last === '넓이작음' ? q.total : last === '동적음' ? q.names.length : -q.names.length }; }).sort((a, b) => a.v - b.v); return v[0].ko === g.ko && v[0].v < v[1].v ? null : `첫째 ${v[0].ko}·${v[1].ko}`; }
    default: return '모르는 사실 종류';
  }
}

test('지도 글은 서울 25개 구에 하나씩 있다', () => {
  assert.deepEqual(sorted(SEOUL_NOTES.map((n) => n.id)), sorted(SEOUL.map((s) => s.id)));
});
test('지도 글이 있는 지역은 모든 곳에 글이 있다(일반구가 있는 시는 일반구마다)', () => {
  const codes = fs.readdirSync(path.join(ROOT, GEO, 'emd')).filter((f) => /^\d+\.json$/.test(f)).map((f) => f.slice(0, 5));
  for (const [key, notes] of Object.entries(NOTES_BY_REGION)) {
    const want = REGIONS.find((r) => r.key === key)!.items.flatMap((x) => { const c = x.id.split(':').pop()!; return codes.includes(c) ? [x.id] : codes.filter((k) => k !== c && k.startsWith(c.slice(0, 4))).map((k) => `kr:sgg:${k}`); });
    assert.deepEqual(sorted(notes.map((n) => n.id)), sorted(want), key);
    assert.ok(notes.every((n) => n.en.length) || notes.every((n) => !n.en.length), `${key}: 영어 글은 지역마다 한꺼번에(한국어를 전국 다 쓴 뒤)`);
  }
});
test('확대 지도: 부른 읍·면·동이 있고, 칸이 빠짐없다', () => {
  for (const n of MAP_NOTES) for (const z of n.zooms ?? []) {
    const g = guOf(n.id), c = n.id.split(':').pop()!, u = J(`${GEO}emd/${c}.json`);
    assert.deepEqual(z.of.filter((x) => !g.names.includes(x)), [], g.ko);
    assert.ok(!/[가-힣]/.test(z.en) && !!z.en === n.en.length > 0 && z.ko, g.ko);
    const items = (u.items as { id: string; ko: string }[]).map((x, i) => ({ id: x.id, text: x.ko, two: null, no: i + 1 })), focus = items.filter((x) => z.of.includes(x.text)).map((x) => x.id);
    const m = buildDongMap({ topo: J(`${GEO}emd/${c}.topo.json`) as DongTopo, items, labels: u.labels, touch: {}, river: '한강', isles: items.filter((x) => g.isle.includes(x.text)).map((x) => x.id), focus });
    assert.deepEqual(m.names.filter((x) => x.no !== null).map((x) => x.text).sort(), [...z.of].sort(), `${g.ko} 확대`);
  }
});
test('지도 글이 말한 지도 사실이 모두 경계 자료와 맞다', () => {
  const bad: string[] = [];
  for (const n of MAP_NOTES) for (const f of n.facts) { const w = wrong(n.id, f); if (w) bad.push(`${guOf(n.id).ko} [${f}] → ${w}`); }
  assert.deepEqual(bad, []);
});
test('지도 글이 부른 동은 그 구에 있고, 명소의 동 이름이 한국어·영어 글에 모두 나온다', () => {
  const bad: string[] = [];
  for (const n of MAP_NOTES) {
    const g = guOf(n.id), c = n.id.split(':').pop()!, ko = n.ko.join(' '), en = n.en.join(' ');
    const enOf = Object.fromEntries((J(`${GEO}emd/${c}.json`).items as { ko: string; en: string }[]).map((x) => [x.ko, x.en]));
    for (const [what, ds] of n.marks) for (const d of ds.split(/,(?!\d)|\|/)) {
      if (!g.names.includes(d)) { bad.push(`${g.ko}: ${what} 의 ${d} 이 없음`); continue; }
      if (!ko.includes(d)) bad.push(`${g.ko}: 한국어 글에 ${d}(${what})이 없음`);
      if (n.en.length && !en.includes(enOf[d])) bad.push(`${g.ko}: 영어 글에 ${enOf[d]}(${what})이 없음`);
    }
  }
  assert.deepEqual(bad, []);
});
test('지도 글: 두 문단씩, 길이·쉬운 말·영어 쪽 한글 없음', () => {
  for (const n of MAP_NOTES) {
    const k = guOf(n.id).ko, len = n.ko.join('').length, gu = isGu(n.id);
    assert.ok((n.ko.length === n.en.length || !n.en.length) && (n.ko.length === 2 || (gu && n.ko.length === 1)), k);
    assert.ok(len >= (gu ? 110 : 190) && len <= 360, `${k}: ${len}자`);
    const plain = [...guOf(n.id).names, ...(n.marks ?? []).map((m) => m[0])].reduce((s, x) => s.replaceAll(x, '○'), n.ko.join(' '));   // '양사면' 속의 '사면', '나리분지'의 '분지' 같은 것은 땅·명소 이름
    for (const w of HARD) assert.ok(!plain.includes(w), `${k}: 어려운 말 '${w}'`);
    assert.ok(!/(?<!처)인구|명이 살/.test(n.ko.join(' ')), `${k}: 인구`);   // '처인구'는 구 이름
    assert.ok(!/[가-힣]/.test(n.en.join(' ')), `${k}: 영어 글에 한글`);
  }
});
test('동 지도: 25개 구 모두 칸·번호가 빠짐없고, 이름이 드는 폭은 지도 최대 폭을 넘지 않는다', () => {
  for (const s of SEOUL) for (const en of [false, true]) {
    const c = s.id.split(':').pop()!, u = J(`${GEO}emd/${c}.json`), order = DONGS[s.ko].map((r) => r.adm);
    const items = order.map((ko, i) => { const it = u.items.find((x: { ko: string }) => x.ko === ko); assert.ok(it, `${s.ko} ${ko}`); const text = en ? emdShortEn(it.en) : it.ko; return { id: it.id, text, two: en && / \S+$/.test(text) ? text.replace(/ (\S+)$/, '\n$1') : null, no: i + 1 }; });
    const m = buildDongMap({ topo: J(`${GEO}emd/${c}.topo.json`) as DongTopo, items, labels: u.labels, touch: {}, river: '한강' });
    assert.equal(m.cells.length, u.items.length, s.ko);
    assert.deepEqual(m.names.map((x) => x.no), order.map((_, i) => i + 1));
    assert.ok(m.names.every((x) => x.min === null || x.min <= m.maxW), s.ko);
    assert.ok(m.vb[3] / m.vb[2] * m.maxW <= 761, `${s.ko} 높이`);
    assert.ok(m.scale, `${s.ko} 축척`);
  }
});
