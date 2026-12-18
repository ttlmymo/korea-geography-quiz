// 푸시 알림 시험: 무엇을 새로 찾는지, 누구 기기로 가는지(앱·수입 권한, 알림 종류), 기기 등록 API.
// 진짜 푸시 서버로는 보내지 않는다: 가짜 푸시 서버가 받은 것을 기기 비밀 키로 풀어 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { runDueJob } from '../src/worker.js';
import { makeD1 } from './d1-shim.mjs';
import { reviewEvents, crashEvents, growth, combine, deliver, closedTestCheck, salesCheck, admobCheck } from '../src/notify.js';
import { b64url } from '../src/google.js';

const ORIGIN = 'http://localhost:8787';
const OWNER = 'owner@example.com';
const A = 'com.example.demoapp';
const B = 'com.example.memo';
const ec = { name: 'ECDH', namedCurve: 'P-256' };

let vapidCache;
async function vapidJwk() {
  if (!vapidCache) {
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    vapidCache = JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey));
  }
  return vapidCache;
}

async function makeEnv(extra = {}) {
  return {
    DB: makeD1(),
    OWNER_EMAIL: OWNER,
    MAX_MEMBERS: '3',
    DEV_LOGIN: '1',
    PLAY_SOURCE: 'demo',
    VAPID_JWK: await vapidJwk(),
    ASSETS: { fetch: async () => new Response('화면') },
    ...extra,
  };
}

/** 가짜 기기: 구독 정보와 받은 알림을 푸는 비밀 키 */
async function device(n) {
  const keys = await crypto.subtle.generateKey(ec, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', keys.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  return {
    endpoint: `https://fcm.googleapis.com/fcm/send/device-${n}`,
    keys: { p256dh: b64url(pub), auth: b64url(auth) },
    _private: keys.privateKey,
    _pub: pub,
    _auth: auth,
  };
}

/** 받은 몸통을 기기 비밀 키로 푼다(RFC 8291) */
async function open(dev, body) {
  const hmac = async (k, d) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d));
  const cat = (...p) => Uint8Array.from(p.flatMap((x) => [...x]));
  const te = new TextEncoder();
  const salt = body.slice(0, 16);
  const asPublic = body.slice(21, 21 + body[20]);
  const asKey = await crypto.subtle.importKey('raw', asPublic, ec, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: asKey }, dev._private, 256));
  const prk = await hmac(salt, await hmac(await hmac(dev._auth, secret), cat(te.encode('WebPush: info\0'), dev._pub, asPublic, [1])));
  const cek = (await hmac(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), [1]))).slice(0, 16);
  const nonce = (await hmac(prk, cat(te.encode('Content-Encoding: nonce\0'), [1]))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, key, body.slice(21 + body[20])));
  return JSON.parse(new TextDecoder().decode(plain.slice(0, -1)));
}

/** 가짜 푸시 서버. gone 에 든 기기는 410(구독 끊김)으로 답한다 */
function pushServer({ gone = [] } = {}) {
  const calls = [];
  const fetcher = async (url, init) => {
    if (!String(url).startsWith('https://fcm.googleapis.com/')) throw new Error(`시험 중 바깥 요청: ${url}`);
    calls.push({ url: String(url), body: init.body });
    return new Response('', { status: gone.includes(String(url)) ? 410 : 201 });
  };
  return { calls, fetcher };
}

/** 서버 코드가 부르는 fetch 를 잠깐 가짜로 바꾼다(진짜로 보내지 않게) */
async function withFetch(fetcher, fn) {
  const real = globalThis.fetch;
  globalThis.fetch = fetcher;
  try {
    return await fn();
  } finally {
    globalThis.fetch = real;
  }
}

async function received(server, devs) {
  const out = {};
  for (const c of server.calls) {
    const d = devs.find((x) => x.endpoint === c.url);
    out[d.name] = await open(d, c.body);
  }
  return out;
}

function client(env) {
  let cookie = '';
  async function call(method, path, body) {
    const res = await worker.fetch(
      new Request(ORIGIN + path, {
        method,
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), Origin: ORIGIN },
        body: body ? JSON.stringify(body) : undefined,
      }),
      env,
    );
    const set = res.headers.get('Set-Cookie');
    if (set) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0];
    return { status: res.status, data: await res.json().catch(() => ({})) };
  }
  return {
    get: (p) => call('GET', p),
    post: (p, b = {}) => call('POST', p, b),
    del: (p) => call('DELETE', p),
    login: (email) => call('POST', '/api/session', { devEmail: email }),
    join: (email, code) => call('POST', '/api/join', { devEmail: email, code }),
  };
}

