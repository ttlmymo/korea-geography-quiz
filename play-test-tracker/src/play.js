// Google Play Developer API(트랙·테스터·리뷰)와 Play Developer Reporting API(앱 목록·크래시·ANR) 호출.
// 서버에서 서비스 계정 토큰으로 부른다. 읽기만 한다. 트랙을 읽으려면 '수정(edit)'을 열어야 해서, 열었다가 바로 지운다(아무것도 바꾸지 않음).

const AP = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/';
const RP = 'https://playdeveloperreporting.googleapis.com/v1beta1/';
const TZ = { id: 'America/Los_Angeles' }; // Reporting API 일 단위 집계는 이 시간대만 받는다

export class ApiError extends Error {
  constructor(status, detail, url) {
    super(friendly(status, detail));
    this.status = status;
    this.detail = detail;
    this.url = url;
  }
}

function friendly(status, detail) {
  const d = detail ? ` — ${detail}` : '';
  if (status === 401) return `서비스 계정 토큰이 거절됐습니다.${d}`;
  if (status === 403)
    return `권한이 없습니다. 구글 클라우드에서 API 두 개를 사용 설정했는지, 서비스 계정을 Play Console 사용자로 초대해 이 앱 권한을 줬는지 확인해 주십시오.${d}`;
  if (status === 404) return `찾을 수 없습니다. 패키지 이름을 확인해 주십시오.${d}`;
  if (status === 0) return `구글 서버에 닿지 못했습니다.${d}`;
  return `요청이 실패했습니다 (${status}).${d}`;
}

async function call(token, url, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(0, e.message, url);
  }
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    /* JSON 이 아니면 빈 값 */
  }
  if (!res.ok) throw new ApiError(res.status, data?.error?.message || text.slice(0, 200), url);
  return data;
}

const enc = encodeURIComponent;

/** 이 계정이 볼 수 있는 앱 목록 (Reporting API) */
export async function listApps(token) {
  const apps = [];
  let pageToken = '';
  do {
    const q = new URLSearchParams({ pageSize: '100' });
    if (pageToken) q.set('pageToken', pageToken);
    const r = await call(token, `${RP}apps:search?${q}`);
    for (const a of r.apps || []) apps.push({ packageName: a.packageName, displayName: a.displayName || a.packageName });
    pageToken = r.nextPageToken || '';
  } while (pageToken);
  return apps;
}

/** 트랙별 출시 정보와 테스터(구글 그룹) */
export async function getTracks(token, pkg) {
  const base = `${AP}${enc(pkg)}/edits`;
  const edit = await call(token, base, { method: 'POST', body: {} });
  const eb = `${base}/${enc(edit.id)}`;
  try {
    const r = await call(token, `${eb}/tracks`);
    const tracks = r.tracks || [];
    await Promise.all(
      tracks.map(async (t) => {
        if (t.track === 'production') return;
        try {
          const tt = await call(token, `${eb}/testers/${enc(t.track)}`);
          t.googleGroups = tt.googleGroups || [];
        } catch {
          t.googleGroups = null; // 테스터 정보를 줄 수 없는 트랙
        }
      }),
    );
    return tracks;
  } finally {
    call(token, eb, { method: 'DELETE' }).catch(() => {});
  }
}

/** 스토어 등록정보(기본 언어)의 앱 아이콘 주소. 트랙처럼 수정(edit)을 열었다가 바로 지운다. 아이콘이 없으면 '' */
export async function getIcon(token, pkg) {
  const base = `${AP}${enc(pkg)}/edits`;
  const edit = await call(token, base, { method: 'POST', body: {} });
  const eb = `${base}/${enc(edit.id)}`;
  try {
    const d = await call(token, `${eb}/details`);
    const r = await call(token, `${eb}/listings/${enc(d.defaultLanguage || 'ko-KR')}/icon`);
    return r.images?.[0]?.url || '';
  } finally {
    call(token, eb, { method: 'DELETE' }).catch(() => {});
  }
}

