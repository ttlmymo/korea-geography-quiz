// 프로덕션 신청 조건(테스터 N명 · M일 연속) 진행도 계산 시험
import test from 'node:test';
import assert from 'node:assert/strict';
import { closedTestProgress, testerDays, addDays, diffDays } from '../public/js/progress.js';

const T = '2026-12-12';
const people = (n, date, extra = {}) => Array.from({ length: n }, () => ({ optedInDate: date, ...extra }));

test('날짜 더하기·빼기', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(diffDays('2026-02-27', '2026-03-01'), 2);
});

test('인원이 모자라면 몇 명 더 필요한지 알려 준다', () => {
  const p = closedTestProgress(people(9, '2026-12-01'), { required: 12, days: 14 }, T);
  assert.equal(p.count, 9);
  assert.equal(p.need, 3);
  assert.equal(p.daysDone, 0);
  assert.equal(p.ready, false);
});

test('12번째로 들어온 사람의 날짜부터 날을 센다', () => {
  const list = [...people(10, '2026-12-01'), ...people(2, '2026-12-05'), ...people(3, '2026-12-10')];
  const p = closedTestProgress(list, { required: 12, days: 14 }, T);
  assert.equal(p.since, '2026-12-05');
  assert.equal(p.daysDone, 7);
  assert.equal(p.daysLeft, 7);
  assert.equal(p.eligibleDate, '2026-12-19');
});

test('나간 사람과 아직 오지 않은 날짜는 세지 않는다', () => {
  const list = [...people(11, '2026-11-01'), { optedInDate: '2026-11-01', leftDate: '2026-12-01' }, { optedInDate: '2026-12-20' }];
  const p = closedTestProgress(list, { required: 12, days: 14 }, T);
  assert.equal(p.count, 11);
  assert.equal(p.need, 1);
});

test('기간을 다 채우면 ready', () => {
  const p = closedTestProgress(people(12, '2026-11-20'), { required: 12, days: 14 }, T);
  assert.equal(p.ready, true);
  assert.equal(p.daysDone, 14);
  assert.equal(p.daysLeft, 0);
});

test('테스터 한 명의 참여 일수', () => {
  assert.equal(testerDays({ optedInDate: '2026-12-02' }, T), 10);
  assert.equal(testerDays({ optedInDate: '2026-12-02', leftDate: '2026-12-05' }, T), 3);
});
