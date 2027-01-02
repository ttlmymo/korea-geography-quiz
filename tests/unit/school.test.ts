// 교육과정으로 공부하기(school.ts): 단원 표가 대조표(고시 성취기준 코드 꼴)와 경로에 맞는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, SCHOOL } from '../../src/app/school.ts';
import { SIDOS } from '../../src/app/sidos.ts';
import { toHash } from '../../src/app/router.ts';

const CODE = { e34: /^4사\d\d-\d\d$/, e56: /^6사\d\d-\d\d$/, mid: /^9사\(지리\)\d\d-\d\d$/, high: /^12한탐\d\d-\d\d$/ } as const;

test('학년마다 단원이 있고, 단원마다 성취기준 코드와 갈 곳이 있다', () => {
  for (const k of LEVELS) {
    assert.ok(SCHOOL[k].length, k);
    for (const u of SCHOOL[k]) {
      assert.ok(u.code.length && u.code.every((c) => CODE[k].test(c)), `${k} ${u.ko}`);
      assert.ok(u.items.length || u.areas?.length, u.ko);
      for (const it of u.items) if (it.to !== 'blank') assert.match(toHash(it.to), /^#\//, it.ko[0]);
    }
  }
});

test('영어 글에 한글이 없다', () => {
  for (const k of LEVELS) for (const u of SCHOOL[k]) for (const s of [u.en, ...u.items.flatMap((i) => i.en)]) assert.doesNotMatch(s, /[가-힣]/, s);
});

test('중부 · 남부 지역은 시·도 열여섯 곳을 겹치지 않게 모두 담는다', () => {
  const ks = SCHOOL.mid.flatMap((u) => u.areas ?? []);
  assert.deepEqual([...ks].sort(), SIDOS.map((s) => s.key).sort());
});
