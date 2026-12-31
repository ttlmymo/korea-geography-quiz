// 2026년에 바뀐 행정구역(가이드 G11). 날짜와 내용은 행정안전부 '행정기관(행정동) 및 관할구역(법정동) 변경내역' 공고(주민과, 게시글 번호 ntt)를 2027-01-01 에 모두 읽어 옮김.
// 경계 자료(vuski/admdongkor)의 2025-12-31 판과 2026-10-01 판을 이름으로 견준 결과와도 같다(평택 고덕동은 10월 12일이라 그 판에 없음).
// inMap = 지금 판(2026-10-01)에 들어 있는 변경. 판을 올려 뒤의 변경까지 들어오면 빌드를 멈춰, 글의 '아직 지도에 없다'는 문장을 고치게 한다
import { region, ilbanGuOf, emdNamesOf, svgOf, kindsText, countKinds } from './geo';
import KR from '../data/kr-summary.json';

export type ChangeKind = 'split' | 'eup' | 'gu' | 'sido' | 'rename' | 'merge';
export interface Change {
  key: string; ymd: readonly [number, number, number]; kind: ChangeKind; ntt: number; inMap: boolean;
  region: string; place: string;
  /** 없어진 이름 → 새 이름(읍·면·동. 구·시·도 개편은 비움) */
  old: { ko: string; en: string }[]; now: { ko: string; en: string }[];
}
const n = (ko: string, en: string) => ({ ko, en });
export const CHANGES: Change[] = [
  { key: 'unseo', ymd: [2026, 1, 1], kind: 'split', ntt: 122593, inMap: true, region: 'incheon', place: '영종구', old: [n('운서동', 'Unseo-dong')], now: [n('운서1동', 'Unseo 1-dong'), n('운서2동', 'Unseo 2-dong')] },
  { key: 'yangji', ymd: [2026, 1, 2], kind: 'eup', ntt: 122594, inMap: true, region: 'gyeonggi', place: '용인시', old: [n('양지면', 'Yangji-myeon')], now: [n('양지읍', 'Yangji-eup')] },
  { key: 'hwaseong', ymd: [2026, 2, 1], kind: 'gu', ntt: 122595, inMap: true, region: 'gyeonggi', place: '화성시', old: [], now: [] },
  { key: 'daeso', ymd: [2026, 3, 25], kind: 'eup', ntt: 124721, inMap: true, region: 'chungbuk', place: '음성군', old: [n('대소면', 'Daeso-myeon')], now: [n('대소읍', 'Daeso-eup')] },
  { key: 'jeonnam', ymd: [2026, 7, 1], kind: 'sido', ntt: 127039, inMap: true, region: 'jeonnam-gwangju', place: '', old: [], now: [] },
  { key: 'incheon', ymd: [2026, 7, 1], kind: 'gu', ntt: 127039, inMap: true, region: 'incheon', place: '', old: [], now: [] },
  { key: 'anyang', ymd: [2026, 7, 1], kind: 'rename', ntt: 127039, inMap: true, region: 'gyeonggi', place: '안양시', old: [n('안양8동', 'Anyang 8-dong'), n('안양9동', 'Anyang 9-dong')], now: [n('명학동', 'Myeonghak-dong'), n('병목안동', 'Byeongmogan-dong')] },
  { key: 'jiphyeon', ymd: [2026, 7, 20], kind: 'split', ntt: 127979, inMap: true, region: 'sejong', place: '세종시', old: [], now: [n('반곡동', 'Bangok-dong'), n('집현동', 'Jiphyeon-dong')] },
  { key: 'guji', ymd: [2026, 9, 30], kind: 'eup', ntt: 129824, inMap: true, region: 'daegu', place: '달성군', old: [n('구지면', 'Guji-myeon')], now: [n('구지읍', 'Guji-eup')] },
  { key: 'godeok', ymd: [2026, 10, 12], kind: 'split', ntt: 130109, inMap: false, region: 'gyeonggi', place: '평택시', old: [n('고덕동', 'Godeok-dong')], now: [n('고덕1동', 'Godeok 1-dong'), n('고덕2동', 'Godeok 2-dong')] },
  { key: 'yeongsanpo', ymd: [2027, 1, 1], kind: 'eup', ntt: 132194, inMap: false, region: 'jeonnam-gwangju', place: '나주시', old: [n('영강동', 'Yeonggang-dong'), n('영산동', 'Yeongsan-dong'), n('이창동', 'Ichang-dong')], now: [n('영산포읍', 'Yeongsanpo-eup')] },
  { key: 'gwangmyeong', ymd: [2027, 1, 1], kind: 'merge', ntt: 132194, inMap: false, region: 'gyeonggi', place: '광명시', old: [n('광명2동', 'Gwangmyeong 2-dong'), n('광명3동', 'Gwangmyeong 3-dong')], now: [n('광명2·3동', 'Gwangmyeong 2·3-dong')] },
];
export const IN_2026 = CHANGES.filter((c) => c.ymd[0] === 2026);
export const IN_2027 = CHANGES.filter((c) => c.ymd[0] === 2027);
export const DAYS_2026 = new Set(IN_2026.map((c) => c.ymd.join('-'))).size;
export const changeOf = (key: string) => CHANGES.find((c) => c.key === key)!;
export const noticeUrl = (ntt: number) => `https://www.mois.go.kr/frt/bbs/type001/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000052&nttId=${ntt}`;

