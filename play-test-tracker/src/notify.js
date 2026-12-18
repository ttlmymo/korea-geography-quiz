// 푸시 알림: 무엇이 새로 생겼는지 찾고(비공개 테스트 시작·끝, 새 리뷰, 비정상 종료, 새 수입), 볼 권한이 있는 사람의 기기로 보낸다.
// - 알림 종류는 기기마다 켜고 끈다(push_subs.kinds).
// - 앱을 볼 수 있는 사람만 받는다. 수입 알림은 그 앱의 수입까지 볼 수 있는 사람만 받는다.
// - 처음 보는 자료(처음 받은 리뷰 목록·처음 계산한 수입 합계)는 기준으로만 삼고 알리지 않는다(배포하자마자 알림이 쏟아지지 않게).

import { readVapid, sendPush } from './webpush.js';
import { readFcm, sendFcm } from './fcm.js';
import { closedTestProgress } from '../public/js/progress.js';

export const PUSH_KINDS = ['start', 'closed', 'review', 'crash', 'revenue'];
const MAX_SENDS = 20; // 한 번에 보낼 기기 수 한도(Cloudflare 무료 요금제의 바깥 요청 50개 한도 안에서)
const MAX_FAILS = 20; // 연달아 이만큼 실패한 기기는 지운다
const DEFAULT_SUBJECT = 'https://play-test-tracker.tetriders.workers.dev';
export const pushSubject = (env) => env.PUSH_SUBJECT || DEFAULT_SUBJECT; // VAPID 의 보낸 곳(https 주소)

const owner = (env) => String(env.OWNER_EMAIL || '').trim().toLowerCase();
const nowIso = () => new Date().toISOString();

export function money(v, currency) {
  try {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency, maximumFractionDigits: currency === 'KRW' ? 0 : 2 }).format(v);
  } catch {
    return `${Math.round(v * 100) / 100} ${currency}`;
  }
}
const dayKo = (ymd) => `${Number(ymd.slice(5, 7))}월 ${Number(ymd.slice(8, 10))}일`;

// ───────── 새로 생긴 것 찾기(순수 함수) ─────────

/**
 * 새 리뷰: 전에 받은 목록에 없던 리뷰. 전에 받은 목록이 없으면(처음 받음) 알리지 않는다.
 * 리뷰 글은 넣지 않는다: 남이 쓴 글이 들어가면 크롬이 '스팸일 수 있음'으로 가린다(12-19 사장님 폰에서 확인). 글은 눌러서 본다.
 */
export function reviewEvents(app, oldList, newList) {
  if (!Array.isArray(oldList) || !Array.isArray(newList)) return [];
  const seen = new Set(oldList.map((r) => r.id));
  const fresh = newList.filter((r) => r.id && !seen.has(r.id));
  if (!fresh.length) return [];
  const body = `새 리뷰 ${fresh.length}개 · 별점 ${fresh.map((r) => `${r.stars || 0}점`).join(', ')}`;
  return [{ kind: 'review', pkg: app.pkg, app: app.name, body, url: `/#/app/${encodeURIComponent(app.pkg)}/reviews` }];
}

/**
 * 비정상 종료: 새로 받은 날짜(또는 0% 였다가 생긴 날짜)에 비정상 종료율이 0 보다 크면.
 * 전에 받은 안정성 자료가 없으면 알리지 않는다.
 */
export function crashEvents(app, oldVitals, newVitals) {
  const before = oldVitals?.crash;
  const after = newVitals?.crash;
  if (!Array.isArray(before) || !Array.isArray(after)) return [];
  const prev = new Map(before.map((d) => [d.date, Number(d.crashRate) || 0]));
  const days = after.filter((d) => (Number(d.crashRate) || 0) > 0 && !(prev.get(d.date) > 0));
  if (!days.length) return [];
  const last = days[days.length - 1];
  const rate = `${(Number(last.crashRate) * 100).toFixed(2)}%`;
  const users = Math.round(Number(last.crashRate) * Number(last.distinctUsers || 0));
  const when = days.map((d) => dayKo(d.date)).join('·');
  return [
    {
      kind: 'crash',
      pkg: app.pkg,
      app: app.name,
      body: `${when} 비정상 종료가 있었습니다 · ${days.length > 1 ? `${dayKo(last.date)} ` : ''}비정상 종료율 ${rate}${users >= 1 ? `(약 ${users}명)` : ''}`,
      url: `/#/app/${encodeURIComponent(app.pkg)}/vitals`,
    },
  ];
}

