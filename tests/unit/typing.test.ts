// 쓰기 연습(2026-12-22): 이름 판정(core/typing.ts) · 판(type) · 숙달 반영(session) · 문구
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chosung, judgeTyped, letterCount, normName, typeHint } from '../../src/app/core/typing.ts';
import { createDeck, current, type Answer } from '../../src/app/core/deck.ts';
import { get, type Mastery } from '../../src/app/core/mastery.ts';
import { NATION_RAND, nationKeys, nationTypeQuestions, typeQuestions } from '../../src/app/core/questions.ts';
import { rngFrom } from '../../src/app/core/rng.ts';
import { step, type Step } from '../../src/app/core/session.ts';
import { UI_EN, UI_KO, enNameOf } from '../../src/app/text/ui.ts';
import { reg } from './fixtures.ts';

const T = 20000;
const seoul = reg.region('seoul')!;
const byKo = (ko: string, r = seoul) => r.items.find((it) => it.ko === ko)!.id;
const judge = (target: string, text: string) => judgeTyped(reg, target, text, enNameOf);

test('다듬기: 띄어쓰기·가운뎃점·붙임표·대소문자는 보지 않는다', () => {
  assert.equal(normName(' Jongno-Gu '), 'jongnogu');
  assert.equal(normName('청운·효자 동'), '청운효자동');
});

test('정답: 이름 그대로 · 끝 글자 뗀 이름 · 영어 이름(어느 화면이든)', () => {
  const jongno = byKo('종로구');
  for (const t of ['종로구', '종로', ' 종 로 구', 'Jongno-gu', 'jongno', 'JONGNO GU']) assert.deepEqual(judge(jongno, t), { type: 'right' }, t);
});

test('두 글자 이름은 끝 글자를 떼지 않는다(중구 ≠ 중)', () => {
  const jung = byKo('중구');
  assert.deepEqual(judge(jung, '중구'), { type: 'right' });
  assert.deepEqual(judge(jung, '중'), { type: 'unknown' });
});

test('같은 지역 다른 곳 이름은 그곳(✕), 없는 이름·오타는 unknown, 빈 글은 empty', () => {
  const jung = byKo('중구'), jongno = byKo('종로구');
  assert.deepEqual(judge(jung, '종로구'), { type: 'other', id: jongno });
  assert.deepEqual(judge(jung, '종로'), { type: 'other', id: jongno });
  assert.deepEqual(judge(jung, '해운대구'), { type: 'unknown' });   // 다른 지역(부산)의 곳
  assert.deepEqual(judge(jung, '종루구'), { type: 'unknown' });
  assert.deepEqual(judge(jung, '  '), { type: 'empty' });
});

test('시·도 단원: 줄인 이름과 원자료 이름(서울특별시)을 모두 인정', () => {
  const korea = reg.regions.find((r) => r.layer === 'sido');
  if (!korea) return;
  const s = korea.items.find((it) => it.ko === '서울')!;
  for (const t of ['서울', '서울특별시', 'Seoul']) assert.deepEqual(judge(s.id, t), { type: 'right' }, t);
});

test('일반구 단원: 구 이름과 시 이름을 붙인 이름 모두 인정', () => {
  const it = reg.regions.flatMap((r) => r.items.map((x) => ({ r, x }))).find(({ x }) => x.full === '고양시 덕양구');
  if (!it) return;
  for (const t of ['덕양구', '덕양', '고양시 덕양구', '고양시덕양구']) assert.deepEqual(judge(it.x.id, t), { type: 'right' }, t);
});

test('지역마다 모든 곳이 제 한국어·영어 이름으로 맞고, 이름이 겹치는 곳이 없다', () => {
  for (const r of reg.regions) if (r.layer !== 'emd') for (const it of r.items) {
    assert.deepEqual(judge(it.id, it.ko), { type: 'right' }, `${r.key} ${it.ko}`);
    assert.deepEqual(judge(it.id, enNameOf(it)), { type: 'right' }, `${r.key} ${enNameOf(it)}`);
  }
});

test('힌트: 초성 → 첫 글자(한국어), 첫 글자 → 앞 몇 글자(영어), 글자 수', () => {
  assert.equal(chosung('종로구'), 'ㅈㄹㄱ');
  assert.equal(chosung('청운효자동·1'), 'ㅊㅇㅎㅈㄷ·1');
  assert.equal(typeHint('종로구', 1, 'ko'), 'ㅈㄹㄱ');
  assert.equal(typeHint('종로구', 2, 'ko'), '종○○');
  assert.equal(typeHint('Jongno-gu', 1, 'en'), 'J_____-__');
  assert.equal(typeHint('Jongno-gu', 2, 'en'), 'Jon___-__');
  assert.equal(letterCount('종로구'), 3);
  assert.equal(letterCount('Jongno-gu'), 8);
});

