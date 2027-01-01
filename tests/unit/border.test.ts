// 접경지역 찾기(2027-01-01): 자료 · 판 진행 · 시행령 조문 읽기 · 달마다 확인 판단 · 문구. 법령 사이트를 열지도, 파일을 쓰지도, 알림을 보내지도 않는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BORDER, BORDER_TOTAL, isLast, leftOf, newRound, nextRegion, tapPlace, tellPlace } from '../../src/app/border.ts';
import { BORDER_CHECK } from '../../src/app/border-check.ts';
import { UI_EN, UI_KO } from '../../src/app/text/ui.ts';
import { due, judge, known, parseLaw, plain, stateText } from '../../tools/border-check.mjs';
import { reg } from './fixtures.ts';

const root = new URL('../../', import.meta.url);
const read = (f: string) => fs.readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n');
/** 시행령 제2조(대통령령 제35372호)의 본문 그대로 — 꺾쇠는 사이트가 보내는 모양(&lt;) */
const LAW = `제1조(목적) 이 영은 … 제2조(접경지역의 범위) ① 「접경지역 지원 특별법」 (이하 “법”이라 한다) 제2조 제1호 본문의 비무장지대 또는 해상의 북방한계선과 잇닿아 있는 시ㆍ군은 다음 각 호의 구분에 따른 시ㆍ군으로 한다. &lt;개정 2024. 6. 4.&gt; 1. 인천광역시: 강화군, 옹진군 2. 경기도: 김포시, 파주시, 연천군 3. 강원특별자치도: 철원군, 화천군, 양구군, 인제군, 고성군 ② 법 제2조 제1호 본문에서 “대통령령으로 정하는 시ㆍ군”이란 다음 각 호의 구분에 따른 시ㆍ군을 말한다. &lt;개정 2024. 6. 4., 2025. 3. 11.&gt; 1. 경기도: 고양시, 양주시, 동두천시, 포천시, 가평군 2. 강원특별자치도: 춘천시, 속초시 ③ 법 제2조 제1호 단서의 비무장지대 내 집단취락지역은 비무장지대 중 경기도 파주시 군내면에 위치한 집단취락지역으로 한다. 제2장 발전종합계획의 수립 등 제3조(발전종합계획의 수립) ① 접경지역을 관할하는`;
const live = parseLaw(plain(LAW)) as string[];
const ours = known(BORDER) as string[];

test('자료: 시행령 제2조와 같은 17곳이고, 이름·지역이 지도 칸과 맞는다', () => {
  assert.equal(BORDER_TOTAL, 17);
  assert.deepEqual([...ours].sort(), [...live].sort());
  assert.deepEqual(BORDER.map((r) => [r.key, r.places.length]), [['gangwon', 7], ['gyeonggi', 8], ['incheon', 2]]);
  assert.equal(BORDER.flatMap((r) => r.places).filter((p) => p.touch).length, 10);
  for (const r of BORDER) for (const p of r.places) {
    const at = reg.place(p.id);
    assert.ok(at, p.ko);
    assert.equal(at.item.ko, p.ko);
    assert.equal(at.region.key, r.key);
    assert.ok(reg.region(r.key)!.items.some((i) => i.id === p.id));
  }
  assert.deepEqual(BORDER.flatMap((r) => r.places).filter((p) => p.since).map((p) => p.ko).sort(), ['가평군', '속초시']);
});

test('판: 모두 찾으면 다음 지역, 같은 곳은 두 번 세지 않고 틀려도 그대로, 알려 준 곳은 따로 센다', () => {
  let r = newRound();
  const no = tapPlace(r, 'kr:sgg:51130');   // 원주시
  assert.equal(no.result, 'wrong');
  assert.equal(no.round, r);
  // 다른 지역의 접경지역도 지금 지역의 답이 아니다
  assert.equal(tapPlace(r, 'kr:sgg:41480').result, 'wrong');
  for (const g of BORDER) {
    for (const p of g.places.slice(1)) {
      const a = tapPlace(r, p.id);
      assert.equal(a.result, 'found');
      r = a.round;
      assert.equal(tapPlace(r, p.id).result, 'again');
      assert.equal(tapPlace(r, p.id).round, r);
    }
    assert.equal(leftOf(r).length, 1);
    const t = tellPlace(r)!;
    assert.equal(t.id, g.places[0].id);
    r = t.round;
    assert.equal(leftOf(r).length, 0);
    assert.equal(tellPlace(r), null);
    if (!isLast(r)) r = nextRegion(r);
  }
  assert.ok(isLast(r));
  assert.equal(r.done.length, BORDER_TOTAL);
  assert.equal(new Set(r.done).size, BORDER_TOTAL);
  assert.equal(r.told.length, 3);
});

