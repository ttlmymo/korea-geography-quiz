// 세계유산 공부하기(#/heritage/map, 2027-01-02 사용자 요청 '공부를 할 수 있는 화면')의 자료. 문제(heritage.ts)의 설명을 그대로 쓰고, 묶음 소개와 문제에 없는 유산만 더한다.
// - 묶음 소개 · 구성 유산 · 자연유산 여부: 유네스코 공개 자료(data.unesco.org whc001, 2027-01-02 확인). 해마다 바뀌는 등재는 달마다 확인한다(tools/heritage-check.mjs)
// - 문제에 없는 까닭은 heritage.ts 머리말(갯벌은 바다, 파주 삼릉 · 부여 왕릉원은 이름에 답). 공부 화면에서는 빠짐없이 보여 준다
// - 새 등재 · 이름이 바뀌면 tools/heritage-list.json 과 함께 SITES 를 고친다(tests/unit/heritage-study.test.ts 가 견준다)
import { HERITAGE } from './heritage.ts';
import { HERITAGE_CHECK } from './heritage-check.ts';

/** 유네스코 목록의 한 건. note = 묶음 소개(없으면 유산이 하나라 그 설명을 보인다) */
export interface Site { site: number; year: number; ko: string; en: string; noteKo?: string; noteEn?: string }
/** 지도에서 보는 유산 하나. ids = 있는 시·군·구(갯벌 · 한라산은 여럿) */
export interface StudyItem { site: number; ids: readonly string[]; ko: string; en: string; preKo?: string; preEn?: string; storyKo: string; storyEn: string }

