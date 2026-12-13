// 서버 시험: 초대 코드로만 들어올 수 있는지, 주인만 할 수 있는 일은 막히는지, 인원 제한이 지켜지는지.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { normalizeCode, newInviteCode, refreshAll } from '../src/worker.js';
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

  const { data } = await owner.post('/api/invites', { apps: ['com.example.demoapp'] });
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

test('콘텐츠 등급: 없으면 빈 글, 넣으면 목록·상세에 같이 나온다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  const added = await owner.post('/api/apps', { packageName: 'com.example.demoapp', displayName: '예시 앱' });
  assert.equal(added.data.app.contentRating, '');
  assert.equal((await owner.get('/api/apps')).data.apps[0].contentRating, '');

  // 등급은 화면에서 고치지 않고 주인이 부탁하면 데이터베이스에 직접 넣는다
  await env.DB.prepare('UPDATE apps SET content_rating = ? WHERE package_name = ?').bind('15세 이용가', 'com.example.demoapp').run();
  assert.equal((await owner.get('/api/apps')).data.apps[0].contentRating, '15세 이용가');
  assert.equal((await owner.get('/api/apps/com.example.demoapp')).data.app.contentRating, '15세 이용가');
});

// ───────── 팀원별 앱 권한 ─────────
const A = 'com.example.demoapp';
const B = 'com.example.memo';

async function twoApps(env) {
  const owner = client(env);
  await owner.login(OWNER);
  await owner.post('/api/apps', { packageName: A, displayName: '앱 가' });
  await owner.post('/api/apps', { packageName: B, displayName: '앱 나' });
  return owner;
}
const pkgsOf = (r) => r.data.apps.map((a) => a.packageName).sort();

test('앱 아이콘: 카드에 아이콘 주소가 오고, 한 번 가져오면 다시 가져오지 않는다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const list = await owner.get('/api/apps');
  const icon = Object.fromEntries(list.data.apps.map((a) => [a.packageName, a.iconUrl]));
  assert.equal(icon[A], '/icons/icon-192.png');
  assert.equal(icon[B], '', '아이콘이 없으면 빈 값(화면이 첫 글자로 대신)');
  const at = async () => (await env.DB.prepare("SELECT fetched_at FROM play_cache WHERE package_name = ? AND kind = 'icon'").bind(A).first()).fetched_at;
  const first = await at();
  await new Promise((r) => setTimeout(r, 5));
  await owner.get('/api/apps');
  assert.equal(await at(), first, '7일 안에는 다시 가져오지 않는다');
});

test('앱 아이콘: 아이콘이 없던 앱은 하루 뒤 다시 묻는다(나중에 올린 아이콘이 일주일씩 안 보이지 않게)', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  await owner.get('/api/apps');
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString();
  await env.DB.prepare("UPDATE play_cache SET fetched_at = ? WHERE kind = 'icon'").bind(twoDaysAgo).run();
  await refreshAll(env); // 6시간마다 도는 정기 작업
  const at = async (pkg) => (await env.DB.prepare("SELECT fetched_at FROM play_cache WHERE package_name = ? AND kind = 'icon'").bind(pkg).first()).fetched_at;
  assert.notEqual(await at(B), twoDaysAgo, '아이콘이 없던 앱은 하루가 지나면 다시 가져온다');
  assert.equal(await at(A), twoDaysAgo, '아이콘이 있는 앱은 7일 안에 다시 가져오지 않는다');
});

test('앱 권한: 새로 등록한 앱은 팀원 모두에게 바로 보이고, 주인 전용 앱(OWNER_ONLY_APPS)만 빠진다', async () => {
  const env = makeEnv({ OWNER_ONLY_APPS: ` ${B} ` });
  const owner = client(env);
  await owner.login(OWNER);
  const dev = client(env);
  await dev.join('dev1@example.com', (await owner.post('/api/invites', { apps: [], canViewRevenue: true })).data.code);
  const dev2 = client(env);
  await dev2.join('dev2@example.com', (await owner.post('/api/invites', { apps: [] })).data.code);
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), []);

  await owner.post('/api/apps', { packageName: A, displayName: '앱 가' });
  await owner.post('/api/apps', { packageName: B, displayName: '앱 나' });
  for (const c of [dev, dev2]) {
    assert.deepEqual(pkgsOf(await c.get('/api/apps')), [A], '주인 전용 앱 말고는 등록하자마자 팀원 모두에게 보인다');
    assert.equal((await c.get(`/api/apps/${B}`)).status, 403);
  }
  // 수입은 팀원마다 켜는 권한 그대로: 켠 사람은 새 앱 수입도 보고, 끈 사람은 못 본다
  assert.equal((await dev.get(`/api/apps/${A}/revenue`)).status, 200);
  assert.equal((await dev2.get(`/api/apps/${A}/revenue`)).status, 403);
  assert.deepEqual(pkgsOf(await owner.get('/api/apps')), [A, B], '주인은 모두 본다');
});

