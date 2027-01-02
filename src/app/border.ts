// 접경지역 찾기(#/border, 2027-01-01 사용자 승인 시안 — docs/border-mockup/border-1.png)의 자료.
// 목록은 접경지역 지원 특별법 시행령 제2조(대통령령 제35372호, 2025-03-11) 그대로다. 달마다 현행 조문과 견준다(tools/border-check.mjs).
// touch = 제1항(비무장지대나 해상의 북방한계선과 잇닿은 시·군), 아니면 제2항(민간인통제선과의 거리 등을 기준으로 정한 시·군).
// 조문은 어느 곳이 비무장지대이고 어느 곳이 북방한계선인지 나누지 않으므로 곳마다 따로 말하지 않는다
import { project, unionBox, type Box } from './map/project.ts';
import type { Shapes } from './map/shapes.ts';

export interface BorderPlace { id: string; ko: string; touch: boolean; since?: [number, number] }
export interface BorderRegion { key: string; law: string; places: BorderPlace[] }

const P = (code: number, ko: string, touch: boolean, since?: [number, number]): BorderPlace => ({ id: `kr:sgg:${code}`, ko, touch, ...(since ? { since } : {}) });

/** 내는 차례: 강원 → 경기 → 인천. law = 조문에 적힌 시·도 이름 */
export const BORDER: readonly BorderRegion[] = [
  { key: 'gangwon', law: '강원특별자치도', places: [
    P(51780, '철원군', true), P(51790, '화천군', true), P(51800, '양구군', true), P(51810, '인제군', true), P(51820, '고성군', true),
    P(51110, '춘천시', false), P(51210, '속초시', false, [2025, 3]),
  ] },
  { key: 'gyeonggi', law: '경기도', places: [
    P(41570, '김포시', true), P(41480, '파주시', true), P(41800, '연천군', true),
    P(41280, '고양시', false), P(41630, '양주시', false), P(41250, '동두천시', false), P(41650, '포천시', false), P(41820, '가평군', false, [2025, 3]),
  ] },
  { key: 'incheon', law: '인천광역시', places: [P(28710, '강화군', true), P(28720, '옹진군', true)] },
];
export const BORDER_TOTAL = BORDER.reduce((n, r) => n + r.places.length, 0);

/**
 * 지도에 적는 '북한'의 자리(경도·위도). 지도 자료의 자리는 지역 전체 보기의 위쪽 밖이라 이름이 안 보인다 — 이 지도는 어느 쪽이 북한인지가 길잡이라 보이는 땅 안으로 옮긴다.
 * 모양 자료는 다른 화면과 나눠 쓰므로 고치지 않고 이름 목록만 바꾼 사본을 쓴다
 */
const NORTH: Record<string, [number, number]> = { gangwon: [127.72, 38.47], gyeonggi: [126.58, 38.1], incheon: [126.5, 37.9] };
export function withNorth(s: Shapes, key: string, home: Box): { shapes: Shapes; home: Box } {
  if (!NORTH[key]) return { shapes: s, home };
  const [lon, lat] = NORTH[key], [x, y] = project(lon, lat);
  // 인천은 강화도 바로 위에서 보기가 끝나 북한 땅이 안 든다: '북한' 글자가 들 만큼(위도 0.03도) 위로 넓힌다. 강원·경기는 이미 들어 그대로다
  const [nx, ny] = project(lon, lat + 0.03);
  return { shapes: { ...s, names: s.names.map((n) => (n.sido === 'kp' ? { ...n, x, y } : n)) }, home: unionBox(home, [nx, ny, nx, ny]) };
}

/** 한 판의 상태(저장하지 않는다). at = 지금 지역, done = 칠한 곳, told = '모르겠어요'로 알려 준 곳 */
export interface BorderRound { at: number; done: string[]; told: string[] }
export const newRound = (): BorderRound => ({ at: 0, done: [], told: [] });

export const placeAt = (r: BorderRound, id: string): BorderPlace | undefined => BORDER[r.at].places.find((p) => p.id === id);
/** 지금 지역에서 아직 못 찾은 곳(맞닿은 곳 먼저) */
export const leftOf = (r: BorderRound): BorderPlace[] => BORDER[r.at].places.filter((p) => !r.done.includes(p.id));

export type BorderTap = 'found' | 'again' | 'wrong';
/** 칸을 눌렀을 때. 틀려도 판은 그대로다(계속 찾는다) */
export function tapPlace(r: BorderRound, id: string): { round: BorderRound; result: BorderTap } {
  if (!placeAt(r, id)) return { round: r, result: 'wrong' };
  if (r.done.includes(id)) return { round: r, result: 'again' };
  return { round: { ...r, done: [...r.done, id] }, result: 'found' };
}
/** '모르겠어요': 남은 곳 하나를 알려 준다 */
export function tellPlace(r: BorderRound): { round: BorderRound; id: string } | null {
  const p = leftOf(r)[0];
  return p ? { round: { ...r, done: [...r.done, p.id], told: [...r.told, p.id] }, id: p.id } : null;
}
export const isLast = (r: BorderRound) => r.at === BORDER.length - 1;
export const nextRegion = (r: BorderRound): BorderRound => ({ ...r, at: r.at + 1 });
