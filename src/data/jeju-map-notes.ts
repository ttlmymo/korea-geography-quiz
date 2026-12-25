// 제주 2개 시 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const JEJU_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:50110',   // 제주시
    ko: [
      '제주시는 제주도의 북쪽이에요. 읍 네 곳과 면 세 곳, 동 열아홉 곳으로 이루어져 있어요. 가장 넓은 곳은 애월읍이고, 가장 작은 곳은 일도1동이에요. 섬으로 된 추자면은 맨 북쪽, 우도면은 맨 동쪽이에요. 한경면은 맨 남쪽이면서 맨 서쪽이에요. 땅으로 이어진 이웃은 서귀포시뿐이에요.',
      '용암이 흘러 생긴 동굴 만장굴과 비자나무 숲 비자림은 구좌읍에 있어요. 함덕해수욕장은 조천읍, 협재해수욕장과 한림공원은 한림읍이에요. 용의 머리를 닮은 바위 용두암은 용담2동, 제주시청은 이도2동, 제주대학교는 아라동, 제주4·3평화공원은 봉개동에서 찾아요.',
    ],
    en: [
      'Jeju-si is the northern part of Jeju Island. It is made up of four towns, three townships and nineteen neighborhoods. The largest area is Aewol-eup, and the smallest is Ildo 1-dong. Chuja-myeon, made of islands, is the northernmost, and Udo-myeon, also an island, is the easternmost. Hangyeong-myeon is both the southernmost and the westernmost. Its only neighbor by land is Seogwipo.',
      'Manjanggul, a cave made by flowing lava, and Bijarim, a forest of nutmeg trees, are in Gujwa-eup. Hamdeok Beach is in Jocheon-eup, and Hyeopjae Beach and Hallim Park are in Hallim-eup. Yongduam, a rock shaped like a dragon\'s head, is in Yongdam 2-dong, Jeju City Hall is in Ido 2-dong, Jeju National University is in Ara-dong, and Jeju 4·3 Peace Park is in Bonggae-dong.',
    ],
    facts: ['수 26', '넓은 애월읍', '좁은 일도1동', '끝 북 추자면', '끝 동 우도면', '끝 남 한경면', '끝 서 한경면', '이웃구수 1', '이웃구 서귀포시'],
    marks: [['만장굴', '구좌읍'], ['비자림', '구좌읍'], ['함덕해수욕장', '조천읍'], ['협재해수욕장', '한림읍'], ['한림공원', '한림읍'], ['용두암', '용담2동'], ['제주시청', '이도2동'], ['제주대학교', '아라동'], ['제주4·3평화공원', '봉개동']],
    zooms: [{ ko: '시내의 작은 동 여덟 곳', en: 'the eight smaller neighborhoods in the city center', of: ['건입동', '삼도1동', '삼도2동', '용담1동', '이도1동', '이도2동', '일도1동', '일도2동'] }, { ko: '그 둘레 바닷가의 동 다섯 곳', en: 'the five seaside neighborhoods around them', of: ['이호동', '도두동', '용담2동', '화북동', '삼양동'] }],
  },
  {
    id: 'kr:sgg:50130',   // 서귀포시
    ko: [
      '서귀포시는 제주도의 남쪽이에요. 읍 세 곳과 면 두 곳, 동 열두 곳으로 이루어져 있어요. 가장 넓은 곳은 남원읍이고, 가장 작은 곳은 중앙동이에요. 성산읍은 맨 북쪽이면서 맨 동쪽이고, 대정읍은 맨 남쪽이면서 맨 서쪽이에요. 땅으로 이어진 이웃은 제주시뿐이에요.',
      '해돋이로 이름난 성산일출봉과 섭지코지는 성산읍에 있어요. 폭포가 바다 가까이 떨어지는 정방폭포는 송산동, 천지연폭포는 천지동이에요. 축구 경기가 열리는 제주월드컵경기장은 대륜동, 종 모양의 산방산은 안덕면, 성읍민속마을은 표선면이에요. 우리나라에서 가장 남쪽에 있는 섬 마라도는 대정읍에서 찾아요.',
    ],
    en: [
      'Seogwipo is the southern part of Jeju Island. It is made up of three towns, two townships and twelve neighborhoods. The largest area is Namwon-eup, and the smallest is Jungang-dong. Seongsan-eup is both the northernmost and the easternmost, and Daejeong-eup is both the southernmost and the westernmost. Its only neighbor by land is Jeju-si.',
      'Seongsan Ilchulbong, known for its sunrise, and Seopjikoji are in Seongsan-eup. Jeongbang Falls, which drops close to the sea, is in Songsan-dong, and Cheonjiyeon Falls is in Cheonji-dong. Jeju World Cup Stadium, where soccer games are played, is in Daeryun-dong, the bell-shaped mountain Sanbangsan is in Andeok-myeon, and Seongeup Folk Village is in Pyoseon-myeon. Marado, the southernmost island of Korea, is in Daejeong-eup.',
    ],
    facts: ['수 17', '넓은 남원읍', '좁은 중앙동', '끝 북 성산읍', '끝 동 성산읍', '끝 남 대정읍', '끝 서 대정읍', '이웃구수 1', '이웃구 제주시'],
    marks: [['성산일출봉', '성산읍'], ['섭지코지', '성산읍'], ['정방폭포', '송산동'], ['천지연폭포', '천지동'], ['제주월드컵경기장', '대륜동'], ['산방산', '안덕면'], ['성읍민속마을', '표선면'], ['마라도', '대정읍']],
    zooms: [{ ko: '시내의 작은 동 네 곳', en: 'the four smaller neighborhoods in the city center', of: ['정방동', '중앙동', '천지동', '송산동'] }],
  },
];
