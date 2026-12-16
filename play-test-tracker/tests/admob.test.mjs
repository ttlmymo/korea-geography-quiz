// 애드몹 광고 수입 시험: 토큰 받기, API 부르는 모양, 보고서 해석, 저장(기간 통째로 바꾸기), 화면에 실리는 값, 볼 수 있는 사람
import test from 'node:test';
import assert from 'node:assert/strict';
import { admobAccessToken, admobSource, parseAdmobReport, syncAdmob, matchAdmobApps } from '../src/admob.js';
import { revenueForApp, revenueSummary } from '../src/revenue.js';
import worker from '../src/worker.js';
import { makeD1 } from './d1-shim.mjs';

const A1 = 'ca-app-pub-1~111';
const A2 = 'ca-app-pub-1~222';
const APPS = [
  { appId: A1, packageName: 'com.example.one' },
  { appId: A2, packageName: 'com.example.two' },
];
const row = (date, app, micros, shown = 10) => ({
  row: {
    dimensionValues: { DATE: { value: date }, APP: { value: app, displayLabel: '앱' } },
    metricValues: {
      ESTIMATED_EARNINGS: { microsValue: String(micros) },
      IMPRESSIONS: { integerValue: String(shown) },
      CLICKS: { integerValue: '1' },
      AD_REQUESTS: { integerValue: String(shown + 2) },
      MATCHED_REQUESTS: { integerValue: String(shown + 1) },
    },
  },
});
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

test('애드몹 보고서 해석: 통화는 머리에서, 수입은 백만분의 일 단위, 스토어에 연결 안 된 앱은 뺀다', () => {
  const r = parseAdmobReport(
    [
      { header: { localizationSettings: { currencyCode: 'KRW' } } },
      row('20261201', A1, 1500000, 40),
      row('20261201', A2, 250000),
      row('20261202', A1, 0, 0),
      row('20261202', 'ca-app-pub-1~999', 9000000), // 스토어 연결 없음
      { footer: { matchingRowCount: '4' } },
    ],
    APPS,
  );
  assert.equal(r.currency, 'KRW');
  assert.equal(r.skipped, 1);
  assert.equal(r.rows.length, 3);
  const one = r.rows.find((x) => x.packageName === 'com.example.one' && x.date === '2026-12-01');
  assert.deepEqual(one, { packageName: 'com.example.one', date: '2026-12-01', earnings: 1.5, impressions: 40, clicks: 1, requests: 42, matched: 41 });
  assert.equal(r.rows.find((x) => x.packageName === 'com.example.two').earnings, 0.25);
});

// 시험용 가짜 비밀값(실제 값 아님): 모양만 진짜처럼
const FAKE = {
  ADMOB_CLIENT_ID: '123456789012-abc123def456ghi789.apps.googleusercontent.com',
  ADMOB_CLIENT_SECRET: 'fake-client-secret-0000',
  ADMOB_REFRESH_TOKEN: '1//fake-refresh-token-for-tests-only',
};

test('애드몹 토큰: 새로 고침 토큰으로 받고, 취소된 토큰은 알아듣기 쉬운 안내', async () => {
  const env = { ...FAKE };
  let sent;
  const token = await admobAccessToken(env, async (url, init) => {
    sent = { url, body: new URLSearchParams(init.body) };
    return json({ access_token: 'at-1', expires_in: 3599 });
  });
  assert.equal(token, 'at-1');
  assert.equal(sent.url, 'https://oauth2.googleapis.com/token');
  assert.equal(sent.body.get('grant_type'), 'refresh_token');
  assert.equal(sent.body.get('refresh_token'), FAKE.ADMOB_REFRESH_TOKEN);
  assert.equal(sent.body.get('client_id'), FAKE.ADMOB_CLIENT_ID);
  await assert.rejects(
    admobAccessToken(env, async () => json({ error: 'invalid_grant', error_description: 'Token has been expired or revoked.' }, 400)),
    /만료됐거나 취소됐습니다/,
  );
});

test('애드몹 토큰: 클라이언트가 틀리면 오류 종류만 보이고, 값은 어디에도 나오지 않는다', async () => {
  const env = { ...FAKE };
  const err = await admobAccessToken(env, async () => json({ error: 'invalid_client', error_description: `The OAuth client was not found. ${FAKE.ADMOB_CLIENT_ID}` }, 401)).catch((e) => e);
  assert.match(err.message, /invalid_client/);
  for (const v of Object.values(FAKE)) assert.ok(!err.message.includes(v), '오류 문구에 비밀값이 섞이지 않는다');
  const odd = await admobAccessToken(env, async () => new Response('<html>오류 ' + FAKE.ADMOB_REFRESH_TOKEN, { status: 500 })).catch((e) => e);
  assert.equal(odd.message, '애드몹 토큰을 받지 못했습니다(HTTP 500).');
});

