// 서버 시험: 초대 코드로만 들어올 수 있는지, 주인만 할 수 있는 일은 막히는지, 인원 제한이 지켜지는지.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { normalizeCode, newInviteCode, runDueJob } from '../src/worker.js';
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

test('앱 아이콘: 아이콘이 없던 앱은 새로 가져올 때마다 다시 묻는다(나중에 올린 아이콘이 바로 보이게)', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  await owner.get('/api/apps');
  const at = async (pkg) => (await env.DB.prepare("SELECT fetched_at FROM play_cache WHERE package_name = ? AND kind = 'icon'").bind(pkg).first()).fetched_at;
  // 일곱 시간 전에 받은 기록(아이콘 없음·있음 둘 다). 다른 정보도 그때로 돌려 '새로 가져오기'·정기 작업이 막히지 않게 한다
  const hourAgo = new Date(Date.now() - 7 * 3600000).toISOString();
  await env.DB.prepare('UPDATE play_cache SET fetched_at = ?').bind(hourAgo).run();
  await owner.post(`/api/apps/${encodeURIComponent(B)}/refresh`, {}); // 화면의 '새로 가져오기'
  assert.notEqual(await at(B), hourAgo, '아이콘이 없던 앱은 새로 가져오기를 누르면 바로 다시 묻는다');
  await env.DB.prepare('UPDATE play_cache SET fetched_at = ?').bind(hourAgo).run();
  for (let i = 0; i < 5; i++) await runDueJob(env); // 10분마다 도는 정기 작업(한 번에 일 하나)
  assert.notEqual(await at(B), hourAgo, '정기 작업도 아이콘이 없던 앱은 다시 묻는다');
  assert.equal(await at(A), hourAgo, '아이콘이 있는 앱은 7일 안에 다시 가져오지 않는다');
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
  // 수입은 앱마다 따로 켠다: 새 앱의 수입은 누구에게나 꺼진 채로 시작하고, 주인이 켠 사람만 본다
  assert.equal((await dev.get(`/api/apps/${A}/revenue`)).status, 403);
  assert.equal((await dev2.get(`/api/apps/${A}/revenue`)).status, 403);
  await owner.patch('/api/members/dev1%40example.com', { revenueApps: [A] });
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
  await owner.patch('/api/members/dev1%40example.com', { revenueApps: [B] });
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

  let team = await owner.patch('/api/members/dev1%40example.com', { apps: [B, A, A] });
  assert.equal(team.status, 200);
  // 예전 방식(canViewRevenue)으로 켜면 볼 수 있는 앱 모두의 수입을 켠다
  team = await owner.patch('/api/members/dev1%40example.com', { canViewRevenue: true });
  const m = team.data.members[0];
  assert.deepEqual([...m.apps].sort(), [A, B], '겹친 것은 하나로');
  assert.deepEqual([...m.revenueApps].sort(), [A, B]);
  assert.equal(m.canViewRevenue, true);
  assert.deepEqual(team.data.apps.map((a) => a.packageName), [A, B]);
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [A, B]);

  team = await owner.patch('/api/members/dev1%40example.com', { apps: [B] });
  assert.deepEqual(pkgsOf(await dev.get('/api/apps')), [B]);
  assert.equal((await dev.get(`/api/apps/${A}`)).status, 403, '끈 앱은 바로 막힌다');
  assert.deepEqual(team.data.members[0].revenueApps, [B], '보기를 끈 앱은 수입 권한도 함께 지워지고, 남은 앱 것은 그대로');

  // 수입만 바꿔도 앱 권한은 그대로
  team = await owner.patch('/api/members/dev1%40example.com', { canViewRevenue: false });
  assert.deepEqual(team.data.members[0].apps, [B]);
  assert.deepEqual(team.data.members[0].revenueApps, []);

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

