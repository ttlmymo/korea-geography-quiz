// 기후 그래프 찾기(2027-01-01 사용자 승인, 학습 계획 R8)의 자료와 셈. 화면(ui/climate.ts)과 함께 판을 열 때만 받는다.
// - 값: 기상청 기후평년값(1991~2020) 월평균기온(℃) · 월강수량(mm). 공공데이터포털 15090165 '이용허락범위 제한 없음'. 출처는 /sources/ 에 적는다
// - 지점을 고른 까닭 · 원문 대조: docs/CLIMATE_SITES_2027-01-01.md. 평년값은 10년마다 바뀐다(다음은 1991~2020 → 2001~2030)
// - 설명 글의 숫자는 tests/unit/climate.test.ts 가 이 값으로 다시 셈해 견준다
import type { Question } from './core/questions.ts';
import { shuffle, type Rng } from './core/rng.ts';

export interface Station {
  id: string;
  ko: string; en: string;
  /** 보기 단추의 이름(이름만으로 어디인지 모르는 곳) */
  optKo?: string; optEn?: string;
  /** 관측소가 있는 시·도, 시·군. 영어는 이름과 같으면 비운다 */
  atKo: string; atEn: string;
  /** 관측소 좌표가 든 칸(시험이 경계로 확인한다) */
  cell: string;
  lat: number; lon: number;
  temp: readonly number[];
  rain: readonly number[];
  /** 답한 뒤 그래프에 띠로 표시할 달(1~12) = 설명의 근거 */
  mark: readonly number[];
  storyKo: string; storyEn: string;
}

