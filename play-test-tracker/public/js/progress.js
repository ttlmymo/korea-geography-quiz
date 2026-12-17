// 날짜 계산과 '비공개 테스트 N명·M일' 조건 진행도 계산. 화면과 떼어 두어 node --test 로 시험한다.

const nameOrder = new Intl.Collator('ko', { numeric: true });

/** 테스터 기록 순서: 참여 중인 사람 먼저 → 참여 날짜 → 이름(숫자는 크기대로: 테스터 2 → 테스터 10) */
export function compareTesters(a, b) {
  return (
    (a.leftDate ? 1 : 0) - (b.leftDate ? 1 : 0) ||
    (a.optedInDate || '').localeCompare(b.optedInDate || '') ||
    nameOrder.compare(a.name || a.email || '', b.name || b.email || '')
  );
}

/** 오늘 날짜(기기 현지 시각)를 YYYY-MM-DD 로 */
export function todayStr(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Play Console 이 비공개 테스트 일수('현재 N일 동안 참여를 선택한 테스터')를 세는 날짜.
 * 콘솔의 하루는 한국 자정이 아니라 세계 표준시(UTC) 자정에 넘어가는 것으로 보고 같은 기준으로 센다.
 * (12-18 확인: 한국 날짜로 세면 콘솔보다 하루 많았다. UTC 와 미국 태평양 시간 가운데 어느 쪽인지는
 *  한국 오전 9시~오후 5시 사이에 콘솔과 맞춰 보면 확정된다.)
 * 테스터 참여일(optedInDate)도 이 기준 날짜로 적는다.
 */
export function playTodayStr(now = new Date()) {
  return now.toISOString().slice(0, 10);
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
export function closedTestProgress(testers, { required = 12, days = 14 } = {}, today = playTodayStr()) {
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
export function testerDays(t, today = playTodayStr()) {
  if (!t.optedInDate) return 0;
  const end = t.leftDate || today;
  return Math.max(0, diffDays(t.optedInDate, end));
}

/** 트랙 단계 순서: 내부 테스트 → 비공개 테스트(직접 만든 트랙 포함) → 공개 테스트 → 프로덕션 */
export const trackOrder = (t) => ({ internal: 0, alpha: 1, beta: 3, production: 4 })[t] ?? 2;

const maxCode = (r) => Math.max(-1, ...(r.versionCodes || []).map(Number).filter(Number.isFinite));

/**
 * 트랙 하나에서 대표로 보여 줄 출시.
 * 실제로 나가 있는 것(초안이 아닌 것) 가운데 버전 코드가 가장 큰 것, 없으면 초안 가운데 가장 큰 것.
 */
export function pickRelease(releases) {
  const list = releases || [];
  const best = (rs) => rs.reduce((a, r) => (a && maxCode(a) > maxCode(r) ? a : r), null);
  return best(list.filter((r) => r.status !== 'draft')) || best(list);
}

/**
 * 앱이 지금 있는 단계(트랙 하나).
 * tracks: [{ track, status, ... }] — 트랙마다 대표 출시 하나.
 * 초안이 아닌 출시가 있는 트랙 가운데 가장 높은 단계. 모두 초안이면 가장 높은 단계의 초안.
 */
export function currentStage(tracks) {
  const sorted = (tracks || []).slice().sort((a, b) => trackOrder(b.track) - trackOrder(a.track));
  return sorted.find((t) => t.status !== 'draft') || sorted[0] || null;
}

/**
 * Play 에서 받은 트랙 원본(트랙마다 출시 여러 개)을 트랙마다 대표 출시 하나로 줄인다. 출시가 없는 트랙은 뺀다.
 * 돌려주는 모양: [{ track, name, status, userFraction }] — currentStage 에 그대로 넣는다.
 */
export function summarizeTracks(tracks) {
  return (tracks || [])
    .filter((t) => t.releases?.length)
    .map((t) => {
      const rel = pickRelease(t.releases);
      return { track: t.track, name: rel.name || (rel.versionCodes || []).join(', '), status: rel.status, userFraction: rel.userFraction ?? null };
    });
}

/** 앱이 프로덕션에 나갔나: 지금 단계가 프로덕션이고 초안이 아니면(출시됨·단계적 출시 중·중지됨) 그렇다 */
export function inProduction(stage) {
  return stage?.track === 'production' && stage.status !== 'draft';
}