test('앱별 수입: 주인이 앱마다 수입을 켜고, 팀원은 켠 앱의 수입만 본다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const dev = client(env);
  await dev.join('dev1@example.com', (await owner.post('/api/invites', { apps: [A, B] })).data.code);
  assert.equal((await dev.get('/api/me')).data.me.canViewRevenue, false);
  assert.deepEqual((await dev.get('/api/me')).data.me.revenueApps, []);
  assert.equal((await dev.get('/api/income')).status, 403, '수입을 켠 앱이 없으면 수입 칸도 없다');
  assert.equal((await owner.get('/api/me')).data.me.revenueApps, null, '주인은 모든 앱');

  let team = await owner.patch('/api/members/dev1%40example.com', { revenueApps: [A, A] });
  assert.equal(team.status, 200);
  assert.deepEqual(team.data.members[0].revenueApps, [A], '겹친 것은 하나로');
  assert.equal(team.data.members[0].canViewRevenue, true);
  const me = (await dev.get('/api/me')).data.me;
  assert.equal(me.canViewRevenue, true);
  assert.deepEqual(me.revenueApps, [A]);
  assert.equal((await dev.get(`/api/apps/${A}/revenue`)).status, 200);
  assert.equal((await dev.get(`/api/apps/${B}/revenue`)).status, 403, '수입을 켜지 않은 앱은 막힌다');
  assert.equal('revenue' in (await dev.get(`/api/apps/${A}`)).data, true);
  assert.equal('revenue' in (await dev.get(`/api/apps/${B}`)).data, false, '요약 탭에도 켠 앱 것만');
  const cards = (await dev.get('/api/apps')).data.apps;
  assert.equal('revenue' in cards.find((a) => a.packageName === A), true);
  assert.equal('revenue' in cards.find((a) => a.packageName === B), false, '홈 카드에도 켠 앱 것만');
  const inc = (await dev.get('/api/income')).data;
  assert.deepEqual([...new Set(inc.items.flatMap((i) => i.apps.map((a) => a.pkg)))], [A], '전체 수입에도 켠 앱 것만');
  assert.ok(inc.earnings.apps.every((a) => a.pkg === A));
  assert.equal((await dev.get('/api/expenses')).status, 200, '수입을 켠 앱이 있으면 지출 칸도 열린다');

  // 보기를 켜지 않은 앱은 수입을 켤 수 없고, 보기와 수입을 한 번에 켤 수는 있다
  await owner.patch('/api/members/dev1%40example.com', { apps: [A] });
  assert.equal((await owner.patch('/api/members/dev1%40example.com', { revenueApps: [B] })).status, 400);
  assert.equal((await owner.patch('/api/members/dev1%40example.com', { revenueApps: B })).status, 400);
  team = await owner.patch('/api/members/dev1%40example.com', { apps: [A, B], revenueApps: [B] });
  assert.deepEqual(team.data.members[0].revenueApps, [B]);
  assert.equal((await dev.patch('/api/members/dev1%40example.com', { revenueApps: [A, B] })).status, 403, '팀원이 스스로 켤 수 없다');

  // 모두 끄면 수입·지출 칸도 닫히고, 예전 값도 맞춰 둔다
  await owner.patch('/api/members/dev1%40example.com', { revenueApps: [] });
  assert.equal((await dev.get('/api/income')).status, 403);
  assert.equal((await dev.get('/api/expenses')).status, 403);
  assert.equal(env.DB._db.prepare("SELECT can_view_revenue AS v FROM members WHERE email = 'dev1@example.com'").get().v, 0);
});

