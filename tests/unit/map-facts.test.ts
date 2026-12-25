// 글에 그대로 쓴 지도 사실(src/lib/map-facts.ts)이 앱과 같은 경계 자료와 맞는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { feature } from 'topojson-client';
import { DATA_VER } from '../../src/consts.ts';
import { SEOUL_FACTS as S, SIDO_FACTS as K } from '../../src/lib/map-facts.ts';

const GEO = path.join(import.meta.dirname, '../../public/data/geo', DATA_VER);
const J = (f: string) => JSON.parse(fs.readFileSync(path.join(GEO, f), 'utf8'));
type G = { arcs: unknown; properties: Record<string, string> };
const arcsOf = (o: { arcs?: unknown; geometries?: G[] }) => { const s = new Set<number>(); const w = (x: unknown): void => { if (Array.isArray(x)) x.forEach(w); else if (typeof x === 'number') s.add(x < 0 ? ~x : x); }; (o.geometries ?? [o]).forEach((z) => w(z.arcs)); return s; };
type Ring = [number, number][];
const RAD = Math.PI / 180;
/** 넓이(㎢)와 경위도 상자 */
function measure(geom: { type: string; coordinates: unknown }) {
  const polys = (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates) as Ring[][];
  let area = 0; const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const poly of polys) poly.forEach((q, hole) => {
    let a = 0;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      a += (q[i][0] - q[j][0]) * RAD * (Math.sin(q[i][1] * RAD) + Math.sin(q[j][1] * RAD));
      b[0] = Math.min(b[0], q[i][0]); b[1] = Math.min(b[1], q[i][1]); b[2] = Math.max(b[2], q[i][0]); b[3] = Math.max(b[3], q[i][1]);
    }
    area += (hole ? -1 : 1) * Math.abs(a) * 6371.0088 ** 2 / 2;
  });
  return { area, b };
}
const measured = (t: never, obj: { geometries: G[] }) => (feature(t, obj as never) as unknown as { features: { properties: Record<string, string>; geometry: { type: string; coordinates: unknown } }[] }).features.map((f) => ({ p: f.properties, ...measure(f.geometry) }));

test('서울: 한강에 닿는 구 · 넓은/작은 구 · 끝 · 안쪽 구', () => {
  const t = J('seoul-sgg.topo.json'), wet = arcsOf(t.objects.water);
  const gu = t.objects.sgg.geometries as G[];
  const river = gu.filter((z) => [...arcsOf(z)].some((k) => wet.has(k))).map((z) => z.properties.sggName);
  assert.deepEqual([...river].sort(), [...S.riverNorth, ...S.riverSouth].sort());
  const m = measured(t as never, t.objects.sgg);
  // 서쪽부터: 구의 가운데 경도
  const mid = (ko: string) => { const x = m.find((o) => o.p.sggName === ko)!; return (x.b[0] + x.b[2]) / 2; };
  for (const list of [S.riverNorth, S.riverSouth]) assert.deepEqual([...list].sort((a, b) => mid(a) - mid(b)), list);
  const by = [...m].sort((a, b) => b.area - a.area);
  assert.equal(by[0].p.sggName, S.widest); assert.equal(by.at(-1)!.p.sggName, S.smallest);
  assert.ok(by[0].area / by.at(-1)!.area > 4, '서초구는 중구의 네 배를 넘는다');
  const far = (k: number, d: number) => [...m].sort((a, b) => d * (a.b[k] - b.b[k]))[0].p.sggName;
  assert.deepEqual({ n: far(3, -1), s: far(1, 1), e: far(2, -1), w: far(0, 1) }, S.ends);
  const nb = J('neighbors.json').sgg as Record<string, string[]>, own = new Set(gu.map((z) => z.properties.sggId));
  assert.deepEqual(gu.filter((z) => nb[z.properties.sggId].every((n) => own.has(n))).map((z) => z.properties.sggName).sort(), [...S.inner].sort());
});

test('시·도: 바다에 닿지 않는 곳 · 충북의 이웃 · 넓은/작은 곳', () => {
  const t = J('sido.topo.json'), sido = t.objects.sido.geometries as G[];
  const sets = new Map(sido.map((z) => [z.properties.sido, arcsOf(z)]));
  const used = new Map<number, number>(); for (const s of sets.values()) for (const k of s) used.set(k, (used.get(k) ?? 0) + 1);
  assert.deepEqual([...sets].filter(([, s]) => [...s].every((k) => used.get(k)! > 1)).map(([c]) => c).sort(), [...K.noSea].sort());
  const near = (c: string) => [...sets].filter(([o, s]) => o !== c && [...s].some((k) => sets.get(c)!.has(k))).map(([o]) => o);
  assert.deepEqual(near('43').sort(), [...K.chungbukNeighbors].sort());
  for (const c of sets.keys()) if (c !== '43') assert.ok(near(c).length < K.chungbukNeighbors.length, `${c} 의 이웃 수`);
  const m = measured(t as never, t.objects.sido).sort((a, b) => b.area - a.area);
  assert.equal(m[0].p.sido, K.widest); assert.equal(m.at(-1)!.p.sido, K.smallest);
});
