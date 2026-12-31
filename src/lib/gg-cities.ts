// 경기도의 군이 시가 된 순서(가이드 G7). 날짜·법률은 국가법령정보센터 연혁 법령 원문(2027-01-01 대조), 수원만 지방자치법(1949) 부칙과 백과.
// 시·군 이름은 지금 판과 대조하고, 어긋나면 빌드를 멈춘다. 서울과 맞닿은 곳·가장자리 구분은 lib/map-facts.ts(시험이 경계 자료로 확인)
import { enDongPairs, region } from './geo';
import { GYEONGGI_FACTS } from './map-facts';

/** 법률(lsiSeq = 국가법령정보센터 연혁 법령 번호). 시행일 = 그 시가 생긴 날 */
export interface GgLaw { key: string; ko: string; en: string; no: string; out: string; ymd: [number, number, number]; seq: number }
export const GG_LAWS: GgLaw[] = [
  { key: '1949', ko: '지방자치법', en: 'Local Autonomy Act', no: '제32호', out: '1949. 7. 4.', ymd: [1949, 8, 15], seq: 6749 },
  { key: '1963', ko: '시설치와군의관할구역및명칭변경에관한법률', en: 'Act on the Establishment of Cities and Changes to County Areas and Names', no: '제1176호', out: '1962. 11. 21.', ymd: [1963, 1, 1], seq: 2782 },
  { key: '1973', ko: '시설치와군의폐치분합에관한법률', en: 'Act on the Establishment of Cities and the Abolition, Division and Merger of Counties', no: '제2597호', out: '1973. 3. 12.', ymd: [1973, 7, 1], seq: 2660 },
  { key: '1981', ko: '광명시등시설치와군관할구역변경에관한법률', en: 'Act on the Establishment of Gwangmyeong-si and Other Cities', no: '제3425호', out: '1981. 4. 13.', ymd: [1981, 7, 1], seq: 2655 },
  { key: '1986', ko: '구리시등11개시설치와군관할구역의조정및금성시명칭변경에관한법률', en: 'Act on the Establishment of Guri-si and 10 Other Cities', no: '제3798호', out: '1985. 12. 28.', ymd: [1986, 1, 1], seq: 2652 },
  { key: '1989', ko: '오산시등12개시및태안군설치와군의명칭변경에관한법률', en: 'Act on the Establishment of Osan-si and 11 Other Cities and Taean-gun', no: '제4050호', out: '1988. 12. 31.', ymd: [1989, 1, 1], seq: 2648 },
  { key: '1992', ko: '경기도고양시설치와강원도춘성군의명칭변경에관한법률', en: 'Act on the Establishment of Goyang-si, Gyeonggi-do', no: '제4417호', out: '1991. 12. 14.', ymd: [1992, 2, 1], seq: 2645 },
  { key: '1995a', ko: '경기도남양주시등33개도농복합형태의시설치등에관한법률', en: 'Act on the Establishment of Namyangju-si and 32 Other Urban-Rural Cities', no: '제4774호', out: '1994. 8. 3.', ymd: [1995, 1, 1], seq: 2644 },
  { key: '1995b', ko: '경기도평택시등5개도농복합형태의시설치등에관한법률', en: 'Act on the Establishment of Pyeongtaek-si and 4 Other Urban-Rural Cities', no: '제4948호', out: '1995. 5. 10.', ymd: [1995, 5, 10], seq: 2518 },
  { key: '1996', ko: '경기도파주시등5개도농복합형태의시설치등에관한법률', en: 'Act on the Establishment of Paju-si and 4 Other Urban-Rural Cities', no: '제4994호', out: '1995. 12. 6.', ymd: [1996, 3, 1], seq: 2517 },
  { key: '1998', ko: '경기도안성시등2개도농복합형태의시설치등에관한법률', en: 'Act on the Establishment of Anseong-si and 1 Other Urban-Rural City', no: '제5458호', out: '1997. 12. 17.', ymd: [1998, 4, 1], seq: 2514 },
  { key: '2001', ko: '경기도화성시등2개도농복합형태의시설치등에관한법률', en: 'Act on the Establishment of Hwaseong-si and 1 Other Urban-Rural City', no: '제6280호', out: '2000. 12. 20.', ymd: [2001, 3, 21], seq: 49874 },
  { key: '2003', ko: '경기도양주시·포천시도농복합형태의시설치등에관한법률', en: 'Act on the Establishment of the Urban-Rural Cities of Yangju-si and Pocheon-si', no: '제6928호', out: '2003. 7. 18.', ymd: [2003, 10, 19], seq: 57178 },
  { key: '2013', ko: '경기도 여주시 도농복합형태의 시 설치 등에 관한 법률', en: 'Act on the Establishment of the Urban-Rural City of Yeoju-si, Gyeonggi-do', no: '제11850호', out: '2013. 6. 4.', ymd: [2013, 9, 23], seq: 140979 },
];