test('앱별 수입: 앱을 지우거나 팀원을 내보내면 수입 권한도 지워진다', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const dev = client(env);
  await dev.join('dev1@example.com', (await owner.post('/api/invites', { apps: [A, B], canViewRevenue: true })).data.code);
  const count = (where) => env.DB._db.prepare(`SELECT COUNT(*) AS n FROM member_revenue WHERE ${where}`).get().n;
  assert.equal(count("email = 'dev1@example.com'"), 2, '초대 코드에서 수입 보기를 켜면 고른 앱 모두의 수입');
  await owner.del(`/api/apps/${B}`);
  assert.equal(count(`package_name = '${B}'`), 0);
  await owner.post('/api/apps', { packageName: B });
  assert.equal((await dev.get(`/api/apps/${B}/revenue`)).status, 403, '다시 등록해도 예전 수입 권한이 되살아나지 않는다');
  await owner.del('/api/members/dev1%40example.com');
  assert.equal(count("email = 'dev1@example.com'"), 0);
});

test('앱별 수입 옮기기: 예전에 수입 보기를 켠 팀원은 볼 수 있는 앱 모두의 수입을 켜고, 다시 돌려도 되살아나지 않는다', async () => {
  const { readFileSync } = await import('node:fs');
  const upgrade = readFileSync(new URL('../member-revenue-upgrade.sql', import.meta.url), 'utf8');
  const env = makeEnv();
  const owner = await twoApps(env);
  for (const [email, apps] of [['dev1@example.com', [A, B]], ['dev2@example.com', [A]]]) {
    await client(env).join(email, (await owner.post('/api/invites', { apps })).data.code);
  }
  // 예전 모습: 수입 권한은 members.can_view_revenue 하나뿐
  env.DB._db.exec("DELETE FROM member_revenue; UPDATE members SET can_view_revenue = 1 WHERE email = 'dev1@example.com'");
  env.DB._db.exec(upgrade);
  const rows = () => env.DB._db.prepare('SELECT email, package_name AS p FROM member_revenue ORDER BY email, p').all().map((r) => `${r.email}:${r.p}`);
  assert.deepEqual(rows(), [`dev1@example.com:${A}`, `dev1@example.com:${B}`], '켠 팀원만, 볼 수 있는 앱 모두');
  // 옮긴 뒤 관리자가 한 앱을 끄면, 다시 돌려도 되살아나지 않는다
  await owner.patch('/api/members/dev1%40example.com', { revenueApps: [A] });
  env.DB._db.exec(upgrade);
  assert.deepEqual(rows(), [`dev1@example.com:${A}`]);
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

// ───────── 홈의 '수입'·'지출' 칸 ─────────
/** 주인 + 팀원 둘(dev 는 A 만·수입 보기 켬, dev2 는 A 만·수입 보기 끔). B 는 주인 전용 앱 */
async function teamWithOwnerOnly(env) {
  const owner = await twoApps(env);
  const dev = client(env);
  await dev.join('dev1@example.com', (await owner.post('/api/invites', { apps: [A], canViewRevenue: true })).data.code);
  const dev2 = client(env);
  await dev2.join('dev2@example.com', (await owner.post('/api/invites', { apps: [A] })).data.code);
  return { owner, dev, dev2 };
}
const sumBy = (rows, key) => {
  const m = {};
  for (const r of rows) m[r.currency] = Math.round(((m[r.currency] || 0) + r[key]) * 100) / 100;
  return m;
};

test('전체 수입: 볼 수 있는 앱의 수입을 모두 더하고 항목별로 나눈다, 주인 전용 앱은 주인만', async () => {
  const env = makeEnv({ OWNER_ONLY_APPS: B });
  const { owner, dev, dev2 } = await teamWithOwnerOnly(env);
  assert.equal((await dev2.get('/api/income')).status, 403, '수입 보기가 꺼진 팀원은 못 본다');

  const o = (await owner.get('/api/income')).data;
  const d = (await dev.get('/api/income')).data;
  const appsIn = (r) => [...new Set(r.items.flatMap((i) => i.apps.map((a) => a.pkg)))].sort();
  assert.deepEqual(appsIn(o), [A, B], '주인은 모든 앱');
  assert.deepEqual(appsIn(d), [A], '팀원은 볼 수 있는 앱만(주인 전용 앱 빠짐)');
  assert.ok(o.items.some((i) => i.key === 'ads') && o.items.some((i) => i.key === 'inapp'), '인앱 결제와 광고가 항목으로 나뉜다');
  for (const r of [o, d]) {
    // 항목마다 앱 금액을 더하면 그 항목 합계, 항목 합계를 모두 더하면 전체 합계(통화별)
    for (const i of r.items) assert.deepEqual(sumBy(i.apps, 'amount'), sumBy(i.totals, 'amount'));
    assert.deepEqual(sumBy(r.items.flatMap((i) => i.totals), 'amount'), sumBy(r.totals, 'amount'));
  }
  assert.ok(o.items.flatMap((i) => i.apps).filter((a) => a.pkg === B).every((a) => a.ownerOnly), '주인 화면에는 주인 전용 앱에 표시');
  assert.ok(o.items.flatMap((i) => i.apps).filter((a) => a.pkg === A).every((a) => !a.ownerOnly));
  assert.ok(d.earnings.apps.every((a) => a.pkg === A), '실수령도 볼 수 있는 앱만');

  // 달을 고를 수 있다
  assert.ok(o.months.length >= 2);
  const r2 = (await owner.get(`/api/income?month=${o.months[1]}`)).data;
  assert.equal(r2.month, o.months[1]);
  assert.equal((await owner.get('/api/income?month=1999-01')).data.month, o.months[0], '없는 달이면 가장 최근 달');
});

const EX = {
  date: '2026-12-07',
  title: '등록 신청 수수료',
  items: [
    { name: '민원수수료', amount: 20000 },
    { name: '우송료', amount: 2920 },
    { name: '부가수수료', amount: 910 },
  ],
  amount: 23830,
  method: '신용카드',
  apps: [],
};

test('지출: 주인만 적고, 수입 보기가 켜진 팀원은 공통·자기 앱 지출을 본다, 주인 전용 앱 지출은 주인만', async () => {
  const env = makeEnv({ OWNER_ONLY_APPS: B });
  const { owner, dev, dev2 } = await teamWithOwnerOnly(env);
  assert.equal((await owner.post('/api/expenses', EX)).status, 200);
  assert.equal((await owner.post('/api/expenses', { date: '2026-12-11', title: '비공개 테스트 비용', amount: 50000, method: '현금', apps: [A] })).status, 200);
  assert.equal((await owner.post('/api/expenses', { date: '2026-12-12', title: '바로링크 서버', amount: 9900, method: '신용카드', apps: [B] })).status, 200);
  assert.equal((await dev.post('/api/expenses', EX)).status, 403, '팀원은 적을 수 없다');
  assert.equal((await dev2.get('/api/expenses')).status, 403, '수입 보기가 꺼진 팀원은 못 본다');

  const d = (await dev.get('/api/expenses')).data;
  assert.deepEqual(d.entries.map((e) => e.title), ['비공개 테스트 비용', '등록 신청 수수료'], '최근 것부터, 주인 전용 앱 지출 빠짐');
  assert.equal(d.summary.total, 73830);
  assert.equal(d.summary.people, 3, '팀원 2 + 주인 1');
  assert.equal(d.summary.perPerson, Math.round(73830 / 3));
  assert.equal(d.summary.ownerOnlyTotal, undefined, '팀원에게는 주인 전용 지출 합계도 안 보낸다');
  assert.equal(JSON.stringify(d).includes(B), false, '주인 전용 앱 이름이 팀원 응답에 아예 없다');

  const o = (await owner.get('/api/expenses')).data;
  assert.equal(o.entries.length, 3);
  assert.equal(o.summary.total, 73830, '주인 전용 앱 지출은 팀 합계·1인당에서 뺀다');
  assert.equal(o.summary.ownerOnlyTotal, 9900);
  assert.equal(o.entries.find((e) => e.apps.includes(B)).ownerOnly, true);
});

test('지출 내역: 여러 앱 몫은 똑같이 나누고 앱 없는 지출은 공통, 고치기·지우기·잘못된 값', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  await owner.post('/api/expenses', EX);
  const two = (await owner.post('/api/expenses', { date: '2026-12-16', title: '비공개 테스트 비용', amount: 100000, method: '현금', apps: [A, B] })).data;
  let s = (await owner.get('/api/expenses')).data.summary;
  assert.equal(s.common, 23830);
  assert.deepEqual(s.byApp.map((x) => [x.pkg, x.amount]).sort(), [[A, 50000], [B, 50000]]);
  assert.equal(s.people, 1, '팀원이 없으면 주인 혼자');

  const id = two.entry.id;
  assert.equal((await owner.patch(`/api/expenses/${id}`, { amount: 120000, apps: [A] })).status, 200);
  s = (await owner.get('/api/expenses')).data.summary;
  assert.deepEqual(s.byApp.map((x) => [x.pkg, x.amount]), [[A, 120000]]);
  assert.equal(s.total, 143830);

  for (const bad of [{ ...EX, date: '12월 7일' }, { ...EX, title: ' ' }, { ...EX, items: [], amount: -1 }, { ...EX, items: [], amount: 1.5 }, { ...EX, apps: ['com.example.nothing'] }]) {
    assert.equal((await owner.post('/api/expenses', bad)).status, 400, JSON.stringify(bad));
  }
  assert.equal((await owner.del(`/api/expenses/${id}`)).status, 200);
  assert.deepEqual((await owner.get('/api/expenses')).data.entries.map((e) => e.title), [EX.title]);
  assert.equal((await owner.patch('/api/expenses/9999', { amount: 1 })).status, 404);
});

test('지출 정산: 주인이 정산 완료로 바꾸면 총 지출·1인당에서 빠지고(지출 내역은 그대로), 한꺼번에 완료도 된다', async () => {
  const env = makeEnv({ OWNER_ONLY_APPS: B });
  const { owner, dev } = await teamWithOwnerOnly(env);
  const e1 = (await owner.post('/api/expenses', EX)).data.entry;
  await owner.post('/api/expenses', { date: '2026-12-11', title: '비공개 테스트 비용', amount: 50000, method: '현금', apps: [A] });
  await owner.post('/api/expenses', { date: '2026-12-12', title: '바로링크 서버', amount: 9900, method: '신용카드', apps: [B] });
  let s = (await owner.get('/api/expenses')).data.summary;
  assert.equal(s.total, 73830, '처음엔 모두 정산 전(주인 전용 지출은 정산에 안 들어감)');
  assert.equal(s.perPerson, Math.round(73830 / 3));
  assert.equal(s.settledTotal, 0);

  assert.equal((await dev.patch(`/api/expenses/${e1.id}`, { settled: true })).status, 403, '팀원은 정산 완료를 못 누른다');
  const done = (await owner.patch(`/api/expenses/${e1.id}`, { settled: true })).data.entry;
  assert.equal(done.settled, true);
  assert.match(done.settledAt, /^\d{4}-\d{2}-\d{2}$/);
  s = (await dev.get('/api/expenses')).data.summary;
  assert.equal(s.total, 50000, '정산 완료한 지출은 총 지출에서 뺀다');
  assert.equal(s.perPerson, Math.round(50000 / 3), '1인당도 정산 완료한 지출을 빼고 센다');
  assert.equal(s.settledTotal, 23830);
  assert.equal(s.common, 23830, '지출 내역(앱별·공통)은 정산과 상관없이 그대로');

  assert.equal((await owner.patch(`/api/expenses/${e1.id}`, { settled: false })).data.entry.settled, false, '되돌릴 수 있다');
  assert.equal((await owner.post('/api/expenses/settle-all')).status, 200);
  assert.equal((await dev.post('/api/expenses/settle-all')).status, 403);
  const all = (await owner.get('/api/expenses')).data;
  assert.equal(all.summary.total, 0);
  assert.equal(all.summary.perPerson, 0);
  assert.ok(all.entries.filter((e) => !e.ownerOnly).every((e) => e.settled));
  assert.equal(all.entries.find((e) => e.ownerOnly).settled, false, '주인 전용 지출은 정산 대상이 아니라 그대로');
});

test('지출 내역 줄: 이름과 금액을 따로 받고, 금액이 있는 줄이 있으면 지출 금액은 그 합계', async () => {
  const env = makeEnv();
  const owner = await twoApps(env);
  const e = (await owner.post('/api/expenses', { ...EX, amount: 1 })).data.entry;
  assert.equal(e.amount, 23830, '보낸 금액 대신 내역 금액을 더한다');
  assert.deepEqual(e.items, EX.items);
  assert.equal('detail' in e, false, '저장 모양(JSON)은 밖으로 내보내지 않는다');

  // 금액 없는 줄만 있으면 보낸 금액 그대로, 빈 줄은 버린다
  const z = (await owner.post('/api/expenses', { date: '2026-12-07', title: '신고', items: [{ name: '수수료 없음', amount: '' }, { name: ' ', amount: '' }], amount: 0, method: '' })).data.entry;
  assert.deepEqual(z.items, [{ name: '수수료 없음', amount: null }]);
  assert.equal(z.amount, 0);

  // 내역 없이 금액만
  const plain = (await owner.post('/api/expenses', { date: '2026-12-11', title: '비공개 테스트 비용', amount: 50000, method: '현금', apps: [A] })).data.entry;
  assert.deepEqual(plain.items, []);
  assert.equal(plain.amount, 50000);

  // '정산 완료' 단추(settled 만 보냄)는 내역을 그대로 둔다
  await owner.patch(`/api/expenses/${e.id}`, { settled: true });
  const again = (await owner.get('/api/expenses')).data.entries.find((x) => x.id === e.id);
  assert.deepEqual(again.items, EX.items);
  assert.equal(again.amount, 23830);

  // 고치기: 줄을 바꾸면 금액도 다시 더한다(숫자 글자도 받는다)
  const p = (await owner.patch(`/api/expenses/${e.id}`, { items: [{ name: '민원수수료', amount: 20000 }, { name: '우송료', amount: '3000' }] })).data.entry;
  assert.equal(p.amount, 23000);
  assert.deepEqual(p.items, [{ name: '민원수수료', amount: 20000 }, { name: '우송료', amount: 3000 }]);

  // 예전처럼 글로 적힌 내역은 금액 없는 한 줄로 읽는다
  await env.DB.prepare("INSERT INTO expenses (date, title, detail, amount, method, apps, settled_at, created_at, updated_at) VALUES ('2026-12-01', '옛 지출', '정부24 · 수수료', 1000, '', '', '', 'x', 'x')").run();
  const old = (await owner.get('/api/expenses')).data.entries.find((x) => x.title === '옛 지출');
  assert.deepEqual(old.items, [{ name: '정부24 · 수수료', amount: null }]);

  for (const items of [[{ name: '', amount: 500 }], [{ name: '우송료', amount: -1 }], [{ name: '우송료', amount: 1.5 }], [{ name: '우송료', amount: '이천' }], Array.from({ length: 21 }, (_, i) => ({ name: `줄${i}`, amount: 1 })), '민원수수료']) {
    assert.equal((await owner.post('/api/expenses', { ...EX, items })).status, 400, JSON.stringify(items));
  }
});

test('정기 작업: 한 번에 일 하나만, 3시간 넘게 안 한 것 중 가장 오래된 것부터, 할 일이 없으면 정리만', async () => {
  const env = makeEnv();
  const owner = await twoApps(env); // 등록하면서 앱 둘·재무 보고서·애드몹을 이미 받았다
  const ago = (h) => new Date(Date.now() - h * 3600000).toISOString();
  const appAt = async (pkg) => (await env.DB.prepare("SELECT fetched_at FROM play_cache WHERE package_name = ? AND kind = 'tracks'").bind(pkg).first()).fetched_at;
  const meta = async (k) => (await env.DB.prepare('SELECT value FROM meta WHERE key = ?').bind(k).first())?.value;
  const setMeta = (k, v) => env.DB.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(k, String(v)).run();

  // 할 일이 없으면 오래된 로그인·실패 기록만 정리한다
  await env.DB.prepare("INSERT INTO sessions (token_hash, email, created_at, expires_at) VALUES ('old', 'x@example.com', ?, ?)").bind(ago(48), ago(24)).run();
  assert.deepEqual(await runDueJob(env), { job: null });
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM sessions WHERE token_hash = 'old'").first()).n, 0);

  // A 7시간, B 8시간, 애드몹 9시간, 재무 보고서 1시간 전 → 애드몹, B, A 순서로 한 번에 하나씩
  await env.DB.prepare("UPDATE play_cache SET fetched_at = ? WHERE package_name = ? AND kind != 'icon'").bind(ago(7), A).run();
  await env.DB.prepare("UPDATE play_cache SET fetched_at = ? WHERE package_name = ? AND kind != 'icon'").bind(ago(8), B).run();
  await setMeta('admob_tried_at', ago(9));
  await setMeta('revenue_tried_at', ago(1));
  await setMeta('revenue_pending', 0); // 예시 재무 보고서는 처음에 남는 묶음이 있다
  const before = { a: await appAt(A), b: await appAt(B) };
  assert.deepEqual(await runDueJob(env), { job: 'admob' });
  assert.equal(await appAt(A), before.a, '한 번에 하나만: 앱은 아직 그대로');
  assert.equal(await appAt(B), before.b);
  assert.deepEqual(await runDueJob(env), { job: 'app', pkg: B });
  assert.equal(await appAt(A), before.a);
  assert.notEqual(await appAt(B), before.b);
  assert.deepEqual(await runDueJob(env), { job: 'app', pkg: A });
  assert.deepEqual(await runDueJob(env), { job: null }, '재무 보고서는 1시간 전이라 아직');

  // 3시간 간격: 2시간 반 전은 아직, 3시간 반 전이면 다시
  await env.DB.prepare("UPDATE play_cache SET fetched_at = ? WHERE package_name = ? AND kind != 'icon'").bind(ago(2.5), A).run();
  assert.deepEqual(await runDueJob(env), { job: null }, '2시간 반 전은 아직');
  await env.DB.prepare("UPDATE play_cache SET fetched_at = ? WHERE package_name = ? AND kind != 'icon'").bind(ago(3.5), A).run();
  assert.deepEqual(await runDueJob(env), { job: 'app', pkg: A }, '3시간이 지나면 다시');

  // 재무 보고서가 남았으면(다음에 이어서) 3시간을 기다리지 않고 10분 뒤에 이어 받는다
  await setMeta('revenue_pending', 3);
  await setMeta('revenue_tried_at', ago(0.05)); // 3분 전
  assert.deepEqual(await runDueJob(env), { job: null }, '10분은 지나야');
  await setMeta('revenue_tried_at', ago(0.25)); // 15분 전
  assert.deepEqual(await runDueJob(env), { job: 'revenue' });
  assert.equal(await meta('revenue_pending'), '0');

  // 예약 실행(scheduled)도 같은 일을 한다
  await setMeta('admob_tried_at', ago(7));
  const waits = [];
  await worker.scheduled({ cron: '*/10 * * * *' }, env, { waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
  assert.ok(Date.now() - Date.parse(await meta('admob_tried_at')) < 60000, '예약 실행이 애드몹을 받았다');
  assert.ok(owner);
});