async function addSub(env, email, dev, kinds = 'closed,review,crash,revenue') {
  await env.DB.prepare('INSERT INTO push_subs (endpoint, email, p256dh, auth, kinds, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(dev.endpoint, email, dev.keys.p256dh, dev.keys.auth, kinds, new Date().toISOString())
    .run();
}
async function addApp(env, pkg, name) {
  await env.DB.prepare("INSERT INTO apps (package_name, display_name, added_by, added_at) VALUES (?, ?, 'owner@example.com', '2026-12-01T00:00:00Z')").bind(pkg, name).run();
}

// ───────── 찾기 ─────────

test('새 리뷰: 전에 없던 리뷰만, 처음 받은 목록은 알리지 않는다', () => {
  const app = { pkg: A, name: '앱 가' };
  const old = [{ id: 'r1', stars: 5, text: '좋아요' }];
  assert.deepEqual(reviewEvents(app, null, old), [], '처음 받은 목록은 기준으로만');
  assert.deepEqual(reviewEvents(app, old, old), []);
  const one = reviewEvents(app, old, [{ id: 'r2', stars: 4, text: '재미있는데 조금 어렵습니다' }, ...old]);
  assert.equal(one.length, 1);
  assert.equal(one[0].kind, 'review');
  assert.equal(one[0].body, '새 리뷰 1개 · 별점 4점', '리뷰 글은 넣지 않는다(크롬이 스팸으로 가린다)');
  assert.equal(one[0].url, `/#/app/${A}/reviews`);
  const two = reviewEvents(app, old, [{ id: 'r3', stars: 1 }, { id: 'r2', stars: 4 }, ...old]);
  assert.equal(two[0].body, '새 리뷰 2개 · 별점 1점, 4점');
  assert.deepEqual(reviewEvents(app, old, undefined), [], '못 받았으면 알리지 않는다');
});

test('비정상 종료: 새 날짜나 0% 였다가 생긴 날짜만, 전에 받은 자료가 없으면 알리지 않는다', () => {
  const app = { pkg: A };
  const before = { crash: [{ date: '2026-12-15', crashRate: 0 }, { date: '2026-12-16', crashRate: 0.002, distinctUsers: 500 }] };
  assert.deepEqual(crashEvents(app, null, before), []);
  assert.deepEqual(crashEvents(app, before, before), []);
  assert.deepEqual(crashEvents(app, before, { crash: [...before.crash, { date: '2026-12-17', crashRate: 0 }] }), [], '0% 인 새 날짜는 알리지 않는다');
  const one = crashEvents(app, before, { crash: [...before.crash, { date: '2026-12-17', crashRate: 0.003, distinctUsers: 1000 }] });
  assert.equal(one.length, 1);
  assert.equal(one[0].body, '12월 17일 비정상 종료가 있었습니다 · 비정상 종료율 0.30%(약 3명)');
  const both = crashEvents(app, before, { crash: [...before.crash, { date: '2026-12-17', crashRate: 0.003, distinctUsers: 1000 }, { date: '2026-12-18', crashRate: 0.001, distinctUsers: 100 }] });
  assert.equal(both[0].body, '12월 17일·12월 18일 비정상 종료가 있었습니다 · 12월 18일 비정상 종료율 0.10%', '여러 날이면 마지막 날 비율');
  assert.equal(one[0].url, `/#/app/${A}/vitals`);
  const revised = crashEvents(app, before, { crash: [{ date: '2026-12-15', crashRate: 0.01, distinctUsers: 10 }, { date: '2026-12-16', crashRate: 0.004, distinctUsers: 500 }] });
  assert.equal(revised.length, 1, '0% 였다가 생긴 날은 알리고, 이미 알린 날이 늘어난 것은 다시 알리지 않는다');
  assert.equal(revised[0].body, '12월 15일 비정상 종료가 있었습니다 · 비정상 종료율 1.00%');
});

test('합계 늘어남: 가장 큰 값을 기준으로, 기준보다 늘어야 알린다', () => {
  const r = growth({ 'a|USD': 1.5, 'b|USD': 2 }, { 'a|USD': 1.52, 'b|USD': 1.9, 'c|KRW': 3300 }, 0.01);
  assert.deepEqual(r.grew.map(([k]) => k).sort(), ['a|USD', 'c|KRW']);
  assert.deepEqual(r.next, { 'a|USD': 1.52, 'b|USD': 2, 'c|KRW': 3300 }, '줄어든 b 는 기준을 그대로 둔다');
});

test('한 기기에 갈 알림 여러 개는 한 통으로 합친다', () => {
  const ev = (kind, pkg, app, body) => ({ kind, pkg, app, body, url: `/#/app/${pkg}/x` });
  assert.deepEqual(combine([ev('review', A, '앱 가', '새 리뷰 ★5')]), { title: '앱 가', body: '새 리뷰 ★5', url: `/#/app/${A}/x` });
  assert.deepEqual(combine([ev('review', A, '앱 가', '새 리뷰 ★5'), ev('crash', A, '앱 가', '비정상 종료')]), {
    title: '앱 가',
    body: '새 리뷰 ★5\n비정상 종료',
    url: `/#/app/${A}/summary`,
  });
  assert.deepEqual(combine([ev('revenue', A, '앱 가', '+₩1,100'), ev('revenue', B, '앱 나', '+US$0.10')]), {
    title: '테스트 현황판',
    body: '앱 가: +₩1,100\n앱 나: +US$0.10',
    url: '/#/income',
  });
});

// ───────── 받는 사람 ─────────

test('보내기: 앱을 볼 수 있는 사람만, 수입은 그 앱 수입까지 볼 수 있는 사람만, 끈 종류는 빼고, 끊긴 기기는 지운다', async () => {
  const env = await makeEnv();
  const owner = { ...(await device(1)), name: 'owner' };
  const viewer = { ...(await device(2)), name: 'viewer' }; // 앱 가만 봄, 수입 없음
  const earner = { ...(await device(3)), name: 'earner' }; // 앱 가 수입까지
  const quiet = { ...(await device(4)), name: 'quiet' }; // 앱 가를 보지만 리뷰 알림을 끔
  const outsider = { ...(await device(5)), name: 'outsider' }; // 볼 수 있는 앱 없음
  const stale = { ...(await device(6)), name: 'stale' }; // 구독이 끊긴 기기
  await addSub(env, OWNER, owner);
  await addSub(env, 'viewer@example.com', viewer);
  await addSub(env, 'earner@example.com', earner);
  await addSub(env, 'quiet@example.com', quiet, 'closed,crash,revenue');
  await addSub(env, 'outsider@example.com', outsider);
  await addSub(env, 'viewer@example.com', stale);
  for (const e of ['viewer@example.com', 'earner@example.com', 'quiet@example.com']) {
    await env.DB.prepare("INSERT INTO member_apps (email, package_name, granted_at) VALUES (?, ?, 'x')").bind(e, A).run();
  }
  await env.DB.prepare("INSERT INTO member_revenue (email, package_name, granted_at) VALUES ('earner@example.com', ?, 'x')").bind(A).run();
  // 앱을 못 보게 된 사람의 수입 권한이 남아 있어도 보내지 않는다
  await env.DB.prepare("INSERT INTO member_revenue (email, package_name, granted_at) VALUES ('outsider@example.com', ?, 'x')").bind(A).run();

  const events = [
    { kind: 'review', pkg: A, app: '앱 가', body: '새 리뷰 ★5', url: `/#/app/${A}/reviews` },
    { kind: 'revenue', pkg: A, app: '앱 가', body: '인앱 결제 새 매출 ₩1,100 (주문 1건)', url: `/#/app/${A}/revenue` },
    { kind: 'crash', pkg: B, app: '앱 나', body: '비정상 종료', url: `/#/app/${B}/vitals` },
  ];
  const server = pushServer({ gone: [stale.endpoint] });
  const r = await deliver(env, events, { fetcher: server.fetcher });
  assert.deepEqual(r, { sent: 3, failed: 0, removed: 1 });
  const got = await received(server, [owner, viewer, earner, quiet, outsider, stale]);
  assert.deepEqual(Object.keys(got).sort(), ['earner', 'owner', 'stale', 'viewer'], '끊긴 기기에도 보내 보고 410 을 받는다');
  assert.deepEqual(got.owner, { title: '테스트 현황판', body: '앱 가: 새 리뷰 ★5\n앱 가: 인앱 결제 새 매출 ₩1,100 (주문 1건)\n앱 나: 비정상 종료', url: '/' });
  assert.deepEqual(got.viewer, { title: '앱 가', body: '새 리뷰 ★5', url: `/#/app/${A}/reviews` });
  assert.deepEqual(got.earner, { title: '앱 가', body: '새 리뷰 ★5\n인앱 결제 새 매출 ₩1,100 (주문 1건)', url: `/#/app/${A}/summary` });
  assert.equal(got.quiet, undefined, '리뷰를 끄고 수입 권한이 없으면 받을 것이 없다');
  const left = (await env.DB.prepare('SELECT endpoint FROM push_subs').all()).results.map((x) => x.endpoint);
  assert.equal(left.includes(stale.endpoint), false, '410 이면 지운다');
  const ok = await env.DB.prepare('SELECT ok_at, fails FROM push_subs WHERE endpoint = ?').bind(owner.endpoint).first();
  assert.ok(ok.ok_at && ok.fails === 0);
});

test('관리자만 보는 앱(바로링크 등)의 알림은 관리자만 받는다', async () => {
  const env = await makeEnv({ OWNER_ONLY_APPS: 'com.barolink.app' });
  const owner = client(env);
  await owner.login(OWNER);
  await owner.post('/api/apps', { packageName: A, displayName: '앱 가' });
  const { data: inv } = await owner.post('/api/invites', {});
  const member = client(env);
  await member.join('dev1@example.com', inv.code);
  // 팀원이 들어온 뒤에 바로링크를 등록해도 팀원에게는 보기 권한이 생기지 않는다
  await owner.post('/api/apps', { packageName: 'com.barolink.app', displayName: '바로링크' });
  const viewers = (await env.DB.prepare("SELECT COUNT(*) AS n FROM member_apps WHERE package_name = 'com.barolink.app'").first()).n;
  assert.equal(viewers, 0);
  const boss = { ...(await device(1)), name: 'owner' };
  const dev = { ...(await device(2)), name: 'member' };
  await addSub(env, OWNER, boss, 'start,closed,review,crash,revenue');
  await addSub(env, 'dev1@example.com', dev, 'start,closed,review,crash,revenue');
  const server = pushServer();
  const ev = (kind) => ({ kind, pkg: 'com.barolink.app', app: '바로링크', body: kind, url: '/' });
  await deliver(env, ['start', 'closed', 'review', 'crash', 'revenue'].map(ev), { fetcher: server.fetcher });
  const got = await received(server, [boss, dev]);
  assert.deepEqual(Object.keys(got), ['owner'], '팀원 기기로는 하나도 가지 않는다');
  assert.equal(got.owner.body.split('\n').length, 5);
});

test('비밀 키가 없으면 찾지도 보내지도 않는다', async () => {
  const env = await makeEnv({ VAPID_JWK: undefined });
  await addApp(env, A, '앱 가');
  const server = pushServer();
  assert.deepEqual(await deliver(env, [{ kind: 'review', pkg: A, app: '앱 가', body: 'x', url: '/' }], { fetcher: server.fetcher }), { sent: 0, failed: 0, removed: 0 });
  assert.deepEqual(await closedTestCheck(env), []);
  assert.deepEqual(await salesCheck(env), []);
  assert.deepEqual(await admobCheck(env, '2026-12-19'), []);
  assert.equal(server.calls.length, 0);
});

// ───────── 정기 확인 ─────────

test('비공개 테스트 시작·끝: 처음 켠 때는 표시만, 그 뒤로는 시작과 끝을 한 번씩, 조건이 깨졌다 다시 채우면 또 알린다', async () => {
  const env = await makeEnv();
  await addApp(env, A, '앱 가');
  await addApp(env, B, '앱 나');
  const join = (id, pkg, at) =>
    env.DB.prepare("INSERT INTO testers (id, package_name, name, opted_in_date, updated_by, updated_at) VALUES (?, ?, 'x', ?, 'x', 'x')").bind(id, pkg, at).run();
  // 앱 나는 이 기능을 켜기 전에 이미 시작한 앱
  for (let i = 0; i < 12; i++) await join(`b${i}`, B, '2026-11-20T00:00:00Z');
  const at = (s) => Date.parse(s);
  assert.deepEqual(await closedTestCheck(env, at('2026-11-30T00:00:00Z')), [], '처음 켠 때는 이미 시작한 앱도 알리지 않는다');

  for (let i = 0; i < 11; i++) await join(`a${i}`, A, '2026-12-01T00:00:00Z');
  assert.deepEqual(await closedTestCheck(env, at('2026-12-01T03:00:00Z')), [], '11명이면 아직 시작 아님');
  await join('a11', A, '2026-12-01T03:00:00Z');
  const start = await closedTestCheck(env, at('2026-12-01T03:05:00Z'));
  assert.deepEqual(start, [
    {
      kind: 'start',
      pkg: A,
      app: '앱 가',
      body: '비공개 테스트가 시작되었습니다. 12월 1일부터 14일을 세어 12월 15일에 끝납니다.',
      url: `/#/app/${A}/summary`,
    },
  ]);
  assert.deepEqual(await closedTestCheck(env, at('2026-12-01T03:15:00Z')), [], '시작은 한 번만');
  const ended = await closedTestCheck(env, at('2026-12-04T00:00:00Z'));
  assert.deepEqual(ended.map((e) => [e.kind, e.app]), [['closed', '앱 나']], '앱 나는 12월 4일에 14일을 채운다');
  assert.deepEqual(await closedTestCheck(env, at('2026-12-15T02:59:59Z')), [], '앱 가는 14일이 되기 1초 전');
  const done = await closedTestCheck(env, at('2026-12-15T03:00:00Z'));
  assert.deepEqual(done, [
    {
      kind: 'closed',
      pkg: A,
      app: '앱 가',
      body: '비공개 테스트 14일을 채웠습니다. 이제 프로덕션 액세스를 신청할 수 있습니다.',
      url: `/#/app/${A}/summary`,
    },
  ]);
  assert.deepEqual(await closedTestCheck(env, at('2026-12-15T03:10:00Z')), [], '끝도 한 번만');

  await env.DB.prepare("UPDATE testers SET left_date = '2026-12-16' WHERE id = 'a0'").run();
  assert.deepEqual(await closedTestCheck(env, at('2026-12-16T03:00:00Z')), [], '한 명이 나가면 조건이 깨진다');
  await join('a12', A, '2026-12-16T05:00:00Z');
  const again = await closedTestCheck(env, at('2026-12-16T05:00:00Z'));
  assert.deepEqual(again.map((e) => [e.kind, e.body]), [['start', '비공개 테스트가 시작되었습니다. 12월 16일부터 14일을 세어 12월 30일에 끝납니다.']], '다시 모이면 또 시작');
  assert.deepEqual(await closedTestCheck(env, at('2026-12-30T04:59:00Z')), []);
  assert.deepEqual((await closedTestCheck(env, at('2026-12-30T05:00:00Z'))).map((e) => e.kind), ['closed'], '다시 채우면 또 끝');
});

test('정기 작업이 14일 끝을 찾아 관리자 기기로 보낸다', async () => {
  const env = await makeEnv();
  await addApp(env, A, '앱 가');
  for (let i = 0; i < 12; i++) {
    await env.DB.prepare("INSERT INTO testers (id, package_name, name, opted_in_date, updated_by, updated_at) VALUES (?, ?, 'x', '2026-12-01', 'x', 'x')").bind(`t${i}`, A).run();
  }
  assert.deepEqual(await closedTestCheck(env, Date.parse('2026-11-30T00:00:00Z')), [], '처음 켠 때(아직 시작 전) 기준만');
  const owner = { ...(await device(1)), name: 'owner' };
  await addSub(env, OWNER, owner);
  const server = pushServer();
  await withFetch(server.fetcher, () => runDueJob(env, Date.parse('2026-12-15T00:00:00Z')));
  const got = await received(server, [owner]);
  assert.equal(got.owner.title, '앱 가');
  assert.match(got.owner.body, /^비공개 테스트 14일을 채웠습니다/);
});

test('인앱 결제 새 매출: 처음은 기준만, 주문이 늘면 늘어난 금액과 건수', async () => {
  const env = await makeEnv();
  await addApp(env, A, '앱 가');
  const sale = (date, orders, gross) =>
    env.DB.prepare("INSERT INTO revenue_daily (package_name, date, currency, orders, gross) VALUES (?, ?, 'KRW', ?, ?) ON CONFLICT(package_name, date, currency) DO UPDATE SET orders = excluded.orders, gross = excluded.gross")
      .bind(A, date, orders, gross)
      .run();
  await sale('2026-12-10', 2, 2200);
  assert.deepEqual(await salesCheck(env), [], '처음은 기준으로만');
  assert.deepEqual(await salesCheck(env), []);
  await sale('2026-12-18', 1, 3300);
  const ev = await salesCheck(env);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].body, '인앱 결제 새 매출 ₩3,300 (주문 1건)');
  assert.equal(ev[0].url, `/#/app/${A}/revenue`);
  assert.deepEqual(await salesCheck(env), [], '같은 매출은 다시 알리지 않는다');
});

