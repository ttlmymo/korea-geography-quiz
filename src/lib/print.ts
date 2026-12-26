// 인쇄용 백지도(R1) 정적 쪽이 쓰는 데이터: 지역·전국 지도를 PrintMap 으로. 계산은 print-core.ts(단위 시험이 읽는다).
// 어느 지역에 쪽을 만드나: 지역 표에 허브가 있고 곳이 PRINT_MIN_ITEMS 곳 이상인 지역 + 전국 시·도(korea).
// 세종(1곳)·제주(2곳)는 시·군·구 지도로는 백지도가 되지 않아 뺀다 — 읍·면·동 백지도는 이 단계의 범위 밖이다
import fs from 'node:fs';
import path from 'node:path';
import { DATA_VER } from '../consts';
import { UNITS, region, svgOf, enNameOf, farPolysOf } from './geo';
import { SIDOS, sidoOf } from '../app/sidos';
import { buildPrintMap, farMakerOf, koreaSvg, MAP_H_LESSON_MM, type PrintMap, type SidoTopo } from './print-core';

export const PRINT_MIN_ITEMS = 3;
export const KOREA_KEY = 'korea';
/** 설명 글(src/blank-notes/)을 붙여 검색에 연 백지도 쪽. 목록 쪽(/blank-map/)은 늘 연다. 나머지 지역과 과별 백지도는 noindex(글이 붙는 대로 한 배포 5쪽 안에서 하나씩 더한다) */
export const BLANK_INDEXED: readonly string[] = [KOREA_KEY, 'seoul', 'busan', 'gyeonggi', 'incheon', 'daegu', 'daejeon', 'ulsan', 'gangwon', 'chungbuk', 'chungnam', 'jeonbuk', 'jeonnam-gwangju', 'gyeongbuk', 'gyeongnam'];

/** 백지도 쪽이 있는 키: 전국 + 지역(공개 차례) */
export function printKeys(): string[] {
  const regions = UNITS.regions.filter((r) => r.items.length >= PRINT_MIN_ITEMS && sidoOf(r.key)?.hub).map((r) => r.key);
  return [KOREA_KEY, ...regions];
}

const topoCache: { v?: SidoTopo } = {};
const sidoTopo = (): SidoTopo => (topoCache.v ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data/geo', DATA_VER, 'sido.topo.json'), 'utf8')));

/** 과 백지도: 과가 있는 지역의 과(no·이름·곳). 앱의 과와 같은 묶음이라 '배운 과를 종이로 복습'이 된다 */
export function printLessons(key: string): { no: number; title: string; en: string; items: string[] }[] {
  if (key === KOREA_KEY) return [];
  return region(key).lessons.map((l) => ({ no: l.no, title: l.title, en: l.en ?? l.title, items: l.items }));
}
/** 곳이 이만큼 이하면 답 쓰는 칸을 지도와 같은 쪽에 둔다(과 백지도) */
export const BLANKS_INLINE_MAX = 8;

export function printMapOf(key: string, lesson?: number): PrintMap {
  if (key === KOREA_KEY) {
    const sv = koreaSvg(sidoTopo());
    const names = sv.items.map((it) => {
      const row = SIDOS.find((s) => s.code === it.code)!;
      // 짧은 이름이 정식 이름과 다르면(전남광주통합특별시 = 광주특별시) 정답표에 정식 이름도 적는다
      return { id: it.id, ko: row.ko, en: row.en, ...(row.full !== row.ko && !row.full.startsWith(row.ko) ? { full: row.full } : {}) };
    });
    return buildPrintMap(key, sv, sv.items, names, sv.out, '', false);
  }
  const r = region(key);
  const svg = svgOf(key);
  const names = r.items.map((it) => ({ id: it.id, ko: it.ko, en: enNameOf(it.id) }));
  const far = farMakerOf(key, farPolysOf(key));   // 경북 울릉도·독도
  if (lesson === undefined) return buildPrintMap(key, svg, svg.items, names, svg.out, svg.water, { far });
  const l = r.lessons.find((x) => x.no === lesson);
  if (!l) throw new Error(`${key}: ${lesson}과가 없음`);
  return buildPrintMap(`${key}/${lesson}`, svg, svg.items, names, svg.out, svg.water, { far, focus: l.items, ...(l.items.length <= BLANKS_INLINE_MAX ? { maxH: MAP_H_LESSON_MM } : {}) });
}

/** 정답표·화면에 쓰는 말 */
export const PRINT_TEXT = {
  ko: {
    print: '인쇄하기', saveHint: "파일로 받으려면 인쇄 창에서 'PDF로 저장'을 고르세요.", optNumbers: '번호 표시', optAnswers: '정답표 포함', optBlanks: '답 쓰는 칸 포함', blanks: '답 쓰는 칸', lessonMaps: '과별 백지도', wholeMap: '지역 전체 백지도', ctxLesson: '회색 칸은 이번 과가 아닌 곳이에요.',
    who: '이름', date: '날짜', answers: '정답표', no: '번호', name: '이름',
    mapSuffix: '백지도', answerSuffix: '정답표',
    ctx: '회색 땅은 이웃 지역이에요.', insetNote: '점선 상자 두 칸은 한 곳에 속한 먼 섬들을 크게 옮겨 그린 거예요.', tightNote: '칸이 좁아 번호가 작게 들어간 곳이 있어요.',
    src: (repo: string) => `경계: 통계청 SGIS(공공누리 제1유형), ${repo}(CC BY 4.0) 정리본을 채움지도가 단순화함 · 2026년 10월 1일 기준 · chaeumjido.co.kr`,
  },
  en: {
    print: 'Print', saveHint: 'To get a file, choose “Save as PDF” in the print dialog.', optNumbers: 'Show numbers', optAnswers: 'Include answer key', optBlanks: 'Include answer lines', blanks: 'Answer lines', lessonMaps: 'Blank maps by lesson', wholeMap: 'Blank map of the whole region', ctxLesson: 'Gray areas are not in this lesson.',
    who: 'Name', date: 'Date', answers: 'Answer key', no: 'No.', name: 'Name',
    mapSuffix: 'blank map', answerSuffix: 'answer key',
    ctx: 'Gray areas are neighboring regions.', insetNote: 'The two dashed boxes show distant islands that belong to one place, drawn larger.', tightNote: 'A few cells are small, so their numbers are printed smaller.',
    src: (repo: string) => `Boundaries: Statistics Korea SGIS (KOGL Type 1), ${repo} (CC BY 4.0), simplified by Fill the Map · as of October 1, 2026 · chaeumjido.co.kr`,
  },
} as const;

export const boundarySourceRepo = (): string => {
  const m = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data/geo', DATA_VER, 'manifest.json'), 'utf8'));
  return m.source.repo as string;
};
