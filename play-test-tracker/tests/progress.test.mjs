// 프로덕션 신청 조건(테스터 N명 · M일 연속) 진행도 계산 시험
import test from 'node:test';
import assert from 'node:assert/strict';
import { closedTestProgress, testerDays, addDays, diffDays, pickRelease, currentStage, summarizeTracks, inProduction, playTodayStr } from '../public/js/progress.js';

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

// ───────── 홈 카드에 보여 줄 '지금 단계' ─────────
const rel = (code, status, extra = {}) => ({ name: `v${code}`, versionCodes: [String(code)], status, ...extra });

test('트랙 대표 출시: 초안보다 실제로 나간 출시가 먼저', () => {
  assert.equal(pickRelease([rel(5, 'completed'), rel(6, 'draft')]).name, 'v5');
  assert.equal(pickRelease([rel(6, 'draft'), rel(5, 'completed')]).name, 'v5');
});

test('트랙 대표 출시: 단계적 출시 중이면 새 버전(비율 포함)', () => {
  const r = pickRelease([rel(5, 'completed'), rel(7, 'inProgress', { userFraction: 0.2 })]);
  assert.equal(r.name, 'v7');
  assert.equal(r.userFraction, 0.2);
});

test('트랙 대표 출시: 모두 초안이면 가장 새 초안, 없으면 없음', () => {
  assert.equal(pickRelease([rel(3, 'draft'), rel(4, 'draft')]).name, 'v4');
  assert.equal(pickRelease([]), null);
  assert.equal(pickRelease(undefined), null);
});

const tr = (track, status) => ({ track, name: track, status });

test('지금 단계: 프로덕션에 나갔으면 프로덕션만', () => {
  const s = currentStage([tr('internal', 'completed'), tr('alpha', 'completed'), tr('production', 'completed')]);
  assert.equal(s.track, 'production');
  assert.equal(currentStage([tr('alpha', 'completed'), tr('production', 'halted')]).track, 'production');
});

test('지금 단계: 프로덕션이 초안뿐이면 그 아래 실제로 나간 단계', () => {
  assert.equal(currentStage([tr('internal', 'completed'), tr('alpha', 'completed'), tr('production', 'draft')]).track, 'alpha');
  assert.equal(currentStage([tr('internal', 'completed'), tr('alpha', 'draft')]).track, 'internal');
});

test('지금 단계: 직접 만든 비공개 트랙은 비공개 테스트와 공개 테스트 사이', () => {
  assert.equal(currentStage([tr('alpha', 'completed'), tr('my-closed', 'completed')]).track, 'my-closed');
  assert.equal(currentStage([tr('my-closed', 'completed'), tr('beta', 'completed')]).track, 'beta');
});

test('지금 단계: 모두 초안이면 가장 높은 단계 초안, 트랙이 없으면 없음', () => {
  assert.equal(currentStage([tr('internal', 'draft'), tr('alpha', 'draft')]).track, 'alpha');
  assert.equal(currentStage([]), null);
});

test('테스터 순서: 이름 속 숫자는 크기대로(테스터 1, 2 … 10, 11, 12)', async () => {
  const { compareTesters } = await import('../public/js/progress.js');
  const list = [12, 1, 10, 2, 11, 3, 9].map((n) => ({ name: `테스터 ${n}`, optedInDate: '2026-12-11', leftDate: null }));
  assert.deepEqual(list.sort(compareTesters).map((t) => t.name), ['테스터 1', '테스터 2', '테스터 3', '테스터 9', '테스터 10', '테스터 11', '테스터 12']);
  // 참여 중인 사람 먼저, 그다음 참여 날짜, 이름이 없으면 이메일로
  const mixed = [
    { name: '테스터 2', optedInDate: '2026-12-01', leftDate: '2026-12-05' },
    { name: '테스터 10', optedInDate: '2026-12-02', leftDate: null },
    { name: '', email: 'b@example.com', optedInDate: '2026-12-01', leftDate: null },
    { name: '', email: 'a@example.com', optedInDate: '2026-12-01', leftDate: null },
  ];
  assert.deepEqual(mixed.sort(compareTesters).map((t) => t.name || t.email), ['a@example.com', 'b@example.com', '테스터 10', '테스터 2']);
});