test('조문 읽기: 모양이 달라지면 짐작하지 않고 멈춘다', () => {
  assert.equal(live.length, 17);
  assert.ok(live.includes('인천광역시 강화군 1') && live.includes('강원특별자치도 속초시 2'));
  for (const bad of ['', '<html>점검 중</html>', LAW.replace('②', ''), LAW.replace('접경지역의 범위', '범위'), LAW.replace(/1\. 경기도: 고양시[\s\S]*?속초시/, '별표와 같다')]) assert.throws(() => parseLaw(plain(bad)));
  // 꼬리표가 낀 본문도 같은 값
  assert.deepEqual(parseLaw(plain(LAW.replace('강화군, 옹진군', '<span class="x">강화군</span>,&nbsp;옹진군'))), live);
});

test('달마다 확인: 같으면 기준 달을 바꾸고, 바뀌면 알림만 한다', () => {
  const S = { checked: '2027-01', ran: '2027-01', law: 35372 };
  const a = judge(S, ours, live, 35372, '2027-02');
  assert.deepEqual(a.state, { checked: '2027-02', ran: '2027-02', law: 35372 });
  assert.ok(a.deploy && a.notes.length === 1);
  assert.match(a.notes[0], /바뀐 것이 없어요\. 접경지역 17곳[\s\S]*'2027년 2월 기준'/);
  assert.equal(judge(a.state, ours, live, 35372, '2027-02').deploy, false);
  assert.ok(due(S, '2027-02') && !due(a.state, '2027-02'));
  // 다른 조문만 고친 개정(번호만 바뀜)은 같음으로 본다
  assert.deepEqual(judge(S, ours, live, 40000, '2027-02').state, { checked: '2027-02', ran: '2027-02', law: 40000 });
  const cases: [string[], RegExp][] = [
    [[...live, '강원특별자치도 동해시 2'], /새로 들어간 곳: 강원특별자치도 동해시\(가까워서 지정한 곳\)/],
    [live.filter((v) => !v.includes('속초시')), /빠진 곳: 강원특별자치도 속초시/],
    [live.map((v) => (v.includes('김포시') ? '경기도 김포시 2' : v)), /새로 들어간 곳: 경기도 김포시\(가까워서[\s\S]*빠진 곳: 경기도 김포시\(북한과/],
    [[...live, live[0]], /두 번 적혀/],
  ];
  for (const [l, re] of cases) {
    const b = judge(S, ours, l, 40000, '2027-02');
    assert.deepEqual(b.state, { ...S, ran: '2027-02' });
    assert.equal(b.deploy, false);
    assert.match(b.notes[0], re);
    assert.match(b.notes[0], /지금 문제는 그대로/);
  }
});

test('상태 파일을 그대로 다시 쓸 수 있고, 정기 작업이 두 확인을 모두 돌린다', () => {
  const src = read('src/app/border-check.ts');
  assert.equal(stateText(src, BORDER_CHECK), src);
  assert.match(stateText(src, { checked: '2027-02', ran: '2027-02', law: 40000 }), /checked: '2027-02'[\s\S]*law: 40000/);
  assert.throws(() => stateText('export const X = 1;', BORDER_CHECK));
  const yml = read('.github/workflows/heritage.yml');
  for (const s of ['tools/heritage-check.mjs --write', 'tools/border-check.mjs --write', 'src/app/heritage-check.ts src/app/border-check.ts', 'needs.check.outputs.border']) assert.ok(yml.includes(s), s);
});

test('문구: 개수와 기준 달이 자료와 같고, 영어에 한글이 없다', () => {
  const [y, m] = BORDER_CHECK.checked.split('-').map(Number);
  assert.ok(UI_KO.border.lead.includes(`${BORDER_TOTAL}곳`) && UI_EN.border.lead.includes(String(BORDER_TOTAL)));
  assert.equal(UI_KO.border.asOf, `${y}년 ${m}월 기준`);
  assert.equal(UI_KO.border.no('남양주시'), '✕ 남양주시는 접경지역이 아니에요');
  assert.equal(UI_KO.border.since(2025, 3), '2025년 3월에 새로 들어갔어요.');
  assert.equal(UI_EN.border.since(2025, 3), 'It joined the list in March 2025.');
  const en = Object.values(UI_EN.border).map((v) => (typeof v === 'function' ? (v as (...a: unknown[]) => string)(3, 7) : v)).join(' ');
  assert.ok(!/[가-힣]/.test(en) && !/undefined/.test(en), en);
  assert.deepEqual(Object.keys(UI_KO.border).sort(), Object.keys(UI_EN.border).sort());
});
