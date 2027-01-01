// 세계유산 목록 확인(tools/heritage-check.mjs): 판단만 본다. 자료를 받지도, 파일을 쓰지도, 알림을 보내지도 않는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HERITAGE, HERITAGE_ALL } from '../../src/app/heritage.ts';
import { HERITAGE_CHECK } from '../../src/app/heritage-check.ts';
import { due, judge, stateText, toRow } from '../../tools/heritage-check.mjs';

type Row = { site: number; en: string; dates: string; parts: number; danger: boolean };
const known = JSON.parse(fs.readFileSync(new URL('../../tools/heritage-list.json', import.meta.url), 'utf8')) as (Row & { ko: string })[];
const S0 = { checked: '2027-01', ran: '2027-01', missing: [] as number[], removed: [] as number[] };
const rows = (f: (r: Row) => Row | null = (r) => r): Row[] => known.map(({ ko: _, ...r }) => f(r)).filter((r): r is Row => !!r);
const run = (s: typeof S0, r: Row[], month = '2027-02', world = 1273) => judge(s, known, r, world, month);

test('같으면: 기준 달을 바꿔 다시 올리고 그대로라고 알린다. 같은 달에 또 돌면 올리지 않는다', () => {
  const a = run(S0, rows());
  assert.deepEqual(a.state, { ...S0, checked: '2027-02', ran: '2027-02' });
  assert.ok(a.deploy && a.notes.length === 1);
  assert.match(a.notes[0], /바뀐 것이 없어요\. 우리나라 세계유산 17건[\s\S]*'2027년 2월 기준'/);
  assert.equal(run(a.state, rows()).deploy, false);
  assert.ok(due(S0, '2027-02') && !due(a.state, '2027-02') && due({ ...a.state, missing: [738] }, '2027-02'));
});

test('새 등재: 알림만. 문제와 기준 달은 그대로다', () => {
  const a = run(S0, [...rows(), { site: 1999, en: 'New Site', dates: '2027', parts: 1, danger: false }]);
  assert.deepEqual(a.state, { ...S0, ran: '2027-02' });
  assert.equal(a.deploy, false);
  assert.equal(a.notes.length, 1);
  assert.match(a.notes[0], /새로 등재.*New Site \(2027\)[\s\S]*list\/1999/);
});

test('빠짐: 첫 확인은 알림만, 두 번째도 없으면 그 유산만 빼고 올린다. 그사이 돌아오면 빼지 않는다', () => {
  const less = rows((r) => (r.site === 738 ? null : r));
  const a = run(S0, less);
  assert.deepEqual(a.state, { ...S0, ran: '2027-02', missing: [738] });
  assert.equal(a.deploy, false);
  assert.match(a.notes[0], /안 보이는.*종묘/);
  const b = run(a.state, less);
  assert.deepEqual(b.state, { checked: '2027-02', ran: '2027-02', missing: [], removed: [738] });
  assert.ok(b.deploy && b.notes.length === 1 && /두 번 확인.*종묘/.test(b.notes[0]));
  assert.deepEqual(run(a.state, rows()).state, { ...S0, checked: '2027-02', ran: '2027-02' });
  // 뺀 뒤에는 남은 건수로 그대로라고 알리고, 다시 나타나면 되살리지 않고 알린다
  const q = run(b.state, less, '2027-03').notes;
  assert.ok(q.length === 1 && /바뀐 것이 없어요.*16건/.test(q[0]));
  const c = run(b.state, rows(), '2027-03');
  assert.ok(!c.deploy && c.state.removed.includes(738) && /다시 있어요: 종묘/.test(c.notes[0]));
  // 다른 유산이 빠진 것은 두 번째로 치지 않는다
  assert.deepEqual(run({ ...S0, missing: [816] }, less).state.missing, [738]);
});

test('자료 오류: 여럿이 한꺼번에 빠지거나 기록이 덜 오면 아무것도 바꾸지 않고 알린다', () => {
  const bad = [
    run(S0, rows((r) => (r.site < 800 ? null : r))), run(S0, []), run(S0, rows(), '2027-02', 300), run(S0, rows(), '2027-02', NaN),
    run(S0, rows((r) => (r.site === 738 ? { ...r, site: NaN } : r))), run(S0, [...rows(), rows()[0]]),
  ];
  for (const a of bad) { assert.deepEqual(a.state, S0); assert.equal(a.deploy, false); assert.match(a.notes.join(), /자료가 이상해서/); }
});

test('바뀜: 이름·확대·구성 수·위험 목록은 알림만', () => {
  for (const p of [{ en: 'X' }, { dates: '2021, 2026, 2028' }, { parts: 9 }, { danger: true }] as Partial<Row>[]) {
    const a = run(S0, rows((r) => (r.site === 1591 ? { ...r, ...p } : r)));
    assert.ok(!a.deploy && a.state.checked === '2027-01' && a.notes.length === 1 && /한국의 갯벌/.test(a.notes[0]));
  }
});

test('자료와 번호: 문제의 번호는 모두 목록에 있고 갯벌만 문제가 없다. 상태 파일은 값만 바뀐다', () => {
  const sites = new Set(HERITAGE_ALL.map((o) => o.site));
  assert.deepEqual(known.map((k) => k.site).filter((s) => !sites.has(s)), [1591]);
  for (const s of sites) assert.ok(known.some((k) => k.site === s), String(s));
  for (const o of HERITAGE_ALL) { const y = /((?:19|20)\d\d)년에[^.]*등재/.exec(o.storyKo)![1]; assert.ok(known.find((k) => k.site === o.site)!.dates.startsWith(y), `${o.ko} ${o.site}`); }
  assert.ok(HERITAGE.every((o) => !HERITAGE_CHECK.removed.includes(o.site)));
  const src = fs.readFileSync(new URL('../../src/app/heritage-check.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(stateText(src, HERITAGE_CHECK), src);
  const t = stateText(src, { checked: '2027-02', ran: '2027-03', missing: [1], removed: [2, 3] });
  assert.match(t, /checked: '2027-02',\n  ran: '2027-03',\n  missing: \[1\],\n  removed: \[2, 3\],\n\};\n$/);
  assert.ok(t.startsWith(src.slice(0, src.indexOf('= {'))));
  assert.deepEqual(toRow({ id_no: '738', name_en: 'J', secondary_dates: '1995', components_count: 1, danger: 'false' }), { site: 738, en: 'J', dates: '1995', parts: 1, danger: false });
});
