// 테트라이더스 관리자앱 기기 묶기 시험: 등록·서명·비밀번호·5분 잠금·폰 상태·기기 승인·웹 닫기·설치 파일.
// 키 증명서는 진짜 폰과 같은 모양으로 만들고(attest-helper), 서버는 진짜 확인 코드를 그대로 돈다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import worker from '../src/worker.js';
import { signedText } from '../src/appdevice.js';
import { makeD1 } from './d1-shim.mjs';
import { makeChain, signWith, ecKey } from './attest-helper.mjs';

const ORIGIN = 'http://localhost:8787';
const OWNER = 'owner@example.com';
const PKG = 'com.Tetriders.playtesttracker';
const SIGNER = 'c1806a96bf0b360be72edf06c5f2e2e2f0742f048f7b8e3efedf11d023368946';
const SAFE = 'adb=0;a11y=0;ext=0;v=1.0.0';
const PIN = '482913';

function makeEnv() {
  return {
    DB: makeD1(),
    OWNER_EMAIL: OWNER,
    MAX_MEMBERS: '3',
    DEV_LOGIN: '1',
    PLAY_SOURCE: 'demo',
    ATTEST_FETCH: async () => new Response(JSON.stringify({ entries: {} })),
    ASSETS: {
      fetch: async (req) => {
        const p = new URL(req.url).pathname;
        if (p === '/dl/version.json') return Response.json({ versionCode: 3, versionName: '1.0.2', file: 'app-3.apk', sha256: 'ab', size: 10 });
        if (p === '/dl/app-3.apk') return new Response('APK');
        return new Response('화면');
      },
    },
  };
}

/** 쿠키를 들고 다니는 웹 브라우저 */
function web(env) {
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
    const text = await res.text();
    let data = {};
    try {
      data = JSON.parse(text);
    } catch {
      data = { text };
    }
    return { status: res.status, data, headers: res.headers };
  }
  return {
    get: (p) => call('GET', p),
    post: (p, b = {}) => call('POST', p, b),
    del: (p) => call('DELETE', p),
    login: (email) => call('POST', '/api/session', { devEmail: email }),
    join: (email, code) => call('POST', '/api/join', { devEmail: email, code }),
  };
}

/** 앱(쿠키·Origin 없음)이 보내는 요청. 폰이 있으면 기기 열쇠로 서명한다. */
async function app(env, method, path, body, phone, o = {}) {
  const text = body ? JSON.stringify(body) : '';
  const headers = body ? { 'Content-Type': 'application/json' } : {};
  if (phone) {
    const time = String(o.time ?? Date.now());
    const flags = o.flags ?? SAFE;
    const sigText = signedText(method, path, time, createHash('sha256').update(o.signedBody ?? text).digest('hex'), flags);
    Object.assign(headers, {
      'X-PTT-Device': o.deviceId || phone.deviceId,
      'X-PTT-Time': time,
      'X-PTT-Env': flags,
      'X-PTT-Sig': signWith((o.key || phone.key).privateKey, sigText),
    });
  }
  const res = await worker.fetch(new Request(ORIGIN + path, { method, headers, body: text || undefined }), env);
  const raw = await res.text();
  let data = {};
  try {
    data = JSON.parse(raw);
  } catch {
    data = { text: raw };
  }
  return { status: res.status, data, headers: res.headers };
}

const newPhone = (androidId = 'a1b2c3d4e5f60718') => ({ key: ecKey(), androidId, deviceId: '' });

async function register(env, email, phone, o = {}) {
  const ch = (await app(env, 'POST', '/api/app/challenge')).data.challenge;
  const c = makeChain({ challenge: Buffer.from(o.challenge || ch, 'hex'), pkg: PKG, signer: SIGNER, device: phone.key, ...(o.chain || {}) });
  env.ATTEST_ROOTS = o.roots || [c.rootSpki];
  if (o.revoked) env.ATTEST_FETCH = async () => new Response(JSON.stringify({ entries: { [c.serials.mid]: { status: 'REVOKED' } } }));
  const r = await app(env, 'POST', '/api/app/register', { devEmail: email, challenge: ch, chain: c.chain, androidId: phone.androidId, model: 'SM-S928N', os: '15', appVersion: '1.0.0' });
  if (r.data.deviceId) phone.deviceId = r.data.deviceId;
  return r;
}

