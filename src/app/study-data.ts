// 공부하기 화면(ui/study.ts)이 받는 자료의 꼴. 네 가지(옛 이름 · 세계유산 · 기후 그래프 · 접경지역)가 같은 틀을 쓰고, 자료는 그 화면을 열 때만 받는다(main.ts loadStudy)
import type { StudyKind } from './router.ts';

/** 묶음 한 건(세계유산 목록의 한 건 · 기후 그래프의 한 곳). note = 묶음 소개(없으면 그 설명을 보인다) */
export interface Site { site: number; year: number; ko: string; en: string; noteKo?: string; noteEn?: string }
/** 지도에서 보는 것 하나. ids = 있는 시·군·구. tone = 칸의 칠(1 연초록 · 3 진초록, 없으면 1) */
export interface StudyItem { site: number; ids: readonly string[]; ko: string; en: string; preKo?: string; preEn?: string; storyKo: string; storyEn: string; tone?: 1 | 3 }
export interface StudyData { kind: StudyKind; items: readonly StudyItem[]; sites: readonly Site[] }
