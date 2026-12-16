// 애드몹 광고 수입: 앱별·일별 예상 수입을 애드몹 API 에서 받아 admob_daily 표에 쌓는다.
// 애드몹 API 는 사용자 OAuth 인증만 안내한다(서비스 계정 안내 없음). 그래서 Play 쪽 서비스 계정과 따로,
// OAuth 클라이언트 ID·비밀번호·새로 고침 토큰(ADMOB_CLIENT_ID·ADMOB_CLIENT_SECRET·ADMOB_REFRESH_TOKEN)으로 부른다.

const API = 'https://admob.googleapis.com/v1';
const METRICS = ['ESTIMATED_EARNINGS', 'IMPRESSIONS', 'CLICKS', 'AD_REQUESTS', 'MATCHED_REQUESTS'];

export function admobConfigured(env) {
  return env.PLAY_SOURCE === 'demo' || !!(env.ADMOB_CLIENT_ID && env.ADMOB_CLIENT_SECRET && env.ADMOB_REFRESH_TOKEN);
}

/**
 * 비밀값 모양 점검: 잘못 넣은 값(빈 줄·따옴표·다른 글)을 구글에 보내기 전에 알아챈다.
 * 값은 절대 돌려주지 않고, 모양이 이상한 비밀값의 '이름'만 알려 준다.
 */
export function admobSecretProblem(env) {
  const ok = (v, re) => typeof v === 'string' && re.test(v);
  const bad = [];
  if (!ok(env.ADMOB_CLIENT_ID, /^\d+-[0-9a-z]+\.apps\.googleusercontent\.com$/)) bad.push('ADMOB_CLIENT_ID');
  if (!ok(env.ADMOB_CLIENT_SECRET, /^[\x21-\x7e]{10,200}$/)) bad.push('ADMOB_CLIENT_SECRET');
  if (!ok(env.ADMOB_REFRESH_TOKEN, /^[\x21-\x7e]{20,2000}$/)) bad.push('ADMOB_REFRESH_TOKEN');
  return bad.length ? `애드몹 비밀값 모양이 이상합니다(${bad.join(', ')}). 다시 넣어 주십시오.` : '';
}

/** 새로 고침 토큰으로 1시간짜리 접근 토큰을 받는다. 부를 때마다 새로 받는다(6시간마다 한 번이라 충분하다). */
export async function admobAccessToken(env, fetchImpl = fetch) {
  const problem = admobSecretProblem(env);
  if (problem) throw new Error(problem);
  const res = await fetchImpl('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.ADMOB_CLIENT_ID,
      client_secret: env.ADMOB_CLIENT_SECRET,
      refresh_token: env.ADMOB_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }).toString(),
  });
  if (!res.ok) {
    // 구글 오류 응답에서 오류 종류(invalid_client 같은 짧은 낱말)만 꺼낸다. 응답 원문은 화면에 옮기지 않는다
    const text = await res.text().catch(() => '');
    let code = '';
    try {
      code = String(JSON.parse(text).error || '');
    } catch {
      /* JSON 이 아니면 종류 없이 */
    }
    if (!/^[a-z_]{3,40}$/.test(code)) code = '';
    if (code === 'invalid_grant') throw new Error('애드몹 토큰이 만료됐거나 취소됐습니다. 새 토큰을 넣어 주십시오.');
    if (code === 'invalid_client' || code === 'unauthorized_client') {
      throw new Error(`애드몹 OAuth 클라이언트 ID·비밀번호가 맞지 않습니다(${code}). 토큰을 만든 클라이언트의 값인지 확인해 주십시오.`);
    }
    throw new Error(`애드몹 토큰을 받지 못했습니다(HTTP ${res.status}${code ? `, ${code}` : ''}).`);
  }
  const data = await res.json();
  if (!data.access_token) throw new Error('애드몹 토큰 응답에 접근 토큰이 없습니다.');
  return data.access_token;
}