/** 판을 끝까지(plan 이 답을 정한다) */
function play(m: Mastery, plan: (id: string, retry: number) => Answer): Step {
  const deck = createDeck('type', typeQuestions(reg, 'seoul', rngFrom(5)), { region: 'seoul', seed: 5 });
  let s: Step = { deck, mastery: m, daily: { day: T, n: 0 }, finished: null };
  let n = 0;
  while (!s.finished) {
    const q = current(s.deck)!;
    assert.equal(q.mode, 'type');
    s = step(reg, s.deck, s.mastery, s.daily, plan(q.id, q.retry ?? 0), T);
    assert.ok(++n < 300);
  }
  return s;
}

test('쓰기 판: 모든 곳을 한 번씩 묻고, 처음에 맞게 쓴 곳만 숙달에 올린다', () => {
  const miss = byKo('종로구'), other = byKo('중구');
  const s = play({}, (id, retry) => (id === miss && retry === 0 ? { result: 'wrong', tapped: other } : { result: 'correct' }));
  assert.equal(s.finished!.total, seoul.items.length);
  assert.equal(s.finished!.firstTry, seoul.items.length - 1);
  assert.equal(get(s.mastery, miss).box, 0);
  assert.ok(get(s.mastery, other).box > 0);
});

test('쓰기 판: 틀려도 쌓아 둔 기록을 깎지 않는다 · 힌트로 맞힌 곳은 올리지 않는다', () => {
  const s0 = play({}, () => ({ result: 'correct' }));
  const jongno = byKo('종로구'), jung = byKo('중구');
  const before = get(s0.mastery, jongno).box;
  const s = play(s0.mastery, (id) => (id === jongno ? { result: 'wrong', tapped: jung } : { result: 'correct' }));
  assert.equal(get(s.mastery, jongno).box, before);
  const fresh = play({}, (id) => ({ result: 'correct', hint: id === jung }));
  assert.equal(get(fresh.mastery, jung).box, 0);
});

test('쓰기 문구: 한·영 모두 있고 받침에 맞는 조사', () => {
  assert.equal(UI_KO.typeWrong('종로구'), '종로구라고 썼어요');
  assert.equal(UI_KO.typeWrong('강화군'), '강화군이라고 썼어요');
  assert.equal(UI_KO.typeTell('중구'), '○ 표시한 곳은 중구예요');
  for (const L of [UI_KO, UI_EN]) {
    assert.ok(L.typeName('서울') && L.typeSub(25) && L.typeEnd('서울', 20, 25) && L.exitType && L.typeUseInput);
    assert.equal(L.typeHintBtn.length, 2);
  }
});

test('전국 시·군·구 쓰기(2026-12-26): 전체는 모든 곳 한 번씩 지역끼리 이어서, 무작위는 20곳을 지역끼리 모아', () => {
  const keys = nationKeys(reg);
  assert.ok(keys.length > 1 && !keys.includes('korea'));
  const area = (id: string) => reg.place(id)!.region.key;
  const runs = (ids: string[]) => ids.filter((id, i) => i === 0 || area(id) !== area(ids[i - 1])).length;
  const all = nationTypeQuestions(reg, 'all', rngFrom(7));
  const expect = keys.flatMap((k) => typeQuestions(reg, k, rngFrom(1)).map((q) => q.id));
  assert.equal(all.length, expect.length);
  assert.deepEqual([...all.map((q) => q.id)].sort(), [...expect].sort());
  assert.ok(all.every((q) => q.mode === 'type'));
  assert.equal(runs(all.map((q) => q.id)), new Set(all.map((q) => area(q.id))).size, '한 지역은 한 번에 이어서');
  const rand = nationTypeQuestions(reg, 'rand', rngFrom(9));
  assert.equal(rand.length, Math.min(NATION_RAND, expect.length));
  assert.equal(new Set(rand.map((q) => q.id)).size, rand.length);
  assert.equal(runs(rand.map((q) => q.id)), new Set(rand.map((q) => area(q.id))).size, '뽑은 곳도 지역끼리');
  assert.notDeepEqual(nationTypeQuestions(reg, 'rand', rngFrom(10)).map((q) => q.id), rand.map((q) => q.id));
});
