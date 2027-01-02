// 교육과정으로 공부하기(#/school, 2027-01-02): 학년을 고르면 그 학년의 단원과 이어지는 공부 화면을 보여 준다.
// - 단원 이름과 연결은 2022 개정 사회과 교육과정(교육부 고시 제2022-33호 별책 7)의 성취기준에서 확인한 것만(code). 대조표는 docs/CURRICULUM_MAP.md
// - 고시는 초등학교를 3~4 · 5~6학년으로, 중학교는 학년 없이 묶는다. 그래서 학년 하나하나로 나누지 않는다
// - 채움지도에 맞는 화면이 없는 단원은 넣지 않는다
import type { Route } from './router.ts';
import { SIDOS } from './sidos.ts';

export const LEVELS = ['e34', 'e56', 'mid', 'high'] as const;
export type Level = (typeof LEVELS)[number];
export const isLevel = (k: string): k is Level => (LEVELS as readonly string[]).includes(k);

/** 한 줄: to 가 'blank' 면 백지도 쪽(정적 쪽) */
export interface SchoolItem { to: Route | 'blank'; ko: readonly [string, string]; en: readonly [string, string] }
/** 단원 하나. areas = 지역 단추로 보여 줄 지역 키 */
export interface SchoolUnit { code: readonly string[]; ko: string; en: string; items: readonly SchoolItem[]; areas?: readonly string[] }

const areasOf = (groups: readonly string[]) => groups.flatMap((g) => SIDOS.filter((s) => s.group === g).map((s) => s.key));

const BORDER: SchoolItem = { to: { name: 'border' }, ko: ['접경지역', '북한과 가까운 시·군이 어디인지 봐요'], en: ['Border areas', 'See which cities and counties are near North Korea'] };
const CLIMATE: SchoolItem = { to: { name: 'climate' }, ko: ['기후 그래프', '계절과 지역에 따라 기온과 강수량이 어떻게 다른지 봐요'], en: ['Climate graphs', 'See how temperature and rainfall differ by season and place'] };

export const SCHOOL: Record<Level, readonly SchoolUnit[]> = {
  e34: [
    { code: ['4사05-01', '4사05-02'], ko: '지도로 만나는 우리 지역', en: 'Our area on the map', items: [
      { to: { name: 'regions' }, ko: ['우리 지역 지도', '사는 시·도를 골라 시·군·구의 이름과 위치를 익혀요'], en: ['Map of our area', 'Choose your province or city and learn its districts'] },
      { to: 'blank', ko: ['백지도', '빈 지도를 인쇄해 우리 지역의 이름을 써 봐요'], en: ['Blank maps', 'Print a blank map and write in the names'] }] },
    { code: ['4사06-01'], ko: '우리 지역의 문화유산', en: 'Cultural heritage in our area', items: [
      { to: { name: 'heritage' }, ko: ['세계유산', '우리 지역에 어떤 세계유산이 있는지 사진과 함께 봐요'], en: ['World Heritage', 'See the World Heritage Sites in your area, with photos'] }] },
  ],
  e56: [
    { code: ['6사01-02'], ko: '우리나라 국토 여행', en: 'A tour of our country', items: [
      { to: { name: 'explore', region: 'korea', slug: null }, ko: ['전국 지도', '시·도와 함께 울릉도와 독도가 어디 있는지 봐요'], en: ['Map of Korea', 'See the provinces, and where Ulleungdo and Dokdo are'] }] },
    { code: ['6사02-01'], ko: '우리나라 지리 탐구', en: "Exploring Korea's geography", items: [CLIMATE] },
    { code: ['6사07-01'], ko: '평화 통일을 위한 노력, 민주화와 산업화', en: 'Peaceful unification, democracy and industry', items: [BORDER] },
  ],
  mid: [
    { code: ['9사(지리)07-02', '9사(지리)07-03'], ko: '대한민국, 우리가 살아가는 곳', en: 'Korea, the place we live', items: [
      { to: { name: 'unit', region: 'korea' }, ko: ['시·도', '우리나라 행정구역의 큰 틀을 익혀요'], en: ['Provinces and major cities', "Learn Korea's top-level regions"] },
      { to: { name: 'regions' }, ko: ['시·군·구', '지역을 골라 주요 도시의 위치를 익혀요'], en: ['Cities, counties and districts', 'Choose a region and learn where its cities are'] },
      { to: 'blank', ko: ['백지도', '빈 지도를 인쇄해 조사한 내용을 나타내요'], en: ['Blank maps', 'Print a blank map and show what you found'] }] },
    { code: ['9사(지리)08-02'], ko: '우리나라의 자연환경과 인간 생활', en: "Korea's nature and how people live", items: [CLIMATE] },
    { code: ['9사(지리)09-01', '9사(지리)09-02', '9사(지리)09-03'], ko: '중부 지역', en: 'Central Korea', items: [], areas: areasOf(['수도권', '강원', '충청']) },
    { code: ['9사(지리)10-01', '9사(지리)10-03'], ko: '남부 지역', en: 'Southern Korea', items: [], areas: areasOf(['호남', '영남', '제주']) },
    { code: ['9사(지리)11-02'], ko: '북부 지역', en: 'Northern Korea', items: [BORDER] },
  ],
  high: [
    { code: ['12한탐01-02'], ko: '공간정보와 지리 탐구', en: 'Spatial data and geographic inquiry', items: [
      { to: 'blank', ko: ['백지도', '빈 지도를 인쇄해 모은 자료를 나타내요'], en: ['Blank maps', 'Print a blank map and plot your data'] }] },
    { code: ['12한탐04-01'], ko: '환경과 지속가능성 탐구', en: 'Environment and sustainability', items: [
      { to: { name: 'heritage' }, ko: ['세계유산', '제주 화산섬과 갯벌 같은 자연유산의 가치를 봐요'], en: ['World Heritage', "Read about natural sites such as Jeju's volcanic island and the tidal flats"] }] },
    { code: ['12한탐05-02'], ko: '동아시아 갈등과 공존 탐구', en: 'Conflict and coexistence in East Asia', items: [BORDER] },
  ],
};
