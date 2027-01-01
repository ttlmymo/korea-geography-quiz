// 기후 그래프 찾기(2027-01-01): 자료 모양 · 설명 글의 숫자 · 보기 짝 · 판 · 다시 내기 · 그래프 · 번호 자리 · 문구
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { feature } from 'topojson-client';
import { CLIMATE_ROUND, PIN_R, STATIONS, apart, climateQuestions, graphSvg, rainShare, spreadPins, stationOf, yearRain, type Station } from '../../src/app/climate.ts';
import { answer, createDeck, current, isDone, isNamed, restoreDeck, summary } from '../../src/app/core/deck.ts';
import { rngFrom } from '../../src/app/core/rng.ts';
import { UI_EN, UI_KO } from '../../src/app/text/ui.ts';
import { project } from '../../src/app/map/project.ts';
import { DATA_VER } from '../../src/consts.ts';
import { reg } from './fixtures.ts';

const root = path.join(import.meta.dirname, '../..');
const by = (id: string) => stationOf(id);
const has = (s: Station, ...parts: [string, string][]) => { for (const [k, e] of parts) { assert.ok(s.storyKo.includes(k), `${s.ko}: ${k}`); assert.ok(s.storyEn.includes(e), `${s.en}: ${e}`); } };
const SEOUL = by('seoul');

test('자료: 12곳, 달마다 값 12개, 그래프 눈금 안, 이름이 겹치지 않는다', () => {
  assert.equal(STATIONS.length, 12);
  for (const k of ['id', 'ko', 'en'] as const) assert.equal(new Set(STATIONS.map((s) => s[k])).size, 12);
  for (const s of STATIONS) {
    assert.equal(s.temp.length, 12); assert.equal(s.rain.length, 12);
    assert.ok(s.temp.every((v) => v > -10 && v < 40) && s.rain.every((v) => v > 0 && v < 500), s.ko);
    assert.ok(s.mark.length && s.mark.every((m) => m >= 1 && m <= 12), s.ko);
    // 답한 뒤에야 보이는 이름이 영어·한국어 짝으로 있다
    assert.equal(!!s.optKo, !!s.optEn); assert.ok(s.atKo && s.storyKo && s.storyEn);
  }
});