export const STATIONS: readonly Station[] = [
  { id: 'cheorwon', ko: "철원", en: "Cheorwon", atKo: "강원특별자치도 철원군", atEn: "Cheorwon-gun, Gangwon", cell: 'kr:sgg:51780', lat: 38 + 9 / 60, lon: 127 + 18 / 60, // 지점 95
    temp: [-5.7, -2.3, 3.7, 10.5, 16.6, 21.1, 23.8, 24.0, 18.9, 11.8, 4.3, -3.2],
    rain: [18.2, 26.3, 30.8, 69.0, 102.4, 119.0, 400.0, 347.4, 121.2, 49.9, 48.1, 22.1],
    mark: [1, 8],
    storyKo: "겨울이 매우 추워요. 1월 평균기온이 -5.7℃예요. 8월과의 차이가 29.7℃로, 이 퀴즈의 12곳 가운데 가장 커요.",
    storyEn: "Winters are very cold, with a January average of -5.7°C. The gap between January and August is 29.7°C, the widest of the 12 places in this quiz." },
  { id: 'seoul', ko: "서울", en: "Seoul", atKo: "서울특별시", atEn: "", cell: 'kr:sido:11', lat: 37 + 34 / 60, lon: 126 + 58 / 60, // 지점 108
    temp: [-1.9, 0.7, 6.1, 12.6, 18.2, 22.7, 25.3, 26.1, 21.6, 15.0, 7.5, 0.2],
    rain: [16.8, 28.2, 36.9, 72.9, 103.6, 129.5, 414.4, 348.2, 141.5, 52.2, 51.1, 22.6],
    mark: [6, 7, 8],
    storyKo: "비가 여름에 몰려요. 6~8월 강수량이 한 해의 63%이고, 7월에만 414mm가 와요.",
    storyEn: "Rain is packed into summer. June to August brings 63% of the yearly total, and July alone has 414 mm." },
  { id: 'daegwallyeong', ko: "대관령", en: "Daegwallyeong", optKo: "대관령(평창)", optEn: "Daegwallyeong (Pyeongchang)", atKo: "강원특별자치도 평창군", atEn: "Pyeongchang-gun, Gangwon", cell: 'kr:sgg:51760', lat: 37 + 41 / 60, lon: 128 + 43 / 60, // 지점 100
    temp: [-6.9, -4.6, 0.4, 7.0, 12.5, 16.2, 19.6, 19.7, 14.6, 8.8, 2.3, -4.5],
    rain: [53.1, 49.2, 72.6, 93.5, 108.2, 162.5, 336.3, 368.4, 249.6, 97.6, 69.4, 34.7],
    mark: [7, 8],
    storyKo: "여름에도 서늘해요. 해발 770m가 넘는 높은 곳이고, 가장 더운 8월에도 평균기온이 19.7℃예요.",
    storyEn: "Cool even in summer. It sits more than 770 m above sea level, and even August, the hottest month, averages only 19.7°C." },
  { id: 'gangneung', ko: "강릉", en: "Gangneung", atKo: "강원특별자치도 강릉시", atEn: "Gangneung-si, Gangwon", cell: 'kr:sgg:51150', lat: 37 + 45 / 60, lon: 128 + 53 / 60, // 지점 105
    temp: [0.9, 2.7, 7.0, 13.1, 17.9, 21.3, 24.7, 25.0, 20.5, 15.6, 9.5, 3.3],
    rain: [47.9, 48.0, 65.1, 81.9, 79.2, 118.5, 250.2, 292.9, 229.3, 113.9, 81.1, 36.9],
    mark: [1, 9],
    storyKo: "겨울이 서울보다 덜 추워요. 1월 평균기온이 0.9℃이고 서울은 -1.9℃예요. 9월에도 비가 229mm나 와요.",
    storyEn: "Winters are milder than in Seoul: January averages 0.9°C here and -1.9°C in Seoul. September still brings 229 mm of rain." },
  { id: 'ulleungdo', ko: "울릉도", en: "Ulleungdo", atKo: "경상북도 울릉군", atEn: "Ulleung-gun, Gyeongbuk", cell: 'kr:sgg:47940', lat: 37 + 29 / 60, lon: 130 + 54 / 60, // 지점 115
    temp: [1.7, 2.5, 5.8, 11.1, 15.8, 19.1, 22.7, 23.8, 20.0, 15.4, 9.9, 4.3],
    rain: [117.4, 91.3, 76.4, 97.8, 108.5, 116.8, 175.0, 176.7, 173.6, 100.9, 116.9, 129.3],
    mark: [1, 2, 12],
    storyKo: "겨울에도 눈과 비가 많이 와요. 12~2월 강수량이 한 해의 23%예요. 서울은 5%예요.",
    storyEn: "Snow and rain are common even in winter. December to February brings 23% of the yearly total. In Seoul it is 5%." },
  { id: 'baengnyeongdo', ko: "백령도", en: "Baengnyeongdo", atKo: "인천광역시 옹진군", atEn: "Ongjin-gun, Incheon", cell: 'kr:sgg:28720', lat: 37 + 58 / 60, lon: 124 + 43 / 60, // 지점 102
    temp: [-1.3, 0.0, 3.8, 9.1, 14.5, 19.0, 22.3, 23.8, 20.1, 14.7, 7.9, 1.2],
    rain: [13.3, 17.4, 18.2, 47.5, 74.3, 72.0, 201.0, 158.5, 90.6, 31.0, 41.9, 21.6],
    mark: [7],
    storyKo: "비가 적게 와요. 한 해 강수량이 787mm로 이 퀴즈의 12곳 가운데 가장 적고, 가장 많은 7월에도 201mm예요.",
    storyEn: "It gets little rain. The yearly total of 787 mm is the lowest of the 12 places in this quiz, and even July, the wettest month, has 201 mm." },
  { id: 'andong', ko: "안동", en: "Andong", atKo: "경상북도 안동시", atEn: "Andong-si, Gyeongbuk", cell: 'kr:sgg:47170', lat: 36 + 34 / 60, lon: 128 + 42 / 60, // 지점 136
    temp: [-1.8, 0.8, 6.0, 12.4, 17.8, 21.9, 24.8, 25.1, 20.0, 13.5, 6.4, -0.1],
    rain: [16.7, 24.9, 44.5, 74.0, 85.1, 123.1, 235.2, 226.4, 119.8, 46.5, 30.9, 18.6],
    mark: [1, 7],
    storyKo: "비가 적은 편이에요. 가장 많은 7월에도 235mm이고 서울은 414mm예요. 1월 평균기온은 -1.8℃로 영하예요.",
    storyEn: "It is on the dry side. Even July, the wettest month, has 235 mm, against 414 mm in Seoul. January averages -1.8°C, below freezing." },
  { id: 'mokpo', ko: "목포", en: "Mokpo", atKo: "전남광주통합특별시 목포시", atEn: "Mokpo-si, Jeonnam-Gwangju", cell: 'kr:sgg:12110', lat: 34 + 49 / 60, lon: 126 + 23 / 60, // 지점 165
    temp: [1.8, 3.0, 6.9, 12.4, 17.5, 21.6, 25.1, 26.3, 22.3, 16.6, 10.4, 4.2],
    rain: [31.8, 36.8, 64.9, 80.3, 91.3, 150.2, 220.7, 209.0, 137.7, 58.9, 48.9, 37.2],
    mark: [1, 7],
    storyKo: "겨울이 덜 춥고 여름비도 적은 편이에요. 1월 평균기온이 1.8℃로 영상이고, 7월 강수량은 221mm로 서울의 절반쯤이에요.",
    storyEn: "Winters are mild and summer rain is modest. January averages 1.8°C, above freezing, and July has 221 mm, about half of Seoul." },
  { id: 'busan', ko: "부산", en: "Busan", atKo: "부산광역시", atEn: "", cell: 'kr:sido:26', lat: 35 + 6 / 60, lon: 129 + 2 / 60, // 지점 159
    temp: [3.6, 5.4, 9.1, 13.8, 17.9, 21.0, 24.4, 26.1, 22.6, 17.9, 11.9, 5.8],
    rain: [34.5, 49.6, 89.7, 140.9, 155.9, 188.4, 326.8, 266.5, 160.6, 79.6, 50.4, 33.8],
    mark: [1, 4],
    storyKo: "겨울이 따뜻한 편이에요. 1월 평균기온이 3.6℃예요. 봄비도 많아서 4월에 141mm가 와요. 서울은 73mm예요.",
    storyEn: "Winters are fairly warm, with a January average of 3.6°C. Spring is wet too: April has 141 mm, against 73 mm in Seoul." },
  { id: 'geoje', ko: "거제", en: "Geoje", atKo: "경상남도 거제시", atEn: "Geoje-si, Gyeongnam", cell: 'kr:sgg:48310', lat: 34 + 53 / 60, lon: 128 + 36 / 60, // 지점 294
    temp: [2.6, 4.4, 8.4, 13.4, 17.9, 21.2, 24.8, 26.0, 22.0, 16.7, 10.6, 4.7],
    rain: [40.4, 60.5, 112.2, 177.2, 203.0, 237.1, 367.6, 330.4, 209.5, 96.4, 59.0, 37.0],
    mark: [5, 6, 7],
    storyKo: "비가 많이 와요. 한 해 강수량이 1930mm이고 서울은 1418mm예요. 5월부터 달마다 200mm 넘게 와요.",
    storyEn: "It gets a lot of rain: 1930 mm a year, against 1418 mm in Seoul. From May, each month brings more than 200 mm." },
  { id: 'jeju', ko: "제주", en: "Jeju", atKo: "제주특별자치도 제주시", atEn: "Jeju-si, Jeju", cell: 'kr:sido:50', lat: 33 + 31 / 60, lon: 126 + 32 / 60, // 지점 184
    temp: [6.1, 6.8, 9.8, 14.2, 18.3, 21.7, 26.2, 27.2, 23.3, 18.6, 13.3, 8.3],
    rain: [67.5, 57.2, 90.6, 89.7, 95.6, 171.2, 210.2, 272.3, 227.8, 95.1, 69.5, 55.6],
    mark: [1, 8],
    storyKo: "겨울에도 따뜻해요. 1월 평균기온이 6.1℃예요. 비가 가장 많은 달은 8월이고 272mm가 와요.",
    storyEn: "Warm even in winter, with a January average of 6.1°C. August is the wettest month, with 272 mm." },
  { id: 'seogwipo', ko: "서귀포", en: "Seogwipo", atKo: "제주특별자치도 서귀포시", atEn: "Seogwipo-si, Jeju", cell: 'kr:sido:50', lat: 33 + 15 / 60, lon: 126 + 34 / 60, // 지점 189
    temp: [7.2, 8.2, 11.0, 15.0, 18.8, 21.8, 25.7, 27.2, 24.1, 19.6, 14.6, 9.4],
    rain: [60.7, 77.9, 130.3, 187.0, 223.6, 267.6, 275.8, 315.7, 208.8, 100.4, 86.2, 55.6],
    mark: [1, 5],
    storyKo: "이 퀴즈의 12곳 가운데 겨울이 가장 따뜻하고 비도 가장 많아요. 1월 평균기온이 7.2℃이고, 5월에도 비가 224mm나 와요.",
    storyEn: "It has the warmest winter and the most rain of the 12 places in this quiz. January averages 7.2°C, and even May has 224 mm." },
];
export const stationOf = (id: string): Station => STATIONS.find((s) => s.id === id)!;