test('애드몹 비밀값 모양 점검: 잘못 넣은 값은 구글에 보내지 않고 이름만 알려 준다', async () => {
  let called = false;
  const never = async () => {
    called = true;
    return json({});
  };
  const wrong = { ...FAKE, ADMOB_CLIENT_ID: 'Error: Failed to authenticate', ADMOB_REFRESH_TOKEN: '"1//abc def"' };
  const err = await admobAccessToken(wrong, never).catch((e) => e);
  assert.equal(called, false);
  assert.match(err.message, /ADMOB_CLIENT_ID, ADMOB_REFRESH_TOKEN/);
  assert.ok(!err.message.includes('Failed to authenticate'), '값 자체는 보이지 않는다');
});

test('애드몹 API: 계정 → 앱 목록(여러 쪽) → 보고서(날짜·앱별)를 접근 토큰으로 부른다', async () => {
  const calls = [];
  const fake = async (url, init = {}) => {
    calls.push({ url, init });
    assert.equal(init.headers.Authorization, 'Bearer at-9');
    if (url.endsWith('/v1/accounts')) return json({ account: [{ name: 'accounts/pub-1', publisherId: 'pub-1', reportingTimeZone: 'Asia/Seoul' }] });
    if (url.includes('/apps?') && !url.includes('pageToken')) {
      return json({
        apps: [
          { appId: A1, platform: 'ANDROID', linkedAppInfo: { appStoreId: 'com.example.one', displayName: '하나' } },
          { appId: 'ca-app-pub-1~333', platform: 'ANDROID', manualAppInfo: { displayName: '연결 안 됨' } },
        ],
        nextPageToken: 'p2',
      });
    }
    if (url.includes('pageToken=p2')) return json({ apps: [{ appId: A2, platform: 'ANDROID', linkedAppInfo: { appStoreId: 'com.example.two', displayName: '둘' } }] });
    if (url.endsWith(':generate')) return json([{ header: {} }, row('20261201', A1, 1)]);
    return json({}, 404);
  };
  const src = admobSource('at-9', fake);
  const acct = await src.account();
  assert.equal(acct.publisherId, 'pub-1');
  assert.deepEqual(await src.apps('pub-1'), [
    { appId: A1, packageName: 'com.example.one', name: '하나', platform: 'ANDROID' },
    { appId: 'ca-app-pub-1~333', packageName: '', name: '연결 안 됨', platform: 'ANDROID' },
    { appId: A2, packageName: 'com.example.two', name: '둘', platform: 'ANDROID' },
  ]);
  const rows = await src.report('pub-1', '2026-11-01', '2026-12-13');
  assert.equal(rows.length, 2);
  const rep = calls.at(-1);
  assert.equal(rep.url, 'https://admob.googleapis.com/v1/accounts/pub-1/networkReport:generate');
  assert.equal(rep.init.method, 'POST');
  const spec = JSON.parse(rep.init.body).reportSpec;
  assert.deepEqual(spec.dimensions, ['DATE', 'APP']);
  assert.ok(spec.metrics.includes('ESTIMATED_EARNINGS'));
  assert.deepEqual(spec.dateRange, { startDate: { year: 2026, month: 11, day: 1 }, endDate: { year: 2026, month: 12, day: 13 } });
  await assert.rejects(admobSource('at-9', async () => json({}, 403)).account(), /권한이 없습니다/);
});

test('애드몹 앱 짝짓기: 스토어 연결이 먼저, 없으면 현황판 앱 이름과 같을 때만', () => {
  const registered = [
    { package_name: 'com.t.caveman', display_name: '원시인의 나라 영웅 디펜스' },
    { package_name: 'com.t.heroes', display_name: '랜덤 히어로즈: 역사 대전' },
    { package_name: 'com.t.link', display_name: '바로링크' },
    { package_name: 'com.t.twin1', display_name: '쌍둥이' },
    { package_name: 'com.t.twin2', display_name: '쌍 둥이' },
  ];
  const m = matchAdmobApps(
    [
      { appId: 'a1', packageName: 'com.t.link', name: '바로링크', platform: 'ANDROID' },
      { appId: 'a2', packageName: '', name: '원시인의 나라 영웅 디펜스', platform: 'ANDROID' },
      { appId: 'a3', packageName: '', name: '랜덤 히어로즈 - 역사 대전', platform: 'ANDROID' }, // 문장 부호·띄어쓰기는 달라도 된다
      { appId: 'a4', packageName: '', name: '원시인의 나라 영웅 디펜스', platform: 'IOS' }, // 아이폰 앱은 짝짓지 않는다
      { appId: 'a5', packageName: '', name: '바로링크', platform: 'ANDROID' }, // 이미 스토어 연결로 짝지어진 앱
      { appId: 'a6', packageName: '', name: '쌍둥이', platform: 'ANDROID' }, // 현황판에 같은 이름이 둘
      { appId: 'a7', packageName: '', name: '모르는 앱', platform: 'ANDROID' },
    ],
    registered,
  );
  assert.deepEqual(
    m.map((x) => [x.appId, x.packageName, x.how]),
    [
      ['a1', 'com.t.link', 'store'],
      ['a2', 'com.t.caveman', 'name'],
      ['a3', 'com.t.heroes', 'name'],
    ],
  );
  // 애드몹에 이름이 같은 안드로이드 앱이 둘이면 어느 쪽인지 몰라 짝짓지 않는다
  const two = matchAdmobApps(
    [
      { appId: 'b1', packageName: '', name: '원시인의 나라 영웅 디펜스', platform: 'ANDROID' },
      { appId: 'b2', packageName: '', name: '원시인의 나라 영웅 디펜스', platform: 'ANDROID' },
    ],
    registered,
  );
  assert.equal(two.length, 0);
});