/** 리뷰. API는 최근 일주일 안에 쓰이거나 고쳐진 리뷰만 준다. */
export async function getReviews(token, pkg) {
  const out = [];
  let pageToken = '';
  let guard = 0;
  do {
    const q = new URLSearchParams({ maxResults: '100', translationLanguage: 'ko' });
    if (pageToken) q.set('token', pageToken);
    const r = await call(token, `${AP}${enc(pkg)}/reviews?${q}`);
    for (const rv of r.reviews || []) {
      const user = rv.comments?.find((c) => c.userComment)?.userComment || {};
      const dev = rv.comments?.find((c) => c.developerComment)?.developerComment || null;
      out.push({
        id: rv.reviewId,
        author: rv.authorName || '',
        text: user.text || '',
        original: user.originalText || '',
        stars: user.starRating || 0,
        modified: user.lastModified?.seconds ? new Date(Number(user.lastModified.seconds) * 1000).toISOString() : '',
        version: user.appVersionName || '',
        device: user.deviceMetadata?.productName || user.device || '',
        android: user.androidOsVersion || '',
        reply: dev ? dev.text : '',
      });
    }
    pageToken = r.tokenPagination?.nextPageToken || '';
  } while (pageToken && ++guard < 10);
  return out;
}

/** 리뷰에 답글 달기. 이미 답글이 있으면 새 글로 바뀐다. 스토어에 공개된다. 서비스 계정에 리뷰 답글 권한이 있어야 한다. */
export async function replyReview(token, pkg, reviewId, text) {
  const r = await call(token, `${AP}${enc(pkg)}/reviews/${enc(reviewId)}:reply`, { method: 'POST', body: { replyText: text } });
  return r.result || {};
}

function ymd(o) {
  return `${o.year}-${String(o.month).padStart(2, '0')}-${String(o.day).padStart(2, '0')}`;
}

function dateParts(s) {
  const [year, month, day] = s.split('-').map(Number);
  return { year, month, day };
}

function shift(s, n) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) + n * 86400000).toISOString().slice(0, 10);
}

async function metricTimeline(token, pkg, set, metrics, days = 28) {
  const info = await call(token, `${RP}apps/${enc(pkg)}/${set}`);
  const fresh = info.freshnessInfo?.freshnesses?.find((f) => f.aggregationPeriod === 'DAILY');
  if (!fresh?.latestEndTime) return [];
  const end = ymd(fresh.latestEndTime);
  const start = shift(end, -days);
  const r = await call(token, `${RP}apps/${enc(pkg)}/${set}:query`, {
    method: 'POST',
    body: {
      timelineSpec: {
        aggregationPeriod: 'DAILY',
        startTime: { ...dateParts(start), timeZone: TZ },
        endTime: { ...dateParts(end), timeZone: TZ },
      },
      metrics,
      dimensions: [],
      pageSize: 100,
    },
  });
  return (r.rows || [])
    .map((row) => {
      const o = { date: ymd(row.startTime) };
      for (const m of row.metrics || []) {
        const v = m.decimalValue?.value;
        o[m.metric] = v == null ? null : Number(v);
      }
      return o;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** 크래시율·ANR율(최근 28일)과 많이 난 문제 */
export async function getVitals(token, pkg) {
  const [crash, anr, issues] = await Promise.allSettled([
    metricTimeline(token, pkg, 'crashRateMetricSet', ['crashRate', 'userPerceivedCrashRate', 'distinctUsers']),
    metricTimeline(token, pkg, 'anrRateMetricSet', ['anrRate', 'userPerceivedAnrRate', 'distinctUsers']),
    call(token, `${RP}apps/${enc(pkg)}/errorIssues:search?pageSize=20`),
  ]);
  const errs = [crash, anr, issues].filter((p) => p.status === 'rejected').map((p) => p.reason.message);
  if (errs.length === 3) throw new Error(errs[0]);
  return {
    crash: crash.status === 'fulfilled' ? crash.value : [],
    anr: anr.status === 'fulfilled' ? anr.value : [],
    issues:
      issues.status === 'fulfilled'
        ? (issues.value.errorIssues || []).map((i) => ({
            type: i.type || '',
            cause: i.cause || '',
            location: i.location || '',
            reports: Number(i.errorReportCount || 0),
            users: Number(i.distinctUsers || 0),
            lastVersion: i.lastAppVersion?.versionCode || '',
            uri: i.issueUri || '',
          }))
        : [],
    warnings: errs,
  };
}
