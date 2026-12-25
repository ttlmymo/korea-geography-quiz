// 시·군·구 쪽(일반구가 있는 시는 일반구마다)의 지도 읽기 글을 한곳에서 찾는다. 글은 지역마다 파일 하나:
//   서울 seoul-map-notes.ts(쓰는 법도 거기) · 인천 incheon- · 경기 gyeonggi- · 부산 busan- · 대구 daegu- · 대전 daejeon- · 울산 ulsan-map-notes.ts
// 글이 있는 곳만 '지도로 보는 ○○' 절이 생긴다 — 새 지역은 글을 다 쓰고 시험(tests/unit/gu-map-notes.test.ts)과 명소 대조(tools/check-dong-marks.mjs)를 지난 뒤 여기에 더한다
import { MAP_NOTES as SEOUL } from './seoul-map-notes.ts';
import { INCHEON_NOTES } from './incheon-map-notes.ts';
import { GYEONGGI_NOTES } from './gyeonggi-map-notes.ts';
import { BUSAN_NOTES } from './busan-map-notes.ts';
import { DAEGU_NOTES } from './daegu-map-notes.ts';
import { DAEJEON_NOTES } from './daejeon-map-notes.ts';
import { ULSAN_NOTES } from './ulsan-map-notes.ts';
import { GANGWON_NOTES } from './gangwon-map-notes.ts';
import { CHUNGBUK_NOTES } from './chungbuk-map-notes.ts';
import { CHUNGNAM_NOTES } from './chungnam-map-notes.ts';
import { JEONBUK_NOTES } from './jeonbuk-map-notes.ts';
import { GYEONGBUK_NOTES } from './gyeongbuk-map-notes.ts';
import { GYEONGNAM_NOTES } from './gyeongnam-map-notes.ts';
import { SEJONG_NOTES } from './sejong-map-notes.ts';
import { JEJU_NOTES } from './jeju-map-notes.ts';
import { JEONNAM_GWANGJU_NOTES } from './jeonnam-gwangju-map-notes.ts';

export interface MapZoom { ko: string; en: string; of: string[] }
export interface MapNote {
  /** en 이 비어 있으면 영어 글을 아직 쓰지 않은 곳 — 영어 쪽에는 지도 절이 생기지 않는다(2026-12-26 사용자 지시: 한국어를 전국 다 쓴 뒤 영어) */
  id: string; ko: string[]; en: string[]; facts: string[]; marks: [string, string][];
  /** 확대 지도: 이름(한·영)과 그 안의 읍·면·동 */
  zooms?: MapZoom[];
}
/** 지역 키 → 그 지역의 글. 서울 말고는 이 차례로 쪽이 바뀐 날(lib/pages.ts MAP_PAGES)도 적는다 */
export const NOTES_BY_REGION: Record<string, MapNote[]> = { seoul: SEOUL, incheon: INCHEON_NOTES, gyeonggi: GYEONGGI_NOTES, busan: BUSAN_NOTES, daegu: DAEGU_NOTES, daejeon: DAEJEON_NOTES, ulsan: ULSAN_NOTES, gangwon: GANGWON_NOTES, chungbuk: CHUNGBUK_NOTES, chungnam: CHUNGNAM_NOTES, jeonbuk: JEONBUK_NOTES, gyeongbuk: GYEONGBUK_NOTES, gyeongnam: GYEONGNAM_NOTES, sejong: SEJONG_NOTES, jeju: JEJU_NOTES, 'jeonnam-gwangju': JEONNAM_GWANGJU_NOTES };
const byId = new Map(Object.values(NOTES_BY_REGION).flat().map((n) => [n.id, n]));
export const placeNoteOf = (id: string, en = false): MapNote | null => { const n = byId.get(id); return n && (!en || n.en.length > 0) ? n : null; };
