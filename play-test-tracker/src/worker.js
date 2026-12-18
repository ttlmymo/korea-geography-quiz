// 테스트 현황판 서버(Cloudflare Workers).
// - /api/* 만 여기서 처리하고, 나머지(화면 파일)는 public/ 에서 그대로 나간다.
// - 들어올 수 있는 사람: 주인(OWNER_EMAIL) + 초대 코드로 들어온 개발자 MAX_MEMBERS 명(기본 3명).
// - Play Console 데이터는 서비스 계정으로 읽어 D1 에 담아 두고, 3시간마다 저절로 새로 가져온다.
// - 인앱 결제 수입은 재무 보고서 버킷(PLAY_REPORTS_BUCKET)에서 읽는다. 주인은 모든 앱, 팀원은 주인이 수입까지 켠 앱(member_revenue)만 본다.
// - 주인은 모든 앱을 보고, 팀원은 주인이 앱마다 허락한 앱(member_apps)만 본다.
// - 팀원은 테트라이더스 관리자앱(안드로이드)으로 본다: 기기 열쇠 서명·6자리 비밀번호·5분 잠금(appdevice.js).
//   팀원 모두 앱으로 한 번씩 들어오면 팀원 계정의 웹 접속은 닫힌다.

import { verifyIdToken, serviceAccountToken, b64url } from './google.js';
import * as play from './play.js';
import { makeDemoWorkspace, demoRevenueSource, demoAdmobSource, demoIcon } from './demo.js';
import { admobConfigured, admobAccessToken, admobSource, syncAdmob } from './admob.js';
import { gcsSource, syncRevenue, revenueForApp, revenueSummary, getMeta, setMeta } from './revenue.js';
import { summarizeTracks, compareTesters } from '../public/js/progress.js';
import { readVapid, sendPush, pushEndpointOk, b64urlBytes } from './webpush.js';
import { PUSH_KINDS, pushSubject, deliver, reviewEvents, crashEvents, closedTestCheck, salesCheck, admobCheck, notifyOwner } from './notify.js';
import { makeAppApi } from './appdevice.js';

const COOKIE = 'ptt_session';
const SESSION_DAYS = 30;
const INVITE_DAYS = 7;
const MAX_JOIN_FAILURES = 10; // 한 시간에 틀릴 수 있는 횟수
const REFRESH_GAP_MS = 2 * 60 * 1000; // 너무 자주 새로 고치지 않게
const ICON_TTL_MS = 7 * 86400000; // 앱 아이콘은 자주 안 바뀌니 7일에 한 번
const REPLY_MAX = 350; // Play 리뷰 답글 글자 수 한도
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 헷갈리는 0·O·1·I 빼고 32자
const KINDS = ['tracks', 'reviews', 'vitals'];
const PUSH_MAX_DEVICES = 10; // 한 사람이 알림 받을 기기 수 한도

export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

const nowIso = () => new Date().toISOString();
const isoAfterDays = (n) => new Date(Date.now() + n * 86400000).toISOString();

async function sha256hex(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function newInviteCode() {
  // 256 은 32 로 나누어떨어져서 치우침이 없다
  return [...crypto.getRandomValues(new Uint8Array(8))].map((x) => ALPHABET[x % 32]).join('');
}
export const normalizeCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const formatCode = (c) => `${c.slice(0, 4)}-${c.slice(4)}`;

const ownerEmail = (env) => String(env.OWNER_EMAIL || '').trim().toLowerCase();
const maxMembers = (env) => Number(env.MAX_MEMBERS || 3);

// ───────── 입력 확인 ─────────
const PKG_RE = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, max) => String(v ?? '').trim().slice(0, max);
function date(v, { optional = false } = {}) {
  const s = String(v ?? '').trim();
  if (!s && optional) return '';
  if (!DATE_RE.test(s)) throw new HttpError(400, '날짜는 YYYY-MM-DD 형식으로 넣어 주십시오.');
  return s;
}
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

async function readJson(req) {
  if (!(req.headers.get('Content-Type') || '').includes('application/json')) throw new HttpError(415, 'JSON 으로 보내 주십시오.');
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, '보낸 내용을 읽지 못했습니다.');
  }
}

// ───────── 누가 들어왔나 ─────────
function devLoginAllowed(env, url) {
  // 10.0.2.2 는 안드로이드 에뮬레이터에서 본 내 컴퓨터 주소(앱 시험용). DEV_LOGIN 은 내 컴퓨터 시험 서버에만 켠다.
  return env.DEV_LOGIN === '1' && ['localhost', '127.0.0.1', '10.0.2.2'].includes(url.hostname);
}

/** 구글 로그인 정보(credential)로 사람을 확인한다. 내 컴퓨터에서 시험할 때만 devEmail 을 받는다. */
async function identify(body, env, url) {
  if (body.devEmail && devLoginAllowed(env, url)) {
    const email = str(body.devEmail, 200).toLowerCase();
    if (!isEmail(email)) throw new HttpError(400, '이메일 형식이 아닙니다.');
    return { email, name: email.split('@')[0] };
  }
  try {
    return await verifyIdToken(body.credential, env.GOOGLE_CLIENT_ID);
  } catch (e) {
    throw new HttpError(401, e.message);
  }
}

async function roleOf(env, email) {
  if (!email) return null;
  if (email === ownerEmail(env)) return 'owner';
  const m = await env.DB.prepare('SELECT email FROM members WHERE email = ?').bind(email).first();
  return m ? 'member' : null;
}

function sessionCookie(value, url, maxAge) {
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

async function startSession(env, url, email) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare('INSERT INTO sessions (token_hash, email, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256hex(token), email, nowIso(), isoAfterDays(SESSION_DAYS))
    .run();
  return sessionCookie(token, url, SESSION_DAYS * 86400);
}

function readCookie(req) {
  const m = /(?:^|;\s*)ptt_session=([^;]+)/.exec(req.headers.get('Cookie') || '');
  return m ? m[1] : null;
}

const APP_ONLY = '팀원은 테트라이더스 관리자앱으로만 볼 수 있습니다.';

async function currentUser(req, env) {
  if (req.headers.get('X-PTT-Device')) return appApi.appUser(req, env);
  const token = readCookie(req);
  if (!token) return null;
  const hash = await sha256hex(token);
  const s = await env.DB.prepare('SELECT email, expires_at FROM sessions WHERE token_hash = ?').bind(hash).first();
  if (!s || s.expires_at < nowIso()) return null;
  const role = await roleOf(env, s.email);
  if (role === 'member') {
    if (await appApi.memberWebClosed(env)) throw new HttpError(403, APP_ONLY, { code: 'APP_ONLY' });
    return { email: s.email, role, ...(await memberRevenueOf(env, s.email)) };
  }
  if (!role) {
    // 팀에서 빠진 사람의 로그인은 지운다
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run();
    return null;
  }
  return { email: s.email, role, canViewRevenue: true };
}

function meView(user, env) {
  return {
    email: user.email,
    role: user.role,
    owner: ownerEmail(env),
    canViewRevenue: user.role === 'owner' || !!user.canViewRevenue,
    // 수입을 볼 수 있는 앱. 주인은 null(모든 앱)
    revenueApps: user.role === 'owner' ? null : user.revenueApps || [],
    app: !!user.device, // 테트라이더스 관리자앱에서 들어왔는지
  };
}

function requireRevenue(me) {
  if (!(me.role === 'owner' || me.canViewRevenue)) throw new HttpError(403, '수입은 관리자와 허락받은 팀원만 볼 수 있습니다.');
}

// ───────── 팀원별 앱 권한 ─────────
/** 팀원이 볼 수 있는 앱(패키지 이름 Set). 주인은 null(모든 앱). */
async function allowedApps(env, me) {
  if (me.role === 'owner') return null;
  const rows = (await env.DB.prepare('SELECT package_name FROM member_apps WHERE email = ?').bind(me.email).all()).results;
  return new Set(rows.map((r) => r.package_name));
}

/** 팀원이 수입을 볼 수 있는 앱(배열): 볼 수 있는 앱 가운데 수입까지 켠 앱만 */
async function revenueAppList(env, email) {
  const sql = 'SELECT r.package_name FROM member_revenue r JOIN member_apps a ON a.email = r.email AND a.package_name = r.package_name WHERE r.email = ? ORDER BY r.package_name';
  return (await env.DB.prepare(sql).bind(email).all()).results.map((r) => r.package_name);
}

/** 팀원의 수입 권한 묶음: 수입을 켠 앱이 하나라도 있으면 수입·지출 칸이 보인다 */
async function memberRevenueOf(env, email) {
  const revenueApps = await revenueAppList(env, email);
  return { canViewRevenue: revenueApps.length > 0, revenueApps };
}

/** 이 사람이 수입을 볼 수 있는 앱(Set). 주인은 null(모든 앱) */
async function revenueApps(env, me) {
  if (me.role === 'owner') return null;
  return new Set(await revenueAppList(env, me.email));
}

async function canSeeRevenue(env, me, pkg) {
  const rev = await revenueApps(env, me);
  return !rev || rev.has(pkg);
}

async function requireRevenueFor(env, me, pkg) {
  requireRevenue(me);
  if (!(await canSeeRevenue(env, me, pkg))) throw new HttpError(403, '이 앱의 수입을 볼 권한이 없습니다. 관리자에게 요청해 주십시오.');
}

async function requireAppAccess(env, me, pkg) {
  const allowed = await allowedApps(env, me);
  if (allowed && !allowed.has(pkg)) throw new HttpError(403, '이 앱을 볼 권한이 없습니다. 관리자에게 요청해 주십시오.');
}

async function registeredApps(env) {
  return new Set((await env.DB.prepare('SELECT package_name FROM apps').all()).results.map((a) => a.package_name));
}

/** 보낸 앱 목록 확인: 배열이어야 하고, 등록된 앱만, 겹친 것은 하나로 */
async function cleanAppList(env, list) {
  if (!Array.isArray(list)) throw new HttpError(400, '앱 목록은 배열로 보내 주십시오.');
  if (list.length > 100) throw new HttpError(400, '앱은 100개까지 고를 수 있습니다.');
  const known = await registeredApps(env);
  const out = [...new Set(list.map((p) => str(p, 200)))];
  const unknown = out.filter((p) => !known.has(p));
  if (unknown.length) throw new HttpError(400, `등록되지 않은 앱입니다: ${unknown.join(', ')}`);
  return out;
}

/** 예전 값 members.can_view_revenue 를 '수입을 켠 앱이 하나라도 있나'로 맞춘다(되돌려 배포해도 비슷하게 동작하게) */
const syncLegacyRevenue = (env, email) =>
  env.DB.prepare('UPDATE members SET can_view_revenue = (SELECT COUNT(*) > 0 FROM member_revenue WHERE email = ?) WHERE email = ?').bind(email, email);

/** 팀원이 볼 앱을 통째로 바꾼다(한 거래로). 보지 못하게 된 앱의 수입 권한도 함께 지운다 */
async function setMemberApps(env, email, pkgs) {
  const at = nowIso();
  const ph = pkgs.map(() => '?').join(', ');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM member_apps WHERE email = ?').bind(email),
    ...pkgs.map((p) => env.DB.prepare('INSERT INTO member_apps (email, package_name, granted_at) VALUES (?, ?, ?)').bind(email, p, at)),
    pkgs.length
      ? env.DB.prepare(`DELETE FROM member_revenue WHERE email = ? AND package_name NOT IN (${ph})`).bind(email, ...pkgs)
      : env.DB.prepare('DELETE FROM member_revenue WHERE email = ?').bind(email),
    syncLegacyRevenue(env, email),
  ]);
}

