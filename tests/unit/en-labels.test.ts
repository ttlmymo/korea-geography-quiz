// 영어 지도의 얹은 이름표 자리(lib/en-labels.ts): 이웃 칸 안에 놓이지 않고, 넓은 지도에서 서로 겹치지 않는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cellFinder, placeForced, type EnName } from '../../src/lib/en-labels.ts';
import { labelBox } from '../../src/app/map/labelfit.ts';

const sq = (id: string, x0: number, y0: number, x1: number, y1: number) => ({ id, d: `M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z` });
const vb = [0, 0, 1000, 1000], opt = { px: 14, from: 400, wide: 1 };
const name = (id: string, text: string, x: number, y: number, min = 400): EnName => ({ id, text, min, force: true, at: [`${x}%`, `${y}%`] });
const clash = (a: EnName, b: EnName, W: number) => { const A = labelBox(a.text, 14), B = labelBox(b.text, 14); return Math.max(a.min, b.min) <= W && Math.abs(parseFloat(a.at[0]) - parseFloat(b.at[0])) * W / 100 < (A.w + B.w) / 2 - 8 && Math.abs(parseFloat(a.at[1]) - parseFloat(b.at[1])) * W / 100 < (A.h + B.h) / 2 - 6; };

test('오른쪽 끝 칸의 이름이 왼쪽 이웃 칸으로 밀려나지 않는다', () => {
  const items = [sq('a', 500, 300, 880, 700), sq('b', 880, 300, 990, 700)], at = cellFinder(items, vb);
  const ns = [name('a', 'Seohae-gu', 80, 50), name('b', 'Namdong-\ngu', 93, 50, 600)];
  placeForced(ns, at, vb, opt);
  for (const n of ns) assert.notEqual(at(parseFloat(n.at[0]), parseFloat(n.at[1])), n.id === 'a' ? 'b' : 'a', n.text);
  for (const W of [640, 760]) assert.equal(clash(ns[0], ns[1], W), false, `${W}px 에서 겹침`);
});

test('작은 칸이 촘촘해도 가운데는 남의 칸에 들지 않고 PC 폭에서 겹치지 않는다', () => {
  const items = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => sq(`${i}${j}`, 200 + i * 170, 200 + j * 120, 370 + i * 170, 320 + j * 120))), at = cellFinder(items, vb);
  const ns = items.map((it, k) => name(it.id, 'Pyeongchang-\ngun', 28.5 + Math.floor(k / 3) * 17, 26 + (k % 3) * 12));
  placeForced(ns, at, vb, opt);
  for (const n of ns) { const c = at(parseFloat(n.at[0]), parseFloat(n.at[1])); assert.ok(c === '' || c === n.id, `${n.id} 이름이 ${c} 칸에`); }
  for (const W of [640, 760, 840]) for (let i = 0; i < ns.length; i++) for (let j = 0; j < i; j++) assert.equal(clash(ns[i], ns[j], W), false, `${W}px ${ns[i].id}×${ns[j].id}`);
});

test('자리가 넉넉하면 원래 자리 그대로 둔다', () => {
  const items = [sq('a', 0, 0, 500, 1000), sq('b', 500, 0, 1000, 1000)], ns = [name('a', 'Paju-si', 25, 50), name('b', 'Pocheon-si', 75, 50)];
  placeForced(ns, cellFinder(items, vb), vb, opt);
  assert.deepEqual(ns.map((n) => [...n.at, n.min]), [['25.00%', '50.00%', 400], ['75.00%', '50.00%', 400]]);
});