test('광고 새 수입: 1센트 넘게 늘면, 새 달은 0 부터', async () => {
  const env = await makeEnv();
  await addApp(env, A, '앱 가');
  const ad = (date, e) =>
    env.DB.prepare("INSERT INTO admob_daily (package_name, date, currency, earnings) VALUES (?, ?, 'USD', ?) ON CONFLICT(package_name, date) DO UPDATE SET earnings = excluded.earnings")
      .bind(A, date, e)
      .run();
  await ad('2026-12-18', 1.5);
  assert.deepEqual(await admobCheck(env, '2026-12-19'), [], '처음은 기준으로만');
  await ad('2026-12-19', 0.004);
  assert.deepEqual(await admobCheck(env, '2026-12-19'), [], '1센트가 안 되면 알리지 않는다');
  await ad('2026-12-19', 0.12);
  const ev = await admobCheck(env, '2026-12-19');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].body, '광고 수입이 늘었습니다 · 이번 달 합계 US$1.62', '더한 금액은 쓰지 않는다(크롬이 스팸으로 가린다)');
  await ad('2027-01-01', 0.05);
  const jan = await admobCheck(env, '2027-01-01');
  assert.equal(jan[0].body, '광고 수입이 늘었습니다 · 이번 달 합계 US$0.05', '새 달은 0 부터 센다');
});

