// 글에 그대로 쓴 지도 사실(src/lib/map-facts.ts)이 앱과 같은 경계 자료와 맞는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { feature } from 'topojson-client';
import { DATA_VER } from '../../src/consts.ts';
import { SEOUL_FACTS as S, SIDO_FACTS as K, BUSAN_FACTS as B, GYEONGGI_FACTS as GG, FROM_JUNG, REGION_FACTS, type RegionFacts } from '../../src/lib/map-facts.ts';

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

/** 지역 한 곳의 표: 이름 → 넓이·상자·이웃 이름·다른 땅과 나누지 않는 경계의 길이(㎞, 바닷가 — 강 띠에 닿은 곳도 든다) */
function table(key: string, layer: 'sgg' | 'si') {
  const t = J(`${key}-sgg.topo.json`), obj = t.objects[layer] as { geometries: G[] }, idOf = (p: Record<string, string>) => p[`${layer}Id`], nameOf = (p: Record<string, string>) => p[`${layer}Name`];
  const used = new Map<number, number>();
  for (const o of [obj, t.objects.out as { geometries: G[] }]) for (const z of o.geometries) for (const k of arcsOf(z)) used.set(k, (used.get(k) ?? 0) + 1);
  const nb = J('neighbors.json')[layer] as Record<string, string[]>, names = new Map(obj.geometries.map((z) => [idOf(z.properties), nameOf(z.properties)]));
  const m = new Map(measured(t as never, obj).map((x) => [nameOf(x.p), x]));
  return new Map(obj.geometries.map((z) => {
    const alone = [...arcsOf(z)].filter((k) => used.get(k) === 1);
    const lines = (feature(t, { type: 'MultiLineString', arcs: alone.map((k) => [k]) } as never) as unknown as { geometry: { coordinates: Ring[] } }).geometry.coordinates;
    const open = lines.reduce((s, l) => s + l.slice(1).reduce((v, p, i) => v + Math.hypot((p[0] - l[i][0]) * Math.cos(p[1] * RAD), p[1] - l[i][1]) * 111.2, 0), 0);
    const all = nb[idOf(z.properties)] ?? [];
    return [nameOf(z.properties), { ...m.get(nameOf(z.properties))!, open, near: all.filter((n) => names.has(n)).map((n) => names.get(n)!), away: all.filter((n) => !names.has(n)) }] as const;
  }));
}
const chained = (list: string[], t: ReturnType<typeof table>) => list.slice(1).forEach((x, i) => assert.ok(t.get(list[i])!.near.includes(x), `${list[i]} 와 ${x} 가 이웃이 아님`));
const farthest = (t: ReturnType<typeof table>, k: number, d: number) => [...t].sort((a, b) => d * (a[1].b[k] - b[1].b[k]))[0][0];

test('부산: 바닷가 열 곳 · 안쪽 여섯 곳 · 낙동강 건너 · 넓이 · 끝', () => {
  const t = table('busan', 'sgg');
  assert.deepEqual([...t].filter(([, x]) => x.open > 1).map(([k]) => k).sort(), [...B.coast, B.island].sort());
  assert.deepEqual([...t].filter(([, x]) => x.open === 0).map(([k]) => k).sort(), [...B.inner].sort());
  chained(B.coast, t);
  assert.deepEqual([...t.get('강서구')!.near].sort(), [...B.river].sort());
  const total = [...t.values()].reduce((s, x) => s + x.area, 0), by = [...t].sort((a, b) => b[1].area - a[1].area);
  assert.deepEqual(by.slice(0, 2).map(([k]) => k), B.two);
  const share = (by[0][1].area + by[1][1].area) / total; assert.ok(share > 0.5 && share < 0.55, String(share));
  assert.equal(by.at(-1)![0], B.smallest); assert.ok(by[0][1].area / by.at(-1)![1].area > 70, '기장군은 중구의 70배가 넘는다');
  for (const [k, x] of t) assert.ok(k === B.hub ? x.near.length === B.hubNeighbors : x.near.length < B.hubNeighbors, k);
  assert.deepEqual({ n: farthest(t, 3, -1), s: farthest(t, 1, 1), e: farthest(t, 2, -1), w: farthest(t, 0, 1) }, B.ends);
  assert.ok(t.get('금정구')!.b[3] > t.get('북구')!.b[3], '금정구가 북구보다 북쪽까지');
  const mid = (k: string, i: number) => (t.get(k)!.b[i] + t.get(k)!.b[i + 2]) / 2;
  assert.ok(mid('금정구', 1) > mid('동래구', 1) && mid('동래구', 1) > mid('연제구', 1), '위에서부터 금정구·동래구·연제구');
  chained(['금정구', '동래구', '연제구', '부산진구'], t);
  assert.ok(mid('부산진구', 0) < mid('연제구', 0), '부산진구는 연제구의 서쪽');
  assert.ok(mid('북구', 1) > mid('사상구', 1) && mid('사상구', 1) > mid('사하구', 1), '위에서부터 북구·사상구·사하구');
  chained(['북구', '사상구', '사하구'], t);
});