/**
 * 합계가 늘었는지 본다. base·now: { '패키지|통화': 숫자 }. 돌려주는 것: { grew: [[키, 늘어난 값, 지금 값]], next: 새 기준 }
 * 기준은 지금까지 본 가장 큰 값으로 둔다(잠깐 줄었다가 다시 늘어 같은 돈을 두 번 알리지 않게).
 */
export function growth(base, now, min) {
  const next = { ...base };
  const grew = [];
  for (const [k, v] of Object.entries(now)) {
    const b = Number(base[k] || 0);
    if (v - b >= min) grew.push([k, v - b, v]);
    next[k] = Math.max(b, v);
  }
  return { grew, next };
}

// ───────── 보내기 ─────────

/** 기기 하나에 갈 알림들을 한 통으로 합친다 */
export function combine(events) {
  if (events.length === 1) {
    const e = events[0];
    return { title: e.app, body: e.body, url: e.url };
  }
  const samePkg = events.every((e) => e.pkg === events[0].pkg);
  const allRevenue = events.every((e) => e.kind === 'revenue');
  return {
    title: samePkg ? events[0].app : '테스트 현황판',
    body: events.map((e) => (samePkg ? e.body : `${e.app}: ${e.body}`)).join('\n'),
    url: samePkg ? `/#/app/${encodeURIComponent(events[0].pkg)}/summary` : allRevenue ? '/#/income' : '/',
  };
}

/**
 * 알림을 받을 기기마다 묶어 보낸다. events: [{ kind, pkg, app, body, url }]
 * 돌려주는 것: { sent, failed, removed }. 비밀 키가 없으면 아무것도 하지 않는다.
 */
export async function deliver(env, events, { fetcher } = {}) {
  const out = { sent: 0, failed: 0, removed: 0 };
  if (!events.length) return out;
  const vapid = readVapid(env);
  const fcm = readFcm(env);
  const subs = vapid ? (await env.DB.prepare('SELECT endpoint, email, p256dh, auth, kinds, fails FROM push_subs').all()).results : [];
  // 테트라이더스 관리자앱 폰(승인된 것만)
  const phones = fcm
    ? (await env.DB.prepare("SELECT id, email, fcm_token, kinds FROM app_devices WHERE status = 'approved' AND fcm_token != ''").all()).results
    : [];
  if (!subs.length && !phones.length) return out;
  const pairs = async (table) =>
    new Set((await env.DB.prepare(`SELECT email, package_name FROM ${table}`).all()).results.map((r) => `${r.email}|${r.package_name}`));
  const viewers = await pairs('member_apps');
  const earners = await pairs('member_revenue');
  const boss = owner(env);
  const may = (email, e) =>
    email === boss || (viewers.has(`${email}|${e.pkg}`) && (e.kind !== 'revenue' || earners.has(`${email}|${e.pkg}`)));

  const stmts = [];
  let budget = MAX_SENDS;
  for (const s of subs) {
    const kinds = new Set(String(s.kinds || '').split(','));
    const mine = events.filter((e) => kinds.has(e.kind) && may(s.email, e));
    if (!mine.length) continue;
    if (budget-- <= 0) break;
    try {
      const r = await sendPush(s, combine(mine), { vapid, subject: pushSubject(env), fetcher });
      if (r.ok) {
        out.sent++;
        stmts.push(env.DB.prepare('UPDATE push_subs SET ok_at = ?, fails = 0 WHERE endpoint = ?').bind(nowIso(), s.endpoint));
      } else if (r.gone || s.fails + 1 >= MAX_FAILS) {
        out.removed++;
        stmts.push(env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(s.endpoint));
      } else {
        out.failed++;
        console.error('푸시 실패:', r.status);
        stmts.push(env.DB.prepare('UPDATE push_subs SET fails = fails + 1 WHERE endpoint = ?').bind(s.endpoint));
      }
    } catch (e) {
      out.failed++;
      console.error('푸시 실패:', e.message);
    }
  }
  for (const p of phones) {
    const kinds = new Set(String(p.kinds || '').split(','));
    const mine = events.filter((e) => kinds.has(e.kind) && may(p.email, e));
    if (!mine.length) continue;
    if (budget-- <= 0) break;
    try {
      const r = await sendFcm(fcm, p.fcm_token, combine(mine), { fetcher });
      if (r.ok) out.sent++;
      else if (r.gone) {
        out.removed++;
        stmts.push(env.DB.prepare("UPDATE app_devices SET fcm_token = '' WHERE id = ?").bind(p.id));
      } else {
        out.failed++;
        console.error('앱 푸시 실패:', r.status);
      }
    } catch (e) {
      out.failed++;
      console.error('앱 푸시 실패:', e.message);
    }
  }
  if (stmts.length) await env.DB.batch(stmts);
  return out;
}

