// 광주특별시 27개 시·군·구 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const JEONNAM_GWANGJU_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:12210',   // 동구
    ko: [
      '동구는 동 열세 곳으로 이루어져 있어요. 가장 넓은 곳은 지원2동으로, 이 동 하나가 동구의 절반을 넘어요. 지원2동은 맨 남쪽이면서 맨 동쪽이에요. 가장 작은 곳은 지산1동이고, 맨 북쪽은 계림1동, 맨 서쪽은 충장동이에요. 동명동은 둘레의 동 여섯 곳과 맞닿아 있어요.',
      '무등산을 오르는 길에 있는 절 증심사와 의재미술관은 학운동에 있어요. 조선대학교는 서남동, 전남대학교병원과 남광주시장은 학동이에요. 오래된 영화관인 광주극장은 충장동에서 찾아요.',
    ],
    en: [
      'Dong-gu is made up of thirteen neighborhoods. The largest is Jiwon 2-dong, and this one neighborhood is more than half of the district. Jiwon 2-dong is both the southernmost and the easternmost. The smallest is Jisan 1-dong, the northernmost is Gyerim 1-dong, and the westernmost is Chungjang-dong. Dongmyeong-dong touches six neighborhoods around it.',
      'Jeungsimsa, a temple on the way up Mudeungsan Mountain, and the Uijae Museum of Korean Art are in Hagun-dong. Chosun University is in Seonam-dong, and Chonnam National University Hospital and Namgwangju Market are in Hak-dong. Gwangju Cinema, a very old movie theater, is in Chungjang-dong.',
    ],
    facts: ['수 13', '넓은 지원2동', '몫 0.50 지원2동', '끝 남 지원2동', '끝 동 지원2동', '좁은 지산1동', '끝 북 계림1동', '끝 서 충장동', '이웃 동명동 6'],
    marks: [['증심사', '학운동'], ['의재미술관', '학운동'], ['조선대학교', '서남동'], ['전남대학교병원', '학동'], ['남광주시장', '학동'], ['광주극장', '충장동']],
  },
  {
    id: 'kr:sgg:12240',   // 서구
    ko: [
      '서구는 동 열여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 서창동으로, 서구의 5분의 2쯤을 차지해요. 서창동은 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 곳은 양3동이고, 맨 북쪽은 유덕동, 맨 동쪽은 양동이에요. 화정1동은 둘레의 동 여덟 곳과 맞닿아 있어요.',
      '월드컵 축구 경기가 열린 광주월드컵경기장은 풍암동에 있어요. 상무시민공원과 5·18자유공원은 치평동이에요. 버스를 타는 광주종합버스터미널은 광천동, 양동시장은 양동, 운천저수지는 상무2동에서 찾아요.',
    ],
    en: [
      'Seo-gu is made up of eighteen neighborhoods. The largest is Seochang-dong, which takes up about two fifths of the district. Seochang-dong is both the southernmost and the westernmost. The smallest is Yang 3-dong, the northernmost is Yudeok-dong, and the easternmost is Yang-dong. Hwajeong 1-dong touches eight neighborhoods around it.',
      'Gwangju World Cup Stadium, where World Cup soccer games were played, is in Pungam-dong. Sangmu Citizen Park and May 18 Liberty Park are in Chipyeong-dong. Gwangju Bus Terminal is in Gwangcheon-dong, Yangdong Market is in Yang-dong, and Uncheon Reservoir is in Sangmu 2-dong.',
    ],
    facts: ['수 18', '넓은 서창동', '몫 0.38 서창동', '끝 남 서창동', '끝 서 서창동', '좁은 양3동', '끝 북 유덕동', '끝 동 양동', '이웃 화정1동 8'],
    marks: [['광주월드컵경기장', '풍암동'], ['상무시민공원', '치평동'], ['5·18자유공원', '치평동'], ['광주종합버스터미널', '광천동'], ['양동시장', '양동'], ['운천저수지', '상무2동']],
    zooms: [{ ko: '작은 동 네 곳', en: 'the four smaller neighborhoods', of: ['양동', '양3동', '농성1동', '농성2동'] }],
  },
  {
    id: 'kr:sgg:12270',   // 남구
    ko: [
      '남구는 동 열일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 대촌동으로, 이 동 하나가 남구의 절반을 넘어요. 대촌동은 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 곳은 방림1동이고, 맨 북쪽은 월산동, 맨 동쪽은 방림2동이에요. 백운2동은 둘레의 동 여덟 곳과 맞닿아 있어요.',
      '선교사가 살던 우일선선교사사택과 옛 기와집 이장우가옥은 양림동에 있어요. 광주향교와 광주공원은 사직동이에요. 임진왜란 때의 의병을 기리는 포충사와 고싸움놀이테마공원은 대촌동에서 찾아요.',
    ],
    en: [
      'Nam-gu is made up of seventeen neighborhoods. The largest is Daechon-dong, and this one neighborhood is more than half of the district. Daechon-dong is both the southernmost and the westernmost. The smallest is Bangnim 1-dong, the northernmost is Wolsan-dong, and the easternmost is Bangnim 2-dong. Baegun 2-dong touches eight neighborhoods around it.',
      'Wilson House, where a missionary once lived, and Yi Jangu House, an old tile-roofed house, are in Yangnim-dong. Gwangju Hyanggyo, an old Confucian school, and Gwangju Park are in Sajik-dong. Pochungsa, a shrine that honors volunteer soldiers of the Imjin War, and Gossaum Nori Theme Park, about a traditional rope game, are in Daechon-dong.',
    ],
    facts: ['수 17', '넓은 대촌동', '몫 0.50 대촌동', '끝 남 대촌동', '끝 서 대촌동', '좁은 방림1동', '끝 북 월산동', '끝 동 방림2동', '이웃 백운2동 8'],
    marks: [['우일선선교사사택', '양림동'], ['이장우가옥', '양림동'], ['광주향교', '사직동'], ['광주공원', '사직동'], ['포충사', '대촌동'], ['고싸움놀이테마공원', '대촌동']],
    zooms: [{ ko: '시내의 동 열네 곳', en: 'the fourteen neighborhoods in the city center', of: ['방림1동', '방림2동', '백운1동', '백운2동', '봉선1동', '봉선2동', '사직동', '양림동', '월산동', '월산4동', '월산5동', '주월1동', '주월2동', '진월동'] }],
  },
  {
    id: 'kr:sgg:12300',   // 북구
    ko: [
      '북구는 동 스물일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 석곡동으로, 북구의 5분의 2쯤을 차지해요. 석곡동은 맨 남쪽이면서 맨 동쪽이에요. 건국동은 맨 북쪽이면서 맨 서쪽이고, 가장 작은 곳은 두암1동이에요. 석곡동은 둘레의 동 여덟 곳과 맞닿아 있어요.',
      '민주주의를 지키다 희생된 분들이 잠든 국립5·18민주묘지는 석곡동에 있어요. 무등산 자락의 절 원효사와 옛 정자 환벽당도 석곡동이에요. 전남대학교는 용봉동, 국립광주박물관은 매곡동, 우치공원은 건국동에서 찾아요.',
    ],
    en: [
      'Buk-gu is made up of twenty-seven neighborhoods. The largest is Seokgok-dong, which takes up about two fifths of the district. Seokgok-dong is both the southernmost and the easternmost. Geonguk-dong is both the northernmost and the westernmost, and the smallest is Duam 1-dong. Seokgok-dong touches eight neighborhoods around it.',
      'The May 18th National Cemetery, where people who died standing up for democracy rest, is in Seokgok-dong. Wonhyosa, a temple at the foot of Mudeungsan Mountain, and the old pavilion Hwanbyeokdang are in Seokgok-dong too. Chonnam National University is in Yongbong-dong, Gwangju National Museum is in Maegok-dong, and Uchi Park is in Geonguk-dong.',
    ],
    facts: ['수 27', '넓은 석곡동', '몫 0.38 석곡동', '끝 남 석곡동', '끝 동 석곡동', '끝 북 건국동', '끝 서 건국동', '좁은 두암1동', '이웃 석곡동 8'],
    marks: [['국립5·18민주묘지', '석곡동'], ['원효사', '석곡동'], ['환벽당', '석곡동'], ['전남대학교', '용봉동'], ['국립광주박물관', '매곡동'], ['우치공원', '건국동']],
    zooms: [{ ko: '남쪽의 작은 동 여덟 곳', en: 'the eight smaller neighborhoods in the south', of: ['두암1동', '신안동', '우산동', '임동', '중앙동', '중흥1동', '중흥동', '풍향동'] }],
  },
  {
    id: 'kr:sgg:12330',   // 광산구
    ko: [
      '광산구는 동 스물한 곳으로 이루어져 있고, 광주의 다섯 구 가운데 가장 넓어요. 가장 넓은 동은 맨 서쪽의 삼도동이고, 가장 작은 동은 월곡1동이에요. 맨 북쪽은 임곡동, 맨 남쪽은 동곡동, 맨 동쪽은 신창동이에요. 어룡동은 둘레의 동 아홉 곳과 맞닿아 있어요.',
      '빠른 기차가 서는 광주송정역은 송정2동에 있어요. 비행기를 타는 광주공항은 신흥동이에요. 호남대학교는 어룡동, 광주여자대학교는 하남동, 남부대학교는 첨단2동이에요. 강가의 옛 정자 풍영정과 수완호수공원은 수완동에서 찾아요.',
    ],
    en: [
      'Gwangsan-gu is made up of twenty-one neighborhoods, and it is the largest of the five districts of Gwangju. The largest neighborhood is Samdo-dong at the western end, and the smallest is Wolgok 1-dong. The northernmost is Imgok-dong, the southernmost is Donggok-dong, and the easternmost is Sinchang-dong. Eoryong-dong touches nine neighborhoods around it.',
      'Gwangju Songjeong Station, where high-speed trains stop, is in Songjeong 2-dong. Gwangju Airport is in Sinheung-dong. Honam University is in Eoryong-dong, Kwangju Women\'s University is in Hanam-dong, and Nambu University is in Cheomdan 2-dong. Pungyeongjeong, an old pavilion by the river, and Suwan Lake Park are in Suwan-dong.',
    ],
    facts: ['수 21', '넓은 삼도동', '끝 서 삼도동', '좁은 월곡1동', '끝 북 임곡동', '끝 남 동곡동', '끝 동 신창동', '이웃 어룡동 9'],
    marks: [['광주송정역', '송정2동'], ['광주공항', '신흥동'], ['호남대학교', '어룡동'], ['광주여자대학교', '하남동'], ['남부대학교', '첨단2동'], ['풍영정', '수완동'], ['수완호수공원', '수완동']],
    zooms: [{ ko: '작은 동 네 곳', en: 'the four smaller neighborhoods', of: ['운남동', '우산동', '월곡1동', '월곡2동'] }],
  },
  {
    id: 'kr:sgg:12110',   // 목포시
    ko: [
      '목포시는 동 스물세 곳으로 이루어져 있어요. 가장 넓은 곳은 유달동이고, 앞바다의 여러 섬까지 맡고 있어서 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 곳은 대성동이고, 맨 북쪽은 삼향동, 맨 동쪽은 부주동이에요. 용당1동은 둘레의 동 일곱 곳과 맞닿아 있어요.',
      '목포 앞바다의 섬 고하도와 옛 항구의 이야기를 담은 목포근대역사관은 유달동에 있어요. 목포역은 목원동, 목포자연사박물관은 이로동, 김대중노벨평화상기념관은 만호동에서 찾아요. 땅으로 이어진 이웃은 북쪽의 무안군이고, 영산강 하굿둑을 건너면 영암군이에요.',
    ],
    en: [
      'Mokpo is made up of twenty-three neighborhoods. The largest is Yudal-dong, which also takes in several islands off the coast, so it is both the southernmost and the westernmost. The smallest is Daeseong-dong, the northernmost is Samhyang-dong, and the easternmost is Buju-dong. Yongdang 1-dong touches seven neighborhoods around it.',
      'Gohado, an island off Mokpo, and the Mokpo Modern History Museum, about the old harbor, are in Yudal-dong. Mokpo Station is in Mogwon-dong, Mokpo Natural History Museum is in Iro-dong, and the Kim Daejung Nobel Peace Prize Memorial Hall is in Manho-dong. The neighbor by land is Muan to the north, and across the Yeongsan River Estuary Dam is Yeongam.',
    ],
    facts: ['수 23', '넓은 유달동', '끝 남 유달동', '끝 서 유달동', '좁은 대성동', '끝 북 삼향동', '끝 동 부주동', '이웃 용당1동 7', '이웃구 무안군,영암군'],
    marks: [['고하도', '유달동'], ['목포근대역사관', '유달동'], ['목포역', '목원동'], ['목포자연사박물관', '이로동'], ['김대중노벨평화상기념관', '만호동']],
    zooms: [{ ko: '시내의 작은 동 여덟 곳', en: 'the eight smaller neighborhoods in the city center', of: ['대성동', '동명동', '만호동', '목원동', '산정동', '삼학동', '연동', '용당2동'] }],
  },
  {
    id: 'kr:sgg:12190',   // 광양시
    ko: [
      '광양시는 읍 한 곳과 면 여섯 곳, 동 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 진상면이고, 가장 작은 곳은 광영동이에요. 맨 북쪽은 다압면, 맨 남쪽은 골약동, 맨 동쪽은 진월면, 맨 서쪽은 봉강면이에요. 옥곡면은 둘레의 읍·면·동 여섯 곳과 맞닿아 있어요.',
      '봄이면 매화가 가득 피는 광양매화마을은 다압면에 있어요. 쇠를 만드는 큰 공장 광양제철소는 금호동이에요. 백운산자연휴양림과 절 중흥사는 옥룡면, 망덕포구는 진월면이에요. 전남도립미술관은 광양읍, 광양시청은 중마동에서 찾아요.',
    ],
    en: [
      'Gwangyang is made up of one town, six townships and five neighborhoods. The largest area is Jinsang-myeon, and the smallest is Gwangyeong-dong. The northernmost is Daap-myeon, the southernmost is Goryak-dong, the easternmost is Jinwol-myeon, and the westernmost is Bonggang-myeon. Okgok-myeon touches six areas around it.',
      'Gwangyang Maehwa Village, full of plum blossoms in spring, is in Daap-myeon. Gwangyang Steelworks, a huge factory that makes steel, is in Geumho-dong. Baegunsan Recreational Forest and Jungheungsa Temple are in Ongnyong-myeon, and Mangdeok Port is in Jinwol-myeon. The Jeonnam Museum of Art is in Gwangyang-eup, and Gwangyang City Hall is in Jungma-dong.',
    ],
    facts: ['수 12', '넓은 진상면', '좁은 광영동', '끝 북 다압면', '끝 남 골약동', '끝 동 진월면', '끝 서 봉강면', '이웃 옥곡면 6'],
    marks: [['광양매화마을', '다압면'], ['광양제철소', '금호동'], ['백운산자연휴양림', '옥룡면'], ['중흥사', '옥룡면'], ['망덕포구', '진월면'], ['전남도립미술관', '광양읍'], ['광양시청', '중마동']],
  },
  {
    id: 'kr:sgg:12170',   // 나주시
    ko: [
      '나주시는 읍 한 곳과 면 열두 곳, 동 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 다도면이고, 가장 작은 곳은 송월동이에요. 맨 북쪽은 문평면, 맨 동쪽은 남평읍이고, 동강면은 맨 남쪽이면서 맨 서쪽이에요. 금천면은 둘레의 면과 동 여덟 곳과 맞닿아 있어요.',
      '옛 무덤에서 나온 물건을 보여 주는 국립나주박물관은 반남면에 있어요. 새로 만든 도시인 빛가람동에는 한국전력공사와 빛가람호수공원이 있어요. 산속의 절 불회사는 다도면, 나주의 이름난 과일을 알려 주는 나주배박물관은 금천면, 나주시청은 송월동에서 찾아요.',
    ],
    en: [
      'Naju is made up of one town, twelve townships and seven neighborhoods. The largest area is Dado-myeon, and the smallest is Songwol-dong. The northernmost is Munpyeong-myeon, the easternmost is Nampyeong-eup, and Donggang-myeon is both the southernmost and the westernmost. Geumcheon-myeon touches eight areas around it.',
      'Naju National Museum, which shows things found in old tombs, is in Bannam-myeon. Bitgaram-dong, a newly built city, has the head office of KEPCO, the electric power company, and Bitgaram Lake Park. The mountain temple Bulhoesa is in Dado-myeon, the Naju Pear Museum, about Naju\'s famous fruit, is in Geumcheon-myeon, and Naju City Hall is in Songwol-dong.',
    ],
    facts: ['수 20', '넓은 다도면', '좁은 송월동', '끝 북 문평면', '끝 동 남평읍', '끝 남 동강면', '끝 서 동강면', '이웃 금천면 8'],
    marks: [['국립나주박물관', '반남면'], ['한국전력공사', '빛가람동'], ['빛가람호수공원', '빛가람동'], ['불회사', '다도면'], ['나주배박물관', '금천면'], ['나주시청', '송월동']],
  },
  {
    id: 'kr:sgg:12150',   // 순천시
    ko: [
      '순천시는 읍 한 곳과 면 열 곳, 동 열세 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 송광면이고, 가장 작은 곳은 중앙동이에요. 맨 북쪽은 황전면, 맨 남쪽은 별량면, 맨 동쪽은 해룡면이에요. 승주읍은 둘레의 면과 동 여덟 곳과 맞닿아 있어요.',
      '큰 절 송광사는 송광면, 선암사는 승주읍에 있어요. 성안에 초가집이 모여 있는 낙안읍성은 낙안면이에요. 갈대밭과 갯벌이 펼쳐진 순천만습지는 도사동에서 찾아요. 남쪽은 바다이고, 북쪽은 구례군과 곡성군, 서쪽은 보성군과 화순군이에요.',
    ],
    en: [
      'Suncheon is made up of one town, ten townships and thirteen neighborhoods. The largest area is Songgwang-myeon at the western end, and the smallest is Jungang-dong. The northernmost is Hwangjeon-myeon, the southernmost is Byeollyang-myeon, and the easternmost is Haeryong-myeon. Seungju-eup touches eight areas around it.',
      'The large temple Songgwangsa is in Songgwang-myeon, and Seonamsa Temple is in Seungju-eup. Naganeupseong, a fortress with thatched houses inside its walls, is in Nagan-myeon. Suncheonman Wetland, with its reed fields and mudflats, is in Dosa-dong. The sea is to the south, Gurye and Gokseong are to the north, and Boseong and Hwasun are to the west.',
    ],
    facts: ['수 24', '넓은 송광면', '끝 서 송광면', '좁은 중앙동', '끝 북 황전면', '끝 남 별량면', '끝 동 해룡면', '이웃 승주읍 8', '이웃구 구례군,곡성군,보성군,화순군'],
    marks: [['송광사', '송광면'], ['선암사', '승주읍'], ['낙안읍성민속마을', '낙안면'], ['순천만습지', '도사동']],
    zooms: [{ ko: '시내의 동 열 곳', en: 'the ten neighborhoods in the city center', of: ['남제동', '덕연동', '매곡동', '왕조1동', '왕조2동', '장천동', '저전동', '조곡동', '중앙동', '풍덕동'] }],
  },
  {
    id: 'kr:sgg:12130',   // 여수시
    ko: [
      '여수시는 읍 한 곳과 면 여섯 곳, 동 스무 곳으로 이루어져 있고, 섬이 아주 많아요. 가장 넓은 곳은 돌산읍이고, 가장 작은 곳은 서강동이에요. 맨 북쪽은 율촌면, 맨 동쪽은 남면이고, 삼산면은 맨 남쪽이면서 맨 서쪽이에요. 땅으로 이어진 이웃은 순천시와 광양시예요.',
      '바닷가 절벽의 절 향일암은 돌산읍에 있어요. 먼바다의 섬 거문도는 삼산면이에요. 조선 수군의 큰 나무 건물 진남관은 충무동, 동백꽃이 피는 섬 오동도는 한려동, 흥국사는 삼일동, 여수공항은 율촌면에서 찾아요.',
    ],
    en: [
      'Yeosu is made up of one town, six townships and twenty neighborhoods, and it has a great many islands. The largest area is Dolsan-eup, and the smallest is Seogang-dong. The northernmost is Yulchon-myeon, the easternmost is Nam-myeon, and Samsan-myeon is both the southernmost and the westernmost. Its neighbors by land are Suncheon and Gwangyang.',
      'Hyangiram, a hermitage on a cliff by the sea, is in Dolsan-eup. The faraway island Geomundo is in Samsan-myeon. Jinnamgwan, a large wooden hall of the Joseon navy, is in Chungmu-dong, Odongdo, an island where camellias bloom, is in Hallyeo-dong, Heungguksa Temple is in Samil-dong, and Yeosu Airport is in Yulchon-myeon.',
    ],
    facts: ['수 27', '넓은 돌산읍', '좁은 서강동', '끝 북 율촌면', '끝 동 남면', '끝 남 삼산면', '끝 서 삼산면', '이웃구 순천시,광양시'],
    marks: [['향일암', '돌산읍'], ['거문도', '삼산면'], ['진남관', '충무동'], ['오동도', '한려동'], ['흥국사', '삼일동'], ['여수공항', '율촌면']],
    zooms: [{ ko: '시내 쪽의 동 열네 곳', en: 'the fourteen neighborhoods in the city center', of: ['광림동', '국동', '대교동', '동문동', '둔덕동', '만덕동', '문수동', '미평동', '서강동', '여서동', '월호동', '중앙동', '충무동', '한려동'] }, { ko: '서쪽의 동 네 곳', en: 'the four neighborhoods in the west', of: ['시전동', '쌍봉동', '여천동', '주삼동'] }],
  },
  {
    id: 'kr:sgg:12710',   // 담양군
    ko: [
      '담양군은 읍 한 곳과 면 열한 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 용면이고, 가장 작은 곳은 봉산면이에요. 맨 남쪽은 가사문학면, 맨 동쪽은 대덕면, 맨 서쪽은 대전면이에요. 담양읍은 둘레의 면 여섯 곳과 맞닿아 있어요.',
      '대나무 숲 죽녹원과 대나무로 만든 물건을 보여 주는 한국대나무박물관은 담양읍에 있어요. 산에 둘러싸인 큰 호수 담양호는 용면이에요. 조선 때의 정원 소쇄원과 한국가사문학관은 가사문학면이에요. 여름에 배롱나무꽃이 피는 명옥헌은 고서면에서 찾아요.',
    ],
    en: [
      'Damyang is made up of one town and eleven townships. The largest area is Yong-myeon at the northern end, and the smallest is Bongsan-myeon. The southernmost is Gasamunhak-myeon, the easternmost is Daedeok-myeon, and the westernmost is Daejeon-myeon. Damyang-eup touches six townships around it.',
      'Juknokwon, a bamboo forest, and the Korea Bamboo Museum, which shows things made of bamboo, are in Damyang-eup. Damyangho, a large lake surrounded by mountains, is in Yong-myeon. Soswaewon, a garden from the Joseon period, and the Korean Gasa Literature Museum are in Gasamunhak-myeon. Myeongokheon, a garden where crape myrtles bloom in summer, is in Goseo-myeon.',
    ],
    facts: ['수 12', '넓은 용면', '끝 북 용면', '좁은 봉산면', '끝 남 가사문학면', '끝 동 대덕면', '끝 서 대전면', '이웃 담양읍 6'],
    marks: [['죽녹원', '담양읍'], ['한국대나무박물관', '담양읍'], ['담양호', '용면'], ['소쇄원', '가사문학면'], ['한국가사문학관', '가사문학면'], ['명옥헌', '고서면']],
  },
  {
    id: 'kr:sgg:12720',   // 곡성군
    ko: [
      '곡성군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 동쪽의 죽곡면이고, 가장 작은 곳은 맨 북쪽의 옥과면이에요. 맨 남쪽은 목사동면, 맨 서쪽은 오산면이에요. 곡성읍은 둘레의 면 다섯 곳과 맞닿아 있어요.',
      '옛 기차를 타 볼 수 있는 섬진강기차마을은 오곡면에 있어요. 도림사와 곡성군청은 곡성읍이에요. 산속의 절 태안사는 죽곡면, 별을 보는 곡성섬진강천문대는 고달면, 전남과학대학교는 옥과면에서 찾아요. 북쪽은 전북특별자치도 남원시·순창군, 남쪽은 순천시와 맞닿아 있어요.',
    ],
    en: [
      'Gokseong is made up of one town and ten townships. The largest area is Jukgok-myeon at the eastern end, and the smallest is Okgwa-myeon at the northern end. The southernmost is Moksadong-myeon, and the westernmost is Osan-myeon. Gokseong-eup touches five townships around it.',
      'Seomjingang Train Village, where visitors can ride an old train, is in Ogok-myeon. Dorimsa Temple and the Gokseong county office are in Gokseong-eup. The mountain temple Taeansa is in Jukgok-myeon, Gokseong Seomjingang Observatory, a place to watch the stars, is in Godal-myeon, and Chunnam Techno University is in Okgwa-myeon. Gokseong touches Namwon and Sunchang in Jeonbuk to the north and Suncheon to the south.',
    ],
    facts: ['수 11', '넓은 죽곡면', '끝 동 죽곡면', '좁은 옥과면', '끝 북 옥과면', '끝 남 목사동면', '끝 서 오산면', '이웃 곡성읍 5', '이웃구 남원시,순창군,순천시'],
    marks: [['섬진강 기차마을', '오곡면'], ['도림사', '곡성읍'], ['곡성군청', '곡성읍'], ['태안사', '죽곡면'], ['곡성섬진강천문대', '고달면'], ['전남과학대학교', '옥과면']],
  },
  {
    id: 'kr:sgg:12730',   // 구례군
    ko: [
      '구례군은 읍 한 곳과 면 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 산동면이고, 가장 작은 곳은 용방면이에요. 간전면은 맨 남쪽이면서 맨 동쪽이고, 맨 서쪽은 구례읍이에요. 마산면은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '지리산 자락의 큰 절 화엄사는 마산면, 천은사는 광의면에 있어요. 봄에 노란 꽃이 피는 산수유 이야기를 담은 산수유문화관과 수락폭포는 산동면이에요. 옛 기와집 운조루는 토지면, 바위 벼랑의 암자 사성암은 문척면에서 찾아요.',
    ],
    en: [
      'Gurye is made up of one town and seven townships. The largest area is Sandong-myeon at the northern end, and the smallest is Yongbang-myeon. Ganjeon-myeon is both the southernmost and the easternmost, and the westernmost is Gurye-eup. Masan-myeon touches five areas around it.',
      'Hwaeomsa, a large temple at the foot of Jirisan Mountain, is in Masan-myeon, and Cheoneunsa Temple is in Gwangui-myeon. The Sansuyu Culture Hall, about a tree with yellow flowers in spring, and Surak Falls are in Sandong-myeon. Unjoru, an old tile-roofed house, is in Toji-myeon, and Saseongam, a hermitage on a rocky cliff, is in Muncheok-myeon.',
    ],
    facts: ['수 8', '넓은 산동면', '끝 북 산동면', '좁은 용방면', '끝 남 간전면', '끝 동 간전면', '끝 서 구례읍', '이웃 마산면 5'],
    marks: [['화엄사', '마산면'], ['천은사', '광의면'], ['산수유문화관', '산동면'], ['수락폭포', '산동면'], ['운조루', '토지면'], ['사성암', '문척면']],
  },
  {
    id: 'kr:sgg:12740',   // 고흥군
    ko: [
      '고흥군은 읍 두 곳과 면 열네 곳으로 이루어져 있고, 세 쪽이 바다로 둘러싸여 있어요. 땅으로 이어진 이웃은 북쪽의 보성군뿐이에요. 가장 넓은 곳은 포두면이고, 가장 작은 곳은 동일면이에요. 맨 북쪽은 동강면, 맨 남쪽은 도양읍, 맨 동쪽은 봉래면, 맨 서쪽은 금산면이에요.',
      '우리나라 로켓을 쏘아 올리는 나로우주센터는 봉래면에 있어요. 소록도와 녹동항은 도양읍, 다리로 이어진 큰 섬 거금도는 금산면이에요. 능가사는 점암면, 고흥분청문화박물관은 두원면에서 찾아요.',
    ],
    en: [
      'Goheung is made up of two towns and fourteen townships, and it has the sea on three sides. Its only neighbor by land is Boseong to the north. The largest area is Podu-myeon, and the smallest is Dongil-myeon. The northernmost is Donggang-myeon, the southernmost is Doyang-eup, the easternmost is Bongnae-myeon, and the westernmost is Geumsan-myeon.',
      'The Naro Space Center, where Korean rockets are launched, is in Bongnae-myeon. Sorokdo Island and Nokdong Port are in Doyang-eup, and Geogeumdo, a large island joined by a bridge, is in Geumsan-myeon. Neunggasa Temple is in Jeomam-myeon, and the Goheung Buncheong Ware Museum is in Duwon-myeon.',
    ],
    facts: ['수 16', '넓은 포두면', '좁은 동일면', '끝 북 동강면', '끝 남 도양읍', '끝 동 봉래면', '끝 서 금산면', '이웃구수 1', '이웃구 보성군'],
    marks: [['나로우주센터', '봉래면'], ['소록도', '도양읍'], ['녹동항', '도양읍'], ['거금도', '금산면'], ['능가사', '점암면'], ['고흥분청문화박물관', '두원면']],
    zooms: [{ ko: '남동쪽의 섬 두 면', en: 'the two townships on islands in the southeast', of: ['동일면', '봉래면'] }],
  },
  {
    id: 'kr:sgg:12750',   // 보성군
    ko: [
      '보성군은 읍 두 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 동쪽의 벌교읍이고, 가장 작은 곳은 미력면이에요. 맨 북쪽은 문덕면, 맨 남쪽은 회천면, 맨 서쪽은 웅치면이에요. 보성읍은 둘레의 면 다섯 곳과 맞닿아 있어요.',
      '녹차 밭이 언덕을 덮은 대한다원과 보성역은 보성읍에 있어요. 소설 \'태백산맥\'의 이야기를 담은 태백산맥문학관과 벌교역은 벌교읍이에요. 소나무가 늘어선 바닷가 율포솔밭해변은 회천면, 대원사는 문덕면에서 찾아요. 남쪽은 바다와 닿아 있어요.',
    ],
    en: [
      'Boseong is made up of two towns and ten townships. The largest area is Beolgyo-eup at the eastern end, and the smallest is Miryeok-myeon. The northernmost is Mundeok-myeon, the southernmost is Hoecheon-myeon, and the westernmost is Ungchi-myeon. Boseong-eup touches five townships around it.',
      'Daehan Dawon, where green tea fields cover the hills, and Boseong Station are in Boseong-eup. The Taebaek Mountain Range Literature Museum, about a famous novel, and Beolgyo Station are in Beolgyo-eup. Yulpo Solbat Beach, lined with pine trees, is in Hoecheon-myeon, and Daewonsa Temple is in Mundeok-myeon. Boseong meets the sea to the south.',
    ],
    facts: ['수 12', '넓은 벌교읍', '끝 동 벌교읍', '좁은 미력면', '끝 북 문덕면', '끝 남 회천면', '끝 서 웅치면', '이웃 보성읍 5'],
    marks: [['대한다원', '보성읍'], ['보성역', '보성읍'], ['태백산맥문학관', '벌교읍'], ['벌교역', '벌교읍'], ['율포솔밭해변', '회천면'], ['대원사', '문덕면']],
  },
  {
    id: 'kr:sgg:12760',   // 화순군
    ko: [
      '화순군은 읍 한 곳과 면 열두 곳으로 이루어져 있어요. 가장 넓은 곳은 이양면이고, 가장 작은 곳은 능주면이에요. 백아면은 맨 북쪽이면서 맨 동쪽이고, 맨 남쪽은 청풍면, 맨 서쪽은 도암면이에요. 한천면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '돌탑과 돌부처가 많은 절 운주사는 도암면에 있어요. 쌍봉사는 이양면, 능주역은 능주면이에요. 화순전남대학교병원과 화순역, 화순군청은 화순읍에서 찾아요. 북쪽은 담양군, 남쪽은 장흥군, 동쪽은 순천시와 맞닿아 있어요.',
    ],
    en: [
      'Hwasun is made up of one town and twelve townships. The largest area is Iyang-myeon, and the smallest is Neungju-myeon. Baega-myeon is both the northernmost and the easternmost, the southernmost is Cheongpung-myeon, and the westernmost is Doam-myeon. Hancheon-myeon touches six areas around it.',
      'Unjusa, a temple with many stone pagodas and stone Buddhas, is in Doam-myeon. Ssangbongsa Temple is in Iyang-myeon, and Neungju Station is in Neungju-myeon. Chonnam National University Hwasun Hospital, Hwasun Station and the Hwasun county office are in Hwasun-eup. Hwasun touches Damyang to the north, Jangheung to the south and Suncheon to the east.',
    ],
    facts: ['수 13', '넓은 이양면', '좁은 능주면', '끝 북 백아면', '끝 동 백아면', '끝 남 청풍면', '끝 서 도암면', '이웃 한천면 6', '이웃구 담양군,장흥군,순천시'],
    marks: [['운주사', '도암면'], ['쌍봉사', '이양면'], ['능주역', '능주면'], ['화순전남대학교병원', '화순읍'], ['화순역', '화순읍'], ['화순군청', '화순읍']],
  },
  {
    id: 'kr:sgg:12770',   // 장흥군
    ko: [
      '장흥군은 읍 세 곳과 면 일곱 곳으로 이루어져 있고, 남쪽은 바다와 닿아 있어요. 가장 넓은 곳은 유치면이고, 유치면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 회진면이에요. 맨 남쪽은 대덕읍, 맨 동쪽은 안양면이에요. 장흥읍은 둘레의 면 다섯 곳과 맞닿아 있어요.',
      '오래된 절 보림사는 유치면에 있어요. 서울에서 곧장 남쪽으로 내려오면 닿는 바닷가라는 정남진전망대는 관산읍이에요. 토요일마다 크게 서는 정남진장흥토요시장은 장흥읍, 별을 보는 정남진천문과학관은 용산면에서 찾아요.',
    ],
    en: [
      'Jangheung is made up of three towns and seven townships, and it meets the sea to the south. The largest area is Yuchi-myeon, which is both the northernmost and the westernmost. The smallest is Hoejin-myeon. The southernmost is Daedeok-eup, and the easternmost is Anyang-myeon. Jangheung-eup touches five townships around it.',
      'The old temple Borimsa is in Yuchi-myeon. Jeongnamjin Observatory, at a seaside place said to be straight south of Seoul, is in Gwansan-eup. Jeongnamjin Jangheung Saturday Market is in Jangheung-eup, and Jeongnamjin Astronomical Observatory, a place to watch the stars, is in Yongsan-myeon.',
    ],
    facts: ['수 10', '넓은 유치면', '끝 북 유치면', '끝 서 유치면', '좁은 회진면', '끝 남 대덕읍', '끝 동 안양면', '이웃 장흥읍 5'],
    marks: [['보림사', '유치면'], ['정남진전망대', '관산읍'], ['정남진장흥토요시장', '장흥읍'], ['정남진천문과학관', '용산면']],
  },
  {
    id: 'kr:sgg:12780',   // 강진군
    ko: [
      '강진군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 도암면이고, 가장 작은 곳은 맨 남쪽의 마량면이에요. 맨 북쪽은 옴천면, 맨 동쪽은 칠량면, 맨 서쪽은 성전면이에요. 군동면은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '조선의 학자 정약용이 머물며 책을 쓴 다산초당과 백련사는 도암면에 있어요. 고려청자박물관은 대구면, 시인 김영랑의 집인 영랑생가는 강진읍이에요. 돌로 쌓은 전라병영성과 하멜기념관은 병영면, 무위사는 성전면에서 찾아요.',
    ],
    en: [
      'Gangjin is made up of one town and ten townships. The largest area is Doam-myeon, and the smallest is Maryang-myeon at the southern end. The northernmost is Omcheon-myeon, the easternmost is Chillyang-myeon, and the westernmost is Seongjeon-myeon. Gundong-myeon touches five areas around it.',
      'Dasan Chodang, the house where the Joseon scholar Jeong Yakyong stayed and wrote books, and Baengnyeonsa Temple are in Doam-myeon. The Goryeo Celadon Museum is in Daegu-myeon, and the home of the poet Kim Yeongnang is in Gangjin-eup. Jeolla Byeongyeongseong, an old stone fortress, and the Hamel Memorial Hall are in Byeongyeong-myeon, and Muwisa Temple is in Seongjeon-myeon.',
    ],
    facts: ['수 11', '넓은 도암면', '좁은 마량면', '끝 남 마량면', '끝 북 옴천면', '끝 동 칠량면', '끝 서 성전면', '이웃 군동면 5'],
    marks: [['다산초당', '도암면'], ['백련사', '도암면'], ['고려청자박물관', '대구면'], ['영랑생가', '강진읍'], ['전라병영성', '병영면'], ['하멜기념관', '병영면'], ['무위사', '성전면']],
  },
  {
    id: 'kr:sgg:12790',   // 해남군
    ko: [
      '해남군은 읍 한 곳과 면 열세 곳으로 이루어져 있어요. 가장 넓은 곳은 산이면이고, 가장 작은 곳은 맨 동쪽의 북일면이에요. 화원면은 맨 북쪽이면서 맨 서쪽이고, 맨 남쪽은 송지면이에요. 삼산면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '한반도 땅의 남쪽 끝이라고 부르는 땅끝전망대와 바위산 아래의 절 미황사는 송지면에 있어요. 큰 절 대흥사는 삼산면, 시인 윤선도 집안의 옛집 녹우당은 해남읍이에요. 해남공룡박물관은 황산면, 이순신 장군이 명량에서 이긴 일을 새긴 명량대첩비는 문내면에서 찾아요.',
    ],
    en: [
      'Haenam is made up of one town and thirteen townships. The largest area is Sani-myeon, and the smallest is Bugil-myeon at the eastern end. Hwawon-myeon is both the northernmost and the westernmost, and the southernmost is Songji-myeon. Samsan-myeon touches six areas around it.',
      'Ttangkkeut Observatory, at the place called the southern end of the Korean mainland, and Mihwangsa, a temple below a rocky mountain, are in Songji-myeon. The large temple Daeheungsa is in Samsan-myeon, and Nogudang, the old family home of the poet Yun Seondo, is in Haenam-eup. The Haenam Dinosaur Museum is in Hwangsan-myeon, and the Myeongnyang Victory Monument, about Admiral Yi Sun-sin\'s victory, is in Munnae-myeon.',
    ],
    facts: ['수 14', '넓은 산이면', '좁은 북일면', '끝 동 북일면', '끝 북 화원면', '끝 서 화원면', '끝 남 송지면', '이웃 삼산면 6'],
    marks: [['땅끝전망대', '송지면'], ['미황사', '송지면'], ['대흥사', '삼산면'], ['해남공룡박물관', '황산면'], ['명량대첩비', '문내면']],
  },
  {
    id: 'kr:sgg:12800',   // 영암군
    ko: [
      '영암군은 읍 두 곳과 면 아홉 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 삼호읍이고, 가장 작은 곳은 덕진면이에요. 맨 북쪽은 신북면, 맨 남쪽은 미암면, 맨 동쪽은 금정면이에요. 덕진면은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '일본에 글을 전했다는 왕인 박사를 기리는 왕인박사유적지는 군서면에 있어요. 왕인이 배를 탔다고 전하는 옛 항구 상대포와 오래된 마을 구림마을, 월출산 자락의 절 도갑사도 군서면이에요. 영암군청은 영암읍에서 찾아요. 남쪽은 해남군과 강진군, 북쪽은 나주시와 맞닿아 있어요.',
    ],
    en: [
      'Yeongam is made up of two towns and nine townships. The largest area is Samho-eup at the western end, and the smallest is Deokjin-myeon. The northernmost is Sinbuk-myeon, the southernmost is Miam-myeon, and the easternmost is Geumjeong-myeon. Deokjin-myeon touches five areas around it.',
      'The Wang In Historic Site, which honors the scholar Wang In, said to have brought writing to Japan, is in Gunseo-myeon. Sangdaepo, the old port where Wang In is said to have boarded a ship, the old village of Gurim and Dogapsa, a temple at the foot of Wolchulsan Mountain, are in Gunseo-myeon too. The Yeongam county office is in Yeongam-eup. Yeongam touches Haenam and Gangjin to the south and Naju to the north.',
    ],
    facts: ['수 11', '넓은 삼호읍', '끝 서 삼호읍', '좁은 덕진면', '끝 북 신북면', '끝 남 미암면', '끝 동 금정면', '이웃 덕진면 5', '이웃구 해남군,강진군,나주시'],
    marks: [['왕인박사 유적지', '군서면'], ['상대포', '군서면'], ['도갑사', '군서면'], ['영암군청', '영암읍']],
  },
  {
    id: 'kr:sgg:12810',   // 무안군
    ko: [
      '무안군은 읍 세 곳과 면 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 해제면이고, 해제면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 망운면이에요. 일로읍은 맨 남쪽이면서 맨 동쪽이에요. 청계면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '비행기를 타는 무안국제공항은 망운면에 있어요. 기차가 서는 무안역은 무안읍이 아니라 몽탄면이고, 무안군청과 초당대학교는 무안읍이에요. 목포대학교는 이름과 달리 무안군 청계면에 있어요. 우리 차를 널리 알린 초의선사의 탄생지는 삼향읍에서 찾아요.',
    ],
    en: [
      'Muan is made up of three towns and six townships. The largest area is Haeje-myeon, which is both the northernmost and the westernmost. The smallest is Mangun-myeon. Illo-eup is both the southernmost and the easternmost. Cheonggye-myeon touches six areas around it.',
      'Muan International Airport is in Mangun-myeon. Muan Station is not in Muan-eup but in Mongtan-myeon, while the Muan county office and Chodang University are in Muan-eup. Despite its name, Mokpo National University is in Cheonggye-myeon, Muan. The birthplace of the monk Choui, who made Korean tea widely known, is in Samhyang-eup.',
    ],
    facts: ['수 9', '넓은 해제면', '끝 북 해제면', '끝 서 해제면', '좁은 망운면', '끝 남 일로읍', '끝 동 일로읍', '이웃 청계면 6'],
    marks: [['무안국제공항', '망운면'], ['무안역', '몽탄면'], ['무안군청', '무안읍'], ['초당대학교', '무안읍'], ['목포대학교', '청계면'], ['초의선사탄생지', '삼향읍']],
  },
  {
    id: 'kr:sgg:12820',   // 함평군
    ko: [
      '함평군은 읍 한 곳과 면 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 대동면이고, 가장 작은 곳은 엄다면이에요. 월야면은 맨 북쪽이면서 맨 동쪽이고, 맨 남쪽은 학교면, 맨 서쪽은 손불면이에요. 함평읍은 둘레의 면 다섯 곳과 맞닿아 있어요.',
      '봄마다 나비 축제가 열리는 함평엑스포공원과 돌머리해수욕장은 함평읍에 있어요. 함평자연생태공원은 대동면, 가을에 붉은 꽃무릇이 피는 용천사는 해보면에서 찾아요. 학교면은 학교가 있어서가 아니라 땅 이름이 학교인 면이에요.',
    ],
    en: [
      'Hampyeong is made up of one town and eight townships. The largest area is Daedong-myeon, and the smallest is Eomda-myeon. Worya-myeon is both the northernmost and the easternmost, the southernmost is Hakgyo-myeon, and the westernmost is Sonbul-myeon. Hampyeong-eup touches five townships around it.',
      'Hampyeong Expo Park, where a butterfly festival is held every spring, and Dolmeori Beach are in Hampyeong-eup. Hampyeong Natural Ecological Park is in Daedong-myeon, and Yongcheonsa, a temple with red spider lilies in autumn, is in Haebo-myeon. In Korean, the name Hakgyo-myeon sounds like the word for school, but it is just the name of the place.',
    ],
    facts: ['수 9', '넓은 대동면', '좁은 엄다면', '끝 북 월야면', '끝 동 월야면', '끝 남 학교면', '끝 서 손불면', '이웃 함평읍 5'],
    marks: [['함평엑스포공원', '함평읍'], ['돌머리해수욕장', '함평읍'], ['함평자연생태공원', '대동면'], ['용천사', '해보면']],
  },
  {
    id: 'kr:sgg:12830',   // 영광군
    ko: [
      '영광군은 읍 세 곳과 면 여덟 곳으로 이루어져 있고, 서쪽은 바다와 닿아 있어요. 가장 넓은 곳은 백수읍이고, 가장 작은 곳은 섬으로 된 낙월면이에요. 낙월면은 맨 서쪽이고, 맨 북쪽은 홍농읍, 맨 남쪽은 염산면, 맨 동쪽은 대마면이에요. 영광읍은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '가을에 꽃무릇이 피는 절 불갑사는 불갑면에 있어요. 굴비로 이름난 항구 법성포는 법성면이에요. 한빛원자력발전소와 가마미해수욕장은 홍농읍, 영산선학대학교는 백수읍, 먼바다의 섬 송이도는 낙월면에서 찾아요.',
    ],
    en: [
      'Yeonggwang is made up of three towns and eight townships, and it meets the sea to the west. The largest area is Baeksu-eup, and the smallest is Nagwol-myeon, which is made of islands. Nagwol-myeon is the westernmost, the northernmost is Hongnong-eup, the southernmost is Yeomsan-myeon, and the easternmost is Daema-myeon. Yeonggwang-eup touches six areas around it.',
      'Bulgapsa, a temple with red spider lilies in autumn, is in Bulgap-myeon. Beopseongpo, a port known for its dried yellow croaker, is in Beopseong-myeon. Hanbit Nuclear Power Plant and Gamami Beach are in Hongnong-eup, Youngsan University of Son Studies is in Baeksu-eup, and the faraway island Songido is in Nagwol-myeon.',
    ],
    facts: ['수 11', '넓은 백수읍', '좁은 낙월면', '끝 서 낙월면', '끝 북 홍농읍', '끝 남 염산면', '끝 동 대마면', '이웃 영광읍 6'],
    marks: [['불갑사', '불갑면'], ['한빛원자력발전소', '홍농읍'], ['가마미해수욕장', '홍농읍'], ['영산선학대학교', '백수읍'], ['송이도', '낙월면']],
  },
  {
    id: 'kr:sgg:12840',   // 장성군
    ko: [
      '장성군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 북하면이고, 북하면은 맨 북쪽이면서 맨 동쪽이에요. 가장 작은 곳은 남면이에요. 삼서면은 맨 남쪽이면서 맨 서쪽이에요. 장성읍은 둘레의 면 일곱 곳과 맞닿아 있어요.',
      '단풍이 고운 절 백양사는 북하면에 있어요. 세계유산인 필암서원과 홍길동테마파크는 황룡면이에요. 백양사역은 절이 있는 북하면이 아니라 북이면에 있고, 장성군청과 황룡강생태공원은 장성읍에서 찾아요.',
    ],
    en: [
      'Jangseong is made up of one town and ten townships. The largest area is Bukha-myeon, which is both the northernmost and the easternmost. The smallest is Nam-myeon. Samseo-myeon is both the southernmost and the westernmost. Jangseong-eup touches seven townships around it.',
      'Baegyangsa, a temple with beautiful autumn leaves, is in Bukha-myeon. Piram Seowon, a World Heritage Site, and Hong Gildong Theme Park are in Hwangnyong-myeon. Baegyangsa Station is not in Bukha-myeon, where the temple is, but in Bugi-myeon. The Jangseong county office and Hwangnyonggang Ecological Park are in Jangseong-eup.',
    ],
    facts: ['수 11', '넓은 북하면', '끝 북 북하면', '끝 동 북하면', '좁은 남면', '끝 남 삼서면', '끝 서 삼서면', '이웃 장성읍 7'],
    marks: [['백양사', '북하면'], ['필암서원', '황룡면'], ['홍길동 테마파크', '황룡면'], ['백양사역', '북이면'], ['장성군청', '장성읍'], ['황룡강생태공원', '장성읍']],
  },
  {
    id: 'kr:sgg:12850',   // 완도군
    ko: [
      '완도군은 섬으로만 이루어진 군이에요. 읍 세 곳과 면 아홉 곳이 여러 섬에 흩어져 있어요. 가장 넓은 곳은 완도읍이고, 가장 작은 곳은 생일면이에요. 맨 북쪽은 금당면, 맨 남쪽은 청산면, 맨 동쪽은 금일읍, 맨 서쪽은 노화읍이에요. 완도읍과 군외면은 같은 섬을 나누고 있어요.',
      '장보고가 바다를 지키던 청해진유적지와 완도타워, 완도군청은 완도읍에 있어요. 모래가 고운 명사십리해수욕장은 신지면, 완도수목원은 군외면이에요. 시인 윤선도가 정원을 가꾼 보길도는 보길면, 청산도는 청산면에서 찾아요.',
    ],
    en: [
      'Wando is a county made up only of islands. Its three towns and nine townships are spread over many islands. The largest area is Wando-eup, and the smallest is Saengil-myeon. The northernmost is Geumdang-myeon, the southernmost is Cheongsan-myeon, the easternmost is Geumil-eup, and the westernmost is Nohwa-eup. Wando-eup and Gunoe-myeon share the same island.',
      'The Cheonghaejin Historic Site, where Jang Bogo guarded the sea, Wando Tower and the Wando county office are in Wando-eup. Myeongsasimni Beach, with its fine sand, is in Sinji-myeon, and Wando Arboretum is in Gunoe-myeon. Bogildo, where the poet Yun Seondo made a garden, is in Bogil-myeon, and Cheongsando Island is in Cheongsan-myeon.',
    ],
    facts: ['수 12', '섬', '넓은 완도읍', '좁은 생일면', '끝 북 금당면', '끝 남 청산면', '끝 동 금일읍', '끝 서 노화읍', '맞붙음 완도읍 군외면', '이웃 완도읍 1'],
    marks: [['완도타워', '완도읍'], ['완도군청', '완도읍'], ['명사십리해수욕장', '신지면'], ['완도수목원', '군외면'], ['보길도', '보길면'], ['청산도', '청산면']],
    zooms: [{ ko: '완도읍과 그 둘레의 섬', en: 'Wando-eup and the islands around it', of: ['완도읍', '군외면', '고금면', '신지면', '약산면'] }, { ko: '남서쪽의 읍·면 세 곳', en: 'the three areas in the southwest', of: ['노화읍', '보길면', '소안면'] }],
  },
  {
    id: 'kr:sgg:12860',   // 진도군
    ko: [
      '진도군은 섬으로만 이루어진 군이에요. 읍 한 곳과 면 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 지산면이고, 가장 작은 곳은 진도읍이에요. 맨 북쪽은 군내면, 맨 동쪽은 고군면이에요. 여러 섬으로 된 조도면은 맨 남쪽이면서 맨 서쪽이에요. 진도읍은 둘레의 면 네 곳과 맞닿아 있어요.',
      '해남군과 이어지는 진도대교와 진도타워, 고려 때 몽골과 싸운 용장성은 군내면에 있어요. 화가의 집과 연못이 아름다운 운림산방은 의신면, 지는 해가 이름난 세방낙조전망대는 지산면이에요. 국립남도국악원은 임회면에서 찾아요.',
    ],
    en: [
      'Jindo is a county made up only of islands. It has one town and six townships. The largest area is Jisan-myeon, and the smallest is Jindo-eup. The northernmost is Gunnae-myeon, and the easternmost is Gogun-myeon. Jodo-myeon, made of many islands, is both the southernmost and the westernmost. Jindo-eup touches four townships around it.',
      'Jindo Bridge, which leads to Haenam, Jindo Tower and Yongjangseong, a fortress used in the fight against the Mongols in the Goryeo period, are in Gunnae-myeon. Ullimsanbang, a painter\'s house with a beautiful pond, is in Uisin-myeon, and Sebang Sunset Observatory is in Jisan-myeon. The National Namdo Gugak Center is in Imhoe-myeon.',
    ],
    facts: ['수 7', '섬', '넓은 지산면', '좁은 진도읍', '끝 북 군내면', '끝 동 고군면', '끝 남 조도면', '끝 서 조도면', '이웃 진도읍 4'],
    marks: [['진도타워', '군내면'], ['운림산방', '의신면'], ['세방낙조전망대', '지산면'], ['국립남도국악원', '임회면']],
  },
  {
    id: 'kr:sgg:12870',   // 신안군
    ko: [
      '신안군은 섬으로만 이루어진 군이에요. 읍 두 곳과 면 열두 곳이 저마다 다른 섬들을 맡고 있어요. 가장 넓은 곳은 안좌면이고, 가장 작은 곳은 팔금면이에요. 맨 북쪽은 임자면, 맨 동쪽은 압해읍이에요. 먼바다의 흑산면은 맨 남쪽이면서 맨 서쪽이에요.',
      '흑산도와 붉은 바위섬 홍도, 멀리 떨어진 가거도는 모두 흑산면에 있어요. 다리와 지붕을 보랏빛으로 칠해 이름난 반월도와 박지도는 안좌면, 소금 만드는 이야기를 담은 소금박물관은 증도면이에요. 임자도는 임자면, 신안군청은 압해읍에서 찾아요.',
    ],
    en: [
      'Sinan is a county made up only of islands. Its two towns and twelve townships each take care of different islands. The largest area is Anjwa-myeon, and the smallest is Palgeum-myeon. The northernmost is Imja-myeon, and the easternmost is Aphae-eup. Heuksan-myeon, far out at sea, is both the southernmost and the westernmost.',
      'Heuksando, the red rocky island Hongdo and faraway Gageodo are all in Heuksan-myeon. Banwoldo and Bakjido, known for their purple bridges and roofs, are in Anjwa-myeon, and the Salt Museum, about how salt is made, is in Jeungdo-myeon. Imjado Island is in Imja-myeon, and the Sinan county office is in Aphae-eup.',
    ],
    facts: ['수 14', '넓은 안좌면', '좁은 팔금면', '끝 북 임자면', '끝 동 압해읍', '끝 남 흑산면', '끝 서 흑산면'],
    marks: [['흑산도', '흑산면'], ['홍도', '흑산면'], ['가거도', '흑산면'], ['반월도', '안좌면'], ['박지도', '안좌면'], ['소금박물관', '증도면'], ['임자도', '임자면'], ['신안군청', '압해읍']],
    zooms: [{ ko: '가운데의 면 여섯 곳', en: 'the six townships in the middle', of: ['안좌면', '팔금면', '암태면', '하의면', '신의면', '장산면'] }, { ko: '북동쪽의 읍·면 네 곳', en: 'the four areas in the northeast', of: ['임자면', '지도읍', '증도면', '압해읍'] }],
  },
];