test('팀 화면: 쓴 초대 코드에는 그 팀원이 지금 볼 수 있는 앱과 수입 보기가 나온다', async () => {
  const env = makeEnv();
  const owner = client(env);
  await owner.login(OWNER);
  await owner.post('/api/apps', { packageName: A, displayName: '앱 가' });
  const dev = client(env);
  await dev.join('dev1@example.com', (await owner.post('/api/invites', { apps: [A] })).data.code);
  const waiting = (await owner.post('/api/invites', { apps: [A] })).data;

  // 들어온 뒤 새로 등록한 앱은 팀원에게 자동으로 보인다 → 팀 화면에도 그대로 나와야 한다
  await owner.post('/api/apps', { packageName: B, displayName: '앱 나' });
  await env.DB.prepare("UPDATE members SET can_view_revenue = 1 WHERE email = 'dev1@example.com'").run();
  const invites = (await owner.get('/api/team')).data.invites;
  const used = invites.find((i) => i.status === 'used');
  assert.deepEqual(used.apps.slice().sort(), [A, B]);
  assert.equal(used.canViewRevenue, true);
  assert.equal(used.current, true, '지금 권한이라는 표시');
  const active = invites.find((i) => i.code === waiting.code);
  assert.deepEqual(active.apps, [A], '아직 안 쓴 코드는 만들 때 고른 앱 그대로');
  assert.equal(active.current, false);

  // 팀에서 내보낸 사람의 코드는 만들 때 값 그대로 둔다
  await owner.del('/api/members/dev1%40example.com');
  const gone = (await owner.get('/api/team')).data.invites.find((i) => i.status === 'used');
  assert.deepEqual(gone.apps, [A]);
  assert.equal(gone.current, false);
});

test('앱 권한: 주인은 모든 앱, 팀원은 초대 때 고른 앱만 본다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  assert.deepEqual(pkgsOf(await owner.get('/api/apps')), [A, B]);

  const { data } = await owner.post('/api/invites', { apps: [A] });
  assert.deepEqual(data.apps, [A]);
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [A]);
  assert.equal((await dev.get(`/api/apps/${A}`)).status, 200);

  // 허락받지 않은 앱은 보기·쓰기·새로 가져오기 모두 막힌다
  const before = (await owner.get(`/api/apps/${B}`)).data;
  assert.equal((await dev.get(`/api/apps/${B}`)).status, 403);
  assert.equal((await dev.post(`/api/apps/${B}/testers`, { name: '몰래', optedInDate: '2026-12-01' })).status, 403);
  assert.equal((await dev.post(`/api/apps/${B}/notes`, { date: '2026-12-01', text: '몰래' })).status, 403);
  assert.equal((await dev.put(`/api/apps/${B}/rule`, { required: 1, days: 1 })).status, 403);
  assert.equal((await dev.post(`/api/apps/${B}/refresh`)).status, 403);
  const tid = before.testers[0].id;
  assert.equal((await dev.patch(`/api/apps/${B}/testers/${tid}`, { leftDate: '2026-12-10' })).status, 403);
  assert.equal((await dev.del(`/api/apps/${B}/testers/${tid}`)).status, 403);
  const after = (await owner.get(`/api/apps/${B}`)).data;
  assert.deepEqual(after.testers, before.testers, '막힌 요청은 테스터를 바꾸지 않았다');
  assert.deepEqual(after.notes, before.notes, '막힌 요청은 메모를 바꾸지 않았다');
  assert.deepEqual(after.app.rule, before.app.rule, '막힌 요청은 조건을 바꾸지 않았다');
  // 등록되지 않은 앱도 같은 답이라 어떤 앱이 있는지 알 수 없다
  assert.equal((await dev.get('/api/apps/com.example.nothing')).status, 403);
  assert.equal((await owner.get('/api/apps/com.example.nothing')).status, 404);
});

test('앱 권한: 수입 보기를 켜도 허락받은 앱의 수입만 본다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const { data } = await owner.post('/api/invites', { apps: [A] });
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);
  // 수입 보기가 꺼져 있으면 앱 상세(요약 탭)에도 수입이 실려 오지 않는다
  assert.equal('revenue' in (await dev.get(`/api/apps/${A}`)).data, false);
  assert.equal('revenue' in (await owner.get(`/api/apps/${A}`)).data, true, '주인에게는 요약 탭 수입이 온다');
  await owner.patch('/api/members/dev1%40example.com', { canViewRevenue: true });
  assert.equal((await dev.get(`/api/apps/${A}/revenue`)).status, 200);
  assert.equal((await dev.get(`/api/apps/${B}/revenue`)).status, 403);
  assert.equal('revenue' in (await dev.get(`/api/apps/${A}`)).data, true, '켜면 요약 탭에도 수입이 온다');
});