/**
 * 관리자에게만 보내는 알림(새 기기 승인 요청, 비밀번호 잠김 등). 알림 종류 설정과 상관없이 관리자의 모든 기기로 보낸다.
 */
export async function notifyOwner(env, message, { fetcher } = {}) {
  const vapid = readVapid(env);
  if (!vapid) return 0;
  const subs = (await env.DB.prepare('SELECT endpoint, email, p256dh, auth, fails FROM push_subs WHERE email = ?').bind(owner(env)).all()).results;
  let sent = 0;
  for (const s of subs.slice(0, 10)) {
    try {
      const r = await sendPush(s, message, { vapid, subject: pushSubject(env), fetcher });
      if (r.ok) sent++;
      else if (r.gone) await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(s.endpoint).run();
    } catch (e) {
      console.error('관리자 알림 실패:', e.message);
    }
  }
  return sent;
}

// ───────── 정기 확인 ─────────

async function readJsonMeta(env, key) {
  const r = await env.DB.prepare('SELECT value FROM meta WHERE key = ?').bind(key).first();
  try {
    return r?.value ? JSON.parse(r.value) : null;
  } catch {
    return null;
  }
}
const writeMeta = (env, key, value) =>
  env.DB.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value);

async function appNames(env) {
  return new Map((await env.DB.prepare('SELECT package_name, display_name FROM apps').all()).results.map((a) => [a.package_name, a.display_name]));
}

const kstDay = (ms) => new Date(ms + 9 * 3600000).toISOString().slice(0, 10);

/**
 * 비공개 테스트 시작(테스터가 정한 수만큼 모여 날짜 세기가 시작됨)과 끝(정한 날을 채움)을 앱마다 한 번씩 알린다.
 * 조건이 다시 깨지면(테스터가 나감) 표시를 지워, 다시 채우면 또 알린다.
 * 이 기능을 처음 켠 때 이미 시작했거나 끝난 앱은 알리지 않고 표시만 해 둔다(배포하자마자 알림이 가지 않게).
 */
export async function closedTestCheck(env, now = Date.now()) {
  if (!readVapid(env)) return [];
  const apps = (await env.DB.prepare('SELECT package_name, display_name, rule_required, rule_days FROM apps').all()).results;
  const testers = (await env.DB.prepare('SELECT package_name, opted_in_date, left_date FROM testers').all()).results;
  const marks = new Map(
    (await env.DB.prepare("SELECT key, value FROM meta WHERE key LIKE 'push_started:%' OR key LIKE 'push_ready:%' OR key = 'push_closed_init'").all()).results.map((r) => [r.key, r.value]),
  );
  const first = marks.get('push_closed_init') !== '1';
  const events = [];
  const stmts = [];
  const mark = (key, on) => {
    if ((marks.get(key) === '1') !== on) stmts.push(writeMeta(env, key, on ? '1' : ''));
  };
  for (const a of apps) {
    const list = testers.filter((t) => t.package_name === a.package_name).map((t) => ({ optedInDate: t.opted_in_date, leftDate: t.left_date }));
    const p = closedTestProgress(list, { required: a.rule_required, days: a.rule_days }, new Date(now));
    const started = !!p.eligibleAt;
    const url = `/#/app/${encodeURIComponent(a.package_name)}/summary`;
    const startKey = `push_started:${a.package_name}`;
    const readyKey = `push_ready:${a.package_name}`;
    if (!first && started && !p.ready && marks.get(startKey) !== '1') {
      const end = Date.parse(p.eligibleAt);
      events.push({
        kind: 'start',
        pkg: a.package_name,
        app: a.display_name,
        body: `비공개 테스트가 시작되었습니다. ${dayKo(kstDay(end - a.rule_days * 86400000))}부터 ${a.rule_days}일을 세어 ${dayKo(kstDay(end))}에 끝납니다.`,
        url,
      });
    }
    if (!first && p.ready && marks.get(readyKey) !== '1') {
      events.push({
        kind: 'closed',
        pkg: a.package_name,
        app: a.display_name,
        body: `비공개 테스트 ${a.rule_days}일을 채웠습니다. 이제 프로덕션 액세스를 신청할 수 있습니다.`,
        url,
      });
    }
    mark(startKey, started);
    mark(readyKey, p.ready);
  }
  if (first) stmts.push(writeMeta(env, 'push_closed_init', '1'));
  if (stmts.length) await env.DB.batch(stmts);
  return events;
}