test('자료: 관측소가 적어 둔 시·도·시·군의 칸 안에 있고, 그 이름이 행정구역 글에 들어 있다', () => {
  const dir = path.join(root, 'public/data/geo', DATA_VER);
  const inRing = (r: number[][], x: number, y: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const files = new Map<string, any>();
  for (const s of STATIONS) {
    const p = reg.place(s.cell);
    assert.ok(p, s.cell);
    const file = p.region.layer === 'sido' ? 'sido' : `${p.region.key}-sgg`;
    if (!files.has(file)) files.set(file, JSON.parse(fs.readFileSync(path.join(dir, `${file}.topo.json`), 'utf8')));
    const topo = files.get(file);
    const hit = Object.values<any>(topo.objects).flatMap((o) => { const f: any = feature(topo, o); return f.features ?? [f]; })
      .filter((g: any) => JSON.stringify(g.properties ?? {}).includes(s.cell) || g.id === s.cell)
      .some((g: any) => (g.geometry.type === 'Polygon' ? [g.geometry.coordinates] : g.geometry.coordinates).some((q: number[][][]) => inRing(q[0], s.lon, s.lat)));
    assert.ok(hit, `${s.ko} 좌표가 ${p.item.ko} 안에 없다`);
    assert.ok(s.atKo.includes(p.item.ko), s.atKo);
  }
});

test('설명: 글 속 숫자가 자료에서 다시 셈한 값과 같다(한·영)', () => {
  const t1 = (v: number) => v.toFixed(1), r0 = (v: number) => String(Math.round(v)), pc = (v: number) => `${Math.round(v * 100)}%`;
  const jan = (s: Station): [string, string] => [`${t1(s.temp[0])}℃`, `${t1(s.temp[0])}°C`];
  const mm = (v: number): [string, string] => [`${r0(v)}mm`, `${r0(v)} mm`];
  const range = (s: Station) => Math.max(...s.temp) - Math.min(...s.temp);
  const max = (f: (s: Station) => number) => STATIONS.reduce((a, b) => (f(b) > f(a) ? b : a)).id;
  for (const id of ['cheorwon', 'gangneung', 'andong', 'mokpo', 'busan', 'jeju', 'seogwipo']) has(by(id), jan(by(id)));
  const c = by('cheorwon'); has(c, [`${t1(c.temp[7] - c.temp[0])}℃`, `${t1(c.temp[7] - c.temp[0])}°C`]); assert.equal(max(range), 'cheorwon');
  has(SEOUL, [pc(rainShare(SEOUL, [6, 7, 8])), pc(rainShare(SEOUL, [6, 7, 8]))], mm(SEOUL.rain[6]));
  const d = by('daegwallyeong'); has(d, [`${t1(d.temp[7])}℃`, `${t1(d.temp[7])}°C`]); assert.equal(Math.max(...d.temp), d.temp[7]);
  has(by('gangneung'), jan(SEOUL), mm(by('gangneung').rain[8]));
  const u = by('ulleungdo'); for (const s of [u, SEOUL]) has(u, [pc(rainShare(s, [12, 1, 2])), pc(rainShare(s, [12, 1, 2]))]);
  const b = by('baengnyeongdo'); has(b, mm(yearRain(b)), mm(b.rain[6])); assert.equal(max((s) => -yearRain(s)), 'baengnyeongdo'); assert.equal(Math.max(...b.rain), b.rain[6]);
  const a = by('andong'); has(a, mm(a.rain[6]), mm(SEOUL.rain[6])); assert.equal(Math.max(...a.rain), a.rain[6]);
  const m = by('mokpo'); has(m, mm(m.rain[6])); assert.ok(Math.abs(m.rain[6] / SEOUL.rain[6] - 0.5) < 0.05);
  const p = by('busan'); has(p, mm(p.rain[3]), mm(SEOUL.rain[3]));
  const g = by('geoje'); has(g, mm(yearRain(g)), mm(yearRain(SEOUL))); assert.ok(g.mark.every((x) => g.rain[x - 1] > 200));
  // '5월부터 달마다 200mm 넘게': 이어지는 여름 달이 모두 넘는다
  assert.ok([5, 6, 7, 8, 9].every((x) => g.rain[x - 1] > 200), `거제 ${g.rain}`);
  const j = by('jeju'); has(j, mm(j.rain[7])); assert.equal(Math.max(...j.rain), j.rain[7]);
  const w = by('seogwipo'); has(w, mm(w.rain[4])); assert.equal(max((s) => s.temp[0]), 'seogwipo'); assert.equal(max(yearRain), 'seogwipo');
});

test('보기: 그래프만으로 가를 수 없는 짝은 함께 내지 않는다', () => {
  const no = [['jeju', 'seogwipo'], ['busan', 'geoje'], ['busan', 'jeju'], ['baengnyeongdo', 'andong'], ...['andong', 'busan', 'mokpo', 'geoje'].map((x) => ['gangneung', x])];
  for (const [a, b] of no) { assert.ok(!apart(by(a), by(b)), `${a}–${b}`); assert.ok(!apart(by(b), by(a))); }
  for (const s of STATIONS) assert.ok(STATIONS.filter((o) => o !== s && apart(s, o)).length >= 3, s.ko);
});

test('판: 10문제, 같은 답 없음, 보기 넷(정답 포함 · 겹침 없음 · 정답과 가를 수 있음), 이미 낸 곳은 뒤로', () => {
  for (let i = 1; i <= 200; i++) {
    const qs = climateQuestions(rngFrom(i));
    assert.equal(qs.length, CLIMATE_ROUND);
    assert.equal(new Set(qs.map((q) => q.id)).size, CLIMATE_ROUND);
    for (const q of qs) {
      assert.equal(q.mode, 'choose');
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.options!.includes(q.id));
      assert.ok(q.options!.every((o) => o === q.id || apart(by(q.id), by(o))));
    }
    const seen = new Set(qs.map((q) => q.id));
    const b = climateQuestions(rngFrom(i + 1000), seen);
    assert.ok(b.slice(0, 2).every((q) => !seen.has(q.id)));
  }
});

