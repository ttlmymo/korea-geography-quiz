// 세종 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const SEJONG_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:36110',   // 세종시
    ko: [
      '세종시는 구와 군이 없이 읍 한 곳과 면 아홉 곳, 동 열다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 금남면이고, 가장 작은 곳은 종촌동이에요. 소정면은 맨 북쪽이면서 맨 서쪽이고, 맨 동쪽은 부강면이에요. 새로 만든 도시의 동은 남쪽 가운데에 촘촘히 모여 있어요.',
      '나라의 여러 부처가 모인 정부세종청사와 대통령기록관은 어진동에 있어요. 세종호수공원과 국립세종수목원은 나성동이에요. 조치원역과 고려대학교 세종캠퍼스, 홍익대학교 세종캠퍼스는 조치원읍이고, 베어트리파크는 전동면, 비암사는 전의면에서 찾아요.',
    ],
    en: [
      'Sejong has no districts or counties. It is made up of one town, nine townships and fifteen neighborhoods. The largest area is Geumnam-myeon at the southern end, and the smallest is Jongchon-dong. Sojeong-myeon is both the northernmost and the westernmost, and the easternmost is Bugang-myeon. The neighborhoods of the newly built city are packed close together in the middle of the south.',
      'The Government Complex Sejong, where many ministries are gathered, and the Presidential Archives are in Eojin-dong. Sejong Lake Park and Sejong National Arboretum are in Naseong-dong. Jochiwon Station and the Sejong campuses of Korea University and Hongik University are in Jochiwon-eup, Beartree Park is in Jeondong-myeon, and Biamsa Temple is in Jeonui-myeon.',
    ],
    facts: ['수 25', '넓은 금남면', '끝 남 금남면', '좁은 종촌동', '끝 북 소정면', '끝 서 소정면', '끝 동 부강면'],
    marks: [['정부세종청사', '어진동'], ['대통령기록관', '어진동'], ['세종호수공원', '나성동'], ['국립세종수목원', '나성동'], ['조치원역', '조치원읍'], ['고려대학교 세종캠퍼스', '조치원읍'], ['홍익대학교 세종캠퍼스', '조치원읍'], ['베어트리파크', '전동면'], ['비암사', '전의면']],
    zooms: [{ ko: '새 도시의 동 열다섯 곳', en: 'the fifteen neighborhoods of the new city', of: ['한솔동', '새롬동', '도담동', '아름동', '종촌동', '고운동', '소담동', '보람동', '대평동', '다정동', '해밀동', '반곡동', '나성동', '어진동', '집현동'] }],
  },
];
