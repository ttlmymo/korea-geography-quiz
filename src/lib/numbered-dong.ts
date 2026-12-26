// 이름에 숫자가 든 행정동(가이드 G9). 지금 판의 읍·면·동 이름에서 센다. 글에 적은 보기가 자료와 달라지면 빌드를 멈춘다.
// 묶음 = 한 시·군·구(일반구가 있는 시는 시 전체)에서 숫자 앞의 이름이 같은 동. '면목3·8동'은 3과 8을 모두 센다. '성수1가1동'처럼 '가'가 낀 이름은 묶음에서 뺀다
import { UNITS, emdUnitFile } from './geo';

interface Row { region: string; code: string; city: string; ko: string }
const DONGS: Row[] = Object.entries(UNITS.emdUnits ?? {}).flatMap(([region, us]) => us.flatMap((u) => {
  const f = emdUnitFile(u.code);
  return f.items.filter((it) => it.ko.endsWith('동')).map((it) => ({ region, code: u.code, city: f.ko.replace(/ \S+구$/, ''), ko: it.ko }));
}));
const hasNo = (r: Row) => /\d/.test(r.ko);
export const DONG_TOTAL = DONGS.length;
export const NO_TOTAL = DONGS.filter(hasNo).length;
/** 시·도마다 동 수와 숫자가 든 동 수, 비율이 높은 차례 */
export const BY_REGION = UNITS.regions.filter((r) => UNITS.emdUnits?.[r.key]).map((r) => {
  const mine = DONGS.filter((d) => d.region === r.key), no = mine.filter(hasNo).length;
  return { key: r.key, all: mine.length, no, pct: Math.round((no / mine.length) * 100) };
}).sort((a, b) => b.no / b.all - a.no / a.all);

export interface NoGroup { region: string; city: string; base: string; dongs: string[]; nums: number[]; missing: number[] }
const map = new Map<string, NoGroup>();
for (const d of DONGS) {
  const m = d.ko.match(/^([^\d]+)(\d[\d·,]*)(.*)$/);
  if (!m || m[3].includes('가')) continue;
  const key = `${d.region}|${d.city}|${m[1]}`;
  const g = map.get(key) ?? map.set(key, { region: d.region, city: d.city, base: m[1], dongs: [], nums: [], missing: [] }).get(key)!;
  g.dongs.push(d.ko); g.nums.push(...m[2].split(/[·,]/).filter(Boolean).map(Number));
}
export const GROUPS = [...map.values()];
for (const g of GROUPS) { g.nums.sort((a, b) => a - b); for (let i = 1; i < g.nums.at(-1)!; i++) if (!g.nums.includes(i)) g.missing.push(i); }
/** 가장 많이 나뉜 이름 */
export const BIGGEST = [...GROUPS].sort((a, b) => b.dongs.length - a.dongs.length || b.nums.at(-1)! - a.nums.at(-1)!).slice(0, 5);
export const WITH_GAPS = GROUPS.filter((g) => g.missing.length).length;
/** '○○본동'(앞에 이름이 붙은 것만 — 대구 달서구의 '본동'은 그 자체가 이름) */
export const BON = DONGS.filter((d) => /.본동$/.test(d.ko)).map((d) => ({ ...d, base: d.ko.slice(0, -2), first: DONGS.some((x) => x.code === d.code && x.ko === `${d.ko.slice(0, -2)}1동`) }));

// 글에 이름으로 적은 보기가 지금 자료와 맞는지
const inUnit = (region: string, city: string) => DONGS.filter((d) => d.region === region && d.city === city).map((d) => d.ko);
const need = (region: string, city: string, yes: string[], no: string[] = []) => {
  const l = inUnit(region, city), bad = [...yes.filter((k) => !l.includes(k)), ...no.filter((k) => l.includes(k))];
  if (bad.length) throw new Error(`G9: ${city} 의 보기가 자료와 다름 — ${bad.join(', ')}`);
};
need('daegu', '남구', [1, 2, 3, 4, 5, 6, 9, 10, 11].map((n) => `대명${n}동`), ['대명7동', '대명8동']);
need('daegu', '달서구', ['본동']);
need('seoul', '중랑구', ['면목본동', '면목2동', '면목3·8동', '면목4동', '면목5동', '면목7동', '망우본동', '망우3동'], ['면목1동', '면목6동', '망우1동', '망우2동']);
need('seoul', '강동구', ['천호1동', '천호2동', '천호3동'], ['천호4동']);
need('seoul', '동대문구', ['이문1동', '이문2동'], ['이문3동']);
need('seoul', '강남구', ['개포3동'], ['일원2동']);
need('seoul', '관악구', ['보라매동', '신사동']);
need('gyeonggi', '김포시', ['김포본동', '장기본동'], ['김포1동', '김포2동']);
if (inUnit('seoul', '관악구').some((k) => /\d/.test(k)) || inUnit('sejong', UNITS.emdUnits!.sejong[0] ? emdUnitFile(UNITS.emdUnits!.sejong[0].code).ko : '').some((k) => /\d/.test(k))) throw new Error('G9: 관악구·세종에 숫자가 든 동이 생김');
const maxNo = Math.max(...GROUPS.flatMap((g) => g.nums));
if (maxNo !== 11 || GROUPS.filter((g) => g.nums.includes(maxNo)).length !== 1 || BIGGEST[0].base !== '대명' || NO_TOTAL / DONG_TOTAL < 0.49 || NO_TOTAL / DONG_TOTAL > 0.53) throw new Error('G9: 가장 많이 나뉜 이름이나 절반이라는 말이 자료와 다름');
