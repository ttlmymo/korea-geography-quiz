// 이름이 같은 구·군(가이드 G8 '전국에 중구는 몇 개일까', 한·영 함께). 곳은 판의 지역 표에서 세고, 글에 적은 수와 다르면 빌드가 멈춘다
import { UNITS } from './geo';

export const SAME_NAMES = ['중구', '동구', '서구', '남구', '북구', '강서구', '고성군'] as const;
export interface SamePlace { id: string; ko: string; slug: string; key: string; region: string; line: string }
export const samePlaces = (name: string): SamePlace[] => UNITS.regions.flatMap((r) => r.items.filter((it) => it.ko === name).map((it) => ({ id: it.id, ko: it.ko, slug: it.slug, key: r.key, region: r.ko, line: it.line ?? '' })));

const count: Record<string, number> = { 중구: 5, 동구: 5, 서구: 4, 남구: 4, 북구: 4, 강서구: 2, 고성군: 2 };
for (const [n, c] of Object.entries(count)) if (samePlaces(n).length !== c) throw new Error(`G8: ${n} 이(가) ${samePlaces(n).length}곳(글은 ${c}곳)`);
// 이 일곱 말고 이름이 겹치는 시·군·구가 새로 생기면 알린다
const all = UNITS.regions.flatMap((r) => r.items.map((it) => it.ko));
const dup = [...new Set(all.filter((x, i) => all.indexOf(x) !== i))].filter((x) => !(SAME_NAMES as readonly string[]).includes(x));
if (dup.length) throw new Error(`G8: 이름이 겹치는 곳이 더 있음 — ${dup.join('·')}`);

/** 구를 처음 둔 해와 그때 생긴 '가운데·방위' 구, 나중에 생긴 구(각 구청 연혁) */
export const GU_START: { ko: string; year: number; first: string[]; later: [string, number][] }[] = [
  { ko: '서울', year: 1943, first: ['중구'], later: [] },
  { ko: '부산', year: 1957, first: ['중구', '서구', '동구'], later: [['남구', 1975], ['북구', 1978]] },
  { ko: '대구', year: 1963, first: ['중구', '동구', '서구', '남구', '북구'], later: [] },
  { ko: '광주', year: 1973, first: ['동구', '서구'], later: [['북구', 1980], ['남구', 1995]] },
  { ko: '대전', year: 1977, first: ['중구', '동구'], later: [['서구', 1988]] },
  { ko: '울산', year: 1985, first: ['중구', '남구'], later: [['동구', 1988], ['북구', 1997]] },
];
