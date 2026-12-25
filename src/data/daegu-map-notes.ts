// 대구 9개 구·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시 '부산 대구 대전 울산 이어서'). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const DAEGU_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:27110',   // 대구 중구
    ko: [
      '중구는 대구 한가운데에 있는 작은 구예요. 가장 넓은 동은 맨 동쪽의 동인동이고, 가장 작은 동은 대봉2동이에요. 맨 북쪽은 성내3동, 맨 남쪽은 대봉1동, 맨 서쪽은 대신동이에요. 남산2동은 다른 구와 맞닿지 않은 하나뿐인 동이에요.',
      '서문시장은 대신동, 달성공원은 성내3동에 있어요. 성내2동에는 경상감영공원과 계산성당, 이상화고택이 모여 있어요. 국채보상운동기념공원은 동인동, 경북대학교병원은 삼덕동, 대구향교는 남산1동에서 찾아요.',
    ],
    en: [
      'Jung-gu is a small district right in the middle of Daegu. The largest neighborhood is Dongin-dong, which is also the easternmost, and the smallest is Daebong 2-dong. The northernmost is Seongnae 3-dong, the southernmost is Daebong 1-dong, and the westernmost is Daesin-dong. Namsan 2-dong is the only one that does not touch another district.',
      'Seomun Market is in Daesin-dong, and Dalseong Park is in Seongnae 3-dong. In Seongnae 2-dong you will find Gyeongsanggamyeong Park, Gyesan Cathedral and the house of the poet Yi Sang-hwa. Gukchaebosang Memorial Park is in Dongin-dong, Kyungpook National University Hospital is in Samdeok-dong, and Daegu Hyanggyo, an old school, is in Namsan 1-dong.',
    ],
    facts: ['넓은 동인동', '끝 동 동인동', '좁은 대봉2동', '끝 북 성내3동', '끝 남 대봉1동', '끝 서 대신동', '안쪽 남산2동', '안쪽수 1'],
    marks: [['서문시장', '대신동'], ['달성공원', '성내3동'], ['경상감영공원', '성내2동'], ['계산성당', '성내2동'], ['이상화고택', '성내2동'], ['국채보상운동기념공원', '동인동'], ['경북대학교병원', '삼덕동'], ['대구향교', '남산1동']],
  },
  {
    id: 'kr:sgg:27140',   // 대구 동구
    ko: [
      '동구에서 가장 넓은 동은 북쪽의 공산동이에요. 공산동 하나가 동구 땅의 거의 절반이고, 군위군과 맞닿은 동도 공산동뿐이에요. 가장 작은 동은 신암2동이에요. 해안동은 이름과 달리 바닷가가 아니에요. 대구에는 바다가 없어요.',
      '팔공산 자락의 동화사와 파계사, 방짜유기박물관은 모두 공산동에 있어요. 봉무공원은 불로·봉무동, 아양아트센터는 효목1동에서 찾아요. 불로·봉무동과 신천1·2동은 동 둘을 합쳐 부르는 이름이에요.',
    ],
    en: [
      'The largest neighborhood in Dong-gu is Gongsan-dong in the north. It makes up nearly half of Dong-gu, and it is the only one that touches Gunwi-gun. The smallest is Sinam 2-dong. The word haean can mean "seashore" in Korean, but Haean-dong is not by the sea. Daegu has no sea.',
      'Donghwasa Temple, Pagyesa Temple and the Bangjja Yugi Museum, which shows Korean brassware, are all in Gongsan-dong at the foot of Palgongsan Mountain. Bongmu Park is in Bullo·Bongmu-dong, and Ayang Art Center is in Hyomok 1-dong. Bullo·Bongmu-dong and Sincheon 1·2-dong are each two neighborhoods joined into one.',
    ],
    facts: ['넓은 공산동', '끝 북 공산동', '몫 0.42 공산동', '닿음 군위군 공산동', '좁은 신암2동', '이름 해안동,불로·봉무동,신천1·2동'],
    marks: [['동화사', '공산동'], ['파계사', '공산동'], ['방짜유기박물관', '공산동'], ['봉무공원', '불로·봉무동'], ['아양아트센터', '효목1동']],
    zooms: [{ ko: '남서쪽의 작은 동 열 곳', en: 'the ten small neighborhoods in the southwest', of: ['신암1동', '신암2동', '신암3동', '신암4동', '신암5동', '신천1·2동', '신천3동', '신천4동', '효목1동', '효목2동'] }],
  },
  {
    id: 'kr:sgg:27170',   // 대구 서구
    ko: [
      '서구에서 가장 넓은 동은 서쪽 끝의 상중이동이에요. 상리동, 중리동, 이현동에서 한 글자씩 따서 지은 이름이고, 서구 땅의 3분의 1이 넘어요. 가장 작은 동은 비산6동이에요. 평리동은 1동부터 6동까지 여섯 곳이 모두 있어요.',
      '기차가 서는 서대구역과 이현공원, 대구의료원은 모두 상중이동에 있어요. 신평리시장은 평리4동, 구평리시장은 평리1동에서 찾아요. 맨 북쪽은 비산7동, 맨 남쪽은 내당4동, 맨 동쪽은 원대동이에요.',
    ],
    en: [
      'The largest neighborhood in Seo-gu is Sangjungi-dong at the western end. Its name takes one part each from Sangni-dong, Jungni-dong and Ihyeon-dong, and it makes up more than a third of Seo-gu. The smallest is Bisan 6-dong. Pyeongni has all six numbers, from Pyeongni 1-dong to Pyeongni 6-dong.',
      'Seodaegu Station, where trains stop, Ihyeon Park and Daegu Medical Center are all in Sangjungi-dong. Sinpyeongni Market is in Pyeongni 4-dong, and Gupyeongni Market is in Pyeongni 1-dong. The northernmost is Bisan 7-dong, the southernmost is Naedang 4-dong, and the easternmost is Wondae-dong.',
    ],
    facts: ['넓은 상중이동', '끝 서 상중이동', '몫 0.334 상중이동', '좁은 비산6동', '이름 평리1동,평리2동,평리3동,평리4동,평리5동,평리6동', '없음 평리7동', '끝 북 비산7동', '끝 남 내당4동', '끝 동 원대동'],
    marks: [['서대구역', '상중이동'], ['이현공원', '상중이동'], ['대구의료원', '상중이동'], ['신평리시장', '평리4동'], ['구평리시장', '평리1동']],
  },
  {
    id: 'kr:sgg:27200',   // 대구 남구
    ko: [
      '남구의 동 열세 곳 가운데 아홉 곳은 이름이 대명동이에요. 1동부터 11동까지 있는데, 대명7동과 대명8동은 없어요. 가장 넓은 동은 대명9동이고, 가장 작은 동은 대명1동이에요. 맨 동쪽은 이천동, 맨 서쪽은 대명11동이에요.',
      '앞산케이블카는 대명9동에 있어요. 영남대학교병원은 대명5동, 대구교육대학교는 대명2동이에요. 앞산 자락의 절 은적사는 봉덕3동, 안일사는 대명6동에서 찾아요.',
    ],
    en: [
      'Nine of the thirteen neighborhoods in Nam-gu are called Daemyeong. The numbers go from 1 to 11, but there is no Daemyeong 7-dong or Daemyeong 8-dong. The largest is Daemyeong 9-dong, and the smallest is Daemyeong 1-dong. The easternmost is Icheon-dong, and the westernmost is Daemyeong 11-dong.',
      'The Apsan Cable Car is in Daemyeong 9-dong. Yeungnam University Hospital is in Daemyeong 5-dong, and Daegu National University of Education is in Daemyeong 2-dong. Of the temples at the foot of Apsan Mountain, Eunjeoksa is in Bongdeok 3-dong and Anilsa is in Daemyeong 6-dong.',
    ],
    facts: ['수 13', '번호 대명1동,대명2동,대명3동,대명4동,대명5동,대명6동,대명9동,대명10동,대명11동,봉덕1동,봉덕2동,봉덕3동', '없음 대명7동', '없음 대명8동', '넓은 대명9동', '좁은 대명1동', '끝 동 이천동', '끝 서 대명11동'],
    marks: [['앞산케이블카', '대명9동'], ['영남대학교병원', '대명5동'], ['대구교육대학교', '대명2동'], ['은적사', '봉덕3동'], ['안일사', '대명6동']],
  },
  {
    id: 'kr:sgg:27230',   // 대구 북구
    ko: [
      '북구는 대구의 북쪽에 있고, 경상북도 칠곡군과 길게 맞닿아 있어요. 가장 넓은 동은 맨 북쪽의 무태조야동이고, 가장 작은 동은 복현1동이에요. 맨 동쪽은 검단동, 맨 서쪽은 관문동, 맨 남쪽은 칠성동이에요.',
      '경북대학교는 산격3동, 전시장 엑스코는 산격2동에 있어요. 산격2동은 다른 동 일곱 곳과 맞닿아 있어요. 대구역은 칠성동이고, 함지산 꼭대기는 관문동과 무태조야동이 만나는 곳이에요. 칠곡향교는 칠곡군이 아니라 북구 읍내동에 있어요. 예전에 이 둘레가 칠곡군 땅이었거든요.',
    ],
    en: [
      'Buk-gu is in the north of Daegu and has a long border with Chilgok-gun in Gyeongsangbuk-do. The largest neighborhood is Mutaejoya-dong, which is also the northernmost, and the smallest is Bokhyeon 1-dong. The easternmost is Geomdan-dong, the westernmost is Gwanmun-dong, and the southernmost is Chilseong-dong.',
      'Kyungpook National University is in Sangyeok 3-dong, and the exhibition center EXCO is in Sangyeok 2-dong, which touches seven other neighborhoods. Daegu Station is in Chilseong-dong, and the top of Hamjisan Mountain is where Gwanmun-dong and Mutaejoya-dong meet. Chilgok Hyanggyo, an old school, is not in Chilgok-gun but in Eumnae-dong in Buk-gu, because this area used to be part of Chilgok-gun.',
    ],
    facts: ['이웃구 칠곡군', '넓은 무태조야동', '끝 북 무태조야동', '좁은 복현1동', '끝 동 검단동', '끝 서 관문동', '끝 남 칠성동', '이웃 산격2동 7'],
    marks: [['경북대학교', '산격3동'], ['엑스코', '산격2동'], ['대구역', '칠성동'], ['함지산', '관문동|무태조야동'], ['칠곡향교', '읍내동']],
    zooms: [{ ko: '남동쪽의 동 열두 곳', en: 'the twelve neighborhoods in the southeast', of: ['고성동', '대현동', '복현1동', '복현2동', '산격1동', '산격2동', '산격3동', '산격4동', '칠성동', '침산1동', '침산2동', '침산3동'] }],
  },
  {
    id: 'kr:sgg:27260',   // 대구 수성구
    ko: [
      '수성구는 대구의 남동쪽에 있고, 경상북도 경산시와 맞닿아 있어요. 가장 넓은 동은 고산2동으로, 수성구 땅의 3분의 1에 가까워요. 고산2동은 다른 동 여덟 곳과 맞닿아 있어요. 북서쪽에는 범어동과 수성동을 나눈 작은 동이 모여 있고, 가장 작은 동은 범어3동이에요.',
      '대구스타디움과 대구미술관, 대구간송미술관은 모두 고산2동에 있어요. 국립대구박물관은 황금1동, 대구지방법원은 범어2동이에요. 수성못은 거의가 두산동이고, 대구어린이세상은 황금2동에서 찾아요.',
    ],
    en: [
      'Suseong-gu is in the southeast of Daegu and touches Gyeongsan in Gyeongsangbuk-do. The largest neighborhood is Gosan 2-dong, which makes up nearly a third of Suseong-gu and touches eight other neighborhoods. In the northwest there are small neighborhoods split from Beomeo and Suseong, and the smallest is Beomeo 3-dong.',
      'Daegu Stadium, Daegu Art Museum and the Daegu Kansong Art Museum are all in Gosan 2-dong. Daegu National Museum is in Hwanggeum 1-dong, and Daegu District Court is in Beomeo 2-dong. Suseongmot, a lake park, is mostly in Dusan-dong, and Daegu Children\'s World is in Hwanggeum 2-dong.',
    ],
    facts: ['이웃구 경산시', '넓은 고산2동', '몫 0.28 고산2동', '이웃 고산2동 8', '좁은 범어3동', '이름 범어1동,범어2동,범어3동,범어4동,수성1가동,수성2·3가동,수성4가동'],
    marks: [['대구스타디움', '고산2동'], ['대구미술관', '고산2동'], ['대구간송미술관', '고산2동'], ['국립대구박물관', '황금1동'], ['대구지방법원', '범어2동'], ['수성못', '두산동'], ['대구어린이세상', '황금2동']],
    zooms: [{ ko: '북서쪽의 작은 동 여덟 곳', en: 'the eight small neighborhoods in the northwest', of: ['범어1동', '범어2동', '범어3동', '범어4동', '수성1가동', '수성2·3가동', '수성4가동', '중동'] }],
  },
  {
    id: 'kr:sgg:27290',   // 대구 달서구
    ko: [
      '달서구는 대구의 남서쪽에 있고, 달성군과 길게 맞닿아 있어요. 가장 넓은 동은 맨 남쪽의 도원동이고, 가장 작은 동은 죽전동이에요. 맨 북쪽은 용산2동, 맨 서쪽은 신당동이에요. 장기동은 다른 동 일곱 곳과 맞닿아 있어요.',
      '83타워가 있는 놀이공원 이월드는 거의가 두류1,2동이고, 두류공원은 성당동과 두류3동에 걸쳐 있어요. 계명대학교는 신당동이에요. 대구수목원과 돌을 세운 옛 자리인 선사유적공원은 진천동, 월광수변공원은 도원동에서 찾아요.',
    ],
    en: [
      'Dalseo-gu is in the southwest of Daegu and has a long border with Dalseong-gun. The largest neighborhood is Dowon-dong, which is also the southernmost, and the smallest is Jukjeon-dong. The northernmost is Yongsan 2-dong, and the westernmost is Sindang-dong. Janggi-dong touches seven other neighborhoods.',
      'E-World, the amusement park with 83 Tower, is mostly in Duryu 1·2-dong, and Duryu Park lies across Seongdang-dong and Duryu 3-dong. Keimyung University is in Sindang-dong. Daegu Arboretum and the Prehistoric Site Park, with its ancient standing stone, are in Jincheon-dong, and Wolgwang Waterside Park is in Dowon-dong.',
    ],
    facts: ['이웃구 달성군', '넓은 도원동', '끝 남 도원동', '좁은 죽전동', '끝 북 용산2동', '끝 서 신당동', '이웃 장기동 7'],
    marks: [['83타워', '두류1,2동'], ['두류공원', '성당동,두류3동'], ['계명대학교', '신당동'], ['대구수목원', '진천동'], ['선사유적공원', '진천동'], ['월광수변공원', '도원동']],
  },
  {
    id: 'kr:sgg:27710',   // 대구 달성군
    ko: [
      '달성군은 대구의 서쪽과 남쪽을 길게 감싸고 있고, 읍 일곱 곳과 면 두 곳으로 이루어져 있어요. 북쪽의 하빈면과 다사읍은 나머지 일곱 곳과 떨어져 있어요. 가장 넓은 곳은 맨 동쪽의 가창면, 가장 작은 곳은 현풍읍이고, 맨 남쪽은 구지읍이에요.',
      '비슬산 꼭대기와 국립대구과학관은 유가읍에 있어요. 도동서원은 구지읍, 대구경북과학기술원은 현풍읍, 용연사와 송해공원은 옥포읍이에요. 달성군청은 논공읍, 가창댐은 가창면에서 찾아요.',
    ],
    en: [
      'Dalseong-gun wraps around the west and south of Daegu. It is made up of seven eup (towns) and two myeon (townships). Habin-myeon and Dasa-eup in the north are cut off from the other seven. The largest is Gachang-myeon, which is also the easternmost, the smallest is Hyeonpung-eup, and the southernmost is Guji-eup.',
      'The top of Biseulsan Mountain and the Daegu National Science Museum are in Yuga-eup. Dodongseowon, an old Confucian academy, is in Guji-eup, the science university DGIST is in Hyeonpung-eup, and Yongyeonsa Temple and Songhae Park are in Okpo-eup. The Dalseong County Office is in Nongong-eup, and Gachang Dam is in Gachang-myeon.',
    ],
    facts: ['수 9', '이름 화원읍,논공읍,다사읍,유가읍,옥포읍,현풍읍,구지읍,가창면,하빈면', '넓은 가창면', '끝 동 가창면', '좁은 현풍읍', '끝 북 하빈면', '이웃 하빈면 1', '이웃 다사읍 1', '맞붙음 하빈면 다사읍', '끝 남 구지읍'],
    marks: [['비슬산', '유가읍'], ['국립대구과학관', '유가읍'], ['도동서원', '구지읍'], ['대구경북과학기술원', '현풍읍'], ['용연사', '옥포읍'], ['송해공원', '옥포읍'], ['달성군청', '논공읍'], ['가창댐', '가창면']],
  },
  {
    id: 'kr:sgg:27720',   // 대구 군위군
    ko: [
      '군위군은 대구의 북쪽 끝에 있고, 읍 한 곳과 면 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 동쪽의 삼국유사면이고, 가장 작은 곳은 산성면이에요. 맨 서쪽은 소보면이에요. 대구의 다른 구와 맞닿은 곳은 맨 남쪽의 부계면 하나뿐이에요.',
      '삼국유사를 쓴 일연 스님이 머물던 인각사와 군위댐은 삼국유사면에 있어요. 옛 화본역으로 이름난 화본마을은 산성면이에요. 군위군청과 군위향교는 군위읍이지만, 군위역은 군위읍이 아니라 의흥면에 있어요. 의흥향교도 의흥면에서 찾아요.',
    ],
    en: [
      'Gunwi-gun is at the northern end of Daegu. It is made up of one eup (town) and seven myeon (townships). The largest is Samgugyusa-myeon, which is also the easternmost, and the smallest is Sanseong-myeon. The westernmost is Sobo-myeon. Only Bugye-myeon, the southernmost, touches another district of Daegu.',
      'Ingaksa, the temple where the monk Iryeon lived when he worked on the history book Samgungnyusa, and Gunwi Dam are in Samgugyusa-myeon. Hwabon Village, known for the old Hwabon Station, is in Sanseong-myeon. The Gunwi County Office and Gunwi Hyanggyo, an old school, are in Gunwi-eup, but Gunwi Station is in Uiheung-myeon. Uiheung Hyanggyo is also in Uiheung-myeon.',
    ],
    facts: ['수 8', '이름 군위읍,부계면,산성면,삼국유사면,소보면,우보면,의흥면,효령면', '넓은 삼국유사면', '끝 동 삼국유사면', '좁은 산성면', '끝 서 소보면', '끝 남 부계면', '닿음 동구 부계면'],
    marks: [['인각사', '삼국유사면'], ['군위댐', '삼국유사면'], ['화본마을', '산성면'], ['군위군청', '군위읍'], ['군위향교', '군위읍'], ['군위역', '의흥면'], ['의흥향교', '의흥면']],
  },
];
