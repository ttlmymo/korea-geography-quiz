// 충남 15개 시·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const CHUNGNAM_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:44131',   // 천안시 동남구
    ko: [
      '동남구에서 가장 넓은 곳은 맨 남쪽의 광덕면이고, 가장 작은 곳은 문성동이에요. 맨 북쪽은 북면, 맨 동쪽은 동면이에요. 광덕면은 맨 서쪽이기도 해요. 독립기념관은 목천읍에 있어요. 유관순이 만세를 외친 아우내장터는 병천면, 오래된 절 광덕사는 광덕면이에요. 천안삼거리공원과 천안박물관은 청룡동, 각원사와 단국대학교 천안캠퍼스는 신안동에서 찾아요.',
    ],
    en: [
      'The largest area in Dongnam-gu is Gwangdeok-myeon at the southern end, and the smallest is Munseong-dong. The northernmost is Buk-myeon, and the easternmost is Dong-myeon. Gwangdeok-myeon is also the westernmost. The Independence Hall of Korea is in Mokcheon-eup. Aunae Market, where Yu Gwansun shouted for independence, is in Byeongcheon-myeon, and the old temple Gwangdeoksa is in Gwangdeok-myeon. Cheonan Samgeori Park and Cheonan Museum are in Cheongnyong-dong, and Gagwonsa Temple and the Cheonan campus of Dankook University are in Sinan-dong.',
    ],
    facts: ['넓은 광덕면', '끝 남 광덕면', '끝 서 광덕면', '좁은 문성동', '끝 북 북면', '끝 동 동면'],
    marks: [['독립기념관', '목천읍'], ['아우내장터', '병천면'], ['광덕사', '광덕면'], ['천안삼거리공원', '청룡동'], ['천안박물관', '청룡동'], ['각원사', '신안동'], ['단국대학교 천안캠퍼스', '신안동']],
    zooms: [{ ko: '시내의 동 여덟 곳', en: 'the eight neighborhoods in the city center', of: ['문성동', '봉명동', '신방동', '신안동', '원성1동', '원성2동', '일봉동', '중앙동'] }],
  },
  {
    id: 'kr:sgg:44133',   // 천안시 서북구
    ko: [
      '서북구에서 가장 넓은 곳은 성환읍으로, 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 쌍용1동이에요. 맨 동쪽은 입장면, 맨 남쪽은 쌍용2동이에요. 천안시청과 천안종합운동장은 불당1동에 있어요. 두정역은 부성1동, 성환역과 남서울대학교는 성환읍, 나사렛대학교는 쌍용2동이에요. 옛 학교인 직산향교는 직산읍, 천흥저수지는 성거읍에서 찾아요.',
    ],
    en: [
      'The largest area in Seobuk-gu is Seonghwan-eup, which is both the northernmost and the westernmost. The smallest is Ssangyong 1-dong. The easternmost is Ipjang-myeon, and the southernmost is Ssangyong 2-dong. Cheonan City Hall and Cheonan Sports Complex are in Buldang 1-dong. Dujeong Station is in Buseong 1-dong, Seonghwan Station and Namseoul University are in Seonghwan-eup, and Korea Nazarene University is in Ssangyong 2-dong. Jiksan Hyanggyo, an old Confucian school, is in Jiksan-eup, and Cheonheung Reservoir is in Seonggeo-eup.',
    ],
    facts: ['넓은 성환읍', '끝 북 성환읍', '끝 서 성환읍', '좁은 쌍용1동', '끝 동 입장면', '끝 남 쌍용2동'],
    marks: [['천안시청', '불당1동'], ['천안종합운동장', '불당1동'], ['두정역', '부성1동'], ['성환역', '성환읍'], ['남서울대학교', '성환읍'], ['나사렛대학교', '쌍용2동'], ['직산향교', '직산읍'], ['천흥저수지', '성거읍']],
    zooms: [{ ko: '시내의 동 여덟 곳', en: 'the eight neighborhoods in the city center', of: ['백석동', '불당1동', '불당2동', '성정1동', '성정2동', '쌍용1동', '쌍용2동', '쌍용3동'] }],
  },
  {
    id: 'kr:sgg:44150',   // 공주시
    ko: [
      '공주시는 읍 한 곳과 면 아홉 곳, 동 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 정안면이고, 가장 작은 곳은 중학동이에요. 맨 북쪽은 유구읍, 맨 남쪽은 탄천면, 맨 동쪽은 반포면, 맨 서쪽은 신풍면이에요. 우성면은 둘레의 읍·면·동 여덟 곳과 맞닿아 있어요.',
      '백제의 왕이 살던 성인 공산성과 무령왕릉, 국립공주박물관이 웅진동에 모여 있어요. 구석기 시대 유적을 보여 주는 석장리박물관은 월송동이에요. 계룡산에 있는 갑사와 신원사는 계룡면, 동학사는 반포면이고, 마곡사는 사곡면에서 찾아요.',
    ],
    en: [
      'Gongju is made up of one town, nine townships and six neighborhoods. The largest area is Jeongan-myeon, and the smallest is Junghak-dong. The northernmost is Yugu-eup, the southernmost is Tancheon-myeon, the easternmost is Banpo-myeon, and the westernmost is Sinpung-myeon. Useong-myeon touches eight areas around it.',
      'Gongsanseong, a fortress where the kings of Baekje lived, the Tomb of King Muryeong and Gongju National Museum are all in Ungjin-dong. Seokjang-ri Museum, which shows Paleolithic remains, is in Wolsong-dong. On Gyeryongsan Mountain, Gapsa Temple and Sinwonsa Temple are in Gyeryong-myeon, and Donghaksa Temple is in Banpo-myeon. Magoksa Temple is in Sagok-myeon.',
    ],
    facts: ['수 16', '넓은 정안면', '좁은 중학동', '끝 북 유구읍', '끝 남 탄천면', '끝 동 반포면', '끝 서 신풍면', '이웃 우성면 8'],
    marks: [['공산성', '웅진동'], ['무령왕릉', '웅진동'], ['국립공주박물관', '웅진동'], ['석장리박물관', '월송동'], ['갑사', '계룡면'], ['신원사', '계룡면'], ['동학사', '반포면'], ['마곡사', '사곡면']],
    zooms: [{ ko: '시내의 동 네 곳', en: 'the four neighborhoods in the city center', of: ['신관동', '옥룡동', '웅진동', '중학동'] }],
  },
  {
    id: 'kr:sgg:44180',   // 보령시
    ko: [
      '보령시는 읍 한 곳과 면 열 곳, 동 다섯 곳으로 이루어져 있고, 서쪽이 바다예요. 가장 넓은 곳은 맨 북쪽의 천북면이고, 가장 작은 곳은 대천2동이에요. 맨 남쪽은 주산면, 맨 동쪽은 미산면이고, 섬이 많은 오천면이 맨 서쪽이에요.',
      '원산도와 삽시도, 멀리 떨어진 외연도가 모두 오천면에 딸린 섬이에요. 머드 축제로 이름난 대천해수욕장은 대천5동, 무창포해수욕장은 웅천읍이에요. 보령석탄박물관과 개화예술공원은 성주면, 보령시청은 대천4동에서 찾아요.',
    ],
    en: [
      'Boryeong is made up of one town, ten townships and five neighborhoods, with the sea to the west. The largest area is Cheonbuk-myeon at the northern end, and the smallest is Daecheon 2-dong. The southernmost is Jusan-myeon, the easternmost is Misan-myeon, and Ocheon-myeon, which has many islands, is the westernmost.',
      'Wonsando, Sapsido and faraway Oeyeondo are all islands that belong to Ocheon-myeon. Daecheon Beach, known for its mud festival, is in Daecheon 5-dong, and Muchangpo Beach is in Ungcheon-eup. The Boryeong Coal Museum and Gaehwa Art Park are in Seongju-myeon, and Boryeong City Hall is in Daecheon 4-dong.',
    ],
    facts: ['수 16', '넓은 천북면', '끝 북 천북면', '좁은 대천2동', '끝 남 주산면', '끝 동 미산면', '끝 서 오천면'],
    marks: [['원산도', '오천면'], ['삽시도', '오천면'], ['외연도', '오천면'], ['대천해수욕장', '대천5동'], ['무창포해수욕장', '웅천읍'], ['보령석탄박물관', '성주면'], ['개화예술공원', '성주면'], ['보령시청', '대천4동']],
    zooms: [{ ko: '시내의 동 네 곳', en: 'the four neighborhoods in the city center', of: ['대천1동', '대천2동', '대천3동', '대천4동'] }],
  },
  {
    id: 'kr:sgg:44200',   // 아산시
    ko: [
      '아산시는 읍 두 곳과 면 아홉 곳, 동 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 송악면이고, 가장 작은 곳은 온양2동이에요. 맨 북쪽은 둔포면, 맨 동쪽은 배방읍, 맨 서쪽은 선장면이에요. 염치읍은 둘레의 읍·면·동 아홉 곳과 맞닿아 있어요.',
      '이순신 장군을 모신 현충사는 염치읍에 있어요. 고속 열차가 서는 천안아산역은 이름과 달리 천안시가 아니라 아산시 배방읍이에요. 온양민속박물관은 온양3동, 신정호는 온양4동, 순천향대학교는 신창면, 공세리성당은 인주면에서 찾아요.',
    ],
    en: [
      'Asan is made up of two towns, nine townships and six neighborhoods. The largest area is Songak-myeon at the southern end, and the smallest is Onyang 2-dong. The northernmost is Dunpo-myeon, the easternmost is Baebang-eup, and the westernmost is Seonjang-myeon. Yeomchi-eup touches nine areas around it.',
      'Hyeonchungsa, a shrine that honors Admiral Yi Sun-sin, is in Yeomchi-eup. Despite its name, Cheonan-Asan Station, where high-speed trains stop, is not in Cheonan but in Baebang-eup, Asan. Onyang Folk Museum is in Onyang 3-dong, Sinjeongho Lake is in Onyang 4-dong, Soonchunhyang University is in Sinchang-myeon, and Gongseri Catholic Church is in Inju-myeon.',
    ],
    facts: ['수 17', '넓은 송악면', '끝 남 송악면', '좁은 온양2동', '끝 북 둔포면', '끝 동 배방읍', '끝 서 선장면', '이웃 염치읍 9'],
    marks: [['현충사', '염치읍'], ['천안아산역', '배방읍'], ['온양민속박물관', '온양3동'], ['신정호', '온양4동'], ['순천향대학교', '신창면'], ['공세리성당', '인주면']],
    zooms: [{ ko: '온양의 동 여섯 곳', en: 'the six neighborhoods of Onyang', of: ['온양1동', '온양2동', '온양3동', '온양4동', '온양5동', '온양6동'] }],
  },
  {
    id: 'kr:sgg:44210',   // 서산시
    ko: [
      '서산시는 읍 한 곳과 면 아홉 곳, 동 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 대산읍이고, 가장 작은 곳은 동문2동이에요. 맨 남쪽은 부석면, 맨 동쪽은 운산면, 맨 서쪽은 팔봉면이에요. 인지면은 둘레의 면과 동 여섯 곳과 맞닿아 있어요.',
      '돌로 쌓은 옛 성 해미읍성과 한서대학교는 해미면에 있어요. 밀물 때 섬이 되는 절 간월암과 부석사, 새를 보는 서산버드랜드는 부석면이에요. 오래된 절 개심사는 운산면, 서산시청은 부춘동, 서산향교는 동문1동에서 찾아요.',
    ],
    en: [
      'Seosan is made up of one town, nine townships and five neighborhoods. The largest area is Daesan-eup at the northern end, and the smallest is Dongmun 2-dong. The southernmost is Buseok-myeon, the easternmost is Unsan-myeon, and the westernmost is Palbong-myeon. Inji-myeon touches six areas around it.',
      'Haemieupseong, an old stone fortress, and Hanseo University are in Haemi-myeon. Ganworam, a hermitage that becomes an island at high tide, Buseoksa Temple and Seosan Birdland are in Buseok-myeon. The old temple Gaesimsa is in Unsan-myeon, Seosan City Hall is in Buchun-dong, and Seosan Hyanggyo, an old Confucian school, is in Dongmun 1-dong.',
    ],
    facts: ['수 15', '넓은 대산읍', '끝 북 대산읍', '좁은 동문2동', '끝 남 부석면', '끝 동 운산면', '끝 서 팔봉면', '이웃 인지면 6'],
    marks: [['해미읍성', '해미면'], ['한서대학교', '해미면'], ['간월암', '부석면'], ['부석사', '부석면'], ['서산버드랜드', '부석면'], ['개심사', '운산면'], ['서산시청', '부춘동'], ['서산향교', '동문1동']],
  },
  {
    id: 'kr:sgg:44230',   // 논산시
    ko: [
      '논산시는 읍 두 곳과 면 열한 곳, 동 두 곳으로 이루어져 있어요. 가장 넓은 곳은 양촌면이고, 가장 작은 곳은 강경읍이에요. 맨 북쪽은 노성면, 맨 남쪽은 연무읍, 맨 동쪽은 벌곡면, 맨 서쪽은 성동면이에요. 부적면은 둘레의 면과 동 일곱 곳과 맞닿아 있어요.',
      '군인들이 훈련을 받는 육군훈련소는 연무읍에 있어요. 큰 돌부처로 이름난 관촉사와 논산역은 취암동, 돈암서원과 개태사는 연산면이에요. 탑정호는 가야곡면과 부적면에 걸쳐 있고, 백제군사박물관은 부적면, 종학당은 노성면에서 찾아요.',
    ],
    en: [
      'Nonsan is made up of two towns, eleven townships and two neighborhoods. The largest area is Yangchon-myeon, and the smallest is Ganggyeong-eup. The northernmost is Noseong-myeon, the southernmost is Yeonmu-eup, the easternmost is Beolgok-myeon, and the westernmost is Seongdong-myeon. Bujeok-myeon touches seven areas around it.',
      'The Korea Army Training Center, where new soldiers train, is in Yeonmu-eup. Gwanchoksa Temple, known for its huge stone Buddha, and Nonsan Station are in Chwiam-dong. Donam Seowon, an old Confucian academy, and Gaetaesa Temple are in Yeonsan-myeon. Tapjeongho Lake lies across Gayagok-myeon and Bujeok-myeon, the Baekje Military Museum is in Bujeok-myeon, and Jonghakdang, an old village school, is in Noseong-myeon.',
    ],
    facts: ['수 15', '넓은 양촌면', '좁은 강경읍', '끝 북 노성면', '끝 남 연무읍', '끝 동 벌곡면', '끝 서 성동면', '이웃 부적면 7'],
    marks: [['육군훈련소', '연무읍'], ['관촉사', '취암동'], ['논산역', '취암동'], ['돈암서원', '연산면'], ['개태사', '연산면'], ['탑정호', '가야곡면,부적면'], ['백제군사박물관', '부적면'], ['종학당', '노성면']],
  },
  {
    id: 'kr:sgg:44250',   // 계룡시
    ko: [
      '계룡시는 면 세 곳과 동 한 곳, 모두 네 곳뿐인 작은 시예요. 가장 넓은 곳은 맨 북쪽의 신도안면이고, 가장 작은 곳은 금암동이에요. 두마면은 맨 남쪽이면서 맨 동쪽이고, 맨 서쪽은 엄사면이에요. 엄사면은 나머지 세 곳과 모두 맞닿아 있어요.',
      '육군·해군·공군의 본부가 모인 계룡대는 신도안면에 있어요. 오래된 느티나무가 있는 괴목정도 신도안면이에요. 계룡시청은 금암동이고, 조선 시대 학자 김장생이 살던 사계고택은 두마면에서 찾아요. 동쪽은 대전 유성구와 맞닿아 있어요.',
    ],
    en: [
      'Gyeryong is a small city with just four areas, three townships and one neighborhood. The largest is Sindoan-myeon at the northern end, and the smallest is Geumam-dong. Duma-myeon is both the southernmost and the easternmost, and the westernmost is Eomsa-myeon. Eomsa-myeon touches all three of the others.',
      'Gyeryongdae, where the headquarters of the army, navy and air force are, is in Sindoan-myeon. Goemokjeong, a park with old zelkova trees, is in Sindoan-myeon too. Gyeryong City Hall is in Geumam-dong, and Sagye Gotaek, the house where the Joseon scholar Kim Jangsaeng lived, is in Duma-myeon. To the east, Gyeryong touches Yuseong-gu in Daejeon.',
    ],
    facts: ['수 4', '이름 두마면,엄사면,신도안면,금암동', '넓은 신도안면', '끝 북 신도안면', '좁은 금암동', '끝 남 두마면', '끝 동 두마면', '끝 서 엄사면', '이웃 엄사면 3', '이웃구 유성구'],
    marks: [['계룡대', '신도안면'], ['괴목정', '신도안면'], ['계룡시청', '금암동'], ['사계고택', '두마면']],
  },
  {
    id: 'kr:sgg:44270',   // 당진시
    ko: [
      '당진시는 읍 두 곳과 면 아홉 곳, 동 세 곳으로 이루어져 있어요. 가장 넓은 곳은 석문면으로, 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 당진1동이고, 합덕읍은 맨 남쪽이면서 맨 동쪽이에요. 순성면은 둘레의 읍·면·동 여덟 곳과 맞닿아 있어요.',
      '우리나라 첫 신부 김대건이 태어난 솔뫼성지는 우강면에 있어요. 합덕성당과 합덕역은 합덕읍, 당진시청과 당진향교는 당진1동이에요. 큰 제철소인 현대제철은 거의가 송산면, 당진화력발전소는 석문면, 삼선산수목원은 고대면에서 찾아요.',
    ],
    en: [
      'Dangjin is made up of two towns, nine townships and three neighborhoods. The largest area is Seongmun-myeon, which is both the northernmost and the westernmost. The smallest is Dangjin 1-dong, and Hapdeok-eup is both the southernmost and the easternmost. Sunseong-myeon touches eight areas around it.',
      'The Solmoe Holy Site, where Kim Daegeon, the first Korean priest, was born, is in Ugang-myeon. Hapdeok Catholic Church and Hapdeok Station are in Hapdeok-eup, and Dangjin City Hall and Dangjin Hyanggyo, an old Confucian school, are in Dangjin 1-dong. The large Hyundai Steel works are almost all in Songsan-myeon, Dangjin Power Station is in Seongmun-myeon, and Samseonsan Arboretum is in Godae-myeon.',
    ],
    facts: ['수 14', '넓은 석문면', '끝 북 석문면', '끝 서 석문면', '좁은 당진1동', '끝 남 합덕읍', '끝 동 합덕읍', '이웃 순성면 8'],
    marks: [['솔뫼성지', '우강면'], ['합덕성당', '합덕읍'], ['합덕역', '합덕읍'], ['당진시청', '당진1동'], ['당진향교', '당진1동'], ['현대제철', '송산면'], ['당진화력발전소', '석문면'], ['삼선산수목원', '고대면']],
  },
  {
    id: 'kr:sgg:44710',   // 금산군
    ko: [
      '금산군은 읍 한 곳과 면 아홉 곳으로 이루어져 있어요. 가장 넓은 곳은 남이면이고, 가장 작은 곳은 군청이 있는 금산읍이에요. 맨 북쪽은 복수면, 맨 남쪽은 남일면, 맨 동쪽은 부리면, 맨 서쪽은 진산면이에요. 금산읍은 둘레의 면 일곱 곳과 맞닿아 있어요.',
      '임진왜란 때 싸우다 목숨을 바친 의병들의 무덤인 칠백의총은 금성면에 있어요. 오래된 절 보석사와 남이자연휴양림은 남이면, 태고사는 진산면, 하늘물빛정원은 추부면이에요. 금산향교는 금산읍에서 찾아요.',
    ],
    en: [
      'Geumsan is made up of one town and nine townships. The largest area is Nami-myeon, and the smallest is Geumsan-eup, where the county office is. The northernmost is Boksu-myeon, the southernmost is Namil-myeon, the easternmost is Buri-myeon, and the westernmost is Jinsan-myeon. Geumsan-eup touches seven townships around it.',
      'Chilbaeguichong, the grave of volunteer soldiers who gave their lives in the Imjin War, is in Geumseong-myeon. The old temple Boseoksa and Nami Recreational Forest are in Nami-myeon, Taegosa Temple is in Jinsan-myeon, and Haneul Mulbit Garden is in Chubu-myeon. Geumsan Hyanggyo, an old Confucian school, is in Geumsan-eup.',
    ],
    facts: ['수 10', '넓은 남이면', '좁은 금산읍', '끝 북 복수면', '끝 남 남일면', '끝 동 부리면', '끝 서 진산면', '이웃 금산읍 7'],
    marks: [['금산군청', '금산읍'], ['칠백의총', '금성면'], ['보석사', '남이면'], ['남이자연휴양림', '남이면'], ['태고사', '진산면'], ['하늘물빛정원', '추부면'], ['금산향교', '금산읍']],
  },
  {
    id: 'kr:sgg:44760',   // 부여군
    ko: [
      '부여군은 읍 한 곳과 면 열다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 은산면이고, 가장 작은 곳은 남면이에요. 맨 남쪽은 양화면, 맨 동쪽은 초촌면, 맨 서쪽은 외산면이에요. 장암면은 둘레의 읍·면 일곱 곳과 맞닿아 있어요.',
      '백제의 마지막 수도였던 곳이라 부여읍에 옛 유적이 모여 있어요. 부소산성과 낙화암, 정림사지, 궁남지, 국립부여박물관이 모두 부여읍이에요. 백제의 궁궐을 되살려 지은 백제문화단지와 한국전통문화대학교는 규암면, 무량사는 외산면에서 찾아요.',
    ],
    en: [
      'Buyeo is made up of one town and fifteen townships. The largest area is Eunsan-myeon at the northern end, and the smallest is Nam-myeon. The southernmost is Yanghwa-myeon, the easternmost is Chochon-myeon, and the westernmost is Oesan-myeon. Jangam-myeon touches seven areas around it.',
      'This was the last capital of Baekje, so many old sites are gathered in Buyeo-eup. Busosanseong Fortress, Nakhwaam Rock, the Jeongnimsa Temple Site, Gungnamji Pond and Buyeo National Museum are all there. The Baekje Cultural Land, where a Baekje palace has been rebuilt, and the Korea National University of Heritage are in Gyuam-myeon, and Muryangsa Temple is in Oesan-myeon.',
    ],
    facts: ['수 16', '넓은 은산면', '끝 북 은산면', '좁은 남면', '끝 남 양화면', '끝 동 초촌면', '끝 서 외산면', '이웃 장암면 7'],
    marks: [['부소산성', '부여읍'], ['낙화암', '부여읍'], ['정림사지', '부여읍'], ['궁남지', '부여읍'], ['국립부여박물관', '부여읍'], ['백제문화단지', '규암면'], ['한국전통문화대학교', '규암면'], ['무량사', '외산면']],
  },
  {
    id: 'kr:sgg:44770',   // 서천군
    ko: [
      '서천군은 읍 두 곳과 면 열한 곳으로 이루어져 있어요. 가장 넓은 곳은 판교면이고, 가장 작은 곳은 시초면이에요. 서면은 맨 서쪽이면서 맨 북쪽이고, 맨 남쪽은 장항읍, 맨 동쪽은 한산면이에요. 기산면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '국립생태원은 마서면, 국립해양생물자원관은 장항읍에 있어요. 장항역은 이름과 달리 장항읍이 아니라 마서면이에요. 한산모시관과 신성리갈대밭은 한산면, 춘장대해수욕장은 서면, 문헌서원은 기산면에서 찾아요.',
    ],
    en: [
      'Seocheon is made up of two towns and eleven townships. The largest area is Pangyo-myeon, and the smallest is Sicho-myeon. Seo-myeon is both the westernmost and the northernmost, the southernmost is Janghang-eup, and the easternmost is Hansan-myeon. Gisan-myeon touches six areas around it.',
      'The National Institute of Ecology is in Maseo-myeon, and the National Marine Biodiversity Institute is in Janghang-eup. Despite its name, Janghang Station is not in Janghang-eup but in Maseo-myeon. The Hansan Mosi Museum, about a fine cloth called mosi, and the Sinseong-ri Reed Field are in Hansan-myeon, Chunjangdae Beach is in Seo-myeon, and Munheon Seowon, an old Confucian academy, is in Gisan-myeon.',
    ],
    facts: ['수 13', '넓은 판교면', '좁은 시초면', '끝 서 서면', '끝 북 서면', '끝 남 장항읍', '끝 동 한산면', '이웃 기산면 6'],
    marks: [['국립생태원', '마서면'], ['국립해양생물자원관', '장항읍'], ['장항역', '마서면'], ['한산모시관', '한산면'], ['신성리갈대밭', '한산면'], ['춘장대해수욕장', '서면'], ['문헌서원', '기산면']],
  },
  {
    id: 'kr:sgg:44790',   // 청양군
    ko: [
      '청양군은 읍 한 곳과 면 아홉 곳으로 이루어져 있어요. 가장 넓은 곳은 대치면이고, 가장 작은 곳은 맨 동쪽의 목면이에요. 맨 북쪽은 운곡면, 맨 남쪽은 청남면, 맨 서쪽은 화성면이에요. 가운데의 청양읍은 둘레의 면 다섯 곳과 맞닿아 있어요.',
      '칠갑산 자락의 오래된 절 장곡사와 장승공원은 대치면에 있어요. 출렁다리가 놓인 천장호와 정산향교는 정산면, 모덕사는 목면이에요. 청양군청과 고운식물원, 충남도립대학교는 청양읍에서 찾아요.',
    ],
    en: [
      'Cheongyang is made up of one town and nine townships. The largest area is Daechi-myeon, and the smallest is Mok-myeon at the eastern end. The northernmost is Ungok-myeon, the southernmost is Cheongnam-myeon, and the westernmost is Hwaseong-myeon. Cheongyang-eup in the middle touches five townships around it.',
      'Janggoksa, an old temple at the foot of Chilgapsan Mountain, and Jangseung Park are in Daechi-myeon. Cheonjangho Lake with its suspension bridge and Jeongsan Hyanggyo, an old Confucian school, are in Jeongsan-myeon, and Modeoksa Shrine is in Mok-myeon. The Cheongyang county office, Goun Botanical Garden and Chungnam State University are in Cheongyang-eup.',
    ],
    facts: ['수 10', '넓은 대치면', '좁은 목면', '끝 동 목면', '끝 북 운곡면', '끝 남 청남면', '끝 서 화성면', '안쪽 청양읍', '이웃 청양읍 5'],
    marks: [['장곡사', '대치면'], ['장승공원', '대치면'], ['천장호', '정산면'], ['정산향교', '정산면'], ['모덕사', '목면'], ['청양군청', '청양읍'], ['고운식물원', '청양읍'], ['충남도립대학교', '청양읍']],
  },
  {
    id: 'kr:sgg:44800',   // 홍성군
    ko: [
      '홍성군은 읍 세 곳과 면 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 서부면이고, 가장 작은 곳은 결성면이에요. 맨 북쪽은 홍북읍이고, 장곡면은 맨 남쪽이면서 맨 동쪽이에요. 구항면은 둘레의 읍·면 일곱 곳과 맞닿아 있어요.',
      '옛 성인 홍주읍성과 홍성군청, 청운대학교는 홍성읍에 있어요. 충청남도의 큰 도서관인 충남도서관과 오래된 절 용봉사는 홍북읍이에요. 바닷가의 남당항과 속동전망대는 서부면, 결성향교는 결성면에서 찾아요.',
    ],
    en: [
      'Hongseong is made up of three towns and eight townships. The largest area is Seobu-myeon at the western end, and the smallest is Gyeolseong-myeon. The northernmost is Hongbuk-eup, and Janggok-myeon is both the southernmost and the easternmost. Guhang-myeon touches seven areas around it.',
      'Hongjueupseong, an old fortress, the Hongseong county office and Chungwoon University are in Hongseong-eup. Chungnam Library, the province\'s large library, and the old temple Yongbongsa are in Hongbuk-eup. Namdang Port and Sokdong Observatory by the sea are in Seobu-myeon, and Gyeolseong Hyanggyo, an old Confucian school, is in Gyeolseong-myeon.',
    ],
    facts: ['수 11', '넓은 서부면', '끝 서 서부면', '좁은 결성면', '끝 북 홍북읍', '끝 남 장곡면', '끝 동 장곡면', '이웃 구항면 7'],
    marks: [['홍주읍성', '홍성읍'], ['홍성군청', '홍성읍'], ['청운대학교', '홍성읍'], ['충남도서관', '홍북읍'], ['용봉사', '홍북읍'], ['남당항', '서부면'], ['속동전망대', '서부면'], ['결성향교', '결성면']],
  },
  {
    id: 'kr:sgg:44810',   // 예산군
    ko: [
      '예산군은 읍 두 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 신양면이고, 가장 작은 곳은 응봉면이에요. 맨 북쪽은 고덕면, 맨 남쪽은 광시면, 맨 동쪽은 대술면, 맨 서쪽은 덕산면이에요. 삽교읍은 둘레의 면 여섯 곳과 맞닿아 있어요.',
      '고려 때 지은 나무 건물이 남아 있는 수덕사는 덕산면에 있어요. 독립운동가 윤봉길 의사를 모신 충의사와 한국고건축박물관도 덕산면이에요. 의좋은형제공원과 옛 관청인 대흥동헌은 대흥면, 화순옹주홍문은 신암면, 예산군청은 예산읍에서 찾아요.',
    ],
    en: [
      'Yesan is made up of two towns and ten townships. The largest area is Sinyang-myeon, and the smallest is Eungbong-myeon. The northernmost is Godeok-myeon, the southernmost is Gwangsi-myeon, the easternmost is Daesul-myeon, and the westernmost is Deoksan-myeon. Sapgyo-eup touches six townships around it.',
      'Sudeoksa Temple, which still has a wooden hall built in the Goryeo period, is in Deoksan-myeon. Chunguisa, a shrine that honors the independence fighter Yun Bonggil, and the Korea Traditional Architecture Museum are in Deoksan-myeon too. The Good Brothers Park and the old government office Daeheung Dongheon are in Daeheung-myeon. Hwasun Ongju Hongmun, a gate in honor of a Joseon princess, is in Sinam-myeon, and the Yesan county office is in Yesan-eup.',
    ],
    facts: ['수 12', '넓은 신양면', '좁은 응봉면', '끝 북 고덕면', '끝 남 광시면', '끝 동 대술면', '끝 서 덕산면', '이웃 삽교읍 6'],
    marks: [['수덕사', '덕산면'], ['충의사', '덕산면'], ['한국고건축박물관', '덕산면'], ['의좋은형제공원', '대흥면'], ['대흥동헌', '대흥면'], ['화순옹주홍문', '신암면'], ['예산군청', '예산읍']],
  },
  {
    id: 'kr:sgg:44825',   // 태안군
    ko: [
      '태안군은 읍 두 곳과 면 여섯 곳으로 이루어져 있고, 세 쪽이 바다로 둘러싸여 있어요. 땅으로 이어진 이웃은 동쪽의 서산시뿐이에요. 가장 넓은 곳은 안면읍, 가장 작은 곳은 맨 남쪽의 고남면이에요. 맨 북쪽은 이원면, 맨 서쪽은 근흥면이에요.',
      '바위 사이로 지는 해가 이름난 꽃지해수욕장은 안면읍에 있어요. 만리포해수욕장과 천리포수목원은 소원면, 학암포해수욕장과 태안화력발전소는 원북면이에요. 신진도는 근흥면, 고남패총박물관은 고남면, 태안군청은 태안읍에서 찾아요.',
    ],
    en: [
      'Taean is made up of two towns and six townships, and it has the sea on three sides. Its only neighbor by land is Seosan to the east. The largest area is Anmyeon-eup, and the smallest is Gonam-myeon at the southern end. The northernmost is Iwon-myeon, and the westernmost is Geunheung-myeon.',
      'Kkotji Beach, known for the sun setting between its rocks, is in Anmyeon-eup. Mallipo Beach and Cheollipo Arboretum are in Sowon-myeon, and Hagampo Beach and Taean Power Station are in Wonbuk-myeon. Sinjindo Island is in Geunheung-myeon, the Gonam Shell Mound Museum is in Gonam-myeon, and the Taean county office is in Taean-eup.',
    ],
    facts: ['수 8', '이웃구 서산시', '이웃구수 1', '넓은 안면읍', '좁은 고남면', '끝 남 고남면', '끝 북 이원면', '끝 서 근흥면'],
    marks: [['꽃지해수욕장', '안면읍'], ['만리포해수욕장', '소원면'], ['천리포수목원', '소원면'], ['학암포해수욕장', '원북면'], ['태안화력발전소', '원북면'], ['신진도', '근흥면'], ['고남패총박물관', '고남면'], ['태안군청', '태안읍']],
  },
];
