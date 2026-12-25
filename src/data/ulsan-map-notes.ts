// 울산 5개 구·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시 '부산 대구 대전 울산 이어서'). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const ULSAN_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:31110',   // 울산 중구
    ko: [
      '중구는 울산의 가운데쯤, 태화강 북쪽에 있어요. 가장 넓은 동은 북쪽의 성안동이고, 가장 작은 동은 반구2동이에요. 맨 북쪽은 병영2동, 맨 서쪽은 다운동, 맨 동쪽은 반구1동이에요. 성안동은 다른 동 여섯 곳과 맞닿아 있어요.',
      '태화강을 내려다보는 태화루는 태화동에 있어요. 울산시립미술관은 중앙동, 학성공원은 학성동이에요. 옛 군대가 머물던 울산병영성은 병영2동, 울산종합운동장은 병영1동이에요. 언덕 위의 함월루는 우정동에서 찾아요.',
    ],
    en: [
      'Jung-gu is near the middle of Ulsan, north of the Taehwagang River. The largest neighborhood is Seongan-dong in the north, and the smallest is Bangu 2-dong. The northernmost is Byeongyeong 2-dong, the westernmost is Daun-dong, and the easternmost is Bangu 1-dong. Seongan-dong touches six other neighborhoods.',
      'Taehwaru, a pavilion that looks down on the Taehwagang River, is in Taehwa-dong. Ulsan Art Museum is in Jungang-dong, and Hakseong Park is in Hakseong-dong. Byeongyeongseong Fortress, where soldiers once stayed, is in Byeongyeong 2-dong, and Ulsan Sports Complex is in Byeongyeong 1-dong. Hamwollu, a pavilion on a hill, is in Ujeong-dong.',
    ],
    facts: ['넓은 성안동', '좁은 반구2동', '끝 북 병영2동', '끝 서 다운동', '끝 동 반구1동', '이웃 성안동 6'],
    marks: [['태화루', '태화동'], ['울산시립미술관', '중앙동'], ['학성공원', '학성동'], ['울산병영성', '병영2동'], ['울산종합운동장', '병영1동'], ['함월루', '우정동']],
  },
  {
    id: 'kr:sgg:31140',   // 울산 남구
    ko: [
      '남구는 태화강 남쪽에 있는 구예요. 가장 넓은 동은 남쪽 바닷가의 선암동이고, 그다음은 야음장생포동이에요. 두 동을 더하면 남구 땅의 절반이 넘어요. 가장 작은 동은 수암동, 맨 북쪽은 삼호동, 맨 서쪽은 무거동이에요.',
      '장생포고래박물관은 야음장생포동에 있어요. 기차가 서는 태화강역과 울산고속버스터미널은 삼산동, 울산대학교는 무거동이에요. 울산대공원은 옥동과 신정2동에 걸쳐 있고, 그 옆의 울산박물관은 신정2동에서 찾아요.',
    ],
    en: [
      'Nam-gu is south of the Taehwagang River. The largest neighborhood is Seonam-dong on the southern coast, and the next is Yaeumjangsaengpo-dong. Together they make up more than half of Nam-gu. The smallest is Suam-dong, the northernmost is Samho-dong, and the westernmost is Mugeo-dong.',
      'Jangsaengpo Whale Museum is in Yaeumjangsaengpo-dong. Taehwagang Station, where trains stop, and Ulsan Express Bus Terminal are in Samsan-dong, and the University of Ulsan is in Mugeo-dong. Ulsan Grand Park lies across Ok-dong and Sinjeong 2-dong, and Ulsan Museum next to it is in Sinjeong 2-dong.',
    ],
    facts: ['넓은둘 선암동,야음장생포동', '끝 남 선암동', '몫 0.50 선암동,야음장생포동', '좁은 수암동', '끝 북 삼호동', '끝 서 무거동'],
    marks: [['장생포고래박물관', '야음장생포동'], ['태화강역', '삼산동'], ['울산고속버스터미널', '삼산동'], ['울산대학교', '무거동'], ['울산대공원', '옥동,신정2동'], ['울산박물관', '신정2동']],
  },
  {
    id: 'kr:sgg:31170',   // 울산 동구
    ko: [
      '동구는 삼면이 바다이고, 육지로 맞닿은 곳은 북구 하나뿐이에요. 가장 넓은 동은 맨 북쪽의 남목3동으로, 동구 땅의 3분의 1이 넘어요. 가장 작은 동은 전하2동이고, 맨 남쪽은 방어동이에요. 대송동은 다른 동 다섯 곳과 맞닿아 있어요.',
      '바닷가의 대왕암공원과 울기등대, 일산해수욕장은 모두 일산동에 있어요. 울산대교전망대는 방어동, 울산대학교병원은 전하1동, 월봉시장은 화정동에서 찾아요. 배를 만드는 큰 조선소는 동쪽 바닷가를 따라 여러 동에 걸쳐 있어요.',
    ],
    en: [
      'Dong-gu has the sea on three sides, and on land it touches only Buk-gu. The largest neighborhood is Nammok 3-dong, which is also the northernmost and makes up more than a third of Dong-gu. The smallest is Jeonha 2-dong, and the southernmost is Bangeo-dong. Daesong-dong touches five other neighborhoods.',
      'Daewangam Park, Ulgi Lighthouse and Ilsan Beach on the coast are all in Ilsan-dong. Ulsan Bridge Observatory is in Bangeo-dong, Ulsan University Hospital is in Jeonha 1-dong, and Wolbong Market is in Hwajeong-dong. A large shipyard stretches along the eastern shore across several neighborhoods.',
    ],
    facts: ['이웃구수 1', '이웃구 북구', '넓은 남목3동', '끝 북 남목3동', '몫 0.334 남목3동', '좁은 전하2동', '끝 남 방어동', '이웃 대송동 5'],
    marks: [['대왕암공원', '일산동'], ['울기등대', '일산동'], ['일산해수욕장', '일산동'], ['울산대교전망대', '방어동'], ['울산대학교병원', '전하1동'], ['월봉시장', '화정동']],
  },
  {
    id: 'kr:sgg:31200',   // 울산 북구
    ko: [
      '북구는 울산의 북동쪽에 있고, 경상북도 경주시와 맞닿아 있어요. 가장 넓은 동은 동쪽 바닷가의 강동동으로, 북구 땅의 3분의 1이 넘어요. 가장 작은 동은 맨 남쪽의 염포동이에요. 맨 북쪽은 농소2동, 맨 서쪽은 농소3동이에요.',
      '바닷가의 강동몽돌해변과 울산안전체험관은 강동동에 있어요. 비행기가 뜨는 울산공항은 송정동, 기차가 서는 북울산역은 농소1동이에요. 옛날에 쇠를 캐던 달천철장은 농소3동에서 찾아요. 번호가 붙은 동은 농소동 세 곳뿐이에요.',
    ],
    en: [
      'Buk-gu is in the northeast of Ulsan and touches Gyeongju in Gyeongsangbuk-do. The largest neighborhood is Gangdong-dong on the eastern coast, which makes up more than a third of Buk-gu. The smallest is Yeompo-dong, which is also the southernmost. The northernmost is Nongso 2-dong, and the westernmost is Nongso 3-dong.',
      'Gangdong Mongdol Beach, a pebble beach, and the Ulsan Safety Experience Center are in Gangdong-dong. Ulsan Airport is in Songjeong-dong, and Bugulsan Station, where trains stop, is in Nongso 1-dong. Dalcheon Iron Mine, where iron was dug long ago, is in Nongso 3-dong. Only the three Nongso neighborhoods have numbers.',
    ],
    facts: ['이웃구 경주시', '넓은 강동동', '끝 동 강동동', '몫 0.334 강동동', '좁은 염포동', '끝 남 염포동', '끝 북 농소2동', '끝 서 농소3동', '번호 농소1동,농소2동,농소3동'],
    marks: [['강동몽돌해변', '강동동'], ['울산안전체험관', '강동동'], ['울산공항', '송정동'], ['북울산역', '농소1동'], ['달천철장', '농소3동']],
  },
  {
    id: 'kr:sgg:31710',   // 울산 울주군
    ko: [
      '울주군은 울산의 서쪽과 남쪽을 넓게 감싸고 있고, 읍 여섯 곳과 면 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 상북면이고, 가장 작은 곳은 삼남읍이에요. 맨 북쪽은 두서면, 맨 남쪽은 서생면이에요. 언양읍은 다른 읍·면 여섯 곳과 맞닿아 있어요.',
      '바위에 고래를 새긴 반구대암각화는 언양읍, 천전리 명문과 암각화는 두동면에 있어요. 고속열차가 서는 울산역은 울산 시내가 아니라 울주군 삼남읍이에요. 해돋이로 이름난 간절곶과 진하해수욕장은 서생면, 석남사는 상북면에서 찾아요.',
    ],
    en: [
      'Ulju-gun wraps around the west and south of Ulsan. It is made up of six eup (towns) and six myeon (townships). The largest is Sangbuk-myeon, which is also the westernmost, and the smallest is Samnam-eup. The northernmost is Duseo-myeon, and the southernmost is Seosaeng-myeon. Eonyang-eup touches six others.',
      'The Bangudae Petroglyphs, with whales carved in the rock, are in Eonyang-eup, and the Cheonjeon-ri Petroglyphs are in Dudong-myeon. Ulsan Station, where high-speed trains stop, is not in the city center but in Samnam-eup in Ulju-gun. Ganjeolgot, famous for its sunrise, and Jinha Beach are in Seosaeng-myeon, and Seongnamsa Temple is in Sangbuk-myeon.',
    ],
    facts: ['수 12', '이름 범서읍,삼남읍,언양읍,온산읍,온양읍,청량읍,두동면,두서면,삼동면,상북면,서생면,웅촌면', '넓은 상북면', '끝 서 상북면', '좁은 삼남읍', '끝 북 두서면', '끝 남 서생면', '이웃 언양읍 6'],
    marks: [['반구대암각화', '언양읍'], ['천전리각석', '두동면'], ['울산역', '삼남읍'], ['간절곶', '서생면'], ['진하해수욕장', '서생면'], ['석남사', '상북면']],
  },
];