/** 관리자와 팀원(여럿)을 만든다. 팀원은 웹으로 먼저 들어와 있다. */
async function team(env, ...emails) {
  const owner = web(env);
  await owner.login(OWNER);
  const members = [];
  for (const e of emails) {
    const code = (await owner.post('/api/invites', {})).data.code;
    const m = web(env);
    assert.equal((await m.join(e, code)).status, 200);
    members.push(m);
  }
  return { owner, members };
}

async function ready(env, email, phone) {
  assert.equal((await register(env, email, phone)).data.status, 'approved');
  assert.equal((await app(env, 'POST', '/api/app/pin', { pin: PIN }, phone)).status, 200);
}

test('첫 폰은 바로 승인, 6자리 비밀번호를 정해야 자료가 열린다', async () => {
  const env = makeEnv();
  await team(env, 'a@example.com');
  const phone = newPhone();
  const r = await register(env, 'a@example.com', phone);
  assert.equal(r.status, 200);
  assert.deepEqual([r.data.status, r.data.pinSet], ['approved', false]);

  const before = await app(env, 'GET', '/api/apps', null, phone);
  assert.deepEqual([before.status, before.data.code], [423, 'PIN_NEEDED']);
  for (const weak of ['123456', '111111', '987654']) assert.equal((await app(env, 'POST', '/api/app/pin', { pin: weak }, phone)).data.code, 'PIN_WEAK');
  assert.equal((await app(env, 'POST', '/api/app/pin', { pin: '48291' }, phone)).status, 400);
  assert.equal((await app(env, 'POST', '/api/app/pin', { pin: PIN }, phone)).status, 200);
  assert.equal((await app(env, 'POST', '/api/app/pin', { pin: '590371' }, phone)).data.code, 'PIN_EXISTS');

  assert.equal((await app(env, 'GET', '/api/apps', null, phone)).status, 200);
  const me = await app(env, 'GET', '/api/me', null, phone);
  assert.deepEqual([me.data.me.role, me.data.me.app], ['member', true]);
  const row = await env.DB.prepare('SELECT hash, salt FROM app_pins').first();
  assert.ok(!row.hash.includes(PIN) && row.hash.length === 64, '비밀번호는 해시로만 남는다');
});

test('팀원이 모두 앱으로 한 번씩 들어오면 팀원 웹은 닫히고 관리자 웹은 그대로다', async () => {
  const env = makeEnv();
  const { owner, members } = await team(env, 'a@example.com', 'b@example.com');
  const [pa, pb] = [newPhone('1111aaaa2222bbbb'), newPhone('3333cccc4444dddd')];
  await ready(env, 'a@example.com', pa);
  await app(env, 'GET', '/api/apps', null, pa);
  assert.equal((await members[1].get('/api/apps')).status, 200, '한 명만 앱으로 왔으면 아직 웹이 열려 있다');
  await ready(env, 'b@example.com', pb);
  await app(env, 'GET', '/api/apps', null, pb);
  for (const m of members) assert.equal((await m.get('/api/apps')).status, 401, '팀원 웹 로그인은 지워진다');
  for (const m of members) assert.equal((await m.login('a@example.com')).data.code, 'APP_ONLY');
  assert.equal((await web(env).login('a@example.com')).data.code, 'APP_ONLY', '웹으로 새로 로그인해도 막힌다');
  assert.equal((await owner.get('/api/apps')).status, 200);
  const list = (await owner.get('/api/devices')).data;
  assert.equal(list.webClosed, true);
  assert.equal(list.devices.length, 2);
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM sessions WHERE email != ?').bind(OWNER).first().then((r) => r.n), 0);
});

test('USB 디버깅·접근성 앱·외부 화면이 켜져 있거나 상태를 안 보내면 자료를 주지 않는다', async () => {
  const env = makeEnv();
  await team(env, 'a@example.com');
  const p = newPhone();
  await ready(env, 'a@example.com', p);
  const adb = await app(env, 'GET', '/api/apps', null, p, { flags: 'adb=1;a11y=0;ext=0' });
  assert.deepEqual([adb.status, adb.data.code, adb.data.reasons], [403, 'ENV', ['adb']]);
  assert.match(adb.data.error, /USB 디버깅/);
  const none = await app(env, 'GET', '/api/apps', null, p, { flags: '' });
  assert.deepEqual(none.data.reasons, ['adb', 'a11y', 'ext']);
  const st = await app(env, 'GET', '/api/app/state', null, p, { flags: 'adb=0;a11y=1;ext=0' });
  assert.deepEqual([st.status, st.data.envProblems], [200, ['a11y']], '상태 확인은 되고 무엇이 문제인지 알려 준다');
  assert.equal((await app(env, 'GET', '/api/apps', null, p)).status, 200);
});