// ───────── 요약·홈에 보여 줄 단계: 프로덕션에 나갔나, 아직 테스트 중인가 ─────────
// Play 에서 받은 트랙 원본(트랙마다 출시 여러 개)
const raw = (track, ...releases) => ({ track, releases });

test('트랙 원본 줄이기: 트랙마다 대표 출시 하나, 출시가 없는 트랙은 뺀다', () => {
  const s = summarizeTracks([raw('production'), raw('alpha', rel(4, 'completed')), raw('internal', { versionCodes: ['8'], status: 'completed' })]);
  assert.deepEqual(s, [
    { track: 'alpha', name: 'v4', status: 'completed', userFraction: null },
    { track: 'internal', name: '8', status: 'completed', userFraction: null },
  ]);
  assert.deepEqual(summarizeTracks(undefined), []);
});

test('프로덕션에 나갔나: 프로덕션 출시가 실제로 나갔으면(출시됨·단계적 출시 중·중지됨) 그렇다', () => {
  const live = (...tracks) => inProduction(currentStage(summarizeTracks(tracks)));
  // 바로링크처럼 비공개 테스트를 거쳐 프로덕션에 출시한 앱
  assert.equal(live(raw('production', rel(20, 'completed')), raw('alpha', rel(4, 'completed')), raw('internal', rel(8, 'completed'))), true);
  assert.equal(live(raw('production', rel(21, 'inProgress', { userFraction: 0.2 })), raw('alpha', rel(4, 'completed'))), true);
  assert.equal(live(raw('production', rel(21, 'halted'))), true);
});

test('프로덕션에 나갔나: 프로덕션이 비었거나 초안뿐이면 아직 테스트 단계', () => {
  const live = (...tracks) => inProduction(currentStage(summarizeTracks(tracks)));
  // 아직 비공개 테스트 중인 앱
  assert.equal(live(raw('production'), raw('beta'), raw('alpha', rel(2, 'completed')), raw('internal', rel(1, 'completed'))), false);
  assert.equal(live(raw('production', rel(3, 'draft')), raw('alpha', rel(2, 'completed'))), false);
  assert.equal(live(), false);
  assert.equal(inProduction(null), false);
});

test('일수는 Play Console 처럼 12명이 찬 순간부터 24시간마다 하루씩 센다', () => {
  // 원시인: 12명이 찬 시각을 12-11 20:51(한국)로 적으면, 콘솔처럼 12-18 낮엔 6일, 그날 20:51 이 지나면 7일
  const list = people(12, '2026-12-11T11:51:19Z');
  const at = (iso) => closedTestProgress(list, { required: 12, days: 14 }, new Date(iso));
  assert.equal(at('2026-12-17T16:17:03Z').daysDone, 6); // 12-18 01:17(한국) 콘솔 6일
  assert.equal(at('2026-12-18T03:29:00Z').daysDone, 6); // 12-18 12:29(한국) 콘솔 6일
  assert.equal(at('2026-12-18T11:51:18Z').daysDone, 6);
  assert.equal(at('2026-12-18T11:51:19Z').daysDone, 7);
  const p = at('2026-12-18T03:29:00Z');
  assert.equal(p.daysLeft, 8);
  assert.equal(p.eligibleAt, '2026-12-25T11:51:19.000Z');
  const local = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  assert.equal(p.eligibleDate, local('2026-12-25T11:51:19Z'), '완료 예상일은 이 기기 시간대의 날짜');
  assert.equal(p.since, local('2026-12-11T11:51:19Z'));
  assert.equal(at('2026-12-25T11:51:19Z').ready, true);
  // 아직 오지 않은 참여 시각은 세지 않는다
  assert.equal(closedTestProgress(list, { required: 12, days: 14 }, new Date('2026-12-11T11:51:18Z')).count, 0);
  assert.equal(testerDays({ optedInDate: '2026-12-16T03:28:00Z' }, new Date('2026-12-18T03:29:00Z')), 2);
});