/** 인앱 결제 새 매출: 앱·통화별 주문 수가 늘면(판매 보고서를 다 읽은 뒤에 부른다) */
export async function salesCheck(env) {
  if (!readVapid(env)) return [];
  const rows = (await env.DB.prepare('SELECT package_name AS pkg, currency, SUM(orders) AS orders, SUM(gross) AS gross FROM revenue_daily GROUP BY package_name, currency').all()).results;
  const orders = Object.fromEntries(rows.map((r) => [`${r.pkg}|${r.currency}`, Number(r.orders) || 0]));
  const gross = Object.fromEntries(rows.map((r) => [`${r.pkg}|${r.currency}`, Number(r.gross) || 0]));
  const base = await readJsonMeta(env, 'push_sales');
  if (!base) {
    await writeMeta(env, 'push_sales', JSON.stringify({ orders, gross })).run();
    return [];
  }
  const o = growth(base.orders || {}, orders, 1);
  const g = growth(base.gross || {}, gross, Number.POSITIVE_INFINITY); // 금액은 기준만 옮긴다
  await writeMeta(env, 'push_sales', JSON.stringify({ orders: o.next, gross: g.next })).run();
  if (!o.grew.length) return [];
  const names = await appNames(env);
  return o.grew
    .map(([k, n]) => {
      const [pkg, currency] = k.split('|');
      if (!names.has(pkg)) return null;
      const amount = Math.max(0, gross[k] - Number(base.gross?.[k] || 0));
      return { kind: 'revenue', pkg, app: names.get(pkg), body: `인앱 결제 새 매출 ${money(amount, currency)} (주문 ${n}건)`, url: `/#/app/${encodeURIComponent(pkg)}/revenue` };
    })
    .filter(Boolean);
}

/**
 * 광고 새 수입: 이번 달 앱·통화별 광고 수입이 1센트(1원) 넘게 늘면. today: 'YYYY-MM-DD'(한국 날짜)
 * 늘어난 금액('+US$0.12')을 쓰면 크롬이 '스팸일 수 있음'으로 가려서 이번 달 합계만 쓴다(12-19 사장님 폰에서 확인).
 */
export async function admobCheck(env, today) {
  if (!readVapid(env)) return [];
  const month = today.slice(0, 7);
  const rows = (
    await env.DB.prepare('SELECT package_name AS pkg, currency, SUM(earnings) AS e FROM admob_daily WHERE date >= ? GROUP BY package_name, currency').bind(`${month}-01`).all()
  ).results;
  const now = Object.fromEntries(rows.map((r) => [`${r.pkg}|${r.currency}`, Math.round((Number(r.e) || 0) * 100) / 100]));
  const saved = await readJsonMeta(env, 'push_admob');
  if (!saved) {
    await writeMeta(env, 'push_admob', JSON.stringify({ month, totals: now })).run();
    return [];
  }
  const base = saved.month === month ? saved.totals || {} : {}; // 새 달이면 0 부터
  const { grew, next } = growth(base, now, 0.01);
  await writeMeta(env, 'push_admob', JSON.stringify({ month, totals: next })).run();
  if (!grew.length) return [];
  const names = await appNames(env);
  return grew
    .map(([k, , total]) => {
      const [pkg, currency] = k.split('|');
      if (!names.has(pkg)) return null;
      return { kind: 'revenue', pkg, app: names.get(pkg), body: `광고 수입이 늘었습니다 · 이번 달 합계 ${money(total, currency)}`, url: `/#/app/${encodeURIComponent(pkg)}/revenue` };
    })
    .filter(Boolean);
}
