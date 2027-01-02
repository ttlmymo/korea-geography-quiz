// 옛 이름 공부하기(#/old/map, 2027-01-02)의 자료: 문제(oldnames.ts)에 나오는 이름과 설명 그대로
import { OLD_NAMES } from './oldnames.ts';
import type { StudyData } from './study-data.ts';

export const DATA: StudyData = {
  kind: 'old', sites: [],
  items: OLD_NAMES.map(({ id, ko, en, storyKo, storyEn }) => ({ site: 0, ids: [id], ko, en, storyKo, storyEn })),
};
