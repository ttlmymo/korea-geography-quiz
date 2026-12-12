// 서버 시험: 초대 코드로만 들어올 수 있는지, 주인만 할 수 있는 일은 막히는지, 인원 제한이 지켜지는지.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { normalizeCode, newInviteCode } from '../src/worker.js';
import { makeD1 } from './d1-shim.mjs';

const ORIGIN = 'http://localhost:8787';
const OWNER = 'owner@example.com';

function makeEnv(extra = {}) {
  return {
    DB: makeD1(),
    OWNER_EMAIL: OWNER,
    MAX_MEMBERS: '3',
    DEV_LOGIN: '1',
    PLAY_SOURCE: 'demo',
    ASSETS: { fetch: async () => new Response('화면') },
    ...extra,
  };
}

/** 쿠키를 들고 다니는 작은 브라우저 */
function client(env) {
  let cookie = '';
  async function call(method, path, body, headers = {}) {
    const res = await worker.fetch(
      new Request(ORIGIN + path, {
        method,
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), Origin: ORIGIN, ...headers },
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
    post: (p, b = {}, h) => call('POST', p, b, h),
    put: (p, b) => call('PUT', p, b),
    patch: (p, b) => call('PATCH', p, b),
    del: (p) => call('DELETE', p),
    login: (email) => call('POST', '/api/session', { devEmail: email }),
    join: (email, code) => call('POST', '/api/join', { devEmail: email, code }),
  };
}

test('초대 코드 모양: 8자, 헷갈리는 글자 없음, 입력은 대시·소문자 상관없음', () => {
  for (let i = 0; i < 200; i++) assert.match(newInviteCode(), /^[A-HJ-NP-Z2-9]{8}$/);
  assert.equal(normalizeCode(' abcd-efgh '), 'ABCDEFGH');
});

test('로그인하지 않으면 아무것도 볼 수 없다', async () => {
  const env = makeEnv();
  const c = client(env);
  assert.equal((await c.get('/api/apps')).status, 401);
  assert.equal((await c.get('/api/me')).status, 401);
  // 설정 확인만 된다
  const cfg = await c.get('/api/config');
  assert.equal(cfg.status, 200);
  assert.equal(cfg.data.devLogin, true);
});

test('팀에 없는 계정은 초대 코드를 넣으라는 답을 받는다', async () => {
  const env = makeEnv();
  const r = await client(env).login('stranger@example.com');
  assert.equal(r.status, 403);
  assert.equal(r.data.code, 'NEED_INVITE');
  assert.equal(r.data.email, 'stranger@example.com');
});

test('주인이 만든 코드로 들어오고, 코드는 한 번만 쓸 수 있다', async () => {
  const env = makeEnv();
  const owner = client(env);
  assert.equal((await owner.login(OWNER)).data.me.role, 'owner');
  const inv = await owner.post('/api/invites', { note: '민수 님' });
  assert.equal(inv.status, 200);
  assert.match(inv.data.code, /^[A-Z0-9]{4}-[A-Z0-9]{4}$/);

  const dev = client(env);
  assert.equal((await dev.join('dev1@example.com', 'WRNG-CODE')).status, 400);
  const ok = await dev.join('dev1@example.com', inv.data.code.toLowerCase());
  assert.equal(ok.status, 200);
  assert.equal(ok.data.me.role, 'member');
  assert.equal((await dev.get('/api/apps')).status, 200);

  // 같은 코드를 다른 사람이 쓰면 안 된다
  assert.equal((await client(env).join('dev2@example.com', inv.data.code)).status, 400);

  // 다음에는 코드 없이 로그인된다
  assert.equal((await client(env).login('dev1@example.com')).status, 200);
});

test('팀원은 팀 관리·앱 등록을 못 한다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const { data } = await owner.post('/api/invites', {});
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);
  assert.equal((await dev.get('/api/team')).status, 403);
  assert.equal((await dev.post('/api/invites', {})).status, 403);
  assert.equal((await dev.post('/api/apps', { packageName: 'com.example.demoapp' })).status, 403);
  assert.equal((await dev.del('/api/members/dev1%40example.com')).status, 403);
});

test('주인 말고 3명까지: 네 번째 코드는 만들 수 없다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const codes = [];
  for (let i = 0; i < 3; i++) {
    const r = await owner.post('/api/invites', {});
    assert.equal(r.status, 200);
    codes.push(r.data.code);
  }
  assert.equal((await owner.post('/api/invites', {})).status, 409);
  // 쓰지 않은 코드를 취소하면 자리가 생긴다
  await owner.del(`/api/invites/${codes[0]}`);
  assert.equal((await owner.post('/api/invites', {})).status, 200);
  const team = await owner.get('/api/team');
  assert.equal(team.data.seatsLeft, 0);
});

