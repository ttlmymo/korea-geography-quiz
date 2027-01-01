// 세계유산 찾기(2027-01-01 사용자 승인, 학습 계획 R7)의 자료: 유산(여러 곳에 걸친 유산은 구성 유산) 하나와 그것이 있는 시·군·구, 답한 뒤 보여 줄 설명.
// - 목록·연도·묶음 이름: 유네스코 세계유산 목록(whc.unesco.org)과 국가유산포털 '한국의 세계유산(17건)' — 2027-01-01 확인. 등재 목록은 해마다 바뀌어 달마다 자동으로 확인한다(.github/workflows/heritage.yml)
// - 소재지: 유네스코 구성 유산 좌표를 우리 경계에 넣어 잰 곳 = 국가유산청 자료의 소재지(대조 표 docs/HERITAGE_SITES_2027-01-01.md)
// - 한국의 갯벌은 바다이고 이름에 답이 들어 있어 문제로 내지 않는다. 이름에 지금 지역 이름이 든 것(파주 삼릉·부여 왕릉원)도 뺀다
// - 같은 곳에 유산이 여럿이면 한 판에 하나만 나온다(core/questions.ts namedQuestions). 판을 열 때만 받는다(main.ts 의 동적 import)
import type { NamedItem } from './core/questions.ts';
import { HERITAGE_CHECK } from './heritage-check.ts';

/** site = 유네스코 목록의 번호(whc.unesco.org/en/list/{site}). 월 1회 확인(tools/heritage-check.mjs)이 이 번호로 견준다 */
export type HeritageItem = NamedItem & { site: number };
const at = (site: number, ...xs: NamedItem[]): HeritageItem[] => xs.map((x) => ({ ...x, site }));

/** 제주는 시 단위 과가 없는 지역(E8)이라 전국 지도의 시·도 칸으로 묻고, 어느 시인지는 설명에 적는다 */
const JEJU = 'kr:sido:50';
const it = (id: number | string, ko: string, en: string, storyKo: string, storyEn: string, pre?: [ko: string, en: string]): NamedItem =>
  ({ id: typeof id === 'number' ? `kr:sgg:${id}` : id, ko, en, storyKo, storyEn, ...(pre ? { preKo: pre[0], preEn: pre[1] } : {}) });

const sansa = (id: number, ko: string, en: string) => it(id, ko, `${en} Temple`,
  "2018년에 '산사, 한국의 산지승원'으로 등재된 일곱 절 가운데 하나예요.",
  'One of the seven temples listed in 2018 as "Sansa, Buddhist Mountain Monasteries in Korea".');
const seowon = (id: number, ko: string, en: string) => it(id, `${ko}서원`, `${en}-seowon`,
  "조선 때 성리학을 가르치던 곳이에요. 2019년에 '한국의 서원'으로 등재된 아홉 서원 가운데 하나예요.",
  'A Neo-Confucian academy of the Joseon period, one of the nine listed in 2019 as "Seowon, Korean Neo-Confucian Academies".');
const gaya = (id: number, ko: string, en: string) => it(id, `${ko} 고분군`, `${en} Tumuli`,
  "가야 때의 무덤이 모인 곳이에요. 2023년에 '가야고분군'으로 등재된 일곱 고분군 가운데 하나예요.",
  'A group of tombs from the Gaya period, one of the seven listed in 2023 as "Gaya Tumuli".');
const dolmen = (id: number, ko: string, en: string) => it(id, `${ko} 고인돌`, `${en} Dolmens`,
  "청동기시대의 무덤인 고인돌이 모인 곳이에요. 2000년에 '고창·화순·강화 고인돌 유적'으로 등재됐어요.",
  'A group of dolmens, tombs of the Bronze Age. Listed in 2000 as part of "Gochang, Hwasun and Ganghwa Dolmen Sites".');
const baekje = (id: number, ko: string, en: string, whatKo: string, whatEn: string) => it(id, ko, en,
  `${whatKo} 2015년에 '백제역사유적지구'로 등재됐어요.`, `${whatEn} Listed in 2015 as part of "Baekje Historic Areas".`);
const tomb = (id: number, ko: string, en: string, whatKo: string, whatEn: string, pre?: [string, string]) => it(id, ko, en,
  `${whatKo} 2009년에 '조선왕릉'으로 등재됐어요.`, `${whatEn} Listed in 2009 as part of "Royal Tombs of the Joseon Dynasty".`, pre);
