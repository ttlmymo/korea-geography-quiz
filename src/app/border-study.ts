// 접경지역 공부하기(#/border/map, 2027-01-02)의 자료: 문제(border.ts)의 17곳. 이름은 지역 표의 이름을 쓰고, 설명은 문제에서 찾은 뒤 나오는 글과 같다
import { BORDER } from './border.ts';
import type { StudyData } from './study-data.ts';
import { UI_EN, UI_KO } from './text/ui.ts';

const story = (t: typeof UI_KO.border, touch: boolean, since?: [number, number]) => [touch ? t.whyTouch : t.whyNear, since ? t.since(...since) : ''].filter(Boolean).join(' ');

export const DATA: StudyData = {
  kind: 'border', sites: [],
  items: BORDER.flatMap((r) => r.places.map(({ id, ko, touch, since }) => ({ site: 0, ids: [id], ko, en: '', tone: touch ? 3 as const : 1 as const, storyKo: story(UI_KO.border, touch, since), storyEn: story(UI_EN.border, touch, since) }))),
};