test('서명이 없거나 틀리거나 시계가 어긋나면 막는다', async () => {
  const env = makeEnv();
  await team(env, 'a@example.com');
  const p = newPhone();
  await ready(env, 'a@example.com', p);
  assert.equal((await app(env, 'GET', '/api/apps', null, p, { time: Date.now() - 3 * 60000 })).data.code, 'DEVICE_TIME');
  assert.equal((await app(env, 'GET', '/api/apps', null, p, { key: ecKey() })).data.code, 'DEVICE_SIG', '다른 열쇠');
  assert.equal((await app(env, 'POST', '/api/app/ping', { a: 1 }, p, { signedBody: '{"a":2}' })).data.code, 'DEVICE_SIG', '본문을 바꿔치기');
  assert.equal((await app(env, 'GET', '/api/apps', null, p, { deviceId: 'f'.repeat(32) })).data.code, 'DEVICE_GONE');
  assert.equal((await app(env, 'GET', '/api/apps', null, null)).status, 401, '서명도 쿠키도 없음');
});

test('5분 넘게 쉬면 잠기고, 비밀번호를 5번 틀리면 관리자가 풀어야 한다', async () => {
  const env = makeEnv();
  const { owner } = await team(env, 'a@example.com');
  const p = newPhone();
  await ready(env, 'a@example.com', p);
  await env.DB.prepare('UPDATE app_devices SET seen_at = ?').bind(new Date(Date.now() - 6 * 60000).toISOString()).run();
  assert.equal((await app(env, 'GET', '/api/apps', null, p)).data.code, 'LOCKED');
  assert.equal((await app(env, 'GET', '/api/app/state', null, p)).data.unlocked, false);
  for (let left = 4; left >= 1; left--) {
    const r = await app(env, 'POST', '/api/app/unlock', { pin: '000001' }, p);
    assert.deepEqual([r.status, r.data.left], [401, left]);
  }
  assert.equal((await app(env, 'POST', '/api/app/unlock', { pin: '000001' }, p)).data.code, 'PIN_LOCKED');
  assert.equal((await app(env, 'POST', '/api/app/unlock', { pin: PIN }, p)).data.code, 'PIN_LOCKED', '맞는 비밀번호도 안 된다');
  assert.equal((await owner.get('/api/devices')).data.pins['a@example.com'].locked, true);
  await owner.post('/api/pins/reset', { email: 'a@example.com' });
  assert.equal((await app(env, 'GET', '/api/apps', null, p)).data.code, 'PIN_NEEDED');
  assert.equal((await app(env, 'POST', '/api/app/pin', { pin: '590371' }, p)).status, 200);
  assert.equal((await app(env, 'GET', '/api/apps', null, p)).status, 200);
  await app(env, 'POST', '/api/app/lock', {}, p);
  assert.equal((await app(env, 'GET', '/api/apps', null, p)).data.code, 'LOCKED', '앱을 떠나면 바로 잠근다');
  assert.equal((await app(env, 'POST', '/api/app/unlock', { pin: '590371' }, p)).status, 200);
  assert.equal((await app(env, 'GET', '/api/apps', null, p)).status, 200);
});

test('두 번째 폰은 관리자 승인을 기다리고, 승인하면 앞 폰은 끊긴다(한 사람에 1대)', async () => {
  const env = makeEnv();
  const { owner } = await team(env, 'a@example.com');
  const first = newPhone('1111aaaa2222bbbb');
  await ready(env, 'a@example.com', first);
  const second = newPhone('5555eeee6666ffff');
  assert.equal((await register(env, 'a@example.com', second)).data.status, 'pending');
  assert.equal((await app(env, 'GET', '/api/apps', null, second)).data.code, 'DEVICE_PENDING');
  assert.equal((await app(env, 'POST', '/api/app/unlock', { pin: PIN }, second)).data.code, 'DEVICE_PENDING');
  assert.equal((await app(env, 'GET', '/api/devices', null, first)).status, 403, '팀원은 기기 목록을 못 본다');
  assert.equal((await owner.post(`/api/devices/${second.deviceId}/approve`)).status, 200);
  assert.equal((await app(env, 'GET', '/api/apps', null, first)).data.code, 'DEVICE_REVOKED');
  assert.equal((await app(env, 'GET', '/api/apps', null, second)).data.code, 'LOCKED');
  assert.equal((await app(env, 'POST', '/api/app/unlock', { pin: PIN }, second)).status, 200, '비밀번호는 사람마다 하나라 그대로 쓴다');
  assert.equal((await app(env, 'GET', '/api/apps', null, second)).status, 200);
  await owner.post(`/api/devices/${second.deviceId}/revoke`);
  assert.equal((await app(env, 'GET', '/api/apps', null, second)).data.code, 'DEVICE_REVOKED');
});

