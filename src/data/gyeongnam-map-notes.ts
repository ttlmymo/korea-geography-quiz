// 경남 18개 시·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const GYEONGNAM_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:48121',   // 창원시 의창구
    ko: [
      '의창구는 창원시의 북쪽이에요. 가장 넓은 곳은 북면이고, 북면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 명곡동이에요. 맨 남쪽은 팔룡동, 맨 동쪽은 대산면이에요. 겨울이면 철새가 찾아오는 주남저수지는 동읍에 있어요. 창원대학교와 창원중앙역, 경남도립미술관은 봉림동이고, 창원역은 의창동, 창원컨벤션센터는 팔룡동에서 찾아요.',
    ],
    en: [
      'Uichang-gu is the northern part of Changwon. The largest area is Buk-myeon, which is both the northernmost and the westernmost. The smallest is Myeonggok-dong. The southernmost is Pallyong-dong, and the easternmost is Daesan-myeon. Junam Reservoir, where migrating birds come in winter, is in Dong-eup. Changwon National University, Changwon Jungang Station and Gyeongnam Art Museum are in Bongnim-dong, Changwon Station is in Uichang-dong, and the Changwon Convention Center is in Pallyong-dong.',
    ],
    facts: ['수 7', '넓은 북면', '끝 북 북면', '끝 서 북면', '좁은 명곡동', '끝 남 팔룡동', '끝 동 대산면'],
    marks: [['주남저수지', '동읍'], ['창원대학교', '봉림동'], ['창원중앙역', '봉림동'], ['경남도립미술관', '봉림동'], ['창원역', '의창동'], ['창원컨벤션센터', '팔룡동']],
  },
  {
    id: 'kr:sgg:48123',   // 창원시 성산구
    ko: [
      '성산구는 읍과 면 없이 동 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 웅남동이고, 웅남동은 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 곳은 상남동이에요. 맨 북쪽은 반송동, 맨 동쪽은 성주동이에요. 오래된 절 성주사와 성산구청은 성주동에 있어요. 창원축구센터는 사파동, 한국폴리텍대학 창원캠퍼스는 중앙동에서 찾아요.',
    ],
    en: [
      'Seongsan-gu is made up of eight neighborhoods, with no towns or townships. The largest is Ungnam-dong, which is both the southernmost and the westernmost. The smallest is Sangnam-dong. The northernmost is Bansong-dong, and the easternmost is Seongju-dong. The old temple Seongjusa and the Seongsan-gu office are in Seongju-dong. Changwon Football Center is in Sapa-dong, and the Changwon campus of Korea Polytechnics is in Jungang-dong.',
    ],
    facts: ['수 8', '넓은 웅남동', '끝 남 웅남동', '끝 서 웅남동', '좁은 상남동', '끝 북 반송동', '끝 동 성주동'],
    marks: [['성주사', '성주동'], ['성산구청', '성주동'], ['창원축구센터', '사파동'], ['한국폴리텍대학 창원캠퍼스', '중앙동']],
  },
  {
    id: 'kr:sgg:48125',   // 창원시 마산합포구
    ko: [
      '마산합포구는 창원시의 남서쪽이에요. 가장 넓은 곳은 맨 서쪽의 진전면이고, 가장 작은 곳은 합포동이에요. 구산면은 맨 남쪽이면서 맨 동쪽이고, 맨 북쪽은 산호동이에요. 남쪽의 넓은 땅은 면 네 곳이, 북쪽의 좁은 땅은 동 열한 곳이 나누고 있어요. 경남대학교는 월영동에 있어요. 다리를 건너 걸어 들어가는 섬 저도는 구산면에서 찾아요.',
    ],
    en: [
      'Masanhappo-gu is the southwestern part of Changwon. The largest area is Jinjeon-myeon at the western end, and the smallest is Happo-dong. Gusan-myeon is both the southernmost and the easternmost, and the northernmost is Sanho-dong. Four townships share the wide land in the south, and eleven neighborhoods share the narrow land in the north. Kyungnam University is in Woryeong-dong. Jeodo, an island people can walk to over a bridge, is in Gusan-myeon.',
    ],
    facts: ['수 15', '넓은 진전면', '끝 서 진전면', '좁은 합포동', '끝 남 구산면', '끝 동 구산면', '끝 북 산호동'],
    marks: [['경남대학교', '월영동'], ['저도', '구산면']],
    zooms: [{ ko: '시내의 동 아홉 곳', en: 'the nine neighborhoods in the city center', of: ['교방동', '산호동', '합포동', '오동동', '반월중앙동', '자산동', '완월동', '문화동', '월영동'] }],
  },
  {
    id: 'kr:sgg:48127',   // 창원시 마산회원구
    ko: [
      '마산회원구는 읍 한 곳과 동 열한 곳으로 이루어져 있어요. 구의 절반이 넘는 땅이 내서읍이에요. 내서읍은 맨 북쪽이면서 맨 서쪽이고, 맨 동쪽은 봉암동이에요. 가장 작은 곳은 회원1동이에요. 마산대학교는 내서읍에 있어요. 마산역은 석전동, 창신대학교는 합성2동에서 찾아요.',
    ],
    en: [
      'Masanhoewon-gu is made up of one town and eleven neighborhoods. More than half of the district is Naeseo-eup. Naeseo-eup is both the northernmost and the westernmost, and the easternmost is Bongam-dong. The smallest is Hoewon 1-dong. Masan University is in Naeseo-eup. Masan Station is in Seokjeon-dong, and Changshin University is in Hapseong 2-dong.',
    ],
    facts: ['수 12', '넓은 내서읍', '몫 0.50 내서읍', '끝 북 내서읍', '끝 서 내서읍', '끝 동 봉암동', '좁은 회원1동'],
    marks: [['마산대학교', '내서읍'], ['마산역', '석전동'], ['창신대학교', '합성2동']],
  },
  {
    id: 'kr:sgg:48129',   // 창원시 진해구
    ko: [
      '진해구는 창원시의 남동쪽이에요. 가장 넓은 곳은 웅동1동이고, 가장 작은 곳은 이동이에요. 맨 북쪽은 여좌동, 맨 동쪽은 웅동2동이고, 충무동은 맨 남쪽이면서 맨 서쪽이에요. 벚꽃으로 이름난 여좌천과 진해역은 여좌동에 있어요. 해군사관학교와 제황산공원은 충무동, 진해해양공원과 웅천읍성은 웅천동, 진해루는 경화동에서 찾아요.',
    ],
    en: [
      'Jinhae-gu is the southeastern part of Changwon. The largest neighborhood is Ungdong 1-dong, and the smallest is I-dong. The northernmost is Yeojwa-dong, the easternmost is Ungdong 2-dong, and Chungmu-dong is both the southernmost and the westernmost. Yeojwacheon Stream, known for its cherry blossoms, and Jinhae Station are in Yeojwa-dong. The Naval Academy and Jehwangsan Park are in Chungmu-dong, Jinhae Marine Park and Ungcheoneupseong Fortress are in Ungcheon-dong, and Jinhaeru Pavilion is in Gyeonghwa-dong.',
    ],
    facts: ['수 13', '넓은 웅동1동', '좁은 이동', '끝 북 여좌동', '끝 동 웅동2동', '끝 남 충무동', '끝 서 충무동'],
    marks: [['여좌천', '여좌동'], ['진해역', '여좌동'], ['해군사관학교', '충무동'], ['제황산공원', '충무동'], ['진해해양공원', '웅천동'], ['웅천읍성', '웅천동'], ['진해루', '경화동']],
    zooms: [{ ko: '작은 동 여섯 곳', en: 'the six smaller neighborhoods', of: ['경화동', '병암동', '이동', '태백동', '석동', '덕산동'] }],
  },
  {
    id: 'kr:sgg:48170',   // 진주시
    ko: [
      '진주시는 읍 한 곳과 면 열다섯 곳, 동 열네 곳으로 이루어져 있어요. 가장 넓은 곳은 명석면이고, 가장 작은 곳은 신안동이에요. 맨 북쪽은 미천면, 맨 남쪽은 금곡면, 맨 동쪽은 이반성면, 맨 서쪽은 수곡면이에요. 시내의 동은 가운데에 모여 있고, 면이 그 둘레를 감싸고 있어요.',
      '임진왜란 때 큰 싸움이 벌어진 진주성은 성북동에 있어요. 성안의 누각 촉석루와 국립진주박물관도 성북동이에요. 진주역과 경상국립대학교는 가호동, 진주시청은 상대동이에요. 한국토지주택공사는 충무공동, 경상남도수목원은 이반성면에서 찾아요.',
    ],
    en: [
      'Jinju is made up of one town, fifteen townships and fourteen neighborhoods. The largest area is Myeongseok-myeon, and the smallest is Sinan-dong. The northernmost is Micheon-myeon, the southernmost is Geumgok-myeon, the easternmost is Ibanseong-myeon, and the westernmost is Sugok-myeon. The neighborhoods are gathered in the middle, and the townships wrap around them.',
      'Jinjuseong, a fortress where a great battle was fought in the Imjin War, is in Seongbuk-dong. The pavilion Chokseongnu and Jinju National Museum, both inside the fortress, are in Seongbuk-dong too. Jinju Station and Gyeongsang National University are in Gaho-dong, and Jinju City Hall is in Sangdae-dong. The Korea Land and Housing Corporation is in Chungmugong-dong, and Gyeongnam Arboretum is in Ibanseong-myeon.',
    ],
    facts: ['수 30', '넓은 명석면', '좁은 신안동', '끝 북 미천면', '끝 남 금곡면', '끝 동 이반성면', '끝 서 수곡면'],
    marks: [['진주성', '성북동'], ['촉석루', '성북동'], ['국립진주박물관', '성북동'], ['진주역', '가호동'], ['경상국립대학교', '가호동'], ['진주시청', '상대동'], ['한국토지주택공사', '충무공동'], ['경상남도수목원', '이반성면']],
    zooms: [{ ko: '시내의 동 열두 곳', en: 'the twelve neighborhoods in the city center', of: ['천전동', '성북동', '중앙동', '상봉동', '상대동', '하대동', '상평동', '평거동', '신안동', '이현동', '충무공동', '가호동'] }],
  },
  {
    id: 'kr:sgg:48220',   // 통영시
    ko: [
      '통영시는 읍 한 곳과 면 여섯 곳, 동 여덟 곳으로 이루어져 있고, 바다에 섬이 아주 많아요. 가장 넓은 곳은 맨 북쪽의 광도면이고, 가장 작은 곳은 중앙동이에요. 맨 남쪽은 욕지면, 맨 동쪽은 한산면, 맨 서쪽은 사량면이에요. 이 세 면은 모두 섬으로 이루어져 있어요.',
      '이순신 장군이 크게 이긴 바다 앞의 한산도와 제승당은 한산면에 있어요. 조선 수군의 본부였던 세병관은 중앙동, 벽화 마을 동피랑과 바다가 보이는 이순신공원은 정량동이에요. 욕지도는 욕지면에서 찾아요.',
    ],
    en: [
      'Tongyeong is made up of one town, six townships and eight neighborhoods, and it has a great many islands. The largest area is Gwangdo-myeon at the northern end, and the smallest is Jungang-dong. The southernmost is Yokji-myeon, the easternmost is Hansan-myeon, and the westernmost is Saryang-myeon. All three of these townships are made of islands.',
      'Hansando Island, by the sea where Admiral Yi Sun-sin won a great battle, and Jeseungdang are in Hansan-myeon. Sebyeonggwan, once the headquarters of the Joseon navy, is in Jungang-dong, and Dongpirang, a village of wall paintings, and Yi Sun-sin Park, which looks out over the sea, are in Jeongnyang-dong. Yokjido Island is in Yokji-myeon.',
    ],
    facts: ['수 15', '넓은 광도면', '끝 북 광도면', '좁은 중앙동', '끝 남 욕지면', '끝 동 한산면', '끝 서 사량면', '섬들 욕지면,한산면,사량면'],
    marks: [['한산도', '한산면'], ['제승당', '한산면'], ['세병관', '중앙동'], ['동피랑', '정량동'], ['이순신공원', '정량동'], ['욕지도', '욕지면']],
    zooms: [{ ko: '시내의 동 여덟 곳', en: 'the eight neighborhoods in the city center', of: ['도천동', '명정동', '중앙동', '정량동', '북신동', '무전동', '미수동', '봉평동'] }],
  },
  {
    id: 'kr:sgg:48240',   // 사천시
    ko: [
      '사천시는 읍 한 곳과 면 일곱 곳, 동 여섯 곳으로 이루어져 있고, 남쪽은 바다와 닿아 있어요. 가장 넓은 곳은 곤명면이고, 곤명면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 동서금동이에요. 맨 남쪽은 동서동, 맨 동쪽은 정동면이에요. 사남면은 둘레의 읍·면·동 여섯 곳과 맞닿아 있어요.',
      '비행기를 만드는 곳답게 항공우주박물관은 사남면에, 사천공항은 사천읍에 있어요. 사천시청과 선진리성은 용현면이에요. 바다 위를 지나는 사천바다케이블카와 삼천포대교는 동서동, 오래된 절 다솔사는 곤명면, 남일대해수욕장은 향촌동에서 찾아요.',
    ],
    en: [
      'Sacheon is made up of one town, seven townships and six neighborhoods, and it meets the sea to the south. The largest area is Gonmyeong-myeon, which is both the northernmost and the westernmost. The smallest is Dongseogeum-dong. The southernmost is Dongseo-dong, and the easternmost is Jeongdong-myeon. Sanam-myeon touches six areas around it.',
      'Airplanes are made here, and the Aerospace Museum is in Sanam-myeon, while Sacheon Airport is in Sacheon-eup. Sacheon City Hall and Seonjinriseong Fortress are in Yonghyeon-myeon. The Sacheon Sea Cable Car, which runs over the water, and Samcheonpo Bridge are in Dongseo-dong, the old temple Dasolsa is in Gonmyeong-myeon, and Namildae Beach is in Hyangchon-dong.',
    ],
    facts: ['수 14', '넓은 곤명면', '끝 북 곤명면', '끝 서 곤명면', '좁은 동서금동', '끝 남 동서동', '끝 동 정동면', '이웃 사남면 6'],
    marks: [['항공우주박물관', '사남면'], ['사천공항', '사천읍'], ['사천시청', '용현면'], ['선진리성', '용현면'], ['사천바다케이블카', '동서동'], ['삼천포대교', '동서동'], ['다솔사', '곤명면'], ['남일대해수욕장', '향촌동']],
  },
  {
    id: 'kr:sgg:48250',   // 김해시
    ko: [
      '김해시는 읍 한 곳과 면 여섯 곳, 동 열두 곳으로 이루어져 있어요. 가장 넓은 곳은 상동면이고, 가장 작은 곳은 회현동이에요. 맨 북쪽은 생림면, 맨 남쪽은 장유3동, 맨 동쪽은 대동면, 맨 서쪽은 진영읍이에요. 북부동은 둘레의 면과 동 일곱 곳과 맞닿아 있어요.',
      '옛 나라 금관가야를 세운 수로왕의 무덤 수로왕릉은 회현동에 있어요. 수로왕비릉과 대성동고분박물관은 북부동이에요. 김해가야테마파크와 인제대학교는 활천동, 봉하마을은 진영읍, 클레이아크김해미술관은 진례면에서 찾아요.',
    ],
    en: [
      'Gimhae is made up of one town, six townships and twelve neighborhoods. The largest area is Sangdong-myeon, and the smallest is Hoehyeon-dong. The northernmost is Saengnim-myeon, the southernmost is Jangyu 3-dong, the easternmost is Daedong-myeon, and the westernmost is Jinyeong-eup. Bukbu-dong touches seven areas around it.',
      'The Tomb of King Suro, who founded the old state of Geumgwan Gaya, is in Hoehyeon-dong. The tomb of his queen and the Daeseong-dong Tombs Museum are in Bukbu-dong. Gimhae Gaya Theme Park and Inje University are in Hwalcheon-dong, Bongha Village is in Jinyeong-eup, and the Clayarch Gimhae Museum is in Jillye-myeon.',
    ],
    facts: ['수 19', '넓은 상동면', '좁은 회현동', '끝 북 생림면', '끝 남 장유3동', '끝 동 대동면', '끝 서 진영읍', '이웃 북부동 7'],
    marks: [['수로왕릉', '회현동'], ['수로왕비릉', '북부동'], ['대성동고분박물관', '북부동'], ['김해가야테마파크', '활천동'], ['인제대학교', '활천동'], ['봉하마을', '진영읍'], ['클레이아크김해미술관', '진례면']],
    zooms: [{ ko: '시내의 동 다섯 곳', en: 'the five neighborhoods in the city center', of: ['동상동', '회현동', '부원동', '내외동', '활천동'] }],
  },
  {
    id: 'kr:sgg:48270',   // 밀양시
    ko: [
      '밀양시는 읍 두 곳과 면 아홉 곳, 동 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 단장면이고, 가장 작은 곳은 삼문동이에요. 산내면은 맨 북쪽이면서 맨 동쪽이에요. 맨 남쪽은 하남읍, 맨 서쪽은 무안면이에요. 부북면은 둘레의 면과 동 여덟 곳과 맞닿아 있어요.',
      '강가 언덕의 큰 누각 영남루는 내일동에 있어요. 사명대사를 기리는 표충사는 단장면, 여름에도 얼음이 어는 골짜기 얼음골은 산내면이에요. 돌에서 종소리가 난다는 만어사는 삼랑진읍, 이팝나무가 비치는 연못 위양지는 부북면이에요. 밀양역은 가곡동에서 찾아요.',
    ],
    en: [
      'Miryang is made up of two towns, nine townships and five neighborhoods. The largest area is Danjang-myeon, and the smallest is Sammun-dong. Sannae-myeon is both the northernmost and the easternmost. The southernmost is Hanam-eup, and the westernmost is Muan-myeon. Bubuk-myeon touches eight areas around it.',
      'Yeongnamnu, a large pavilion on a hill by the river, is in Naeil-dong. Pyochungsa, a temple that honors the monk Samyeong, is in Danjang-myeon, and Eoreumgol, a valley where ice forms even in summer, is in Sannae-myeon. Maneosa, a temple whose stones are said to ring like bells, is in Samnangjin-eup, and Wiyangji, a pond that mirrors its fringe trees, is in Bubuk-myeon. Miryang Station is in Gagok-dong.',
    ],
    facts: ['수 16', '넓은 단장면', '좁은 삼문동', '끝 북 산내면', '끝 동 산내면', '끝 남 하남읍', '끝 서 무안면', '이웃 부북면 8'],
    marks: [['영남루', '내일동'], ['표충사', '단장면'], ['얼음골', '산내면'], ['만어사', '삼랑진읍'], ['위양지', '부북면'], ['밀양역', '가곡동']],
    zooms: [{ ko: '시내의 동 다섯 곳', en: 'the five neighborhoods in the city center', of: ['교동', '내이동', '내일동', '삼문동', '가곡동'] }],
  },
  {
    id: 'kr:sgg:48310',   // 거제시
    ko: [
      '거제시는 면 아홉 곳과 동 아홉 곳으로 이루어진 섬 도시예요. 가장 넓은 곳은 동부면이고, 가장 작은 곳은 옥포1동이에요. 맨 북쪽은 장목면, 맨 남쪽은 남부면, 맨 동쪽은 일운면, 맨 서쪽은 둔덕면이에요. 거제면은 둘레의 면과 동 여섯 곳과 맞닿아 있어요.',
      '6·25 전쟁 때의 이야기를 들려주는 거제포로수용소유적공원은 고현동에 있어요. 바위섬 해금강과 언덕 위에 풍차가 선 바람의언덕은 남부면이에요. 꽃과 나무로 가꾼 섬 외도는 일운면, 까만 몽돌이 깔린 학동몽돌해수욕장은 동부면, 가조도는 사등면에서 찾아요.',
    ],
    en: [
      'Geoje is an island city made up of nine townships and nine neighborhoods. The largest area is Dongbu-myeon, and the smallest is Okpo 1-dong. The northernmost is Jangmok-myeon, the southernmost is Nambu-myeon, the easternmost is Irun-myeon, and the westernmost is Dundeok-myeon. Geoje-myeon touches six areas around it.',
      'The Historic Park of Geoje POW Camp, which tells a story from the Korean War, is in Gohyeon-dong. The rocky island Haegeumgang and Windy Hill, with a windmill on top, are in Nambu-myeon. Oedo, an island turned into a garden of flowers and trees, is in Irun-myeon, Hakdong Mongdol Beach, covered with black pebbles, is in Dongbu-myeon, and Gajodo Island is in Sadeung-myeon.',
    ],
    facts: ['수 18', '넓은 동부면', '좁은 옥포1동', '끝 북 장목면', '끝 남 남부면', '끝 동 일운면', '끝 서 둔덕면', '이웃 거제면 6'],
    marks: [['거제포로수용소유적공원', '고현동'], ['해금강', '남부면'], ['바람의언덕', '남부면'], ['외도', '일운면'], ['학동몽돌해수욕장', '동부면'], ['가조도', '사등면']],
  },
  {
    id: 'kr:sgg:48330',   // 양산시
    ko: [
      '양산시는 읍 한 곳과 면 네 곳, 동 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 원동면이고, 원동면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 양주동이에요. 맨 남쪽은 동면, 맨 동쪽은 서창동이에요. 삼성동은 둘레의 면과 동 여섯 곳과 맞닿아 있어요.',
      '세계유산인 큰 절 통도사는 하북면에 있어요. 골짜기의 절 내원사도 하북면이에요. 봄에 매화가 이름난 원동역은 원동면, 양산부산대학교병원은 물금읍, 법기수원지는 동면, 홍룡폭포는 상북면에서 찾아요.',
    ],
    en: [
      'Yangsan is made up of one town, four townships and eight neighborhoods. The largest area is Wondong-myeon, which is both the northernmost and the westernmost. The smallest is Yangju-dong. The southernmost is Dong-myeon, and the easternmost is Seochang-dong. Samseong-dong touches six areas around it.',
      'Tongdosa, a large temple and World Heritage Site, is in Habuk-myeon. Naewonsa, a temple in a valley, is in Habuk-myeon too. Wondong Station, known for its plum blossoms in spring, is in Wondong-myeon, Pusan National University Yangsan Hospital is in Mulgeum-eup, Beopgi Reservoir is in Dong-myeon, and Hongnyong Falls is in Sangbuk-myeon.',
    ],
    facts: ['수 13', '넓은 원동면', '끝 북 원동면', '끝 서 원동면', '좁은 양주동', '끝 남 동면', '끝 동 서창동', '이웃 삼성동 6'],
    marks: [['통도사', '하북면'], ['내원사', '하북면'], ['원동역', '원동면'], ['양산부산대학교병원', '물금읍'], ['법기수원지', '동면'], ['홍룡폭포', '상북면']],
  },
  {
    id: 'kr:sgg:48720',   // 의령군
    ko: [
      '의령군은 읍 한 곳과 면 열두 곳으로 이루어져 있어요. 가장 넓은 곳은 부림면이고, 가장 작은 곳은 칠곡면이에요. 맨 북쪽은 낙서면, 맨 남쪽은 화정면, 맨 동쪽은 지정면, 맨 서쪽은 대의면이에요. 가례면은 둘레의 읍·면 일곱 곳과 맞닿아 있어요.',
      '임진왜란 때 의병을 일으킨 곽재우 장군을 기리는 충익사와 의병박물관은 의령읍에 있어요. 의령군청과 강가의 누각 정암루도 의령읍이에요. 산골짜기의 벽계저수지는 궁류면에서 찾아요. 북쪽은 합천군, 남쪽은 함안군과 진주시와 맞닿아 있어요.',
    ],
    en: [
      'Uiryeong is made up of one town and twelve townships. The largest area is Burim-myeon, and the smallest is Chilgok-myeon. The northernmost is Nakseo-myeon, the southernmost is Hwajeong-myeon, the easternmost is Jijeong-myeon, and the westernmost is Daeui-myeon. Garye-myeon touches seven areas around it.',
      'Chungiksa, a shrine that honors Gwak Jaeu, who raised volunteer soldiers in the Imjin War, and the Uibyeong Museum are in Uiryeong-eup. The Uiryeong county office and Jeongamnu, a pavilion by the river, are in Uiryeong-eup too. Byeokgye Reservoir, in a mountain valley, is in Gungnyu-myeon. Uiryeong touches Hapcheon to the north and Haman and Jinju to the south.',
    ],
    facts: ['수 13', '넓은 부림면', '좁은 칠곡면', '끝 북 낙서면', '끝 남 화정면', '끝 동 지정면', '끝 서 대의면', '이웃 가례면 7', '이웃구 합천군,함안군,진주시'],
    marks: [['충익사', '의령읍'], ['의병박물관', '의령읍'], ['의령군청', '의령읍'], ['정암루', '의령읍'], ['벽계저수지', '궁류면']],
  },
  {
    id: 'kr:sgg:48730',   // 함안군
    ko: [
      '함안군은 읍 두 곳과 면 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 군북면이고, 가장 작은 곳은 함안면이에요. 맨 북쪽은 칠서면, 맨 남쪽은 여항면, 맨 동쪽은 칠원읍이에요. 산인면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '옛 나라 아라가야의 무덤이 모인 말이산고분군은 가야읍에 있어요. 함안박물관과 함안군청도 가야읍이에요. 기차가 서는 함안역은 함안면, 둘레에 숲이 우거진 입곡저수지는 산인면, 강가의 악양생태공원은 대산면에서 찾아요.',
    ],
    en: [
      'Haman is made up of two towns and eight townships. The largest area is Gunbuk-myeon at the western end, and the smallest is Haman-myeon. The northernmost is Chilseo-myeon, the southernmost is Yeohang-myeon, and the easternmost is Chirwon-eup. Sanin-myeon touches six areas around it.',
      'The Marisan Tombs, a group of tombs from the old state of Ara Gaya, are in Gaya-eup. Haman Museum and the Haman county office are in Gaya-eup too. Haman Station is in Haman-myeon, Ipgok Reservoir, with thick woods around it, is in Sanin-myeon, and Agyang Ecological Park by the river is in Daesan-myeon.',
    ],
    facts: ['수 10', '넓은 군북면', '끝 서 군북면', '좁은 함안면', '끝 북 칠서면', '끝 남 여항면', '끝 동 칠원읍', '이웃 산인면 6'],
    marks: [['말이산 고분군', '가야읍'], ['함안박물관', '가야읍'], ['함안군청', '가야읍'], ['함안역', '함안면'], ['입곡저수지', '산인면'], ['악양생태공원', '대산면']],
  },
  {
    id: 'kr:sgg:48740',   // 창녕군
    ko: [
      '창녕군은 읍 두 곳과 면 열두 곳으로 이루어져 있어요. 가장 넓은 곳은 창녕읍이고, 가장 작은 곳은 대지면이에요. 맨 북쪽은 성산면이고, 부곡면은 맨 남쪽이면서 맨 동쪽이에요. 맨 서쪽은 이방면이에요. 유어면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '신라 진흥왕이 세운 비석인 창녕신라진흥왕척경비와 창녕박물관은 창녕읍에 있어요. 우리나라에서 가장 넓은 늪인 우포늪을 알려 주는 우포늪생태관은 유어면이에요. 무지개 모양 돌다리 만년교는 영산면, 화왕산자연휴양림은 고암면에서 찾아요.',
    ],
    en: [
      'Changnyeong is made up of two towns and twelve townships. The largest area is Changnyeong-eup, and the smallest is Daeji-myeon. The northernmost is Seongsan-myeon, and Bugok-myeon is both the southernmost and the easternmost. The westernmost is Ibang-myeon. Yueo-myeon touches six areas around it.',
      'The stone monument that King Jinheung of Silla set up in Changnyeong and Changnyeong Museum are in Changnyeong-eup. The Upo Wetland Center, about the largest inland wetland in Korea, is in Yueo-myeon. Mannyeongyo, a stone bridge shaped like a rainbow, is in Yeongsan-myeon, and Hwawangsan Recreational Forest is in Goam-myeon.',
    ],
    facts: ['수 14', '넓은 창녕읍', '좁은 대지면', '끝 북 성산면', '끝 남 부곡면', '끝 동 부곡면', '끝 서 이방면', '이웃 유어면 6'],
    marks: [['창녕신라진흥왕척경비', '창녕읍'], ['창녕박물관', '창녕읍'], ['우포늪생태관', '유어면'], ['만년교', '영산면'], ['화왕산자연휴양림', '고암면']],
  },
  {
    id: 'kr:sgg:48820',   // 고성군
    ko: [
      '고성군은 읍 한 곳과 면 열세 곳으로 이루어져 있고, 남쪽은 바다와 닿아 있어요. 가장 넓은 곳은 맨 동쪽의 동해면이고, 가장 작은 곳은 구만면이에요. 맨 북쪽은 개천면, 맨 남쪽은 하일면, 맨 서쪽은 하이면이에요. 상리면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '공룡 발자국이 남은 바닷가 상족암과 고성공룡박물관은 하이면에 있어요. 옛 나라 소가야의 무덤인 송학동고분군과 고성군청은 고성읍이에요. 옥천사는 개천면, 당항포관광지는 회화면, 문수암은 상리면에서 찾아요. 강원특별자치도에도 이름이 같은 고성군이 있어요.',
    ],
    en: [
      'Goseong is made up of one town and thirteen townships, and it meets the sea to the south. The largest area is Donghae-myeon at the eastern end, and the smallest is Guman-myeon. The northernmost is Gaecheon-myeon, the southernmost is Hail-myeon, and the westernmost is Hai-myeon. Sangni-myeon touches six areas around it.',
      'Sangjogam, a seashore where dinosaur footprints remain, and the Goseong Dinosaur Museum are in Hai-myeon. The Songhak-dong Tombs, from the old state of So Gaya, and the Goseong county office are in Goseong-eup. Okcheonsa Temple is in Gaecheon-myeon, the Danghangpo Tourist Site is in Hoehwa-myeon, and Munsuam Hermitage is in Sangni-myeon. There is another county named Goseong in Gangwon.',
    ],
    facts: ['수 14', '넓은 동해면', '끝 동 동해면', '좁은 구만면', '끝 북 개천면', '끝 남 하일면', '끝 서 하이면', '이웃 상리면 6'],
    marks: [['상족암', '하이면'], ['고성공룡박물관', '하이면'], ['송학동 고분군', '고성읍'], ['고성군청', '고성읍'], ['옥천사', '개천면'], ['당항포', '회화면'], ['문수암', '상리면']],
  },
  {
    id: 'kr:sgg:48840',   // 남해군
    ko: [
      '남해군은 섬으로만 이루어진 군이에요. 읍 한 곳과 면 아홉 곳이 있고, 다리를 건너 하동군과 사천시로 이어져요. 가장 넓은 곳은 맨 동쪽의 창선면이고, 가장 작은 곳은 맨 남쪽의 미조면이에요. 맨 북쪽은 설천면, 맨 서쪽은 서면이에요.',
      '독일에서 일하고 돌아온 사람들이 모여 사는 독일마을은 삼동면에 있어요. 계단처럼 논을 만든 다랭이마을은 남면, 바위산 높은 곳에 앉은 절 보리암은 상주면이에요. 남해군청은 남해읍, 이순신 장군의 마지막 싸움을 알려 주는 이순신영상관은 고현면에서 찾아요.',
    ],
    en: [
      'Namhae is a county made up only of islands. It has one town and nine townships, and bridges join it to Hadong and Sacheon. The largest area is Changseon-myeon at the eastern end, and the smallest is Mijo-myeon at the southern end. The northernmost is Seolcheon-myeon, and the westernmost is Seo-myeon.',
      'The German Village, where people who came home after working in Germany live, is in Samdong-myeon. Daraengi Village, with rice fields built like stairs, is in Nam-myeon, and Boriam, a temple high on a rocky mountain, is in Sangju-myeon. The Namhae county office is in Namhae-eup, and the Yi Sun-sin Memorial Hall, about the admiral\'s last battle, is in Gohyeon-myeon.',
    ],
    facts: ['수 10', '넓은 창선면', '끝 동 창선면', '좁은 미조면', '끝 남 미조면', '끝 북 설천면', '끝 서 서면', '섬'],
    marks: [['독일마을', '삼동면'], ['다랭이마을', '남면'], ['보리암', '상주면'], ['남해군청', '남해읍'], ['이순신영상관', '고현면']],
  },
  {
    id: 'kr:sgg:48850',   // 하동군
    ko: [
      '하동군은 읍 한 곳과 면 열두 곳으로 이루어져 있어요. 가장 넓은 곳은 화개면이고, 화개면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 금성면이에요. 맨 남쪽은 금남면, 맨 동쪽은 옥종면이에요. 고전면은 둘레의 읍·면 일곱 곳과 맞닿아 있어요.',
      '경상도와 전라도 사람이 함께 모이던 화개장터와 차나무로 이름난 쌍계사는 화개면에 있어요. 소설 \'토지\'의 집을 옮겨 놓은 최참판댁은 악양면, 삼성궁은 청암면이에요. 기차가 서는 북천역은 북천면, 하동군청과 강가의 소나무 숲 하동송림공원은 하동읍에서 찾아요.',
    ],
    en: [
      'Hadong is made up of one town and twelve townships. The largest area is Hwagae-myeon, which is both the northernmost and the westernmost. The smallest is Geumseong-myeon. The southernmost is Geumnam-myeon, and the easternmost is Okjong-myeon. Gojeon-myeon touches seven areas around it.',
      'Hwagae Market, where people from Gyeongsang and Jeolla used to meet, and Ssanggyesa, a temple known for its tea plants, are in Hwagae-myeon. Choe Champandaek, a house from the novel Toji, is in Agyang-myeon, and Samseonggung is in Cheongam-myeon. Bukcheon Station is in Bukcheon-myeon, and the Hadong county office and Hadong Songnim Park, a pine grove by the river, are in Hadong-eup.',
    ],
    facts: ['수 13', '넓은 화개면', '끝 북 화개면', '끝 서 화개면', '좁은 금성면', '끝 남 금남면', '끝 동 옥종면', '이웃 고전면 7'],
    marks: [['화개장터', '화개면'], ['쌍계사', '화개면'], ['최참판댁', '악양면'], ['삼성궁', '청암면'], ['북천역', '북천면'], ['하동군청', '하동읍'], ['하동송림공원', '하동읍']],
  },
  {
    id: 'kr:sgg:48860',   // 산청군
    ko: [
      '산청군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 시천면이고, 시천면은 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 곳은 오부면이에요. 맨 북쪽은 생초면, 맨 동쪽은 생비량면이에요. 산청읍은 둘레의 면 일곱 곳과 맞닿아 있어요.',
      '한의학을 배우는 동의보감촌과 돌로 쌓은 무덤 구형왕릉은 금서면에 있어요. 고려 때 문익점이 가져온 목화를 처음 기른 목면시배유지는 단성면, 지리산 골짜기의 절 대원사는 삼장면이에요. 조선의 학자 조식을 기리는 덕천서원과 남명기념관은 시천면에서 찾아요.',
    ],
    en: [
      'Sancheong is made up of one town and ten townships. The largest area is Sicheon-myeon, which is both the southernmost and the westernmost. The smallest is Obu-myeon. The northernmost is Saengcho-myeon, and the easternmost is Saengbiryang-myeon. Sancheong-eup touches seven townships around it.',
      'Donguibogam Village, a place to learn about Korean medicine, and the Tomb of King Guhyeong, built of stone, are in Geumseo-myeon. The field where the cotton that Mun Ikjeom brought back in the Goryeo period was first grown is in Danseong-myeon, and Daewonsa, a temple in a Jirisan valley, is in Samjang-myeon. Deokcheon Seowon, an academy that honors the Joseon scholar Jo Sik, and the Nammyeong Memorial Hall are in Sicheon-myeon.',
    ],
    facts: ['수 11', '넓은 시천면', '끝 남 시천면', '끝 서 시천면', '좁은 오부면', '끝 북 생초면', '끝 동 생비량면', '이웃 산청읍 7'],
    marks: [['동의보감촌', '금서면'], ['구형왕릉', '금서면'], ['목면시배유지', '단성면'], ['산청 대원사', '삼장면'], ['덕천서원', '시천면'], ['남명기념관', '시천면']],
  },
  {
    id: 'kr:sgg:48870',   // 함양군
    ko: [
      '함양군은 읍 한 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 마천면이고, 가장 작은 곳은 유림면이에요. 맨 북쪽은 서상면, 맨 동쪽은 안의면, 맨 서쪽은 백전면이에요. 함양읍은 둘레의 면 일곱 곳과 맞닿아 있어요.',
      '신라 때 최치원이 만들었다고 전하는 숲 상림공원은 함양읍에 있어요. 세계유산인 남계서원은 수동면, 냇가의 정자 거연정과 동호정은 서하면이에요. 옛 누각 광풍루와 용추자연휴양림은 안의면, 지리산 자락의 절 벽송사는 마천면에서 찾아요.',
    ],
    en: [
      'Hamyang is made up of one town and ten townships. The largest area is Macheon-myeon at the southern end, and the smallest is Yurim-myeon. The northernmost is Seosang-myeon, the easternmost is Anui-myeon, and the westernmost is Baekjeon-myeon. Hamyang-eup touches seven townships around it.',
      'Sangnim Park, a forest said to have been made by Choe Chiwon in the Silla period, is in Hamyang-eup. Namgye Seowon, a World Heritage Site, is in Sudong-myeon, and Geoyeonjeong and Donghojeong, pavilions by a stream, are in Seoha-myeon. The old pavilion Gwangpungnu and Yongchu Recreational Forest are in Anui-myeon, and Byeoksongsa, a temple at the foot of Jirisan Mountain, is in Macheon-myeon.',
    ],
    facts: ['수 11', '넓은 마천면', '끝 남 마천면', '좁은 유림면', '끝 북 서상면', '끝 동 안의면', '끝 서 백전면', '이웃 함양읍 7'],
    marks: [['상림공원', '함양읍'], ['남계서원', '수동면'], ['거연정', '서하면'], ['동호정', '서하면'], ['광풍루', '안의면'], ['용추자연휴양림', '안의면'], ['벽송사', '마천면']],
  },
  {
    id: 'kr:sgg:48880',   // 거창군
    ko: [
      '거창군은 읍 한 곳과 면 열한 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 북상면이고, 가장 작은 곳은 마리면이에요. 맨 북쪽은 고제면, 맨 남쪽은 신원면, 맨 동쪽은 가조면이에요. 주상면은 둘레의 읍·면 일곱 곳과 맞닿아 있어요.',
      '맑은 물가에 거북 모양 바위가 있는 수승대와 금원산자연휴양림은 위천면에 있어요. 거창박물관과 거창군청은 거창읍이에요. 6·25 전쟁 때 억울하게 숨진 주민들을 기리는 거창사건추모공원은 신원면, 꽃이 가득한 거창창포원은 남상면에서 찾아요.',
    ],
    en: [
      'Geochang is made up of one town and eleven townships. The largest area is Buksang-myeon at the western end, and the smallest is Mari-myeon. The northernmost is Goje-myeon, the southernmost is Sinwon-myeon, and the easternmost is Gajo-myeon. Jusang-myeon touches seven areas around it.',
      'Suseungdae, a rock shaped like a turtle beside clear water, and Geumwonsan Recreational Forest are in Wicheon-myeon. Geochang Museum and the Geochang county office are in Geochang-eup. Geochang Memorial Park, which remembers local people who were wrongly killed during the Korean War, is in Sinwon-myeon, and Geochang Changpowon, a garden full of flowers, is in Namsang-myeon.',
    ],
    facts: ['수 12', '넓은 북상면', '끝 서 북상면', '좁은 마리면', '끝 북 고제면', '끝 남 신원면', '끝 동 가조면', '이웃 주상면 7'],
    marks: [['수승대', '위천면'], ['금원산자연휴양림', '위천면'], ['거창박물관', '거창읍'], ['거창군청', '거창읍'], ['거창사건추모공원', '신원면'], ['거창창포원', '남상면']],
  },
  {
    id: 'kr:sgg:48890',   // 합천군
    ko: [
      '합천군은 읍 한 곳과 면 열여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 가야면이고, 가장 작은 곳은 초계면이에요. 맨 남쪽은 삼가면, 맨 동쪽은 청덕면, 맨 서쪽은 대병면이에요. 용주면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '팔만대장경을 간직한 해인사와 대장경테마파크는 가야면에 있어요. 옛 거리를 꾸며 영화를 찍는 합천영상테마파크와 황계폭포는 용주면이에요. 합천박물관과 가야 때 무덤인 옥전고분군은 쌍책면, 영암사지는 가회면에서 찾아요.',
    ],
    en: [
      'Hapcheon is made up of one town and sixteen townships. The largest area is Gaya-myeon at the northern end, and the smallest is Chogye-myeon. The southernmost is Samga-myeon, the easternmost is Cheongdeok-myeon, and the westernmost is Daebyeong-myeon. Yongju-myeon touches six areas around it.',
      'Haeinsa, the temple that keeps the Tripitaka Koreana, and the Tripitaka Koreana Theme Park are in Gaya-myeon. Hapcheon Image Theme Park, where films are made on old-style streets, and Hwanggye Falls are in Yongju-myeon. Hapcheon Museum and the Okjeon Tombs from the Gaya period are in Ssangchaek-myeon, and the Yeongamsa Temple Site is in Gahoe-myeon.',
    ],
    facts: ['수 17', '넓은 가야면', '끝 북 가야면', '좁은 초계면', '끝 남 삼가면', '끝 동 청덕면', '끝 서 대병면', '이웃 용주면 6'],
    marks: [['해인사', '가야면'], ['대장경테마파크', '가야면'], ['합천영상테마파크', '용주면'], ['황계폭포', '용주면'], ['합천박물관', '쌍책면'], ['옥전 고분군', '쌍책면'], ['영암사지', '가회면']],
  },
];
