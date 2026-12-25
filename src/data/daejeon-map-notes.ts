// 대전 5개 구 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시 '부산 대구 대전 울산 이어서'). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const DAEJEON_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:30110',   // 대전 동구
    ko: [
      '동구는 대전의 동쪽에 있고, 충청북도 옥천군과 길게 맞닿아 있어요. 북쪽의 대청동과 남쪽의 산내동이 아주 넓어서, 두 동을 더하면 동구 땅의 5분의 4가 넘어요. 작은 동은 서쪽에 촘촘히 모여 있고, 가장 작은 동은 홍도동이에요.',
      '기차가 서는 대전역은 중앙동, 대전복합터미널은 용전동에 있어요. 우송대학교는 자양동, 대전대학교는 용운동이에요. 조선 시대 학자 송시열의 자취가 남은 우암사적공원은 가양2동, 만인산자연휴양림은 산내동에서 찾아요.',
    ],
    en: [
      'Dong-gu is in the east of Daejeon and has a long border with Okcheon-gun in Chungcheongbuk-do. Daecheong-dong in the north and Sannae-dong in the south are very large, and together they make up more than four fifths of Dong-gu. The small neighborhoods sit close together in the west, and the smallest is Hongdo-dong.',
      'Daejeon Station, where the trains stop, is in Jungang-dong, and Daejeon Terminal Complex is in Yongjeon-dong. Woosong University is in Jayang-dong, and Daejeon University is in Yongun-dong. Uam Historic Park, with traces of the Joseon scholar Song Siyeol, is in Gayang 2-dong, and Maninsan Recreational Forest is in Sannae-dong.',
    ],
    facts: ['이웃구 옥천군', '넓은둘 대청동,산내동', '끝 북 대청동', '끝 남 산내동', '몫 0.80 대청동,산내동', '좁은 홍도동'],
    marks: [['대전역', '중앙동'], ['대전복합터미널', '용전동'], ['우송대학교', '자양동'], ['대전대학교', '용운동'], ['우암사적공원', '가양2동'], ['만인산자연휴양림', '산내동']],
    zooms: [{ ko: '서쪽의 작은 동 열네 곳', en: 'the fourteen small neighborhoods in the west', of: ['가양1동', '가양2동', '대동', '삼성동', '성남동', '신인동', '용운동', '용전동', '자양동', '중앙동', '판암1동', '판암2동', '홍도동', '효동'] }],
  },
  {
    id: 'kr:sgg:30140',   // 대전 중구
    ko: [
      '중구에서 가장 넓은 동은 남쪽의 산성동이에요. 산성동 하나가 중구 땅의 3분의 2쯤 되고, 나머지 열여섯 동은 북쪽에 모여 있어요. 가장 작은 동은 문창동, 맨 북쪽은 중촌동이에요. 문화1동은 다른 동 여덟 곳과 맞닿아 있어요.',
      '대전오월드와 뿌리공원은 산성동에 있어요. 충남대학교병원은 이름에 충남이 들어 있지만 대전 중구에 있고, 거의가 대사동이에요. 서대전역은 오류동, 한밭도서관은 문화1동, 1932년에 지은 옛 충남도청 건물은 은행선화동에서 찾아요.',
    ],
    en: [
      'The largest neighborhood in Jung-gu is Sanseong-dong in the south. It makes up about two thirds of Jung-gu, and the other sixteen neighborhoods are together in the north. The smallest is Munchang-dong, and the northernmost is Jungchon-dong. Munhwa 1-dong touches eight other neighborhoods.',
      'Daejeon O-World and Ppuri Park are in Sanseong-dong. Chungnam National University Hospital has Chungnam in its name, but it is in Jung-gu in Daejeon, mostly in Daesa-dong. Seodaejeon Station is in Oryu-dong, Hanbat Library is in Munhwa 1-dong, and the old Chungcheongnam-do government building, built in 1932, is in Eunhaengseonhwa-dong.',
    ],
    facts: ['넓은 산성동', '끝 남 산성동', '몫 0.60 산성동', '수 17', '좁은 문창동', '끝 북 중촌동', '이웃 문화1동 8'],
    marks: [['대전오월드', '산성동'], ['뿌리공원', '산성동'], ['충남대학교병원', '대사동'], ['서대전역', '오류동'], ['한밭도서관', '문화1동'], ['대전근현대사전시관', '은행선화동']],
    zooms: [{ ko: '북쪽의 작은 동 열다섯 곳', en: 'the fifteen small neighborhoods in the north', of: ['대사동', '대흥동', '목동', '문창동', '문화1동', '문화2동', '부사동', '오류동', '용두동', '유천1동', '유천2동', '은행선화동', '중촌동', '태평1동', '태평2동'] }],
  },
  {
    id: 'kr:sgg:30170',   // 대전 서구
    ko: [
      '서구는 대전의 서쪽에서 남북으로 길게 이어진 구예요. 남쪽 끝의 기성동이 가장 넓어서, 이 동 하나가 서구 땅의 절반이 넘어요. 작은 동은 북쪽에 모여 있고, 가장 작은 동은 월평2동이에요. 둔산2동은 다른 동 일곱 곳과 맞닿아 있어요.',
      '대전시청은 둔산1동, 정부대전청사는 둔산2동에 있어요. 한밭수목원과 대전예술의전당, 대전시립미술관은 맨 북쪽의 만년동에 모여 있어요. 배재대학교는 도마2동, 목원대학교는 도안동이고, 장태산자연휴양림은 기성동에서 찾아요.',
    ],
    en: [
      'Seo-gu runs long from north to south in the west of Daejeon. Giseong-dong at the southern end is the largest, and it alone makes up more than half of Seo-gu. The small neighborhoods are together in the north, and the smallest is Wolpyeong 2-dong. Dunsan 2-dong touches seven other neighborhoods.',
      'Daejeon City Hall is in Dunsan 1-dong, and the Government Complex Daejeon is in Dunsan 2-dong. Hanbat Arboretum, Daejeon Arts Center and the Daejeon Museum of Art are together in Mannyeon-dong, the northernmost. Pai Chai University is in Doma 2-dong, Mokwon University is in Doan-dong, and Jangtaesan Recreational Forest is in Giseong-dong.',
    ],
    facts: ['모양 세로', '넓은 기성동', '끝 남 기성동', '몫 0.50 기성동', '좁은 월평2동', '이웃 둔산2동 7', '끝 북 만년동'],
    marks: [['대전시청', '둔산1동'], ['정부대전청사', '둔산2동'], ['한밭수목원', '만년동'], ['대전예술의전당', '만년동'], ['대전시립미술관', '만년동'], ['배재대학교', '도마2동'], ['목원대학교', '도안동'], ['장태산자연휴양림', '기성동']],
    zooms: [{ ko: '북쪽의 동 열일곱 곳', en: 'the seventeen neighborhoods in the north', of: ['가장동', '갈마1동', '갈마2동', '괴정동', '내동', '도마1동', '도마2동', '둔산1동', '둔산2동', '둔산3동', '만년동', '변동', '용문동', '월평1동', '월평2동', '월평3동', '탄방동'] }],
  },
  {
    id: 'kr:sgg:30200',   // 대전 유성구
    ko: [
      '유성구는 대전의 북서쪽에 있고, 세종시와 공주시, 계룡시에 맞닿아 있어요. 가장 넓은 동은 맨 남쪽의 진잠동이고, 가장 작은 동은 상대동이에요. 맨 북쪽은 구즉동, 맨 동쪽은 관평동이에요. 신성동은 다른 동 여섯 곳과 맞닿아 있어요.',
      '연구소가 모인 신성동에는 한국전자통신연구원과 화폐박물관, 지질박물관, 엑스포과학공원이 있어요. 카이스트와 충남대학교는 온천2동이에요. 국립대전현충원과 대전월드컵경기장은 노은1동, 진잠향교는 진잠동에서 찾아요.',
    ],
    en: [
      'Yuseong-gu is in the northwest of Daejeon and touches Sejong, Gongju and Gyeryong. The largest neighborhood is Jinjam-dong, which is also the southernmost, and the smallest is Sangdae-dong. The northernmost is Gujeuk-dong, and the easternmost is Gwanpyeong-dong. Sinseong-dong touches six other neighborhoods.',
      'Sinseong-dong has many research institutes. The research institute ETRI, the Currency Museum, the Geological Museum and Expo Science Park are all there. KAIST and Chungnam National University are in Oncheon 2-dong. Daejeon National Cemetery and Daejeon World Cup Stadium are in Noeun 1-dong, and Jinjam Hyanggyo, an old school, is in Jinjam-dong.',
    ],
    facts: ['이웃구 세종시,공주시,계룡시', '넓은 진잠동', '끝 남 진잠동', '좁은 상대동', '끝 북 구즉동', '끝 동 관평동', '이웃 신성동 6'],
    marks: [['한국전자통신연구원', '신성동'], ['화폐박물관', '신성동'], ['지질박물관', '신성동'], ['엑스포과학공원', '신성동'], ['카이스트', '온천2동'], ['충남대학교', '온천2동'], ['국립대전현충원', '노은1동'], ['대전월드컵경기장', '노은1동'], ['진잠향교', '진잠동']],
  },
  {
    id: 'kr:sgg:30230',   // 대전 대덕구
    ko: [
      '대덕구는 대전의 북쪽에서 남북으로 길게 이어진 구이고, 청주시와 맞닿아 있어요. 가장 넓은 동은 맨 북쪽의 신탄진동이고, 그다음은 회덕동이에요. 가장 작은 동은 법1동, 맨 남쪽은 오정동, 맨 서쪽은 목상동이에요.',
      '신탄진역은 신탄진동과 석봉동에 걸쳐 있어요. 금강을 막은 대청댐 옆의 대청문화전시관은 신탄진동, 계족산 숲길로 이어지는 장동산림욕장은 회덕동이에요. 조선 시대 집 동춘당이 있는 공원은 송촌동, 한남대학교는 오정동에서 찾아요.',
    ],
    en: [
      'Daedeok-gu runs long from north to south in the north of Daejeon and touches Cheongju. The largest neighborhood is Sintanjin-dong, which is also the northernmost, and the next is Hoedeok-dong. The smallest is Beop 1-dong, the southernmost is Ojeong-dong, and the westernmost is Moksang-dong.',
      'Sintanjin Station lies across Sintanjin-dong and Seokbong-dong. Daecheong Culture Exhibition Hall, next to Daecheong Dam on the Geumgang River, is in Sintanjin-dong, and Jangdong Forest Park, which leads to the trails of Gyejoksan Mountain, is in Hoedeok-dong. The park around Dongchundang, a Joseon house, is in Songchon-dong, and Hannam University is in Ojeong-dong.',
    ],
    facts: ['모양 세로', '이웃구 청주시', '넓은둘 신탄진동,회덕동', '끝 북 신탄진동', '좁은 법1동', '끝 남 오정동', '끝 서 목상동'],
    marks: [['신탄진역', '신탄진동,석봉동'], ['대청문화전시관', '신탄진동'], ['장동산림욕장', '회덕동'], ['동춘당공원', '송촌동'], ['한남대학교', '오정동']],
  },
];