test('앱 권한: 주인이 팀 화면에서 앱마다 켜고 끈다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const { data } = await owner.post('/api/invites', {});
  assert.deepEqual(data.apps, []);
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [], '고르지 않고 초대하면 아무 앱도 안 보인다');

  await owner.patch('/api/members/dev1%40example.com', { canViewRevenue: true });
  let team = await owner.patch('/api/members/dev1%40example.com', { apps: [B, A, A] });
  assert.equal(team.status, 200);
  const m = team.data.members[0];
  assert.deepEqual([...m.apps].sort(), [A, B], '겹친 것은 하나로');
  assert.equal(m.canViewRevenue, true, '앱만 바꿔도 수입 보기는 그대로');
  assert.deepEqual(team.data.apps.map((a) => a.packageName), [A, B]);
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [A, B]);

  team = await owner.patch('/api/members/dev1%40example.com', { apps: [B] });
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [B]);
  assert.equal((await dev.get(`/api/apps/${A}`)).status, 403, '끈 앱은 바로 막힌다');

  // 수입 보기만 바꿔도 앱 권한은 그대로
  team = await owner.patch('/api/members/dev1%40example.com', { canViewRevenue: false });
  assert.deepEqual(team.data.members[0].apps, [B]);

  // 잘못된 요청
  assert.equal((await owner.patch('/api/members/dev1%40example.com', { apps: ['com.example.nothing'] })).status, 400);
  assert.equal((await owner.patch('/api/members/dev1%40example.com', { apps: A })).status, 400);
  assert.equal((await owner.patch('/api/members/nobody%40example.com', { apps: [A] })).status, 404);
  assert.equal((await dev.patch('/api/members/dev1%40example.com', { apps: [A, B] })).status, 403, '팀원이 스스로 늘릴 수 없다');
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [B]);
});

test('앱 권한: 초대 코드에는 등록된 앱만 넣을 수 있다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  assert.equal((await owner.post('/api/invites', { apps: ['com.example.nothing'] })).status, 400);
  assert.equal((await owner.post('/api/invites', { apps: 'com.example.demoapp' })).status, 400);
  assert.equal((await owner.get('/api/team')).data.invites.length, 0, '실패한 요청은 코드를 만들지 않는다');
  const ok = await owner.post('/api/invites', { apps: [A, B] });
  assert.equal(ok.status, 200);
  assert.deepEqual((await owner.get('/api/team')).data.invites[0].apps, [A, B]);
});

test('앱 권한: 앱을 지우거나 팀원을 내보내면 권한도 지워진다', async () => {
  // B 는 주인 전용: 다시 등록해도 자동으로 나눠 주지 않으니 '예전 권한이 되살아나지 않음'을 볼 수 있다
  const env = makeEnv({ OWNER_ONLY_APPS: B });
  const owner = await twoApps(env);
  const { data } = await owner.post('/api/invites', { apps: [A, B] });
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);

  // 초대 코드를 만든 뒤 지운 앱은 들어올 때 빠진다
  const { data: inv2 } = await owner.post('/api/invites', { apps: [A, B] });
  assert.equal((await owner.del(`/api/apps/${B}`)).status, 200);
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [A]);
  const dev2 = client(env);
  await dev2.join('dev2@example.com', inv2.code);
  assert.deepEqual(pkgsOf(await dev2.get('/api/apps')), [A]);

  // 같은 이름의 앱을 다시 등록해도 예전 권한이 되살아나지 않는다
  await owner.post('/api/apps', { packageName: B });
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [A]);

  // 내보냈다가 새 코드로 다시 들어오면 예전 권한 없이 시작한다
  await owner.del('/api/members/dev1%40example.com');
  const { data: inv3 } = await owner.post('/api/invites', {});
  const again = client(env);
  await again.join('dev1@example.com', inv3.code);
  assert.deepEqual(pkgsOf(await again.get('/api/apps')), []);
  assert.equal(env.DB._db.prepare("SELECT COUNT(*) AS n FROM member_apps WHERE email = 'dev1@example.com'").get().n, 0);
});

