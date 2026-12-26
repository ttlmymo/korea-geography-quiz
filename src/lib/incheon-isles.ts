// 인천의 섬(가이드 G10). 섬 넓이 = 인천섬발전지원센터 현황(군·구별, ㎢), 섬 이름과 면 = 옹진군청 면 소개 쪽, 다리 = 인천시 자료.
// 군·구와 읍·면 이름은 지금 판과 대조하고, 어긋나면 빌드를 멈춘다
import { emdUnitFile, region } from './geo';

export const ISLE_COUNT = { all: 197, lived: 40, empty: 157, before: 168, added: 29, addedOngjin: 24 };
/** 인천의 넓이(㎢)와 군·구별 섬 넓이, 이름을 적을 섬 */
export const INCHEON_KM2 = 1062.6;
export const ISLE_AREA: { id: string; ko: string; km2: number; isles: string[] }[] = [
  { id: 'kr:sgg:28710', ko: '강화군', km2: 412.107, isles: ['강화도', '교동도', '석모도', '볼음도', '주문도'] },
  { id: 'kr:sgg:28720', ko: '옹진군', km2: 174.947, isles: ['백령도', '대청도', '연평도', '덕적도', '영흥도'] },
  { id: 'kr:sgg:28155', ko: '영종구', km2: 126.226, isles: ['영종도', '무의도', '실미도'] },
  { id: 'kr:sgg:28275', ko: '서해구', km2: 0.467, isles: ['세어도'] },
  { id: 'kr:sgg:28125', ko: '제물포구', km2: 0.073, isles: ['물치도'] },
];
/** 옹진군의 면과 그 면의 섬(면 소개 쪽에 적힌 사람 사는 섬) */
export const ONGJIN: { ko: string; far: boolean; isles: string[] }[] = [
  { ko: '백령면', far: true, isles: ['백령도'] },
  { ko: '대청면', far: true, isles: ['대청도', '소청도'] },
  { ko: '연평면', far: true, isles: ['연평도', '소연평도'] },
  { ko: '북도면', far: false, isles: ['신도', '시도', '모도', '장봉도'] },
  { ko: '덕적면', far: false, isles: ['덕적도', '소야도', '문갑도', '굴업도', '백아도', '울도', '지도'] },
  { ko: '자월면', far: false, isles: ['자월도', '대이작도', '소이작도', '승봉도'] },
  { ko: '영흥면', far: false, isles: ['영흥도', '선재도', '측도'] },
];
export const BRIDGES: { ko: string; en: string; from: string; to: string; ym: [number, number] }[] = [
  { ko: '영종대교', en: 'Yeongjong Bridge', from: '서해구', to: '영종도', ym: [2000, 11] },
  { ko: '인천대교', en: 'Incheon Bridge', from: '연수구 송도', to: '영종도', ym: [2009, 10] },
  { ko: '교동대교', en: 'Gyodong Bridge', from: '강화도', to: '교동도', ym: [2014, 7] },
  { ko: '석모대교', en: 'Seongmo Bridge', from: '강화도', to: '석모도', ym: [2017, 6] },
  { ko: '덕적도와 소야도를 잇는 다리', en: 'Deokjeokdo–Soyado bridge', from: '덕적도', to: '소야도', ym: [2018, 5] },
  { ko: '무의대교', en: 'Muui Bridge', from: '용유도', to: '무의도', ym: [2019, 4] },
  { ko: '신도평화대교', en: 'Sindo Peace Bridge', from: '영종도', to: '신도', ym: [2026, 7] },
];
export const ISLE_KM2 = ISLE_AREA.reduce((s, x) => s + x.km2, 0);

const items = region('incheon').items;
for (const a of ISLE_AREA) if (items.find((i) => i.id === a.id)?.ko !== a.ko) throw new Error(`G10: ${a.ko} 의 코드가 자료와 다름`);
if (items.length !== 11) throw new Error('G10: 인천의 군·구가 11곳이 아님');
const names = emdUnitFile('28720').items.map((i) => i.ko);
if (names.length !== ONGJIN.length || ONGJIN.some((m) => !names.includes(m.ko))) throw new Error('G10: 옹진군의 면이 자료와 다름');
const gh = emdUnitFile('28710').items.map((i) => i.ko);
if (gh.length !== 13 || !['교동면', '삼산면', '서도면'].every((k) => gh.includes(k))) throw new Error('G10: 강화군의 읍·면이 자료와 다름');
if (Math.abs(ISLE_KM2 - 713.82) > 0.01 || ISLE_COUNT.lived + ISLE_COUNT.empty !== ISLE_COUNT.all || ISLE_COUNT.before + ISLE_COUNT.added !== ISLE_COUNT.all) throw new Error('G10: 섬 수나 넓이의 합이 맞지 않음');
// 옹진군청이 적은 유인도 24곳 = 면 쪽에 이름이 있는 섬 23곳 + 2026년에 사람이 사는 것으로 확인된 선갑도(자월면)
if (ONGJIN.flatMap((m) => m.isles).length !== 23) throw new Error('G10: 옹진군 섬 이름의 수가 23이 아님');