const sum = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);
/** 한 해 강수량(mm) */
export const yearRain = (s: Station) => sum(s.rain);
/** 그 달들의 강수량이 한 해에서 차지하는 비율(0~1) */
export const rainShare = (s: Station, months: readonly number[]) => sum(months.map((m) => s.rain[m - 1])) / yearRain(s);

/**
 * 그래프만 보고 가를 수 있는 짝인가: 1월이나 8월 평균기온이 3℃, 비가 가장 많은 달의 강수량이 1.35배, 겨울(12~2월) 강수 비율이 10%p 넘게 다르면 된다.
 * 하나도 아니면(제주–서귀포 · 부산–거제 같은 짝) 한 문제의 보기로 함께 내지 않는다
 */
export function apart(a: Station, b: Station): boolean {
  const top = [Math.max(...a.rain), Math.max(...b.rain)];
  const winter = [12, 1, 2];
  return Math.abs(a.temp[0] - b.temp[0]) >= 3 || Math.abs(a.temp[7] - b.temp[7]) >= 3
    || Math.max(...top) / Math.min(...top) >= 1.35 || Math.abs(rainShare(a, winter) - rainShare(b, winter)) >= 0.1;
}

/** 한 판의 문제 수 */
export const CLIMATE_ROUND = 10;

