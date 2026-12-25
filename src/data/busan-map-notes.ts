// 부산 16개 구·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시 '부산 대구 대전 울산 이어서'). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const BUSAN_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:26110',   // 부산 중구
    ko: [
      '중구는 부산 남쪽 바닷가에 있는 작은 구예요. 가장 넓은 동은 동쪽 바닷가를 따라 놓인 중앙동이고, 가장 작은 동은 동광동이에요. 맨 북쪽은 영주2동, 맨 남쪽은 남포동, 맨 서쪽은 보수동이에요.',
      '용두산공원과 부산타워, 국제시장은 광복동에 있고, 자갈치시장은 남포동에 있어요. 백산기념관은 동광동이고, 40계단은 중앙동과 동광동이 만나는 곳에 있어요. 동광동은 다른 동 다섯 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'Jung-gu is a small district on the southern coast of Busan. The largest neighborhood is Jungang-dong, which lies along the eastern shore, and the smallest is Donggwang-dong. The northernmost is Yeongju 2-dong, the southernmost is Nampo-dong, and the westernmost is Bosu-dong.',
      'Yongdusan Park, Busan Tower and Gukje Market are in Gwangbok-dong, and Jagalchi Market is in Nampo-dong. Baeksan Memorial Hall is in Donggwang-dong, and the 40-Step Stairway is where Jungang-dong and Donggwang-dong meet. Donggwang-dong touches five other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['넓은 중앙동', '끝 동 중앙동', '좁은 동광동', '끝 북 영주2동', '끝 남 남포동', '끝 서 보수동', '이웃 동광동 5'],
    marks: [['용두산공원', '광복동'], ['부산타워', '광복동'], ['국제시장', '광복동'], ['자갈치시장', '남포동'], ['40계단', '중앙동|동광동'], ['백산기념관', '동광동']],
  },
  {
    id: 'kr:sgg:26140',   // 부산 서구
    ko: [
      '서구는 남북으로 긴 구예요. 북쪽 끝의 서대신4동과 남쪽 끝의 암남동이 가장 넓어서, 두 동을 더하면 서구 땅의 절반이 넘어요. 가장 작은 동은 동대신1동이에요. 서대신동은 1동, 3동, 4동만 있고 서대신2동은 없어요.',
      '구덕운동장은 서대신4동, 부산대학교병원은 아미동에 있어요. 임시수도기념관과 동아대학교 석당박물관은 부민동이고, 바닷가의 암남공원은 암남동이에요.',
    ],
    en: [
      'Seo-gu is long from north to south. Seodaesin 4-dong at the northern end and Amnam-dong at the southern end are the largest, and together they make up more than half of Seo-gu. The smallest is Dongdaesin 1-dong. Seodaesin has only 1-dong, 3-dong and 4-dong, so there is no Seodaesin 2-dong.',
      'Gudeok Stadium is in Seodaesin 4-dong, and Pusan National University Hospital is in Ami-dong. The Provisional Capital Memorial Hall and the Seokdang Museum of Dong-A University are in Bumin-dong, and Amnam Park on the coast is in Amnam-dong.',
    ],
    facts: ['모양 세로', '끝 북 서대신4동', '끝 남 암남동', '넓은둘 서대신4동,암남동', '몫 0.50 서대신4동,암남동', '좁은 동대신1동', '이름 서대신1동,서대신3동,서대신4동', '없음 서대신2동'],
    marks: [['구덕운동장', '서대신4동'], ['부산대학교병원', '아미동'], ['임시수도기념관', '부민동'], ['석당박물관', '부민동'], ['암남공원', '암남동']],
  },
  {
    id: 'kr:sgg:26170',   // 부산 동구
    ko: [
      '동구는 부산 앞바다를 따라 남북으로 이어진 구예요. 가장 넓은 두 동은 범일5동과 초량3동이고, 가장 작은 동은 수정1동이에요. 맨 북쪽은 범일1동, 맨 남쪽은 초량3동, 맨 동쪽은 범일2동이에요.',
      '기차가 서는 부산역은 초량3동에 있어요. 부산진역은 이름만 보면 부산진구에 있을 것 같지만 동구 수정2동에 있어요. 조선통신사역사관은 범일2동, 증산공원은 범일1동에서 찾아요. 초량동은 1동, 2동, 3동, 6동만 있어서 번호가 이어지지 않아요.',
    ],
    en: [
      'Dong-gu stretches north and south along the sea in front of Busan. The two largest neighborhoods are Beomil 5-dong and Choryang 3-dong, and the smallest is Sujeong 1-dong. The northernmost is Beomil 1-dong, the southernmost is Choryang 3-dong, and the easternmost is Beomil 2-dong.',
      'Busan Station, where the trains stop, is in Choryang 3-dong. Busanjin Station sounds as if it should be in Busanjin-gu, but it is in Sujeong 2-dong in Dong-gu. The Joseon Tongsinsa History Museum is in Beomil 2-dong, and Jeungsan Park is in Beomil 1-dong. Choryang has only 1-dong, 2-dong, 3-dong and 6-dong, so the numbers skip.',
    ],
    facts: ['넓은둘 범일5동,초량3동', '좁은 수정1동', '끝 북 범일1동', '끝 남 초량3동', '끝 동 범일2동', '이름 초량1동,초량2동,초량3동,초량6동', '없음 초량4동', '없음 초량5동'],
    marks: [['부산역', '초량3동'], ['부산진역', '수정2동'], ['조선통신사역사관', '범일2동'], ['증산공원', '범일1동']],
  },
  {
    id: 'kr:sgg:26200',   // 부산 영도구
    ko: [
      '영도구는 영도라는 섬에 자리 잡은 구예요. 가장 넓은 동은 남쪽 끝의 동삼2동이고, 그다음은 동삼1동이에요. 두 동을 더하면 영도구 땅의 절반쯤 돼요. 가장 작은 동은 영선1동이고, 맨 북쪽은 청학1동이에요.',
      '바닷가 절벽으로 이름난 태종대는 동삼2동에 있어요. 한국해양대학교와 동삼동패총전시관도 동삼2동이고, 국립해양박물관은 동삼1동이에요. 흰여울문화마을은 서쪽 바닷가의 영선2동에서 찾아요.',
    ],
    en: [
      'Yeongdo-gu sits on an island called Yeongdo. The largest neighborhood is Dongsam 2-dong at the southern end, and the next is Dongsam 1-dong. Together they make up about half of Yeongdo-gu. The smallest is Yeongseon 1-dong, and the northernmost is Cheonghak 1-dong.',
      'Taejongdae, famous for its sea cliffs, is in Dongsam 2-dong. National Korea Maritime and Ocean University and the Dongsam-dong Shell Mound Museum are also in Dongsam 2-dong, and the Korea National Maritime Museum is in Dongsam 1-dong. Huinnyeoul Culture Village is in Yeongseon 2-dong on the western shore.',
    ],
    facts: ['넓은둘 동삼2동,동삼1동', '몫 0.48 동삼1동,동삼2동', '끝 남 동삼2동', '좁은 영선1동', '끝 북 청학1동'],
    marks: [['태종대', '동삼2동'], ['한국해양대학교', '동삼2동'], ['동삼동패총전시관', '동삼2동'], ['국립해양박물관', '동삼1동'], ['흰여울문화마을', '영선2동']],
  },
  {
    id: 'kr:sgg:26230',   // 부산 부산진구
    ko: [
      '부산진구는 부산 한가운데쯤에 있고, 동이 스무 곳이나 돼요. 가장 넓은 동은 북쪽 끝의 초읍동이고, 가장 작은 동은 개금1동이에요. 부암1동은 다른 동 일곱 곳과 맞닿아 있어서 외우는 시작점으로 삼기 좋아요.',
      '부산어린이대공원과 삼광사는 초읍동, 국립부산국악원은 연지동에 있어요. 부산시민공원은 연지동과 부전1동에 걸쳐 있고, 부전시장은 부전1동이에요. 동의대학교는 가야제1동에 있어요. 이 동은 이름에 \'제\'가 들어가고, 옆의 가야2동에는 들어가지 않아요.',
    ],
    en: [
      'Busanjin-gu is near the middle of Busan and has as many as twenty neighborhoods. The largest is Choeup-dong at the northern end, and the smallest is Gaegeum 1-dong. Buam 1-dong touches seven other neighborhoods, so it is a good place to start learning the map.',
      'Busan Children\'s Grand Park and Samgwangsa Temple are in Choeup-dong, and the Busan National Gugak Center is in Yeonji-dong. Busan Citizens Park lies across Yeonji-dong and Bujeon 1-dong, and Bujeon Market is in Bujeon 1-dong. Dong-eui University is in Gayaje 1-dong. This name has an extra "je" in it, while Gaya 2-dong next to it does not.',
    ],
    facts: ['수 20', '넓은 초읍동', '끝 북 초읍동', '좁은 개금1동', '이웃 부암1동 7', '맞붙음 가야제1동 가야2동'],
    marks: [['부산어린이대공원', '초읍동'], ['삼광사', '초읍동'], ['국립부산국악원', '연지동'], ['부산시민공원', '연지동,부전1동'], ['부전시장', '부전1동'], ['동의대학교', '가야제1동']],
  },
  {
    id: 'kr:sgg:26260',   // 부산 동래구
    ko: [
      '동래구에서 가장 넓은 동은 온천2동이고, 가장 작은 동은 사직1동이에요. 맨 북쪽은 온천1동, 맨 동쪽은 안락2동, 맨 서쪽은 사직2동이에요. 가운데의 명륜동은 다른 동 일곱 곳과 맞닿아 있어요.',
      '사직야구장과 사직실내체육관은 사직2동에 모여 있어요. 금강공원과 부산해양자연사박물관은 온천1동이에요. 옛 동래의 모습을 볼 수 있는 복천박물관은 복산동, 동래향교는 명륜동에 있고, 동래읍성 자리는 명륜동과 복산동에 걸쳐 있어요.',
    ],
    en: [
      'The largest neighborhood in Dongnae-gu is Oncheon 2-dong, and the smallest is Sajik 1-dong. The northernmost is Oncheon 1-dong, the easternmost is Allak 2-dong, and the westernmost is Sajik 2-dong. Myeongnyun-dong in the middle touches seven other neighborhoods.',
      'Sajik Baseball Stadium and Sajik Arena are together in Sajik 2-dong. Geumgang Park and the Busan Marine Natural History Museum are in Oncheon 1-dong. Bokcheon Museum, where you can see what old Dongnae was like, is in Boksan-dong, and Dongnae Hyanggyo, an old school, is in Myeongnyun-dong. The site of Dongnaeeupseong Fortress lies across Myeongnyun-dong and Boksan-dong.',
    ],
    facts: ['넓은 온천2동', '좁은 사직1동', '끝 북 온천1동', '끝 동 안락2동', '끝 서 사직2동', '이웃 명륜동 7'],
    marks: [['사직야구장', '사직2동'], ['사직실내체육관', '사직2동'], ['금강공원', '온천1동'], ['부산해양자연사박물관', '온천1동'], ['복천박물관', '복산동'], ['동래향교', '명륜동'], ['동래읍성', '명륜동,복산동']],
  },
  {
    id: 'kr:sgg:26290',   // 부산 남구
    ko: [
      '남구에서 가장 넓은 동은 북쪽 끝의 대연3동이고, 가장 작은 동은 감만2동이에요. 맨 남쪽은 용호4동, 맨 동쪽은 용호2동, 맨 서쪽은 문현2동이에요. 대연동은 1동과 3동부터 6동까지 있고, 대연2동은 없어요.',
      '유엔기념공원과 부산박물관, 부산문화회관은 모두 대연4동에 모여 있어요. 부경대학교 대연캠퍼스는 대연3동, 높은 건물이 있는 부산국제금융센터는 문현2동이에요. 바닷가의 이기대는 용호2동과 용호3동에 걸쳐 있어요.',
    ],
    en: [
      'The largest neighborhood in Nam-gu is Daeyeon 3-dong at the northern end, and the smallest is Gamman 2-dong. The southernmost is Yongho 4-dong, the easternmost is Yongho 2-dong, and the westernmost is Munhyeon 2-dong. Daeyeon has 1-dong and then 3-dong to 6-dong, so there is no Daeyeon 2-dong.',
      'The UN Memorial Cemetery, Busan Museum and the Busan Cultural Center are all in Daeyeon 4-dong. The Daeyeon Campus of Pukyong National University is in Daeyeon 3-dong, and the Busan International Finance Center, with its tall tower, is in Munhyeon 2-dong. Igidae on the coast lies across Yongho 2-dong and Yongho 3-dong.',
    ],
    facts: ['넓은 대연3동', '끝 북 대연3동', '좁은 감만2동', '끝 남 용호4동', '끝 동 용호2동', '끝 서 문현2동', '이름 대연1동,대연3동,대연4동,대연5동,대연6동', '없음 대연2동'],
    marks: [['유엔기념공원', '대연4동'], ['부산박물관', '대연4동'], ['부산문화회관', '대연4동'], ['부경대학교 대연캠퍼스', '대연3동'], ['부산국제금융센터', '문현2동'], ['이기대', '용호2동,용호3동']],
  },
  {
    id: 'kr:sgg:26320',   // 부산 북구
    ko: [
      '북구는 경상남도 양산시와 김해시에 맞닿아 있어요. 가장 넓은 동은 북쪽 끝의 금곡동이고, 가장 작은 동은 덕천3동이에요. 맨 동쪽은 만덕1동, 맨 서쪽은 구포2동, 맨 남쪽은 구포3동이에요.',
      '화명수목원은 화명2동, 부산어촌민속관은 화명3동에 있어요. 임진왜란 때 일본군이 쌓은 구포왜성 자리는 이름과 달리 덕천2동이에요. 바위에 부처를 새긴 석불사는 만덕1동에서 찾아요. 구포, 덕천, 만덕, 화명은 모두 1동부터 3동까지 있어요.',
    ],
    en: [
      'Buk-gu touches Yangsan and Gimhae in Gyeongsangnam-do. The largest neighborhood is Geumgok-dong at the northern end, and the smallest is Deokcheon 3-dong. The easternmost is Mandeok 1-dong, the westernmost is Gupo 2-dong, and the southernmost is Gupo 3-dong.',
      'Hwamyeong Arboretum is in Hwamyeong 2-dong, and the Busan Fishing Village Folk Museum is in Hwamyeong 3-dong. The site of Gupowaeseong, a fortress built by the Japanese army during the Imjin War, is not in Gupo but in Deokcheon 2-dong. Seokbulsa Temple, with Buddhas carved in the rock, is in Mandeok 1-dong. Gupo, Deokcheon, Mandeok and Hwamyeong each have 1-dong to 3-dong.',
    ],
    facts: ['이웃구 양산시,김해시', '넓은 금곡동', '끝 북 금곡동', '좁은 덕천3동', '끝 동 만덕1동', '끝 서 구포2동', '끝 남 구포3동', '번호 구포1동,구포2동,구포3동,덕천1동,덕천2동,덕천3동,만덕1동,만덕2동,만덕3동,화명1동,화명2동,화명3동'],
    marks: [['화명수목원', '화명2동'], ['부산어촌민속관', '화명3동'], ['구포왜성', '덕천2동'], ['석불사', '만덕1동']],
  },
  {
    id: 'kr:sgg:26350',   // 부산 해운대구
    ko: [
      '해운대구는 부산의 동쪽 바닷가에 있고, 기장군과 길게 맞닿아 있어요. 가장 넓은 동은 북쪽의 반송1동이고, 가장 작은 동은 좌1동이에요. 이름이 한 글자인 우동, 중동, 좌동은 모두 남쪽에 있어요. 맨 동쪽은 송정동이에요.',
      '영화의전당과 벡스코, 부산시립미술관은 우2동에 모여 있어요. 동백섬과 누리마루 APEC 하우스는 우1동, 엘시티는 중1동이에요. 해운대수목원은 북쪽의 반송1동, 옛 송정역은 송정동에서 찾아요. 좌4동은 다른 동 여덟 곳과 맞닿아 있어요.',
    ],
    en: [
      'Haeundae-gu is on the east coast of Busan and has a long border with Gijang-gun. The largest neighborhood is Bansong 1-dong in the north, and the smallest is Jwa 1-dong. U-dong, Jung-dong and Jwa-dong, whose names are one letter block each in Korean, are all in the south. The easternmost is Songjeong-dong.',
      'The Busan Cinema Center, BEXCO and the Busan Museum of Art are together in U 2-dong. Dongbaekseom and Nurimaru APEC House are in U 1-dong, and LCT, a group of very tall towers, is in Jung 1-dong. Haeundae Arboretum is in Bansong 1-dong in the north, and the old Songjeong Station is in Songjeong-dong. Jwa 4-dong touches eight other neighborhoods.',
    ],
    facts: ['닿음한곳 기장군 반송1동', '넓은 반송1동', '좁은 좌1동', '끝 동 송정동', '차례 북 중1동,반송1동', '이웃 좌4동 8'],
    marks: [['영화의전당', '우2동'], ['벡스코', '우2동'], ['부산시립미술관', '우2동'], ['동백섬', '우1동'], ['누리마루 APEC 하우스', '우1동'], ['엘시티', '중1동'], ['해운대수목원', '반송1동'], ['옛 송정역', '송정동']],
  },
  {
    id: 'kr:sgg:26380',   // 부산 사하구
    ko: [
      '사하구는 낙동강이 바다와 만나는 곳에 있어요. 가장 넓은 동은 서쪽 끝의 하단1동이고, 가장 작은 동은 괴정4동이에요. 맨 북쪽은 하단2동, 맨 남쪽은 다대1동, 맨 동쪽은 감천2동이에요. 신평1동은 다른 동 일곱 곳과 맞닿아 있어요.',
      '철새가 찾아오는 을숙도는 거의가 하단1동이고, 위쪽 일부만 하단2동이에요. 다대포해수욕장과 아미산전망대는 다대1동에 있어요. 감천문화마을은 감천2동, 동아대학교 승학캠퍼스는 하단2동에서 찾아요.',
    ],
    en: [
      'Saha-gu is where the Nakdonggang River meets the sea. The largest neighborhood is Hadan 1-dong at the western end, and the smallest is Goejeong 4-dong. The northernmost is Hadan 2-dong, the southernmost is Dadae 1-dong, and the easternmost is Gamcheon 2-dong. Sinpyeong 1-dong touches seven other neighborhoods.',
      'Eulsukdo, an island where migrating birds stop, is mostly in Hadan 1-dong, and only its upper part is in Hadan 2-dong. Dadaepo Beach and Amisan Observatory are in Dadae 1-dong. Gamcheon Culture Village is in Gamcheon 2-dong, and the Seunghak Campus of Dong-A University is in Hadan 2-dong.',
    ],
    facts: ['넓은 하단1동', '끝 서 하단1동', '좁은 괴정4동', '끝 북 하단2동', '끝 남 다대1동', '끝 동 감천2동', '이웃 신평1동 7'],
    marks: [['을숙도', '하단1동'], ['다대포해수욕장', '다대1동'], ['아미산전망대', '다대1동'], ['감천문화마을', '감천2동'], ['동아대학교 승학캠퍼스', '하단2동']],
  },
  {
    id: 'kr:sgg:26410',   // 부산 금정구
    ko: [
      '금정구는 부산의 북쪽 끝에 있고, 경상남도 양산시와 맞닿아 있어요. 가장 넓은 동은 맨 북쪽의 선두구동이고, 가장 작은 동은 서1동이에요. 서1동, 서2동, 서3동처럼 \'서\' 한 글자에 번호가 붙은 동이 남쪽에 모여 있어요.',
      '범어사와 부산종합버스터미널은 청룡노포동에 있어요. 부산대학교는 장전2동, 부산외국어대학교는 남산동, 부산가톨릭대학교는 부곡3동이에요. 맨 서쪽은 금정산 위의 금성동이고, 스포원파크는 선두구동에서 찾아요.',
    ],
    en: [
      'Geumjeong-gu is at the northern end of Busan and touches Yangsan in Gyeongsangnam-do. The largest neighborhood is Seondugu-dong, which is also the northernmost, and the smallest is Seo 1-dong. Seo 1-dong, Seo 2-dong and Seo 3-dong are together in the south.',
      'Beomeosa Temple and Busan Central Bus Terminal are in Cheongnyongnopo-dong. Pusan National University is in Jangjeon 2-dong, Busan University of Foreign Studies is in Namsan-dong, and the Catholic University of Pusan is in Bugok 3-dong. The westernmost is Geumseong-dong, up on Geumjeongsan Mountain, and Spo1 Park is in Seondugu-dong.',
    ],
    facts: ['이웃구 양산시', '넓은 선두구동', '끝 북 선두구동', '좁은 서1동', '끝 남 서2동', '이름 서1동,서2동,서3동', '끝 서 금성동'],
    marks: [['범어사', '청룡노포동'], ['부산종합버스터미널', '청룡노포동'], ['부산대학교', '장전2동'], ['부산외국어대학교', '남산동'], ['부산가톨릭대학교', '부곡3동'], ['스포원파크', '선두구동']],
  },
  {
    id: 'kr:sgg:26440',   // 부산 강서구
    ko: [
      '강서구는 부산의 서쪽 끝에 있고, 김해시와 길게 맞닿아 있어요. 동이 아홉 곳인데 저마다 넓은 편이에요. 가장 넓은 동은 서쪽 끝의 녹산동이고, 가장 작은 동은 명지2동이에요. 맨 북쪽은 대저1동, 맨 남쪽은 가덕도동이에요.',
      '김해국제공항은 이름에 김해가 들어 있지만 김해시가 아니라 강서구에 있고, 거의가 대저2동이에요. 대저생태공원과 강서체육공원은 대저1동, 맥도생태공원은 대저2동이에요. 자동차를 만드는 르노코리아 부산공장은 신호동, 연대봉은 가덕도동에서 찾아요.',
    ],
    en: [
      'Gangseo-gu is at the western end of Busan and has a long border with Gimhae. It has nine neighborhoods, and most of them are wide. The largest is Noksan-dong at the western end, and the smallest is Myeongji 2-dong. The northernmost is Daejeo 1-dong, and the southernmost is Gadeokdo-dong.',
      'Gimhae International Airport has Gimhae in its name, but it is in Gangseo-gu, not in Gimhae, and most of it is in Daejeo 2-dong. Daejeo Ecological Park and Gangseo Sports Park are in Daejeo 1-dong, and Maekdo Ecological Park is in Daejeo 2-dong. The Renault Korea Busan Plant, which makes cars, is in Sinho-dong, and Yeondaebong Peak is in Gadeokdo-dong.',
    ],
    facts: ['이웃구 김해시', '수 9', '넓은 녹산동', '끝 서 녹산동', '좁은 명지2동', '끝 북 대저1동', '끝 남 가덕도동'],
    marks: [['김해국제공항', '대저2동'], ['대저생태공원', '대저1동'], ['강서체육공원', '대저1동'], ['맥도생태공원', '대저2동'], ['르노코리아 부산공장', '신호동'], ['연대봉', '가덕도동']],
  },
  {
    id: 'kr:sgg:26470',   // 부산 연제구
    ko: [
      '연제구의 동 이름은 두 가지뿐이에요. 거제동이 네 곳, 연산동이 여덟 곳이에요. 거제동은 서쪽에, 연산동은 동쪽과 남쪽에 있어요. 연산동은 1동부터 9동까지 있는데 연산7동은 없어요. 가장 넓은 동은 거제2동, 가장 작은 동은 거제3동이에요.',
      '부산교육대학교는 거제1동, 부산의료원은 거제2동에 있어요. 오래된 절 마하사는 연산6동, 배산역은 연산3동에서 찾아요. 가운데의 연산4동은 다른 동 여섯 곳에 둘러싸여 있고, 다른 구와 맞닿지 않은 하나뿐인 동이에요.',
    ],
    en: [
      'The neighborhoods of Yeonje-gu have only two names. Four are called Geoje and eight are called Yeonsan. Geoje is in the west, and Yeonsan is in the east and south. The Yeonsan numbers go from 1 to 9, but there is no Yeonsan 7-dong. The largest is Geoje 2-dong, and the smallest is Geoje 3-dong.',
      'Busan National University of Education is in Geoje 1-dong, and Busan Medical Center is in Geoje 2-dong. Mahasa, an old temple, is in Yeonsan 6-dong, and Baesan Station is in Yeonsan 3-dong. Yeonsan 4-dong in the middle is surrounded by six other neighborhoods and is the only one that does not touch another district.',
    ],
    facts: ['번호 거제1동,거제2동,거제3동,거제4동,연산1동,연산2동,연산3동,연산4동,연산5동,연산6동,연산8동,연산9동', '수 12', '없음 연산7동', '넓은 거제2동', '좁은 거제3동', '이웃 연산4동 6', '안쪽 연산4동', '안쪽수 1'],
    marks: [['부산교육대학교', '거제1동'], ['부산의료원', '거제2동'], ['마하사', '연산6동'], ['배산역', '연산3동']],
  },
  {
    id: 'kr:sgg:26500',   // 부산 수영구
    ko: [
      '수영구는 동이 열 곳인 작은 구예요. 북쪽에 망미동과 수영동, 가운데에 광안동, 남쪽에 남천동이 있고, 동쪽 바닷가에는 민락동이 있어요. 가장 넓은 동은 망미1동이고, 가장 작은 동은 남천2동이에요.',
      '옛 수군의 자취가 남은 수영사적공원과 수영팔도시장은 수영동에 있어요. 공장 자리를 고쳐 만든 F1963은 망미2동이에요. 광안리해수욕장의 모래밭은 광안2동과 민락동 앞에 펼쳐져 있어요. 맨 남쪽은 남천1동이에요.',
    ],
    en: [
      'Suyeong-gu is a small district with ten neighborhoods. Mangmi and Suyeong-dong are in the north, Gwangan is in the middle, Namcheon is in the south, and Millak-dong is on the eastern shore. The largest is Mangmi 1-dong, and the smallest is Namcheon 2-dong.',
      'Suyeong Historic Park, with traces of the old navy, and Suyeong Paldo Market are in Suyeong-dong. F1963, a culture space made from an old factory, is in Mangmi 2-dong. The sand of Gwangalli Beach spreads out in front of Gwangan 2-dong and Millak-dong. The southernmost is Namcheon 1-dong.',
    ],
    facts: ['수 10', '평균북 남천,광안,망미', '끝 동 민락동', '넓은 망미1동', '좁은 남천2동', '끝 남 남천1동'],
    marks: [['수영사적공원', '수영동'], ['수영팔도시장', '수영동'], ['F1963', '망미2동']],
  },
  {
    id: 'kr:sgg:26530',   // 부산 사상구
    ko: [
      '사상구는 남북으로 긴 편이고, 강서구와 길게 맞닿아 있어요. 가장 넓은 동은 맨 북쪽의 삼락동이고, 가장 작은 동은 덕포1동이에요. 맨 남쪽은 엄궁동, 맨 동쪽은 모라3동이에요. 모라동은 1동과 3동만 있고 모라2동은 없어요.',
      '사상역과 신라대학교는 괘법동에 있어요. 괘법동은 다른 동 일곱 곳과 맞닿아서 외우는 시작점으로 삼기 좋아요. 동서대학교와 경남정보대학교는 주례2동에 나란히 있고, 운수사는 모라3동이에요.',
    ],
    en: [
      'Sasang-gu is rather long from north to south and has a long border with Gangseo-gu. The largest neighborhood is Samnak-dong, which is also the northernmost, and the smallest is Deokpo 1-dong. The southernmost is Eomgung-dong, and the easternmost is Mora 3-dong. There are Mora 1-dong and Mora 3-dong, but no Mora 2-dong.',
      'Sasang Station and Silla University are in Gwaebeop-dong. It touches seven other neighborhoods, so it is a good place to start learning the map. Dongseo University and Kyungnam College of Information and Technology are side by side in Jurye 2-dong, and Unsusa Temple is in Mora 3-dong.',
    ],
    facts: ['모양 세로', '이웃구 강서구', '넓은 삼락동', '끝 북 삼락동', '좁은 덕포1동', '끝 남 엄궁동', '끝 동 모라3동', '이름 모라1동,모라3동', '없음 모라2동', '이웃 괘법동 7'],
    marks: [['사상역', '괘법동'], ['신라대학교', '괘법동'], ['동서대학교', '주례2동'], ['경남정보대학교', '주례2동'], ['운수사', '모라3동']],
  },
  {
    id: 'kr:sgg:26710',   // 부산 기장군
    ko: [
      '기장군은 부산에서 하나뿐인 군이고, 읍 네 곳과 면 한 곳으로 이루어져 있어요. 가장 넓은 곳은 서쪽의 철마면이에요. 가장 작은 곳은 일광읍인데, 나머지 네 곳과 모두 맞닿아 있어요. 맨 북쪽의 장안읍은 울산 울주군과 이웃해요.',
      '바닷가 절 해동용궁사와 국립부산과학관, 기장시장은 기장읍에 있어요. 장안사와 임랑해수욕장은 장안읍, 정관박물관은 정관읍이에요. 달음산은 일광읍, 대나무가 우거진 아홉산숲은 철마면에서 찾아요.',
    ],
    en: [
      'Gijang-gun is the only county in Busan, and it is made up of four eup (towns) and one myeon (township). The largest is Cheolma-myeon in the west. The smallest is Ilgwang-eup, but it touches all four of the others. Jangan-eup, the northernmost, is next to Ulju-gun in Ulsan.',
      'Haedong Yonggungsa, a temple by the sea, the Busan National Science Museum and Gijang Market are in Gijang-eup. Jangansa Temple and Imnang Beach are in Jangan-eup, and Jeonggwan Museum is in Jeonggwan-eup. Dareumsan Mountain is in Ilgwang-eup, and Ahopsan Forest, full of bamboo, is in Cheolma-myeon.',
    ],
    facts: ['수 5', '번호 없음', '이름 기장읍,일광읍,장안읍,정관읍,철마면', '넓은 철마면', '끝 서 철마면', '좁은 일광읍', '이웃 일광읍 4', '끝 북 장안읍', '닿음 울주군 장안읍'],
    marks: [['해동용궁사', '기장읍'], ['국립부산과학관', '기장읍'], ['기장시장', '기장읍'], ['장안사', '장안읍'], ['임랑해수욕장', '장안읍'], ['정관박물관', '정관읍'], ['달음산', '일광읍'], ['아홉산숲', '철마면']],
  },
];
