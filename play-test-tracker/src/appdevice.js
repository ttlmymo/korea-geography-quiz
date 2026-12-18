// 팀원 앱(테트라이더스 관리자앱) 기기 묶기.
// - 등록: 앱이 폰 보안 칩에 만든 기기 열쇠의 키 증명서를 확인하고(attest.js) 공개 키를 적어 둔다.
// - 요청: 앱이 보내는 요청마다 기기 열쇠 서명을 확인한다. 쿠키가 없어도 되고, 쿠키를 훔쳐도 소용없다.
// - 비밀번호: 본인이 정한 6자리. 서버가 확인하고, 5번 틀리면 잠겨 관리자가 풀어 준다.
// - 잠금: 요청이 5분 넘게 끊기면(앱을 떠나 있으면) 다시 비밀번호를 받는다. 앱은 앞에 있는 동안 1분마다 신호를 보낸다.
// - 폰 상태: USB 디버깅·접근성 앱(장애인용 도구 말고)·외부 화면이 켜져 있으면 자료를 주지 않는다.
// - 한 사람에 기기 1대. 처음 설치한 폰은 바로 승인, 그다음 폰은 관리자 승인. 같은 폰에 다시 깔면 그대로 승인.
// - 팀원 모두 앱으로 한 번씩 들어오면 팀원 계정의 웹 접속을 닫는다.

import { verifyAttestation, fetchRevoked, verifyDeviceSig, AttestError, hex } from './attest.js';
import { readFcm, sendFcm } from './fcm.js';

export const APP_PACKAGE = 'com.Tetriders.playtesttracker';
// 앱 서명 키의 SHA-256 지문(공개해도 되는 값). 키 증명서 안의 앱 서명과 맞춰 본다.
export const APP_SIGNER = 'c1806a96bf0b360be72edf06c5f2e2e2f0742f048f7b8e3efedf11d023368946';
export const IDLE_LOCK_MS = 5 * 60000;
export const SIG_WINDOW_MS = 2 * 60000;
export const PIN_MAX_FAILS = 5;
const CHALLENGE_MS = 5 * 60000;
const MAX_CHALLENGES = 200;
const ENV_KEYS = ['adb', 'a11y', 'ext'];
const ENV_REASONS = {
  adb: 'USB 디버깅이 켜져 있습니다',
  a11y: '접근성 권한을 쓰는 앱이 켜져 있습니다',
  ext: '외부 화면에 연결돼 있습니다',
};

const nowIso = () => new Date().toISOString();
const at = (iso) => Date.parse(iso || 0) || 0;
const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));

async function sha256hex(data) {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
}

/** 앱이 서명하는 글: 서버와 앱이 똑같이 만들어야 한다 */
export function signedText(method, pathQuery, time, bodyHash, envFlags) {
  return ['PTT1', method, pathQuery, time, bodyHash, envFlags].join('\n');
}

