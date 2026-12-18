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

/** 오늘 날짜(세계 표준시 기준)를 YYYY-MM-DD 로. 예시 자료가 쓴다 */
export function playTodayStr(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

const DAY_MS = 86400000;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 참여 시점을 밀리초로. 'YYYY-MM-DD'(날짜만)는 그날 세계 표준시 0시로,
 * 'YYYY-MM-DDTHH:MM:SSZ'(시각까지)는 그 순간으로 읽는다. Date 를 넘기면 그대로.
 */
function toMs(v) {
  if (v instanceof Date) return v.getTime();
  return Date.parse(String(v || ''));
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
 * 테스터 목록은 사람이 기록한 것: { optedInDate: 'YYYY-MM-DD' 또는 'YYYY-MM-DDTHH:MM:SSZ', leftDate?: 'YYYY-MM-DD' }
 * 지금 참여 중인 테스터 가운데 required 번째로 일찍 들어온 순간부터 센다.
 * Play Console 은 날짜가 아니라 12번째 테스터가 참여한 순간부터 24시간이 지날 때마다 하루씩 센다(12-18 확인).
 * 그래서 참여 시각까지 적어 두면 콘솔과 같은 때에 하루가 넘어간다. 날짜만 적으면 그날 세계 표준시 0시로 본다.
 * now: Date 또는 'YYYY-MM-DD'(그날 세계 표준시 0시)
 */
export function closedTestProgress(testers, { required = 12, days = 14 } = {}, now = new Date()) {
  const nowMs = toMs(now);
  const active = (testers || [])
    .filter((t) => t.optedInDate && toMs(t.optedInDate) <= nowMs && !t.leftDate)
    .map((t) => t.optedInDate)
    .sort((a, b) => toMs(a) - toMs(b));
  const count = active.length;
  if (count < required) {
    return { count, required, days, need: required - count, daysDone: 0, daysLeft: days, since: null, eligibleDate: null, eligibleAt: null, ready: false };
  }
  const start = active[required - 1];
  const done = Math.max(0, Math.floor((nowMs - toMs(start)) / DAY_MS));
  const daysLeft = Math.max(0, days - done);
  const eligibleMs = toMs(start) + days * DAY_MS;
  const dateOnly = DATE_ONLY.test(start);
  return {
    count,
    required,
    days,
    need: 0,
    daysDone: Math.min(done, days),
    daysLeft,
    // 화면에 보여 줄 날짜: 날짜만 적었으면 그 날짜, 시각까지 적었으면 이 기기 시간대의 날짜
    since: dateOnly ? start : todayStr(new Date(toMs(start))),
    eligibleDate: dateOnly ? addDays(start, days) : todayStr(new Date(eligibleMs)),
    eligibleAt: new Date(eligibleMs).toISOString(),
    ready: daysLeft === 0,
  };
}

/** 테스터 한 명이 참여한 지 며칠째인지(24시간 단위, 나갔으면 나간 날까지) */
export function testerDays(t, now = new Date()) {
  if (!t.optedInDate) return 0;
  const end = t.leftDate ? toMs(t.leftDate) : toMs(now);
  return Math.max(0, Math.floor((end - toMs(t.optedInDate)) / DAY_MS));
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