test('같은 폰에 다시 설치하면 승인 없이 바로 이어지고 옛 기록은 지워진다', async () => {
  const env = makeEnv();
  await team(env, 'a@example.com');
  const old = newPhone('1111aaaa2222bbbb');
  await ready(env, 'a@example.com', old);
  const again = newPhone('1111aaaa2222bbbb');
  const r = await register(env, 'a@example.com', again);
  assert.deepEqual([r.data.status, r.data.pinSet], ['approved', true]);
  assert.equal((await app(env, 'GET', '/api/apps', null, old)).data.code, 'DEVICE_GONE');
  assert.equal((await app(env, 'POST', '/api/app/unlock', { pin: PIN }, again)).status, 200);
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM app_devices').first().then((x) => x.n), 1);
});

test('키 증명이 틀리면 등록하지 않는다(모르는 루트·다시 쓴 일회용 값·폐기·팀 밖·변조 폰)', async () => {
  const env = makeEnv();
  await team(env, 'a@example.com');
  const other = makeChain({ challenge: Buffer.alloc(32), pkg: PKG, signer: SIGNER });
  const bad = await register(env, 'a@example.com', newPhone(), { roots: [other.rootSpki] });
  assert.deepEqual([bad.status, bad.data.code], [403, 'ATTEST']);

  const ch = (await app(env, 'POST', '/api/app/challenge')).data.challenge;
  const c = makeChain({ challenge: Buffer.from(ch, 'hex'), pkg: PKG, signer: SIGNER });
  env.ATTEST_ROOTS = [c.rootSpki];
  const body = { devEmail: 'a@example.com', challenge: ch, chain: c.chain, androidId: '1234abcd5678ef90' };
  assert.equal((await app(env, 'POST', '/api/app/register', body)).status, 200);
  assert.equal((await app(env, 'POST', '/api/app/register', body)).data.code, 'CHALLENGE', '일회용 값은 한 번만');

  assert.match((await register(env, 'a@example.com', newPhone('9999'.repeat(4)), { revoked: true })).data.error, /폐기/);
  env.ATTEST_FETCH = async () => new Response(JSON.stringify({ entries: {} }));
  assert.equal((await register(env, 'stranger@example.com', newPhone())).data.code, 'NEED_INVITE');
  assert.match((await register(env, 'a@example.com', newPhone('8888'.repeat(4)), { chain: { locked: false } })).data.error, /잠금이 풀렸거나/);
  assert.match((await register(env, 'a@example.com', newPhone('7777'.repeat(4)), { chain: { securityLevel: 0 } })).data.error, /보안 칩/);
});

test('설치 파일(/dl/)은 승인된 폰이나 관리자만 받는다', async () => {
  const env = makeEnv();
  const { owner, members } = await team(env, 'a@example.com');
  assert.equal((await app(env, 'GET', '/dl/app-3.apk')).status, 403, '아무나');
  assert.equal((await members[0].get('/dl/app-3.apk')).status, 403, '팀원 웹');
  const o = await owner.get('/dl/app-3.apk');
  assert.deepEqual([o.status, o.data.text, o.headers.get('Cache-Control')], [200, 'APK', 'no-store']);
  const p = newPhone('1111aaaa2222bbbb');
  await ready(env, 'a@example.com', p);
  const st = await app(env, 'GET', '/api/app/state', null, p);
  assert.deepEqual(st.data.latest, { versionCode: 3, versionName: '1.0.2', file: 'app-3.apk', sha256: 'ab', size: 10 });
  assert.equal((await app(env, 'GET', '/dl/app-3.apk', null, p)).data.text, 'APK');
  const q = newPhone('5555eeee6666ffff');
  await register(env, 'a@example.com', q);
  assert.equal((await app(env, 'GET', '/dl/app-3.apk', null, q)).status, 403, '승인 대기 폰');
});

