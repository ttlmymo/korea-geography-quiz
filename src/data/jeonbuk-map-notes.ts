// 전북 14개 시·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const JEONBUK_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:52111',   // 전주시 완산구
    ko: [
      '완산구는 전주시의 남쪽이에요. 가장 넓은 동은 삼천3동으로, 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 동은 삼천1동이에요. 맨 북쪽은 서신동, 맨 동쪽은 동서학동이에요. 한옥마을의 경기전과 전동성당, 풍남문은 풍남동에 있어요. 전주시청은 노송동, 국립전주박물관과 전주대학교는 효자4동, 국립무형유산원은 동서학동에서 찾아요.',
    ],
    en: [
      'Wansan-gu is the southern part of Jeonju. The largest neighborhood is Samcheon 3-dong, which is both the southernmost and the westernmost. The smallest is Samcheon 1-dong. The northernmost is Seosin-dong, and the easternmost is Dongseohak-dong. Gyeonggijeon Shrine and Jeondong Cathedral in the Hanok Village and the old gate Pungnammun are in Pungnam-dong. Jeonju City Hall is in Nosong-dong, Jeonju National Museum and Jeonju University are in Hyoja 4-dong, and the National Intangible Heritage Center is in Dongseohak-dong.',
    ],
    facts: ['넓은 삼천3동', '끝 남 삼천3동', '끝 서 삼천3동', '좁은 삼천1동', '끝 북 서신동', '끝 동 동서학동'],
    marks: [['경기전', '풍남동'], ['전동성당', '풍남동'], ['풍남문', '풍남동'], ['전주시청', '노송동'], ['국립전주박물관', '효자4동'], ['전주대학교', '효자4동'], ['국립무형유산원', '동서학동']],
    zooms: [{ ko: '작은 동 열 곳', en: 'the ten smaller neighborhoods', of: ['삼천1동', '삼천2동', '효자1동', '효자2동', '효자3동', '평화1동', '완산동', '중화산1동', '중화산2동', '서서학동'] }],
  },
  {
    id: 'kr:sgg:52113',   // 전주시 덕진구
    ko: [
      '덕진구는 전주시의 북쪽이에요. 가장 넓은 동은 맨 서쪽의 조촌동이고, 가장 작은 동은 인후1동이에요. 우아2동은 맨 동쪽이면서 맨 남쪽이에요. 덕진공원과 전주동물원, 한국소리문화의전당은 덕진동에 있어요. 전주역은 우아1동, 전주고속버스터미널은 금암동, 전주월드컵경기장은 조촌동에서 찾아요. 덕진동은 다른 동 여덟 곳과 맞닿아 있어요.',
    ],
    en: [
      'Deokjin-gu is the northern part of Jeonju. The largest neighborhood is Jochon-dong at the western end, and the smallest is Inhu 1-dong. Ua 2-dong is both the easternmost and the southernmost. Deokjin Park, Jeonju Zoo and the Sori Arts Center are in Deokjin-dong. Jeonju Station is in Ua 1-dong, Jeonju Express Bus Terminal is in Geumam-dong, and Jeonju World Cup Stadium is in Jochon-dong. Deokjin-dong touches eight other neighborhoods.',
    ],
    facts: ['넓은 조촌동', '끝 서 조촌동', '좁은 인후1동', '끝 동 우아2동', '끝 남 우아2동', '이웃 덕진동 8'],
    marks: [['덕진공원', '덕진동'], ['전주동물원', '덕진동'], ['한국소리문화의전당', '덕진동'], ['전주역', '우아1동'], ['전주고속버스터미널', '금암동'], ['전주월드컵경기장', '조촌동']],
    zooms: [{ ko: '작은 동 일곱 곳', en: 'the seven smaller neighborhoods', of: ['금암동', '덕진동', '우아1동', '인후1동', '인후2동', '인후3동', '진북동'] }],
  },
  {
    id: 'kr:sgg:52130',   // 군산시
    ko: [
      '군산시는 읍 한 곳과 면 열 곳, 동 열여섯 곳으로 이루어져 있어요. 서쪽 바다의 섬들은 모두 옥도면에 딸려 있어서, 옥도면이 맨 북쪽이면서 맨 남쪽, 맨 서쪽이에요. 가장 넓은 곳은 대야면이고, 가장 작은 곳은 삼학동이에요. 맨 동쪽은 서수면이에요.',
      '다리로 이어진 섬 선유도와 장자도는 옥도면에 있어요. 옛 항구 거리의 군산근대역사박물관은 월명동, 일본식 절인 동국사는 삼학동이에요. 군산공항은 옥서면, 군산시청은 조촌동, 경암동철길마을은 경암동, 채만식문학관은 구암동에서 찾아요.',
    ],
    en: [
      'Gunsan is made up of one town, ten townships and sixteen neighborhoods. All the islands in the sea to the west belong to Okdo-myeon, so Okdo-myeon is the northernmost, the southernmost and the westernmost. The largest area is Daeya-myeon, and the smallest is Samhak-dong. The easternmost is Seosu-myeon.',
      'Seonyudo and Jangjado, islands joined by bridges, are in Okdo-myeon. The Gunsan Modern History Museum, on the old harbor streets, is in Wolmyeong-dong, and Dongguksa, a Japanese-style temple, is in Samhak-dong. Gunsan Airport is in Okseo-myeon, Gunsan City Hall is in Jochon-dong, Gyeongam-dong Railroad Village is in Gyeongam-dong, and the Chae Mansik Literary Museum is in Guam-dong.',
    ],
    facts: ['수 27', '끝 북 옥도면', '끝 남 옥도면', '끝 서 옥도면', '넓은 대야면', '좁은 삼학동', '끝 동 서수면'],
    marks: [['선유도', '옥도면'], ['장자도', '옥도면'], ['군산근대역사박물관', '월명동'], ['동국사', '삼학동'], ['군산공항', '옥서면'], ['군산시청', '조촌동'], ['경암동철길마을', '경암동'], ['채만식문학관', '구암동']],
    zooms: [{ ko: '육지의 읍과 면', en: 'the town and townships on the mainland', of: ['옥구읍', '대야면', '임피면', '서수면', '성산면', '나포면', '옥산면', '회현면', '개정면', '옥서면'] }, { ko: '시내의 동 열네 곳', en: 'the fourteen neighborhoods in the city center', of: ['경암동', '구암동', '나운1동', '나운2동', '나운3동', '삼학동', '수송동', '신풍동', '월명동', '조촌동', '중앙동', '해신동', '흥남동', '개정동'] }],
  },
  {
    id: 'kr:sgg:52140',   // 익산시
    ko: [
      '익산시는 읍 한 곳과 면 열네 곳, 동 열네 곳으로 이루어져 있어요. 가장 넓은 곳은 왕궁면이고, 가장 작은 곳은 익산역이 있는 중앙동이에요. 맨 북쪽은 용안면, 맨 남쪽은 춘포면, 맨 동쪽은 여산면, 맨 서쪽은 오산면이에요. 팔봉동은 둘레의 면과 동 여덟 곳과 맞닿아 있어요.',
      '백제가 남긴 큰 절터인 미륵사지와 국립익산박물관은 금마면에 있어요. 백제의 궁궐 터인 왕궁리유적은 왕궁면, 원광대학교는 신동이에요. 나바위성당은 망성면, 오래된 절 숭림사는 웅포면, 익산쌍릉은 팔봉동에서 찾아요.',
    ],
    en: [
      'Iksan is made up of one town, fourteen townships and fourteen neighborhoods. The largest area is Wanggung-myeon, and the smallest is Jungang-dong, where Iksan Station is. The northernmost is Yongan-myeon, the southernmost is Chunpo-myeon, the easternmost is Yeosan-myeon, and the westernmost is Osan-myeon. Palbong-dong touches eight areas around it.',
      'The Mireuksa Temple Site, a huge temple site left by Baekje, and Iksan National Museum are in Geumma-myeon. The Wanggung-ri Site, where a Baekje palace stood, is in Wanggung-myeon, and Wonkwang University is in Sin-dong. Nabawi Catholic Church is in Mangseong-myeon, the old temple Sungnimsa is in Ungpo-myeon, and the Twin Tombs of Iksan are in Palbong-dong.',
    ],
    facts: ['수 29', '넓은 왕궁면', '좁은 중앙동', '끝 북 용안면', '끝 남 춘포면', '끝 동 여산면', '끝 서 오산면', '이웃 팔봉동 8'],
    marks: [['익산역', '중앙동'], ['미륵사지', '금마면'], ['국립익산박물관', '금마면'], ['왕궁리유적', '왕궁면'], ['원광대학교', '신동'], ['나바위성당', '망성면'], ['숭림사', '웅포면'], ['익산쌍릉', '팔봉동']],
    zooms: [{ ko: '시내의 동 열한 곳', en: 'the eleven neighborhoods in the city center', of: ['남중동', '마동', '모현동', '송학동', '신동', '어양동', '영등1동', '영등2동', '인화동', '중앙동', '평화동'] }],
  },
  {
    id: 'kr:sgg:52180',   // 정읍시
    ko: [
      '정읍시는 읍 한 곳과 면 열네 곳, 동 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 산외면이고, 가장 작은 곳은 시기동이에요. 맨 북쪽은 감곡면, 맨 남쪽은 상교동, 맨 동쪽은 산내면, 맨 서쪽은 고부면이에요. 농소동은 둘레의 면과 동 여덟 곳과 맞닿아 있어요.',
      '가을 단풍으로 이름난 내장사는 내장상동에 있어요. 최치원을 모신 무성서원은 칠보면이고, 정읍시청은 수성동, 신태인역은 신태인읍이에요. 남쪽은 광주특별시 장성군, 동쪽은 임실군, 서쪽은 부안군과 맞닿아 있어요.',
    ],
    en: [
      'Jeongeup is made up of one town, fourteen townships and eight neighborhoods. The largest area is Sanoe-myeon, and the smallest is Sigi-dong. The northernmost is Gamgok-myeon, the southernmost is Sanggyo-dong, the easternmost is Sannae-myeon, and the westernmost is Gobu-myeon. Nongso-dong touches eight areas around it.',
      'Naejangsa Temple, known for its autumn leaves, is in Naejangsang-dong. Museong Seowon, an old Confucian academy that honors the scholar Choe Chiwon, is in Chilbo-myeon, Jeongeup City Hall is in Suseong-dong, and Sintaein Station is in Sintaein-eup. Jeongeup touches Jangseong in Jeonnam-Gwangju to the south, Imsil to the east and Buan to the west.',
    ],
    facts: ['수 23', '넓은 산외면', '좁은 시기동', '끝 북 감곡면', '끝 남 상교동', '끝 동 산내면', '끝 서 고부면', '이웃 농소동 8', '이웃구 장성군,임실군,부안군'],
    marks: [['내장사', '내장상동'], ['무성서원', '칠보면'], ['정읍시청', '수성동'], ['신태인역', '신태인읍']],
    zooms: [{ ko: '시내의 동 다섯 곳', en: 'the five neighborhoods in the city center', of: ['수성동', '시기동', '연지동', '장명동', '초산동'] }],
  },
  {
    id: 'kr:sgg:52190',   // 남원시
    ko: [
      '남원시는 읍 한 곳과 면 열다섯 곳, 동 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 동쪽의 산내면이고, 가장 작은 곳은 동충동이에요. 맨 북쪽은 보절면, 맨 남쪽은 금지면, 맨 서쪽은 대강면이에요. 도통동은 둘레의 면과 동 일곱 곳과 맞닿아 있어요.',
      '지리산 자락의 실상사와 뱀사골은 산내면에 있어요. 춘향테마파크와 국립민속국악원은 노암동, 만인의총과 교룡산성은 향교동이에요. 옛 절터인 만복사지는 왕정동, 소설 《혼불》을 기리는 혼불문학관은 사매면, 남원시청은 도통동에서 찾아요.',
    ],
    en: [
      'Namwon is made up of one town, fifteen townships and seven neighborhoods. The largest area is Sannae-myeon at the eastern end, and the smallest is Dongchung-dong. The northernmost is Bojeol-myeon, the southernmost is Geumji-myeon, and the westernmost is Daegang-myeon. Dotong-dong touches seven areas around it.',
      'Silsangsa Temple and Baemsagol Valley, at the foot of Jirisan Mountain, are in Sannae-myeon. Chunhyang Theme Park and the National Folk Gugak Center are in Noam-dong, and Maninuichong, the grave of people who died defending the city, and Gyoryongsanseong Fortress are in Hyanggyo-dong. The old Manboksa Temple Site is in Wangjeong-dong, the Honbul Literary Museum, about the novel Honbul, is in Samae-myeon, and Namwon City Hall is in Dotong-dong.',
    ],
    facts: ['수 23', '넓은 산내면', '끝 동 산내면', '좁은 동충동', '끝 북 보절면', '끝 남 금지면', '끝 서 대강면', '이웃 도통동 7'],
    marks: [['실상사', '산내면'], ['뱀사골', '산내면'], ['춘향테마파크', '노암동'], ['국립민속국악원', '노암동'], ['만인의총', '향교동'], ['교룡산성', '향교동'], ['만복사지', '왕정동'], ['혼불문학관', '사매면'], ['남원시청', '도통동']],
    zooms: [{ ko: '시내의 동 일곱 곳', en: 'the seven neighborhoods in the city center', of: ['금동', '노암동', '도통동', '동충동', '왕정동', '죽항동', '향교동'] }],
  },
  {
    id: 'kr:sgg:52210',   // 김제시
    ko: [
      '김제시는 읍 한 곳과 면 열네 곳, 동 네 곳으로 이루어져 있어요. 가장 넓은 곳은 금산면으로, 맨 동쪽이면서 맨 남쪽이에요. 가장 작은 곳은 요촌동이고, 맨 북쪽은 청하면, 맨 서쪽은 진봉면이에요. 백산면은 둘레의 읍·면·동 여덟 곳과 맞닿아 있어요.',
      '넓은 들에 물을 대려고 쌓은 아주 오래된 저수지 벽골제의 터는 부량면에 있어요. 큰 절 금산사는 금산면, 바다를 바라보는 절 망해사는 진봉면이에요. 능제저수지는 거의가 만경읍에 있어요. 북쪽은 군산시와 익산시, 남쪽은 정읍시와 맞닿아 있어요.',
    ],
    en: [
      'Gimje is made up of one town, fourteen townships and four neighborhoods. The largest area is Geumsan-myeon, which is both the easternmost and the southernmost. The smallest is Yochon-dong, the northernmost is Cheongha-myeon, and the westernmost is Jinbong-myeon. Baeksan-myeon touches eight areas around it.',
      'The site of Byeokgolje, a very old reservoir built to water the wide fields, is in Buryang-myeon. The large temple Geumsansa is in Geumsan-myeon, and Manghaesa, a temple that looks out over the sea, is in Jinbong-myeon. Neungje Reservoir is almost all in Mangyeong-eup. Gimje touches Gunsan and Iksan to the north and Jeongeup to the south.',
    ],
    facts: ['수 19', '넓은 금산면', '끝 동 금산면', '끝 남 금산면', '좁은 요촌동', '끝 북 청하면', '끝 서 진봉면', '이웃 백산면 8', '이웃구 군산시,익산시,정읍시'],
    marks: [['벽골제', '부량면'], ['금산사', '금산면'], ['망해사', '진봉면'], ['능제', '만경읍']],
  },
  {
    id: 'kr:sgg:52710',   // 완주군
    ko: [
      '완주군은 전주시를 동쪽과 남쪽, 북쪽에서 감싸고 있어요. 읍 세 곳과 면 열 곳으로 이루어져 있고, 가장 넓은 곳은 동상면, 가장 작은 곳은 삼례읍이에요. 운주면은 맨 북쪽이면서 맨 동쪽이고, 맨 남쪽은 구이면, 맨 서쪽은 이서면이에요.',
      '완주군청은 용진읍에 있어요. 오래된 절 송광사와 위봉사는 소양면, 화암사는 경천면이에요. 대아수목원은 동상면, 고산자연휴양림은 고산면, 전북도립미술관과 구이저수지는 구이면에서 찾아요. 고산면은 둘레의 읍·면 여덟 곳과 맞닿아 있어요.',
    ],
    en: [
      'Wanju wraps around Jeonju on the east, south and north. It is made up of three towns and ten townships. The largest area is Dongsang-myeon, and the smallest is Samnye-eup. Unju-myeon is both the northernmost and the easternmost, the southernmost is Gui-myeon, and the westernmost is Iseo-myeon.',
      'The Wanju county office is in Yongjin-eup. The old temples Songgwangsa and Wibongsa are in Soyang-myeon, and Hwaamsa Temple is in Gyeongcheon-myeon. Daea Arboretum is in Dongsang-myeon, Gosan Recreational Forest is in Gosan-myeon, and the Jeonbuk Museum of Art and Gui Reservoir are in Gui-myeon. Gosan-myeon touches eight areas around it.',
    ],
    facts: ['수 13', '이웃구 전주시', '넓은 동상면', '좁은 삼례읍', '끝 북 운주면', '끝 동 운주면', '끝 남 구이면', '끝 서 이서면', '이웃 고산면 8'],
    marks: [['완주군청', '용진읍'], ['송광사', '소양면'], ['위봉사', '소양면'], ['화암사', '경천면'], ['대아수목원', '동상면'], ['고산자연휴양림', '고산면'], ['전북도립미술관', '구이면'], ['구이저수지', '구이면']],
  },
  {
    id: 'kr:sgg:52720',   // 진안군
    ko: [
      '진안군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 진안읍이고, 가장 작은 곳은 안천면이에요. 맨 북쪽은 주천면, 맨 남쪽은 백운면, 맨 동쪽은 동향면, 맨 서쪽은 성수면이에요. 진안읍은 둘레의 면 여섯 곳과 맞닿아 있어요.',
      '말의 귀를 닮은 마이산 아래에 있는 절 은수사는 마령면이에요. 용담호를 만든 용담댐은 안천면과 용담면에 걸쳐 있어요. 바위 골짜기인 운일암반일암은 주천면, 천황사는 정천면, 진안군청과 진안역사박물관은 진안읍에서 찾아요.',
    ],
    en: [
      'Jinan is made up of one town and ten townships. The largest area is Jinan-eup, and the smallest is Ancheon-myeon. The northernmost is Jucheon-myeon, the southernmost is Baegun-myeon, the easternmost is Donghyang-myeon, and the westernmost is Seongsu-myeon. Jinan-eup touches six townships around it.',
      'Eunsusa, a temple below Maisan, a mountain shaped like a horse\'s ears, is in Maryeong-myeon. Yongdam Dam, which made Yongdamho Lake, lies across Ancheon-myeon and Yongdam-myeon. The rocky valley Unilam Banilam is in Jucheon-myeon, Cheonhwangsa Temple is in Jeongcheon-myeon, and the Jinan county office and the Jinan History Museum are in Jinan-eup.',
    ],
    facts: ['수 11', '넓은 진안읍', '좁은 안천면', '끝 북 주천면', '끝 남 백운면', '끝 동 동향면', '끝 서 성수면', '이웃 진안읍 6'],
    marks: [['은수사', '마령면'], ['용담댐', '안천면,용담면'], ['운일암반일암', '주천면'], ['천황사', '정천면'], ['진안군청', '진안읍'], ['진안역사박물관', '진안읍']],
  },
  {
    id: 'kr:sgg:52730',   // 무주군
    ko: [
      '무주군은 읍 한 곳과 면 다섯 곳으로 이루어져 있고, 충청남도와 충청북도, 경상북도, 경상남도와 모두 맞닿아 있어요. 가장 넓은 곳은 설천면이고, 가장 작은 곳은 맨 서쪽의 부남면이에요. 맨 북쪽은 무주읍, 맨 남쪽은 안성면, 맨 동쪽은 무풍면이에요.',
      '태권도원과 무주덕유산리조트, 바위에 뚫린 문인 라제통문은 설천면에 있어요. 조선왕조실록을 보관하던 적상산사고지는 적상면이에요. 무주군청과 무주향교, 최북미술관은 무주읍에서 찾아요. 설천면은 다른 읍·면 네 곳과 맞닿아 있어요.',
    ],
    en: [
      'Muju is made up of one town and five townships, and it touches Chungnam, Chungbuk, Gyeongbuk and Gyeongnam. The largest area is Seolcheon-myeon, and the smallest is Bunam-myeon at the western end. The northernmost is Muju-eup, the southernmost is Anseong-myeon, and the easternmost is Mupung-myeon.',
      'Taekwondowon, Muju Deogyusan Resort and Najetongmun, a gate cut through rock, are in Seolcheon-myeon. The Jeoksangsan Archive, where the Annals of the Joseon Dynasty were kept, is in Jeoksang-myeon. The Muju county office, Muju Hyanggyo, an old Confucian school, and the Choe Buk Art Museum are in Muju-eup. Seolcheon-myeon touches four of the other areas.',
    ],
    facts: ['수 6', '이웃구 금산군,영동군,김천시,거창군', '넓은 설천면', '좁은 부남면', '끝 서 부남면', '끝 북 무주읍', '끝 남 안성면', '끝 동 무풍면', '이웃 설천면 4'],
    marks: [['태권도원', '설천면'], ['무주덕유산리조트', '설천면'], ['라제통문', '설천면'], ['적상산사고지', '적상면'], ['무주군청', '무주읍'], ['무주향교', '무주읍'], ['최북미술관', '무주읍']],
  },
  {
    id: 'kr:sgg:52740',   // 장수군
    ko: [
      '장수군은 읍 한 곳과 면 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 번암면이고, 가장 작은 곳은 맨 서쪽의 산서면이에요. 계북면은 맨 북쪽이면서 맨 동쪽이에요. 장수읍은 계남면, 번암면, 산서면, 천천면과 맞닿아 있어요.',
      '금강이 시작되는 샘으로 알려진 뜬봉샘은 장수읍에 있어요. 장수군청도 장수읍이에요. 와룡자연휴양림은 천천면, 맑은 물이 흐르는 지지계곡은 번암면, 장수역사전시관은 장계면에서 찾아요. 동쪽은 경상남도 함양군, 남쪽은 남원시와 맞닿아 있어요.',
    ],
    en: [
      'Jangsu is made up of one town and six townships. The largest area is Beonam-myeon at the southern end, and the smallest is Sanseo-myeon at the western end. Gyebuk-myeon is both the northernmost and the easternmost. Jangsu-eup touches Gyenam-myeon, Beonam-myeon, Sanseo-myeon and Cheoncheon-myeon.',
      'Tteunbongsaem, the spring known as the start of the Geumgang River, is in Jangsu-eup. The Jangsu county office is in Jangsu-eup too. Waryong Recreational Forest is in Cheoncheon-myeon, Jiji Valley with its clear water is in Beonam-myeon, and the Jangsu History Hall is in Janggye-myeon. Jangsu touches Hamyang in Gyeongnam to the east and Namwon to the south.',
    ],
    facts: ['수 7', '넓은 번암면', '끝 남 번암면', '좁은 산서면', '끝 서 산서면', '끝 북 계북면', '끝 동 계북면', '이웃 장수읍 4', '맞붙음 장수읍 계남면', '맞붙음 장수읍 천천면', '이웃구 함양군,남원시'],
    marks: [['뜬봉샘', '장수읍'], ['장수군청', '장수읍'], ['와룡자연휴양림', '천천면'], ['지지계곡', '번암면'], ['장수역사전시관', '장계면']],
  },
  {
    id: 'kr:sgg:52750',   // 임실군
    ko: [
      '임실군은 읍 한 곳과 면 열한 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 운암면이고, 가장 작은 곳은 지사면이에요. 맨 북쪽은 관촌면, 맨 남쪽은 덕치면, 맨 동쪽은 성수면이에요. 임실읍은 둘레의 면 일곱 곳과 맞닿아 있어요.',
      '치즈 만들기를 해 볼 수 있는 임실치즈테마파크와 산속의 절 상이암은 성수면에 있어요. 호수 가운데의 붕어섬은 운암면, 주인을 살린 개 이야기가 전하는 오수의견공원은 오수면이에요. 사선대는 관촌면, 국립임실호국원과 필봉농악전수관은 강진면에서 찾아요.',
    ],
    en: [
      'Imsil is made up of one town and eleven townships. The largest area is Unam-myeon at the western end, and the smallest is Jisa-myeon. The northernmost is Gwanchon-myeon, the southernmost is Deokchi-myeon, and the easternmost is Seongsu-myeon. Imsil-eup touches seven townships around it.',
      'Imsil Cheese Theme Park, where visitors can try making cheese, and the mountain temple Sangiam are in Seongsu-myeon. Bungeoseom, an island in the middle of a lake, is in Unam-myeon, and Osu Uigyeon Park, named for a dog said to have saved its owner, is in Osu-myeon. Saseondae is in Gwanchon-myeon, and Imsil National Cemetery and the Pilbong Nongak Center, for farmers\' music, are in Gangjin-myeon.',
    ],
    facts: ['수 12', '넓은 운암면', '끝 서 운암면', '좁은 지사면', '끝 북 관촌면', '끝 남 덕치면', '끝 동 성수면', '이웃 임실읍 7'],
    marks: [['임실치즈테마파크', '성수면'], ['상이암', '성수면'], ['붕어섬', '운암면'], ['오수의견공원', '오수면'], ['사선대', '관촌면'], ['국립임실호국원', '강진면'], ['필봉농악전수관', '강진면']],
  },
  {
    id: 'kr:sgg:52770',   // 순창군
    ko: [
      '순창군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 구림면이고, 가장 작은 곳은 유등면이에요. 맨 북쪽은 쌍치면, 맨 남쪽은 풍산면, 맨 동쪽은 동계면, 맨 서쪽은 복흥면이에요. 순창읍은 둘레의 면 다섯 곳과 맞닿아 있어요.',
      '단풍으로 이름난 강천산의 절 강천사는 팔덕면에 있어요. 순창군청은 순창읍이고, 만일사는 구림면, 구암사는 복흥면에서 찾아요. 남쪽은 광주특별시 담양군·곡성군, 북쪽은 임실군·정읍시, 동쪽은 남원시와 맞닿아 있어요.',
    ],
    en: [
      'Sunchang is made up of one town and ten townships. The largest area is Gurim-myeon, and the smallest is Yudeung-myeon. The northernmost is Ssangchi-myeon, the southernmost is Pungsan-myeon, the easternmost is Donggye-myeon, and the westernmost is Bokheung-myeon. Sunchang-eup touches five townships around it.',
      'Gangcheonsa, a temple on Gangcheonsan, a mountain known for its autumn leaves, is in Paldeok-myeon. The Sunchang county office is in Sunchang-eup, Manilsa Temple is in Gurim-myeon, and Guamsa Temple is in Bokheung-myeon. Sunchang touches Damyang and Gokseong in Jeonnam-Gwangju to the south, Imsil and Jeongeup to the north and Namwon to the east.',
    ],
    facts: ['수 11', '넓은 구림면', '좁은 유등면', '끝 북 쌍치면', '끝 남 풍산면', '끝 동 동계면', '끝 서 복흥면', '이웃 순창읍 5', '이웃구 담양군,곡성군,임실군,정읍시,남원시'],
    marks: [['강천사', '팔덕면'], ['순창군청', '순창읍'], ['만일사', '구림면'], ['구암사', '복흥면']],
  },
  {
    id: 'kr:sgg:52790',   // 고창군
    ko: [
      '고창군은 읍 한 곳과 면 열세 곳으로 이루어져 있고, 서쪽과 북쪽이 바다와 닿아 있어요. 가장 넓은 곳은 아산면이고, 가장 작은 곳은 맨 동쪽의 성내면이에요. 맨 북쪽은 부안면, 맨 남쪽은 대산면, 맨 서쪽은 상하면이에요. 아산면은 둘레의 읍·면 여덟 곳과 맞닿아 있어요.',
      '동백꽃으로 이름난 절 선운사는 아산면에 있어요. 돌로 쌓은 고창읍성과 세계유산인 고창고인돌유적은 고창읍이에요. 봄이면 청보리밭이 펼쳐지는 학원농장은 공음면, 무장읍성은 무장면, 구시포해수욕장은 상하면에서 찾아요. 부안면은 옆의 부안군이 아니라 고창군에 있는 면이에요.',
    ],
    en: [
      'Gochang is made up of one town and thirteen townships, and it meets the sea to the west and north. The largest area is Asan-myeon, and the smallest is Seongnae-myeon at the eastern end. The northernmost is Buan-myeon, the southernmost is Daesan-myeon, and the westernmost is Sangha-myeon. Asan-myeon touches eight areas around it.',
      'Seonunsa, a temple known for its camellias, is in Asan-myeon. Gochangeupseong, an old stone fortress, and the Gochang Dolmen Site, a World Heritage Site, are in Gochang-eup. Hagwon Farm, with its green barley fields in spring, is in Gongeum-myeon, Mujangeupseong Fortress is in Mujang-myeon, and Gusipo Beach is in Sangha-myeon. Buan-myeon is a township in Gochang, not in Buan next door.',
    ],
    facts: ['수 14', '넓은 아산면', '좁은 성내면', '끝 동 성내면', '끝 북 부안면', '끝 남 대산면', '끝 서 상하면', '이웃 아산면 8', '이웃구 부안군', '이름 부안면'],
    marks: [['선운사', '아산면'], ['고창읍성', '고창읍'], ['고창고인돌유적', '고창읍'], ['학원농장', '공음면'], ['무장읍성', '무장면'], ['구시포해수욕장', '상하면']],
  },
  {
    id: 'kr:sgg:52800',   // 부안군
    ko: [
      '부안군은 읍 한 곳과 면 열두 곳으로 이루어져 있어요. 가장 넓은 곳은 변산면이고, 가장 작은 곳은 섬으로 된 위도면이에요. 위도면은 맨 서쪽이면서 맨 남쪽이에요. 맨 북쪽은 계화면, 맨 동쪽은 백산면이에요. 행안면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '책을 쌓은 듯한 바닷가 절벽 채석강과 변산해수욕장, 직소폭포는 변산면에 있어요. 전나무 숲길로 이름난 내소사와 소금을 만드는 곰소염전은 진서면, 개암사는 상서면이에요. 고려청자를 보여 주는 부안청자박물관은 보안면, 부안군청은 부안읍에서 찾아요.',
    ],
    en: [
      'Buan is made up of one town and twelve townships. The largest area is Byeonsan-myeon, and the smallest is Wido-myeon, which is made of islands. Wido-myeon is both the westernmost and the southernmost. The northernmost is Gyehwa-myeon, and the easternmost is Baeksan-myeon. Haengan-myeon touches six areas around it.',
      'Chaeseokgang, a cliff by the sea that looks like a stack of books, Byeonsan Beach and Jikso Falls are in Byeonsan-myeon. Naesosa, a temple known for its fir tree path, and Gomso Salt Farm are in Jinseo-myeon, and Gaeamsa Temple is in Sangseo-myeon. The Buan Celadon Museum, which shows Goryeo celadon, is in Boan-myeon, and the Buan county office is in Buan-eup.',
    ],
    facts: ['수 13', '넓은 변산면', '좁은 위도면', '끝 서 위도면', '끝 남 위도면', '끝 북 계화면', '끝 동 백산면', '이웃 행안면 6'],
    marks: [['채석강', '변산면'], ['변산해수욕장', '변산면'], ['직소폭포', '변산면'], ['내소사', '진서면'], ['곰소염전', '진서면'], ['개암사', '상서면'], ['부안청자박물관', '보안면'], ['부안군청', '부안읍']],
  },
];