export function parseEnvFlags(s) {
  const out = {};
  for (const part of String(s || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}
/** 문제가 있는 폰 상태. 알리지 않은 항목도 문제로 본다. */
export const envProblems = (flags) => ENV_KEYS.filter((k) => flags[k] !== '0');

/** 너무 쉬운 비밀번호: 같은 숫자 여섯, 오르내리는 연속 숫자 */
export function weakPin(pin) {
  if (/^(\d)\1{5}$/.test(pin)) return true;
  const d = [...pin].map(Number);
  const step = d[1] - d[0];
  return (step === 1 || step === -1) && d.every((x, i) => i === 0 || x - d[i - 1] === step);
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

const splitKinds = (s) => String(s || '').split(',').filter(Boolean);

/**
 * worker.js 의 도구를 받아 앱 처리기를 만든다(서로 import 하면 순환이 생겨서).
 */
export function makeAppApi(d) {
  const { HttpError, json, readJson, identify, roleOf, memberRevenueOf, devLoginAllowed, ownerEmail, notifyOwner, pushKinds } = d;
  const meta = async (env, key) => (await env.DB.prepare('SELECT value FROM meta WHERE key = ?').bind(key).first())?.value || '';
  const setMeta = (env, key, value) =>
    env.DB.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value);

  async function pepper(env, url) {
    if (env.PIN_PEPPER) return env.PIN_PEPPER;
    if (devLoginAllowed(env, url)) return 'dev-only-pepper';
    throw new HttpError(503, '서버에 비밀번호 설정(PIN_PEPPER)이 아직 없습니다.');
  }
  async function pinHash(env, url, salt, pin) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(await pepper(env, url)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return hex(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${salt}:${pin}`))));
  }
  const pinRow = (env, email) => env.DB.prepare('SELECT * FROM app_pins WHERE email = ?').bind(email).first();

  /** 서명을 확인하고 기기를 찾는다(승인 여부와 상관없이). */
  async function readSigned(req, env) {
    const id = req.headers.get('X-PTT-Device') || '';
    const time = req.headers.get('X-PTT-Time') || '';
    const sig = req.headers.get('X-PTT-Sig') || '';
    const flags = req.headers.get('X-PTT-Env') || '';
    if (!/^[0-9a-f]{32}$/.test(id) || !/^\d{10,16}$/.test(time) || !sig) throw new HttpError(401, '기기 서명이 없습니다.', { code: 'DEVICE_SIG' });
    if (Math.abs(Date.now() - Number(time)) > SIG_WINDOW_MS) {
      throw new HttpError(401, '폰 시계가 맞지 않습니다. 설정에서 날짜·시간을 자동으로 맞춰 주십시오.', { code: 'DEVICE_TIME' });
    }
    const dev = await env.DB.prepare('SELECT * FROM app_devices WHERE id = ?').bind(id).first();
    if (!dev) throw new HttpError(401, '등록되지 않은 기기입니다.', { code: 'DEVICE_GONE' });
    const url = new URL(req.url);
    const body = req.method === 'GET' || req.method === 'HEAD' ? new Uint8Array() : new Uint8Array(await req.clone().arrayBuffer());
    const text = signedText(req.method, url.pathname + url.search, time, await sha256hex(body), flags);
    if (!(await verifyDeviceSig(dev.public_key, text, sig))) throw new HttpError(401, '기기 서명이 맞지 않습니다.', { code: 'DEVICE_SIG' });
    return { dev, flags: parseEnvFlags(flags) };
  }

  function requireApproved(dev) {
    if (dev.status === 'pending') throw new HttpError(403, '관리자가 이 폰을 승인하면 열립니다.', { code: 'DEVICE_PENDING' });
    if (dev.status !== 'approved') throw new HttpError(403, '관리자가 이 폰의 접속을 끊었습니다.', { code: 'DEVICE_REVOKED' });
  }

  const revokeStmt = (env, id) => env.DB.prepare("UPDATE app_devices SET status = 'revoked', unlocked = 0, fcm_token = '' WHERE id = ?").bind(id);

  /** 자료 요청을 한 앱 사용자. 승인·비밀번호·5분 잠금·폰 상태를 모두 통과해야 한다. */
  async function appUser(req, env) {
    const { dev, flags } = await readSigned(req, env);
    requireApproved(dev);
    const role = await roleOf(env, dev.email);
    if (!role) {
      await revokeStmt(env, dev.id).run();
      throw new HttpError(403, '팀에서 빠진 계정입니다.', { code: 'DEVICE_REVOKED' });
    }
    const pin = await pinRow(env, dev.email);
    if (!pin) throw new HttpError(423, '비밀번호를 먼저 정해 주십시오.', { code: 'PIN_NEEDED' });
    if (pin.locked) throw new HttpError(423, '비밀번호를 5번 틀려 잠겼습니다. 관리자에게 풀어 달라고 해 주십시오.', { code: 'PIN_LOCKED' });
    if (!dev.unlocked || Date.now() - at(dev.seen_at) > IDLE_LOCK_MS) {
      if (dev.unlocked) await env.DB.prepare('UPDATE app_devices SET unlocked = 0 WHERE id = ?').bind(dev.id).run();
      throw new HttpError(423, '비밀번호를 넣어 주십시오.', { code: 'LOCKED' });
    }
    const bad = envProblems(flags);
    if (bad.length) throw new HttpError(403, `${bad.map((k) => ENV_REASONS[k]).join(', ')}. 끄면 다시 볼 수 있습니다.`, { code: 'ENV', reasons: bad });
    const first = !dev.used_at;
    const now = nowIso();
    await env.DB.prepare('UPDATE app_devices SET seen_at = ?, used_at = CASE WHEN used_at = \'\' THEN ? ELSE used_at END, country = ?, app_version = ? WHERE id = ?')
      .bind(now, now, String(req.cf?.country || dev.country || ''), String(flags.v || dev.app_version || '').slice(0, 30), dev.id)
      .run();
    if (first) await maybeCloseMemberWeb(env);
    const rev = role === 'member' ? await memberRevenueOf(env, dev.email) : { canViewRevenue: true };
    return { email: dev.email, role, ...rev, device: dev.id };
  }

  // ───────── 팀원 웹 닫기 ─────────
  const memberWebClosed = async (env) => (await meta(env, 'member_web_closed')) === '1';

  async function maybeCloseMemberWeb(env) {
    if (await memberWebClosed(env)) return false;
    const members = (await env.DB.prepare('SELECT email FROM members').all()).results.map((m) => m.email);
    if (!members.length) return false;
    const used = new Set(
      (await env.DB.prepare("SELECT DISTINCT email FROM app_devices WHERE status = 'approved' AND used_at != ''").all()).results.map((r) => r.email),
    );
    if (!members.every((m) => used.has(m))) return false;
    const marks = members.map(() => '?').join(',');
    await env.DB.batch([
      setMeta(env, 'member_web_closed', '1'),
      setMeta(env, 'member_web_closed_at', nowIso()),
      env.DB.prepare(`DELETE FROM sessions WHERE email IN (${marks})`).bind(...members),
      env.DB.prepare(`DELETE FROM push_subs WHERE email IN (${marks})`).bind(...members),
    ]);
    return true;
  }

  // ───────── 설치 파일 ─────────
  async function latestApp(env, url) {
    try {
      const res = await env.ASSETS.fetch(new Request(new URL('/dl/version.json', url)));
      if (!res.ok) return null;
      const j = await res.json();
      return Number.isInteger(j?.versionCode) ? { versionCode: j.versionCode, versionName: String(j.versionName || ''), file: String(j.file || ''), sha256: String(j.sha256 || ''), size: Number(j.size) || 0 } : null;
    } catch {
      return null;
    }
  }

  /** /dl/ 아래 파일(설치 파일)을 받을 수 있는지: 승인된 기기의 서명, 또는 로그인한 관리자 */
  async function canDownload(req, env, cookieUser) {
    if (req.headers.get('X-PTT-Device')) {
      const { dev } = await readSigned(req, env);
      requireApproved(dev);
      return true;
    }
    const me = await cookieUser();
    return me?.role === 'owner';
  }

  // ───────── 앱 전용 주소(/api/app/...) ─────────
  async function handle(req, env, url, path, method) {
    if (path === '/app/challenge' && method === 'POST') {
      const old = new Date(Date.now() - CHALLENGE_MS).toISOString();
      await env.DB.prepare('DELETE FROM app_challenges WHERE created_at < ?').bind(old).run();
      const n = (await env.DB.prepare('SELECT COUNT(*) AS n FROM app_challenges').first())?.n || 0;
      if (n >= MAX_CHALLENGES) throw new HttpError(429, '잠시 뒤 다시 시도해 주십시오.');
      const value = randomHex(32);
      await env.DB.prepare('INSERT INTO app_challenges (value, created_at) VALUES (?, ?)').bind(value, nowIso()).run();
      return json({ challenge: value });
    }

    if (path === '/app/register' && method === 'POST') return register(req, env, url);

    if (path === '/app/state' && method === 'GET') {
      const { dev, flags } = await readSigned(req, env);
      const pin = dev.status === 'approved' ? await pinRow(env, dev.email) : null;
      const fresh = !!dev.unlocked && Date.now() - at(dev.seen_at) <= IDLE_LOCK_MS;
      return json({
        status: dev.status,
        email: dev.email,
        pinSet: !!pin,
        pinLocked: !!pin?.locked,
        unlocked: fresh,
        envProblems: envProblems(flags),
        latest: await latestApp(env, url),
      });
    }

    if (method !== 'POST' && !(path === '/app/push' && method === 'GET')) throw new HttpError(404, '없는 주소입니다.');

    if (path === '/app/pin' || path === '/app/unlock' || path === '/app/lock') {
      const { dev } = await readSigned(req, env);
      requireApproved(dev);
      if (path === '/app/lock') {
        await env.DB.prepare('UPDATE app_devices SET unlocked = 0 WHERE id = ?').bind(dev.id).run();
        return json({ unlocked: false });
      }
      const body = await readJson(req);
      const pin = String(body.pin ?? '');
      if (!/^\d{6}$/.test(pin)) throw new HttpError(400, '비밀번호는 숫자 6자리입니다.');
      const row = await pinRow(env, dev.email);
      const now = nowIso();
      if (path === '/app/pin') {
        if (row) throw new HttpError(409, '이미 비밀번호가 있습니다.', { code: 'PIN_EXISTS' });
        if (weakPin(pin)) throw new HttpError(400, '너무 쉬운 비밀번호입니다. 같은 숫자나 이어지는 숫자는 피해 주십시오.', { code: 'PIN_WEAK' });
        const salt = randomHex(16);
        await env.DB.batch([
          env.DB.prepare('INSERT INTO app_pins (email, salt, hash, fails, locked, set_at) VALUES (?, ?, ?, 0, 0, ?)').bind(dev.email, salt, await pinHash(env, url, salt, pin), now),
          env.DB.prepare('UPDATE app_devices SET unlocked = 1, seen_at = ? WHERE id = ?').bind(now, dev.id),
        ]);
        return json({ unlocked: true });
      }
      if (!row) throw new HttpError(423, '비밀번호를 먼저 정해 주십시오.', { code: 'PIN_NEEDED' });
      if (row.locked) throw new HttpError(423, '비밀번호를 5번 틀려 잠겼습니다. 관리자에게 풀어 달라고 해 주십시오.', { code: 'PIN_LOCKED' });
      if (!sameText(await pinHash(env, url, row.salt, pin), row.hash)) {
        const fails = row.fails + 1;
        const locked = fails >= PIN_MAX_FAILS;
        await env.DB.prepare('UPDATE app_pins SET fails = ?, locked = ? WHERE email = ?').bind(fails, locked ? 1 : 0, dev.email).run();
        if (locked) {
          await notifyOwner(env, { title: '비밀번호 잠김', body: `${dev.email} 님이 비밀번호를 5번 틀려 잠겼습니다.`, url: '/#/devices' }).catch(() => {});
          throw new HttpError(423, '비밀번호를 5번 틀려 잠겼습니다. 관리자에게 풀어 달라고 해 주십시오.', { code: 'PIN_LOCKED' });
        }
        throw new HttpError(401, `비밀번호가 틀렸습니다. ${PIN_MAX_FAILS - fails}번 더 틀리면 잠깁니다.`, { code: 'PIN_WRONG', left: PIN_MAX_FAILS - fails });
      }
      await env.DB.batch([
        env.DB.prepare('UPDATE app_pins SET fails = 0 WHERE email = ?').bind(dev.email),
        env.DB.prepare('UPDATE app_devices SET unlocked = 1, seen_at = ? WHERE id = ?').bind(now, dev.id),
      ]);
      return json({ unlocked: true });
    }

    if (path === '/app/push' && method === 'POST') {
      // 파이어베이스 푸시 주소는 잠겨 있어도 받는다(앱이 켜질 때 바로 보낸다)
      const { dev } = await readSigned(req, env);
      requireApproved(dev);
      const body = await readJson(req);
      const token = String(body.token || '').trim();
      if (token.length > 4096) throw new HttpError(400, '푸시 주소가 너무 깁니다.');
      await env.DB.prepare('UPDATE app_devices SET fcm_token = ? WHERE id = ?').bind(token, dev.id).run();
      return json({ ok: true });
    }

    // 여기부터는 비밀번호로 연 상태여야 한다
    const me = await appUser(req, env);
    if (path === '/app/ping') return json({ ok: true });
    if (path === '/app/push/test') {
      const fcm = readFcm(env);
      if (!fcm) throw new HttpError(503, '앱 알림 기능이 아직 준비되지 않았습니다. 관리자에게 알려 주십시오.');
      const dev = await env.DB.prepare('SELECT fcm_token FROM app_devices WHERE id = ?').bind(me.device).first();
      if (!dev?.fcm_token) throw new HttpError(409, '이 폰의 알림 주소가 아직 없습니다. 앱을 닫았다가 다시 열어 주십시오.');
      const r = await sendFcm(fcm, dev.fcm_token, { title: '테트라이더스 관리자앱', body: '시험 알림입니다. 알림이 잘 옵니다.', url: '/#/alerts' }, { fetcher: typeof env.TEST_FETCH === 'function' ? env.TEST_FETCH : fetch }); // TEST_FETCH 는 시험에서만
      if (r.gone) await env.DB.prepare("UPDATE app_devices SET fcm_token = '' WHERE id = ?").bind(me.device).run();
      if (!r.ok) throw new HttpError(502, `알림을 보내지 못했습니다(${r.status}).`);
      return json({ ok: true });
    }
    if (path === '/app/push' && method === 'GET') {
      const dev = await env.DB.prepare('SELECT kinds FROM app_devices WHERE id = ?').bind(me.device).first();
      return json({ kinds: splitKinds(dev?.kinds), all: pushKinds });
    }
    if (path === '/app/push/kinds') {
      const body = await readJson(req);
      const kinds = Array.isArray(body.kinds) ? [...new Set(body.kinds.map(String))].filter((k) => pushKinds.includes(k)) : null;
      if (!kinds) throw new HttpError(400, '받을 알림 종류를 보내 주십시오.');
      await env.DB.prepare('UPDATE app_devices SET kinds = ? WHERE id = ?').bind(kinds.join(','), me.device).run();
      return json({ kinds });
    }
    throw new HttpError(404, '없는 주소입니다.');
  }

  async function register(req, env, url) {
    const body = await readJson(req);
    const user = await identify({ credential: body.idToken, devEmail: body.devEmail }, env, url);
    const role = await roleOf(env, user.email);
    if (!role) throw new HttpError(403, '팀에 없는 계정입니다. 관리자에게 초대를 받아 주십시오.', { code: 'NEED_INVITE', email: user.email });

    const challenge = String(body.challenge || '');
    if (!/^[0-9a-f]{64}$/.test(challenge)) throw new HttpError(400, '일회용 값이 없습니다.');
    const ch = await env.DB.prepare('SELECT created_at FROM app_challenges WHERE value = ?').bind(challenge).first();
    await env.DB.prepare('DELETE FROM app_challenges WHERE value = ?').bind(challenge).run();
    if (!ch || Date.now() - at(ch.created_at) > CHALLENGE_MS) throw new HttpError(400, '일회용 값이 지났습니다. 다시 시도해 주십시오.', { code: 'CHALLENGE' });

    const androidId = String(body.androidId || '');
    if (!/^[0-9a-fA-F]{8,64}$/.test(androidId)) throw new HttpError(400, '기기 번호가 없습니다.');
    const dev = env.ATTEST_DEV === '1' && devLoginAllowed(env, url);
    let att;
    try {
      // ATTEST_ROOTS·ATTEST_FETCH 는 시험에서만 넣는 값이다(운영 설정에는 글자만 들어가 배열·함수가 될 수 없다)
      const testRoots = Array.isArray(env.ATTEST_ROOTS) ? env.ATTEST_ROOTS : null;
      const revoked = dev ? new Set() : await fetchRevoked(typeof env.ATTEST_FETCH === 'function' ? env.ATTEST_FETCH : fetch);
      att = await verifyAttestation(body.chain, {
        challenge: Uint8Array.from(challenge.match(/../g).map((h) => parseInt(h, 16))),
        packageName: env.APP_PACKAGE || APP_PACKAGE,
        signer: env.APP_SIGNER || APP_SIGNER,
        revoked,
        dev,
        ...(testRoots ? { roots: testRoots } : {}),
      });
    } catch (e) {
      if (e instanceof AttestError) throw new HttpError(403, e.message, { code: 'ATTEST' });
      throw e;
    }

    const email = user.email;
    const hand = await sha256hex(`${APP_PACKAGE}:${androidId.toLowerCase()}`);
    const rows = (await env.DB.prepare('SELECT * FROM app_devices WHERE email = ?').bind(email).all()).results;
    const samePhone = rows.find((r) => r.android_id === hand && r.status === 'approved');
    const everApproved = (await meta(env, `app_first:${email}`)) === '1' || rows.some((r) => r.approved_at);
    const status = samePhone || !everApproved ? 'approved' : 'pending';
    const id = randomHex(16);
    const now = nowIso();
    const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, '').slice(0, n);
    const stmts = [];
    if (status === 'approved') {
      // 한 사람에 1대: 이 사람의 다른 승인 기기는 끊는다(같은 폰에 다시 깐 것이면 옛 기록을 지운다)
      for (const r of rows) {
        if (r.android_id === hand) stmts.push(env.DB.prepare('DELETE FROM app_devices WHERE id = ?').bind(r.id));
        else if (r.status === 'approved') stmts.push(revokeStmt(env, r.id));
      }
      stmts.push(setMeta(env, `app_first:${email}`, '1'));
    } else {
      for (const r of rows) if (r.android_id === hand && r.status === 'pending') stmts.push(env.DB.prepare('DELETE FROM app_devices WHERE id = ?').bind(r.id));
    }
    stmts.push(
      env.DB.prepare(
        'INSERT INTO app_devices (id, email, android_id, public_key, model, os, security, app_version, status, created_at, approved_at, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ).bind(
        id,
        email,
        hand,
        att.publicKey,
        clean(body.model, 60),
        clean(body.os, 30),
        att.securityLevel === 2 ? 'StrongBox' : att.securityLevel === 1 ? 'TEE' : '소프트웨어',
        clean(body.appVersion, 30),
        status,
        now,
        status === 'approved' ? now : '',
        String(req.cf?.country || ''),
      ),
    );
    await env.DB.batch(stmts);
    if (status === 'pending') {
      await notifyOwner(env, { title: '새 기기 승인 요청', body: `${email} · ${clean(body.model, 60) || '안드로이드 폰'}`, url: '/#/devices' }).catch(() => {});
    }
    const pin = status === 'approved' ? await pinRow(env, email) : null;
    return json({ deviceId: id, status, email, pinSet: !!pin, pinLocked: !!pin?.locked });
  }

  // ───────── 관리자 화면(/api/devices) ─────────
  async function listDevices(env) {
    const devices = (await env.DB.prepare('SELECT * FROM app_devices ORDER BY created_at DESC').all()).results;
    const pins = (await env.DB.prepare('SELECT email, fails, locked, set_at FROM app_pins').all()).results;
    return {
      webClosed: await memberWebClosed(env),
      webClosedAt: await meta(env, 'member_web_closed_at'),
      devices: devices.map((r) => ({
        id: r.id,
        email: r.email,
        status: r.status,
        model: r.model,
        os: r.os,
        security: r.security,
        appVersion: r.app_version,
        createdAt: r.created_at,
        approvedAt: r.approved_at,
        usedAt: r.used_at,
        seenAt: r.seen_at,
        country: r.country,
        push: !!r.fcm_token,
      })),
      pins: Object.fromEntries(pins.map((p) => [p.email, { set: true, fails: p.fails, locked: !!p.locked, setAt: p.set_at }])),
    };
  }

  async function ownerAction(env, path, method, body) {
    let m = path.match(/^\/devices\/([0-9a-f]{32})(?:\/(approve|revoke))?$/);
    if (m) {
      const dev = await env.DB.prepare('SELECT * FROM app_devices WHERE id = ?').bind(m[1]).first();
      if (!dev) throw new HttpError(404, '없는 기기입니다.');
      if (method === 'DELETE' && !m[2]) {
        await env.DB.prepare('DELETE FROM app_devices WHERE id = ?').bind(dev.id).run();
      } else if (method === 'POST' && m[2] === 'approve') {
        const others = (await env.DB.prepare("SELECT id FROM app_devices WHERE email = ? AND status = 'approved' AND id != ?").bind(dev.email, dev.id).all()).results;
        await env.DB.batch([
          ...others.map((o) => revokeStmt(env, o.id)),
          env.DB.prepare("UPDATE app_devices SET status = 'approved', approved_at = ? WHERE id = ?").bind(nowIso(), dev.id),
          setMeta(env, `app_first:${dev.email}`, '1'),
        ]);
      } else if (method === 'POST' && m[2] === 'revoke') {
        await revokeStmt(env, dev.id).run();
      } else throw new HttpError(404, '없는 주소입니다.');
      return json(await listDevices(env));
    }
    if (path === '/pins/reset' && method === 'POST') {
      const email = String(body?.email || '').toLowerCase();
      await env.DB.batch([
        env.DB.prepare('DELETE FROM app_pins WHERE email = ?').bind(email),
        env.DB.prepare('UPDATE app_devices SET unlocked = 0 WHERE email = ?').bind(email),
      ]);
      return json(await listDevices(env));
    }
    return null;
  }

  return { handle, appUser, memberWebClosed, maybeCloseMemberWeb, canDownload, listDevices, ownerAction, readSigned };
}
