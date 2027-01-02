// 공부하기(2027-01-02, src/app/*-study.ts · ui/study.ts): 네 가지 자료가 문제와 빠짐없이 같고, 곳이 모두 있으며, 두 말에 같은 글이 있다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BORDER, BORDER_TOTAL, withNorth } from '../../src/app/border.ts';
import { DATA as BORDER_DATA } from '../../src/app/border-study.ts';
import { STATIONS } from '../../src/app/climate.ts';
import { DATA as CLIMATE_DATA } from '../../src/app/climate-study.ts';
import { DATA as HERITAGE_DATA } from '../../src/app/heritage-study.ts';
import { OLD_NAMES } from '../../src/app/oldnames.ts';
import { DATA as OLD_DATA } from '../../src/app/old-study.ts';
import { STUDY_KINDS } from '../../src/app/router.ts';
import type { Shapes } from '../../src/app/map/shapes.ts';
import { UI_EN, UI_KO } from '../../src/app/text/ui.ts';
import { itemsIn } from '../../src/app/ui/study.ts';
import { studyPage } from '../../src/app/ui/pages.ts';
import { reg } from './fixtures.ts';

const ALL = [OLD_DATA, HERITAGE_DATA, CLIMATE_DATA, BORDER_DATA];

test('자료: 네 가지가 있고, 설명은 한국어·영어가 모두 있으며 영어에는 한글이 없다', () => {
  assert.deepEqual(ALL.map((d) => d.kind), [...STUDY_KINDS]);
  for (const d of ALL) for (const o of d.items) assert.ok(o.storyKo && o.storyEn && !/[가-힣]/.test(o.en + o.storyEn), `${d.kind} ${o.ko}`);
});

test('옛 이름 · 접경지역: 문제에 나오는 곳이 모두 있고, 지역별 목록을 모으면 빠짐도 겹침도 없다', () => {
  assert.deepEqual(OLD_DATA.items.map((o) => [o.ids[0], o.ko]), OLD_NAMES.map((o) => [o.id, o.ko]));
  assert.deepEqual(BORDER_DATA.items.map((o) => o.ids[0]), BORDER.flatMap((r) => r.places.map((p) => p.id)));
  for (const d of [OLD_DATA, BORDER_DATA]) {
    const got = reg.regions.flatMap((r) => itemsIn(reg, d, r.key));
    assert.equal(got.length, d.items.length);
    assert.equal(new Set(got).size, got.length);
  }
  for (const r of BORDER) {
    const got = itemsIn(reg, BORDER_DATA, r.key).map((o) => o.tone);
    assert.equal(got.length, r.places.length);
    assert.deepEqual(got, [...got].sort((a, b) => b! - a!), '맞닿은 곳 먼저');
  }
  assert.equal(UI_KO.study.borderNote(10, 7), '북한과 맞닿은 곳이 10곳, 가까워서 지정한 곳이 7곳이에요.');
  assert.deepEqual([3, 1].map((t) => BORDER_DATA.items.filter((o) => o.tone === t).length), [10, 7]);
  assert.equal(BORDER_TOTAL, 17);
  assert.ok(BORDER_DATA.items.find((o) => o.ko === '속초시')!.storyKo.includes('2025년 3월에 새로 들어갔어요.'));
});

test('기후 그래프: 열두 곳이 STATIONS 의 차례 그대로이고 설명이 같다', () => {
  assert.deepEqual(CLIMATE_DATA.sites.map((s) => [s.site, s.ko, s.en]), STATIONS.map((s, i) => [i, s.ko, s.en]));
  assert.deepEqual(CLIMATE_DATA.items.map((o) => o.storyKo), STATIONS.map((s) => s.storyKo));
});

test("접경지역 지도: '북한' 글자만 옮긴 사본을 쓰고 원래 자료는 그대로다. 다른 지역은 손대지 않는다", () => {
  const s = { names: [{ sido: 'kp', x: 1, y: 2 }, { sido: '41', x: 3, y: 4 }] } as unknown as Shapes, home: [number, number, number, number] = [0, 0, 1, 1];
  const v = withNorth(s, 'gangwon', home);
  assert.notEqual(v.shapes.names[0].x, 1);
  assert.equal(v.shapes.names[1], s.names[1]);
  assert.equal(s.names[0].x, 1);
  assert.equal(withNorth(s, 'korea', home).shapes, s);
});

test('고르는 화면: 네 가지 모두 공부하기가 먼저, 문제 풀기가 다음이다. 두 말의 글 모양이 같다', () => {
  for (const k of STUDY_KINDS) {
    const { html } = studyPage(k);
    assert.ok(html.indexOf(`#/${k}/map`) > 0 && html.indexOf(`#/${k}/map`) < html.indexOf(`#/${k}/quiz`), k);
    const shape = (o: object) => Object.entries(o).map(([n, v]) => `${n}:${typeof v}:${v === '' ? 0 : 1}`);
    assert.deepEqual(shape(UI_KO.study.of[k]), shape(UI_EN.study.of[k]), k);
  }
  assert.equal(UI_KO.study.climateCols.length, UI_EN.study.climateCols.length);
});