const SITES_ALL: readonly Site[] = [
  { site: 736, year: 1995, ko: '석굴암·불국사', en: 'Seokguram Grotto and Bulguksa Temple',
    noteKo: '경주 토함산에 있는 석굴과 절이에요. 둘 다 8세기에 만들어졌어요.', noteEn: 'A grotto and a temple on Tohamsan Mountain in Gyeongju, both from the 8th century.' },
  { site: 737, year: 1995, ko: '해인사 장경판전', en: 'Janggyeong Panjeon at Haeinsa' },
  { site: 738, year: 1995, ko: '종묘', en: 'Jongmyo Shrine' },
  { site: 816, year: 1997, ko: '창덕궁', en: 'Changdeokgung Palace' },
  { site: 817, year: 1997, ko: '화성', en: 'Hwaseong Fortress' },
  { site: 976, year: 2000, ko: '경주역사유적지구', en: 'Gyeongju Historic Areas',
    noteKo: '신라의 수도였던 경주에 남은 절터와 궁궐터, 무덤을 묶은 유산이에요. 남산·월성·대릉원·황룡사·산성, 다섯 지구로 나뉘어요.',
    noteEn: 'Temple sites, palace sites and tombs in Gyeongju, once the capital of Silla. It has five areas: Namsan, Wolseong, Daereungwon, Hwangnyongsa and the fortress.' },
  { site: 977, year: 2000, ko: '고창·화순·강화 고인돌 유적', en: 'Gochang, Hwasun and Ganghwa Dolmen Sites',
    noteKo: '고인돌은 커다란 돌로 만든 청동기시대의 무덤이에요. 이 세 곳에 수백 기가 모여 있어요.', noteEn: 'Dolmens are Bronze Age tombs made of large stone slabs. Many hundreds of them stand in these three places.' },
  { site: 1264, year: 2007, ko: '제주 화산섬과 용암동굴', en: 'Jeju Volcanic Island and Lava Tubes',
    noteKo: '화산이 만든 땅 모양을 보여 주는 곳이에요. 문화유산이 아니라 자연유산이에요.', noteEn: 'Places that show land shaped by volcanoes. It is a natural site, not a cultural one.' },
  { site: 1319, year: 2009, ko: '조선왕릉', en: 'Royal Tombs of the Joseon Dynasty',
    noteKo: '조선 왕과 왕비의 무덤 40기가 18곳에 흩어져 있어요. 영월의 장릉만 강원에 있고, 나머지는 모두 서울과 경기에 있어요.',
    noteEn: '40 tombs of Joseon kings and queens in 18 places. Jangneung in Yeongwol is in Gangwon, and all the others are in Seoul and Gyeonggi.' },
  { site: 1324, year: 2010, ko: '한국의 역사마을: 하회와 양동', en: 'Historic Villages of Korea: Hahoe and Yangdong',
    noteKo: '같은 성씨가 모여 살아온 마을이에요. 두 마을 모두 14~15세기에 생겼어요.', noteEn: 'Villages where families of the same clan have lived together since the 14th and 15th centuries.' },
  { site: 1439, year: 2014, ko: '남한산성', en: 'Namhansanseong' },
  { site: 1477, year: 2015, ko: '백제역사유적지구', en: 'Baekje Historic Areas',
    noteKo: '백제 후기인 475년부터 660년까지의 유적 여덟 곳이에요. 백제의 수도였던 공주와 부여, 그리고 익산에 있어요.',
    noteEn: 'Eight sites from late Baekje, 475 to 660. They are in Gongju and Buyeo, both once its capital, and in Iksan.' },
  { site: 1498, year: 2019, ko: '한국의 서원', en: 'Seowon, Korean Neo-Confucian Academies',
    noteKo: '조선 때 성리학을 가르치고 학자를 기리던 곳이에요. 아홉 서원이 함께 등재됐어요.', noteEn: 'Places that taught Neo-Confucianism and honored scholars in the Joseon period. Nine academies were listed together.' },
  { site: 1562, year: 2018, ko: '산사, 한국의 산지승원', en: 'Sansa, Buddhist Mountain Monasteries in Korea',
    noteKo: '7~9세기에 산속에 세운 절이에요. 지금도 날마다 수행이 이어지는 일곱 절이 함께 등재됐어요.', noteEn: 'Temples built in the mountains from the 7th to the 9th century. Seven were listed together, and all are still in daily use.' },
  { site: 1591, year: 2021, ko: '한국의 갯벌', en: 'Getbol, Korean Tidal Flats',
    noteKo: '서해안과 남해안의 갯벌 여섯 곳이에요. 철새가 먹이를 먹고 쉬어 가는 자연유산이고, 2026년에 더 넓어졌어요. 문제에는 나오지 않아요.',
    noteEn: 'Six tidal flats on the west and south coasts, a natural site where migrating birds feed and rest. It was extended in 2026. It is not in the questions.' },
  { site: 1666, year: 2023, ko: '가야고분군', en: 'Gaya Tumuli',
    noteKo: '1~6세기에 한반도 남쪽에 있던 가야의 무덤이 모인 곳이에요. 일곱 고분군이 함께 등재됐어요.', noteEn: 'Tombs of Gaya, which lay in the south of the peninsula from the 1st to the 6th century. Seven groups were listed together.' },
  { site: 1740, year: 2025, ko: '반구천의 암각화', en: 'Petroglyphs along the Bangucheon Stream' },
];

const sgg = (...codes: number[]) => codes.map((c) => `kr:sgg:${c}`);
/** 문제에서는 제주를 시·도 칸으로 묻는다 — 여기서는 어느 시인지까지 */
const JEJU: Record<string, string[]> = { 성산일출봉: sgg(50130), 거문오름: sgg(50110) };
const getbol = (ids: string[], ko: string, en: string, storyKo: string, storyEn: string): StudyItem => ({ site: 1591, ids, ko: `${ko} 갯벌`, en: `${en} Getbol`, storyKo, storyEn });