test('한 판: 틀린 문제는 같은 보기로 다시 나오고, 저장된 판으로 되살아나지 않는다', () => {
  assert.ok(!isNamed('climate'));
  const qs = climateQuestions(rngFrom(3));
  let d = createDeck('climate', qs, { seed: 3 });
  d = answer(d, { result: 'wrong', tapped: qs[0].options!.find((o) => o !== qs[0].id)! });
  const again = d.queue.slice(1).find((q) => q.id === qs[0].id)!;
  assert.deepEqual(again, { ...qs[0], retry: 1 });
  while (!isDone(d)) d = answer(d, { result: 'correct' });
  assert.equal(current(d), null);
  assert.equal(d.queue.length, CLIMATE_ROUND + 1);
  assert.deepEqual([summary(d).firstTry, summary(d).total], [CLIMATE_ROUND - 1, CLIMATE_ROUND]);
  assert.equal(restoreDeck(JSON.parse(JSON.stringify(createDeck('climate', qs, { seed: 3 })))), null);
});

test('그래프: 막대 12 · 점 12 · 띠는 표시할 달만큼, 잘못된 숫자가 없다', () => {
  for (const s of STATIONS) for (const [w, h, fs] of [[343, 214, 14], [288, 170, 14], [760, 480, 16]] as const) for (const L of [UI_KO, UI_EN]) {
    const svg = graphSvg(s, w, h, L.climate.graph, { fs, mark: s.mark });
    const n = (c: string) => svg.split(`class="${c}"`).length - 1;
    assert.deepEqual([n('cg-rain'), n('cg-dot'), n('cg-mark')], [12, 12, s.mark.length]);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    // 묻는 동안 그림 글에 이름이 드러나지 않는다
    assert.ok(!svg.includes(s.ko) && !svg.includes(s.en));
  }
});

test('작은 지도: 어떤 보기 넷도 번호가 겹치지 않고 지도 안에 있다', () => {
  const [x0, y0] = project(124.35, 38.65), [x1, y1] = project(131.5, 32.55);
  for (const w of [127, 151, 176]) {
    const k = w / (x1 - x0), h = Math.round((y1 - y0) * k);
    for (let i = 1; i <= 100; i++) for (const q of climateQuestions(rngFrom(i))) {
      const at = q.options!.map((o) => { const [x, y] = project(by(o).lon, by(o).lat); return [(x - x0) * k, (y - y0) * k] as [number, number]; });
      const p = spreadPins(at, w, h);
      p.forEach(([x, y], a) => {
        assert.ok(x >= PIN_R && x <= w - PIN_R && y >= PIN_R && y <= h - PIN_R);
        assert.ok(Math.hypot(x - at[a][0], y - at[a][1]) < PIN_R * 1.6, `${q.options![a]} 가 제자리에서 너무 멀다 ${Math.hypot(x - at[a][0], y - at[a][1])}`);
        for (let b = a + 1; b < p.length; b++) assert.ok(Math.hypot(x - p[b][0], y - p[b][1]) >= PIN_R * 2, `${w} ${q.options}`);
      });
    }
  }
});

test('문구: 두 말에 같은 칸이 있고 한국어는 해요체', () => {
  assert.deepEqual(Object.keys(UI_KO.climate).sort(), Object.keys(UI_EN.climate).sort());
  for (const U of [UI_KO, UI_EN]) { assert.equal(U.climate.graph.months.length, 12); assert.equal(U.climate.cols.length, 3); assert.ok(U.kind.climate); assert.ok(U.climate.lead.includes(String(CLIMATE_ROUND))); }
  for (const s of STATIONS) { assert.doesNotMatch(s.storyKo, /니다[.]/); assert.match(s.storyKo, /요\.$/); }
});