test('새로 가져오기에서 새 리뷰·비정상 종료를 찾아 한 통으로 보낸다', async () => {
  const env = await makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  await owner.post('/api/apps', { packageName: A, displayName: '앱 가' });
  const dev = { ...(await device(1)), name: 'owner' };
  await addSub(env, OWNER, dev);
  // 지난번에 받은 자료에서 리뷰 하나와 마지막 날 안정성 자료를 뺀다(그 사이 새로 생긴 것처럼)
  const cache = async (kind) => JSON.parse((await env.DB.prepare('SELECT data FROM play_cache WHERE package_name = ? AND kind = ?').bind(A, kind).first()).data);
  const reviews = await cache('reviews');
  const vitals = await cache('vitals');
  const gone = reviews[0];
  const lastDay = vitals.crash[vitals.crash.length - 1];
  assert.ok(lastDay.crashRate > 0, '예시 자료의 마지막 날은 비정상 종료가 있다');
  const put = (kind, data) => env.DB.prepare("UPDATE play_cache SET data = ?, fetched_at = '2026-12-01T00:00:00Z' WHERE package_name = ? AND kind = ?").bind(JSON.stringify(data), A, kind).run();
  await put('reviews', reviews.slice(1));
  await put('vitals', { ...vitals, crash: vitals.crash.slice(0, -1) });
  await put('tracks', await cache('tracks'));

  const server = pushServer();
  const r = await withFetch(server.fetcher, () => owner.post(`/api/apps/${A}/refresh`));
  assert.equal(r.status, 200);
  const got = await received(server, [dev]);
  assert.equal(got.owner.title, '앱 가');
  const [line1, line2] = got.owner.body.split('\n');
  assert.equal(line1, `새 리뷰 1개 · 별점 ${gone.stars}점`);
  assert.match(line2, /비정상 종료가 있었습니다/);
  assert.equal(got.owner.url, `/#/app/${A}/summary`);
});