test('받는 사람 이메일을 정한 코드는 그 계정만 쓸 수 있다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const { data } = await owner.post('/api/invites', { forEmail: 'Minsu@Example.com' });
  assert.equal((await client(env).join('other@example.com', data.code)).status, 400);
  assert.equal((await client(env).join('minsu@example.com', data.code)).status, 200);
});

test('기한이 지난 코드는 쓸 수 없다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const { data } = await owner.post('/api/invites', {});
  env.DB._db.prepare('UPDATE invites SET expires_at = ?').run('2000-01-01T00:00:00.000Z');
  assert.equal((await client(env).join('dev1@example.com', data.code)).status, 400);
});

test('코드를 열 번 틀리면 한 시간 동안 막힌다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const { data } = await owner.post('/api/invites', {});
  const dev = client(env);
  for (let i = 0; i < 10; i++) assert.equal((await dev.join('bad@example.com', 'AAAA-AAAA')).status, 400);
  assert.equal((await dev.join('bad@example.com', data.code)).status, 429);
});

test('내보낸 팀원은 바로 로그아웃되고 다시 들어올 수 없다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const { data } = await owner.post('/api/invites', {});
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);
  assert.equal((await owner.del('/api/members/dev1%40example.com')).status, 200);
  assert.equal((await dev.get('/api/apps')).status, 401);
  assert.equal((await client(env).login('dev1@example.com')).status, 403);
});

test('다른 사이트에서 보낸 요청은 막는다', async () => {
  const env = makeEnv();
  const c = client(env);
  const r = await c.post('/api/session', { devEmail: OWNER }, { Origin: 'https://evil.example' });
  assert.equal(r.status, 403);
});

test('배포 주소에서는 시험용 로그인이 꺼진다', async () => {
  const env = makeEnv({ GOOGLE_CLIENT_ID: 'x.apps.googleusercontent.com' });
  const res = await worker.fetch(
    new Request('https://tracker.example.com/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://tracker.example.com' },
      body: JSON.stringify({ devEmail: OWNER }),
    }),
    env,
  );
  assert.equal(res.status, 401);
  const cfg = await worker.fetch(new Request('https://tracker.example.com/api/config'), env);
  assert.equal((await cfg.json()).devLogin, false);
});

test('로그인 쿠키는 HttpOnly 이고 https 에서는 Secure', async () => {
  const env = makeEnv();
  const res = await worker.fetch(
    new Request(`${ORIGIN}/api/session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ devEmail: OWNER }) }),
    env,
  );
  const set = res.headers.get('Set-Cookie');
  assert.match(set, /HttpOnly/);
  assert.match(set, /SameSite=Lax/);
  assert.doesNotMatch(set, /Secure/); // localhost(http)
});

test('앱 등록·테스터 기록·메모를 팀이 함께 쓴다(예시 데이터)', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const playApps = await owner.get('/api/play-apps');
  assert.equal(playApps.data.apps.length, 2);
  const added = await owner.post('/api/apps', { packageName: 'com.example.demoapp', displayName: '예시 앱' });
  assert.equal(added.status, 200);
  assert.ok(added.data.play.tracks.data.length > 0);
  assert.equal(added.data.testers.length, 13);
  assert.equal((await owner.post('/api/apps', { packageName: 'com.example.demoapp' })).status, 409);
  assert.equal((await owner.post('/api/apps', { packageName: '잘못된 이름' })).status, 400);

  const { data } = await owner.post('/api/invites', {});
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);
  const p = '/api/apps/com.example.demoapp';
  const afterAdd = await dev.post(`${p}/testers`, { name: '새 테스터', optedInDate: '2026-12-01' });
  assert.equal(afterAdd.data.testers.length, 14);
  const t = afterAdd.data.testers.find((x) => x.name === '새 테스터');
  assert.equal(t.updatedBy, 'dev1@example.com');
  const left = await dev.patch(`${p}/testers/${t.id}`, { leftDate: '2026-12-10' });
  assert.equal(left.data.testers.find((x) => x.id === t.id).leftDate, '2026-12-10');
  assert.equal((await dev.post(`${p}/testers`, { name: '날짜 틀림', optedInDate: '12/01' })).status, 400);

  const note = await dev.post(`${p}/notes`, { date: '2026-12-11', text: '버튼이 작다고 함' });
  assert.ok(note.data.notes.some((n) => n.text === '버튼이 작다고 함' && n.author === 'dev1@example.com'));

  const rule = await dev.put(`${p}/rule`, { required: 20, days: 14 });
  assert.equal(rule.data.app.rule.required, 20);

  // 방금 가져왔으면 바로 다시 가져오지 않는다
  assert.equal((await dev.post(`${p}/refresh`)).data.throttled, true);

  const list = await dev.get('/api/apps');
  assert.equal(list.data.apps[0].summary.tracks.length, 2);
  assert.ok(list.data.apps[0].summary.crashRate > 0);
});