/** 팀원이 수입을 볼 앱을 통째로 바꾼다(볼 수 있는 앱 안에서만, 부르는 쪽에서 확인) */
async function setMemberRevenue(env, email, pkgs) {
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM member_revenue WHERE email = ?').bind(email),
    ...pkgs.map((p) => env.DB.prepare('INSERT INTO member_revenue (email, package_name, granted_at) VALUES (?, ?, ?)').bind(email, p, at)),
    syncLegacyRevenue(env, email),
  ]);
}

const splitList = (s) => String(s || '').split(',').filter(Boolean);

// ───────── 로그인 · 초대 ─────────
async function postSession(req, env, url) {
  const body = await readJson(req);
  const user = await identify(body, env, url);
  const role = await roleOf(env, user.email);
  if (!role) throw new HttpError(403, '아직 팀에 없는 계정입니다. 받은 초대 코드를 넣어 주십시오.', { code: 'NEED_INVITE', email: user.email });
  if (role === 'member' && (await appApi.memberWebClosed(env))) throw new HttpError(403, APP_ONLY, { code: 'APP_ONLY' });
  let rev = { canViewRevenue: role === 'owner' };
  if (role === 'member') {
    if (user.name) await env.DB.prepare('UPDATE members SET name = ? WHERE email = ?').bind(user.name, user.email).run();
    rev = await memberRevenueOf(env, user.email);
  }
  const cookie = await startSession(env, url, user.email);
  return json({ me: meView({ email: user.email, role, ...rev }, env) }, 200, { 'Set-Cookie': cookie });
}

async function postJoin(req, env, url) {
  const body = await readJson(req);
  const user = await identify(body, env, url);
  const existing = await roleOf(env, user.email);
  if (existing) return postSession(new Request(req.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env, url);

  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const fails = await env.DB.prepare('SELECT COUNT(*) AS n FROM join_failures WHERE email = ? AND at > ?').bind(user.email, hourAgo).first();
  if ((fails?.n || 0) >= MAX_JOIN_FAILURES) throw new HttpError(429, '초대 코드를 너무 많이 틀렸습니다. 한 시간 뒤에 다시 해 주십시오.');

  const code = normalizeCode(body.code);
  const inv = code.length === 8 ? await env.DB.prepare('SELECT * FROM invites WHERE code = ?').bind(code).first() : null;
  const bad = !inv || inv.used_by || inv.expires_at < nowIso() || (inv.for_email && inv.for_email !== user.email);
  if (bad) {
    await env.DB.prepare('INSERT INTO join_failures (email, at) VALUES (?, ?)').bind(user.email, nowIso()).run();
    throw new HttpError(400, '초대 코드가 맞지 않거나, 이미 쓰였거나, 기한이 지났습니다. 관리자에게 확인해 주십시오.');
  }

  const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM members').first();
  if ((count?.n || 0) >= maxMembers(env)) throw new HttpError(409, '팀 자리가 다 찼습니다. 관리자에게 문의해 주십시오.');

  // 같은 코드를 두 사람이 동시에 쓰지 못하게 '아직 안 쓴 것만' 바꾼다
  const claim = await env.DB.prepare('UPDATE invites SET used_by = ?, used_at = ? WHERE code = ? AND used_by IS NULL')
    .bind(user.email, nowIso(), code)
    .run();
  if (!claim.meta?.changes) throw new HttpError(400, '이 초대 코드는 방금 다른 사람이 썼습니다.');

  // 초대 코드에 '수입 보기'를 켰으면 들어오자마자 수입을 볼 수 있다
  const canViewRevenue = !!inv.can_view_revenue;
  await env.DB.prepare('INSERT INTO members (email, name, joined_at, invite_code, can_view_revenue) VALUES (?, ?, ?, ?, ?)')
    .bind(user.email, user.name || '', nowIso(), code, canViewRevenue ? 1 : 0)
    .run();
  // 초대 코드에 고른 앱을 볼 수 있게 한다(그사이 지워진 앱은 뺀다). 수입 보기를 켰으면 그 앱들의 수입도 켠다
  const known = await registeredApps(env);
  const grant = splitList(inv.app_list).filter((p) => known.has(p));
  if (grant.length) await setMemberApps(env, user.email, grant);
  if (grant.length && canViewRevenue) await setMemberRevenue(env, user.email, grant);
  await env.DB.prepare('DELETE FROM join_failures WHERE email = ?').bind(user.email).run();
  const cookie = await startSession(env, url, user.email);
  const rev = await memberRevenueOf(env, user.email);
  return json({ me: meView({ email: user.email, role: 'member', ...rev }, env), joined: true }, 200, { 'Set-Cookie': cookie });
}

async function postLogout(req, env, url) {
  const token = readCookie(req);
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256hex(token)).run();
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', url, 0) });
}

// ───────── 팀 관리(주인만) ─────────
function requireOwner(me) {
  if (me.role !== 'owner') throw new HttpError(403, '관리자만 할 수 있습니다.');
}

async function activeInviteCount(env) {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM invites WHERE used_by IS NULL AND expires_at > ?').bind(nowIso()).first();
  return r?.n || 0;
}