// ───────── 기기 등록 API ─────────

test('기기 등록: 켜기·종류 바꾸기·시험 알림·끄기, 잘못된 주소는 거절', async () => {
  const env = await makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const cfg = await owner.get('/api/push/config');
  assert.equal(cfg.status, 200);
  assert.equal(cfg.data.ready, true);
  assert.match(cfg.data.publicKey, /^B[A-Za-z0-9_-]{86}$/);
  assert.deepEqual(cfg.data.kinds, ['start', 'closed', 'review', 'crash', 'revenue']);

  const dev = await device(1);
  const sub = { endpoint: dev.endpoint, keys: dev.keys };
  assert.equal((await owner.post('/api/push/subscribe', { subscription: { ...sub, endpoint: 'https://evil.test/x' } })).status, 400);
  assert.equal((await owner.post('/api/push/subscribe', { subscription: { ...sub, keys: { p256dh: 'abc', auth: dev.keys.auth } } })).status, 400);
  assert.deepEqual((await owner.post('/api/push/device', { endpoint: dev.endpoint })).data, { subscribed: false, kinds: [] });

  const on = await owner.post('/api/push/subscribe', { subscription: sub });
  assert.deepEqual(on.data, { subscribed: true, kinds: ['start', 'closed', 'review', 'crash', 'revenue'] });
  const k = await owner.post('/api/push/kinds', { endpoint: dev.endpoint, kinds: ['revenue', 'review', '없는 종류'] });
  assert.deepEqual(k.data.kinds, ['review', 'revenue'], '아는 종류만, 정해진 순서로');
  assert.deepEqual((await owner.post('/api/push/device', { endpoint: dev.endpoint })).data, { subscribed: true, kinds: ['review', 'revenue'] });
  assert.deepEqual((await owner.post('/api/push/subscribe', { subscription: sub })).data.kinds, ['review', 'revenue'], '다시 켜도 고른 종류는 그대로');

  const server = pushServer();
  const t = await withFetch(server.fetcher, () => owner.post('/api/push/test', { endpoint: dev.endpoint }));
  assert.deepEqual(t.data, { ok: true });
  const got = await received(server, [{ ...dev, name: 'me' }]);
  assert.deepEqual(got.me, { title: '테스트 현황판', body: '시험 알림입니다. 이 기기로 알림이 잘 옵니다.', url: '/#/alerts' });

  // 다른 사람 기기는 건드리지 못한다
  const { data: inv } = await owner.post('/api/invites', {});
  const member = client(env);
  await member.join('dev1@example.com', inv.code);
  assert.equal((await member.post('/api/push/test', { endpoint: dev.endpoint })).status, 404);
  await member.post('/api/push/unsubscribe', { endpoint: dev.endpoint });
  assert.equal((await owner.post('/api/push/device', { endpoint: dev.endpoint })).data.subscribed, true);

  assert.deepEqual((await owner.post('/api/push/unsubscribe', { endpoint: dev.endpoint })).data, { subscribed: false, kinds: [] });
  assert.equal((await owner.post('/api/push/test', { endpoint: dev.endpoint })).status, 404);
});

