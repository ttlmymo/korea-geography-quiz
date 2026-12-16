// 수입 시험: 보고서 읽기(zip·CSV), 합계 계산, 바뀐 보고서만 다시 읽기, 버킷 연결, 볼 수 있는 사람
import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { unzip } from '../src/zip.js';
import { parseCsv, decodeText, num } from '../src/csv.js';
import { parseSales, parseEarnings, classify, syncRevenue, revenueForApp, gcsSource, fileGroup, normalizeBucket } from '../src/revenue.js';
import { demoRevenueSource } from '../src/demo.js';
import worker from '../src/worker.js';
import { makeD1 } from './d1-shim.mjs';

/** 시험용 zip 만들기(파일 하나) */
function makeZip(name, content, { store = false } = {}) {
  const raw = Buffer.from(content);
  const data = store ? raw : deflateRawSync(raw);
  const nameBuf = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(store ? 0 : 8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(raw.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(store ? 0 : 8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(raw.length, 24);
  central.writeUInt16LE(nameBuf.length, 28);
  central.writeUInt32LE(0, 42);
  const cdOffset = local.length + nameBuf.length + data.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + nameBuf.length, 12);
  end.writeUInt32LE(cdOffset, 16);
  return new Uint8Array(Buffer.concat([local, nameBuf, data, central, nameBuf, end]));
}

test('zip 풀기: deflate 와 저장 방식 모두', async () => {
  for (const store of [false, true]) {
    const files = await unzip(makeZip('salesreport_202612.csv', '가,나\n1,2\n', { store }));
    assert.equal(files.length, 1);
    assert.equal(files[0].name, 'salesreport_202612.csv');
    assert.equal(new TextDecoder().decode(files[0].data), '가,나\n1,2\n');
  }
  await assert.rejects(unzip(new Uint8Array([1, 2, 3])), /zip 파일이 아닙니다/);
});

test('CSV: 따옴표 안의 쉼표·줄바꿈·"" 와 UTF-16 글자', () => {
  const rows = parseCsv('a,b,c\r\n"1,200","말 ""따옴표""","두\n줄"\n');
  assert.deepEqual(rows[1], ['1,200', '말 "따옴표"', '두\n줄']);
  const utf16 = new Uint8Array([0xff, 0xfe, ...new Uint8Array(Buffer.from('가,b', 'utf16le'))]);
  assert.equal(decodeText(utf16), '가,b');
  assert.equal(num('₩1,200'), 1200);
  assert.equal(num('-3.50'), -3.5);
});

const SALES = `Order Number,Order Charged Date,Financial Status,Product ID,Product Type,SKU ID,Currency of Sale,Charged Amount
A1,2026-12-01,Charged,com.a.app,inapp,coins,KRW,"1,200"
A2,2026-12-01,Charged,com.a.app,inapp,coins,KRW,"1,200"
A3,2026-12-01,Refund,com.a.app,inapp,coins,KRW,"1,200"
A4,2026-12-02,Charged,com.a.app,subscription,premium,USD,1.99
A5,2026-12-02,Pending,com.a.app,inapp,coins,KRW,"1,200"
A6,"Dec 3, 2026",Charged,com.b.app,inapp,theme,KRW,500
`;

test('판매 보고서: 일별·상품별 합계, 환불은 따로, 대기 주문은 빼기', () => {
  const { daily, products } = parseSales(SALES);
  const d1 = daily.find((d) => d.pkg === 'com.a.app' && d.date === '2026-12-01');
  assert.deepEqual({ orders: d1.orders, refunds: d1.refunds, gross: d1.gross, refunded: d1.refunded }, { orders: 3, refunds: 1, gross: 3600, refunded: 1200 });
  assert.equal(daily.find((d) => d.currency === 'USD').gross, 1.99);
  assert.equal(daily.find((d) => d.pkg === 'com.b.app').date, '2026-12-03');
  const coins = products.find((p) => p.sku === 'coins');
  assert.deepEqual({ count: coins.count, amount: coins.amount, refunds: coins.refunds }, { count: 2, amount: 2400, refunds: 1 });
  assert.equal(products.find((p) => p.sku === 'premium').type, 'subscription');
});

test('수익 보고서: 매출·수수료·세금·환불을 나누고 실수령을 더한다', () => {
  assert.equal(classify('Google fee refund'), 'fees');
  assert.equal(classify('Tax refund'), 'taxes');
  assert.equal(classify('Charge refund'), 'refunds');
  assert.equal(classify('Charge'), 'charges');
  const csv = `Transaction Type,Product id,Merchant Currency,Amount (Merchant Currency)
Charge,com.a.app,KRW,"11,000"
Tax,com.a.app,KRW,-1000
Google fee,com.a.app,KRW,-1500
Charge refund,com.a.app,KRW,-1100
Google fee refund,com.a.app,KRW,150
Charge,com.b.app,KRW,500
`;
  const rows = parseEarnings(csv);
  const a = rows.find((r) => r.pkg === 'com.a.app');
  assert.deepEqual(
    { charges: a.charges, fees: a.fees, taxes: a.taxes, refunds: a.refunds, net: a.net },
    { charges: 11000, fees: -1350, taxes: -1000, refunds: -1100, net: 7550 },
  );
  assert.equal(rows.length, 2);
});

test('보고서 파일 이름과 버킷 이름', () => {
  assert.deepEqual(fileGroup('sales/salesreport_202612.zip'), { kind: 'sales', month: '2026-12' });
  assert.deepEqual(fileGroup('earnings/earnings_202611_1234567890-2.zip'), { kind: 'earnings', month: '2026-11' });
  assert.equal(fileGroup('stats/installs/x.csv'), null);
  assert.equal(normalizeBucket(' gs://pubsite_prod_rev_123/ '), 'pubsite_prod_rev_123');
});

test('동기화: 처음엔 다 읽고, 다음엔 바뀐 보고서만 읽는다', async () => {
  const db = makeD1();
  const now = new Date('2026-12-12T00:00:00Z');
  const src = demoRevenueSource(now);
  let reads = 0;
  const counting = { list: src.list, read: (n) => (reads++, src.read(n)) };

  const first = await syncRevenue(db, counting, { now, maxGroups: 4 });
  assert.equal(first.processed, 4);
  assert.equal(first.pending, 7); // 판매 6 + 수익 5 = 11 묶음
  const second = await syncRevenue(db, counting, { now, maxGroups: 20 });
  assert.equal(second.processed, 7);
  assert.equal(reads, 11);
  assert.equal((await syncRevenue(db, counting, { now })).processed, 0);
  assert.equal(reads, 11, '바뀌지 않으면 다시 읽지 않는다');

  const rv = await revenueForApp(db, 'com.example.demoapp');
  assert.equal(rv.month, '2026-12');
  assert.equal(rv.months.length, 6);
  assert.equal(rv.daily.at(-1).date, '2026-12-12');
  assert.ok(rv.products.some((p) => p.sku === 'premium_monthly' && p.type === 'subscription'));
  assert.equal(rv.monthly[0].month, '2026-11');
  assert.equal(rv.monthly[0].currency, 'KRW');
  const m = rv.monthly[0];
  assert.ok(Math.abs(m.charges + m.fees + m.taxes + m.refunds + m.other - m.net) < 1);
  assert.ok(m.fees < 0 && m.taxes < 0 && m.net < m.charges);

  // 이번 달 보고서가 갱신되면 그 달만 다시 읽고, 합계는 두 배가 되지 않는다
  const before = (await db.prepare("SELECT SUM(orders) AS n FROM revenue_daily WHERE substr(date,1,7)='2026-12'").first()).n;
  const later = new Date('2026-12-13T00:00:00Z');
  const src2 = demoRevenueSource(later);
  const r3 = await syncRevenue(db, src2, { now: later });
  assert.equal(r3.processed, 1);
  const after = (await db.prepare("SELECT SUM(orders) AS n FROM revenue_daily WHERE substr(date,1,7)='2026-12'").first()).n;
  assert.ok(after > before && after < before * 1.5);
});

test('버킷 연결: 목록을 여러 쪽 받아 오고, zip 을 풀어 CSV 를 읽는다', async () => {
  const zip = makeZip('salesreport_202612.csv', SALES);
  const seen = [];
  const fakeFetch = async (url, init) => {
    seen.push(url);
    assert.equal(init.headers.Authorization, 'Bearer T');
    const u = new URL(url);
    if (u.pathname.endsWith('/o') && u.searchParams.get('prefix') === 'sales/') {
      if (!u.searchParams.get('pageToken')) return Response.json({ items: [{ name: 'sales/salesreport_202611.zip', generation: '1' }], nextPageToken: 'p2' });
      return Response.json({ items: [{ name: 'sales/salesreport_202612.zip', generation: '9' }] });
    }
    if (u.pathname.endsWith('/o')) return Response.json({});
    if (u.searchParams.get('alt') === 'media') return new Response(zip);
    return new Response('없음', { status: 404 });
  };
  const src = gcsSource('T', 'gs://pubsite_prod_rev_1/', fakeFetch);
  const list = await src.list();
  assert.deepEqual(list.map((f) => f.name), ['sales/salesreport_202611.zip', 'sales/salesreport_202612.zip']);
  assert.ok(seen[0].includes('/b/pubsite_prod_rev_1/o?'));
  const text = await src.read('sales/salesreport_202612.zip');
  assert.ok(seen.at(-1).includes('/o/sales%2Fsalesreport_202612.zip?alt=media'));
  assert.equal(parseSales(text).daily.length, 3); // 12월 1일 원화 · 2일 달러 · 3일 원화(대기 주문은 빠짐)

  const denied = gcsSource('T', 'b', async () => new Response('', { status: 403 }));
  await assert.rejects(denied.list(), /재무 데이터 보기/);
});

// ───────── 볼 수 있는 사람 ─────────
const ORIGIN = 'http://localhost:8787';
function setup() {
  const env = {
    DB: makeD1(),
    OWNER_EMAIL: 'owner@example.com',
    DEV_LOGIN: '1',
    PLAY_SOURCE: 'demo',
    ASSETS: { fetch: async () => new Response('') },
  };
  const client = () => {
    let cookie = '';
    const call = async (method, path, body) => {
      const res = await worker.fetch(
        new Request(ORIGIN + path, {
          method,
          headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), Origin: ORIGIN },
          body: body ? JSON.stringify(body) : undefined,
        }),
        env,
      );
      const set = res.headers.get('Set-Cookie');
      if (set) cookie = set.split(';')[0];
      return { status: res.status, data: await res.json().catch(() => ({})) };
    };
    return { call, get: (p) => call('GET', p), post: (p, b = {}) => call('POST', p, b), patch: (p, b) => call('PATCH', p, b) };
  };
  return { env, client };
}

