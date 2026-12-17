// 예시 데이터: 로컬에서 PLAY_SOURCE=demo 로 띄울 때 구글 대신 쓴다. 날짜는 오늘을 기준으로 만든다.
import { addDays, playTodayStr } from '../public/js/progress.js';

export function makeDemoWorkspace(today = playTodayStr()) {
  const pkg = 'com.example.demoapp';
  const pkg2 = 'com.example.memo';
  const d = (n) => addDays(today, n);

  const names = ['김하늘', '이도윤', '박서연', '최민준', '정지우', '강예린', '조하준', '윤수아', '장은우', '임채원', '한지호', '오다인', '서유나'];
  const testers = names.map((name, i) => ({
    id: `t${i}`,
    name,
    email: `tester${i + 1}@example.com`,
    optedInDate: i < 10 ? d(-9) : i < 12 ? d(-8) : d(-3),
    leftDate: i === 4 ? d(-2) : '',
    note: '',
  }));

  const crash = [];
  const anr = [];
  for (let i = 27; i >= 0; i--) {
    const day = d(-i - 2);
    const wobble = Math.sin(i / 3) * 0.002;
    crash.push({ date: day, crashRate: 0.009 + wobble + (i < 6 ? -0.004 : 0), userPerceivedCrashRate: 0.006 + wobble * 0.7 + (i < 6 ? -0.003 : 0), distinctUsers: 14 + (i % 4) });
    anr.push({ date: day, anrRate: 0.004 + Math.cos(i / 4) * 0.0015, userPerceivedAnrRate: 0.0025 + Math.cos(i / 4) * 0.001, distinctUsers: 14 + (i % 4) });
  }

  return {
    apps: [
      { packageName: pkg, displayName: '예시 앱 · 지리 퀴즈' },
      { packageName: pkg2, displayName: '예시 앱 · 메모장' },
    ],
    manual: {
      [pkg]: {
        rule: { required: 12, days: 14 },
        testers,
        notes: [
          { id: 'n1', date: d(-5), text: '박서연: 지도 확대할 때 이름표가 겹쳐 보인다고 함 (1.0.2에서 고침)' },
          { id: 'n2', date: d(-1), text: '한지호: 다크 모드에서 글자가 잘 안 보임' },
        ],
      },
      [pkg2]: { rule: { required: 12, days: 14 }, testers: testers.slice(0, 5).map((t) => ({ ...t, optedInDate: d(-2), leftDate: '' })), notes: [] },
    },
    cache: {
      [pkg]: {
        fetchedAt: new Date().toISOString(),
        tracks: {
          data: [
            { track: 'production', releases: [] },
            {
              track: 'alpha',
              googleGroups: ['demoapp-testers@googlegroups.com'],
              releases: [
                { name: '1.0.3 (5)', versionCodes: ['5'], status: 'completed', releaseNotes: [{ language: 'ko-KR', text: '다크 모드 글자 색을 고쳤어요.' }] },
                { name: '1.0.4 (6)', versionCodes: ['6'], status: 'draft', releaseNotes: [{ language: 'ko-KR', text: '힌트 기능을 넣었어요.' }] },
              ],
            },
            {
              track: 'internal',
              googleGroups: [],
              releases: [{ name: '1.0.4 (6)', versionCodes: ['6'], status: 'completed', releaseNotes: [] }],
            },
          ],
        },
        reviews: {
          data: [
            { id: 'r1', author: '테스터', text: '문제가 잘 나와서 공부하기 좋아요. 힌트가 있으면 좋겠어요.', stars: 4, modified: new Date(Date.now() - 2 * 86400000).toISOString(), version: '1.0.3', device: 'Galaxy S24', android: '34', reply: '' },
          ],
        },
        vitals: {
          data: {
            crash,
            anr,
            issues: [
              { type: 'CRASH', cause: 'java.lang.NullPointerException', location: 'MapView.onLayout', reports: 7, users: 3, lastVersion: '5', uri: '' },
              { type: 'ANR', cause: 'Input dispatching timed out', location: 'MainActivity', reports: 2, users: 2, lastVersion: '4', uri: '' },
            ],
            warnings: [],
          },
        },
      },
      [pkg2]: {
        fetchedAt: new Date().toISOString(),
        // 메모장은 비공개 테스트를 마치고 프로덕션에 출시한 앱(요약에 테스터 조건 대신 '지금 단계'가 나온다)
        tracks: {
          data: [
            { track: 'production', releases: [{ name: '1.0.0 (3)', versionCodes: ['3'], status: 'completed', releaseNotes: [] }] },
            { track: 'alpha', googleGroups: [], releases: [{ name: '0.9.0 (1)', versionCodes: ['1'], status: 'completed', releaseNotes: [] }] },
          ],
        },
        reviews: { data: [] },
        vitals: { data: { crash: [], anr: [], issues: [], warnings: [] } },
      },
    },
  };
}