/** 한 판: 12곳 가운데 CLIMATE_ROUND 곳(이 창에서 낸 곳은 뒤로), 보기 넷 = 정답 + 정답과 가를 수 있는 세 곳 */
export function climateQuestions(rng: Rng, seen: ReadonlySet<string> = new Set()): Question[] {
  const all = shuffle(STATIONS, rng);
  return [...all.filter((s) => !seen.has(s.id)), ...all.filter((s) => seen.has(s.id))].slice(0, CLIMATE_ROUND).map((s) => ({
    mode: 'choose', id: s.id, options: shuffle([s.id, ...shuffle(STATIONS.filter((o) => o !== s && apart(s, o)), rng).slice(0, 3).map((o) => o.id)], rng),
  }));
}

/* ---------- 그래프 ---------- */

/** 모든 곳에 같은 눈금: 기온 -10~40℃(왼쪽), 강수량 0~500mm(오른쪽). 눈금 줄이 서로 맞는다 */
export const T_MIN = -10, T_MAX = 40, R_MAX = 500, STEPS = 5;
export interface GraphText { temp: string; rain: string; months: readonly string[]; unit: string }

/** 기후 그래프 SVG: 막대 = 강수량, 꺾은선 = 평균기온(교과서의 기후 그래프와 같은 모양). fs = 글자 크기(px), mark = 띠로 표시할 달 */
export function graphSvg(s: Station, w: number, h: number, t: GraphText, opt: { fs?: number; mark?: readonly number[]; label?: string } = {}): string {
  const fs = opt.fs ?? 14, L = fs * 2.4, R = fs * 2.6, top = fs * 2.1, bot = fs * 1.7;
  const iw = w - L - R, ih = h - top - bot, bw = iw / 12, base = top + ih;
  const n = (v: number) => String(Math.round(v * 10) / 10);
  const x = (i: number) => L + bw * (i + 0.5);
  const yT = (v: number) => top + (ih * (T_MAX - v)) / (T_MAX - T_MIN), yR = (v: number) => base - (ih * v) / R_MAX;
  let g = '';
  for (const m of opt.mark ?? []) g += `<rect class="cg-mark" x="${n(L + bw * (m - 1))}" y="${n(top)}" width="${n(bw)}" height="${n(ih)}"/>`;
  for (let i = 0; i <= STEPS; i++) {
    const y = top + (ih * i) / STEPS;
    g += `<line class="${i === STEPS ? 'cg-base' : 'cg-grid'}" x1="${n(L)}" x2="${n(w - R)}" y1="${n(y)}" y2="${n(y)}"/>`
      + `<text x="${n(L - fs * 0.4)}" y="${n(y + fs * 0.36)}" text-anchor="end">${T_MAX - ((T_MAX - T_MIN) / STEPS) * i}</text><text x="${n(w - R + fs * 0.4)}" y="${n(y + fs * 0.36)}">${R_MAX - (R_MAX / STEPS) * i}</text>`;
  }
  g += `<text x="2" y="${n(fs)}">${t.temp}</text><text x="${n(w - 2)}" y="${n(fs)}" text-anchor="end">${t.rain}</text>`;
  const b = Math.min(bw * 0.62, 40);
  s.rain.forEach((v, i) => { const y = yR(v), r = Math.min(3, base - y); g += `<path class="cg-rain" d="M${n(x(i) - b / 2)} ${n(base)}V${n(y + r)}q0 ${n(-r)} ${n(r)} ${n(-r)}H${n(x(i) + b / 2 - r)}q${n(r)} 0 ${n(r)} ${n(r)}V${n(base)}Z"/>`; });
  const d = `M${s.temp.map((v, i) => `${n(x(i))} ${n(yT(v))}`).join('L')}`;
  g += `<path class="cg-halo" d="${d}"/><path class="cg-line" d="${d}"/>`;
  s.temp.forEach((v, i) => { g += `<circle class="cg-dot" cx="${n(x(i))}" cy="${n(yT(v))}" r="4"/>`; });
  t.months.forEach((m, i) => { g += `<text x="${n(x(i))}" y="${n(h - fs * 0.45)}" text-anchor="middle">${m}</text>`; });
  if (t.unit) g += `<text x="${n(w - R + fs * 0.4)}" y="${n(h - fs * 0.45)}">${t.unit}</text>`;
  return `<svg class="cg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-size="${fs}" role="img" aria-label="${opt.label ?? ''}">${g}</svg>`;
}