/** 시가 된 길: part = 군의 읍·면이 떨어져 나와 시, whole = 군 전체가 시, merge = 시와 군을 합쳐 시 */
export type GgWay = 'part' | 'whole' | 'merge';
/** 옛 군(같은 군에서 나온 시): 시흥군·광주군·양주군(양주군에서 1980년에 갈라진 남양주군을 거친 곳 포함) */
export type GgOld = 'siheung' | 'gwangju' | 'yangju' | null;
export interface GgCity { ko: string; law: string; way: GgWay; from: string; fromEn: string; old: GgOld }
/** 지금 경기도의 시 28곳. 평택은 평택읍이 시가 된 1986년(1995년에 송탄시·평택군과 합침), 남양주는 남양주시라는 이름이 생긴 1995년 */
export const GG_CITIES: GgCity[] = [
  { ko: '수원시', law: '1949', way: 'part', from: '수원읍', fromEn: 'Suwon-eup', old: null },
  { ko: '의정부시', law: '1963', way: 'part', from: '양주군 의정부읍', fromEn: 'Uijeongbu-eup of Yangju-gun', old: 'yangju' },
  { ko: '안양시', law: '1973', way: 'part', from: '시흥군 안양읍', fromEn: 'Anyang-eup of Siheung-gun', old: 'siheung' },
  { ko: '성남시', law: '1973', way: 'part', from: '광주군의 면 일부', fromEn: 'part of the townships of Gwangju-gun', old: 'gwangju' },
  { ko: '부천시', law: '1973', way: 'part', from: '부천군 소사읍', fromEn: 'Sosa-eup of Bucheon-gun', old: null },
  { ko: '광명시', law: '1981', way: 'part', from: '시흥군 소하읍', fromEn: 'Soha-eup of Siheung-gun', old: 'siheung' },
  { ko: '동두천시', law: '1981', way: 'part', from: '양주군 동두천읍', fromEn: 'Dongducheon-eup of Yangju-gun', old: 'yangju' },
  { ko: '구리시', law: '1986', way: 'part', from: '남양주군 구리읍', fromEn: 'Guri-eup of Namyangju-gun', old: 'yangju' },
  { ko: '평택시', law: '1986', way: 'part', from: '평택군 평택읍', fromEn: 'Pyeongtaek-eup of Pyeongtaek-gun', old: null },
  { ko: '과천시', law: '1986', way: 'part', from: '시흥군 과천면', fromEn: 'Gwacheon-myeon of Siheung-gun', old: 'siheung' },
  { ko: '안산시', law: '1986', way: 'part', from: '시흥군·화성군의 면 일부', fromEn: 'parts of townships of Siheung-gun and Hwaseong-gun', old: null },
  { ko: '오산시', law: '1989', way: 'part', from: '화성군 오산읍', fromEn: 'Osan-eup of Hwaseong-gun', old: null },
  { ko: '의왕시', law: '1989', way: 'part', from: '시흥군 의왕읍', fromEn: 'Uiwang-eup of Siheung-gun', old: 'siheung' },
  { ko: '군포시', law: '1989', way: 'part', from: '시흥군 군포읍', fromEn: 'Gunpo-eup of Siheung-gun', old: 'siheung' },
  { ko: '시흥시', law: '1989', way: 'part', from: '시흥군의 남은 읍·면', fromEn: 'the remaining town and townships of Siheung-gun', old: 'siheung' },
  { ko: '하남시', law: '1989', way: 'part', from: '광주군 동부읍 등', fromEn: 'Dongbu-eup and nearby areas of Gwangju-gun', old: 'gwangju' },
  { ko: '고양시', law: '1992', way: 'whole', from: '고양군 전체', fromEn: 'all of Goyang-gun', old: null },
  { ko: '남양주시', law: '1995a', way: 'merge', from: '미금시 + 남양주군', fromEn: 'Migeum-si + Namyangju-gun', old: 'yangju' },
  { ko: '파주시', law: '1996', way: 'whole', from: '파주군 전체', fromEn: 'all of Paju-gun', old: null },
  { ko: '이천시', law: '1996', way: 'whole', from: '이천군 전체', fromEn: 'all of Icheon-gun', old: null },
  { ko: '용인시', law: '1996', way: 'whole', from: '용인군 전체', fromEn: 'all of Yongin-gun', old: null },
  { ko: '안성시', law: '1998', way: 'whole', from: '안성군 전체', fromEn: 'all of Anseong-gun', old: null },
  { ko: '김포시', law: '1998', way: 'whole', from: '김포군 전체', fromEn: 'all of Gimpo-gun', old: null },
  { ko: '화성시', law: '2001', way: 'whole', from: '화성군 전체', fromEn: 'all of Hwaseong-gun', old: null },
  { ko: '광주시', law: '2001', way: 'whole', from: '광주군 전체', fromEn: 'all of Gwangju-gun', old: 'gwangju' },
  { ko: '양주시', law: '2003', way: 'whole', from: '양주군 전체', fromEn: 'all of Yangju-gun', old: 'yangju' },
  { ko: '포천시', law: '2003', way: 'whole', from: '포천군 전체', fromEn: 'all of Pocheon-gun', old: null },
  { ko: '여주시', law: '2013', way: 'whole', from: '여주군 전체', fromEn: 'all of Yeoju-gun', old: null },
];
/** 지금도 군인 곳 */
export const GG_GUN = ['연천군', '가평군', '양평군'];
/** 사라진 시: 생긴 법률과 합쳐진 법률 */
export const GG_GONE = [
  { ko: '송탄시', en: 'Songtan-si', law: '1981', into: '평택시', intoLaw: '1995b' },
  { ko: '미금시', en: 'Migeum-si', law: '1989', into: '남양주시', intoLaw: '1995a' },
];