// ───────── 예시 수입(실제 재무 보고서와 같은 CSV 모양) ─────────
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
const fmtAmount = (n, cur) => (cur === 'KRW' ? Math.round(n).toLocaleString('en-US') : n.toFixed(2));

const DEMO_PRODUCTS = [
  { pkg: 'com.example.demoapp', title: '예시 앱 · 지리 퀴즈', sku: 'hint_pack_10', type: 'inapp', krw: 1200, usd: 0.99, weight: 5 },
  { pkg: 'com.example.demoapp', title: '예시 앱 · 지리 퀴즈', sku: 'remove_ads', type: 'inapp', krw: 3300, usd: 2.49, weight: 2 },
  { pkg: 'com.example.demoapp', title: '예시 앱 · 지리 퀴즈', sku: 'premium_monthly', type: 'subscription', krw: 2900, usd: 1.99, weight: 3 },
  { pkg: 'com.example.memo', title: '예시 앱 · 메모장', sku: 'theme_pack', type: 'inapp', krw: 1500, usd: 0.99, weight: 1 },
];

function demoOrders(year, month, lastDay) {
  const r = rng(year * 100 + month);
  const orders = [];
  const totalWeight = DEMO_PRODUCTS.reduce((s, p) => s + p.weight, 0);
  for (let day = 1; day <= lastDay; day++) {
    const n = Math.floor(r() * 6) + (day % 7 === 6 || day % 7 === 0 ? 4 : 1);
    for (let i = 0; i < n; i++) {
      let w = r() * totalWeight;
      const p = DEMO_PRODUCTS.find((x) => (w -= x.weight) < 0) || DEMO_PRODUCTS[0];
      const foreign = r() < 0.12;
      orders.push({
        id: `GPA.0000-${year}${month}${day}-${i}`,
        date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        p,
        currency: foreign ? 'USD' : 'KRW',
        price: foreign ? p.usd : p.krw,
        country: foreign ? 'US' : 'KR',
        refund: r() < 0.03,
      });
    }
  }
  return orders;
}

function salesCsv(orders) {
  const head = 'Order Number,Order Charged Date,Order Charged Timestamp,Financial Status,Device Model,Product Title,Product ID,Product Type,SKU ID,Currency of Sale,Item Price,Taxes Collected,Charged Amount,City of Buyer,State of Buyer,Postal Code of Buyer,Country of Buyer';
  const rows = orders.map((o) =>
    [o.id, o.date, '0', o.refund ? 'Refund' : 'Charged', 'demo', o.p.title, o.p.pkg, o.p.type, o.p.sku, o.currency, fmtAmount(o.price, o.currency), '0', fmtAmount(o.price, o.currency), '', '', '', o.country]
      .map(q)
      .join(','),
  );
  return [head, ...rows].join('\n') + '\n';
}

function earningsCsv(orders) {
  const head = 'Description,Transaction Date,Transaction Time,Tax Type,Transaction Type,Refund Type,Product Title,Product id,Product Type,Sku Id,Hardware,Buyer Country,Buyer State,Buyer Postal Code,Buyer Currency,Amount (Buyer Currency),Currency Conversion Rate,Merchant Currency,Amount (Merchant Currency)';
  const rows = [];
  for (const o of orders) {
    const krw = o.currency === 'KRW' ? o.price : Math.round(o.price * 1380);
    const line = (type, amount) =>
      rows.push([o.id, o.date, '00:00:00 PST', '', type, '', o.p.title, o.p.pkg, o.p.type, o.p.sku, 'demo', o.country, '', '', o.currency, '', '', 'KRW', Math.round(amount)].map(q).join(','));
    const vat = krw / 11;
    line('Charge', krw);
    line('Tax', -vat);
    line('Google fee', -(krw - vat) * 0.15);
    if (o.refund) {
      line('Charge refund', -krw);
      line('Tax refund', vat);
      line('Google fee refund', (krw - vat) * 0.15);
    }
  }
  return [head, ...rows].join('\n') + '\n';
}

