// 전국 지도의 울릉도·독도 확대 상자와 잇는 선(2027-01-02, src/app/map/callout.ts · east-isles.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { FAR_ISLES, farPolys } from '../../src/lib/far-isles.ts';
import { calloutPlace, isleShape, type Rect } from '../../src/app/map/callout.ts';
import { EAST_CELL, EAST_ISLES } from '../../src/app/map/east-isles.ts';
import { buildShapes } from '../../src/app/map/shapes.ts';
import { boxHits } from '../../src/app/map/poly.ts';
import { boxOf } from '../../src/app/map/project.ts';
import { fitView, viewBox } from '../../src/app/map/view.ts';
import { textWidth } from '../../src/app/map/labelfit.ts';

const root = path.join(import.meta.dirname, '../..');
const read = (rel: string) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const src = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const VER = (src('src/consts.ts').match(/DATA_VER\s*=\s*'([^']+)'/) ?? [])[1];
const topo = read(`public/data/geo/${VER}/sido.topo.json`);
const geoms = topo.objects.sido.geometries as { properties: { id: string; l: [number, number, number] } }[];
const S = buildShapes(topo, { layer: 'sido', idKey: 'id', ids: geoms.map((g) => g.properties.id), far: false }, Object.fromEntries(geoms.map((g) => [g.properties.id, g.properties.l])));
const FIT: [number, number, number, number] = [124.6098, 33.1119, 131.8713, 38.6169];

test('섬 자료는 지금 경계 판에서 뽑은 것과 같다(판이 바뀌면 docs/isles-mockup/gen.mjs 로 다시 만든다)', () => {
  const made = FAR_ISLES.gyeongbuk.map((F) => ({ ko: F.ko, en: F.en, ...isleShape(farPolys('gyeongbuk', F, (f) => read(`public/data/geo/${VER}/${f}`))
    .filter((r) => r.every(([x, y]) => x >= F.range[0] && x <= F.range[2] && y >= F.range[1] && y <= F.range[3]))) }));
  assert.deepEqual(EAST_ISLES, made);
});

test('섬의 네모가 가리키는 자리에 본 지도의 섬이 실제로 있다', () => {
  const rings = S.cells.get(EAST_CELL)!.rings;
  for (const it of EAST_ISLES) {
    const b = boxOf(it.at), e = 600;   // 전국 지도는 400m 로 단순화했다
    const own = rings.filter((r) => { for (let i = 0; i < r.length; i += 2) if (r[i] < b[0] - e || r[i] > b[2] + e || r[i + 1] < b[1] - e || r[i + 1] > b[3] + e) return false; return true; });
    assert.ok(own.length >= 1, it.ko);
  }
});

/** 그 지도 칸 크기에서 놓은 상자 */
const at = (w: number, h: number, lang: 'ko' | 'en', pad = 14) => {
  const size = { w, h }, v = fitView(boxOf(FIT), size, { t: pad, r: pad, b: pad, l: pad }), [vx, vy] = viewBox(v, size);
  const hits = (r: Rect) => [...S.cells.values()].some((c) => boxHits(c.rings, vx + (r.x + r.w / 2) * v.u, vy + (r.y + r.h / 2) * v.u, r.w * v.u, r.h * v.u));
  const isles = EAST_ISLES.map((it) => { const b = boxOf(it.at); return { x: (b[0] - vx) / v.u, y: (b[1] - vy) / v.u, w: (b[2] - b[0]) / v.u, h: (b[3] - b[1]) / v.u }; });
  const textW = EAST_ISLES.map((it) => textWidth(it[lang], 14));
  return { got: calloutPlace({ size, isles, textW, hits }), hits, textW, isles };
};
const meet = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

test('폰부터 PC 까지 상자가 지도 칸 안에 들고, 육지·섬의 네모·서로를 덮지 않고, 이름이 든다', () => {
  const sizes = [[320, 303], [320, 228], [360, 341], [375, 356], [375, 268], [390, 370], [430, 408], [600, 520], [659, 520], [752, 680], [375, 626], [390, 560], [812, 225]];
  for (const lang of ['ko', 'en'] as const) for (const [w, h] of sizes) {
    const { got, hits, textW } = at(w, h, lang), name = `${lang} ${w}x${h}`;
    // 폭 340 이하이면서 낮은 폰의 영어 화면(이름이 길다)만 자리가 없어 상자를 두지 않는다
    if (lang === 'en' && w <= 340 && h <= 260) { assert.equal(got, null, name); continue; }
    assert.ok(got, `${name}: 상자 자리 없음`);
    assert.equal(got.length, 2, name);
    got.forEach((a, i) => {
      assert.ok(a.box.x >= 0 && a.box.y >= 0 && a.box.x + a.box.w <= w && a.box.y + a.box.h <= h, `${name}: 상자가 지도 칸 밖`);
      assert.ok(!hits(a.box), `${name}: 상자가 육지를 덮음`);
      assert.ok(a.box.w - 2 >= textW[i], `${name}: 이름이 상자보다 넓음`);
      for (const b of got) { assert.ok(!meet(a.box, b.mark), `${name}: 상자가 섬의 네모를 덮음`); if (b !== a) assert.ok(!meet(a.box, b.box), `${name}: 상자끼리 겹침`); }
      // 선은 그 상자의 변에서 그 섬의 네모까지, 눈에 보이는 길이로
      assert.ok(Math.hypot(a.line[0] - a.line[2], a.line[1] - a.line[3]) >= 7.5, `${name}: 선이 너무 짧음`);
      assert.ok(a.line[2] >= a.mark.x && a.line[2] <= a.mark.x + a.mark.w && a.line[3] >= a.mark.y && a.line[3] <= a.mark.y + a.mark.h, `${name}: 선이 섬의 네모에 닿지 않음`);
    });
  }
});

test('둘 자리가 없으면 상자를 두지 않는다', () => {
  assert.equal(calloutPlace({ size: { w: 375, h: 356 }, isles: [{ x: 300, y: 80, w: 6, h: 6 }, { x: 350, y: 96, w: 2, h: 2 }], textW: [42, 28], hits: () => true }), null);
  assert.equal(calloutPlace({ size: { w: 375, h: 356 }, isles: [{ x: 500, y: 80, w: 6, h: 6 }, { x: 550, y: 96, w: 2, h: 2 }], textW: [42, 28], hits: () => false }), null);
});

test('문제 화면 코드는 확대 상자를 켜지 않는다(이름이 답을 알려 준다)', () => {
  for (const f of ['play.ts', 'border.ts', 'climate.ts']) assert.ok(!/eastIsles|setCallout/.test(src(`src/app/ui/${f}`)), f);
});
