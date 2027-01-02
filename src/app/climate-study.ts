// 기후 그래프 공부하기(#/climate/map, 2027-01-02)의 자료: 문제(climate.ts)의 열두 곳과 설명 그대로. site = STATIONS 의 차례
import { STATIONS } from './climate.ts';
import type { StudyData } from './study-data.ts';

export const DATA: StudyData = {
  kind: 'climate',
  sites: STATIONS.map(({ ko, en }, site) => ({ site, year: 0, ko, en })),
  items: STATIONS.map(({ cell, ko, en, storyKo, storyEn }, site) => ({ site, ids: [cell], ko, en, storyKo, storyEn })),
};