/** syncRevenue 에 넘길 예시 원본: 최근 6개월 판매 보고서 + 지난 5개월 수익 보고서 */
export function demoRevenueSource(now = new Date()) {
  const files = [];
  const texts = new Map();
  for (let i = 0; i < 6; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const ym = `${y}${String(m).padStart(2, '0')}`;
    const lastDay = i === 0 ? now.getUTCDate() : new Date(Date.UTC(y, m, 0)).getUTCDate();
    const orders = demoOrders(y, m, lastDay);
    const sales = `sales/salesreport_${ym}.zip`;
    files.push({ name: sales, generation: i === 0 ? `${lastDay}` : '1' });
    texts.set(sales, salesCsv(orders));
    if (i > 0) {
      const earn = `earnings/earnings_${ym}_000000000000-1.zip`;
      files.push({ name: earn, generation: '1' });
      texts.set(earn, earningsCsv(orders));
    }
  }
  return {
    list: async () => files,
    read: async (name) => texts.get(name),
  };
}

/**
 * syncAdmob 에 넘길 예시 애드몹: 두 예시 앱에 광고가 붙어 있고, 광고가 하나도 안 나간 날은 줄이 없다.
 * 날짜로 값을 정해서 몇 번을 받아도 같은 값이 나온다.
 */
export function demoAdmobSource() {
  const apps = [
    { appId: 'ca-app-pub-0000000000000000~0000000001', packageName: 'com.example.demoapp', name: '예시 앱 · 지리 퀴즈', scale: 3 },
    // 스토어에 연결되지 않은 앱: 현황판 앱과 이름이 같아서 이름으로 짝지어진다
    { appId: 'ca-app-pub-0000000000000000~0000000002', packageName: '', name: '예시 앱 · 메모장', scale: 1 },
    // 스토어 연결도 없고 이름이 같은 현황판 앱도 없는 앱: 빠진다
    { appId: 'ca-app-pub-0000000000000000~0000000003', packageName: '', name: '다른 앱', scale: 1 },
  ];
  const int = (n) => ({ integerValue: String(n) });
  return {
    account: async () => ({ publisherId: 'pub-0000000000000000', reportingTimeZone: 'Asia/Seoul', currencyCode: 'USD' }),
    apps: async () => apps.map(({ appId, packageName, name }) => ({ appId, packageName, name, platform: 'ANDROID' })),
    report: async (_pub, start, end) => {
      const out = [{ header: { localizationSettings: { currencyCode: 'USD' } } }];
      for (let t = Date.parse(`${start}T00:00:00Z`); t <= Date.parse(`${end}T00:00:00Z`); t += 86400000) {
        const d = new Date(t);
        const key = d.toISOString().slice(0, 10).replaceAll('-', '');
        for (const [i, a] of apps.entries()) {
          const n = (d.getUTCDate() * 37 + d.getUTCMonth() * 11 + i * 5) % 17;
          if (n === 0) continue;
          const shown = (30 + n * 7) * a.scale;
          const micros = Math.round(shown * (600 + (n % 5) * 120));
          out.push({
            row: {
              dimensionValues: { DATE: { value: key }, APP: { value: a.appId } },
              metricValues: { ESTIMATED_EARNINGS: { microsValue: String(micros) }, IMPRESSIONS: int(shown), CLICKS: int(n % 4), AD_REQUESTS: int(shown + 9), MATCHED_REQUESTS: int(shown + 3) },
            },
          });
        }
      }
      out.push({ footer: { matchingRowCount: String(out.length - 1) } });
      return out;
    },
  };
}

/** 예시 아이콘: 첫 예시 앱만 그림이 있고, 나머지는 화면이 이름 첫 글자로 대신한다 */
export function demoIcon(pkg) {
  return pkg === 'com.example.demoapp' ? '/icons/icon-192.png' : '';
}