test('초대 코드에서 수입 보기를 켜면 들어오자마자 고른 앱의 수입을 본다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const on = await owner.post('/api/invites', { apps: [A], canViewRevenue: true });
  assert.equal(on.data.canViewRevenue, true);
  const off = await owner.post('/api/invites', { apps: [A] });
  assert.equal(off.data.canViewRevenue, false, '보내지 않으면 끔');
  const odd = await owner.post('/api/invites', { apps: [A], canViewRevenue: 'true' });
  assert.equal(odd.data.canViewRevenue, false, 'true 값만 켬으로 본다');
  const invites = (await owner.get('/api/team')).data.invites;
  assert.deepEqual(invites.map((i) => i.canViewRevenue).sort(), [false, false, true]);

  const dev = client(env);
  const joined = await dev.join('dev1@example.com', on.data.code);
  assert.equal(joined.data.me.canViewRevenue, true);
  assert.equal((await dev.get('/api/me')).data.me.canViewRevenue, true);
  assert.equal((await dev.get(`/api/apps/${A}/revenue`)).status, 200);
  assert.equal((await dev.get(`/api/apps/${B}/revenue`)).status, 403, '수입도 볼 수 있는 앱 것만');
  assert.equal((await owner.get('/api/team')).data.members.find((m) => m.email === 'dev1@example.com').canViewRevenue, true);

  const dev2 = client(env);
  const joined2 = await dev2.join('dev2@example.com', off.data.code);
  assert.equal(joined2.data.me.canViewRevenue, false);
  assert.equal((await dev2.get(`/api/apps/${A}/revenue`)).status, 403);

  // 들어온 뒤에는 팀 화면에서 끌 수 있다
  await owner.patch('/api/members/dev1%40example.com', { canViewRevenue: false });
  assert.equal((await dev.get(`/api/apps/${A}/revenue`)).status, 403);
});

// ───────── 리뷰 답글 ─────────
test('리뷰 답글: 주인만 보내고, 보낸 답글이 리뷰에 붙고, 다시 보내면 바뀐다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const p = `/api/apps/${A}/reviews`;
  const first = await owner.post(`${p}/r1/reply`, { text: '  힌트 기능을 준비하고 있어요. 고마워요!  ' });
  assert.equal(first.status, 200);
  assert.equal(first.data.play.reviews.data.find((r) => r.id === 'r1').reply, '힌트 기능을 준비하고 있어요. 고마워요!', '앞뒤 빈칸은 뺀다');
  const again = await owner.post(`${p}/r1/reply`, { text: '다음 판에 힌트를 넣었어요.' });
  assert.equal(again.data.play.reviews.data.find((r) => r.id === 'r1').reply, '다음 판에 힌트를 넣었어요.');
  // 다시 읽어도 남아 있다
  assert.equal((await owner.get(`/api/apps/${A}`)).data.play.reviews.data.find((r) => r.id === 'r1').reply, '다음 판에 힌트를 넣었어요.');

  assert.equal((await owner.post(`${p}/r1/reply`, { text: '   ' })).status, 400, '빈 답글');
  assert.equal((await owner.post(`${p}/r1/reply`, { text: '가'.repeat(351) })).status, 400, '350자 넘음');
  assert.equal((await owner.post(`${p}/r1/reply`, { text: '가'.repeat(350) })).status, 200, '350자는 된다');
  assert.equal((await owner.post(`${p}/없는리뷰/reply`, { text: '안녕하세요' })).status, 404);

  const { data } = await owner.post('/api/invites', { apps: [A] });
  const dev = client(env);
  await dev.join('dev1@example.com', data.code);
  assert.equal((await dev.post(`${p}/r1/reply`, { text: '팀원이 보냄' })).status, 403, '팀원은 답글을 못 보낸다');
});

test('리뷰 답글: Play API 에 reviews/{id}:reply 로 replyText 를 보낸다', async () => {
  const { replyReview } = await import('../src/play.js');
  const real = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (url, init) => {
    seen.push({ url, init });
    return new Response(JSON.stringify({ result: { replyText: '고마워요', lastEdited: { seconds: '1' } } }), { status: 200 });
  };
  try {
    const r = await replyReview('토큰', 'com.example.app', 'gp:AOq/x', '고마워요');
    assert.equal(r.replyText, '고마워요');
  } finally {
    globalThis.fetch = real;
  }
  assert.equal(seen.length, 1);
  assert.match(seen[0].url, /\/applications\/com\.example\.app\/reviews\/gp%3AAOq%2Fx:reply$/);
  assert.equal(seen[0].init.method, 'POST');
  assert.deepEqual(JSON.parse(seen[0].init.body), { replyText: '고마워요' });
  assert.equal(seen[0].init.headers.Authorization, 'Bearer 토큰');
});
