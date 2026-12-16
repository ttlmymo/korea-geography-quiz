// 인앱 결제 수입: Play Console 이 Cloud Storage 버킷에 올려 두는 재무 보고서를 읽어 '합계만' D1 에 담는다.
// - 판매 보고서 sales/salesreport_YYYYMM.zip  : 주문 하나에 한 줄, 매일 갱신, 구매자 통화
// - 수익 보고서 earnings/earnings_YYYYMM_*.zip : 다음 달 초에 나옴, 수수료·세금·환불까지, 판매자 통화(실수령)
// 주문 번호·구매자 지역 같은 원본 행은 저장하지 않는다.

import { csvObjects, num, decodeText } from './csv.js';
import { unzip } from './zip.js';
import { admobSummary, admobForApp } from './admob.js';

const KEEP_MONTHS = 13;
const pad = (n) => String(n).padStart(2, '0');
const round2 = (n) => Math.round(n * 100) / 100;

function pick(o, ...keys) {
  for (const k of keys) if (o[k] != null && o[k] !== '') return o[k];
  return '';
}

export function toYmd(s) {
  const v = String(s || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  const t = Date.parse(v);
  if (Number.isNaN(t)) return '';
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const TYPE_LABEL = { inapp: '인앱 상품', subscription: '구독', paidapp: '유료 앱' };
const typeOf = (s) => {
  const t = String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  return TYPE_LABEL[t] ? t : t || 'inapp';
};

/** 판매 보고서 CSV → 일별·상품별 합계 */
export function parseSales(text) {
  const daily = new Map();
  const products = new Map();
  for (const r of csvObjects(text)) {
    const pkg = pick(r, 'productid');
    if (!pkg) continue;
    const status = pick(r, 'financialstatus').toLowerCase();
    const isRefund = status.includes('refund');
    const isCharged = status.includes('charged') || status.includes('complete');
    if (!isRefund && !isCharged) continue; // 대기·취소 등은 세지 않는다
    const date = toYmd(pick(r, 'orderchargeddate', 'ordercreatedate'));
    if (!date) continue;
    const currency = pick(r, 'currencyofsale', 'buyercurrency') || '???';
    const amount = num(pick(r, 'chargedamount', 'itemprice'));

    const dk = `${pkg}|${date}|${currency}`;
    const d = daily.get(dk) || { pkg, date, currency, orders: 0, refunds: 0, gross: 0, refunded: 0 };
    d.orders++;
    d.gross += amount;
    if (isRefund) {
      d.refunds++;
      d.refunded += amount;
    }
    daily.set(dk, d);

    const type = typeOf(pick(r, 'producttype'));
    const sku = pick(r, 'skuid') || (type === 'paidapp' ? '(앱 구매)' : pkg);
    const month = date.slice(0, 7);
    const pk = `${pkg}|${month}|${sku}|${currency}`;
    const p = products.get(pk) || { pkg, month, sku, type, currency, count: 0, amount: 0, refunds: 0 };
    if (isRefund) p.refunds++;
    else {
      p.count++;
      p.amount += amount;
    }
    products.set(pk, p);
  }
  return { daily: [...daily.values()], products: [...products.values()] };
}

/** 거래 종류 → 칸. 'Google fee refund' 는 수수료로, 'Tax refund' 는 세금으로 센다 */
export function classify(type) {
  const t = String(type || '').toLowerCase();
  if (t.includes('fee')) return 'fees';
  if (t.includes('tax')) return 'taxes';
  if (t.includes('refund')) return 'refunds';
  if (t.includes('charge')) return 'charges';
  return 'other';
}

/** 수익 보고서 CSV → 앱·통화별 월 합계 */
export function parseEarnings(text) {
  const m = new Map();
  for (const r of csvObjects(text)) {
    const pkg = pick(r, 'productid');
    if (!pkg) continue;
    const currency = pick(r, 'merchantcurrency') || '???';
    const amount = num(pick(r, 'amountmerchantcurrency'));
    const k = `${pkg}|${currency}`;
    const o = m.get(k) || { pkg, currency, charges: 0, fees: 0, taxes: 0, refunds: 0, other: 0, net: 0 };
    o[classify(pick(r, 'transactiontype'))] += amount;
    o.net += amount;
    m.set(k, o);
  }
  return [...m.values()];
}

// ───────── Cloud Storage ─────────
const GCS = 'https://storage.googleapis.com/storage/v1/b/';

export function normalizeBucket(s) {
  return String(s || '')
    .trim()
    .replace(/^gs:\/\//, '')
    .replace(/\/.*$/, '');
}

export function gcsSource(token, bucketInput, fetchImpl = fetch) {
  const bucket = normalizeBucket(bucketInput);
  const get = async (url) => {
    const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      if (res.status === 403 || res.status === 401)
        throw new Error(`재무 보고서 버킷을 읽을 권한이 없습니다. Play Console 에서 서비스 계정에 '재무 데이터 보기' 계정 권한을 줬는지 확인해 주십시오. (${res.status})`);
      if (res.status === 404) throw new Error(`재무 보고서 버킷(${bucket})을 찾을 수 없습니다. 버킷 이름을 확인해 주십시오.`);
      throw new Error(`재무 보고서를 받지 못했습니다 (${res.status}) ${body.slice(0, 120)}`);
    }
    return res;
  };
  return {
    async list() {
      const out = [];
      for (const prefix of ['sales/', 'earnings/']) {
        let pageToken = '';
        do {
          const q = new URLSearchParams({ prefix, fields: 'items(name,generation),nextPageToken' });
          if (pageToken) q.set('pageToken', pageToken);
          const data = await (await get(`${GCS}${encodeURIComponent(bucket)}/o?${q}`)).json();
          for (const it of data.items || []) out.push({ name: it.name, generation: String(it.generation || '') });
          pageToken = data.nextPageToken || '';
        } while (pageToken);
      }
      return out;
    },
    async read(name) {
      const buf = await (await get(`${GCS}${encodeURIComponent(bucket)}/o/${encodeURIComponent(name)}?alt=media`)).arrayBuffer();
      const files = await unzip(buf);
      const csv = files.find((f) => f.name.toLowerCase().endsWith('.csv')) || files[0];
      if (!csv) throw new Error(`${name} 안에 CSV 가 없습니다.`);
      return decodeText(csv.data);
    },
  };
}

// ───────── 동기화 ─────────
export function fileGroup(name) {
  let m = /^sales\/salesreport_(\d{4})(\d{2})\.zip$/.exec(name);
  if (m) return { kind: 'sales', month: `${m[1]}-${m[2]}` };
  m = /^earnings\/earnings_(\d{4})(\d{2})_[^/]*\.zip$/.exec(name);
  if (m) return { kind: 'earnings', month: `${m[1]}-${m[2]}` };
  return null;
}

function cutoffMonth(now) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (KEEP_MONTHS - 1), 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

async function batch(db, stmts) {
  if (!stmts.length) return;
  if (db.batch) await db.batch(stmts);
  else for (const s of stmts) await s.run();
}

export async function getMeta(db, key) {
  return (await db.prepare('SELECT value FROM meta WHERE key = ?').bind(key).first())?.value ?? null;
}
export async function setMeta(db, key, value) {
  await db
    .prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(key, value == null ? null : String(value))
    .run();
}

/**
 * 바뀐 보고서만 다시 읽는다. 한 번에 maxGroups 묶음(월·종류)까지만 처리하고, 남은 것은 다음 실행에서 한다.
 * source: { list(): [{name, generation}], read(name): CSV 글자 }
 */
export async function syncRevenue(db, source, { now = new Date(), maxGroups = 6 } = {}) {
  const cutoff = cutoffMonth(now);
  const groups = new Map();
  for (const f of await source.list()) {
    const g = fileGroup(f.name);
    if (!g || g.month < cutoff) continue;
    const key = `${g.kind}:${g.month}`;
    if (!groups.has(key)) groups.set(key, { ...g, key, files: [] });
    groups.get(key).files.push(f);
  }
  const done = new Map(
    (await db.prepare('SELECT group_key, signature FROM revenue_files').all()).results.map((r) => [r.group_key, r.signature]),
  );
  const changed = [...groups.values()]
    .map((g) => ({ ...g, signature: g.files.map((f) => `${f.name}@${f.generation}`).sort().join(',') }))
    .filter((g) => done.get(g.key) !== g.signature)
    .sort((a, b) => b.month.localeCompare(a.month) || a.kind.localeCompare(b.kind));

  const todo = changed.slice(0, maxGroups);
  for (const g of todo) {
    const texts = [];
    for (const f of g.files) texts.push(await source.read(f.name));
    const stmts = [];
    if (g.kind === 'sales') {
      stmts.push(db.prepare('DELETE FROM revenue_daily WHERE substr(date, 1, 7) = ?').bind(g.month));
      stmts.push(db.prepare('DELETE FROM revenue_products WHERE month = ?').bind(g.month));
      for (const t of texts) {
        const { daily, products } = parseSales(t);
        for (const d of daily) {
          if (d.date.slice(0, 7) !== g.month) continue;
          stmts.push(
            db
              .prepare(
                'INSERT INTO revenue_daily (package_name, date, currency, orders, refunds, gross, refunded) VALUES (?, ?, ?, ?, ?, ?, ?) ' +
                  'ON CONFLICT(package_name, date, currency) DO UPDATE SET orders = orders + excluded.orders, refunds = refunds + excluded.refunds, gross = gross + excluded.gross, refunded = refunded + excluded.refunded',
              )
              .bind(d.pkg, d.date, d.currency, d.orders, d.refunds, round2(d.gross), round2(d.refunded)),
          );
        }
        for (const p of products) {
          if (p.month !== g.month) continue;
          stmts.push(
            db
              .prepare(
                'INSERT INTO revenue_products (package_name, month, sku, type, currency, count, amount, refunds) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ' +
                  'ON CONFLICT(package_name, month, sku, currency) DO UPDATE SET count = count + excluded.count, amount = amount + excluded.amount, refunds = refunds + excluded.refunds',
              )
              .bind(p.pkg, p.month, p.sku, p.type, p.currency, p.count, round2(p.amount), p.refunds),
          );
        }
      }
    } else {
      stmts.push(db.prepare('DELETE FROM revenue_monthly WHERE month = ?').bind(g.month));
      const merged = new Map();
      for (const t of texts) {
        for (const e of parseEarnings(t)) {
          const k = `${e.pkg}|${e.currency}`;
          const o = merged.get(k) || { ...e, charges: 0, fees: 0, taxes: 0, refunds: 0, other: 0, net: 0 };
          for (const c of ['charges', 'fees', 'taxes', 'refunds', 'other', 'net']) o[c] += e[c];
          merged.set(k, o);
        }
      }
      for (const e of merged.values()) {
        stmts.push(
          db
            .prepare(
              'INSERT INTO revenue_monthly (package_name, month, currency, charges, fees, taxes, refunds, other, net) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            )
            .bind(e.pkg, g.month, e.currency, round2(e.charges), round2(e.fees), round2(e.taxes), round2(e.refunds), round2(e.other), round2(e.net)),
        );
      }
    }
    stmts.push(
      db
        .prepare(
          'INSERT INTO revenue_files (group_key, signature, processed_at) VALUES (?, ?, ?) ON CONFLICT(group_key) DO UPDATE SET signature = excluded.signature, processed_at = excluded.processed_at',
        )
        .bind(g.key, g.signature, new Date().toISOString()),
    );
    await batch(db, stmts);
  }
  // 보관 기간이 지난 달은 지운다
  await db.prepare('DELETE FROM revenue_daily WHERE substr(date, 1, 7) < ?').bind(cutoff).run();
  await db.prepare('DELETE FROM revenue_products WHERE month < ?').bind(cutoff).run();
  await db.prepare('DELETE FROM revenue_monthly WHERE month < ?').bind(cutoff).run();
  return { processed: todo.length, pending: changed.length - todo.length };
}

// ───────── 보여 주기 ─────────
const MONTH_RE = /^\d{4}-\d{2}$/;

export async function revenueForApp(db, pkg, wantMonth) {
  // 달 고르기는 인앱 판매가 있는 달과 애드몹 광고 수입이 있는 달을 합친 목록에서
  const months = (
    await db
      .prepare(
        'SELECT DISTINCT substr(date, 1, 7) AS m FROM revenue_daily WHERE package_name = ?1 UNION SELECT DISTINCT substr(date, 1, 7) AS m FROM admob_daily WHERE package_name = ?1 ORDER BY m DESC',
      )
      .bind(pkg)
      .all()
  ).results.map((r) => r.m);
  const month = MONTH_RE.test(wantMonth || '') && months.includes(wantMonth) ? wantMonth : months[0] || '';
  const daily = month
    ? (
        await db
          .prepare('SELECT date, currency, orders, refunds, gross, refunded FROM revenue_daily WHERE package_name = ? AND substr(date, 1, 7) = ? ORDER BY date')
          .bind(pkg, month)
          .all()
      ).results
    : [];
  const products = month
    ? (
        await db
          .prepare('SELECT sku, type, currency, count, amount, refunds FROM revenue_products WHERE package_name = ? AND month = ? ORDER BY amount DESC')
          .bind(pkg, month)
          .all()
      ).results
    : [];
  const monthly = (
    await db
      .prepare('SELECT month, currency, charges, fees, taxes, refunds, other, net FROM revenue_monthly WHERE package_name = ? ORDER BY month DESC LIMIT 36')
      .bind(pkg)
      .all()
  ).results;
  // 인앱 판매 기록이 한 번이라도 있는 앱인지(광고만 있는 앱이면 화면이 빈 인앱 칸을 줄인다)
  const hasInApp = monthly.length > 0 || !!(await db.prepare('SELECT 1 AS x FROM revenue_daily WHERE package_name = ? LIMIT 1').bind(pkg).first());
  return { months, month, daily, products, monthly, hasInApp, admob: await admobForApp(db, pkg, month) };
}

/** 홈 화면용: 가장 최근 달의 통화별 순매출(판매 보고서)과 가장 최근 실수령(수익 보고서), 가장 최근 달의 광고 예상 수입(애드몹) */
export async function revenueSummary(db, pkg) {
  const latest = (await db.prepare('SELECT MAX(substr(date, 1, 7)) AS m FROM revenue_daily WHERE package_name = ?').bind(pkg).first())?.m;
  const sales = latest
    ? (
        await db
          .prepare(
            'SELECT currency, SUM(orders) AS orders, SUM(gross) - SUM(refunded) AS net FROM revenue_daily WHERE package_name = ? AND substr(date, 1, 7) = ? GROUP BY currency ORDER BY net DESC',
          )
          .bind(pkg, latest)
          .all()
      ).results
    : [];
  const lastEarn = (await db.prepare('SELECT MAX(month) AS m FROM revenue_monthly WHERE package_name = ?').bind(pkg).first())?.m;
  const earnings = lastEarn
    ? (await db.prepare('SELECT currency, net FROM revenue_monthly WHERE package_name = ? AND month = ? ORDER BY net DESC').bind(pkg, lastEarn).all()).results
    : [];
  return { salesMonth: latest || '', sales, earningsMonth: lastEarn || '', earnings, ...(await admobSummary(db, pkg)) };
}