async function getTeam(env) {
  const members = (await env.DB.prepare('SELECT email, name, joined_at, can_view_revenue FROM members ORDER BY joined_at').all()).results;
  const apps = (await env.DB.prepare('SELECT package_name, display_name FROM apps ORDER BY added_at').all()).results;
  const grants = (await env.DB.prepare('SELECT email, package_name FROM member_apps').all()).results;
  const revGrants = (await env.DB.prepare('SELECT email, package_name FROM member_revenue').all()).results;
  const appsOf = (email) => grants.filter((g) => g.email === email).map((g) => g.package_name);
  // 수입은 볼 수 있는 앱 가운데 켠 것만
  const revenueOf = (email) => revGrants.filter((g) => g.email === email && appsOf(email).includes(g.package_name)).map((g) => g.package_name);
  const invites = (
    await env.DB.prepare('SELECT * FROM invites ORDER BY created_at DESC LIMIT 30').all()
  ).results.map((i) => {
    // 쓴 코드는 그 사람이 아직 팀에 있으면 지금 권한(나중에 더한 앱·바뀐 수입 보기)을 보여 준다
    const member = i.used_by ? members.find((m) => m.email === i.used_by) : null;
    return {
      code: formatCode(i.code),
      note: i.note,
      forEmail: i.for_email || '',
      createdAt: i.created_at,
      expiresAt: i.expires_at,
      usedBy: i.used_by || '',
      usedAt: i.used_at || '',
      status: i.used_by ? 'used' : i.expires_at < nowIso() ? 'expired' : 'active',
      apps: member ? appsOf(member.email) : splitList(i.app_list),
      canViewRevenue: member ? revenueOf(member.email).length > 0 : !!i.can_view_revenue,
      current: !!member,
    };
  });
  const active = invites.filter((i) => i.status === 'active').length;
  return {
    owner: ownerEmail(env),
    max: maxMembers(env),
    seatsLeft: Math.max(0, maxMembers(env) - members.length - active),
    apps: apps.map((a) => ({ packageName: a.package_name, displayName: a.display_name })),
    members: members.map((m) => ({
      email: m.email,
      name: m.name,
      joinedAt: m.joined_at,
      canViewRevenue: revenueOf(m.email).length > 0,
      apps: appsOf(m.email),
      revenueApps: revenueOf(m.email),
    })),
    invites,
  };
}

