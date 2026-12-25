// 인천 군·구 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 승인 '인천이랑 경기부터'). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
// 서울 밖에서 더 쓰는 것: facts '섬'(다른 곳과 맞닿지 않음) · '이웃구수 5' · '넓이차례 A,B'(A 가 B 보다 넓음), marks 의 'A,B'(두 동에 걸침), zooms(확대 지도)
import type { MapNote } from './map-notes.ts';

export const INCHEON_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:28125',   // 제물포구
    ko: [
      '제물포구는 서쪽이 바다와 맞닿아 있어요. 가장 넓은 동은 바닷가의 연안동이고, 맨 북쪽은 송현3동이에요. 반대로 구의 가운데에는 작은 동이 촘촘히 모여 있어요. 그 가운데 송림1동이 가장 작아요.',
      '월미도는 서쪽의 개항동에 있어요. 신포국제시장과 답동성당은 신포동, 화도진공원은 화수1·화평동에서 찾아요. 자유공원은 신포동과 개항동에 걸쳐 있어요. 동인천역이 있는 동인천동은 다른 동 일곱 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'The west side of Jemulpo-gu faces the sea. The largest neighborhood is Yeonan-dong on the coast, and the northernmost is Songhyeon 3-dong. In the middle of the district, many small neighborhoods sit close together. The smallest of them is Songnim 1-dong.',
      'Wolmido is in Gaehang-dong in the west. Sinpo International Market and Dapdong Cathedral are in Sinpo-dong, and Hwadojin Park is in Hwasu 1·Hwapyeong-dong. Jayu Park lies across Sinpo-dong and Gaehang-dong. Dongincheon-dong, where Dongincheon Station is, touches seven other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['넓은 연안동', '좁은 송림1동', '끝 북 송현3동', '끝 서 연안동', '이웃 동인천동 7'],
    marks: [['월미도', '개항동'], ['신포국제시장', '신포동'], ['답동성당', '신포동'], ['화도진공원', '화수1·화평동'], ['자유공원', '신포동,개항동'], ['동인천역', '동인천동']],
    zooms: [{ ko: '가운데의 작은 동 열두 곳', en: 'the twelve small neighborhoods in the middle', of: ['금창동', '도원동', '동인천동', '송림1동', '송림2동', '송림3·5동', '송림4동', '송림6동', '송현1·2동', '율목동', '화수1·화평동', '화수2동'] }],
  },
  {
    id: 'kr:sgg:28155',   // 영종구
    ko: [
      '영종구는 인천 앞바다의 섬들로 이루어진 구예요. 그래서 지도에서 다른 구와 맞닿은 곳이 하나도 없어요. 동은 여섯 곳이고, 가운데의 운서1동 하나가 구 넓이의 5분의 2가 넘어요. 가장 작은 동은 동쪽의 영종1동이에요.',
      '인천국제공항은 운서1동에 있어요. 영종도와 용유도 사이의 갯벌을 메워 지은 공항이라, 따로 떨어져 있던 두 섬이 하나로 이어졌어요. 을왕리해수욕장은 서쪽의 용유동이고, 남쪽에 떨어져 있는 섬인 무의도와 실미도도 용유동에 들어요. 바닷가 공원인 씨사이드파크는 영종1동에서 찾아요.',
    ],
    en: [
      'Yeongjong-gu is a district made up of islands off the coast of Incheon, so on the map it does not touch any other district. It has six neighborhoods, and Unseo 1-dong in the middle alone takes up more than two fifths of the district. The smallest is Yeongjong 1-dong in the east.',
      'Incheon International Airport is in Unseo 1-dong. It was built by filling in the mudflats between Yeongjongdo and Yongyudo, so two islands that used to be apart became one. Eulwangni Beach is in Yongyu-dong in the west, and Muuido and Silmido, separate islands to the south, also belong to Yongyu-dong. Seaside Park, a park along the shore, is in Yeongjong 1-dong.',
    ],
    facts: ['섬', '수 6', '몫 0.40 운서1동', '좁은 영종1동', '차례 동 용유동,운서1동,영종동,영종1동', '끝 남 용유동'],
    marks: [['인천국제공항', '운서1동'], ['을왕리해수욕장', '용유동'], ['실미도', '용유동'], ['무의도', '용유동'], ['씨사이드파크', '영종1동']],
  },
  {
    id: 'kr:sgg:28177',   // 미추홀구
    ko: [
      '미추홀구는 다른 구 다섯 곳에 둘러싸여 있어요. 서쪽은 제물포구, 남쪽은 연수구, 동쪽은 남동구예요. 가장 넓은 동은 남서쪽의 학익1동이고, 맨 북쪽은 도화2·3동이에요. 주안동은 주안1동부터 주안8동까지 여덟 곳으로 나뉘어 있어요.',
      '인하대학교는 용현1·4동, 인천문학경기장과 인천향교는 맨 남쪽의 문학동에 있어요. 송암미술관은 학익1동, 용현시장은 용현3동, 신기시장은 주안7동에서 찾아요. 가운데의 주안2동은 다른 동 일곱 곳과 맞닿아서, 여기서부터 둘레로 넓혀 가며 외우면 좋아요.',
    ],
    en: [
      'Michuhol-gu is surrounded by five other districts. Jemulpo-gu is to the west, Yeonsu-gu to the south and Namdong-gu to the east. The largest neighborhood is Hagik 1-dong in the southwest, and the northernmost is Dohwa 2·3-dong. Juan is split into eight neighborhoods, from Juan 1-dong to Juan 8-dong.',
      'Inha University is in Yonghyeon 1·4-dong, and Incheon Munhak Stadium and Incheon Hyanggyo, an old Confucian school, are in Munhak-dong at the southern end. Songam Art Museum is in Hagik 1-dong, Yonghyeon Market is in Yonghyeon 3-dong, and Singi Market is in Juan 7-dong. Juan 2-dong in the middle touches seven other neighborhoods, so it is a good place to start and work outward.',
    ],
    facts: ['이웃구수 5', '이웃구 제물포구,연수구,남동구', '넓은 학익1동', '끝 북 도화2·3동', '이름 주안1동,주안2동,주안3동,주안4동,주안5동,주안6동,주안7동,주안8동', '없음 주안9동', '끝 남 문학동', '이웃 주안2동 7'],
    marks: [['인하대학교', '용현1·4동'], ['인천문학경기장', '문학동'], ['인천향교', '문학동'], ['송암미술관', '학익1동'], ['용현시장', '용현3동'], ['신기시장', '주안7동']],
  },
  {
    id: 'kr:sgg:28185',   // 연수구
    ko: [
      '연수구에서 가장 넓은 동은 남쪽의 송도3동이에요. 이 동 하나가 구 넓이의 3분의 1이 넘어요. 송도1동부터 송도5동까지는 1994년부터 갯벌을 메워 만든 땅이라 바닷가의 선이 자로 그은 듯 곧아요. 북동쪽의 연수동과 동춘동은 작은 동으로 나뉘어 있어요.',
      '인천대학교는 송도1동, 국립세계문자박물관은 송도2동, 연세대학교 국제캠퍼스는 송도3동에 있어요. 인천상륙작전기념관과 인천시립박물관, 능허대공원은 셋 다 옥련1동이에요. 선학국제빙상경기장은 맨 북쪽의 선학동에서 찾아요.',
    ],
    en: [
      'The largest neighborhood of Yeonsu-gu is Songdo 3-dong in the south. It alone takes up more than a third of the district. Songdo 1-dong to Songdo 5-dong stand on land made by filling in mudflats, work that began in 1994, so the coastline there is as straight as a ruler. In the northeast, Yeonsu and Dongchun are divided into small neighborhoods.',
      'Incheon National University is in Songdo 1-dong, the National Museum of World Writing Systems is in Songdo 2-dong, and Yonsei University International Campus is in Songdo 3-dong. The Memorial Hall for Incheon Landing Operation, Incheon Metropolitan City Museum and Neungheodae Park are all in Ongnyeon 1-dong. Seonhak International Ice Rink is in Seonhak-dong, the northernmost neighborhood.',
    ],
    facts: ['넓은 송도3동', '몫 0.33 송도3동', '이름 송도1동,송도2동,송도3동,송도4동,송도5동', '없음 송도6동', '끝 남 송도3동', '끝 북 선학동', '이름 연수1동,연수2동,연수3동,동춘1동,동춘2동,동춘3동'],
    marks: [['인천대학교', '송도1동'], ['국립세계문자박물관', '송도2동'], ['연세대학교 국제캠퍼스', '송도3동'], ['인천상륙작전기념관', '옥련1동'], ['인천시립박물관', '옥련1동'], ['능허대공원', '옥련1동'], ['선학국제빙상경기장', '선학동']],
  },
  {
    id: 'kr:sgg:28200',   // 남동구
    ko: [
      '남동구는 북쪽의 동이 작고 남쪽과 동쪽의 동이 넓어요. 북쪽에는 간석동·구월동·만수동이 번호가 붙은 작은 동 열네 곳으로 나뉘어 있어요. 가장 넓은 동은 동쪽 끝의 장수서창동이고, 맨 남쪽은 논현고잔동이에요.',
      '인천대공원은 장수서창동, 소래포구역과 소래습지생태공원은 논현1동에 있어요. 남동국가산업단지는 넓은 땅의 대부분이 논현고잔동에 들어요. 이 바닷가에는 옛날에 소금을 만들던 염전이 있었어요. 가천대 길병원은 구월1동에서 찾아요.',
    ],
    en: [
      'In Namdong-gu, the neighborhoods in the north are small, and those in the south and east are large. In the north, Ganseok, Guwol and Mansu are split into fourteen small numbered neighborhoods. The largest neighborhood is Jangsuseochang-dong at the eastern end, and the southernmost is Nonhyeongojan-dong.',
      'Incheon Grand Park is in Jangsuseochang-dong, and Soraepogu Station and Sorae Marsh Ecological Park are in Nonhyeon 1-dong. Most of the huge Namdong National Industrial Complex is in Nonhyeongojan-dong. Long ago, there were fields for making sea salt along this shore. Gachon University Gil Medical Center is in Guwol 1-dong.',
    ],
    facts: ['넓은 장수서창동', '끝 동 장수서창동', '끝 남 논현고잔동', '이름 간석1동,간석2동,간석3동,간석4동,구월1동,구월2동,구월3동,구월4동,만수1동,만수2동,만수3동,만수4동,만수5동,만수6동', '없음 만수7동', '넓이차례 장수서창동,논현고잔동,남촌도림동,논현1동'],
    marks: [['인천대공원', '장수서창동'], ['소래포구', '논현1동'], ['소래습지생태공원', '논현1동'], ['남동국가산업단지', '논현고잔동'], ['가천대 길병원', '구월1동']],
    zooms: [{ ko: '북쪽의 간석동·구월동·만수동', en: 'Ganseok, Guwol and Mansu in the north', of: ['간석1동', '간석2동', '간석3동', '간석4동', '구월1동', '구월2동', '구월3동', '구월4동', '만수1동', '만수2동', '만수3동', '만수4동', '만수5동', '만수6동'] }],
  },
  {
    id: 'kr:sgg:28237',   // 부평구
    ko: [
      '부평구는 동쪽이 경기도 부천시와 맞닿아 있어요. 가장 넓은 동은 남동쪽 끝의 일신동이고, 맨 북쪽은 삼산1동이에요. 부평역이 있는 부평1동은 다른 동 아홉 곳과 맞닿아서, 이 동을 먼저 외우고 둘레의 동을 하나씩 더하면 쉬워요.',
      '삼산월드체육관과 부평역사박물관은 둘 다 삼산2동에 있어요. 자동차를 만드는 한국GM 부평공장은 청천2동, 부평공원은 부평3동, 인천가족공원은 부평2동이에요. 산곡1동부터 산곡4동까지는 서쪽에 모여 있고, 십정1동과 십정2동은 남서쪽 끝에 있어요.',
    ],
    en: [
      'The east side of Bupyeong-gu touches Bucheon in Gyeonggi Province. The largest neighborhood is Ilsin-dong at the southeastern end, and the northernmost is Samsan 1-dong. Bupyeong 1-dong, where Bupyeong Station is, touches nine other neighborhoods, so learn it first and then add the ones around it one by one.',
      'Samsan World Gymnasium and the Bupyeong History Museum are both in Samsan 2-dong. The GM Korea Bupyeong Plant, which makes cars, is in Cheongcheon 2-dong, Bupyeong Park is in Bupyeong 3-dong, and Incheon Family Park is in Bupyeong 2-dong. Sangok 1-dong to Sangok 4-dong sit together in the west, and Sipjeong 1-dong and Sipjeong 2-dong are at the southwestern end.',
    ],
    facts: ['이웃구 부천시', '넓은 일신동', '끝 남 일신동', '끝 동 일신동', '끝 북 삼산1동', '이웃 부평1동 9', '이름 산곡1동,산곡2동,산곡3동,산곡4동,십정1동,십정2동', '차례 동 산곡1동,부평1동,일신동'],
    marks: [['부평역', '부평1동'], ['삼산월드체육관', '삼산2동'], ['부평역사박물관', '삼산2동'], ['한국GM 부평공장', '청천2동'], ['부평공원', '부평3동'], ['인천가족공원', '부평2동']],
  },
  {
    id: 'kr:sgg:28245',   // 계양구
    ko: [
      '계양구에서 가장 넓은 동은 북쪽의 계양1동이에요. 이 동 하나가 구 넓이의 3분의 1이 넘어요. 반대로 남쪽에는 효성동·계산동·작전동의 작은 동이 모여 있어요. 북동쪽의 계양3동은 구에서 하나뿐인, 서울 강서구와 맞닿은 동이에요.',
      '계양산은 계양1동과 계산2동 사이에 솟아 있어요. 산 남쪽의 계산2동에는 계양산성박물관이 있어요. 경인교육대학교는 넓은 땅의 대부분이 계산1동에 들어요. 계양체육관과 서운체육공원은 남동쪽의 작전서운동에서 찾아요. 다른 구나 시와 맞닿지 않은 동은 계산3동과 계산4동 두 곳뿐이에요.',
    ],
    en: [
      'The largest neighborhood of Gyeyang-gu is Gyeyang 1-dong in the north. It alone takes up more than a third of the district. In the south, the small neighborhoods of Hyoseong, Gyesan and Jakjeon sit close together. Gyeyang 3-dong in the northeast is the only neighborhood that touches Gangseo-gu in Seoul.',
      'Gyeyangsan Mountain rises between Gyeyang 1-dong and Gyesan 2-dong. The Gyeyangsanseong Museum is in Gyesan 2-dong, on the south side of the mountain. Most of the campus of Gyeongin National University of Education is in Gyesan 1-dong. Gyeyang Gymnasium and Seoun Sports Park are in Jakjeonseoun-dong in the southeast. Only two neighborhoods, Gyesan 3-dong and Gyesan 4-dong, do not touch another district or city.',
    ],
    facts: ['넓은 계양1동', '몫 0.33 계양1동', '끝 북 계양1동', '닿음 강서구 계양3동', '끝 동 계양3동', '안쪽 계산3동', '안쪽 계산4동', '안쪽수 2', '차례 북 작전1동,계산3동,계산2동,계양1동'],
    marks: [['계양산', '계양1동|계산2동'], ['계양산성박물관', '계산2동'], ['경인교육대학교', '계산1동'], ['계양체육관', '작전서운동'], ['서운체육공원', '작전서운동']],
  },
  {
    id: 'kr:sgg:28275',   // 서해구
    ko: [
      '서해구는 북쪽의 동이 넓고 남동쪽의 동이 작아요. 가장 넓은 동은 맨 북쪽의 검암경서동이에요. 이 동 위쪽으로 흐르는 물길인 경인아라뱃길을 건너면 검단구예요. 남쪽 끝에는 가좌1동부터 가좌4동까지 네 동이 모여 있어요.',
      '정서진과 국립생물자원관, 검암역은 모두 검암경서동에 있어요. 인천아시아드주경기장은 연희동, 청라호수공원은 청라2동, 청라국제도시역은 청라3동이에요. 가운데의 가정1동은 다른 동 여섯 곳과 맞닿아서 둘레의 동을 찾는 기준이 돼요.',
    ],
    en: [
      'In Seohae-gu, the neighborhoods in the north are large and those in the southeast are small. The largest is Geomamgyeongseo-dong, which is also the northernmost. Cross the Gyeongin Ara Waterway, a canal along its north side, and you are in Geomdan-gu. At the southern end, four neighborhoods, Gajwa 1-dong to Gajwa 4-dong, sit together.',
      'Jeongseojin, the National Institute of Biological Resources and Geomam Station are all in Geomamgyeongseo-dong. Incheon Asiad Main Stadium is in Yeonhui-dong, Cheongna Lake Park is in Cheongna 2-dong, and Cheongna International City Station is in Cheongna 3-dong. Gajeong 1-dong in the middle touches six other neighborhoods, which makes it a good reference point for finding the ones around it.',
    ],
    facts: ['넓은 검암경서동', '끝 북 검암경서동', '닿음 검단구 검암경서동', '이름 가좌1동,가좌2동,가좌3동,가좌4동', '없음 가좌5동', '끝 남 가좌3동', '이웃 가정1동 6'],
    marks: [['정서진', '검암경서동'], ['국립생물자원관', '검암경서동'], ['검암역', '검암경서동'], ['인천아시아드주경기장', '연희동'], ['청라호수공원', '청라2동'], ['청라국제도시역', '청라3동']],
  },
  {
    id: 'kr:sgg:28290',   // 검단구
    ko: [
      '검단구는 북쪽이 경기도 김포시와 맞닿아 있고, 남쪽은 경인아라뱃길을 사이에 두고 서해구와 마주 봐요. 동은 여덟 곳인데, 서쪽의 오류왕길동 하나가 구 넓이의 5분의 2가 넘어요. 가장 작은 동은 가운데의 마전동이에요.',
      '쓰레기를 땅에 묻는 곳인 수도권매립지는 오류왕길동에 있어요. 검단선사박물관은 원당동이고, 가현산은 북쪽의 불로대곡동과 검단동 사이에 솟아 있어요. 마전동은 다른 구나 시와 맞닿지 않은 하나뿐인 동이고, 아라1동과 아라2동은 동쪽 끝에 나란히 있어요.',
    ],
    en: [
      'The north side of Geomdan-gu touches Gimpo in Gyeonggi Province, and to the south it faces Seohae-gu across the Gyeongin Ara Waterway. It has eight neighborhoods, and Oryuwanggil-dong in the west alone takes up more than two fifths of the district. The smallest is Majeon-dong in the middle.',
      'The Sudokwon Landfill, a place where trash is buried, is in Oryuwanggil-dong. The Geomdan Prehistory Museum is in Wondang-dong, and Gahyeonsan Mountain rises between Bullodaegok-dong and Geomdan-dong in the north. Majeon-dong is the only neighborhood that does not touch another district or city, and Ara 1-dong and Ara 2-dong sit side by side at the eastern end.',
    ],
    facts: ['이웃구 김포시,서해구', '수 8', '몫 0.40 오류왕길동', '끝 서 오류왕길동', '좁은 마전동', '안쪽 마전동', '안쪽수 1', '끝 북 불로대곡동', '차례 동 원당동,아라1동,아라2동', '맞붙음 아라1동 아라2동'],
    marks: [['수도권매립지', '오류왕길동'], ['검단선사박물관', '원당동'], ['가현산', '불로대곡동|검단동']],
  },
  {
    id: 'kr:sgg:28710',   // 강화군
    ko: [
      '강화군은 여러 섬으로 이루어진 군이에요. 가장 큰 섬인 강화도에 강화읍과 아홉 면이 모여 있어요. 서쪽의 석모도는 삼산면, 북서쪽의 교동도는 교동면이에요. 남서쪽 바다의 볼음도와 주문도는 서도면에 들어요. 맨 북쪽은 양사면이에요.',
      '마니산은 남쪽의 화도면, 전등사와 초지진은 길상면에 있어요. 고려 때의 궁궐터인 고려궁지와 갑곶돈대는 강화읍, 보문사는 삼산면이에요. 강화역사박물관은 하점면, 바다 건너 북한 땅을 볼 수 있는 강화평화전망대는 양사면에서 찾아요.',
    ],
    en: [
      'Ganghwa-gun is a county made up of many islands. Ganghwa-eup and nine townships are on Ganghwado, the largest island. Seongmodo to the west is Samsan-myeon, and Gyodongdo to the northwest is Gyodong-myeon. Boreumdo and Jumundo, in the sea to the southwest, belong to Seodo-myeon. The northernmost township is Yangsa-myeon.',
      'Manisan Mountain is in Hwado-myeon in the south, and Jeondeungsa Temple and Chojijin Fort are in Gilsang-myeon. The Goryeo Palace Site and Gapgot Dondae, an old defense post, are in Ganghwa-eup, and Bomunsa Temple is in Samsan-myeon. The Ganghwa History Museum is in Hajeom-myeon, and the Ganghwa Peace Observatory, where you can see North Korea across the water, is in Yangsa-myeon.',
    ],
    facts: ['수 13', '섬들 교동면,삼산면,서도면', '끝 북 양사면', '차례 동 서도면,교동면,삼산면,하점면', '차례 북 화도면,서도면,삼산면,교동면', '끝 남 길상면'],
    marks: [['석모도', '삼산면'], ['교동도', '교동면'], ['볼음도', '서도면'], ['주문도', '서도면'], ['마니산', '화도면'], ['전등사', '길상면'], ['초지진', '길상면'], ['고려궁지', '강화읍'], ['갑곶돈대', '강화읍'], ['보문사', '삼산면'], ['강화역사박물관', '하점면'], ['강화평화전망대', '양사면']],
  },
  {
    id: 'kr:sgg:28720',   // 옹진군
    ko: [
      '옹진군은 서해에 흩어진 섬으로만 이루어진 군이에요. 지도 왼쪽 위의 백령면과 대청면, 그 오른쪽의 연평면은 북한 땅 가까이에 있어요. 나머지 네 면은 인천 앞바다 쪽에 모여 있어요. 가장 넓은 면은 백령면이고, 가장 작은 면은 연평면이에요.',
      '섬 이름과 면 이름이 다른 곳이 많아요. 소청도는 대청면, 신도·시도·모도·장봉도는 북도면, 소야도와 문갑도는 덕적면이에요. 대이작도·소이작도·승봉도는 자월면, 선재도는 영흥면에 들어요. 면 이름이 된 큰 섬부터 익히고 둘레의 작은 섬을 더해 보세요.',
    ],
    en: [
      'Ongjin-gun is a county made up only of islands scattered across the Yellow Sea. Baengnyeong-myeon and Daecheong-myeon at the upper left of the map, and Yeonpyeong-myeon to their right, are close to North Korea. The other four townships are gathered in the sea off Incheon. The largest township is Baengnyeong-myeon, and the smallest is Yeonpyeong-myeon.',
      'Many islands do not share a name with their township. Socheongdo belongs to Daecheong-myeon. Sindo, Sido, Modo and Jangbongdo belong to Bukdo-myeon, and Soyado and Mungapdo to Deokjeok-myeon. Daeijakdo, Soijakdo and Seungbongdo are in Jawol-myeon, and Seonjaedo is in Yeongheung-myeon. Learn the big islands that gave the townships their names first, then add the small islands around them.',
    ],
    facts: ['섬', '수 7', '섬들 백령면,대청면,연평면,북도면,덕적면,자월면,영흥면', '넓은 백령면', '좁은 연평면', '끝 북 백령면', '차례 동 백령면,대청면,연평면,덕적면,북도면'],
    marks: [['소청도', '대청면'], ['신도', '북도면'], ['시도', '북도면'], ['모도', '북도면'], ['장봉도', '북도면'], ['소야도', '덕적면'], ['문갑도', '덕적면'], ['대이작도', '자월면'], ['소이작도', '자월면'], ['승봉도', '자월면'], ['선재도', '영흥면']],
    zooms: [{ ko: '덕적면·자월면·영흥면의 섬', en: 'the islands of Deokjeok, Jawol and Yeongheung', of: ['덕적면', '자월면', '영흥면'] }],
  },
];
