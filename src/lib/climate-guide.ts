// 가이드 G12 '기후 그래프 읽는 법'의 숫자와 그림 재료. 값은 '기후 그래프 찾기' 판과 같은 기상청 기후평년값(app/climate.ts)이다.
// 글의 문장이 기대는 사실을 아래에서 확인해, 평년값을 바꿔 문장과 어긋나면 빌드를 멈춘다
import fs from 'node:fs';
import path from 'node:path';
import { PIN_R, STATIONS, rainShare, spreadPins, stationOf, yearRain, type Station } from '../app/climate';
import { buildShapes, type Topology } from '../app/map/shapes';
import { snapD } from '../app/map/locator';
import { project } from '../app/map/project';
import { DATA_VER } from '../consts';

/** 1월이 추운 차례. 지도 번호와 표의 차례 */
export const ROWS: readonly Station[] = [...STATIONS].sort((a, b) => a.temp[0] - b.temp[0]);
export const jan = (s: Station) => s.temp[0];
export const aug = (s: Station) => s.temp[7];
/** 가장 더운 달과 가장 추운 달 평균기온의 차 */
export const gap = (s: Station) => Math.max(...s.temp) - Math.min(...s.temp);
export const topRain = (s: Station) => Math.max(...s.rain);
export const topMonth = (s: Station) => s.rain.indexOf(topRain(s)) + 1;
export const summer = (s: Station) => Math.round(rainShare(s, [6, 7, 8]) * 100);
export const winter = (s: Station) => Math.round(rainShare(s, [12, 1, 2]) * 100);
export const S = (id: string) => stationOf(id);
export const t1 = (v: number) => v.toFixed(1);
export const mm = (v: number) => String(Math.round(v));
export const mmYear = (s: Station) => mm(yearRain(s));

const must = (ok: boolean, why: string) => { if (!ok) throw new Error(`G12: ${why} — 글과 자료가 다름`); };
const max = (f: (s: Station) => number) => STATIONS.reduce((a, b) => (f(b) > f(a) ? b : a)).id;
const min = (f: (s: Station) => number) => STATIONS.reduce((a, b) => (f(b) < f(a) ? b : a)).id;
must(STATIONS.every((s) => jan(s) === Math.min(...s.temp) && aug(s) === Math.max(...s.temp)), '모든 곳에서 1월이 가장 춥고 8월이 가장 덥다');
must(STATIONS.every((s) => topMonth(s) === 7 || topMonth(s) === 8), '비가 가장 많은 달은 7월 아니면 8월');
must(max(jan) === 'seogwipo' && max(gap) === 'cheorwon' && min(gap) === 'seogwipo', '1월이 가장 따뜻한 곳 · 연교차가 가장 큰 곳과 작은 곳');
must(STATIONS.filter((s) => aug(s) < 20).map((s) => s.id).join() === 'daegwallyeong', '8월이 20℃ 아래인 곳은 대관령뿐');
must(max(topRain) === 'seoul' && min(yearRain) === 'baengnyeongdo' && max(yearRain) === 'seogwipo', '가장 긴 막대 · 한 해 강수량이 가장 적은 곳과 많은 곳');
must(max(winter) === 'ulleungdo' && STATIONS.every((s) => s.id === 'ulleungdo' || winter(s) <= 12), '겨울 비율은 울릉도만 높다');
must([4, 5, 6, 7].every((i) => S('geoje').rain[i] > 200) && Math.max(...S('geoje').rain.slice(0, 4)) < 200, '거제는 5월부터 8월까지 달마다 200mm 넘게');
must(aug(S('jeju')) === aug(S('seogwipo')) && S('seogwipo').rain[4] > 2 * S('jeju').rain[4], '제주와 서귀포: 8월 기온은 같고 5월 비는 두 배 넘게');
must(aug(S('busan')) - aug(S('geoje')) < 0.2 && jan(S('busan')) - jan(S('geoje')) < 1.1, '부산과 거제의 기온이 비슷하다');
must(S('ulleungdo').rain[0] > S('ulleungdo').rain[3], '울릉도는 1월 강수량이 4월보다 많다');

/* ---------- 12곳의 자리를 적은 작은 전국 지도 ---------- */
const W = 320;
const [X0, Y0] = project(124.35, 38.65), [X1, Y1] = project(131.5, 32.95);
export function stationMap(label: string): string {
  const topo = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data/geo', DATA_VER, 'sido.topo.json'), 'utf8')) as Topology;
  const geos = topo.objects.sido.geometries as unknown as { properties: { id: string; l: [number, number, number] } }[];
  const sh = buildShapes(topo, { layer: 'sido', idKey: 'id', ids: geos.map((g) => g.properties.id), far: false }, Object.fromEntries(geos.map((g) => [g.properties.id, g.properties.l])));
  const k = W / (X1 - X0), H = Math.round((Y1 - Y0) * k), f = { w: W, h: H, k, x0: X0, y0: Y0, ox: 0, oy: 0 };
  const at = spreadPins(ROWS.map((s) => { const [x, y] = project(s.lon, s.lat); return [(x - X0) * k, (y - Y0) * k] as [number, number]; }), W, H);
  const pins = at.map(([x, y], i) => `<circle class="gm-pin" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${PIN_R}"/><text x="${x.toFixed(1)}" y="${(y + 4.8).toFixed(1)}" text-anchor="middle">${i + 1}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><path class="gm-out" d="${snapD(sh.farRings, f, true)}${snapD(sh.outRings, f, true)}"/><g class="gm-land">${sh.ids.map((id) => `<path d="${snapD(sh.cells.get(id)!.rings, f, true)}"/>`).join('')}</g>${pins}</svg>`;
}