/** 문제에는 없고 공부 화면에만 있는 유산 */
const EXTRA: readonly StudyItem[] = [
  { site: 1264, ids: sgg(50110, 50130), ko: '한라산', en: 'Hallasan', storyKo: "남한에서 가장 높은 산이고, 제주시와 서귀포시에 걸쳐 있어요. 2007년에 '제주 화산섬과 용암동굴'로 등재됐어요.",
    storyEn: 'The highest mountain in South Korea, shared by Jeju City and Seogwipo. Listed in 2007 as part of "Jeju Volcanic Island and Lava Tubes".' },
  { site: 1319, ids: sgg(41480), ko: '파주 삼릉', en: 'Paju Samneung', storyKo: "공릉·순릉·영릉, 조선 왕릉 세 기가 모인 곳이에요. 2009년에 '조선왕릉'으로 등재됐어요.",
    storyEn: 'Three royal tombs in one place: Gongneung, Sulleung and Yeongneung. Listed in 2009 as part of "Royal Tombs of the Joseon Dynasty".' },
  { site: 1477, ids: sgg(44760), ko: '부여 왕릉원', en: 'Royal Tombs in Neungsan-ri', storyKo: "부여가 수도였던 때 백제 왕들의 무덤으로 전해지는 곳이에요. 2015년에 '백제역사유적지구'로 등재됐어요.",
    storyEn: 'Said to be the tombs of the Baekje kings from the time when Buyeo was the capital. Listed in 2015 as part of "Baekje Historic Areas".' },
  { site: 1477, ids: sgg(44760), ko: '나성', en: 'Naseong City Wall', storyKo: "백제의 수도였던 부여의 바깥을 지키던 성벽이에요. 2015년에 '백제역사유적지구'로 등재됐어요.",
    storyEn: 'The outer wall that guarded Buyeo when it was the capital of Baekje. Listed in 2015 as part of "Baekje Historic Areas".' },
  getbol(sgg(44210), '서산', 'Seosan', "2026년에 '한국의 갯벌'이 넓어질 때 새로 들어갔어요.", 'Added in 2026, when "Getbol, Korean Tidal Flats" was extended.'),
  getbol(sgg(44770), '서천', 'Seocheon', "2021년에 '한국의 갯벌'로 등재됐어요.", 'Listed in 2021 as part of "Getbol, Korean Tidal Flats".'),
  getbol(sgg(52790), '고창', 'Gochang', "2021년에 '한국의 갯벌'로 등재됐어요.", 'Listed in 2021 as part of "Getbol, Korean Tidal Flats".'),
  getbol(sgg(12870, 12810), '신안·무안', 'Sinan-Muan', "신안 갯벌이 2021년에 '한국의 갯벌'로 등재됐고, 2026년에 무안까지 넓어졌어요.", 'The Sinan flats were listed in 2021 as part of "Getbol, Korean Tidal Flats", and Muan was added in 2026.'),
  getbol(sgg(12810), '무안 함해만', 'Muan Hamhaeman', "2026년에 '한국의 갯벌'이 넓어질 때 새로 들어갔어요.", 'Added in 2026, when "Getbol, Korean Tidal Flats" was extended.'),
  getbol(sgg(12750, 12150, 12130, 12740), '보성·순천·여수·고흥', 'Boseong-Suncheon-Yeosu-Goheung', "보성과 순천의 갯벌이 2021년에 '한국의 갯벌'로 등재됐고, 2026년에 여수와 고흥까지 넓어졌어요.",
    'The Boseong and Suncheon flats were listed in 2021 as part of "Getbol, Korean Tidal Flats", and Yeosu and Goheung were added in 2026.'),
];

const live = (x: { site: number }) => !HERITAGE_CHECK.removed.includes(x.site);
/** 등재된 차례(같은 해는 유네스코 번호 차례) */
export const SITES: readonly Site[] = SITES_ALL.filter(live).sort((a, b) => a.year - b.year || a.site - b.site);
export const ITEMS: readonly StudyItem[] = [
  ...HERITAGE.map(({ id, site, ko, en, preKo, preEn, storyKo, storyEn }): StudyItem => ({ site, ids: JEJU[ko] ?? [id], ko, en, storyKo, storyEn, ...(preKo ? { preKo: preKo.replace(/ ·$/, '') } : {}), ...(preEn ? { preEn: preEn.replace(/ ·$/, '') } : {}) })),
  ...EXTRA.filter(live),
];
export const itemsOfSite = (site: number): StudyItem[] => ITEMS.filter((o) => o.site === site);