/* ---------- 작은 전국 지도의 번호 ---------- */

/** 번호 동그라미 반지름(px) */
export const PIN_R = 11;
/** 번호끼리 겹치지 않게(가운데 사이 min) 민 자리. 제자리에서 조금씩만 옮기고 지도 안에 둔다 — 강릉과 대관령은 15km 남짓이라 그대로 두면 포개진다 */
export function spreadPins(pts: readonly [number, number][], w: number, h: number, min = PIN_R * 2 + 1): [number, number][] {
  const p = pts.map(([x, y]) => [x, y] as [number, number]);
  const pad = PIN_R + 1;
  for (let k = 0; k < 200; k++) {
    let moved = false;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
      let dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1], d = Math.hypot(dx, dy);
      if (d >= min) continue;
      if (d < 0.01) { dx = 1; dy = 0; d = 1; }
      const c = (min - d) / 2 + 0.05;
      p[i][0] -= (dx / d) * c; p[i][1] -= (dy / d) * c;
      p[j][0] += (dx / d) * c; p[j][1] += (dy / d) * c;
      moved = true;
    }
    for (const q of p) { q[0] = Math.min(w - pad, Math.max(pad, q[0])); q[1] = Math.min(h - pad, Math.max(pad, q[1])); }
    if (!moved) break;
  }
  return p;
}
