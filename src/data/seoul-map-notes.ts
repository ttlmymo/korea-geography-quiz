// 서울 구 쪽의 '지도로 보는 ○○구' 글(2026-12-26, 사용자 승인 '서울 25개 구부터'): 동 지도 옆에 두고 함께 읽는 글이라, 지도에서 눈으로 볼 수 있는 것만 쓴다.
// - facts = 글이 말한 지도 사실. tests/unit/gu-map-notes.test.ts 가 앱과 같은 경계 자료로 하나씩 확인한다(자료 판이 바뀌어 어긋나면 시험이 멈춘다)
// - marks = '무엇이 어느 동에 있다'는 말. tools/check-dong-marks.mjs 가 OSM 의 자리를 원본 행정동 경계에 맞춰 본다(대조용 — 좌표는 사이트에 싣지 않는다)
// - 문장은 초등학교 4학년이 읽을 수 있게, 인구·평가는 쓰지 않는다. 한국어와 영어는 같은 뜻으로 함께 고친다
//
// facts 쓰는 법(동 이름은 '·'이 든 이름이 있어 쉼표로 나눈다):
//   수 17 · 넓은 A · 좁은 A,B(가장 좁은 동들) · 몫 0.33 A,B(구 넓이의 그 몫을 넘음) · 끝 북 A · 한강 A,B(물에 닿는 동 전부, 서쪽부터) · 한강 없음
//   닿음 성북구 A,B(그 구·시와 맞닿은 동 전부) · 닿음한곳 성북구 A(그 가운데 하나) · 안쪽 A(다른 구와 맞닿지 않음) · 이웃 A 7(맞닿은 동 수) · 이웃 A B,C(둘레의 동 전부)
//   차례 동 A,B,C(서쪽 → 동쪽) · 차례 북 A,B(남쪽 → 북쪽) · 법정동 신당동 A,B(그 법정동을 맡는 행정동 전부) · 법정동수 3 · 맡음 A 궁동,온수동(그 행정동이 맡는 법정동 전부)
//   이름 A,B,C(이 동이 있음) · 없음 A(행정동에 없는 이름) · 모양 세로|가로 · 서울 동많음|동적음|넓이작음(25개 구 가운데 첫째)
export interface MapNote { id: string; ko: string[]; en: string[]; facts: string[]; marks: [string, string][] }