test('기기 등록: 비밀 키가 없으면 준비 안 됨, 로그인 없이는 못 쓴다, 팀에서 내보내면 기기도 지운다', async () => {
  const bare = await makeEnv({ VAPID_JWK: undefined });
  const o = client(bare);
  assert.equal((await o.get('/api/push/config')).status, 401);
  await o.login(OWNER);
  assert.deepEqual((await o.get('/api/push/config')).data, { ready: false, publicKey: '', kinds: ['start', 'closed', 'review', 'crash', 'revenue'] });
  const d0 = await device(0);
  assert.equal((await o.post('/api/push/subscribe', { subscription: { endpoint: d0.endpoint, keys: d0.keys } })).status, 503);

  const env = await makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const { data: inv } = await owner.post('/api/invites', {});
  const member = client(env);
  await member.join('dev1@example.com', inv.code);
  const dev = await device(1);
  await member.post('/api/push/subscribe', { subscription: { endpoint: dev.endpoint, keys: dev.keys } });
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subs').first()).n, 1);
  await owner.del('/api/members/dev1%40example.com');
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subs').first()).n, 0);
});

test('한 사람 기기는 10개까지: 넘으면 오래된 것부터 지운다', async () => {
  const env = await makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const devs = [];
  for (let i = 0; i < 11; i++) {
    const d = await device(i);
    devs.push(d);
    await owner.post('/api/push/subscribe', { subscription: { endpoint: d.endpoint, keys: d.keys } });
    await new Promise((r) => setTimeout(r, 2));
  }
  const left = (await env.DB.prepare('SELECT endpoint FROM push_subs').all()).results.map((r) => r.endpoint);
  assert.equal(left.length, 10);
  assert.equal(left.includes(devs[0].endpoint), false);
});
