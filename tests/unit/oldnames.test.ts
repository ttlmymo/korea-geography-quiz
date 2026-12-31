// 옛 이름 찾기(2027-01-01): 자료(소개 글 문장 그대로) · 판 만들기 · 다시 내기 · 기록 불변 · 경로 · 문구
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { OLD_NAMES } from '../../src/app/oldnames.ts';
import { createDeck, current, restoreDeck, summary } from '../../src/app/core/deck.ts';
import type { Mastery } from '../../src/app/core/mastery.ts';
import { NAMED_ROUND, namedQuestions } from '../../src/app/core/questions.ts';
import { rngFrom } from '../../src/app/core/rng.ts';
import { step } from '../../src/app/core/session.ts';
import { UI_EN, UI_KO } from '../../src/app/text/ui.ts';
import { reg } from './fixtures.ts';

const root = path.join(import.meta.dirname, '../..');
const read = (rel: string) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) as { id: string; paras: string[]; reviewed?: string | null }[];
const T = 20000;

test('자료: 곳·옛 이름이 겹치지 않고, 등록된 시·군·구이며, 지금 이름과 다르다', () => {
  assert.ok(OLD_NAMES.length >= NAMED_ROUND * 4);
  for (const k of ['id', 'ko', 'en'] as const) assert.equal(new Set(OLD_NAMES.map((o) => o[k])).size, OLD_NAMES.length, k);
  for (const o of OLD_NAMES) {
    const p = reg.place(o.id);
    assert.ok(p, o.id);
    assert.ok(!p.item.ko.startsWith(o.ko), `${o.ko} = ${p.item.ko}`);
  }
});

test('자료: 설명은 소개 글의 문장 그대로이고 그 옛 이름이 들어 있다(한·영)', () => {
  const ko = new Map(read('src/data/intro-kr.json').filter((x) => x.reviewed).map((x) => [x.id, x.paras]));
  const en = new Map(read('src/data/intro-en.json').map((x) => [x.id, x.paras]));
  const seoul = fs.readFileSync(path.join(root, 'src/data/seoul-intro.ts'), 'utf8');   // JSON 을 불러오는 모듈이라 글자로 읽는다
  for (const o of OLD_NAMES) {
    const k = ko.get(o.id);
    assert.ok(k ? k.some((p) => p.includes(o.storyKo)) : seoul.includes(o.storyKo), `${o.ko} 한국어`);
    assert.ok(en.get(o.id)?.some((p) => p.includes(o.storyEn)), `${o.en} 영어`);
    assert.ok(o.storyKo.includes(o.ko), o.ko);
    assert.ok(o.storyEn.includes(o.en), o.en);
  }
});

test('판: 10문제, 같은 곳 없음, 과 범위 찾기, 그 화면 말의 이름·설명, 이미 낸 곳은 뒤로', () => {
  for (let s = 1; s <= 30; s++) {
    const a = namedQuestions(reg, OLD_NAMES, 'ko', rngFrom(s));
    assert.equal(a.length, NAMED_ROUND);
    assert.equal(new Set(a.map((q) => q.id)).size, NAMED_ROUND);
    assert.ok(a.every((q) => q.mode === 'find' && q.scope === 'lesson' && q.named));
    const b = namedQuestions(reg, OLD_NAMES, 'en', rngFrom(s + 100), new Set(a.map((q) => q.id)));
    assert.ok(b.every((q) => !a.some((x) => x.id === q.id)));
    const o = OLD_NAMES.find((x) => x.id === b[0].id)!;
    assert.deepEqual(b[0].named, { name: o.en, story: o.storyEn });
  }
});

test('한 판: 틀린 문제는 옛 이름 그대로 다시 나오고, 숙달·오늘 푼 수는 바뀌지 않는다', () => {
  const qs = namedQuestions(reg, OLD_NAMES, 'ko', rngFrom(7));
  const mastery: Mastery = {};
  let d = createDeck('old', qs, { seed: 7 });
  let daily = null as Parameters<typeof step>[3];
  const wrongId = qs[0].id;
  let fin = null as ReturnType<typeof step>['finished'];
  let n = 0;
  while (current(d)) {
    const q = current(d)!;
    if (q.retry) { assert.equal(q.id, wrongId); assert.deepEqual(q.named, qs[0].named); }
    const r = step(reg, d, mastery, daily, q.id === wrongId ? { result: 'dontknow' } : { result: 'correct' }, T);
    assert.deepEqual(r.mastery, {});
    assert.equal(r.daily.n, 0);
    d = r.deck; daily = r.daily; fin = r.finished; n++;
  }
  assert.equal(n, NAMED_ROUND + 2);
  assert.equal(fin?.firstTry, NAMED_ROUND - 1);
  assert.equal(summary(d).total, NAMED_ROUND);
  assert.equal(restoreDeck(d), null);   // 저장하지 않는 판
});

test('문구: 두 말 모두 있고 홈의 보기(하슬라)는 자료에 있다', () => {
  for (const L of [UI_KO, UI_EN]) {
    assert.ok(L.kind.old && L.named.old.ask && L.exitNamed && L.namedFail);
    assert.match(L.named.old.end(7, 10), /7/);
  }
  assert.equal(UI_KO.named.old.tell('하슬라', '강릉시'), '하슬라 → 지금 강릉시');
  const h = OLD_NAMES.find((o) => o.ko === '하슬라')!;
  assert.ok(UI_KO.named.old.lead.includes(h.ko) && UI_EN.named.old.lead.includes(h.en));
  assert.ok(UI_KO.named.old.lead.includes(`${NAMED_ROUND}문제`) && UI_EN.named.old.lead.includes(`${NAMED_ROUND} questions`));
});

test('지역이 섞인 판: 지도를 없앨 때 누름 수신기를 모두 떼고, 다른 지역 지도의 누름은 답으로 받지 않는다', () => {
  const src = (f: string) => fs.readFileSync(path.join(root, f), 'utf8');
  const map = src('src/app/map/svgmap.ts');
  const n = map.match(/host\.addEventListener\(/g)?.length ?? 0;
  assert.ok(n >= 6);
  assert.equal(map.match(/signal: off\.signal \}\)/g)?.length, n);
  assert.match(map, /destroy\(\) \{\s+off\.abort\(\);/);
  assert.match(src('src/app/ui/play.ts'), /region\.key !== mapRegion\) return;/);
});
