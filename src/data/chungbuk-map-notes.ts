// 충북 11개 시·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const CHUNGBUK_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:43111',   // 청주시 상당구
    ko: [
      '상당구는 청주시의 동남쪽이에요. 가장 넓은 곳은 미원면이고, 가장 작은 곳은 탑·대성동이에요. 미원면은 맨 북쪽이면서 맨 동쪽이고, 문의면은 맨 남쪽이면서 맨 서쪽이에요. 옛 대통령 별장인 청남대와 문의문화재단지는 문의면에 있어요. 국립청주박물관과 청주동물원은 용담·명암·산성동, 벽화 마을 수암골은 중앙동, 청주향교는 탑·대성동에서 찾아요.',
    ],
    en: [
      'Sangdang-gu is in the southeast of Cheongju. The largest area is Miwon-myeon, and the smallest is Tap·Daeseong-dong. Miwon-myeon is both the northernmost and the easternmost, and Munui-myeon is both the southernmost and the westernmost. Cheongnamdae, once a holiday home for presidents, and Munui Cultural Heritage Complex are in Munui-myeon. Cheongju National Museum and Cheongju Zoo are in Yongdam·Myeongam·Sanseong-dong, the mural village Suamgol is in Jungang-dong, and Cheongju Hyanggyo, an old Confucian school, is in Tap·Daeseong-dong.',
    ],
    facts: ['넓은 미원면', '좁은 탑·대성동', '끝 북 미원면', '끝 동 미원면', '끝 남 문의면', '끝 서 문의면'],
    marks: [['청남대', '문의면'], ['문의문화재단지', '문의면'], ['국립청주박물관', '용담·명암·산성동'], ['청주동물원', '용담·명암·산성동'], ['수암골', '중앙동'], ['청주향교', '탑·대성동']],
    zooms: [{ ko: '시내의 동 일곱 곳', en: 'the seven neighborhoods in the city center', of: ['금천동', '성안동', '영운동', '용암1동', '중앙동', '탑·대성동', '용담·명암·산성동'] }],
  },
  {
    id: 'kr:sgg:43112',   // 청주시 서원구
    ko: [
      '서원구에서 가장 넓은 곳은 맨 서쪽의 남이면이고, 가장 작은 곳은 수곡2동이에요. 맨 북쪽은 사직1동, 맨 남쪽은 현도면, 맨 동쪽은 분평동이에요. 충북대학교는 성화·개신·죽림동, 서원대학교는 모충동, 청주교육대학교는 수곡1동에 있어요. 청주종합운동장은 사직1동, 청주지방법원은 산남동에서 찾아요.',
    ],
    en: [
      'The largest area in Seowon-gu is Nami-myeon at the western end, and the smallest is Sugok 2-dong. The northernmost is Sajik 1-dong, the southernmost is Hyeondo-myeon, and the easternmost is Bunpyeong-dong. Chungbuk National University is in Seonghwa·Gaesin·Jungnim-dong, Seowon University is in Mochung-dong, and Cheongju National University of Education is in Sugok 1-dong. Cheongju Sports Complex is in Sajik 1-dong, and Cheongju District Court is in Sannam-dong.',
    ],
    facts: ['넓은 남이면', '끝 서 남이면', '좁은 수곡2동', '끝 북 사직1동', '끝 남 현도면', '끝 동 분평동'],
    marks: [['충북대학교', '성화·개신·죽림동'], ['서원대학교', '모충동'], ['청주교육대학교', '수곡1동'], ['청주종합운동장', '사직1동'], ['청주지방법원', '산남동']],
    zooms: [{ ko: '시내의 동 아홉 곳', en: 'the nine neighborhoods in the city center', of: ['모충동', '분평동', '사직1동', '사직2동', '사창동', '산남동', '성화·개신·죽림동', '수곡1동', '수곡2동'] }],
  },
  {
    id: 'kr:sgg:43113',   // 청주시 흥덕구
    ko: [
      '흥덕구에서 가장 넓은 곳은 맨 북쪽의 옥산면이고, 가장 작은 곳은 봉명1동이에요. 맨 남쪽은 강내면, 맨 서쪽은 오송읍, 맨 동쪽은 운천·신봉동이에요. 금속 활자 책 《직지》를 찍은 절터인 흥덕사지가 운천·신봉동에 있어요. 청주역은 강서1동, 청주고속버스터미널은 가경동, 한국교원대학교는 강내면, 문암생태공원은 강서2동에서 찾아요.',
    ],
    en: [
      'The largest area in Heungdeok-gu is Oksan-myeon at the northern end, and the smallest is Bongmyeong 1-dong. The southernmost is Gangnae-myeon, the westernmost is Osong-eup, and the easternmost is Uncheon·Sinbong-dong. The site of Heungdeoksa Temple, where the book Jikji was printed with metal type, is in Uncheon·Sinbong-dong. Cheongju Station is in Gangseo 1-dong, Cheongju Express Bus Terminal is in Gagyeong-dong, Korea National University of Education is in Gangnae-myeon, and Munam Ecological Park is in Gangseo 2-dong.',
    ],
    facts: ['넓은 옥산면', '끝 북 옥산면', '좁은 봉명1동', '끝 남 강내면', '끝 서 오송읍', '끝 동 운천·신봉동'],
    marks: [['흥덕사지', '운천·신봉동'], ['청주역', '강서1동'], ['청주고속버스터미널', '가경동'], ['한국교원대학교', '강내면'], ['문암생태공원', '강서2동']],
    zooms: [{ ko: '시내의 동 일곱 곳', en: 'the seven neighborhoods in the city center', of: ['가경동', '복대1동', '복대2동', '봉명1동', '봉명2·송정동', '운천·신봉동', '강서1동'] }],
  },
  {
    id: 'kr:sgg:43114',   // 청주시 청원구
    ko: [
      '청원구에는 읍 두 곳과 면 한 곳, 동 다섯 곳이 있어요. 가장 넓은 곳은 오창읍으로, 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 내덕1동이에요. 맨 동쪽은 내수읍, 맨 남쪽은 우암동이에요. 청주국제공항은 내수읍과 오근장동에 걸쳐 있어요. 흙으로 쌓은 옛 성인 정북동토성은 오근장동, 오창호수공원은 오창읍에서 찾아요.',
    ],
    en: [
      'Cheongwon-gu has two towns, one township and five neighborhoods. The largest area is Ochang-eup, which is both the northernmost and the westernmost. The smallest is Naedeok 1-dong. The easternmost is Naesu-eup, and the southernmost is Uam-dong. Cheongju International Airport lies across Naesu-eup and Ogeunjang-dong. Jeongbuk-dong Toseong, an old earthen fortress, is in Ogeunjang-dong, and Ochang Lake Park is in Ochang-eup.',
    ],
    facts: ['수 8', '넓은 오창읍', '끝 북 오창읍', '끝 서 오창읍', '좁은 내덕1동', '끝 동 내수읍', '끝 남 우암동'],
    marks: [['청주국제공항', '내수읍,오근장동'], ['정북동토성', '오근장동'], ['오창호수공원', '오창읍']],
    zooms: [{ ko: '시내의 동 네 곳', en: 'the four neighborhoods in the city center', of: ['내덕1동', '내덕2동', '우암동', '율량·사천동'] }],
  },
  {
    id: 'kr:sgg:43130',   // 충주시
    ko: [
      '충주시는 읍과 면, 동을 더해 스물다섯 곳이에요. 가장 넓은 곳은 동량면이고, 가장 작은 곳은 성내·충인동이에요. 맨 북쪽은 앙성면이고, 수안보면은 맨 남쪽이면서 맨 동쪽이에요. 맨 서쪽은 신니면이에요. 중앙탑면은 둘레의 읍·면·동 열 곳과 맞닿아 있어요.',
      '고구려가 남긴 비석인 충주고구려비와 충주박물관은 중앙탑면에 있어요. 우륵이 가야금을 탔다고 전하는 탄금대와 충주시청은 칠금·금릉동, 충주역은 봉방동이에요. 충주댐은 동량면과 교현·안림동에 걸쳐 있고, 활옥동굴은 교현·안림동에서 찾아요.',
    ],
    en: [
      'Chungju has 25 towns, townships and neighborhoods. The largest area is Dongnyang-myeon, and the smallest is Seongnae·Chungin-dong. The northernmost is Angseong-myeon, and Suanbo-myeon is both the southernmost and the easternmost. The westernmost is Sinni-myeon. Jungangtap-myeon touches ten areas around it.',
      'The Chungju Goguryeo Monument, a stone left by the Goguryeo kingdom, and Chungju Museum are in Jungangtap-myeon. Tangeumdae, where Ureuk is said to have played the gayageum, and Chungju City Hall are in Chilgeum·Geumneung-dong, and Chungju Station is in Bongbang-dong. Chungju Dam lies across Dongnyang-myeon and Gyohyeon·Allim-dong, and Hwarok Cave is in Gyohyeon·Allim-dong.',
    ],
    facts: ['수 25', '넓은 동량면', '좁은 성내·충인동', '끝 북 앙성면', '끝 남 수안보면', '끝 동 수안보면', '끝 서 신니면', '이웃 중앙탑면 10'],
    marks: [['충주고구려비', '중앙탑면'], ['충주박물관', '중앙탑면'], ['탄금대', '칠금·금릉동'], ['충주시청', '칠금·금릉동'], ['충주역', '봉방동'], ['충주댐', '동량면,교현·안림동'], ['활옥동굴', '교현·안림동']],
    zooms: [{ ko: '시내의 동 열 곳', en: 'the ten neighborhoods in the city center', of: ['교현2동', '문화동', '봉방동', '성내·충인동', '연수동', '용산동', '지현동', '칠금·금릉동', '호암·직동', '교현·안림동'] }],
  },
  {
    id: 'kr:sgg:43150',   // 제천시
    ko: [
      '제천시는 북쪽으로 강원특별자치도 원주시·영월군과, 남쪽으로 경상북도 문경시와 맞닿아 있어요. 가장 넓은 곳은 봉양읍이고, 가장 작은 곳은 남현동이에요. 백운면은 맨 북쪽이면서 맨 서쪽이고, 맨 동쪽은 송학면, 맨 남쪽은 덕산면이에요.',
      '오래된 저수지인 의림지는 의림지동에 있어요. 제천역은 영서동, 세명대학교는 용두동, 제천향교는 교동이에요. 배론성지는 봉양읍, 청풍문화재단지는 청풍면, 월악산 자락의 덕주사는 한수면에서 찾아요. 봉양읍은 둘레의 읍·면·동 여덟 곳과 맞닿아 있어요.',
    ],
    en: [
      'Jecheon touches Wonju and Yeongwol in Gangwon to the north, and Mungyeong in North Gyeongsang Province to the south. The largest area is Bongyang-eup, and the smallest is Namhyeon-dong. Baegun-myeon is both the northernmost and the westernmost, the easternmost is Songhak-myeon, and the southernmost is Deoksan-myeon.',
      'Uirimji, a very old reservoir, is in Uirimji-dong. Jecheon Station is in Yeongseo-dong, Semyung University is in Yongdu-dong, and Jecheon Hyanggyo, an old Confucian school, is in Gyo-dong. The Baeron Holy Site is in Bongyang-eup, Cheongpung Cultural Heritage Complex is in Cheongpung-myeon, and Deokjusa Temple at the foot of Woraksan Mountain is in Hansu-myeon. Bongyang-eup touches eight areas around it.',
    ],
    facts: ['이웃구 원주시,영월군,문경시', '넓은 봉양읍', '좁은 남현동', '끝 북 백운면', '끝 서 백운면', '끝 동 송학면', '끝 남 덕산면', '이웃 봉양읍 8'],
    marks: [['의림지', '의림지동'], ['제천역', '영서동'], ['세명대학교', '용두동'], ['제천향교', '교동'], ['배론성지', '봉양읍'], ['청풍문화재단지', '청풍면'], ['덕주사', '한수면']],
    zooms: [{ ko: '시내의 동 여덟 곳', en: 'the eight neighborhoods in the city center', of: ['교동', '남현동', '영서동', '용두동', '의림지동', '중앙동', '청전동', '화산동'] }],
  },
  {
    id: 'kr:sgg:43720',   // 보은군
    ko: [
      '보은군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 동쪽의 속리산면이고, 가장 작은 곳은 삼승면이에요. 맨 북쪽은 산외면, 맨 남쪽은 마로면, 맨 서쪽은 회남면이에요. 가운데의 보은읍은 둘레의 면 일곱 곳과 맞닿아 있어요.',
      '큰 절 법주사와 오래된 소나무 정이품송은 속리산면에 있어요. 신라가 돌로 쌓은 삼년산성과 보은군청은 보은읍이고, 회인향교는 회인면에서 찾아요. 동쪽은 경상북도 상주시, 남쪽은 옥천군, 서쪽은 청주시와 맞닿아 있어요.',
    ],
    en: [
      'Boeun is made up of one town and ten townships. The largest area is Songnisan-myeon at the eastern end, and the smallest is Samseung-myeon. The northernmost is Sanoe-myeon, the southernmost is Maro-myeon, and the westernmost is Hoenam-myeon. Boeun-eup in the middle touches seven townships around it.',
      'The large temple Beopjusa and the old pine tree Jeongipumsong are in Songnisan-myeon. Samnyeonsanseong, a stone fortress built by the Silla kingdom, and the Boeun county office are in Boeun-eup, and Hoein Hyanggyo, an old Confucian school, is in Hoein-myeon. Boeun touches Sangju in North Gyeongsang Province to the east, Okcheon to the south, and Cheongju to the west.',
    ],
    facts: ['수 11', '넓은 속리산면', '끝 동 속리산면', '좁은 삼승면', '끝 북 산외면', '끝 남 마로면', '끝 서 회남면', '이웃 보은읍 7', '안쪽 보은읍', '이웃구 상주시,옥천군,청주시'],
    marks: [['법주사', '속리산면'], ['정이품송', '속리산면'], ['삼년산성', '보은읍'], ['보은군청', '보은읍'], ['회인향교', '회인면']],
  },
  {
    id: 'kr:sgg:43730',   // 옥천군
    ko: [
      '옥천군은 읍 한 곳과 면 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 청성면이고, 가장 작은 곳은 안남면이에요. 맨 북쪽은 안내면, 맨 남쪽은 이원면, 맨 동쪽은 청산면, 맨 서쪽은 군서면이에요. 옥천읍은 둘레의 면 여섯 곳과 맞닿아 있어요.',
      '옥천역과 옥천군청, 산 위의 절 용암사는 옥천읍에 있어요. 물가에 바위가 병풍처럼 늘어선 부소담악은 군북면, 장계관광지는 안내면이에요. 장령산자연휴양림은 군서면, 이원역은 이원면에서 찾아요. 군서면과 군북면은 대전 동구와 맞닿아 있어요.',
    ],
    en: [
      'Okcheon is made up of one town and eight townships. The largest area is Cheongseong-myeon, and the smallest is Annam-myeon. The northernmost is Annae-myeon, the southernmost is Iwon-myeon, the easternmost is Cheongsan-myeon, and the westernmost is Gunseo-myeon. Okcheon-eup touches six townships around it.',
      'Okcheon Station, the Okcheon county office and Yongamsa, a temple up on a mountain, are in Okcheon-eup. Busodamak, where rocks stand along the water like a folding screen, is in Gunbuk-myeon, and Janggye Tourist Site is in Annae-myeon. Jangnyeongsan Recreational Forest is in Gunseo-myeon, and Iwon Station is in Iwon-myeon. Gunseo-myeon and Gunbuk-myeon touch Dong-gu in Daejeon.',
    ],
    facts: ['수 9', '넓은 청성면', '좁은 안남면', '끝 북 안내면', '끝 남 이원면', '끝 동 청산면', '끝 서 군서면', '이웃 옥천읍 6', '닿음 동구 군서면,군북면'],
    marks: [['옥천역', '옥천읍'], ['옥천군청', '옥천읍'], ['용암사', '옥천읍'], ['부소담악', '군북면'], ['장계관광지', '안내면'], ['장령산자연휴양림', '군서면'], ['이원역', '이원면']],
  },
  {
    id: 'kr:sgg:43740',   // 영동군
    ko: [
      '영동군은 충청북도의 남쪽 끝에 있고, 경상북도 김천시와 전북특별자치도 무주군, 충청남도 금산군과 맞닿아 있어요. 가장 넓은 곳은 상촌면이고, 가장 작은 곳은 매곡면이에요. 맨 북쪽은 용산면, 맨 남쪽은 용화면, 맨 동쪽은 추풍령면, 맨 서쪽은 양산면이에요.',
      '영동역과 영동군청은 영동읍에 있어요. 달이 머물다 간다는 월류봉과 반야사, 황간역은 황간면이에요. 우리 음악을 다루는 난계국악박물관은 심천면, 오래된 절 영국사는 양산면에서 찾아요. 양강면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
    ],
    en: [
      'Yeongdong is at the southern end of North Chungcheong Province. It touches Gimcheon in North Gyeongsang Province, Muju in Jeonbuk, and Geumsan in South Chungcheong Province. The largest area is Sangchon-myeon, and the smallest is Maegok-myeon. The northernmost is Yongsan-myeon, the southernmost is Yonghwa-myeon, the easternmost is Chupungnyeong-myeon, and the westernmost is Yangsan-myeon.',
      'Yeongdong Station and the Yeongdong county office are in Yeongdong-eup. Wollyubong, a peak where even the moon is said to stop and rest, is in Hwanggan-myeon, along with Banyasa Temple and Hwanggan Station. Nangye Gugak Museum, a museum of Korean traditional music, is in Simcheon-myeon, and the old temple Yeongguksa is in Yangsan-myeon. Yanggang-myeon touches six areas around it.',
    ],
    facts: ['이웃구 김천시,무주군,금산군', '넓은 상촌면', '좁은 매곡면', '끝 북 용산면', '끝 남 용화면', '끝 동 추풍령면', '끝 서 양산면', '이웃 양강면 6'],
    marks: [['영동역', '영동읍'], ['영동군청', '영동읍'], ['월류봉', '황간면'], ['반야사', '황간면'], ['황간역', '황간면'], ['난계국악박물관', '심천면'], ['영국사', '양산면']],
  },
  {
    id: 'kr:sgg:43745',   // 증평군
    ko: [
      '증평군은 전국의 시·군·구 가운데 읍·면·동이 가장 적어요. 증평읍과 도안면, 이렇게 딱 두 곳뿐이에요. 남쪽의 증평읍이 북쪽의 도안면보다 두 배쯤 넓어요. 둘레에는 괴산군, 진천군, 음성군, 청주시가 있어요.',
      '증평군청은 증평읍에 있어요. 책을 아주 많이 읽은 것으로 이름난 조선 시대 시인 김득신의 문학관과 증평민속체험박물관도 증평읍이에요. 산책하기 좋은 보강천미루나무숲과 삼기저수지도 증평읍에서 찾아요.',
    ],
    en: [
      'Jeungpyeong has the fewest towns and townships of all the cities, counties and districts in South Korea. There are just two, Jeungpyeong-eup and Doan-myeon. Jeungpyeong-eup in the south is about twice as large as Doan-myeon in the north. Around them are Goesan, Jincheon, Eumseong and Cheongju.',
      'The Jeungpyeong county office is in Jeungpyeong-eup. So are the Jeungpyeong Folk Experience Museum and a museum about Kim Deuksin, a Joseon poet known for reading a great many books. The poplar grove by Bogangcheon Stream, a good place for a walk, and Samgi Reservoir are in Jeungpyeong-eup too.',
    ],
    facts: ['수 2', '이름 증평읍,도안면', '넓은 증평읍', '끝 남 증평읍', '끝 북 도안면', '이웃구 괴산군,진천군,음성군,청주시'],
    marks: [['증평군청', '증평읍'], ['김득신문학관', '증평읍'], ['증평민속체험박물관', '증평읍'], ['보강천미루나무숲', '증평읍'], ['삼기저수지', '증평읍']],
  },
  {
    id: 'kr:sgg:43750',   // 진천군
    ko: [
      '진천군은 읍 두 곳과 면 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 백곡면이고, 가장 작은 곳은 맨 북쪽의 광혜원면이에요. 맨 남쪽은 문백면, 맨 동쪽은 초평면이에요. 진천읍은 덕산읍과 초평면, 문백면, 백곡면, 이월면까지 다섯 곳과 맞닿아 있어요.',
      '신라 장군 김유신이 태어난 곳으로 알려진 김유신탄생지와 김유신을 모신 길상사가 진천읍에 있어요. 종을 모아 놓은 진천종박물관과 나무로 높이 지은 탑이 있는 보탑사도 진천읍이에요. 초평저수지는 초평면에서 찾아요.',
    ],
    en: [
      'Jincheon is made up of two towns and five townships. The largest area is Baekgok-myeon at the western end, and the smallest is Gwanghyewon-myeon at the northern end. The southernmost is Munbaek-myeon, and the easternmost is Chopyeong-myeon. Jincheon-eup touches five others: Deoksan-eup, Chopyeong-myeon, Munbaek-myeon, Baekgok-myeon and Iwol-myeon.',
      'The place known as the birthplace of the Silla general Kim Yusin and Gilsangsa, a shrine that honors him, are in Jincheon-eup. The Jincheon Bell Museum and Botapsa, a temple with a tall wooden pagoda, are in Jincheon-eup too. Chopyeong Reservoir is in Chopyeong-myeon.',
    ],
    facts: ['수 7', '넓은 백곡면', '끝 서 백곡면', '좁은 광혜원면', '끝 북 광혜원면', '끝 남 문백면', '끝 동 초평면', '이웃 진천읍 5', '맞붙음 진천읍 덕산읍', '맞붙음 진천읍 이월면'],
    marks: [['김유신탄생지', '진천읍'], ['길상사', '진천읍'], ['진천종박물관', '진천읍'], ['보탑사', '진천읍'], ['초평저수지', '초평면']],
  },
  {
    id: 'kr:sgg:43760',   // 괴산군
    ko: [
      '괴산군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 청천면으로, 괴산 땅의 4분의 1쯤 돼요. 가장 작은 곳은 감물면이에요. 맨 북쪽은 불정면, 맨 동쪽은 연풍면, 맨 서쪽은 청안면이고, 칠성면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '쌍곡계곡과 괴산호, 오래된 절 각연사는 칠성면에 있어요. 수옥폭포는 연풍면, 공림사는 청천면, 국립괴산호국원은 문광면이에요. 괴산군청과 중원대학교는 괴산읍에서 찾아요.',
    ],
    en: [
      'Goesan is made up of one town and ten townships. The largest area is Cheongcheon-myeon at the southern end, which takes up about a quarter of the county. The smallest is Gammul-myeon. The northernmost is Buljeong-myeon, the easternmost is Yeonpung-myeon, and the westernmost is Cheongan-myeon. Chilseong-myeon touches six areas around it.',
      'Ssanggok Valley, Goesanho Lake and the old temple Gagyeonsa are in Chilseong-myeon. Suok Falls is in Yeonpung-myeon, Gongnimsa Temple is in Cheongcheon-myeon, and Goesan National Cemetery is in Mungwang-myeon. The Goesan county office and Jungwon University are in Goesan-eup.',
    ],
    facts: ['수 11', '넓은 청천면', '끝 남 청천면', '몫 0.20 청천면', '좁은 감물면', '끝 북 불정면', '끝 동 연풍면', '끝 서 청안면', '이웃 칠성면 6'],
    marks: [['쌍곡계곡', '칠성면'], ['괴산호', '칠성면'], ['각연사', '칠성면'], ['수옥폭포', '연풍면'], ['공림사', '청천면'], ['국립괴산호국원', '문광면'], ['괴산군청', '괴산읍'], ['중원대학교', '괴산읍']],
  },
  {
    id: 'kr:sgg:43770',   // 음성군
    ko: [
      '음성군은 읍 세 곳과 면 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 음성읍이고, 가장 작은 곳은 맹동면이에요. 맨 북쪽은 감곡면, 맨 남쪽은 원남면, 맨 동쪽은 소이면, 맨 서쪽은 대소읍이에요. 음성읍은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '음성군청과 음성역은 음성읍에 있어요. 감곡장호원역은 감곡면에 있는데, 옆에 있는 경기도 이천시 장호원읍의 이름도 함께 붙었어요. 극동대학교와 강동대학교, 철박물관도 감곡면이에요. 수레의산자연휴양림은 생극면에서 찾아요.',
    ],
    en: [
      'Eumseong is made up of three towns and six townships. The largest area is Eumseong-eup, and the smallest is Maengdong-myeon. The northernmost is Gamgok-myeon, the southernmost is Wonnam-myeon, the easternmost is Soi-myeon, and the westernmost is Daeso-eup. Eumseong-eup touches five areas around it.',
      'The Eumseong county office and Eumseong Station are in Eumseong-eup. Gamgok-Janghowon Station is in Gamgok-myeon, but its name also includes Janghowon-eup, a town next door in Icheon, Gyeonggi Province. Far East University, Gangdong University and the Iron Museum are in Gamgok-myeon too. Sureuisan Recreational Forest is in Saenggeuk-myeon.',
    ],
    facts: ['수 9', '넓은 음성읍', '좁은 맹동면', '끝 북 감곡면', '끝 남 원남면', '끝 동 소이면', '끝 서 대소읍', '이웃 음성읍 5', '닿음 이천시 금왕읍,삼성면,생극면,감곡면'],
    marks: [['음성군청', '음성읍'], ['음성역', '음성읍'], ['감곡장호원역', '감곡면'], ['극동대학교', '감곡면'], ['강동대학교', '감곡면'], ['철박물관', '감곡면'], ['수레의산자연휴양림', '생극면']],
  },
  {
    id: 'kr:sgg:43800',   // 단양군
    ko: [
      '단양군은 읍 두 곳과 면 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 영춘면으로, 맨 북쪽이면서 맨 동쪽이에요. 가장 작은 곳은 매포읍이에요. 맨 남쪽은 대강면, 맨 서쪽은 적성면이에요. 단양읍은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '강 가운데에 바위 봉우리 세 개가 솟은 도담삼봉은 매포읍에 있어요. 고수동굴과 단양역, 다누리아쿠아리움은 단양읍이에요. 큰 절 구인사와 온달관광지는 영춘면, 사인암은 대강면, 하선암과 상선암은 단성면에서 찾아요.',
    ],
    en: [
      'Danyang is made up of two towns and six townships. The largest area is Yeongchun-myeon, which is both the northernmost and the easternmost. The smallest is Maepo-eup. The southernmost is Daegang-myeon, and the westernmost is Jeokseong-myeon. Danyang-eup touches five areas around it.',
      'Dodamsambong, three rocky peaks that rise in the middle of a river, is in Maepo-eup. Gosu Cave, Danyang Station and Danuri Aquarium are in Danyang-eup. The large temple Guinsa and Ondal Tourist Site are in Yeongchun-myeon, Sainam Rock is in Daegang-myeon, and Haseonam Rock and Sangseonam Rock are in Danseong-myeon.',
    ],
    facts: ['수 8', '넓은 영춘면', '끝 북 영춘면', '끝 동 영춘면', '좁은 매포읍', '끝 남 대강면', '끝 서 적성면', '이웃 단양읍 5'],
    marks: [['도담삼봉', '매포읍'], ['고수동굴', '단양읍'], ['단양역', '단양읍'], ['다누리아쿠아리움', '단양읍'], ['구인사', '영춘면'], ['온달관광지', '영춘면'], ['사인암', '대강면'], ['하선암', '단성면'], ['상선암', '단성면']],
  },
];