export const lawOf = (key: string) => GG_LAWS.find((l) => l.key === key)!;
export const yearOf = (c: GgCity) => lawOf(c.law).ymd[0];
/** 지도 색 묶음: 1949~1981 · 1986~1989 · 1992~1998 · 2001~2013 */
export const GG_PERIODS = [
  { from: 1949, to: 1981 },
  { from: 1986, to: 1989 },
  { from: 1992, to: 1998 },
  { from: 2001, to: 2013 },
] as const;
export const periodOf = (c: GgCity) => GG_PERIODS.findIndex((p) => yearOf(c) >= p.from && yearOf(c) <= p.to);

/** 1989년까지 시가 된 곳의 수: 서울과 맞닿은 곳 · 가장자리 · 그 사이 */
const by1989 = (list: string[]) => list.filter((ko) => GG_CITIES.some((c) => c.ko === ko && yearOf(c) <= 1989)).length;
export const GG_BY1989 = { ring: by1989(GYEONGGI_FACTS.ring), ringAll: GYEONGGI_FACTS.ring.length, edge: by1989(GYEONGGI_FACTS.edge), edgeAll: GYEONGGI_FACTS.edge.length, rest: by1989(GYEONGGI_FACTS.rest), restAll: GYEONGGI_FACTS.rest.length };

// ── 판과 대조: 이름·개수가 다르면 빌드를 멈춘다
const items = region('gyeonggi').items;
const names = items.map((i) => i.ko);
if (items.length !== 31) throw new Error('G7: 경기의 시·군이 31곳이 아님');
const si = names.filter((n) => n.endsWith('시')), gun = names.filter((n) => n.endsWith('군'));
if (si.length !== GG_CITIES.length || si.some((n) => !GG_CITIES.some((c) => c.ko === n))) throw new Error('G7: 경기의 시 목록이 자료와 다름');
if (gun.length !== GG_GUN.length || gun.some((n) => !GG_GUN.includes(n))) throw new Error('G7: 경기의 군 목록이 자료와 다름');
if (GG_CITIES.some((c) => !GG_LAWS.some((l) => l.key === c.law) || periodOf(c) < 0)) throw new Error('G7: 법률이나 시기 묶음이 없는 시가 있음');
for (let i = 1; i < GG_CITIES.length; i++) if (yearOf(GG_CITIES[i]) < yearOf(GG_CITIES[i - 1])) throw new Error('G7: 시 목록이 해 차례가 아님');
// 글에 적은 수: 길(읍·면 16 · 군 전체 11 · 합침 1), 세 옛 군에서 나온 시 14(시흥 6 · 광주 3 · 양주 5), 1989년까지(서울과 맞닿은 12곳 중 8 · 가장자리 12곳 중 3 · 사이 7곳 중 5), 1989년에 생긴 시 6
const n = (f: (c: GgCity) => boolean) => GG_CITIES.filter(f).length;
if (n((c) => c.way === 'part') !== 16 || n((c) => c.way === 'whole') !== 11 || n((c) => c.way === 'merge') !== 1) throw new Error('G7: 시가 된 길의 수가 글과 다름');
if (n((c) => c.old === 'siheung') !== 6 || n((c) => c.old === 'gwangju') !== 3 || n((c) => c.old === 'yangju') !== 5) throw new Error('G7: 옛 군에서 나온 시의 수가 글과 다름');
if (GG_BY1989.ring !== 8 || GG_BY1989.ringAll !== 12 || GG_BY1989.edge !== 3 || GG_BY1989.edgeAll !== 12 || GG_BY1989.rest !== 5 || GG_BY1989.restAll !== 7) throw new Error('G7: 1989년까지 시가 된 곳의 수가 글과 다름');
if (n((c) => yearOf(c) === 1989) + 1 !== 6) throw new Error('G7: 1989년에 생긴 시(미금시 포함) 수가 글과 다름');
// 1996~2013년에 군 전체가 시가 된 10곳은 모두 읍·면이 있고, 1992년의 고양시는 동만 있다(글의 문장)
const eupMyeon = (ko: string) => enDongPairs(items.find((i) => i.ko === ko)!.id).filter((d) => /[읍면]$/.test(d.ko)).length;
export const GG_LATE = GG_CITIES.filter((c) => c.way === 'whole' && yearOf(c) >= 1996).map((c) => c.ko);
if (GG_LATE.length !== 10 || GG_LATE.some((ko) => eupMyeon(ko) === 0) || eupMyeon('고양시') !== 0) throw new Error('G7: 늦게 시가 된 곳의 읍·면 문장이 자료와 다름');