const itemOf = (key: string, ko: string) => {
  const it = region(key).items.find((x) => x.ko === ko);
  if (!it) throw new Error(`G11: ${key} 에 ${ko} 가 없음`);
  return it;
};
export const placeIdOf = (c: Change) => itemOf(c.region, c.place).id;
/** 곳 쪽 주소 끝. 세종은 과가 없어 곳 쪽 대신 허브로 건다 */
export const placePathOf = (c: Change) => (c.region === 'sejong' ? '/sejong/' : `/${c.region}/${itemOf(c.region, c.place).slug}/`);
const dongsIn = (key: string, ko: string) => { const id = itemOf(key, ko).id; return svgOf(key).items.find((x) => x.id === id)!.dongs; };

for (const c of CHANGES) if (c.place) {
  const d = dongsIn(c.region, c.place), [yes, no] = c.inMap ? [c.now, c.old] : [c.old, c.now];
  const bad = [...yes.filter((x) => !d.includes(x.ko)), ...no.filter((x) => d.includes(x.ko))].map((x) => x.ko);
  if (bad.length) throw new Error(`G11: ${c.place} 의 ${bad.join(', ')} 이 지금 판과 다름${c.inMap ? '' : ' — 판에 새 이름이 들어왔으면 inMap 과 글의 문장을 고칠 것'}`);
}
/** 읍이 하나 늘어난 군의 지금 읍·면 수('3읍 6면') */
export const kindsOf = (key: string) => { const c = changeOf(key); return { ko: kindsText(dongsIn(c.region, c.place)), n: countKinds(dongsIn(c.region, c.place)) }; };

/** 화성시의 네 구와 읍·면·동 */
const HS = ilbanGuOf(itemOf('gyeonggi', '화성시').id);
export const HWASEONG = ['만세구', '효행구', '병점구', '동탄구'].map((gu) => {
  const g = HS.find((x) => x.ko.endsWith(gu));
  if (!g) throw new Error(`G11: 화성시에 ${gu} 가 없음`);
  return { id: g.id, ko: gu, dongs: emdNamesOf(g.id) };
});
if (HS.length !== 4) throw new Error('G11: 화성시의 구가 네 곳이 아님');

/** 옛 광주광역시의 자치구 다섯 곳(나머지 22곳은 옛 전라남도) */
export const JG = region('jeonnam-gwangju');
export const OLD_GWANGJU = JG.items.filter((x) => x.ko.endsWith('구')).map((x) => x.id);
if (OLD_GWANGJU.length !== 5 || JG.items.length !== 27) throw new Error('G11: 광주특별시의 구 5·시군 22 가 자료와 다름');

/** 수의 변화. mid = 지금 판(2026-10-01). 2025년 말은 경계 자료 2025-12-31 판에서 센 값, 2026년 말·2027-01-01 은 판에 뒤의 변경을 더하고 뺀 값 */
const T = KR.total;
export const COUNTS = [
  { ko: '시·도', en: 'Provinces, cities', y25: 17, y26: 16, y27: 16 },
  { ko: '자치구', en: 'Autonomous gu', y25: 69, y26: 70, y27: 70 },
  { ko: '일반구', en: 'General gu', y25: 35, y26: 39, y27: 39 },
  { ko: '읍', en: 'Eup', y25: 235, y26: 238, y27: 239 },
  { ko: '면', en: 'Myeon', y25: 1168, y26: 1165, y27: 1165 },
  { ko: '동', en: 'Dong', y25: 2154, y26: 2157, y27: 2153 },
];
if (T.sido !== 16 || T.gu !== 70 || T.ilban !== 39 || T.eup !== 238 || T.myeon !== 1165 || T.dong !== 2156) throw new Error('G11: 전국 수가 지금 판과 다름 — COUNTS 와 글을 고칠 것');
// 표의 수가 위 목록의 더하고 뺀 값과 같은지: 읍이 된 면은 읍 +1·면 −1, 나뉜 동은 +1, 합친 동은 (옛 동 수 − 1)만큼 줄고, 동이 읍이 되면 옛 동 수만큼 준다
const delta = (list: Change[]) => {
  const d = { 읍: 0, 면: 0, 동: 0 }, k = (s: string) => s.at(-1) as '읍' | '면' | '동';
  for (const c of list) { for (const x of c.now) d[k(x.ko)]++; for (const x of c.old) d[k(x.ko)]--; if (c.key === 'jiphyeon') d.동--; }   // 집현동은 반곡동이 그대로 남아 now 에 둘 다 적음
  return d;
};
const d26 = delta(IN_2026), d27 = delta(IN_2027), later = delta(CHANGES.filter((c) => !c.inMap && c.ymd[0] === 2026));
for (const [k, mid] of [['읍', T.eup], ['면', T.myeon], ['동', T.dong]] as const) {
  const c = COUNTS.find((x) => x.ko === k)!;
  if (c.y26 - c.y25 !== d26[k] || c.y27 - c.y26 !== d27[k] || c.y26 - later[k] !== mid) throw new Error(`G11: ${k} 수가 변경 목록과 맞지 않음`);
}
