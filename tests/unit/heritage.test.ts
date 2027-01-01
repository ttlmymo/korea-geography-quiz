// 세계유산 찾기(2027-01-01): 자료 · 판 만들기 · 다시 내기 · 기록 불변 · 문구. 틀은 옛 이름 찾기와 같다(oldnames.test.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HERITAGE, HERITAGE_ALL } from '../../src/app/heritage.ts';
import { createDeck, current, isNamed, restoreDeck, summary } from '../../src/app/core/deck.ts';
import type { Mastery } from '../../src/app/core/mastery.ts';
import { NAMED_ROUND, namedQuestions } from '../../src/app/core/questions.ts';
import { rngFrom } from '../../src/app/core/rng.ts';
import { step } from '../../src/app/core/session.ts';
import { UI_EN, UI_KO } from '../../src/app/text/ui.ts';
import { reg } from './fixtures.ts';

const T = 20000;
const places = new Set(HERITAGE_ALL.map((o) => o.id));

test('자료: 등록된 곳(제주만 시·도 칸)이고, 과 범위에 고를 칸이 둘 이상이다', () => {
  assert.equal(HERITAGE_ALL.length, 62);
  assert.equal(places.size, 43);
  assert.deepEqual([...places].filter((id) => !id.startsWith('kr:sgg:')), ['kr:sido:50']);
  for (const o of HERITAGE_ALL) {
    const p = reg.place(o.id);
    assert.ok(p, `${o.ko} ${o.id}`);
    assert.ok(p.lesson.items.includes(o.id) && p.lesson.items.length >= 2, `${o.ko} 과 범위 ${p.lesson.items.length}`);
  }
});

test('자료: 묻는 이름과 앞말에 답(지금 이름)이 들어 있지 않다', () => {
  for (const o of HERITAGE_ALL) {
    const { ko, en } = reg.place(o.id)!.item as { ko: string; en?: string };
    const k = ko.replace(/[시군구]$/, '');
    if (k.length > 1) assert.ok(!`${o.preKo ?? ''}${o.ko}`.includes(k), `${o.ko} / ${ko}`);
    const e = en?.split('-')[0];
    if (e) assert.ok(!`${o.preEn ?? ''}${o.en}`.toLowerCase().includes(e.toLowerCase()), `${o.en} / ${en}`);
  }
});

test('자료: 이름이 같은 것은 앞말로 갈리고, 설명에 등재 연도가 두 말 모두 같게 들어 있다', () => {
  for (const k of ['ko', 'en'] as const) {
    const full = HERITAGE_ALL.map((o) => `${(k === 'ko' ? o.preKo : o.preEn) ?? ''} ${o[k]}`);
    assert.equal(new Set(full).size, HERITAGE_ALL.length, k);
    for (const o of HERITAGE_ALL) if (HERITAGE_ALL.filter((x) => x[k] === o[k]).length > 1) assert.ok(o.preKo && o.preEn, `${o.ko} 앞말`);
  }
  const YEARS = ['1995', '1997', '2000', '2007', '2009', '2010', '2014', '2015', '2018', '2019', '2023', '2025'];
  const seen = new Set<string>();
  for (const o of HERITAGE_ALL) {
    assert.equal(!!o.preKo, !!o.preEn, o.ko);
    const y = /((?:19|20)\d\d)년에[^.]*등재/.exec(o.storyKo)?.[1];
    assert.ok(y && YEARS.includes(y), o.storyKo);
    assert.match(o.storyEn, new RegExp(`[Ll]isted in ${y}`), o.en);
    seen.add(y);
  }
  assert.deepEqual([...seen].sort(), YEARS);
});

test('자료: 묶음마다 구성 유산 수가 설명과 같다', () => {
  const n = (s: string) => HERITAGE_ALL.filter((o) => o.storyKo.includes(s)).length;
  assert.equal(n('일곱 절'), 7);
  assert.equal(n('아홉 서원'), 9);
  assert.equal(n('일곱 고분군'), 7);
  assert.equal(n('고인돌 유적'), 3);
});