export const MAP_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:11110',   // 종로구
    ko: [
      '종로구에서 가장 넓은 동은 북쪽의 평창동이에요. 이 동 하나가 구 넓이의 3분의 1이 넘어요. 반대로 남동쪽에는 창신동과 숭인동의 작은 동 다섯 개가 모여 있어요.',
      '궁궐은 구의 남쪽 절반에서 찾아요. 경복궁은 청운효자동, 창경궁과 종묘는 종로1·2·3·4가동에 있어요. 북촌한옥마을은 가회동, 동대문(흥인지문)은 종로5·6가동, 서울대학교병원은 이화동이에요. 종로1·2·3·4가동은 다른 동 일곱 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'The largest neighborhood of Jongno-gu is Pyeongchang-dong in the north. It alone takes up more than a third of the district. In the southeast, five small neighborhoods named Changsin and Sungin sit close together.',
      'Look for the palaces in the southern half. Gyeongbokgung Palace is in Cheongunhyoja-dong, and Changgyeonggung Palace and Jongmyo Shrine are in Jongno 1·2·3·4-ga-dong. Bukchon Hanok Village is in Gahoe-dong, Dongdaemun (Heunginjimun Gate) is in Jongno 5·6-ga-dong, and Seoul National University Hospital is in Ihwa-dong. Jongno 1·2·3·4-ga-dong touches seven other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['몫 0.33 평창동', '넓은 평창동', '끝 북 평창동', '이름 창신1동,창신2동,창신3동,숭인1동,숭인2동', '이웃 종로1·2·3·4가동 7'],
    marks: [['경복궁', '청운효자동'], ['창경궁', '종로1·2·3·4가동'], ['종묘', '종로1·2·3·4가동'], ['북촌한옥마을', '가회동'], ['흥인지문', '종로5·6가동'], ['서울대학교병원', '이화동']],
  },
  {
    id: 'kr:sgg:11140',   // 중구
    ko: [
      '중구는 서울의 25개 구 가운데 가장 작고, 옆으로 긴 모양이에요. 서쪽 끝은 중림동이고, 동쪽에는 작은 동이 촘촘히 모여 있어요. 동쪽의 신당동·다산동·약수동·청구동·신당5동·동화동은 법정동으로는 모두 신당동이에요.',
      '서울시청과 명동성당은 둘 다 명동에 있고, 덕수궁은 소공동이에요. 남대문시장은 회현동, 동대문디자인플라자는 광희동, 장충체육관은 장충동에서 찾아요. 가장 넓은 동은 남산 쪽의 필동이고, 동국대학교가 이 동에 있어요.',
    ],
    en: [
      'Jung-gu is the smallest of the 25 districts of Seoul, and it is long from west to east. Jungnim-dong is at the western end, and many small neighborhoods sit close together in the east. Sindang-dong, Dasan-dong, Yaksu-dong, Cheonggu-dong, Sindang 5-dong and Donghwa-dong in the east all share one legal neighborhood, Sindang-dong.',
      'Seoul City Hall and Myeongdong Cathedral are both in Myeong-dong, and Deoksugung Palace is in Sogong-dong. Namdaemun Market is in Hoehyeon-dong, Dongdaemun Design Plaza is in Gwanghui-dong, and Jangchung Arena is in Jangchung-dong. The largest neighborhood is Pil-dong, on the Namsan side, where Dongguk University is.',
    ],
    facts: ['서울 넓이작음', '모양 가로', '끝 서 중림동', '법정동 신당동 신당동,다산동,약수동,청구동,신당5동,동화동', '넓은 필동'],
    marks: [['서울특별시청', '명동'], ['명동성당', '명동'], ['덕수궁', '소공동'], ['남대문시장', '회현동'], ['동대문디자인플라자', '광희동'], ['장충체육관', '장충동'], ['동국대학교', '필동']],
  },
  {
    id: 'kr:sgg:11170',   // 용산구
    ko: [
      '용산구는 남쪽이 한강으로 둥글게 둘러싸여 있어요. 원효로2동·이촌2동·이촌1동·서빙고동·보광동·한남동, 여섯 동이 한강에 닿아요. 강 건너에는 영등포구·동작구·서초구·강남구가 있어요.',
      '지도 한가운데의 한강로동은 이름에 한강이 들어 있지만 한강에 닿지 않아요. 용산역이 이 동에 있어요. 국립중앙박물관은 서빙고동, 전쟁기념관은 남영동, 숙명여자대학교는 청파동, 이태원역은 이태원1동, 리움미술관은 한남동에서 찾아요.',
    ],
    en: [
      'The Hangang River curves around the south of Yongsan-gu. Six neighborhoods touch the river: Wonhyoro 2-dong, Ichon 2-dong, Ichon 1-dong, Seobinggo-dong, Bogwang-dong and Hannam-dong. Yeongdeungpo-gu, Dongjak-gu, Seocho-gu and Gangnam-gu are on the other side.',
      'Hangangno-dong, in the middle of the map, has the river in its name but does not touch it. Yongsan Station is in this neighborhood. The National Museum of Korea is in Seobinggo-dong, the War Memorial of Korea in Namyeong-dong, Sookmyung Women\'s University in Cheongpa-dong, Itaewon Station in Itaewon 1-dong, and the Leeum Museum of Art in Hannam-dong.',
    ],
    facts: ['한강 원효로2동,이촌2동,이촌1동,서빙고동,보광동,한남동', '이웃구 영등포구,동작구,서초구,강남구', '안쪽 한강로동'],
    marks: [['용산역', '한강로동'], ['국립중앙박물관', '서빙고동'], ['전쟁기념관', '남영동'], ['숙명여자대학교', '청파동'], ['이태원역', '이태원1동'], ['리움', '한남동']],
  },
  {
    id: 'kr:sgg:11380',   // 은평구
    ko: [
      '은평구는 북쪽의 진관동 하나가 구 넓이의 5분의 2쯤을 차지해요. 나머지 열다섯 동은 그 남쪽에 모여 있어요. 서쪽은 경기 고양시와 길게 맞닿고, 남서쪽 끝의 수색동과 증산동은 마포구와 맞닿아요.',
      '대조동은 다른 구와 맞닿지 않고 은평구의 다섯 동에 둘러싸여 있어요. 진관사와 은평역사한옥박물관, 구파발역은 진관동, 은평구청은 녹번동, 디지털미디어시티역은 증산동에서 찾아요. 은평구의 신사1동·신사2동은 강남구의 신사동과 이름이 같지만 다른 곳이에요.',
    ],
    en: [
      'Jingwan-dong in the north alone takes up about two fifths of Eunpyeong-gu. The other fifteen neighborhoods are gathered to the south of it. The west side runs along Goyang in Gyeonggi Province, and Susaek-dong and Jeungsan-dong at the southwestern end touch Mapo-gu.',
      'Daejo-dong does not touch any other district. Five neighborhoods of Eunpyeong-gu surround it. Jingwansa Temple, the Eunpyeong History & Hanok Museum and Gupabal Station are in Jingwan-dong, the district office is in Nokbeon-dong, and Digital Media City Station is in Jeungsan-dong. Sinsa 1-dong and Sinsa 2-dong here share a name with Sinsa-dong in Gangnam-gu, but they are different places.',
    ],
    facts: ['수 16', '몫 0.38 진관동', '넓은 진관동', '끝 북 진관동', '닿음 마포구 수색동,증산동', '이웃구 고양시 덕양구', '안쪽 대조동', '이웃 대조동 5', '이름 신사1동,신사2동'],
    marks: [['진관사', '진관동'], ['은평역사한옥박물관', '진관동'], ['구파발역', '진관동'], ['은평구청', '녹번동'], ['디지털미디어시티역', '증산동']],
  },
  {
    id: 'kr:sgg:11410',   // 서대문구
    ko: [
      '서대문구의 북쪽 끝은 홍은1동, 남쪽 끝은 신촌동이에요. 한가운데의 홍제1동은 여덟 동과 맞닿아 있어 지도를 외울 때 길잡이가 돼요. 서쪽에는 남가좌1동·남가좌2동·북가좌1동·북가좌2동이 모여 있어요.',
      '신촌동에는 연세대학교와 이화여자대학교의 땅이 대부분 들어 있어요. 독립문과 서대문형무소역사관은 천연동, 서대문구청과 서대문자연사박물관은 연희동, 명지대학교는 남가좌2동에서 찾아요. 홍제동은 1동부터 3동까지, 홍은동은 1동과 2동으로 나뉘어요.',
    ],
    en: [
      'The northern tip of Seodaemun-gu is Hongeun 1-dong and the southern tip is Sinchon-dong. Hongje 1-dong in the middle touches eight neighborhoods, so it is a good guide when you learn the map. Namgajwa 1-dong, Namgajwa 2-dong, Bukgajwa 1-dong and Bukgajwa 2-dong are gathered in the west.',
      'Most of the campuses of Yonsei University and Ewha Womans University are in Sinchon-dong. Dongnimmun (Independence Gate) and the Seodaemun Prison History Hall are in Cheonyeon-dong, the district office and the Seodaemun Museum of Natural History are in Yeonhui-dong, and Myongji University is in Namgajwa 2-dong. Hongje is divided into three neighborhoods and Hongeun into two.',
    ],
    facts: ['끝 북 홍은1동', '끝 남 신촌동', '이웃 홍제1동 8', '이름 남가좌1동,남가좌2동,북가좌1동,북가좌2동', '이름 홍제1동,홍제2동,홍제3동,홍은1동,홍은2동', '차례 동 북가좌1동,홍제1동', '차례 동 남가좌2동,홍제1동'],
    marks: [['연세대학교 신촌캠퍼스', '신촌동'], ['이화여자대학교', '신촌동'], ['독립문', '천연동'], ['서대문형무소역사관', '천연동'], ['서대문구청', '연희동'], ['서대문자연사박물관', '연희동'], ['명지대학교', '남가좌2동']],
  },
  {
    id: 'kr:sgg:11440',   // 마포구
    ko: [
      '마포구는 한강을 따라 옆으로 길게 놓여 있어요. 한강에 닿는 동은 서쪽부터 상암동·망원1동·합정동·서강동·신수동·용강동·도화동, 모두 일곱이에요. 번호가 붙은 동은 망원1동·망원2동·성산1동·성산2동뿐이에요.',
      '서울월드컵경기장은 상암동이 아니라 바로 옆 성산2동에 있어요. 하늘공원은 상암동, 절두산순교성지는 합정동이에요. 홍익대학교는 서강동에 있는데 홍대입구역은 서교동이고, 서강대학교는 서강동이 아니라 대흥동에 있어요.',
    ],
    en: [
      'Mapo-gu stretches from west to east along the Hangang River. Seven neighborhoods touch the river. From the west, they are Sangam-dong, Mangwon 1-dong, Hapjeong-dong, Seogang-dong, Sinsu-dong, Yonggang-dong and Dohwa-dong. Only four neighborhoods have numbers: Mangwon 1-dong, Mangwon 2-dong, Seongsan 1-dong and Seongsan 2-dong.',
      'Seoul World Cup Stadium is not in Sangam-dong but right next to it, in Seongsan 2-dong. Haneul Park is in Sangam-dong, and Jeoldusan Martyrs\' Shrine is in Hapjeong-dong. Hongik University is in Seogang-dong, but Hongik University Station is in Seogyo-dong. Sogang University is not in Seogang-dong but in Daeheung-dong.',
    ],
    facts: ['모양 가로', '한강 상암동,망원1동,합정동,서강동,신수동,용강동,도화동', '번호 망원1동,망원2동,성산1동,성산2동', '맞붙음 상암동 성산2동'],
    marks: [['서울월드컵경기장', '성산2동'], ['하늘공원', '상암동'], ['절두산순교성지', '합정동'], ['홍익대학교 서울캠퍼스', '서강동'], ['홍대입구', '서교동'], ['서강대학교', '대흥동']],
  },
  {
    id: 'kr:sgg:11590',   // 동작구
    ko: [
      '동작구는 옆으로 길고, 남쪽은 관악구, 동쪽은 서초구와 맞닿아요. 한강에 닿는 동은 서쪽부터 노량진1동·흑석동·사당2동 셋이에요. 가장 넓은 사당2동에는 국립서울현충원이 있어요.',
      '사당은 1동부터 5동까지, 상도는 1동부터 4동까지 있고, 노량진과 신대방은 둘씩이에요. 번호가 없는 동은 대방동과 흑석동뿐이에요. 노량진역은 노량진1동, 중앙대학교는 흑석동, 숭실대학교는 상도1동, 보라매공원은 신대방2동에서 찾아요. 구 이름과 같은 동작동은 법정동에만 있고, 행정동으로는 사당2동이 맡아요.',
    ],
    en: [
      'Dongjak-gu is long from west to east. It touches Gwanak-gu in the south and Seocho-gu in the east. Three neighborhoods touch the Hangang River. From the west, they are Noryangjin 1-dong, Heukseok-dong and Sadang 2-dong. Sadang 2-dong is the largest, and Seoul National Cemetery is there.',
      'Sadang has neighborhoods 1 to 5, Sangdo has 1 to 4, and Noryangjin and Sindaebang have two each. Only Daebang-dong and Heukseok-dong have no number. Noryangjin Station is in Noryangjin 1-dong, Chung-Ang University in Heukseok-dong, Soongsil University in Sangdo 1-dong, and Boramae Park in Sindaebang 2-dong. Dongjak-dong, which shares its name with the district, is only a legal neighborhood. The administrative neighborhood in charge of it is Sadang 2-dong.',
    ],
    facts: ['모양 가로', '수 15', '한강 노량진1동,흑석동,사당2동', '넓은 사당2동', '이웃구 관악구,서초구', '이름 사당1동,사당2동,사당3동,사당4동,사당5동,상도1동,상도2동,상도3동,상도4동,노량진1동,노량진2동,신대방1동,신대방2동,대방동,흑석동', '없음 동작동', '법정동 동작동 사당2동'],
    marks: [['국립서울현충원', '사당2동'], ['노량진', '노량진1동'], ['중앙대학교 서울캠퍼스', '흑석동'], ['숭실대학교', '상도1동'], ['보라매공원', '신대방2동']],
  },
  {
    id: 'kr:sgg:11650',   // 서초구
    ko: [
      '서초구는 남쪽의 동이 넓고 북쪽의 동이 작아요. 가장 넓은 내곡동과 양재1동·양재2동, 세 동을 합치면 구 넓이의 절반이 넘어요. 북쪽 한강 가에는 반포본동·반포2동·반포3동·잠원동이 서쪽부터 늘어서 있어요.',
      '반포와 방배는 둘 다 본동이 하나 있고 1동부터 4동까지 있어서 이름이 꼭 닮았어요. 예술의전당과 대법원은 서초3동, 국립중앙도서관과 고속터미널역은 반포4동, 세빛섬은 반포2동에 있어요. 조선 임금의 무덤인 헌인릉은 내곡동에서 찾아요.',
    ],
    en: [
      'In Seocho-gu, the neighborhoods in the south are large and those in the north are small. Naegok-dong, the largest, together with Yangjae 1-dong and Yangjae 2-dong makes up more than half of the district. Along the Hangang River in the north, Banpobon-dong, Banpo 2-dong, Banpo 3-dong and Jamwon-dong line up from the west.',
      'Banpo and Bangbae have matching names: each has a "bon-dong" (main neighborhood) and numbers 1 to 4. The Seoul Arts Center and the Supreme Court are in Seocho 3-dong, the National Library of Korea and Express Bus Terminal Station are in Banpo 4-dong, and Sebitseom is in Banpo 2-dong. Heonilleung, a group of royal tombs from the Joseon period, is in Naegok-dong.',
    ],
    facts: ['넓은 내곡동', '몫 0.5 내곡동,양재1동,양재2동', '한강 반포본동,반포2동,반포3동,잠원동', '이름 반포본동,반포1동,반포2동,반포3동,반포4동,방배본동,방배1동,방배2동,방배3동,방배4동'],
    marks: [['예술의 전당', '서초3동'], ['대법원', '서초3동'], ['국립중앙도서관', '반포4동'], ['고속터미널', '반포4동'], ['세빛섬', '반포2동'], ['헌인릉', '내곡동']],
  },
  {
    id: 'kr:sgg:11680',   // 강남구
    ko: [
      '강남구는 북서쪽에서 남동쪽으로 비스듬히 놓여 있어요. 한강에 닿는 동은 서쪽부터 신사동·압구정동·청담동·삼성1동이고, 반대쪽 끝의 세곡동은 경기 성남시와 맞닿아요.',
      '번호를 잘 보면 빠진 곳이 있어요. 대치동은 1동·2동·4동만 있고 3동이 없어요. 코엑스와 봉은사는 삼성1동, 국기원은 역삼1동, 가로수길은 신사동, 타워팰리스는 도곡2동에 있어요. 도산공원은 신사동과 맞닿은 압구정동에서 찾아요.',
    ],
    en: [
      'Gangnam-gu lies at a slant from northwest to southeast. Four neighborhoods touch the Hangang River. From the west, they are Sinsa-dong, Apgujeong-dong, Cheongdam-dong and Samseong 1-dong. At the opposite end, Segok-dong touches Seongnam in Gyeonggi Province.',
      'Look closely and you will find a missing number. Daechi has 1, 2 and 4, but no 3. COEX and Bongeunsa Temple are in Samseong 1-dong, Kukkiwon in Yeoksam 1-dong, Garosu-gil in Sinsa-dong, and Tower Palace in Dogok 2-dong. Dosan Park is in Apgujeong-dong, which touches Sinsa-dong.',
    ],
    facts: ['한강 신사동,압구정동,청담동,삼성1동', '끝 남 세곡동', '끝 동 세곡동', '닿음 성남시 수정구 세곡동', '이름 대치1동,대치2동,대치4동', '없음 대치3동', '맞붙음 압구정동 신사동'],
    marks: [['코엑스', '삼성1동'], ['봉은사', '삼성1동'], ['국기원', '역삼1동'], ['가로수길', '신사동'], ['타워팰리스', '도곡2동'], ['도산공원', '압구정동']],
  },
  {
    id: 'kr:sgg:11710',   // 송파구
    ko: [
      '송파구는 동이 27개로, 서울의 25개 구 가운데 가장 많아요. 한강에는 잠실2동·잠실3동·잠실4동·잠실6동과 풍납1동·풍납2동이 닿아요. 가장 넓은 동은 북동쪽의 오륜동이고, 올림픽공원이 이 동에 있어요.',
      '잠실동은 잠실본동과 2동·3동·4동·6동·7동으로 나뉘고 1동과 5동은 없어요. 롯데월드타워는 잠실6동, 잠실종합운동장은 잠실2동이고, 석촌호수는 잠실3동과 잠실6동에 걸쳐 있어요. 옛 무덤이 모여 있는 석촌동 고분군은 석촌동, 서울아산병원은 풍납2동에서 찾아요. 남쪽의 위례동은 경기 성남시·하남시와 맞닿아요.',
    ],
    en: [
      'Songpa-gu has 27 neighborhoods, the most of the 25 districts of Seoul. Jamsil 2-dong, Jamsil 3-dong, Jamsil 4-dong, Jamsil 6-dong, Pungnap 1-dong and Pungnap 2-dong touch the Hangang River. The largest neighborhood is Oryun-dong in the northeast, where Olympic Park is.',
      'Jamsil is divided into Jamsilbon-dong and numbers 2, 3, 4, 6 and 7. There is no 1 or 5. Lotte World Tower is in Jamsil 6-dong, Jamsil Sports Complex is in Jamsil 2-dong, and Seokchonhosu Lake lies across Jamsil 3-dong and Jamsil 6-dong. The Seokchon-dong Tombs, a group of ancient graves, are in Seokchon-dong, and Asan Medical Center is in Pungnap 2-dong. Wirye-dong in the south touches Seongnam and Hanam in Gyeonggi Province.',
    ],
    facts: ['수 27', '서울 동많음', '한강 잠실2동,잠실3동,잠실6동,잠실4동,풍납2동,풍납1동', '넓은 오륜동', '이름 잠실본동,잠실2동,잠실3동,잠실4동,잠실6동,잠실7동', '없음 잠실1동', '없음 잠실5동', '닿음한곳 성남시 수정구 위례동', '닿음한곳 하남시 위례동'],
    marks: [['올림픽공원', '오륜동'], ['롯데월드타워', '잠실6동'], ['서울종합운동장', '잠실2동'], ['석촌호수', '잠실3동'], ['석촌동 고분군', '석촌동'], ['서울아산병원', '풍납2동']],
  },
  {
    id: 'kr:sgg:11740',   // 강동구
    ko: [
      '강동구는 서쪽과 북쪽이 한강이에요. 천호2동·암사2동·암사3동·고덕1동·고덕2동·강일동, 여섯 동이 한강에 닿아요. 강 건너에는 광진구와 경기 구리시가 있고, 동쪽은 하남시와 맞닿아요.',
      '암사·천호·성내는 셋씩, 고덕·명일·둔촌·상일은 둘씩 나뉘어요. 상일동은 상일제1동·상일제2동처럼 이름에 ‘제’가 들어가요. 번호가 없는 길동은 일곱 동과 맞닿은 가운데 동이에요. 암사동 유적은 암사2동, 길동생태공원은 길동, 일자산 꼭대기는 둔촌2동에서 찾아요.',
    ],
    en: [
      'The Hangang River runs along the west and north of Gangdong-gu. Six neighborhoods touch it: Cheonho 2-dong, Amsa 2-dong, Amsa 3-dong, Godeok 1-dong, Godeok 2-dong and Gangil-dong. Across the river are Gwangjin-gu and Guri in Gyeonggi Province, and Hanam is to the east.',
      'Amsa, Cheonho and Seongnae are divided into three neighborhoods each, and Godeok, Myeongil, Dunchon and Sangil into two each. The two Sangil neighborhoods are written Sangilje 1-dong and Sangilje 2-dong. Gil-dong, which has no number, is in the middle and touches seven neighborhoods. The Amsa-dong prehistoric site is in Amsa 2-dong, Gildong Ecological Park is in Gil-dong, and the top of Iljasan Mountain is in Dunchon 2-dong.',
    ],
    facts: ['한강 천호2동,암사2동,암사3동,고덕1동,고덕2동,강일동', '이웃구 광진구,구리시,하남시', '이름 암사1동,암사2동,암사3동,천호1동,천호2동,천호3동,성내1동,성내2동,성내3동,고덕1동,고덕2동,명일1동,명일2동,둔촌1동,둔촌2동,상일제1동,상일제2동,강일동,길동', '수 19', '이웃 길동 7', '안쪽 길동'],
    marks: [['서울 암사동 유적', '암사2동'], ['길동생태공원', '길동'], ['일자산', '둔촌2동']],
  },
  {
    id: 'kr:sgg:11500',   // 강서구
    ko: [
      '강서구에서 가장 넓은 동은 서쪽 끝의 공항동이에요. 이름 그대로 김포국제공항이 있고, 구 넓이의 4분의 1이 넘어요. 공항동은 인천 계양구, 경기 부천시와도 맞닿아요. 한강 쪽에는 방화2동·방화3동·가양1동·가양2동·가양3동·염창동이 늘어서 있어요.',
      '남동쪽에는 화곡동이 모여 있어요. 화곡본동과 1동·2동·3동·4동·6동·8동이 있고, 5동과 7동은 없어요. 서울식물원과 겸재정선미술관은 가양1동, 허준박물관은 가양2동에 있어요. 양천향교는 양천구가 아니라 강서구 가양1동에서 찾아요.',
    ],
    en: [
      'The largest neighborhood of Gangseo-gu is Gonghang-dong at the western end. "Gonghang" means airport, and Gimpo International Airport is here. It takes up more than a quarter of the district and also touches Gyeyang-gu in Incheon and Bucheon in Gyeonggi Province. Along the Hangang River are Banghwa 2-dong, Banghwa 3-dong, Gayang 1-dong, Gayang 2-dong, Gayang 3-dong and Yeomchang-dong.',
      'The Hwagok neighborhoods are gathered in the southeast. There is Hwagokbon-dong and numbers 1, 2, 3, 4, 6 and 8, but no 5 or 7. Seoul Botanic Park and the Gyeomjae Jeong Seon Art Museum are in Gayang 1-dong, and the Heojun Museum is in Gayang 2-dong. Yangcheon Hyanggyo (an old Confucian school) is not in Yangcheon-gu but in Gayang 1-dong of Gangseo-gu.',
    ],
    facts: ['넓은 공항동', '몫 0.25 공항동', '끝 서 공항동', '닿음한곳 계양구 공항동', '닿음한곳 부천시 오정구 공항동', '한강 방화2동,방화3동,가양1동,가양2동,가양3동,염창동', '이름 화곡본동,화곡1동,화곡2동,화곡3동,화곡4동,화곡6동,화곡8동', '없음 화곡5동', '없음 화곡7동'],
    marks: [['김포국제공항', '공항동'], ['서울식물원', '가양1동'], ['겸재정선미술관', '가양1동'], ['허준박물관', '가양2동'], ['양천향교', '가양1동']],
  },
  {
    id: 'kr:sgg:11470',   // 양천구
    ko: [
      '양천구의 동 이름은 목동·신월동·신정동, 세 가지뿐이에요. 북동쪽에 목1동부터 목5동까지, 서쪽에 신월1동부터 신월7동까지 있어요. 신정동은 1동부터 7동까지 가운데 5동이 빠져 있어서, 모두 더하면 열여덟 동이에요.',
      '한강이 가까워 보이지만 양천구의 동은 한강에 닿지 않아요. 북쪽의 목2동과 한강 사이에 강서구 염창동이 있어요. 이대목동병원과 파리공원은 목5동, 목동운동장은 목1동, 서서울호수공원은 신월3동에서 찾아요. 신월3동과 신월7동은 경기 부천시와도 맞닿아요.',
    ],
    en: [
      'Yangcheon-gu uses only three names for its neighborhoods: Mok, Sinwol and Sinjeong. Mok 1-dong to Mok 5-dong are in the northeast, and Sinwol 1-dong to Sinwol 7-dong are in the west. Sinjeong goes from 1 to 7 but skips 5, so there are eighteen neighborhoods in all.',
      'The Hangang River looks close, but no neighborhood of Yangcheon-gu touches it. Yeomchang-dong of Gangseo-gu lies between Mok 2-dong in the north and the river. Ewha Womans University Mokdong Hospital and Paris Park are in Mok 5-dong, the Mokdong sports complex is in Mok 1-dong, and Seoseoul Lake Park is in Sinwol 3-dong. Sinwol 3-dong and Sinwol 7-dong also touch Bucheon in Gyeonggi Province.',
    ],
    facts: ['수 18', '이름 목1동,목2동,목3동,목4동,목5동,신월1동,신월2동,신월3동,신월4동,신월5동,신월6동,신월7동,신정1동,신정2동,신정3동,신정4동,신정6동,신정7동', '없음 신정5동', '한강 없음', '닿음한곳 강서구 목2동', '닿음 부천시 오정구 신월3동,신월7동'],
    marks: [['이대목동병원', '목5동'], ['파리공원', '목5동'], ['목동운동장', '목1동'], ['서서울호수공원', '신월3동']],
  },
  {
    id: 'kr:sgg:11530',   // 구로구
    ko: [
      '구로구는 옆으로 긴 모양이에요. 북쪽 끝은 신도림동, 서쪽 끝은 수궁동, 남쪽 끝은 항동이에요. 서쪽은 경기 부천시, 남쪽은 경기 광명시와 맞닿아요.',
      '동쪽에는 구로1동부터 구로5동까지, 가운데에는 개봉동 셋과 고척동 둘이 있어요. 수궁동이라는 이름의 법정동은 없고, 궁동과 온수동을 함께 맡는 행정동이에요. 고척스카이돔은 고척1동, 신도림역은 신도림동, 온수역은 수궁동, 푸른수목원과 성공회대학교는 항동에서 찾아요.',
    ],
    en: [
      'Guro-gu is long from west to east. Its northern tip is Sindorim-dong, its western tip is Sugung-dong, and its southern tip is Hang-dong. It touches Bucheon in the west and Gwangmyeong in the south, both in Gyeonggi Province.',
      'Guro 1-dong to Guro 5-dong are in the east, and three Gaebong and two Gocheok neighborhoods are in the middle. There is no legal neighborhood called Sugung-dong. It is an administrative neighborhood that covers two legal ones, Gung-dong and Onsu-dong. Gocheok Sky Dome is in Gocheok 1-dong, Sindorim Station in Sindorim-dong, Onsu Station in Sugung-dong, and Pureun Arboretum and Sungkonghoe University in Hang-dong.',
    ],
    facts: ['모양 가로', '끝 북 신도림동', '끝 서 수궁동', '끝 남 항동', '이웃구 부천시 소사구,부천시 원미구,광명시', '이름 구로1동,구로2동,구로3동,구로4동,구로5동,개봉1동,개봉2동,개봉3동,고척1동,고척2동', '맡음 수궁동 온수동,궁동'],
    marks: [['고척스카이돔', '고척1동'], ['신도림역', '신도림동'], ['온수역', '수궁동'], ['푸른수목원', '항동'], ['성공회대학교', '항동']],
  },
  {
    id: 'kr:sgg:11545',   // 금천구
    ko: [
      '금천구는 동이 열 개로, 서울의 25개 구 가운데 가장 적어요. 독산1동부터 독산4동까지, 시흥1동부터 시흥5동까지 있고, 번호가 없는 동은 가산동 하나예요. 가산동과 독산동은 북쪽, 시흥동은 남쪽이에요.',
      '가장 넓은 가산동에는 가산디지털단지역이 있어요. 시흥사거리는 시흥1동, 금천체육공원은 독산4동, 호압사는 시흥2동에서 찾아요. 서쪽은 경기 광명시, 남쪽은 안양시, 동쪽은 관악구와 맞닿아요. 시흥동은 경기 시흥시와 이름이 같지만 서울에 있는 동네예요.',
    ],
    en: [
      'Geumcheon-gu has ten neighborhoods, the fewest of the 25 districts of Seoul. There are Doksan 1-dong to Doksan 4-dong and Siheung 1-dong to Siheung 5-dong. Only Gasan-dong has no number. Gasan and Doksan are in the north, and Siheung is in the south.',
      'Gasan Digital Complex Station is in Gasan-dong, the largest neighborhood. Siheung Sageori (a large crossroads) is in Siheung 1-dong, Geumcheon Sports Park is in Doksan 4-dong, and Hoapsa Temple is in Siheung 2-dong. The district touches Gwangmyeong in the west and Anyang in the south, both in Gyeonggi Province, and Gwanak-gu in the east. Siheung here shares its name with the city of Siheung in Gyeonggi Province, but it is a neighborhood in Seoul.',
    ],
    facts: ['수 10', '서울 동적음', '이름 독산1동,독산2동,독산3동,독산4동,시흥1동,시흥2동,시흥3동,시흥4동,시흥5동,가산동', '넓은 가산동', '이웃구 광명시,안양시 만안구,관악구', '차례 북 시흥1동,독산1동', '차례 북 시흥4동,독산2동'],
    marks: [['가산디지털단지', '가산동'], ['시흥사거리', '시흥1동'], ['금천체육공원', '독산4동'], ['호압사', '시흥2동']],
  },
  {
    id: 'kr:sgg:11560',   // 영등포구
    ko: [
      '영등포구에서 가장 넓은 동은 한강의 섬 여의도로 된 여의동이에요. 국회의사당과 63빌딩, 여의도공원이 모두 여의동에 있어요. 한강에 닿는 동은 서쪽부터 양평2동·당산2동·여의동 셋이에요.',
      '남쪽의 신길동은 1동·3동·4동·5동·6동·7동으로 나뉘고 2동이 없어요. 그 가운데 신길4동은 구에서 가장 작은 동으로, 여섯 동에 둘러싸여 있어요. 타임스퀘어는 영등포동, 문래역은 문래동, 당산역은 당산2동, 영등포구청역은 당산1동에서 찾아요.',
    ],
    en: [
      'The largest neighborhood of Yeongdeungpo-gu is Yeoui-dong, made up of Yeouido, an island in the Hangang River. The National Assembly, the 63 Building and Yeouido Park are all in Yeoui-dong. Three neighborhoods touch the river. From the west, they are Yangpyeong 2-dong, Dangsan 2-dong and Yeoui-dong.',
      'Singil in the south is divided into numbers 1, 3, 4, 5, 6 and 7. There is no 2. Singil 4-dong is the smallest neighborhood of the district, and six others surround it. Times Square is in Yeongdeungpo-dong, Mullae Station in Mullae-dong, Dangsan Station in Dangsan 2-dong, and Yeongdeungpo-gu Office Station in Dangsan 1-dong.',
    ],
    facts: ['넓은 여의동', '맡음 여의동 여의도동', '한강 양평2동,당산2동,여의동', '이름 신길1동,신길3동,신길4동,신길5동,신길6동,신길7동', '없음 신길2동', '좁은 신길4동', '이웃 신길4동 6', '안쪽 신길4동'],
    marks: [['국회의사당', '여의동'], ['63빌딩', '여의동'], ['여의도공원', '여의동'], ['타임스퀘어', '영등포동'], ['문래', '문래동'], ['당산역', '당산2동'], ['영등포구청', '당산1동']],
  },
  {
    id: 'kr:sgg:11620',   // 관악구
    ko: [
      '관악구의 행정동은 21개인데 법정동은 봉천동·신림동·남현동 셋뿐이에요. 봉천동은 아홉 동이, 신림동은 열한 동이 나눠 맡아요. 그런데 번호가 붙은 동은 하나도 없고, 성현동·청룡동·난향동처럼 저마다 다른 이름을 써요.',
      '가장 넓은 동은 남쪽의 대학동이에요. 서울대학교가 대학동과 낙성대동에 걸쳐 있고, 대학동은 경기 과천시·안양시와도 맞닿아요. 낙성대공원은 낙성대동, 호림박물관은 미성동, 신림역은 신림동에서 찾아요. 신사동과 삼성동은 강남구에도 같은 이름이 있으니 헷갈리지 마세요.',
    ],
    en: [
      'Gwanak-gu has 21 administrative neighborhoods but only three legal ones: Bongcheon-dong, Sillim-dong and Namhyeon-dong. Nine neighborhoods share Bongcheon, and eleven share Sillim. Even so, none of them has a number. Each has its own name, such as Seonghyeon-dong, Cheongnyong-dong or Nanhyang-dong.',
      'The largest is Daehak-dong in the south. Seoul National University lies across Daehak-dong and Nakseongdae-dong, and Daehak-dong also touches Gwacheon and Anyang in Gyeonggi Province. Nakseongdae Park is in Nakseongdae-dong, the Horim Museum in Miseong-dong, and Sillim Station in Sillim-dong. Gangnam-gu also has the names Sinsa and Samseong, so take care not to mix them up.',
    ],
    facts: ['수 21', '법정동수 3', '법정동 봉천동 은천동,성현동,청룡동,보라매동,청림동,행운동,낙성대동,중앙동,인헌동', '법정동 신림동 서원동,신원동,서림동,난곡동,신사동,신림동,삼성동,난향동,조원동,대학동,미성동', '번호 없음', '넓은 대학동', '끝 남 대학동', '닿음한곳 과천시 대학동', '닿음한곳 안양시 만안구 대학동', '이름 신사동,삼성동'],
    marks: [['서울대학교 관악캠퍼스', '대학동'], ['낙성대공원', '낙성대동'], ['호림박물관', '미성동'], ['신림', '신림동']],
  },
  {
    id: 'kr:sgg:11200',   // 성동구
    ko: [
      '성동구에서 한강에 닿는 동은 서쪽부터 옥수동·성수1가1동·성수2가1동 셋이에요. 가장 넓은 동은 북동쪽의 용답동이고, 북쪽은 동대문구, 동쪽은 광진구와 맞닿아요.',
      '성수동은 성수1가1동·성수1가2동·성수2가1동·성수2가3동, 네 곳으로 나뉘어요. 성수2가2동은 없어요. 서울숲은 대부분 성수1가1동에, 성수역은 성수2가3동에 있어요. 한양대학교와 옛 돌다리인 살곶이다리는 사근동에서 찾아요. 왕십리역은 왕십리도선동이 아니라 행당1동에 있어요.',
    ],
    en: [
      'Three neighborhoods of Seongdong-gu touch the Hangang River. From the west, they are Oksu-dong, Seongsu 1-ga 1-dong and Seongsu 2-ga 1-dong. The largest neighborhood is Yongdap-dong in the northeast. The district touches Dongdaemun-gu in the north and Gwangjin-gu in the east.',
      'Seongsu is divided into four neighborhoods: Seongsu 1-ga 1-dong, Seongsu 1-ga 2-dong, Seongsu 2-ga 1-dong and Seongsu 2-ga 3-dong. There is no Seongsu 2-ga 2-dong. Most of Seoul Forest is in Seongsu 1-ga 1-dong, and Seongsu Station is in Seongsu 2-ga 3-dong. Hanyang University and Salgoji Bridge, an old stone bridge, are in Sageun-dong. Wangsimni Station is not in Wangsimnidoseon-dong but in Haengdang 1-dong.',
    ],
    facts: ['한강 옥수동,성수1가1동,성수2가1동', '넓은 용답동', '이웃구 동대문구,광진구', '이름 성수1가1동,성수1가2동,성수2가1동,성수2가3동,왕십리도선동', '없음 성수2가2동'],
    marks: [['서울숲', '성수1가1동'], ['성수', '성수2가3동'], ['한양대학교 서울캠퍼스', '사근동'], ['살곶이다리', '사근동'], ['왕십리역', '행당1동']],
  },
  {
    id: 'kr:sgg:11215',   // 광진구
    ko: [
      '광진구는 남쪽이 모두 한강이에요. 서쪽부터 자양4동·자양3동·자양2동·구의3동·광장동이 강을 따라 늘어서 있어요. 북쪽 끝은 중곡4동이고, 동쪽 끝은 광장동이에요.',
      '가운데의 능동은 둘레의 일곱 동과 맞닿고, 서울어린이대공원이 이 동에 있어요. 건국대학교는 화양동, 세종대학교는 군자동, 동서울종합터미널은 구의3동에서 찾아요. 중곡동과 자양동은 넷씩, 구의동은 셋으로 나뉘고, 능동·군자동·화양동·광장동은 번호가 없어요.',
    ],
    en: [
      'The whole southern side of Gwangjin-gu is the Hangang River. From the west, Jayang 4-dong, Jayang 3-dong, Jayang 2-dong, Guui 3-dong and Gwangjang-dong line up along it. Junggok 4-dong is the northern tip, and Gwangjang-dong is the eastern tip.',
      'Neung-dong in the middle touches seven neighborhoods, and Seoul Children\'s Grand Park is there. Konkuk University is in Hwayang-dong, Sejong University in Gunja-dong, and Dong Seoul Bus Terminal in Guui 3-dong. Junggok and Jayang are divided into four each and Guui into three. Neung-dong, Gunja-dong, Hwayang-dong and Gwangjang-dong have no number.',
    ],
    facts: ['한강 자양4동,자양3동,자양2동,구의3동,광장동', '끝 북 중곡4동', '끝 동 광장동', '이웃 능동 7', '안쪽 능동', '수 15', '이름 중곡1동,중곡2동,중곡3동,중곡4동,자양1동,자양2동,자양3동,자양4동,구의1동,구의2동,구의3동,능동,군자동,화양동,광장동'],
    marks: [['서울어린이대공원', '능동'], ['건국대학교 서울캠퍼스', '화양동'], ['세종대학교', '군자동'], ['동서울종합터미널', '구의3동']],
  },
  {
    id: 'kr:sgg:11230',   // 동대문구
    ko: [
      '동대문구의 동 이름은 대부분 짝을 이뤄요. 전농·답십리·장안·휘경·이문이 저마다 1동과 2동으로 나뉘고, 번호가 없는 동은 신설동·용두동·제기동·청량리동·회기동 다섯이에요. 서쪽 끝은 신설동, 북쪽 끝은 이문2동이에요.',
      '가운데의 전농1동은 여덟 동과 맞닿아요. 청량리역은 청량리동이 아니라 이 전농1동에 있어요. 서울시립대학교는 전농2동, 한국외국어대학교는 이문1동, 서울약령시장은 제기동, 세종대왕기념관은 청량리동에서 찾아요. 종로구와 맞닿은 동은 신설동 하나뿐이에요.',
    ],
    en: [
      'Most neighborhood names in Dongdaemun-gu come in pairs. Jeonnong, Dapsimni, Jangan, Hwigyeong and Imun each have a 1-dong and a 2-dong. Five have no number: Sinseol-dong, Yongdu-dong, Jegi-dong, Cheongnyangni-dong and Hoegi-dong. Sinseol-dong is the western tip, and Imun 2-dong is the northern tip.',
      'Jeonnong 1-dong in the middle touches eight neighborhoods. Cheongnyangni Station is not in Cheongnyangni-dong but here in Jeonnong 1-dong. The University of Seoul is in Jeonnong 2-dong, Hankuk University of Foreign Studies in Imun 1-dong, Seoul Yangnyeongsi Market (a herbal medicine market) in Jegi-dong, and the King Sejong Memorial Hall in Cheongnyangni-dong. Only Sinseol-dong touches Jongno-gu.',
    ],
    facts: ['수 15', '이름 전농1동,전농2동,답십리1동,답십리2동,장안1동,장안2동,휘경1동,휘경2동,이문1동,이문2동,신설동,용두동,제기동,청량리동,회기동', '끝 서 신설동', '끝 북 이문2동', '이웃 전농1동 8', '닿음 종로구 신설동'],
    marks: [['청량리역', '전농1동'], ['서울시립대학교', '전농2동'], ['한국외국어대학교', '이문1동'], ['서울약령시장', '제기동'], ['세종대왕기념관', '청량리동']],
  },
  {
    id: 'kr:sgg:11260',   // 중랑구
    ko: [
      '중랑구는 위아래로 긴 모양이고, 동쪽은 경기 구리시와 맞닿아요. 북쪽 끝은 신내1동, 남쪽 끝은 면목4동이에요. 가장 넓은 동은 동쪽의 망우본동이고, 망우역사문화공원이 이 동에 있어요.',
      '번호를 눈여겨보세요. 면목동은 면목본동과 2동·3·8동·4동·5동·7동으로 나뉘고, 1동과 6동은 없어요. 망우동은 망우본동과 망우3동뿐이에요. 망우역은 망우동이 아니라 상봉1동에 있어요. 서울의료원은 신내1동, 중랑구청은 신내2동, 용마폭포공원은 면목4동에서 찾아요.',
    ],
    en: [
      'Jungnang-gu is long from north to south, and its east side touches Guri in Gyeonggi Province. Sinnae 1-dong is the northern tip, and Myeonmok 4-dong is the southern tip. The largest neighborhood is Mangubon-dong in the east, where Mangu History and Culture Park is.',
      'Watch the numbers. Myeonmok is divided into Myeonmokbon-dong and 2, 3·8, 4, 5 and 7. There is no 1 or 6. Mangu has only Mangubon-dong and Mangu 3-dong. Mangu Station is not in a Mangu neighborhood but in Sangbong 1-dong. Seoul Medical Center is in Sinnae 1-dong, the district office in Sinnae 2-dong, and Yongma Falls Park in Myeonmok 4-dong.',
    ],
    facts: ['모양 세로', '이웃구 구리시', '끝 북 신내1동', '끝 남 면목4동', '넓은 망우본동', '이름 면목본동,면목2동,면목3·8동,면목4동,면목5동,면목7동,망우본동,망우3동', '없음 면목1동', '없음 면목6동', '없음 망우1동', '없음 망우2동'],
    marks: [['망우역사문화공원', '망우본동'], ['망우역', '상봉1동'], ['서울의료원', '신내1동'], ['중랑구청', '신내2동'], ['용마폭포공원', '면목4동']],
  },
  {
    id: 'kr:sgg:11290',   // 성북구
    ko: [
      '성북구는 옆으로 긴 모양이에요. 가장 넓은 정릉4동과 그다음으로 넓은 정릉3동이 북서쪽에 나란히 있어요. 동쪽 끝은 석관동, 남쪽 끝은 보문동이에요. 정릉4동은 경기 고양시와도 맞닿아요.',
      '정릉은 1동부터 4동까지, 장위는 1동부터 3동까지 있고, 돈암·길음·월곡은 둘씩이에요. 가운데의 돈암1동은 여섯 동과 맞닿아요. 고려대학교는 안암동, 성신여자대학교는 동선동, 국민대학교는 정릉3동에 있어요. 간송미술관과 길상사는 성북동, 조선 임금의 무덤인 의릉은 석관동에서 찾아요.',
    ],
    en: [
      'Seongbuk-gu is long from west to east. Jeongneung 4-dong, the largest neighborhood, and Jeongneung 3-dong, the second largest, sit side by side in the northwest. Seokgwan-dong is the eastern tip, and Bomun-dong is the southern tip. Jeongneung 4-dong also touches Goyang in Gyeonggi Province.',
      'Jeongneung has neighborhoods 1 to 4, Jangwi has 1 to 3, and Donam, Gireum and Wolgok have two each. Donam 1-dong in the middle touches six neighborhoods. Korea University is in Anam-dong, Sungshin Women\'s University in Dongseon-dong, and Kookmin University in Jeongneung 3-dong. The Kansong Art Museum and Gilsangsa Temple are in Seongbuk-dong, and Uireung, a royal tomb from the Joseon period, is in Seokgwan-dong.',
    ],
    facts: ['모양 가로', '넓은 정릉4동', '넓은둘 정릉4동,정릉3동', '맞붙음 정릉4동 정릉3동', '끝 동 석관동', '끝 남 보문동', '닿음 고양시 덕양구 정릉4동', '이웃 돈암1동 6', '이름 정릉1동,정릉2동,정릉3동,정릉4동,장위1동,장위2동,장위3동,돈암1동,돈암2동,길음1동,길음2동,월곡1동,월곡2동'],
    marks: [['고려대학교 서울캠퍼스', '안암동'], ['성신여자대학교', '동선동'], ['국민대학교', '정릉3동'], ['간송미술관', '성북동'], ['길상사', '성북동'], ['의릉', '석관동']],
  },
  {
    id: 'kr:sgg:11305',   // 강북구
    ko: [
      '강북구는 북서쪽의 우이동 하나가 구 넓이의 5분의 2를 넘어요. 나머지 열두 동은 동쪽과 남쪽에 모여 있어요. 우이동은 경기 고양시·양주시와도 맞닿고, 북한산우이역과 도선사가 이 동에 있어요.',
      '동 이름에 숨은 짝을 찾아보세요. 삼양동·송중동·송천동·삼각산동은 모두 법정동으로는 미아동이고, 인수동은 수유동이에요. 미아역은 미아동, 강북구청은 수유3동에 있어요. 북서울꿈의숲의 꿈의숲아트센터는 번3동에서 찾아요.',
    ],
    en: [
      'Ui-dong in the northwest alone takes up more than two fifths of Gangbuk-gu. The other twelve neighborhoods are gathered in the east and south. Ui-dong also touches Goyang and Yangju in Gyeonggi Province, and Bukhansan Ui Station and Doseonsa Temple are there.',
      'Look for the hidden links between the names. Samyang-dong, Songjung-dong, Songcheon-dong and Samgaksan-dong all belong to the legal neighborhood Mia-dong, and Insu-dong belongs to Suyu-dong. Mia Station is in Mia-dong, and the district office is in Suyu 3-dong. The Dream Forest Arts Center in Dream Forest park is in Beon 3-dong.',
    ],
    facts: ['수 13', '몫 0.4 우이동', '넓은 우이동', '닿음한곳 고양시 덕양구 우이동', '닿음 양주시 우이동', '법정동 미아동 삼양동,미아동,송중동,송천동,삼각산동', '맡음 인수동 수유동', '맡음 삼양동 미아동', '맡음 송중동 미아동', '맡음 송천동 미아동', '맡음 삼각산동 미아동'],
    marks: [['북한산우이역', '우이동'], ['도선사', '우이동'], ['미아', '미아동'], ['강북구청', '수유3동'], ['북서울 꿈의숲', '번3동']],
  },
  {
    id: 'kr:sgg:11320',   // 도봉구
    ko: [
      '도봉구는 위아래로 긴 모양이에요. 북쪽의 도봉1동 하나가 구 넓이의 5분의 2쯤을 차지하고, 경기 의정부시·양주시와 맞닿아요. 남쪽 끝은 창3동이에요.',
      '동 이름은 도봉·방학·쌍문·창, 네 가지뿐이에요. 도봉은 2동까지, 방학은 3동까지, 쌍문은 4동까지, 창은 5동까지 있어서 2·3·4·5로 외우면 열네 동이 모두 나와요. 둘리뮤지엄과 덕성여자대학교는 쌍문1동, 도봉산역은 도봉2동, 방학역은 방학1동, 연산군묘는 방학3동에서 찾아요.',
    ],
    en: [
      'Dobong-gu is long from north to south. Dobong 1-dong in the north alone takes up about two fifths of the district and touches Uijeongbu and Yangju in Gyeonggi Province. Chang 3-dong is the southern tip.',
      'There are only four names: Dobong, Banghak, Ssangmun and Chang. Dobong goes up to 2, Banghak to 3, Ssangmun to 4 and Chang to 5, so if you remember 2, 3, 4, 5, you have all fourteen neighborhoods. The Dooly Museum and Duksung Women\'s University are in Ssangmun 1-dong, Dobongsan Station is in Dobong 2-dong, Banghak Station is in Banghak 1-dong, and the Tomb of King Yeonsangun is in Banghak 3-dong.',
    ],
    facts: ['모양 세로', '수 14', '몫 0.38 도봉1동', '넓은 도봉1동', '끝 북 도봉1동', '닿음한곳 의정부시 도봉1동', '닿음 양주시 도봉1동', '끝 남 창3동', '이름 도봉1동,도봉2동,방학1동,방학2동,방학3동,쌍문1동,쌍문2동,쌍문3동,쌍문4동,창1동,창2동,창3동,창4동,창5동'],
    marks: [['둘리뮤지엄', '쌍문1동'], ['덕성여자대학교', '쌍문1동'], ['도봉산역', '도봉2동'], ['방학', '방학1동'], ['연산군묘', '방학3동']],
  },
  {
    id: 'kr:sgg:11350',   // 노원구
    ko: [
      '노원구는 위아래로 긴 모양이에요. 동쪽은 경기 남양주시, 북쪽은 의정부시와 맞닿아요. 가장 넓은 동은 남동쪽의 공릉2동이고, 태릉과 서울과학기술대학교가 이 동에 있어요.',
      '동 이름은 월계·공릉·하계·중계·상계, 다섯 가지예요. ‘계’로 끝나는 이름은 남쪽부터 월계, 하계, 중계, 상계 차례로 올라가요. 상계동은 번호가 10동까지 있지만 3·4동과 6·7동이 하나로 묶여 모두 여덟 동이에요. 노원역은 상계2동, 광운대학교는 월계1동, 북서울미술관은 중계2·3동에서 찾아요.',
    ],
    en: [
      'Nowon-gu is long from north to south. It touches Namyangju in the east and Uijeongbu in the north, both in Gyeonggi Province. The largest neighborhood is Gongneung 2-dong in the southeast, where the royal tomb Taereung and Seoul National University of Science and Technology are.',
      'There are five names: Wolgye, Gongneung, Hagye, Junggye and Sanggye. The names that end in "gye" go up the map in order: Wolgye, Hagye, Junggye and Sanggye. The Sanggye numbers go up to 10, but 3·4 and 6·7 are joined, so there are eight neighborhoods. Nowon Station is in Sanggye 2-dong, Kwangwoon University in Wolgye 1-dong, and the Buk-Seoul Museum of Art in Junggye 2·3-dong.',
    ],
    facts: ['모양 세로', '이웃구 남양주시,의정부시', '넓은 공릉2동', '이름 상계1동,상계2동,상계3·4동,상계5동,상계6·7동,상계8동,상계9동,상계10동', '평균북 월계,하계,중계,상계', '법정동수 5'],
    marks: [['서울 태릉', '공릉2동'], ['서울과학기술대학교', '공릉2동'], ['노원역', '상계2동'], ['광운대학교', '월계1동'], ['서울시립북서울미술관', '중계2·3동']],
  },
];

const byId = new Map(MAP_NOTES.map((n) => [n.id, n]));
/** 구 쪽의 지도 글. 없으면 빌드를 멈춘다(서울 25개 구는 모두 있어야 한다) */
export function mapNoteOf(id: string): MapNote {
  const n = byId.get(id);
  if (!n) throw new Error(`지도 글이 없는 곳: ${id}(src/data/seoul-map-notes.ts)`);
  return n;
}