/** 시험용 애드몹: 받은 기간을 기억하고, 그 기간의 날마다 앱 하나에 정해진 수입을 돌려준다 */
function fakeSource(perDay, apps = APPS) {
  const asked = [];
  return {
    asked,
    account: async () => ({ publisherId: 'pub-1', reportingTimeZone: 'Asia/Seoul' }),
    apps: async () => apps,
    report: async (_p, start, end) => {
      asked.push([start, end]);
      const out = [{ header: { localizationSettings: { currencyCode: 'USD' } } }];
      for (let t = Date.parse(`${start}T00:00:00Z`); t <= Date.parse(`${end}T00:00:00Z`); t += 86400000) {
        out.push(row(new Date(t).toISOString().slice(0, 10).replaceAll('-', ''), A1, perDay));
      }
      return out;
    },
  };
}

test('애드몹 저장: 처음엔 12달, 다음부턴 지난달부터 다시 받아 그 기간을 통째로 바꾼다', async () => {
  const db = makeD1();
  // 한국 시각 12월 1일 새벽 1시(UTC 로는 11월 30일): 보고서 시간대 기준으로 오늘을 정한다
  const now = new Date('2026-11-30T16:00:00Z');
  const first = fakeSource(1_000_000);
  const r1 = await syncAdmob(db, first, { now });
  assert.deepEqual(first.asked[0], ['2025-12-01', '2026-12-01']);
  assert.equal(r1.rows, 366);
  const second = fakeSource(2_000_000);
  await syncAdmob(db, second, { now });
  assert.deepEqual(second.asked[0], ['2026-11-01', '2026-12-01']);
  const count = await db.prepare("SELECT COUNT(*) AS n FROM admob_daily WHERE package_name = 'com.example.one'").first();
  assert.equal(count.n, 366, '같은 날이 두 번 쌓이지 않는다');
  const nov = await db.prepare("SELECT SUM(earnings) AS s FROM admob_daily WHERE date LIKE '2026-11-%'").first();
  assert.equal(nov.s, 60, '다시 받은 기간은 새 값으로 바뀐다');
  const oct = await db.prepare("SELECT SUM(earnings) AS s FROM admob_daily WHERE date LIKE '2026-10-%'").first();
  assert.equal(oct.s, 31, '받지 않은 기간은 그대로 둔다');

  const sum = await revenueSummary(db, 'com.example.one');
  assert.equal(sum.admobMonth, '2026-12');
  assert.deepEqual(sum.admob, [{ currency: 'USD', earnings: 2 }]);
  const rv = await revenueForApp(db, 'com.example.one', '2026-11');
  assert.equal(rv.month, '2026-11', '인앱 판매가 없어도 광고 수입이 있는 달을 고를 수 있다');
  assert.equal(rv.months[0], '2026-12');
  assert.equal(rv.admob.daily.length, 30);
  assert.equal(rv.admob.monthly[0].month, '2026-12');
  const two = await revenueSummary(db, 'com.example.two');
  assert.equal(two.admob.length, 0, '광고 기록이 없는 앱은 빈 목록');
  assert.equal(two.admobApp, true, '그래도 애드몹과 짝지어진 앱이라 화면에 광고 – 가 보인다');
  assert.equal((await revenueSummary(db, 'com.example.none')).admobApp, false, '애드몹에 없는 앱');
  assert.equal(rv.admob.link, 'store');
});