async function postInvite(req, env) {
  const body = await readJson(req);
  const forEmail = str(body.forEmail, 200).toLowerCase();
  if (forEmail && !isEmail(forEmail)) throw new HttpError(400, '받는 사람 이메일 형식이 아닙니다.');
  const members = (await env.DB.prepare('SELECT COUNT(*) AS n FROM members').first())?.n || 0;
  if (members + (await activeInviteCount(env)) >= maxMembers(env)) {
    throw new HttpError(409, `자리가 없습니다. 관리자 외 ${maxMembers(env)}명까지입니다. 쓰지 않은 초대 코드를 지우거나 멤버를 내보낸 뒤 다시 만들어 주십시오.`);
  }
  const apps = body.apps === undefined ? [] : await cleanAppList(env, body.apps);
  const canViewRevenue = body.canViewRevenue === true;
  let code = newInviteCode();
  for (let i = 0; i < 3 && (await env.DB.prepare('SELECT code FROM invites WHERE code = ?').bind(code).first()); i++) code = newInviteCode();
  const expiresAt = isoAfterDays(INVITE_DAYS);
  await env.DB.prepare('INSERT INTO invites (code, note, for_email, created_at, expires_at, app_list, can_view_revenue) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(code, str(body.note, 80), forEmail || null, nowIso(), expiresAt, apps.join(','), canViewRevenue ? 1 : 0)
    .run();
  return json({ code: formatCode(code), expiresAt, forEmail, apps, canViewRevenue });
}

// ───────── Play 데이터 ─────────
function settle(p) {
  return p.status === 'fulfilled' ? { data: p.value } : { error: p.reason?.message || String(p.reason) };
}

async function fetchPlay(env, pkg) {
  if (env.PLAY_SOURCE === 'demo') {
    const ws = makeDemoWorkspace();
    const c = ws.cache[pkg] || ws.cache[ws.apps[0].packageName];
    return { tracks: { data: c.tracks.data }, reviews: { data: c.reviews.data }, vitals: { data: c.vitals.data } };
  }
  const token = await serviceAccountToken(env);
  const r = await Promise.allSettled([play.getTracks(token, pkg), play.getReviews(token, pkg), play.getVitals(token, pkg)]);
  return { tracks: settle(r[0]), reviews: settle(r[1]), vitals: settle(r[2]) };
}

async function loadCache(env, pkg) {
  const rows = (await env.DB.prepare('SELECT kind, data, error, fetched_at FROM play_cache WHERE package_name = ?').bind(pkg).all()).results;
  const out = {};
  for (const r of rows) out[r.kind] = { data: r.data ? JSON.parse(r.data) : null, error: r.error || '', fetchedAt: r.fetched_at };
  return out;
}

/**
 * 앱 아이콘(play_cache 의 kind 'icon'). 있는 아이콘은 7일 동안 그대로 쓴다.
 * 아이콘이 없었거나 못 가져왔으면 부를 때마다 다시 묻는다. 부르는 곳은 기록이 아예 없을 때(홈 목록)와
 * 실제로 새로 가져올 때(새로 가져오기·3시간마다 정기 작업)뿐이라 자주 묻지 않는다.
 * 실패해도 화면은 첫 글자로 대신한다.
 */
async function ensureIcon(env, pkg, cache) {
  const c = cache.icon;
  const age = c ? Date.now() - (Date.parse(c.fetchedAt) || 0) : Infinity;
  const hasIcon = !c?.error && !!c?.data?.url;
  if (hasIcon && age < ICON_TTL_MS) return c;
  let data = c?.data ?? null;
  let error = null;
  try {
    const url = env.PLAY_SOURCE === 'demo' ? demoIcon(pkg) : await play.getIcon(await serviceAccountToken(env), pkg);
    data = { url: /^https:\/\/|^\/icons\//.test(url) ? url : '' };
  } catch (e) {
    error = e.message;
  }
  const at = nowIso();
  await env.DB.prepare(
    'INSERT INTO play_cache (package_name, kind, data, error, fetched_at) VALUES (?, ?, ?, ?, ?) ' +
      'ON CONFLICT(package_name, kind) DO UPDATE SET data = excluded.data, error = excluded.error, fetched_at = excluded.fetched_at',
  )
    .bind(pkg, 'icon', data == null ? null : JSON.stringify(data), error, at)
    .run();
  return { data, error: error || '', fetchedAt: at };
}

export async function refreshApp(env, pkg, { force = false } = {}) {
  const old = await loadCache(env, pkg);
  const last = Math.max(0, ...KINDS.map((k) => Date.parse(old[k]?.fetchedAt || 0) || 0));
  if (!force && Date.now() - last < REFRESH_GAP_MS) return { throttled: true };

  let result;
  try {
    result = await fetchPlay(env, pkg);
  } catch (e) {
    result = Object.fromEntries(KINDS.map((k) => [k, { error: e.message }]));
  }
  // 리뷰는 API 가 최근 일주일 것만 주므로 전에 받은 것과 합쳐 쌓는다
  if (result.reviews.data) {
    const map = new Map((old.reviews?.data || []).map((r) => [r.id, r]));
    for (const r of result.reviews.data) map.set(r.id, r);
    result.reviews.data = [...map.values()].sort((a, b) => (b.modified || '').localeCompare(a.modified || '')).slice(0, 500);
  }
  const at = nowIso();
  for (const kind of KINDS) {
    const r = result[kind];
    // 실패하면 전에 받은 값은 남겨 두고 오류만 적는다
    const data = r.data !== undefined ? r.data : (old[kind]?.data ?? null);
    await env.DB.prepare(
      'INSERT INTO play_cache (package_name, kind, data, error, fetched_at) VALUES (?, ?, ?, ?, ?) ' +
        'ON CONFLICT(package_name, kind) DO UPDATE SET data = excluded.data, error = excluded.error, fetched_at = excluded.fetched_at',
    )
      .bind(pkg, kind, data == null ? null : JSON.stringify(data), r.error || null, at)
      .run();
  }
  await ensureIcon(env, pkg, old).catch((e) => console.error('아이콘 저장 실패:', e.message));
  // 새 리뷰·비정상 종료가 있으면 알린다(처음 받은 자료는 기준으로만 삼는다)
  await notifyFound(env, async () => {
    const found = [...reviewEvents({ pkg }, old.reviews?.data, result.reviews.data), ...crashEvents({ pkg }, old.vitals?.data, result.vitals.data)];
    if (!found.length) return [];
    const name = (await env.DB.prepare('SELECT display_name FROM apps WHERE package_name = ?').bind(pkg).first())?.display_name || pkg;
    return found.map((e) => ({ ...e, app: name }));
  });
  return { throttled: false };
}

/** 새로 생긴 일을 찾아 알린다. 찾기·보내기가 실패해도 본래 일(자료 받기)은 멈추지 않는다 */
async function notifyFound(env, find) {
  try {
    const events = await find();
    if (events.length) await deliver(env, events);
  } catch (e) {
    console.error('알림 실패:', e.message);
  }
}

function playSummary(cache) {
  const tracks = summarizeTracks(cache.tracks?.data);
  const lastOf = (a) => (a && a.length ? a[a.length - 1] : null);
  const crash = lastOf(cache.vitals?.data?.crash);
  const anr = lastOf(cache.vitals?.data?.anr);
  const fetched = KINDS.map((k) => cache[k]?.fetchedAt).filter(Boolean).sort();
  return {
    tracks,
    crashRate: crash?.userPerceivedCrashRate ?? null,
    anrRate: anr?.userPerceivedAnrRate ?? null,
    reviewCount: cache.reviews?.data?.length || 0,
    fetchedAt: fetched[fetched.length - 1] || '',
    hasError: KINDS.some((k) => cache[k]?.error),
  };
}

const testerView = (t) => ({
  id: t.id,
  name: t.name,
  email: t.email,
  optedInDate: t.opted_in_date,
  leftDate: t.left_date,
  note: t.note,
  updatedBy: t.updated_by,
  updatedAt: t.updated_at,
});

/** 주인만 보는 앱(wrangler.toml 의 OWNER_ONLY_APPS, 쉼표로 나눔). 등록해도 팀원에게 자동으로 보이지 않는다 */
function ownerOnlyApps(env) {
  return new Set(String(env.OWNER_ONLY_APPS || '').split(',').map((s) => s.trim()).filter(Boolean));
}

// ───────── 홈의 '수입' 칸: 볼 수 있는 앱 전체의 수입 ─────────
const MONTH_RE = /^\d{4}-\d{2}$/;
const INCOME_TYPES = ['inapp', 'subscription', 'paidapp']; // 판매 보고서 상품 종류(인앱·구독·유료 앱), 광고는 'ads'
const round2 = (x) => Math.round(Number(x || 0) * 100) / 100;

/** 통화별 합계. 원화를 먼저, 그다음은 큰 금액부터 */
function currencyTotals(lines) {
  const m = new Map();
  for (const l of lines) m.set(l.currency, round2((m.get(l.currency) || 0) + l.amount));
  return [...m]
    .map(([currency, amount]) => ({ currency, amount }))
    .sort((a, b) => (b.currency === 'KRW') - (a.currency === 'KRW') || b.amount - a.amount);
}

/** 이 사람이 볼 수 있는 등록 앱(주인은 모두, 팀원은 허락받은 앱만) */
async function visibleAppRows(env, me) {
  const allowed = await allowedApps(env, me);
  return (await env.DB.prepare('SELECT package_name, display_name FROM apps ORDER BY added_at').all()).results.filter(
    (a) => !allowed || allowed.has(a.package_name),
  );
}

/**
 * 고른 달의 수입을 항목(인앱·구독·유료 앱·광고)마다 앱별로 나눠 준다. 통화가 다르면 더하지 않는다(환율을 모름).
 * 실수령(수익 보고서)은 고른 달 또는 그 앞에서 가장 최근 달 것을 따로 준다.
 * 주인 전용 앱(바로링크 등)은 팀원에게 허락되지 않으므로 팀원 응답에는 처음부터 들어가지 않는다.
 */
async function incomeOverview(env, me, wantMonth) {
  const owner = me.role === 'owner';
  const owned = ownerOnlyApps(env);
  // 팀원은 볼 수 있는 앱 가운데 수입까지 켠 앱만
  const rev = await revenueApps(env, me);
  const appRows = (await visibleAppRows(env, me)).filter((a) => !rev || rev.has(a.package_name));
  const names = new Map(appRows.map((a) => [a.package_name, a.display_name]));
  const pkgs = appRows.map((a) => a.package_name);
  if (!pkgs.length) return { months: [], month: '', totals: [], items: [], earnings: { month: '', totals: [], apps: [] } };
  const ph = pkgs.map(() => '?').join(', ');
  const all = async (sql, ...binds) => (await env.DB.prepare(sql).bind(...binds).all()).results;
  const months = (
    await all(
      `SELECT DISTINCT substr(date, 1, 7) AS m FROM revenue_daily WHERE package_name IN (${ph}) UNION SELECT DISTINCT substr(date, 1, 7) AS m FROM admob_daily WHERE package_name IN (${ph}) ORDER BY m DESC`,
      ...pkgs,
      ...pkgs,
    )
  ).map((r) => r.m);
  const month = MONTH_RE.test(wantMonth || '') && months.includes(wantMonth) ? wantMonth : months[0] || '';
  const line = (pkg, currency, amount, extra = {}) => ({ pkg, name: names.get(pkg) || pkg, currency, amount: round2(amount), ownerOnly: owner && owned.has(pkg), ...extra });
  const item = (key, apps) => {
    apps.sort((a, b) => b.amount - a.amount);
    return { key, totals: currencyTotals(apps), apps };
  };

  const items = [];
  if (month) {
    const sales = await all(
      `SELECT package_name, type, currency, SUM(amount) AS amount, SUM(count) AS count FROM revenue_products WHERE month = ? AND package_name IN (${ph}) GROUP BY package_name, type, currency`,
      month,
      ...pkgs,
    );
    const types = [...new Set([...INCOME_TYPES, ...sales.map((r) => r.type)])];
    for (const t of types) {
      const rows = sales.filter((r) => r.type === t);
      if (rows.length) items.push(item(t, rows.map((r) => line(r.package_name, r.currency, r.amount, { count: r.count }))));
    }
    const ads = await all(
      `SELECT package_name, currency, SUM(earnings) AS amount FROM admob_daily WHERE substr(date, 1, 7) = ? AND package_name IN (${ph}) GROUP BY package_name, currency`,
      month,
      ...pkgs,
    );
    if (ads.length) items.push(item('ads', ads.map((r) => line(r.package_name, r.currency, r.amount))));
  }

  const earnMonth = (
    await env.DB.prepare(`SELECT MAX(month) AS m FROM revenue_monthly WHERE package_name IN (${ph})${month ? ' AND month <= ?' : ''}`)
      .bind(...pkgs, ...(month ? [month] : []))
      .first()
  )?.m;
  const earnApps = earnMonth
    ? (await all(`SELECT package_name, currency, net FROM revenue_monthly WHERE month = ? AND package_name IN (${ph})`, earnMonth, ...pkgs))
        .map((r) => line(r.package_name, r.currency, r.net))
        .sort((a, b) => b.amount - a.amount)
    : [];
  return {
    months,
    month,
    totals: currencyTotals(items.flatMap((i) => i.totals)),
    items,
    earnings: { month: earnMonth || '', totals: currencyTotals(earnApps), apps: earnApps },
  };
}

// ───────── 홈의 '지출' 칸: 팀 지출 장부 ─────────
const todayKst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);

// 내역 줄은 detail 칸에 [{ name, amount }] JSON 으로 담는다(amount 가 null 이면 금액 없는 줄).
const ITEM_MAX = 20;
function parseItems(text) {
  if (!text) return [];
  try {
    const v = JSON.parse(text);
    if (Array.isArray(v)) return v.map((x) => ({ name: String(x?.name ?? ''), amount: Number.isInteger(x?.amount) ? x.amount : null })).filter((x) => x.name);
  } catch {}
  return [{ name: String(text), amount: null }]; // 예전처럼 글로 적힌 내역은 금액 없는 한 줄로
}
function cleanItems(list) {
  if (list == null) return [];
  if (!Array.isArray(list)) throw new HttpError(400, '내역 모양이 맞지 않습니다.');
  const out = [];
  for (const x of list) {
    const name = str(x?.name, 300);
    const blank = x?.amount == null || String(x.amount).trim() === '';
    const amount = blank ? null : Number(x.amount);
    if (!name && blank) continue; // 빈 줄은 버린다
    if (!name) throw new HttpError(400, '금액만 있는 내역 줄이 있습니다. 내역 이름을 넣어 주십시오.');
    if (!blank && (!Number.isInteger(amount) || amount < 0 || amount > 1e9)) throw new HttpError(400, '내역 금액은 0원부터 10억 원까지 원 단위 숫자로 넣어 주십시오.');
    out.push({ name, amount });
  }
  if (out.length > ITEM_MAX) throw new HttpError(400, `내역은 ${ITEM_MAX}줄까지 넣을 수 있습니다.`);
  return out;
}

function expenseView(r, owned) {
  const apps = splitList(r.apps);
  return {
    id: r.id,
    date: r.date,
    title: r.title,
    items: parseItems(r.detail),
    amount: r.amount,
    method: r.method,
    apps,
    settled: !!r.settled_at,
    settledAt: r.settled_at || '',
    ownerOnly: apps.some((p) => owned.has(p)), // 주인 전용 앱이 들어간 지출: 주인만 보고, 팀 합계·정산에 넣지 않는다
  };
}

async function cleanExpense(env, b) {
  const date = str(b.date, 10);
  if (!DATE_RE.test(date)) throw new HttpError(400, '날짜는 2026-12-07 모양으로 넣어 주십시오.');
  const title = str(b.title, 60);
  if (!title) throw new HttpError(400, '항목 이름을 넣어 주십시오.');
  const items = cleanItems(b.items);
  // 금액이 있는 내역 줄이 있으면 지출 금액은 그 합계, 없으면 보낸 금액
  const priced = items.filter((x) => x.amount != null);
  const amount = priced.length ? priced.reduce((sum, x) => sum + x.amount, 0) : Number(b.amount);
  if (!Number.isInteger(amount) || amount < 0 || amount > 1e9) throw new HttpError(400, '금액은 0원부터 10억 원까지 원 단위 숫자로 넣어 주십시오.');
  const apps = await cleanAppList(env, b.apps ?? []);
  return { date, title, detail: items.length ? JSON.stringify(items) : '', amount, method: str(b.method, 30), apps };
}

/**
 * 장부 전체와 요약.
 * - 팀원은 수입 보기가 켜져 있어야 보고, 공통 지출과 자기가 볼 수 있는 앱의 지출만 본다(주인 전용 앱 지출은 빠짐).
 * - 총 지출·1인당은 정산 전인 팀 지출만 센다(정산 완료·주인 전용 지출은 뺀다). 사람 수 = 팀원 + 주인.
 * - 지출 내역(앱별·공통)은 정산과 상관없이 모두 센다. 여러 앱 몫인 지출은 똑같이 나눈다.
 */
async function expenseBook(env, me) {
  const owner = me.role === 'owner';
  const owned = ownerOnlyApps(env);
  const allowed = await allowedApps(env, me);
  const appRows = await visibleAppRows(env, me);
  const names = new Map((await env.DB.prepare('SELECT package_name, display_name FROM apps').all()).results.map((a) => [a.package_name, a.display_name]));
  const rows = (await env.DB.prepare('SELECT * FROM expenses ORDER BY date DESC, id DESC').all()).results;
  const entries = rows.map((r) => expenseView(r, owned)).filter((e) => owner || (!e.ownerOnly && e.apps.every((p) => allowed.has(p))));
  const people = 1 + Number((await env.DB.prepare('SELECT COUNT(*) AS n FROM members').first())?.n || 0);
  let total = 0;
  let settledTotal = 0;
  let common = 0;
  let ownerOnlyTotal = 0;
  const byApp = new Map();
  for (const e of entries) {
    if (e.ownerOnly) ownerOnlyTotal += e.amount;
    else if (e.settled) settledTotal += e.amount;
    else total += e.amount;
    if (!e.apps.length) common += e.amount;
    for (const p of e.apps) byApp.set(p, (byApp.get(p) || 0) + e.amount / e.apps.length);
  }
  return {
    entries,
    summary: {
      total,
      perPerson: Math.round(total / people),
      people,
      settledTotal,
      common,
      byApp: [...byApp]
        .map(([pkg, amount]) => ({ pkg, name: names.get(pkg) || pkg, amount: Math.round(amount), ownerOnly: owned.has(pkg) }))
        .sort((a, b) => b.amount - a.amount),
      ...(owner ? { ownerOnlyTotal } : {}),
    },
    // 지출을 적을 때 고르는 앱 목록(주인), 앱 이름 찾기
    apps: appRows.map((a) => ({ pkg: a.package_name, name: a.display_name, ownerOnly: owner && owned.has(a.package_name) })),
  };
}

async function expenseById(env, id) {
  const r = await env.DB.prepare('SELECT * FROM expenses WHERE id = ?').bind(id).first();
  return r ? expenseView(r, ownerOnlyApps(env)) : null;
}

async function getApp(env, pkg) {
  const app = await env.DB.prepare('SELECT * FROM apps WHERE package_name = ?').bind(pkg).first();
  if (!app) throw new HttpError(404, '등록되지 않은 앱입니다.');
  return app;
}

async function appDetail(env, pkg, me) {
  const app = await getApp(env, pkg);
  const testers = (await env.DB.prepare('SELECT * FROM testers WHERE package_name = ? ORDER BY opted_in_date, name').bind(pkg).all()).results;
  const notes = (await env.DB.prepare('SELECT * FROM notes WHERE package_name = ? ORDER BY date DESC, created_at DESC').bind(pkg).all()).results;
  return {
    app: {
      packageName: app.package_name,
      displayName: app.display_name,
      rule: { required: app.rule_required, days: app.rule_days },
      contentRating: app.content_rating || '',
    },
    testers: testers.map(testerView).sort(compareTesters),
    notes: notes.map((n) => ({ id: n.id, date: n.date, text: n.text, author: n.author, createdAt: n.created_at })),
    play: await loadCache(env, pkg),
    // 요약 탭의 수입 칸: 수입을 볼 수 있는 사람에게만
    ...(me && meView(me, env).canViewRevenue && (await canSeeRevenue(env, me, pkg)) ? { revenue: await revenueSummary(env.DB, pkg) } : {}),
  };
}

async function listAppsWithSummary(env, me) {
  const rev = meView(me, env).canViewRevenue ? await revenueApps(env, me) : new Set();
  const showRevenue = (pkg) => !rev || rev.has(pkg);
  const allowed = await allowedApps(env, me);
  const apps = (await env.DB.prepare('SELECT * FROM apps ORDER BY added_at').all()).results.filter((a) => !allowed || allowed.has(a.package_name));
  const out = [];
  for (const a of apps) {
    const testers = (await env.DB.prepare('SELECT opted_in_date, left_date FROM testers WHERE package_name = ?').bind(a.package_name).all()).results;
    const cache = await loadCache(env, a.package_name);
    // 아이콘을 아직 한 번도 안 가져온 앱은 처음 한 번만 여기서 가져온다
    const icon = cache.icon || (await ensureIcon(env, a.package_name, cache).catch(() => null));
    out.push({
      packageName: a.package_name,
      displayName: a.display_name,
      rule: { required: a.rule_required, days: a.rule_days },
      contentRating: a.content_rating || '',
      testers: testers.map((t) => ({ optedInDate: t.opted_in_date, leftDate: t.left_date })),
      iconUrl: icon?.data?.url || '',
      summary: playSummary(cache),
      ...(showRevenue(a.package_name) ? { revenue: await revenueSummary(env.DB, a.package_name) } : {}),
    });
  }
  return out;
}

async function addTester(env, pkg, t, me) {
  const name = str(t.name, 80);
  const email = str(t.email, 200);
  if (!name && !email) throw new HttpError(400, '이름이나 이메일 가운데 하나는 넣어 주십시오.');
  await env.DB.prepare(
    'INSERT INTO testers (id, package_name, name, email, opted_in_date, left_date, note, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(crypto.randomUUID(), pkg, name, email, date(t.optedInDate), date(t.leftDate, { optional: true }), str(t.note, 500), me.email, nowIso())
    .run();
}

async function seedDemoManual(env, pkg, me) {
  const ws = makeDemoWorkspace();
  const m = ws.manual[pkg];
  if (!m) return;
  for (const t of m.testers) await addTester(env, pkg, t, me);
  for (const n of m.notes) {
    await env.DB.prepare('INSERT INTO notes (id, package_name, date, text, author, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), pkg, n.date, n.text, me.email, nowIso())
      .run();
  }
}

// ───────── 수입 ─────────
const REVENUE_GAP_MS = 2 * 60 * 1000;

function revenueConfigured(env) {
  return env.PLAY_SOURCE === 'demo' || !!env.PLAY_REPORTS_BUCKET;
}

export async function runRevenueSync(env) {
  if (!revenueConfigured(env)) return { skipped: true };
  await setMeta(env.DB, 'revenue_tried_at', nowIso());
  try {
    const source = env.PLAY_SOURCE === 'demo' ? demoRevenueSource() : gcsSource(await serviceAccountToken(env), env.PLAY_REPORTS_BUCKET);
    // 한 번에 6묶음까지만 읽는다. 남으면 정기 작업이 10분 뒤에 이어서 읽는다
    // (Cloudflare 무료 요금제는 한 번 실행에 바깥 요청·DB 질의가 50개까지라 여러 번 이어 읽으면 넘칠 수 있다)
    const r = await syncRevenue(env.DB, source);
    await setMeta(env.DB, 'revenue_synced_at', nowIso());
    await setMeta(env.DB, 'revenue_error', '');
    await setMeta(env.DB, 'revenue_pending', r.pending);
    if (!r.pending) await notifyFound(env, () => salesCheck(env)); // 보고서를 다 읽었으면 새 매출을 알린다
    return r;
  } catch (e) {
    await setMeta(env.DB, 'revenue_error', e.message);
    throw e;
  }
}

/** 애드몹 광고 수입을 새로 받는다. 실패하면 오류를 상태에 적고 던진다. */
export async function runAdmobSync(env) {
  if (!admobConfigured(env)) return { skipped: true };
  await setMeta(env.DB, 'admob_tried_at', nowIso());
  try {
    const source = env.PLAY_SOURCE === 'demo' ? demoAdmobSource() : admobSource(await admobAccessToken(env));
    const r = await syncAdmob(env.DB, source);
    await setMeta(env.DB, 'admob_synced_at', nowIso());
    await setMeta(env.DB, 'admob_error', '');
    await notifyFound(env, () => admobCheck(env, todayKst()));
    return r;
  } catch (e) {
    await setMeta(env.DB, 'admob_error', e.message);
    throw e;
  }
}

async function revenueStatus(env) {
  return {
    configured: revenueConfigured(env),
    syncedAt: (await getMeta(env.DB, 'revenue_synced_at')) || '',
    triedAt: (await getMeta(env.DB, 'revenue_tried_at')) || '',
    error: (await getMeta(env.DB, 'revenue_error')) || '',
    pending: Number((await getMeta(env.DB, 'revenue_pending')) || 0),
    admob: {
      configured: admobConfigured(env),
      syncedAt: (await getMeta(env.DB, 'admob_synced_at')) || '',
      error: (await getMeta(env.DB, 'admob_error')) || '',
    },
  };
}

// ───────── 푸시 알림(기기마다 켜고 끈다) ─────────
function cleanKinds(list) {
  if (!Array.isArray(list)) throw new HttpError(400, '알림 종류는 배열로 보내 주십시오.');
  return PUSH_KINDS.filter((k) => list.includes(k));
}

function keyLength(s) {
  try {
    return b64urlBytes(s).length;
  } catch {
    return 0;
  }
}

async function handlePush(req, env, me, path, method) {
  const vapid = readVapid(env);
  if (path === '/push/config' && method === 'GET') return json({ ready: !!vapid, publicKey: vapid?.publicKey || '', kinds: PUSH_KINDS });
  if (method !== 'POST') throw new HttpError(404, '없는 주소입니다.');
  if (!vapid) throw new HttpError(503, '알림 기능이 아직 준비되지 않았습니다. 관리자에게 알려 주십시오.');
  const body = await readJson(req);
  const endpoint = str(body.endpoint ?? body.subscription?.endpoint, 1000);
  if (!pushEndpointOk(endpoint)) throw new HttpError(400, '알림 받을 기기 주소가 올바르지 않습니다.');
  const kinds = body.kinds === undefined ? null : cleanKinds(body.kinds);
  const mine = await env.DB.prepare('SELECT endpoint, p256dh, auth, kinds FROM push_subs WHERE endpoint = ? AND email = ?').bind(endpoint, me.email).first();

  if (path === '/push/device') return json({ subscribed: !!mine, kinds: mine ? splitList(mine.kinds) : [] });
  if (path === '/push/subscribe') {
    const p256dh = str(body.subscription?.keys?.p256dh, 200);
    const auth = str(body.subscription?.keys?.auth, 100);
    if (keyLength(p256dh) !== 65 || keyLength(auth) !== 16) throw new HttpError(400, '기기 키 모양이 올바르지 않습니다.');
    const list = kinds || (mine ? splitList(mine.kinds) : PUSH_KINDS);
    await env.DB.prepare(
      'INSERT INTO push_subs (endpoint, email, p256dh, auth, kinds, created_at) VALUES (?, ?, ?, ?, ?, ?) ' +
        'ON CONFLICT(endpoint) DO UPDATE SET email = excluded.email, p256dh = excluded.p256dh, auth = excluded.auth, kinds = excluded.kinds, fails = 0',
    )
      .bind(endpoint, me.email, p256dh, auth, list.join(','), nowIso())
      .run();
    // 한 사람이 기기 10개까지: 넘으면 오래된 기기부터 지운다
    await env.DB.prepare('DELETE FROM push_subs WHERE email = ? AND endpoint NOT IN (SELECT endpoint FROM push_subs WHERE email = ? ORDER BY created_at DESC LIMIT ?)')
      .bind(me.email, me.email, PUSH_MAX_DEVICES)
      .run();
    return json({ subscribed: true, kinds: list });
  }
  if (path === '/push/unsubscribe') {
    await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ? AND email = ?').bind(endpoint, me.email).run();
    return json({ subscribed: false, kinds: [] });
  }
  if (!mine) throw new HttpError(404, '이 기기는 알림을 받고 있지 않습니다. 알림을 다시 켜 주십시오.');
  if (path === '/push/kinds') {
    if (!kinds) throw new HttpError(400, '받을 알림 종류를 보내 주십시오.');
    await env.DB.prepare('UPDATE push_subs SET kinds = ? WHERE endpoint = ?').bind(kinds.join(','), endpoint).run();
    return json({ subscribed: true, kinds });
  }
  if (path === '/push/test') {
    const r = await sendPush(mine, { title: '테스트 현황판', body: '시험 알림입니다. 이 기기로 알림이 잘 옵니다.', url: '/#/alerts' }, { vapid, subject: pushSubject(env) });
    if (r.gone) {
      await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(endpoint).run();
      throw new HttpError(410, '이 기기의 알림 구독이 끊겨 있습니다. 알림을 다시 켜 주십시오.');
    }
    if (!r.ok) throw new HttpError(502, `푸시 서버가 알림을 받지 않았습니다(${r.status}).`);
    return json({ ok: true });
  }
  throw new HttpError(404, '없는 주소입니다.');
}

// ───────── 길 찾기 ─────────
const appApi = makeAppApi({
  HttpError,
  json,
  readJson,
  identify,
  roleOf,
  memberRevenueOf,
  devLoginAllowed,
  ownerEmail,
  notifyOwner: (env, message) => notifyOwner(env, message),
  pushKinds: PUSH_KINDS,
});

async function handleApi(req, env) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, '').replace(/\/+$/, '') || '/';
  const method = req.method;

  if (method !== 'GET' && method !== 'HEAD') {
    const origin = req.headers.get('Origin');
    if (origin && origin !== url.origin) throw new HttpError(403, '다른 사이트에서 온 요청은 받지 않습니다.');
  }

  // 로그인 없이 되는 것
  if (path === '/config' && method === 'GET') {
    return json({
      clientId: env.GOOGLE_CLIENT_ID || '',
      devLogin: devLoginAllowed(env, url),
      ...(devLoginAllowed(env, url) ? { devOwner: ownerEmail(env) } : {}),
      ready: !!(env.GOOGLE_CLIENT_ID || devLoginAllowed(env, url)) && !!ownerEmail(env),
    });
  }
  if (path === '/session' && method === 'POST') return postSession(req, env, url);
  if (path === '/join' && method === 'POST') return postJoin(req, env, url);
  if (path === '/logout' && method === 'POST') return postLogout(req, env, url);

  // 테트라이더스 관리자앱 전용(기기 등록·비밀번호·상태). 자료 요청은 아래 currentUser 에서 서명을 확인한다
  if (path.startsWith('/app/')) return appApi.handle(req, env, url, path, method);

  const me = await currentUser(req, env);
  if (!me) throw new HttpError(401, '로그인이 필요합니다.', { code: 'LOGIN' });

  if (path === '/me' && method === 'GET') return json({ me: meView(me, env) });

  // 앱 기기 관리(관리자만): 목록·승인·끊기·지우기, 비밀번호 잠금 풀기
  if (path === '/devices' && method === 'GET') {
    requireOwner(me);
    return json(await appApi.listDevices(env));
  }
  if (path.startsWith('/devices/') || path === '/pins/reset') {
    requireOwner(me);
    const done = await appApi.ownerAction(env, path, method, path === '/pins/reset' ? await readJson(req) : null);
    if (done) return done;
  }
  if (path.startsWith('/push/')) return handlePush(req, env, me, path, method);

  // 팀(주인만)
  if (path === '/team' && method === 'GET') {
    requireOwner(me);
    return json(await getTeam(env));
  }
  if (path === '/invites' && method === 'POST') {
    requireOwner(me);
    return postInvite(req, env);
  }
  let m = path.match(/^\/invites\/([^/]+)$/);
  if (m && method === 'DELETE') {
    requireOwner(me);
    await env.DB.prepare('DELETE FROM invites WHERE code = ? AND used_by IS NULL').bind(normalizeCode(decodeURIComponent(m[1]))).run();
    return json(await getTeam(env));
  }
  m = path.match(/^\/members\/([^/]+)$/);
  if (m && method === 'PATCH') {
    requireOwner(me);
    const body = await readJson(req);
    const email = decodeURIComponent(m[1]).toLowerCase();
    if (!(await env.DB.prepare('SELECT email FROM members WHERE email = ?').bind(email).first())) throw new HttpError(404, '없는 팀원입니다.');
    // 보낸 것만 바꾼다. 수입은 앱마다(revenueApps), 예전 방식 canViewRevenue 는 볼 수 있는 앱 모두 켜기·끄기
    const apps = 'apps' in body ? await cleanAppList(env, body.apps) : null;
    const viewing = apps || (await env.DB.prepare('SELECT package_name FROM member_apps WHERE email = ?').bind(email).all()).results.map((r) => r.package_name);
    let revenue = null;
    if ('revenueApps' in body) {
      revenue = await cleanAppList(env, body.revenueApps);
      if (revenue.some((p) => !viewing.includes(p))) throw new HttpError(400, '보기를 켠 앱만 수입을 켤 수 있습니다.');
    } else if ('canViewRevenue' in body) revenue = body.canViewRevenue === true ? viewing : [];
    if (apps) await setMemberApps(env, email, apps);
    if (revenue) await setMemberRevenue(env, email, revenue);
    return json(await getTeam(env));
  }
  if (m && method === 'DELETE') {
    requireOwner(me);
    const email = decodeURIComponent(m[1]).toLowerCase();
    await env.DB.prepare('DELETE FROM members WHERE email = ?').bind(email).run();
    await env.DB.prepare('DELETE FROM member_apps WHERE email = ?').bind(email).run();
    await env.DB.prepare('DELETE FROM member_revenue WHERE email = ?').bind(email).run();
    await env.DB.prepare('DELETE FROM sessions WHERE email = ?').bind(email).run();
    await env.DB.prepare('DELETE FROM push_subs WHERE email = ?').bind(email).run();
    await env.DB.prepare('DELETE FROM app_devices WHERE email = ?').bind(email).run();
    await env.DB.prepare('DELETE FROM app_pins WHERE email = ?').bind(email).run();
    return json(await getTeam(env));
  }

  // 수입 동기화
  if (path === '/revenue/status' && method === 'GET') {
    requireRevenue(me);
    return json(await revenueStatus(env));
  }
  if (path === '/revenue/sync' && method === 'POST') {
    requireOwner(me);
    if (!revenueConfigured(env) && !admobConfigured(env)) throw new HttpError(400, '재무 보고서 버킷(PLAY_REPORTS_BUCKET)이 설정되지 않았습니다. 안내서의 \'수입 보기 설정\'을 따라 주십시오.');
    const triedAt = async (key) => Date.parse((await getMeta(env.DB, key)) || 0) || 0;
    const tried = Math.max(await triedAt('revenue_tried_at'), await triedAt('admob_tried_at'));
    if (Date.now() - tried < REVENUE_GAP_MS) return json({ ...(await revenueStatus(env)), throttled: true });
    // 재무 보고서와 애드몹은 따로 받는다. 한쪽이 실패해도 다른 쪽은 받고, 오류는 상태에 적혀 있다
    await runRevenueSync(env).catch(() => {});
    await runAdmobSync(env).catch(() => {});
    return json(await revenueStatus(env));
  }

  // 홈의 '수입'·'지출' 칸(주인과 수입 보기가 켜진 팀원만)
  if (path === '/income' && method === 'GET') {
    requireRevenue(me);
    return json({ ...(await incomeOverview(env, me, url.searchParams.get('month'))), status: await revenueStatus(env) });
  }
  if (path === '/expenses' && method === 'GET') {
    requireRevenue(me);
    return json(await expenseBook(env, me));
  }
  if (path === '/expenses' && method === 'POST') {
    requireOwner(me);
    const e = await cleanExpense(env, await readJson(req));
    const at = nowIso();
    const row = await env.DB.prepare(
      'INSERT INTO expenses (date, title, detail, amount, method, apps, settled_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id',
    )
      .bind(e.date, e.title, e.detail, e.amount, e.method, e.apps.join(','), '', at, at)
      .first();
    return json({ entry: await expenseById(env, row.id) });
  }
  if (path === '/expenses/settle-all' && method === 'POST') {
    requireOwner(me);
    // 정산 전인 팀 지출을 모두 정산 완료로(주인 전용 앱 지출은 정산 대상이 아니라 그대로)
    const owned = ownerOnlyApps(env);
    const open = (await env.DB.prepare("SELECT id, apps FROM expenses WHERE settled_at = ''").all()).results.filter((r) => !splitList(r.apps).some((p) => owned.has(p)));
    const day = todayKst();
    const at = nowIso();
    if (open.length) await env.DB.batch(open.map((r) => env.DB.prepare('UPDATE expenses SET settled_at = ?, updated_at = ? WHERE id = ?').bind(day, at, r.id)));
    return json(await expenseBook(env, me));
  }
  m = path.match(/^\/expenses\/(\d+)$/);
  if (m) {
    requireOwner(me);
    const id = Number(m[1]);
    const old = await env.DB.prepare('SELECT * FROM expenses WHERE id = ?').bind(id).first();
    if (!old) throw new HttpError(404, '그 지출을 찾을 수 없습니다.');
    if (method === 'PATCH') {
      // 보낸 칸만 바꾼다(고치기 화면은 모두, '정산 완료' 단추는 settled 만 보낸다)
      const body = await readJson(req);
      const e = await cleanExpense(env, { date: old.date, title: old.title, items: parseItems(old.detail), amount: old.amount, method: old.method, apps: splitList(old.apps), ...body });
      const settledAt = 'settled' in body ? (body.settled ? old.settled_at || todayKst() : '') : old.settled_at;
      await env.DB.prepare('UPDATE expenses SET date = ?, title = ?, detail = ?, amount = ?, method = ?, apps = ?, settled_at = ?, updated_at = ? WHERE id = ?')
        .bind(e.date, e.title, e.detail, e.amount, e.method, e.apps.join(','), settledAt, nowIso(), id)
        .run();
      return json({ entry: await expenseById(env, id) });
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM expenses WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
  }

  // 앱
  if (path === '/apps' && method === 'GET') return json({ apps: await listAppsWithSummary(env, me) });
  if (path === '/play-apps' && method === 'GET') {
    requireOwner(me);
    if (env.PLAY_SOURCE === 'demo') return json({ apps: makeDemoWorkspace().apps });
    try {
      return json({ apps: await play.listApps(await serviceAccountToken(env)) });
    } catch (e) {
      throw new HttpError(502, e.message);
    }
  }
  if (path === '/apps' && method === 'POST') {
    requireOwner(me);
    const body = await readJson(req);
    const pkg = str(body.packageName, 200);
    if (!PKG_RE.test(pkg)) throw new HttpError(400, '패키지 이름이 올바르지 않습니다. 예: com.example.myapp');
    const exists = await env.DB.prepare('SELECT package_name FROM apps WHERE package_name = ?').bind(pkg).first();
    if (exists) throw new HttpError(409, '이미 등록된 앱입니다.');
    await env.DB.prepare('INSERT INTO apps (package_name, display_name, added_by, added_at) VALUES (?, ?, ?, ?)')
      .bind(pkg, str(body.displayName, 80) || pkg, me.email, nowIso())
      .run();
    // 새로 등록한 앱은 팀원 모두에게 바로 보이게 한다. 주인 전용 앱(OWNER_ONLY_APPS)만 뺀다.
    // 수입은 앱마다 따로 켜므로, 새 앱의 수입은 꺼진 채로 시작한다(주인이 팀 화면에서 켠다).
    if (!ownerOnlyApps(env).has(pkg)) {
      await env.DB.prepare('INSERT OR IGNORE INTO member_apps (email, package_name, granted_at) SELECT email, ?, ? FROM members')
        .bind(pkg, nowIso())
        .run();
    }
    if (env.PLAY_SOURCE === 'demo') await seedDemoManual(env, pkg, me);
    await refreshApp(env, pkg, { force: true });
    if (!(await getMeta(env.DB, 'revenue_synced_at'))) await runRevenueSync(env).catch(() => {});
    if (!(await getMeta(env.DB, 'admob_synced_at'))) await runAdmobSync(env).catch(() => {});
    return json(await appDetail(env, pkg, me));
  }

  m = path.match(/^\/apps\/([^/]+)(\/.*)?$/);
  if (m) {
    const pkg = decodeURIComponent(m[1]);
    const sub = m[2] || '';
    // 팀원은 허락받은 앱만(등록 여부보다 먼저 확인해서, 허락받지 않은 앱이 있는지도 알 수 없게)
    await requireAppAccess(env, me, pkg);
    await getApp(env, pkg);

    if (sub === '' && method === 'GET') return json(await appDetail(env, pkg, me));
    if (sub === '' && method === 'DELETE') {
      requireOwner(me);
      for (const t of ['apps', 'play_cache', 'testers', 'notes', 'member_apps', 'member_revenue']) {
        await env.DB.prepare(`DELETE FROM ${t} WHERE package_name = ?`).bind(pkg).run();
      }
      return json({ ok: true });
    }
    if (sub === '/revenue' && method === 'GET') {
      await requireRevenueFor(env, me, pkg);
      // 애드몹을 한 번도 받지 못했으면 처음 한 번은 여기서 받는다(2분에 한 번까지)
      if (admobConfigured(env) && !(await getMeta(env.DB, 'admob_synced_at'))) {
        const tried = Date.parse((await getMeta(env.DB, 'admob_tried_at')) || 0) || 0;
        if (Date.now() - tried >= REVENUE_GAP_MS) await runAdmobSync(env).catch(() => {});
      }
      return json({ ...(await revenueForApp(env.DB, pkg, url.searchParams.get('month'))), status: await revenueStatus(env) });
    }
    if (sub === '/refresh' && method === 'POST') {
      const r = await refreshApp(env, pkg);
      return json({ ...(await appDetail(env, pkg, me)), throttled: r.throttled });
    }
    if (sub === '/rule' && method === 'PUT') {
      const body = await readJson(req);
      const required = Math.round(Number(body.required));
      const days = Math.round(Number(body.days));
      if (!(required >= 1 && required <= 1000 && days >= 1 && days <= 365)) throw new HttpError(400, '인원은 1~1000명, 기간은 1~365일로 넣어 주십시오.');
      await env.DB.prepare('UPDATE apps SET rule_required = ?, rule_days = ? WHERE package_name = ?').bind(required, days, pkg).run();
      return json(await appDetail(env, pkg, me));
    }
    if (sub === '/testers' && method === 'POST') {
      const body = await readJson(req);
      const list = Array.isArray(body.testers) ? body.testers : [body];
      if (list.length > 200) throw new HttpError(400, '한 번에 200명까지 넣을 수 있습니다.');
      for (const t of list) await addTester(env, pkg, t, me);
      return json(await appDetail(env, pkg, me));
    }
    let mm = sub.match(/^\/testers\/([^/]+)$/);
    if (mm && method === 'PATCH') {
      const body = await readJson(req);
      const t = await env.DB.prepare('SELECT * FROM testers WHERE id = ? AND package_name = ?').bind(mm[1], pkg).first();
      if (!t) throw new HttpError(404, '없는 테스터입니다.');
      await env.DB.prepare('UPDATE testers SET name = ?, email = ?, opted_in_date = ?, left_date = ?, note = ?, updated_by = ?, updated_at = ? WHERE id = ?')
        .bind(
          'name' in body ? str(body.name, 80) : t.name,
          'email' in body ? str(body.email, 200) : t.email,
          'optedInDate' in body ? date(body.optedInDate) : t.opted_in_date,
          'leftDate' in body ? date(body.leftDate, { optional: true }) : t.left_date,
          'note' in body ? str(body.note, 500) : t.note,
          me.email,
          nowIso(),
          t.id,
        )
        .run();
      return json(await appDetail(env, pkg, me));
    }
    if (mm && method === 'DELETE') {
      await env.DB.prepare('DELETE FROM testers WHERE id = ? AND package_name = ?').bind(mm[1], pkg).run();
      return json(await appDetail(env, pkg, me));
    }
    if (sub === '/notes' && method === 'POST') {
      const body = await readJson(req);
      const text = str(body.text, 2000);
      if (!text) throw new HttpError(400, '내용을 넣어 주십시오.');
      await env.DB.prepare('INSERT INTO notes (id, package_name, date, text, author, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(crypto.randomUUID(), pkg, date(body.date), text, me.email, nowIso())
        .run();
      return json(await appDetail(env, pkg, me));
    }
    // 리뷰 답글: 스토어에 공개되니 주인만
    mm = sub.match(/^\/reviews\/([^/]+)\/reply$/);
    if (mm && method === 'POST') {
      requireOwner(me);
      const body = await readJson(req);
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      if (!text) throw new HttpError(400, '답글 내용을 넣어 주십시오.');
      if ([...text].length > REPLY_MAX) throw new HttpError(400, `답글은 ${REPLY_MAX}자까지 쓸 수 있습니다.`);
      const id = decodeURIComponent(mm[1]);
      const list = (await loadCache(env, pkg)).reviews?.data || [];
      const rv = list.find((r) => r.id === id);
      if (!rv) throw new HttpError(404, '이 리뷰를 찾을 수 없습니다. 새로 가져오기를 한 뒤 다시 해 주십시오.');
      if (env.PLAY_SOURCE !== 'demo') {
        try {
          await play.replyReview(await serviceAccountToken(env), pkg, id, text);
        } catch (e) {
          if (e.status === 403)
            throw new HttpError(403, "답글을 달 권한이 없습니다. Play Console 의 '사용자 및 권한'에서 서비스 계정에 리뷰 답글 권한을 주십시오.");
          throw new HttpError(502, `답글을 보내지 못했습니다: ${e.message}`);
        }
      }
      rv.reply = text;
      await env.DB.prepare("UPDATE play_cache SET data = ? WHERE package_name = ? AND kind = 'reviews'").bind(JSON.stringify(list), pkg).run();
      return json(await appDetail(env, pkg, me));
    }
    mm = sub.match(/^\/notes\/([^/]+)$/);
    if (mm && method === 'DELETE') {
      await env.DB.prepare('DELETE FROM notes WHERE id = ? AND package_name = ?').bind(mm[1], pkg).run();
      return json(await appDetail(env, pkg, me));
    }
  }

  throw new HttpError(404, '없는 주소입니다.');
}

const JOB_GAP_MS = 3 * 3600000; // 같은 일은 3시간에 한 번(일이 7가지면 한 바퀴에 최소 70분)
const PENDING_GAP_MS = 10 * 60000; // 재무 보고서가 남았으면 10분 뒤 이어서

/**
 * 정기 작업(10분마다). 때가 된 일 하나만 한다: 앱 하나 새로 가져오기·재무 보고서·애드몹 가운데
 * 3시간 넘게 안 한 것 중 가장 오래된 것(재무 보고서가 남았으면 그것부터). 할 일이 없으면 오래된 기록만 정리한다.
 * Cloudflare 무료 요금제는 한 번 실행에 바깥 요청과 DB 질의를 합쳐 50개까지라,
 * 앱 여러 개와 수입을 한꺼번에 받으면 넘쳐서 'Too many subrequests' 로 실패한다.
 */
export async function runDueJob(env, now = Date.now()) {
  const time = (v) => Date.parse(v || 0) || 0;
  await notifyFound(env, () => closedTestCheck(env, now)); // 비공개 테스트 14일을 채운 앱이 있으면 알린다(10분마다 확인)
  const apps = (
    await env.DB.prepare(
      "SELECT a.package_name AS pkg, MAX(c.fetched_at) AS at FROM apps a LEFT JOIN play_cache c ON c.package_name = a.package_name AND c.kind != 'icon' GROUP BY a.package_name",
    ).all()
  ).results;
  const meta = Object.fromEntries(
    (await env.DB.prepare("SELECT key, value FROM meta WHERE key IN ('revenue_tried_at', 'revenue_pending', 'admob_tried_at')").all()).results.map((r) => [r.key, r.value]),
  );
  const jobs = apps.filter((a) => now - time(a.at) >= JOB_GAP_MS).map((a) => ({ job: 'app', pkg: a.pkg, at: time(a.at) }));
  if (revenueConfigured(env)) {
    const tried = time(meta.revenue_tried_at);
    const pending = Number(meta.revenue_pending) > 0;
    if (now - tried >= (pending ? PENDING_GAP_MS : JOB_GAP_MS)) jobs.push({ job: 'revenue', at: pending ? 0 : tried });
  }
  if (admobConfigured(env) && now - time(meta.admob_tried_at) >= JOB_GAP_MS) jobs.push({ job: 'admob', at: time(meta.admob_tried_at) });
  const due = jobs.sort((a, b) => a.at - b.at)[0];
  if (!due) {
    await env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(nowIso()).run();
    await env.DB.prepare('DELETE FROM join_failures WHERE at < ?').bind(new Date(now - 86400000).toISOString()).run();
    return { job: null };
  }
  if (due.job === 'app') {
    await refreshApp(env, due.pkg, { force: true });
    return { job: 'app', pkg: due.pkg };
  }
  if (due.job === 'revenue') await runRevenueSync(env).catch((e) => console.error('수입 동기화 실패:', e.message));
  else await runAdmobSync(env).catch((e) => console.error('애드몹 동기화 실패:', e.message));
  return { job: due.job };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(req, env);
      } catch (e) {
        if (e instanceof HttpError) return json({ error: e.message, ...e.extra }, e.status);
        console.error(e);
        return json({ error: `서버 오류가 났습니다: ${e.message}` }, 500);
      }
    }
    // 앱 설치 파일(/dl/): 승인된 기기의 서명이나 관리자 로그인이 있어야 받는다
    if (url.pathname.startsWith('/dl/')) {
      try {
        const ok = await appApi.canDownload(req, env, () => currentUser(req, env).catch(() => null));
        if (!ok) return new Response('받을 수 없습니다.', { status: 403, headers: { 'Cache-Control': 'no-store' } });
      } catch (e) {
        return new Response(e.message || '받을 수 없습니다.', { status: e.status || 403, headers: { 'Cache-Control': 'no-store' } });
      }
      const res = await env.ASSETS.fetch(req);
      const out = new Response(res.body, res);
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }
    return env.ASSETS.fetch(req);
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runDueJob(env));
  },
};
