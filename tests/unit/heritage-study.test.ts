// 세계유산 공부하기(2027-01-02, src/app/heritage-study.ts · ui/study.ts): 문제와 목록에 빠짐이 없고 설명이 어긋나지 않는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HERITAGE } from '../../src/app/heritage.ts';
import { HERITAGE_CHECK } from '../../src/app/heritage-check.ts';
import { ITEMS, SITES, itemsOfSite } from '../../src/app/heritage-study.ts';
import { UI_EN, UI_KO } from '../../src/app/text/ui.ts';
import { reg } from './fixtures.ts';

const known = (JSON.parse(fs.readFileSync(new URL('../../tools/heritage-list.json', import.meta.url), 'utf8')) as { site: number; ko: string; dates: string; parts: number }[]).filter((k) => !HERITAGE_CHECK.removed.includes(k.site));
const sgg = new Map(reg.regions.flatMap((r) => r.items.map((i) => [i.id, { i, r }] as const)));

test('목록: 유네스코 목록(tools/heritage-list.json)과 번호·이름·처음 등재된 해가 같고, 등재된 차례다', () => {
  assert.deepEqual(SITES.map((s) => [s.site, s.ko, s.year]).sort(), known.map((k) => [k.site, k.ko, Number(k.dates.slice(0, 4))]).sort());
  for (let i = 1; i < SITES.length; i++) assert.ok(SITES[i].year >= SITES[i - 1].year);
});

test('유산: 문제에 나오는 유산이 모두 있고, 곳은 모두 있는 시·군·구이며, 지도에 놓을 점이 있다', () => {
  for (const h of HERITAGE) assert.ok(ITEMS.some((o) => o.site === h.site && o.ko === h.ko && o.storyKo === h.storyKo && (h.id === 'kr:sido:50' || o.ids[0] === h.id)), h.ko);
  for (const o of ITEMS) {
    assert.ok(o.ids.length);
    for (const id of o.ids) { assert.ok(sgg.has(id) && id.startsWith('kr:sgg:'), `${o.ko} ${id}`); assert.ok(reg.point(id), `${o.ko} ${id} 점`); }
    assert.ok(/\d{4}/.test(o.storyEn) && !/[가-힣]/.test(`${o.en}${o.storyEn}${o.preEn ?? ''}`), o.en);
  }
  assert.equal(new Set(ITEMS.map((o) => `${o.ko}${o.preKo ?? ''}`)).size, ITEMS.length);
});

test('유산: 이름에 든 시·군과 제주의 시가 곳과 맞다', () => {
  const at = (ko: string) => ITEMS.find((o) => o.ko === ko)!.ids.map((id) => sgg.get(id)!.i.ko);
  assert.deepEqual(at('성산일출봉'), ['서귀포시']);
  assert.deepEqual(at('거문오름'), ['제주시']);
  assert.deepEqual(at('한라산'), ['제주시', '서귀포시']);
  for (const o of itemsOfSite(1591)) for (const id of o.ids) assert.ok(o.ko.includes(sgg.get(id)!.i.ko.replace(/[시군]$/, '')), o.ko);
});

test('묶음: 구성 유산 수가 유네스코와 같고(경주는 소개에서 다섯 지구), 여럿이면 소개가 있다', () => {
  for (const site of [977, 1319, 1477, 1498, 1562, 1591, 1666]) assert.equal(itemsOfSite(site).length, known.find((k) => k.site === site)!.parts, String(site));
  for (const s of SITES) {
    const n = itemsOfSite(s.site).length;
    assert.ok(n >= 1, s.ko);
    if (n > 1) assert.ok(s.noteKo && s.noteEn, s.ko);
    assert.equal(!!s.noteKo, !!s.noteEn);
    assert.ok(!/[가-힣]/.test(`${s.en}${s.noteEn ?? ''}`), s.en);
  }
  // 조선왕릉 소개: 강원의 영월만 빼고 모두 서울 · 경기
  const r = itemsOfSite(1319).flatMap((o) => o.ids.map((id) => sgg.get(id)!.r.key));
  assert.deepEqual([...new Set(r)].sort(), ['gangwon', 'gyeonggi', 'seoul']);
  assert.equal(r.filter((k) => k === 'gangwon').length, 1);
});

test('문구: 두 말에 같은 글이 있다', () => {
  assert.deepEqual(Object.keys(UI_KO.study).sort(), Object.keys(UI_EN.study).sort());
  assert.deepEqual(Object.keys(UI_KO.study.of), Object.keys(UI_EN.study.of));
  assert.equal(UI_KO.study.of.heritage.none('부산'), '부산은 세계유산이 없는 지역이에요. 다른 지역을 골라 보세요');
});