test('애드몹 저장: 새로 짝지어진 앱이 생기면 그 앱 기록을 위해 다시 12달을 받는다', async () => {
  const db = makeD1();
  await db.prepare("INSERT INTO apps (package_name, display_name, added_by, added_at) VALUES ('com.t.caveman', '원시인의 나라 영웅 디펜스', 'o', 'x')").run();
  const now = new Date('2026-12-13T00:00:00Z');
  await syncAdmob(db, fakeSource(1), { now });
  const again = fakeSource(1);
  await syncAdmob(db, again, { now });
  assert.equal(again.asked[0][0], '2026-11-01', '짝이 그대로면 지난달부터');
  const withCave = fakeSource(1, [...APPS, { appId: 'ca-app-pub-1~777', packageName: '', name: '원시인의 나라 영웅 디펜스', platform: 'ANDROID' }]);
  const r = await syncAdmob(db, withCave, { now });
  assert.equal(withCave.asked[0][0], '2025-12-01', '새 짝이 생기면 12달');
  assert.equal(r.apps, 3);
  const link = await db.prepare("SELECT how FROM admob_apps WHERE package_name = 'com.t.caveman'").first();
  assert.equal(link.how, 'name');
  assert.equal((await revenueSummary(db, 'com.t.caveman')).admobApp, true);
});

function setup(extra = {}) {
  const env = {
    DB: makeD1(),
    OWNER_EMAIL: 'owner@example.com',
    MAX_MEMBERS: '3',
    DEV_LOGIN: '1',
    PLAY_SOURCE: 'demo',
    ASSETS: { fetch: async () => new Response('화면') },
    ...extra,
  };
  const client = () => {
    let cookie = '';
    const call = async (method, path, body) => {
      const res = await worker.fetch(
        new Request('http://localhost:8787' + path, {
          method,
          headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), Origin: 'http://localhost:8787' },
          body: body ? JSON.stringify(body) : undefined,
        }),
        env,
      );
      const set = res.headers.get('Set-Cookie');
      if (set) cookie = set.split(';')[0];
      return { status: res.status, data: await res.json().catch(() => ({})) };
    };
    return { get: (p) => call('GET', p), post: (p, b = {}) => call('POST', p, b), patch: (p, b) => call('PATCH', p, b) };
  };
  return { env, client };
}

test('애드몹 화면 값: 수입을 볼 수 있는 사람의 홈 카드·요약·수입 탭에만 실린다', async () => {
  const { client } = setup();
  const owner = client();
  await owner.post('/api/session', { devEmail: 'owner@example.com' });
  await owner.post('/api/apps', { packageName: 'com.example.demoapp' }); // 처음 등록 때 광고 수입도 받는다
  const card = (await owner.get('/api/apps')).data.apps[0].revenue;
  assert.ok(card.admob.length > 0 && card.admob[0].currency === 'USD' && card.admobMonth);
  const detail = await owner.get('/api/apps/com.example.demoapp');
  assert.ok(detail.data.revenue.admob.length > 0, '요약 탭에도 광고 수입');
  const rv = await owner.get('/api/apps/com.example.demoapp/revenue');
  assert.ok(rv.data.admob.daily.length > 0 && rv.data.admob.monthly.length > 0);
  assert.equal(rv.data.status.admob.configured, true);
  assert.ok(rv.data.status.admob.syncedAt);

  const { data: inv } = await owner.post('/api/invites', { apps: ['com.example.demoapp'] });
  const dev = client();
  await dev.post('/api/join', { devEmail: 'dev@example.com', code: inv.code });
  assert.equal((await dev.get('/api/apps')).data.apps[0].revenue, undefined, '수입 보기가 꺼진 팀원에게는 광고 수입도 없다');
  assert.equal((await dev.get('/api/apps/com.example.demoapp')).data.revenue, undefined);
  assert.equal((await dev.get('/api/apps/com.example.demoapp/revenue')).status, 403);
});

test('애드몹 설정: 비밀값이 없으면 꺼져 있고, 받다가 실패하면 상태에 오류가 남는다', async () => {
  const { env, client } = setup();
  delete env.PLAY_SOURCE;
  const owner = client();
  await owner.post('/api/session', { devEmail: 'owner@example.com' });
  assert.equal((await owner.get('/api/revenue/status')).data.admob.configured, false);

  Object.assign(env, FAKE);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://oauth2.googleapis.com/')) return json({ error: 'invalid_grant' }, 400);
    throw new Error(`시험에서 부르면 안 되는 주소: ${url}`);
  };
  try {
    const r = await owner.post('/api/revenue/sync');
    assert.equal(r.status, 200, '재무 보고서 버킷이 없어도 애드몹만으로 가져오기를 누를 수 있다');
    assert.match(r.data.admob.error, /만료됐거나 취소됐습니다/);
    assert.equal(r.data.admob.syncedAt, '');
  } finally {
    globalThis.fetch = realFetch;
  }
});