test('판: 10문제, 같은 곳 없음, 이미 낸 곳은 뒤로, 한 곳의 여러 유산이 돌아가며 나온다', () => {
  const met = new Set<string>();
  for (let s = 1; s <= 300; s++) {
    const a = namedQuestions(reg, HERITAGE, 'ko', rngFrom(s));
    assert.equal(a.length, NAMED_ROUND);
    assert.equal(new Set(a.map((q) => q.id)).size, NAMED_ROUND);
    for (const q of a) {
      assert.ok(q.mode === 'find' && q.scope === 'lesson' && q.named);
      const o = HERITAGE.find((x) => x.id === q.id && x.storyKo === q.named!.story && x.ko === q.named!.name)!;
      assert.ok(o);
      assert.equal(q.named.pre, o.preKo);
      met.add(`${o.id} ${o.ko}`);
    }
    const b = namedQuestions(reg, HERITAGE, 'en', rngFrom(s + 1000), new Set(a.map((q) => q.id)));
    assert.ok(b.every((q) => !a.some((x) => x.id === q.id) && HERITAGE.some((x) => x.id === q.id && x.en === q.named!.name)));
  }
  assert.equal(met.size, HERITAGE.length);
});

test('한 판: 틀린 문제는 같은 유산으로 다시 나오고, 숙달·오늘 푼 수는 바뀌지 않으며, 저장하지 않는다', () => {
  assert.ok(isNamed('heritage') && isNamed('old') && !isNamed('review') && !isNamed(undefined));
  const qs = namedQuestions(reg, HERITAGE, 'ko', rngFrom(7));
  const mastery: Mastery = {};
  let d = createDeck('heritage', qs, { seed: 7 });
  let daily = null as Parameters<typeof step>[3];
  let fin = null as ReturnType<typeof step>['finished'];
  let n = 0;
  while (current(d)) {
    const q = current(d)!;
    if (q.retry) { assert.equal(q.id, qs[0].id); assert.deepEqual(q.named, qs[0].named); }
    const r = step(reg, d, mastery, daily, q.id === qs[0].id ? { result: 'dontknow' } : { result: 'correct' }, T);
    assert.deepEqual(r.mastery, {});
    assert.equal(r.daily.n, 0);
    d = r.deck; daily = r.daily; fin = r.finished; n++;
  }
  assert.equal(n, NAMED_ROUND + 2);
  assert.equal(fin?.firstTry, NAMED_ROUND - 1);
  assert.equal(summary(d).total, NAMED_ROUND);
  assert.equal(restoreDeck(d), null);
});

test('문구: 두 말 모두 있고 홈의 보기(통도사)는 자료에 있다(산사가 목록에서 빠지면 보기를 뺀다)', () => {
  for (const L of [UI_KO, UI_EN]) {
    const t = L.named.heritage;
    assert.ok(L.kind.heritage && t.ask && t.tag);
    assert.match(t.end(7, 10), /7/);
    assert.equal(t.tell('A', 'B'), 'A → B');
  }
  // 목록을 확인한 달: 두 말이 같은 달을 말한다
  const ko = UI_KO.named.heritage.asOf.match(/^(\d{4})년 (\d{1,2})월 기준$/)!, en = UI_EN.named.heritage.asOf.match(/^As of (\w+ \d{4})$/)!;
  const d = new Date(`1 ${en[1]}`);
  assert.deepEqual([d.getFullYear(), d.getMonth() + 1], [Number(ko[1]), Number(ko[2])]);
  assert.equal(UI_KO.named.heritage.asOfShort, ko[0]);
  assert.equal(UI_EN.named.heritage.asOfShort, `${en[1].slice(0, 3)}\u00a0${ko[1]}`);
  const h = HERITAGE.find((o) => o.ko === '통도사');
  if (h) assert.ok(UI_KO.named.heritage.lead.includes(h.ko) && UI_EN.named.heritage.lead.includes(h.en));
  assert.ok(UI_KO.named.heritage.lead.includes(`${NAMED_ROUND}문제`) && UI_EN.named.heritage.lead.includes(`${NAMED_ROUND} questions`));
});