const village = (id: number, ko: string, en: string) => it(id, ko, en,
  "2010년에 '한국의 역사마을: 하회와 양동'으로 등재된 마을이에요.", 'A village listed in 2010 as part of "Historic Villages of Korea: Hahoe and Yangdong".');

/** 만들어 둔 유산 전부 */
export const HERITAGE_ALL: readonly HeritageItem[] = [
  // 1995
  ...at(736,
  it(47130, '석굴암', 'Seokguram Grotto', '토함산 중턱에 화강암으로 석굴을 만들고 불상을 모신 곳이에요. 1995년에 불국사와 함께 등재됐어요.',
    'A granite grotto with Buddhist statues, halfway up Tohamsan Mountain. Listed in 1995 together with Bulguksa Temple.'),
  it(47130, '불국사', 'Bulguksa Temple', '1995년에 석굴암과 함께 등재됐어요. 우리나라에서 처음 등재된 세계유산 가운데 하나예요.',
    'Listed in 1995 together with Seokguram Grotto, among the first World Heritage Sites in Korea.')),
  ...at(737,
  it(48890, '해인사 장경판전', 'Janggyeong Panjeon at Haeinsa', '고려 대장경판 8만여 장을 보관하는 건물이에요. 1995년에 등재됐어요.',
    'The halls that hold about 80,000 woodblocks of the Tripitaka Koreana. Listed in 1995.')),
  ...at(738,
  it(11110, '종묘', 'Jongmyo Shrine', '조선의 왕과 왕비의 신주를 모신 사당이에요. 1995년에 등재됐어요.',
    'The shrine that holds the spirit tablets of the Joseon kings and queens. Listed in 1995.')),
  // 1997
  ...at(816,
  it(11110, '창덕궁', 'Changdeokgung Palace', '조선 태종 때인 1405년에 지은 궁궐이에요. 1997년에 등재됐어요.',
    'A palace built in 1405, under King Taejong of Joseon. Listed in 1997.')),
  ...at(817,
  it(41110, '화성', 'Hwaseong Fortress', '1794년에 짓기 시작해 1796년에 완공한 성곽이에요. 1997년에 등재됐고, 화성시가 아니라 수원시에 있어요.',
    'A fortress built from 1794 to 1796. Listed in 1997. It is in Suwon, not in the city of Hwaseong.', ['정조가 쌓은 성곽 ·', 'Built by King Jeongjo ·'])),
  // 2000
  ...at(976,
  it(47130, '대릉원', 'Daereungwon Tomb Complex', "신라 때의 무덤이 모인 곳이에요. 2000년에 '경주역사유적지구'로 등재됐어요.",
    'A group of tombs from the Silla period. Listed in 2000 as part of "Gyeongju Historic Areas".')),
  ...at(977,
  dolmen(52790, '죽림리', 'Jungnim-ri'), dolmen(12760, '효산리와 대신리', 'Hyosan-ri and Daesin-ri'), dolmen(28710, '부근리', 'Bugeun-ri')),
  // 2007
  ...at(1264,
  it(JEJU, '성산일출봉', 'Seongsan Ilchulbong', "얕은 바다 밑에서 화산이 터져 생긴 봉우리이고, 서귀포시에 있어요. 2007년에 '제주 화산섬과 용암동굴'로 등재됐어요.",
    'A peak made by a volcano that erupted under a shallow sea, in Seogwipo. Listed in 2007 as part of "Jeju Volcanic Island and Lava Tubes".'),
  it(JEJU, '거문오름', 'Geomunoreum', "여기서 나온 용암이 만장굴 같은 용암동굴을 만들었고, 제주시에 있어요. 2007년에 '제주 화산섬과 용암동굴'로 등재됐어요.",
    'Lava from this cone made lava tubes such as Manjanggul. It is in Jeju City. Listed in 2007 as part of "Jeju Volcanic Island and Lava Tubes".')),
  // 2009 조선왕릉
  ...at(1319,
  tomb(41310, '동구릉', 'Donggureung', '태조의 건원릉을 비롯해 조선 왕릉 아홉 기가 모인 곳이에요.', 'Nine royal tombs in one place, including that of King Taejo, the first king of Joseon.'),
  tomb(41360, '홍릉과 유릉', 'Hongneung and Yureung', '홍릉은 고종과 명성황후, 유릉은 순종과 두 황후의 능이에요.', 'The tombs of Emperor Gojong and Empress Myeongseong, and of Emperor Sunjong and his two empresses.'),
  tomb(41360, '사릉', 'Sareung', '단종의 왕비 정순왕후의 능이에요.', 'The tomb of Queen Jeongsun, wife of King Danjong.', ['정순왕후의 능 ·', 'Tomb of Queen Jeongsun ·']),
  tomb(41360, '광릉', 'Gwangneung', '세조와 정희왕후의 능이에요.', 'The tomb of King Sejo and Queen Jeonghui.', ['세조의 능 ·', 'Tomb of King Sejo ·']),
  tomb(41670, '영릉', 'Yeongneung', '세종과 소헌왕후의 능이에요. 효종의 능도 이름이 영릉이고, 그 동쪽에 있어요.', 'The tomb of King Sejong and Queen Soheon. The tomb of King Hyojong, to its east, is also called Yeongneung.', ['세종의 능 ·', 'Tomb of King Sejong ·']),
  tomb(51750, '장릉', 'Jangneung', '영월로 유배됐다가 그곳에서 세상을 떠난 단종의 능이에요.', 'The tomb of King Danjong, who died in exile in Yeongwol.', ['단종의 능 ·', 'Tomb of King Danjong ·']),
  tomb(41480, '장릉', 'Jangneung', '인조와 인열왕후의 능이에요.', 'The tomb of King Injo and Queen Inyeol.', ['인조의 능 ·', 'Tomb of King Injo ·']),
  tomb(41570, '장릉', 'Jangneung', '인조의 아버지인 원종과 인헌왕후의 능이에요.', 'The tomb of Wonjong, father of King Injo, and Queen Inheon.', ['원종의 능 ·', 'Tomb of Wonjong ·']),
  tomb(11680, '선릉과 정릉', 'Seolleung and Jeongneung', '선릉은 성종과 정현왕후, 정릉은 중종의 능이에요.', 'The tombs of King Seongjong and Queen Jeonghyeon, and of King Jungjong.'),
  tomb(11650, '헌릉과 인릉', 'Heolleung and Illeung', '헌릉은 태종과 원경왕후, 인릉은 순조와 순원왕후의 능이에요.', 'The tombs of King Taejong and Queen Wongyeong, and of King Sunjo and Queen Sunwon.'),
  tomb(11350, '태릉과 강릉', 'Taereung and Gangneung', '태릉은 문정왕후, 강릉은 명종과 인순왕후의 능이에요.', 'The tombs of Queen Munjeong, and of King Myeongjong and Queen Insun.'),
  tomb(11290, '정릉', 'Jeongneung', '태조의 두 번째 왕비 신덕황후의 능이에요.', 'The tomb of Sindeok, second queen of King Taejo.', ['신덕황후의 능 ·', 'Tomb of Queen Sindeok ·']),
  tomb(11290, '의릉', 'Uireung', '경종과 선의왕후의 능이에요.', 'The tomb of King Gyeongjong and Queen Seonui.', ['경종의 능 ·', 'Tomb of King Gyeongjong ·']),
  tomb(41280, '서오릉', 'Seooreung', '조선 왕릉 다섯 기가 모인 곳이에요.', 'Five royal tombs in one place.'),
  tomb(41280, '서삼릉', 'Seosamneung', '희릉·효릉·예릉, 조선 왕릉 세 기가 모인 곳이에요.', 'Three royal tombs in one place: Huireung, Hyoreung and Yereung.'),
  tomb(41630, '온릉', 'Olleung', '중종의 첫 번째 왕비 단경왕후의 능이에요.', 'The tomb of Queen Dangyeong, first queen of King Jungjong.', ['단경왕후의 능 ·', 'Tomb of Queen Dangyeong ·']),
  tomb(41590, '융릉과 건릉', 'Yungneung and Geolleung', '융릉은 사도세자와 혜경궁 홍씨, 건릉은 정조와 효의왕후의 능이에요.', 'The tombs of Crown Prince Sado and Lady Hyegyeong, and of King Jeongjo and Queen Hyoui.')),
  // 2010
  ...at(1324,
  village(47170, '하회마을', 'Hahoe Village'), village(47130, '양동마을', 'Yangdong Village')),
  // 2014 — 성곽은 광주·하남·성남의 경계에 닿아 있어 주소가 한 곳(광주시)인 행궁으로 묻는다
  ...at(1439,
  it(41610, '남한산성 행궁', 'Emergency Palace at Namhansanseong', '남한산성은 조선 때 비상시에 임시 수도로 쓰려고 갖춘 산성이고, 행궁은 그 안에 있는 궁이에요. 2014년에 등재됐어요.',
    'The palace inside Namhansanseong, a mountain fortress made ready as an emergency capital in the Joseon period. Listed in 2014.')),
  // 2015
  ...at(1477,
  baekje(44150, '공산성', 'Gongsanseong Fortress', '백제의 수도가 공주였을 때 이곳을 지키던 산성이에요.', 'The fortress that guarded Gongju when it was the capital of Baekje.'),
  baekje(44150, '무령왕릉과 왕릉원', 'Royal Tombs in Songsan-ri', '공주가 수도였던 때 백제 왕들의 무덤이 모인 곳이에요.', 'Royal tombs, including that of King Muryeong, from the time when Gongju was the capital of Baekje.'),
  baekje(44760, '부소산성', 'Busosanseong Fortress', '백제가 부여로 수도를 옮기던 때 왕궁을 지키려고 쌓은 산성이에요.', 'A fortress built to guard the palace when Baekje moved its capital to Buyeo.'),
  baekje(44760, '정림사지', 'Jeongnimsa Temple Site', '백제의 수도가 부여였을 때 중심이 되는 절이 있던 자리예요.', 'The site of the main temple when Buyeo was the capital of Baekje.'),
  baekje(52140, '왕궁리 유적', 'Wanggung-ri Site', '백제 후기부터 이어진 유적이에요.', 'An archaeological site that goes back to late Baekje.'),
  baekje(52140, '미륵사지', 'Mireuksa Temple Site', '백제 무왕 때 지은 절이 있던 자리예요.', 'The site of a temple built under King Mu of Baekje.')),
  // 2018
  ...at(1562,
  sansa(48330, '통도사', 'Tongdosa'), sansa(47210, '부석사', 'Buseoksa'), sansa(47170, '봉정사', 'Bongjeongsa'), sansa(43720, '법주사', 'Beopjusa'),
  sansa(44150, '마곡사', 'Magoksa'), sansa(12150, '선암사', 'Seonamsa'), sansa(12790, '대흥사', 'Daeheungsa')),
  // 2019
  ...at(1498,
  seowon(47210, '소수', 'Sosu'), seowon(48870, '남계', 'Namgye'), seowon(47130, '옥산', 'Oksan'), seowon(47170, '도산', 'Dosan'), seowon(12840, '필암', 'Piram'),
  seowon(27710, '도동', 'Dodong'), seowon(47170, '병산', 'Byeongsan'), seowon(52180, '무성', 'Museong'), seowon(44230, '돈암', 'Donam')),
  // 2023
  ...at(1666,
  gaya(48250, '대성동', 'Daeseong-dong'), gaya(48730, '말이산', 'Marisan'), gaya(48890, '옥전', 'Okjeon'), gaya(47830, '지산동', 'Jisan-dong'),
  gaya(48820, '송학동', 'Songhak-dong'), gaya(52190, '유곡리와 두락리', 'Yugok-ri and Durak-ri'), gaya(48740, '교동과 송현동', 'Gyo-dong and Songhyeon-dong')),
  // 2025
  ...at(1740,
  it(31710, '반구천의 암각화', 'Bangucheon Petroglyphs', '고래와 고래잡이 그림이 새겨진 대곡리 반구대 암각화와 천전리 명문과 암각화를 묶은 유산이에요. 2025년에 등재됐어요.',
    'Rock carvings along the Bangucheon Stream, with pictures of whales and whaling. Listed in 2025.')),
];

/** 내는 유산: 유네스코 목록에서 빠진 것은 뺀다(heritage-check.ts 의 removed) */
export const HERITAGE: readonly HeritageItem[] = HERITAGE_ALL.filter((o) => !HERITAGE_CHECK.removed.includes(o.site));