test('경기: 서울 둘레 열두 곳 · 가장자리 열두 곳 · 남는 일곱 곳', () => {
  const t = table('gyeonggi', 'si'), seoul = new Set((J('seoul-sgg.topo.json').objects.sgg.geometries as G[]).map((z) => z.properties.sggId));
  const touch = (k: string) => t.get(k)!.away.filter((n) => seoul.has(n)).length;
  assert.deepEqual([...t.keys()].sort(), [...GG.ring, ...GG.edge, ...GG.rest].sort());   // 서른한 곳이 한 번씩
  assert.deepEqual([...t.keys()].filter((k) => touch(k) > 0).sort(), [...GG.ring].sort());
  chained(GG.ring, t); chained(GG.edge, t);
  // 부천시와 김포시 사이는 인천 계양구
  assert.ok(!t.get('부천시')!.near.includes('김포시'));
  for (const k of ['부천시', '김포시']) assert.ok(t.get(k)!.away.includes('kr:sgg:28245'), `${k} 와 계양구`);
  for (const k of GG.edge) assert.ok(t.get(k)!.away.length > 0 || t.get(k)!.open > 10, `${k} 는 가장자리`);
  for (const k of GG.rest) assert.ok(t.get(k)!.away.length === 0 && t.get(k)!.open < 1, `${k} 는 안쪽`);
  // 도는 방향: 서울 가운데에서 본 각이 한 방향으로만 바뀐다
  const o = [126.99, 37.55], ang = (k: string) => { const b = t.get(k)!.b; return Math.atan2((b[1] + b[3]) / 2 - o[1], ((b[0] + b[2]) / 2 - o[0]) * Math.cos(o[1] * RAD)) / RAD; };
  const turn = (list: string[]) => list.slice(1).map((x, i) => ((ang(x) - ang(list[i]) + 540) % 360) - 180);
  assert.ok(turn(GG.ring).every((d) => d < 0), `시계 방향 ${turn(GG.ring).map(Math.round)}`);
  assert.ok(turn(GG.edge).every((d) => d > 0), `시계 반대 방향 ${turn(GG.edge).map(Math.round)}`);
  // 남는 일곱 곳: 동두천시만 서울보다 북쪽
  for (const k of GG.rest) assert.equal((t.get(k)!.b[1] + t.get(k)!.b[3]) / 2 > o[1], k === '동두천시', k);
  const by = [...t].sort((a, b) => b[1].area - a[1].area), total = by.reduce((s, [, x]) => s + x.area, 0);
  assert.deepEqual(by.slice(0, 3).map(([k]) => k), GG.widest); assert.equal(by.at(-1)![0], GG.smallest);
  const share = by.slice(0, 3).reduce((s, [, x]) => s + x.area, 0) / total; assert.ok(share > 0.24 && share < 0.26, String(share));
  assert.ok(by[0][1].area / by.at(-1)![1].area > 20, '양평군은 구리시의 스무 배가 넘는다');
  assert.deepEqual({ n: farthest(t, 3, -1), s: farthest(t, 1, 1), e: farthest(t, 2, -1) }, GG.ends);
  // 이름이 닮은 곳
  const near = (k: string) => [...t.get(k)!.near].sort(), mx = (k: string) => (t.get(k)!.b[0] + t.get(k)!.b[2]) / 2;
  assert.ok(!near('양주시').includes('남양주시'));
  for (const k of ['의정부시', '포천시']) assert.ok(near('양주시').includes(k) && near('남양주시').includes(k), k);
  assert.deepEqual(near('동두천시'), ['양주시', '연천군', '포천시']);
  assert.ok(near('이천시').includes('여주시') && mx('이천시') < mx('여주시'));
  assert.ok(near('성남시').includes('광주시') && mx('성남시') < mx('광주시'));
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

test('이름이 같은 구: 중구에서 본 방향 · 부산 중구는 남쪽', () => {
  const cen = (g: { type: string; coordinates: unknown }) => { let A = 0, X = 0, Y = 0; for (const [q] of (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as Ring[][]) for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const c = q[j][0] * q[i][1] - q[i][0] * q[j][1]; A += c; X += (q[j][0] + q[i][0]) * c; Y += (q[j][1] + q[i][1]) * c; } return [X / 3 / A, Y / 3 / A]; };
  for (const [key, dirs] of Object.entries(FROM_JUNG)) {
    const t = J(`${key}-sgg.topo.json`);
    const own = (feature(t, t.objects.sgg) as unknown as { features: { properties: Record<string, string>; geometry: { type: string; coordinates: unknown } }[] }).features.filter((f) => f.properties.region === key);
    const at = new Map(own.map((f) => [f.properties.sggName, cen(f.geometry)])), o = at.get('중구')!;
    for (const [gu, want] of Object.entries(dirs)) {
      const p = at.get(gu)!, a = Math.atan2(p[1] - o[1], (p[0] - o[0]) * Math.cos(o[1] * RAD)) / RAD;
      assert.equal(['동', '북동', '북', '북서', '서', '남서', '남', '남동'][Math.round(((a + 360) % 360) / 45) % 8], want, `${key} ${gu}`);
    }
    if (key === 'busan') { const ys = [...at.values()].map((v) => v[1]).sort((a, b) => a - b); assert.ok(ys.indexOf(o[1]) < ys.length / 3, '부산 중구는 남쪽'); }
  }
});

// 백지도 설명 글 11개 지역(REGION_FACTS): 지역마다 같은 것을 본다
const SGG = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../../src/data/search-sgg.json'), 'utf8')).items as { id: string; region: string }[];
const regionOfId = new Map(SGG.map((x) => [x.id, x.region]));
const sorted = (x: Iterable<string>) => [...x].sort();
for (const [key, F] of Object.entries(REGION_FACTS) as [string, RegionFacts][]) test(`백지도 글의 사실: ${key}`, () => {
  const t = table(key, F.layer), all = [...t.keys()], topo = J(`${key}-sgg.topo.json`);
  assert.deepEqual(sorted(Object.values(F.groups).flat()), sorted(all), '묶음이 모든 곳을 한 번씩');
  // 바다: 양구군은 북한 쪽 경계의 단순화 틈(2㎞)이 있어 북한과 닿는 곳은 5㎞ 넘을 때만 바닷가로 본다
  const kp = new Set((topo.objects.out.geometries as G[]).filter((z) => z.properties.sido === 'kp').flatMap((z) => [...arcsOf(z)]));
  const nk = (topo.objects[F.layer].geometries as G[]).filter((z) => [...arcsOf(z)].some((k) => kp.has(k))).map((z) => z.properties[`${F.layer}Name`]);
  const sea = (k: string) => t.get(k)!.open > (nk.includes(k) ? 5 : 1);
  assert.deepEqual(sorted(all.filter(sea)), sorted(F.coast), '바다에 닿는 곳');
  assert.deepEqual(sorted(all.filter((k) => !sea(k) && !nk.includes(k) && !t.get(k)!.away.length)), sorted(F.inner), '안쪽');
  for (const c of F.chains) chained([...c], t);
  assert.deepEqual(Object.fromEntries(all.filter((k) => t.get(k)!.near.length === 1).sort().map((k) => [k, t.get(k)!.near[0]])), Object.fromEntries(Object.entries(F.only).sort()), '이웃이 하나뿐인 곳');
  assert.deepEqual(sorted(all.filter((k) => !t.get(k)!.near.length)), sorted(F.alone), '이웃이 없는 곳');
  const most = Math.max(...all.map((k) => t.get(k)!.near.length));
  assert.equal(most, F.hubNeighbors); assert.deepEqual(sorted(all.filter((k) => t.get(k)!.near.length === most)), sorted(F.hub), '이웃이 가장 많은 곳');
  assert.deepEqual({ n: farthest(t, 3, -1), s: farthest(t, 1, 1), e: farthest(t, 2, -1), w: farthest(t, 0, 1) }, F.ends, '끝');
  const by = [...t].sort((a, b) => b[1].area - a[1].area), total = by.reduce((s, [, x]) => s + x.area, 0), area = (k: string) => t.get(k)!.area;
  assert.deepEqual(by.slice(0, F.widest.length).map(([k]) => k), [...F.widest], '넓은 차례'); assert.equal(by.at(-1)![0], F.smallest, '가장 작은 곳');
  const share = F.widest.reduce((s, k) => s + area(k), 0) / total; assert.ok(share > F.share[0] && share < F.share[1], `몫 ${share}`);
  const [big, small, n] = F.times; assert.ok(area(big) / area(small) > n, `${big}/${small} = ${area(big) / area(small)}`);
  const touch: Record<string, string[]> = nk.length ? { kp: nk } : {};
  for (const k of all) for (const id of t.get(k)!.away) { const rk = regionOfId.get(id)!; if (!(touch[rk] ??= []).includes(k)) touch[rk].push(k); }
  assert.deepEqual(Object.fromEntries(Object.entries(touch).map(([k, v]) => [k, sorted(v)]).sort()), Object.fromEntries(Object.entries(F.touch).map(([k, v]) => [k, sorted(v)]).sort()), '다른 시·도와 맞닿은 곳');
  const mid = (k: string) => { const b = t.get(k)!.b; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
  for (const [from, to] of Object.entries(F.dirs ?? {})) for (const [k, want] of Object.entries(to)) {
    const o = mid(from), p = mid(k), a = Math.atan2(p[1] - o[1], (p[0] - o[0]) * Math.cos(o[1] * RAD)) / RAD;
    assert.equal(['동', '북동', '북', '북서', '서', '남서', '남', '남동'][Math.round(((a + 360) % 360) / 45) % 8], want, `${from} 에서 본 ${k}`);
  }
});

test('가이드 G9: 옛 대명1동에서 나온 여섯 동은 서로 붙어 있고 남구의 서쪽 · G10: 옹진군의 면은 서로 맞닿지 않음', () => {
  const f = J('emd/27200.json') as { items: { id: string; ko: string }[]; neighbors: Record<string, string[]>; labels: Record<string, number[]> };
  const id = new Map(f.items.map((i) => [i.ko, i.id])), six = ['대명1동', '대명4동', '대명6동', '대명9동', '대명10동', '대명11동'].map((k) => id.get(k)!);
  const seen = new Set([six[0]]), todo = [six[0]];
  while (todo.length) for (const n of f.neighbors[todo.pop()!] ?? []) if (six.includes(n) && !seen.has(n)) { seen.add(n); todo.push(n); }
  assert.equal(seen.size, 6, '여섯 동이 이어짐');
  const lon = (i: string) => f.labels[i][0], rest = f.items.map((i) => i.id).filter((i) => !six.includes(i));
  const mid = (l: string[]) => l.reduce((s, i) => s + lon(i), 0) / l.length;
  assert.ok(mid(six) < mid(rest), '여섯 동이 서쪽');
  const o = J('emd/28720.json') as { items: { id: string }[]; neighbors: Record<string, string[]> };
  for (const it of o.items) assert.equal((o.neighbors[it.id] ?? []).length, 0);
});

test('가이드 G7: 옛 시흥군·광주군·양주군에서 나온 시는 군마다 서로 이어진 한 덩어리', () => {
  // 묶음은 src/lib/gg-cities.ts 의 old 칸과 같다(그 파일이 묶음 수 6·3·5 를 빌드에서 확인)
  const OLD: Record<string, string[]> = { siheung: ['안양시', '광명시', '과천시', '의왕시', '군포시', '시흥시'], gwangju: ['성남시', '하남시', '광주시'], yangju: ['의정부시', '동두천시', '구리시', '남양주시', '양주시'] };
  const items = (J('units.json').regions as { key: string; items: { id: string; ko: string }[] }[]).find((r) => r.key === 'gyeonggi')!.items;
  // 이웃 자료는 일반구 단위(안양 만안구 41171 등) → 구를 그 시(코드 끝자리 0)로 묶는다
  const raw = J('neighbors.json').sgg as Record<string, string[]>, own = new Set(items.map((x) => x.id));
  const cityOf = (id: string) => { const c = id.slice(0, -1) + '0'; return own.has(id) ? id : own.has(c) ? c : id; };
  const nb = new Map<string, Set<string>>();
  for (const [id, list] of Object.entries(raw)) { const c = cityOf(id); if (!nb.has(c)) nb.set(c, new Set()); for (const n of list) if (cityOf(n) !== c) nb.get(c)!.add(cityOf(n)); }
  for (const [old, names] of Object.entries(OLD)) {
    const ids = names.map((ko) => items.find((x) => x.ko === ko)!.id);
    const seen = new Set([ids[0]]), todo = [ids[0]];
    while (todo.length) for (const n of nb.get(todo.pop()!) ?? []) if (ids.includes(n) && !seen.has(n)) { seen.add(n); todo.push(n); }
    assert.equal(seen.size, ids.length, `${old} 에서 나온 시가 이어짐`);
  }
});

test('가이드 G11: 나뉜 두 동(세종 반곡·집현, 영종 운서1·2)과 합친 동(나주 세 동, 광명2·3)은 서로 맞닿음', () => {
  for (const [code, names] of [['36110', ['반곡동', '집현동']], ['28155', ['운서1동', '운서2동']], ['12170', ['영강동', '영산동', '이창동']], ['41210', ['광명2동', '광명3동']]] as [string, string[]][]) {
    const u = J(`emd/${code}.json`) as { items: { id: string; ko: string }[]; neighbors: Record<string, string[]> };
    const ids = names.map((ko) => { const it = u.items.find((x) => x.ko === ko); assert.ok(it, `${code} 에 ${ko}`); return it.id; });
    const seen = new Set([ids[0]]), todo = [ids[0]];
    while (todo.length) for (const n of u.neighbors[todo.pop()!] ?? []) if (ids.includes(n) && !seen.has(n)) { seen.add(n); todo.push(n); }
    assert.equal(seen.size, ids.length, `${names.join('·')} 이 이어짐`);
  }
});