test('팀에서 빼면 그 사람의 폰·비밀번호도 지워진다', async () => {
  const env = makeEnv();
  const { owner } = await team(env, 'a@example.com');
  const p = newPhone();
  await ready(env, 'a@example.com', p);
  assert.equal((await owner.del('/api/members/a%40example.com')).status, 200);
  assert.equal((await app(env, 'GET', '/api/apps', null, p)).data.code, 'DEVICE_GONE');
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM app_pins').first().then((x) => x.n), 0);
});

test('앱 폰 알림: 승인된 폰의 파이어베이스 주소로 권한 있는 것만 보내고, 없어진 주소는 지운다', async () => {
  const { generateKeyPairSync } = await import('node:crypto');
  const { deliver } = await import('../src/notify.js');
  const { _resetFcmCache } = await import('../src/fcm.js');
  _resetFcmCache();
  const env = makeEnv();
  const pem = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' });
  env.FCM_SERVICE_ACCOUNT_JSON = JSON.stringify({ project_id: 'ptt-test', client_email: 'fcm@ptt-test.iam.gserviceaccount.com', private_key: pem, private_key_id: 'k1' });
  await team(env, 'a@example.com', 'b@example.com');
  const [pa, pb] = [newPhone('1111aaaa2222bbbb'), newPhone('3333cccc4444dddd')];
  await ready(env, 'a@example.com', pa);
  await ready(env, 'b@example.com', pb);
  assert.equal((await app(env, 'POST', '/api/app/push', { token: 'tok-a' }, pa)).status, 200);
  assert.equal((await app(env, 'POST', '/api/app/push', { token: 'tok-b' }, pb)).status, 200);
  await env.DB.prepare('INSERT INTO member_apps (email, package_name, granted_at) VALUES (?, ?, ?)').bind('a@example.com', 'com.x.game', 'x').run();
  const kinds = await app(env, 'POST', '/api/app/push/kinds', { kinds: ['review', 'revenue', '없는종류'] }, pa);
  assert.deepEqual(kinds.data.kinds, ['review', 'revenue']);

  const sent = [];
  const fetcher = async (u, init) => {
    if (String(u).includes('oauth2')) return Response.json({ access_token: 'acc', expires_in: 3600 });
    const m = JSON.parse(init.body).message;
    sent.push({ url: String(u), token: m.token, data: m.data, auth: init.headers.Authorization });
    return m.token === 'tok-a' ? new Response('{}') : Response.json({ error: { status: 'NOT_FOUND', details: [{ errorCode: 'UNREGISTERED' }] } }, { status: 404 });
  };
  const events = [
    { kind: 'review', pkg: 'com.x.game', title: '게임', body: '새 리뷰 1개 · 별점 5점', url: '/#/app/com.x.game' },
    { kind: 'revenue', pkg: 'com.x.game', title: '게임', body: '수입', url: '/' },
    { kind: 'crash', pkg: 'com.x.game', title: '게임', body: '비정상 종료', url: '/' },
  ];
  const out = await deliver(env, events, { fetcher });
  assert.equal(sent.length, 1, 'b 는 이 앱 권한이 없어 안 받는다');
  assert.equal(sent[0].url, 'https://fcm.googleapis.com/v1/projects/ptt-test/messages:send');
  assert.equal(sent[0].auth, 'Bearer acc');
  assert.match(sent[0].data.body, /새 리뷰/);
  assert.doesNotMatch(JSON.stringify(sent[0].data), /수입|비정상/, '수입 권한 없음·꺼 둔 종류는 빠진다');
  assert.equal(out.sent, 1);

  await env.DB.prepare('INSERT INTO member_apps (email, package_name, granted_at) VALUES (?, ?, ?)').bind('b@example.com', 'com.x.game', 'x').run();
  sent.length = 0;
  const out2 = await deliver(env, events.slice(0, 1), { fetcher });
  assert.deepEqual([out2.sent, out2.removed], [1, 1]);
  const b = await env.DB.prepare('SELECT fcm_token FROM app_devices WHERE email = ?').bind('b@example.com').first();
  assert.equal(b.fcm_token, '', '없어진 주소는 지운다');
});
