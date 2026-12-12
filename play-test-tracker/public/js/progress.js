// 날짜 계산과 '비공개 테스트 N명·M일' 조건 진행도 계산. 화면과 떼어 두어 node --test 로 시험한다.

/** 오늘 날짜(기기 현지 시각)를 YYYY-MM-DD 로 */
export function todayStr(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toUtc(s) {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/** b - a (일) */
export function diffDays(a, b) {
  return Math.round((toUtc(b) - toUtc(a)) / 86400000);
}

export function addDays(s, n) {
  const t = new Date(toUtc(s) + n * 86400000);
  return t.toISOString().slice(0, 10);
}

/**
 * 프로덕션 신청 조건(테스터 required 명이 days 일 연속 참여) 진행도.
 * 테스터 목록은 사람이 기록한 것: { optedInDate: 'YYYY-MM-DD', leftDate?: 'YYYY-MM-DD' }
 * 지금 참여 중인 테스터 가운데 required 번째로 일찍 들어온 사람의 날짜부터 센다.
 */
export function closedTestProgress(testers, { required = 12, days = 14 } = {}, today = todayStr()) {
  const active = (testers || [])
    .filter((t) => t.optedInDate && t.optedInDate <= today && !t.leftDate)
    .map((t) => t.optedInDate)
    .sort();
  const count = active.length;
  if (count < required) {
    return { count, required, days, need: required - count, daysDone: 0, daysLeft: days, since: null, eligibleDate: null, ready: false };
  }
  const since = active[required - 1];
  const done = Math.max(0, diffDays(since, today));
  const daysLeft = Math.max(0, days - done);
  return {
    count,
    required,
    days,
    need: 0,
    daysDone: Math.min(done, days),
    daysLeft,
    since,
    eligibleDate: addDays(since, days),
    ready: daysLeft === 0,
  };
}

/** 테스터 한 명이 참여한 지 며칠째인지(나갔으면 나간 날까지) */
export function testerDays(t, today = todayStr()) {
  if (!t.optedInDate) return 0;
  const end = t.leftDate || today;
  return Math.max(0, diffDays(t.optedInDate, end));
}