/** 애드몹 API 묶음: 계정, 앱 목록(앱 ID ↔ 패키지 이름), 기간 보고서 */
export function admobSource(token, fetchImpl = fetch) {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  async function call(url, what, init = {}) {
    const res = await fetchImpl(url, { ...init, headers });
    if (!res.ok) {
      if (res.status === 403) throw new Error(`애드몹 ${what}: 권한이 없습니다(HTTP 403). 토큰의 권한 범위를 확인해 주십시오.`);
      throw new Error(`애드몹 ${what}: HTTP ${res.status}`);
    }
    return res.json();
  }
  return {
    async account() {
      const a = (await call(`${API}/accounts`, '계정 조회')).account?.[0];
      if (!a?.publisherId) throw new Error('애드몹 계정을 찾지 못했습니다.');
      return a;
    },
    async apps(publisherId) {
      const out = [];
      let pageToken = '';
      for (let i = 0; i < 20; i++) {
        const q = new URLSearchParams({ pageSize: '100', ...(pageToken ? { pageToken } : {}) });
        const d = await call(`${API}/accounts/${encodeURIComponent(publisherId)}/apps?${q}`, '앱 목록');
        for (const a of d.apps || []) {
          if (!a.appId) continue;
          out.push({
            appId: a.appId,
            packageName: a.linkedAppInfo?.appStoreId || '',
            name: a.manualAppInfo?.displayName || a.linkedAppInfo?.displayName || '',
            platform: a.platform || '',
          });
        }
        pageToken = d.nextPageToken || '';
        if (!pageToken) break;
      }
      return out;
    },
    async report(publisherId, start, end) {
      const d = (s) => ({ year: Number(s.slice(0, 4)), month: Number(s.slice(5, 7)), day: Number(s.slice(8, 10)) });
      // time_zone 은 비워 둔다: 계정의 보고서 시간대가 그대로 쓰인다(바로링크 서버와 같은 방식)
      const body = { reportSpec: { dateRange: { startDate: d(start), endDate: d(end) }, dimensions: ['DATE', 'APP'], metrics: METRICS } };
      const rows = await call(`${API}/accounts/${encodeURIComponent(publisherId)}/networkReport:generate`, '보고서', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      return Array.isArray(rows) ? rows : [];
    },
  };
}

const normName = (s) =>
  String(s || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, '');

/**
 * 애드몹 앱을 현황판 앱(패키지)과 짝짓는다.
 * 1) 애드몹이 스토어에 연결해 둔 앱은 그 패키지 이름(how 'store').
 * 2) 스토어 연결이 없는 안드로이드 앱(비공개 테스트 중이라 연결할 수 없는 앱 등)은
 *    현황판에 등록된 앱 이름과 띄어쓰기·문장 부호를 빼고 같을 때만(how 'name').
 *    이름이 같은 앱이 둘 이상이거나, 그 패키지가 이미 스토어 연결로 짝지어졌으면 짝짓지 않는다.
 */
export function matchAdmobApps(admobApps, registered) {
  const out = [];
  const taken = new Set();
  for (const a of admobApps) {
    if (a.packageName) {
      out.push({ appId: a.appId, packageName: a.packageName, name: a.name || '', how: 'store' });
      taken.add(a.packageName);
    }
  }
  const byName = new Map();
  for (const r of registered) {
    const k = normName(r.display_name);
    if (k) byName.set(k, byName.has(k) ? null : r.package_name);
  }
  const unlinked = admobApps.filter((a) => !a.packageName && (!a.platform || a.platform === 'ANDROID'));
  const count = new Map();
  for (const a of unlinked) count.set(normName(a.name), (count.get(normName(a.name)) || 0) + 1);
  for (const a of unlinked) {
    const k = normName(a.name);
    const pkg = k ? byName.get(k) : null;
    if (!pkg || taken.has(pkg) || count.get(k) > 1) continue;
    out.push({ appId: a.appId, packageName: pkg, name: a.name, how: 'name' });
    taken.add(pkg);
  }
  return out;
}

/**
 * networkReport 응답(머리 → 줄들 → 꼬리)을 패키지·날짜별 합계로 바꾼다.
 * 스토어에 연결되지 않은 애드몹 앱은 패키지 이름을 몰라 뺀다.
 */
export function parseAdmobReport(entries, apps) {
  const pkgOf = new Map(apps.map((a) => [a.appId, a.packageName]));
  let currency = 'USD';
  const sums = new Map();
  let skipped = 0;
  for (const e of entries || []) {
    if (e.header) {
      currency = e.header.localizationSettings?.currencyCode || currency;
      continue;
    }
    const row = e.row;
    if (!row) continue;
    const raw = row.dimensionValues?.DATE?.value || '';
    const pkg = pkgOf.get(row.dimensionValues?.APP?.value);
    if (!/^\d{8}$/.test(raw)) continue;
    if (!pkg) {
      skipped++;
      continue;
    }
    const date = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
    const m = row.metricValues || {};
    const key = `${pkg}|${date}`;
    const o = sums.get(key) || { packageName: pkg, date, earnings: 0, impressions: 0, clicks: 0, requests: 0, matched: 0 };
    o.earnings += Number(m.ESTIMATED_EARNINGS?.microsValue || 0) / 1e6;
    o.impressions += Number(m.IMPRESSIONS?.integerValue || 0);
    o.clicks += Number(m.CLICKS?.integerValue || 0);
    o.requests += Number(m.AD_REQUESTS?.integerValue || 0);
    o.matched += Number(m.MATCHED_REQUESTS?.integerValue || 0);
    sums.set(key, o);
  }
  return { currency, rows: [...sums.values()], skipped };
}

/** 'YYYY-MM-01' 에서 n 달 앞뒤의 1일 */
function monthStart(ymd, shift) {
  const y = Number(ymd.slice(0, 4));
  const m = Number(ymd.slice(5, 7)) - 1 + shift;
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-01`;
}

/**
 * 처음에는(또는 새로 짝지어진 앱이 생기면) 지난 12달을, 그다음부터는 지난달 1일부터 오늘까지 다시 받아
 * 그 기간을 통째로 바꾼다. 애드몹 예상 수입은 며칠 뒤에도 조금씩 바뀌어서, 지난달까지는 늘 새로 받는다.
 */
export async function syncAdmob(db, source, { now = new Date() } = {}) {
  const account = await source.account();
  const timeZone = account.reportingTimeZone || 'Asia/Seoul';
  const today = new Date(now).toLocaleDateString('en-CA', { timeZone });
  const registered = (await db.prepare('SELECT package_name, display_name FROM apps').all()).results;
  const apps = matchAdmobApps(await source.apps(account.publisherId), registered);
  const before = new Set((await db.prepare('SELECT package_name FROM admob_apps').all()).results.map((r) => r.package_name));
  const fresh = apps.some((a) => !before.has(a.packageName));
  const has = await db.prepare('SELECT 1 AS x FROM admob_daily LIMIT 1').first();
  const start = monthStart(today, has && !fresh ? -1 : -12);
  const entries = await source.report(account.publisherId, start, today);
  const { currency, rows, skipped } = parseAdmobReport(entries, apps);
  const stmts = [db.prepare('DELETE FROM admob_apps')];
  for (const a of apps) {
    stmts.push(db.prepare('INSERT INTO admob_apps (app_id, package_name, name, how) VALUES (?, ?, ?, ?)').bind(a.appId, a.packageName, a.name, a.how));
  }
  stmts.push(db.prepare('DELETE FROM admob_daily WHERE date >= ? AND date <= ?').bind(start, today));
  for (const r of rows) {
    stmts.push(
      db
        .prepare('INSERT INTO admob_daily (package_name, date, currency, earnings, impressions, clicks, requests, matched) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(r.packageName, r.date, currency, r.earnings, r.impressions, r.clicks, r.requests, r.matched),
    );
  }
  if (db.batch) await db.batch(stmts);
  else for (const s of stmts) await s.run();
  return { start, end: today, rows: rows.length, skipped, currency, apps: apps.length };
}

// ───────── 보여 주기 ─────────

/** 이 앱이 애드몹 앱과 짝지어졌는지(짝지은 방법) */
async function admobLink(db, pkg) {
  return (await db.prepare('SELECT how FROM admob_apps WHERE package_name = ? LIMIT 1').bind(pkg).first())?.how || '';
}

/** 홈 카드·요약 탭: 가장 최근 달의 광고 예상 수입(통화별). admobApp 은 애드몹과 짝지어진 앱인지(기록이 없어도 '광고 –' 를 보이려고) */
export async function admobSummary(db, pkg) {
  const admobApp = !!(await admobLink(db, pkg));
  const month = (await db.prepare('SELECT MAX(substr(date, 1, 7)) AS m FROM admob_daily WHERE package_name = ?').bind(pkg).first())?.m;
  if (!month) return { admobMonth: '', admob: [], admobApp };
  const list = (
    await db
      .prepare('SELECT currency, SUM(earnings) AS earnings FROM admob_daily WHERE package_name = ? AND substr(date, 1, 7) = ? GROUP BY currency ORDER BY earnings DESC')
      .bind(pkg, month)
      .all()
  ).results;
  return { admobMonth: month, admob: list, admobApp: admobApp || list.length > 0 };
}

/** 수입 탭: 고른 달의 일별 값과 월별 합계(최근 36달) */
export async function admobForApp(db, pkg, month) {
  const daily = month
    ? (
        await db
          .prepare('SELECT date, currency, earnings, impressions, clicks, requests, matched FROM admob_daily WHERE package_name = ? AND substr(date, 1, 7) = ? ORDER BY date')
          .bind(pkg, month)
          .all()
      ).results
    : [];
  const monthly = (
    await db
      .prepare(
        'SELECT substr(date, 1, 7) AS month, currency, SUM(earnings) AS earnings, SUM(impressions) AS impressions, SUM(clicks) AS clicks FROM admob_daily WHERE package_name = ? GROUP BY month, currency ORDER BY month DESC LIMIT 36',
      )
      .bind(pkg)
      .all()
  ).results;
  return { daily, monthly, link: await admobLink(db, pkg) };
}