test('수입: 주인은 보고, 팀원은 주인이 켜 줘야 본다', async () => {
  const { client } = setup();
  const owner = client();
  await owner.post('/api/session', { devEmail: 'owner@example.com' });
  await owner.post('/api/apps', { packageName: 'com.example.demoapp' }); // 처음 등록 때 수입도 가져온다
  const mine = await owner.get('/api/apps/com.example.demoapp/revenue');
  assert.equal(mine.status, 200);
  assert.ok(mine.data.daily.length > 0);
  assert.ok(mine.data.status.syncedAt);
  assert.ok((await owner.get('/api/apps')).data.apps[0].revenue.sales.length > 0);

  const { data: inv } = await owner.post('/api/invites', { apps: ['com.example.demoapp'] });
  const dev = client();
  const joined = await dev.post('/api/join', { devEmail: 'dev@example.com', code: inv.code });
  assert.equal(joined.data.me.canViewRevenue, false);
  assert.equal((await dev.get('/api/apps/com.example.demoapp/revenue')).status, 403);
  assert.equal((await dev.get('/api/revenue/status')).status, 403);
  assert.equal((await dev.get('/api/apps')).data.apps[0].revenue, undefined, '앱 목록에도 수입이 실리지 않는다');
  assert.equal((await dev.patch('/api/members/dev%40example.com', { canViewRevenue: true })).status, 403, '팀원이 스스로 켤 수 없다');
  assert.equal((await dev.post('/api/revenue/sync')).status, 403);

  const team = await owner.patch('/api/members/dev%40example.com', { canViewRevenue: true });
  assert.equal(team.data.members[0].canViewRevenue, true);
  assert.equal((await dev.get('/api/apps/com.example.demoapp/revenue')).status, 200);
  assert.equal((await dev.get('/api/me')).data.me.canViewRevenue, true);
  // 다시 로그인해도 권한이 따라온다
  assert.equal((await client().post('/api/session', { devEmail: 'dev@example.com' })).data.me.canViewRevenue, true);

  await owner.patch('/api/members/dev%40example.com', { canViewRevenue: false });
  assert.equal((await dev.get('/api/apps/com.example.demoapp/revenue')).status, 403);
});

test('수입: 달을 골라 볼 수 있고, 이상한 달은 가장 최근 달로', async () => {
  const { client } = setup();
  const owner = client();
  await owner.post('/api/session', { devEmail: 'owner@example.com' });
  await owner.post('/api/apps', { packageName: 'com.example.demoapp' });
  const all = await owner.get('/api/apps/com.example.demoapp/revenue');
  const prev = all.data.months[1];
  const picked = await owner.get(`/api/apps/com.example.demoapp/revenue?month=${prev}`);
  assert.equal(picked.data.month, prev);
  assert.ok(picked.data.daily.every((d) => d.date.startsWith(prev)));
  const bad = await owner.get("/api/apps/com.example.demoapp/revenue?month=2026-12';--");
  assert.equal(bad.data.month, all.data.months[0]);
});

test('수입: 버킷을 설정하지 않으면 알아듣기 쉬운 안내', async () => {
  const { env, client } = setup();
  delete env.PLAY_SOURCE;
  const owner = client();
  await owner.post('/api/session', { devEmail: 'owner@example.com' });
  const r = await owner.post('/api/revenue/sync');
  assert.equal(r.status, 400);
  assert.match(r.data.error, /PLAY_REPORTS_BUCKET/);
  assert.equal((await owner.get('/api/revenue/status')).data.configured, false);
});
