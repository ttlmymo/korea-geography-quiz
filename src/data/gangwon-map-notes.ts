// 강원 18개 시·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const GANGWON_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:51110',   // 춘천시
    ko: [
      '춘천시는 읍과 면, 동을 더해 스물다섯 곳이나 돼요. 시내의 동은 가운데에 촘촘히 모여 있고, 넓은 면이 그 둘레를 감싸고 있어요. 가장 넓은 곳은 맨 동쪽의 북산면이고, 가장 작은 곳은 조운동이에요. 맨 북쪽은 사북면, 맨 남쪽은 남면이에요.',
      '북한강의 섬인 남이섬과 강촌역, 구곡폭포는 남산면에 있어요. 청평사는 북산면, 김유정역은 신동면이에요. 소양강댐은 신북읍과 동면에 걸쳐 있고, 국립춘천박물관은 석사동, 레고랜드는 근화동에서 찾아요.',
    ],
    en: [
      'Chuncheon has as many as 25 towns, townships and neighborhoods. The city neighborhoods sit close together in the middle, and large townships wrap around them. The largest area is Buksan-myeon at the eastern end, and the smallest is Joun-dong. The northernmost is Sabuk-myeon, and the southernmost is Nam-myeon.',
      'Nami Island, an island in the Bukhangang River, is in Namsan-myeon, along with Gangchon Station and Gugok Falls. Cheongpyeongsa Temple is in Buksan-myeon, and Gimyujeong Station is in Sindong-myeon. Soyanggang Dam lies across Sinbuk-eup and Dong-myeon. Chuncheon National Museum is in Seoksa-dong, and Legoland is in Geunhwa-dong.',
    ],
    facts: ['수 25', '넓은 북산면', '끝 동 북산면', '좁은 조운동', '끝 북 사북면', '끝 남 남면'],
    marks: [['남이섬', '남산면'], ['강촌역', '남산면'], ['구곡폭포', '남산면'], ['청평사', '북산면'], ['김유정역', '신동면'], ['소양강댐', '신북읍,동면'], ['국립춘천박물관', '석사동'], ['레고랜드', '근화동']],
    zooms: [{ ko: '시내의 동 열세 곳', en: 'the thirteen neighborhoods in the city center', of: ['교동', '조운동', '약사명동', '근화동', '소양동', '후평1동', '후평2동', '후평3동', '효자1동', '효자2동', '효자3동', '석사동', '퇴계동'] }],
  },
  {
    id: 'kr:sgg:51130',   // 원주시
    ko: [
      '원주시는 강원특별자치도의 남서쪽에 있고, 경기도 여주시·양평군, 충청북도 제천시·충주시와 맞닿아 있어요. 가장 넓은 곳은 맨 동쪽의 신림면이고, 가장 작은 곳은 원인동이에요. 맨 북쪽은 호저면이고, 부론면은 맨 남쪽이면서 맨 서쪽이에요.',
      '원주역은 무실동에 있어요. 뮤지엄산과 소금산 출렁다리는 지정면, 치악산 자락의 구룡사는 소초면이에요. 연세대학교 미래캠퍼스와 한라대학교는 모두 흥업면이고, 상지대학교는 우산동, 옛 절터인 법천사지는 부론면에서 찾아요.',
    ],
    en: [
      'Wonju is in the southwest of Gangwon. It touches Yeoju and Yangpyeong in Gyeonggi Province, and Jecheon and Chungju in North Chungcheong Province. The largest area is Sillim-myeon at the eastern end, and the smallest is Wonin-dong. The northernmost is Hojeo-myeon, and Buron-myeon is both the southernmost and the westernmost.',
      'Wonju Station is in Musil-dong. Museum SAN and the Sogeumsan Suspension Bridge are in Jijeong-myeon, and Guryongsa Temple at the foot of Chiaksan Mountain is in Socho-myeon. Yonsei University Mirae Campus and Halla University are both in Heungeop-myeon, Sangji University is in Usan-dong, and the old temple site Beopcheonsaji is in Buron-myeon.',
    ],
    facts: ['이웃구 여주시,양평군,제천시,충주시', '넓은 신림면', '끝 동 신림면', '좁은 원인동', '끝 북 호저면', '끝 남 부론면', '끝 서 부론면'],
    marks: [['원주역', '무실동'], ['뮤지엄산', '지정면'], ['소금산 출렁다리', '지정면'], ['구룡사', '소초면'], ['연세대학교 미래캠퍼스', '흥업면'], ['한라대학교', '흥업면'], ['상지대학교', '우산동'], ['법천사지', '부론면']],
    zooms: [{ ko: '시내의 작은 동 열한 곳', en: 'the eleven small neighborhoods in the city center', of: ['중앙동', '원인동', '개운동', '명륜1동', '명륜2동', '일산동', '학성동', '단계동', '우산동', '태장1동', '봉산동'] }],
  },
  {
    id: 'kr:sgg:51150',   // 강릉시
    ko: [
      '강릉시는 동쪽이 바다이고, 서쪽은 높은 산이에요. 가장 넓은 곳은 맨 남쪽의 왕산면으로, 강릉 땅의 5분의 1이 넘어요. 가장 작은 곳은 옥천동이에요. 맨 북쪽은 주문진읍, 맨 동쪽은 옥계면, 맨 서쪽은 연곡면이에요.',
      '신사임당과 율곡 이이가 태어난 오죽헌은 경포동에 있고, 경포대와 경포해수욕장도 경포동이에요. 강릉역은 교2동, 강릉시청은 홍제동, 옛 관청인 강릉대도호부관아는 중앙동이에요. 정동진역과 하슬라아트월드는 강동면, 강릉아산병원은 사천면에서 찾아요.',
    ],
    en: [
      'Gangneung has the sea to the east and high mountains to the west. The largest area is Wangsan-myeon at the southern end, which takes up more than a fifth of the city. The smallest is Okcheon-dong. The northernmost is Jumunjin-eup, the easternmost is Okgye-myeon, and the westernmost is Yeongok-myeon.',
      'Ojukheon, the house where Sin Saimdang and her son Yulgok Yi I were born, is in Gyeongpo-dong. Gyeongpodae Pavilion and Gyeongpo Beach are also in Gyeongpo-dong. Gangneung Station is in Gyo 2-dong, Gangneung City Hall is in Hongje-dong, and the old government office called Gangneung Daedohobu Gwana is in Jungang-dong. Jeongdongjin Station and Haslla Art World are in Gangdong-myeon, and Gangneung Asan Hospital is in Sacheon-myeon.',
    ],
    facts: ['넓은 왕산면', '끝 남 왕산면', '몫 0.20 왕산면', '좁은 옥천동', '끝 북 주문진읍', '끝 동 옥계면', '끝 서 연곡면'],
    marks: [['오죽헌', '경포동'], ['경포대', '경포동'], ['경포해수욕장', '경포동'], ['강릉역', '교2동'], ['강릉시청', '홍제동'], ['강릉대도호부관아', '중앙동'], ['정동진역', '강동면'], ['하슬라아트월드', '강동면'], ['강릉아산병원', '사천면']],
    zooms: [{ ko: '시내의 동 열세 곳', en: 'the thirteen neighborhoods in the city center', of: ['홍제동', '중앙동', '옥천동', '교1동', '교2동', '포남1동', '포남2동', '초당동', '송정동', '내곡동', '강남동', '성덕동', '경포동'] }],
  },
  {
    id: 'kr:sgg:51170',   // 동해시
    ko: [
      '동해시에는 읍과 면이 없고 동만 열 곳 있어요. 가장 넓은 동은 산이 많은 남서쪽의 삼화동이에요. 이 동 하나가 동해시 땅의 절반쯤 돼요. 가장 작은 동은 발한동이고, 맨 북쪽은 망상동, 맨 동쪽은 북평동이에요. 부곡동은 다른 동 다섯 곳과 맞닿아 있어요.',
      '무릉계곡과 삼화사는 삼화동, 망상해수욕장은 망상동에 있어요. 동해역은 송정동, 동해시청은 천곡동, 바닷가 언덕의 묵호등대는 묵호동에서 찾아요. 동해시는 묵호읍과 북평읍을 합쳐 만든 시라서, 두 이름이 묵호동과 북평동으로 남아 있어요.',
    ],
    en: [
      'Donghae has no towns or townships, only ten neighborhoods. The largest is Samhwa-dong in the mountainous southwest, which alone takes up about half of the city. The smallest is Balhan-dong, the northernmost is Mangsang-dong, and the easternmost is Bukpyeong-dong. Bugok-dong touches five other neighborhoods.',
      'Mureung Valley and Samhwasa Temple are in Samhwa-dong, and Mangsang Beach is in Mangsang-dong. Donghae Station is in Songjeong-dong, Donghae City Hall is in Cheongok-dong, and Mukho Lighthouse on a hill by the sea is in Mukho-dong. Donghae was made by joining two towns, Mukho-eup and Bukpyeong-eup, and their names live on in Mukho-dong and Bukpyeong-dong.',
    ],
    facts: ['수 10', '넓은 삼화동', '몫 0.45 삼화동', '끝 서 삼화동', '끝 남 삼화동', '좁은 발한동', '끝 북 망상동', '끝 동 북평동', '이웃 부곡동 5', '이름 묵호동,북평동'],
    marks: [['무릉계곡', '삼화동'], ['삼화사', '삼화동'], ['망상해수욕장', '망상동'], ['동해역', '송정동'], ['동해시청', '천곡동'], ['묵호등대', '묵호동']],
  },
  {
    id: 'kr:sgg:51190',   // 태백시
    ko: [
      '태백시는 높은 산으로 둘러싸인 도시이고, 동이 여덟 곳이에요. 가장 넓은 동은 맨 북쪽의 삼수동으로, 태백시 땅의 3분의 1이 넘어요. 가장 작은 동은 황지동이에요. 맨 동쪽은 구문소동이고, 문곡소도동은 맨 서쪽이면서 맨 남쪽이에요.',
      '한강이 시작되는 곳으로 알려진 검룡소와 낙동강이 시작되는 곳으로 알려진 황지연못이 모두 삼수동에 있어요. 태백역과 추전역도 삼수동이에요. 태백석탄박물관은 문곡소도동에서 찾아요. 황연동은 다른 동 여섯 곳과 맞닿아 있어서, 외우는 시작점으로 삼기 좋아요.',
    ],
    en: [
      'Taebaek is a city surrounded by high mountains, and it has eight neighborhoods. The largest is Samsu-dong at the northern end, which takes up more than a third of the city. The smallest is Hwangji-dong. The easternmost is Gumunso-dong, and Mungoksodo-dong is both the westernmost and the southernmost.',
      'Geomnyongso, known as the place where the Hangang (Han River) begins, and Hwangji Pond, known as the place where the Nakdonggang River begins, are both in Samsu-dong. Taebaek Station and Chujeon Station are in Samsu-dong too. The Taebaek Coal Museum is in Mungoksodo-dong. Hwangyeon-dong touches six other neighborhoods, so it is a good place to start learning.',
    ],
    facts: ['수 8', '넓은 삼수동', '끝 북 삼수동', '몫 0.334 삼수동', '좁은 황지동', '끝 동 구문소동', '끝 서 문곡소도동', '끝 남 문곡소도동', '이웃 황연동 6'],
    marks: [['검룡소', '삼수동'], ['황지연못', '삼수동'], ['태백역', '삼수동'], ['추전역', '삼수동'], ['태백석탄박물관', '문곡소도동']],
  },
  {
    id: 'kr:sgg:51210',   // 속초시
    ko: [
      '속초시는 강원특별자치도의 시·군 가운데 땅이 가장 좁아요. 동이 여덟 곳인데, 가장 넓은 대포동이 속초 땅의 5분의 3이 넘어요. 대포동은 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 동은 교동이고, 맨 북쪽은 영랑동이에요.',
      '설악산의 신흥사와 권금성은 대포동에 있어요. 영랑호와 속초등대는 영랑동, 아바이마을은 청호동이에요. 속초관광수산시장은 금호동, 엑스포타워는 조양동, 속초시립박물관은 노학동에서 찾아요. 노학동은 다른 동 여섯 곳과 맞닿아 있어요.',
    ],
    en: [
      'Sokcho has the smallest area of all the cities and counties in Gangwon. It has eight neighborhoods, and the largest, Daepo-dong, takes up more than three fifths of the city. Daepo-dong is both the southernmost and the westernmost. The smallest is Gyo-dong, and the northernmost is Yeongnang-dong.',
      'Sinheungsa Temple and Gwongeumseong Fortress on Seoraksan Mountain are in Daepo-dong. Yeongnangho Lake and Sokcho Lighthouse are in Yeongnang-dong, and Abai Village is in Cheongho-dong. Sokcho Tourist and Fishery Market is in Geumho-dong, Expo Tower is in Joyang-dong, and Sokcho Municipal Museum is in Nohak-dong. Nohak-dong touches six other neighborhoods.',
    ],
    facts: ['수 8', '넓은 대포동', '몫 0.60 대포동', '끝 남 대포동', '끝 서 대포동', '좁은 교동', '끝 북 영랑동', '이웃 노학동 6'],
    marks: [['신흥사', '대포동'], ['권금성', '대포동'], ['영랑호', '영랑동'], ['속초등대', '영랑동'], ['아바이마을', '청호동'], ['속초관광수산시장', '금호동'], ['엑스포타워', '조양동'], ['속초시립박물관', '노학동']],
  },
  {
    id: 'kr:sgg:51230',   // 삼척시
    ko: [
      '삼척시는 읍 두 곳, 면 여섯 곳, 동 네 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 하장면이고, 가장 작은 곳은 정라동이에요. 맨 북쪽은 교동, 맨 남쪽은 가곡면, 맨 동쪽은 원덕읍이에요. 노곡면은 둘레의 읍·면·동 여섯 곳과 맞닿아 있어요.',
      '커다란 석회암 동굴인 환선굴과 대금굴은 신기면에 있어요. 강가 절벽 위의 누각 죽서루는 성내동, 삼척해수욕장은 교동, 맹방해수욕장은 근덕면이에요. 도계역은 도계읍, 해신당공원은 원덕읍에서 찾아요.',
    ],
    en: [
      'Samcheok is made up of two towns, six townships and four neighborhoods. The largest area is Hajang-myeon at the western end, and the smallest is Jeongna-dong. The northernmost is Gyo-dong, the southernmost is Gagok-myeon, and the easternmost is Wondeok-eup. Nogok-myeon touches six areas around it.',
      'The large limestone caves Hwanseongul and Daegeumgul are in Singi-myeon. Jukseoru, a pavilion on a cliff above a river, is in Seongnae-dong, Samcheok Beach is in Gyo-dong, and Maengbang Beach is in Geundeok-myeon. Dogye Station is in Dogye-eup, and Haesindang Park is in Wondeok-eup.',
    ],
    facts: ['수 12', '이름 도계읍,원덕읍,근덕면,하장면,노곡면,미로면,가곡면,신기면,남양동,성내동,교동,정라동', '넓은 하장면', '끝 서 하장면', '좁은 정라동', '끝 북 교동', '끝 남 가곡면', '끝 동 원덕읍', '이웃 노곡면 6'],
    marks: [['환선굴', '신기면'], ['대금굴', '신기면'], ['죽서루', '성내동'], ['삼척해수욕장', '교동'], ['맹방해수욕장', '근덕면'], ['도계역', '도계읍'], ['해신당공원', '원덕읍']],
  },
  {
    id: 'kr:sgg:51720',   // 홍천군
    ko: [
      '홍천군은 우리나라의 시·군·구 가운데 땅이 가장 넓어요. 동서로 길어서 맨 동쪽의 내면과 맨 서쪽의 서면이 멀리 떨어져 있어요. 가장 넓은 곳은 내면으로 홍천 땅의 4분의 1쯤 되고, 가장 작은 곳은 군청이 있는 홍천읍이에요. 맨 북쪽은 두촌면, 맨 남쪽은 남면이에요.',
      '팔봉산과 비발디파크는 서면에 있어요. 오래된 절 수타사는 영귀미면, 홍천은행나무숲은 내면이에요. 무궁화수목원은 북방면, 가리산자연휴양림은 두촌면에서 찾아요. 화촌면은 다른 읍·면 여섯 곳과 맞닿아 있어요.',
    ],
    en: [
      'Hongcheon has the largest area of all the cities, counties and districts in South Korea. It is long from east to west, so Nae-myeon at the eastern end and Seo-myeon at the western end are far apart. The largest area is Nae-myeon, about a quarter of the county, and the smallest is Hongcheon-eup, where the county office is. The northernmost is Duchon-myeon, and the southernmost is Nam-myeon.',
      'Palbongsan Mountain and Vivaldi Park are in Seo-myeon. The old temple Sutasa is in Yeonggwimi-myeon, and the Hongcheon Ginkgo Forest is in Nae-myeon. The Mugunghwa Arboretum is in Bukbang-myeon, and Garisan Recreational Forest is in Duchon-myeon. Hwachon-myeon touches six other areas.',
    ],
    facts: ['모양 가로', '끝 동 내면', '끝 서 서면', '넓은 내면', '몫 0.20 내면', '좁은 홍천읍', '끝 북 두촌면', '끝 남 남면', '이웃 화촌면 6'],
    marks: [['홍천군청', '홍천읍'], ['팔봉산', '서면'], ['비발디파크', '서면'], ['수타사', '영귀미면'], ['홍천은행나무숲', '내면'], ['무궁화수목원', '북방면'], ['가리산자연휴양림', '두촌면']],
  },
  {
    id: 'kr:sgg:51730',   // 횡성군
    ko: [
      '횡성군은 읍 한 곳과 면 여덟 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 청일면이고, 가장 작은 곳은 군청이 있는 횡성읍이에요. 맨 남쪽은 강림면, 맨 동쪽은 둔내면, 맨 서쪽은 서원면이에요. 우천면은 다른 읍·면 다섯 곳과 맞닿아 있어요.',
      '기차역인 횡성역은 횡성읍, 둔내역은 둔내면에 있어요. 원주공항은 이름과 달리 거의가 횡성읍이에요. 횡성댐이 물을 막아 생긴 횡성호는 갑천면, 민족사관고등학교는 안흥면, 청태산자연휴양림은 둔내면에서 찾아요.',
    ],
    en: [
      'Hoengseong is made up of one town and eight townships. The largest area is Cheongil-myeon at the northern end, and the smallest is Hoengseong-eup, where the county office is. The southernmost is Gangnim-myeon, the easternmost is Dunnae-myeon, and the westernmost is Seowon-myeon. Ucheon-myeon touches five other areas.',
      'Of the two train stations, Hoengseong Station is in Hoengseong-eup and Dunnae Station is in Dunnae-myeon. Despite its name, Wonju Airport is almost all in Hoengseong-eup. Hoengseongho Lake, made by Hoengseong Dam, is in Gapcheon-myeon, the Korean Minjok Leadership Academy is in Anheung-myeon, and Cheongtaesan Recreational Forest is in Dunnae-myeon.',
    ],
    facts: ['수 9', '이름 횡성읍,우천면,안흥면,둔내면,갑천면,청일면,공근면,서원면,강림면', '넓은 청일면', '끝 북 청일면', '좁은 횡성읍', '끝 남 강림면', '끝 동 둔내면', '끝 서 서원면', '이웃 우천면 5'],
    marks: [['횡성군청', '횡성읍'], ['횡성역', '횡성읍'], ['둔내역', '둔내면'], ['원주공항', '횡성읍'], ['횡성댐', '갑천면'], ['횡성호', '갑천면'], ['민족사관고등학교', '안흥면'], ['청태산자연휴양림', '둔내면']],
  },
  {
    id: 'kr:sgg:51750',   // 영월군
    ko: [
      '영월군은 읍 두 곳과 면 일곱 곳으로 이루어져 있어요. 영월읍과 김삿갓면이 가장 넓고, 가장 작은 곳은 한반도면이에요. 맨 남쪽은 김삿갓면, 맨 동쪽은 상동읍이고, 무릉도원면은 맨 서쪽이면서 맨 북쪽이에요.',
      '단종의 무덤인 장릉과 별마로천문대, 영월역은 영월읍에 있어요. 단종이 귀양살이를 하던 청령포는 남면이에요. 한반도를 닮은 땅 모양으로 이름난 한반도지형은 한반도면, 법흥사와 요선정은 무릉도원면에서 찾아요. 김삿갓면은 이곳에 무덤이 있는 시인 김삿갓에서 따온 이름이에요.',
    ],
    en: [
      'Yeongwol is made up of two towns and seven townships. Yeongwol-eup and Gimsatgat-myeon are the largest, and the smallest is Hanbando-myeon. The southernmost is Gimsatgat-myeon, the easternmost is Sangdong-eup, and Mureungdowon-myeon is both the westernmost and the northernmost.',
      'Jangneung, the tomb of King Danjong, is in Yeongwol-eup, along with Byeolmaro Observatory and Yeongwol Station. Cheongnyeongpo, where King Danjong was sent to live in exile, is in Nam-myeon. The Korean Peninsula-Shaped Terrain is in Hanbando-myeon, and Beopheungsa Temple and Yoseonjeong Pavilion are in Mureungdowon-myeon. Gimsatgat-myeon is named after the poet Kim Satgat, whose grave is here.',
    ],
    facts: ['수 9', '이름 영월읍,상동읍,산솔면,김삿갓면,북면,남면,한반도면,주천면,무릉도원면', '넓은둘 영월읍,김삿갓면', '좁은 한반도면', '끝 남 김삿갓면', '끝 동 상동읍', '끝 서 무릉도원면', '끝 북 무릉도원면'],
    marks: [['장릉', '영월읍'], ['별마로천문대', '영월읍'], ['영월역', '영월읍'], ['청령포', '남면'], ['한반도지형', '한반도면'], ['법흥사', '무릉도원면'], ['요선정', '무릉도원면']],
  },
  {
    id: 'kr:sgg:51760',   // 평창군
    ko: [
      '평창군은 읍 한 곳과 면 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 진부면이고, 가장 작은 곳은 맨 남쪽의 미탄면이에요. 맨 동쪽은 대관령면, 맨 서쪽은 방림면이에요. 가운데의 대화면은 다른 읍·면 다섯 곳과 맞닿아 있어요.',
      '오대산의 월정사와 상원사는 진부면에 있어요. 용평리조트는 이름과 달리 용평면이 아니라 대관령면이고, 평창역은 평창읍이 아니라 용평면이에요. 스키 점프대가 있는 알펜시아도 대관령면, 휘닉스파크는 봉평면, 백룡동굴은 미탄면에서 찾아요.',
    ],
    en: [
      'Pyeongchang is made up of one town and seven townships. The largest area is Jinbu-myeon at the northern end, and the smallest is Mitan-myeon at the southern end. The easternmost is Daegwallyeong-myeon, and the westernmost is Bangnim-myeon. Daehwa-myeon in the middle touches five other areas.',
      'Woljeongsa Temple and Sangwonsa Temple on Odaesan Mountain are in Jinbu-myeon. Despite their names, Yongpyong Resort is not in Yongpyeong-myeon but in Daegwallyeong-myeon, and Pyeongchang Station is not in Pyeongchang-eup but in Yongpyeong-myeon. Alpensia, which has ski jumping hills, is also in Daegwallyeong-myeon. Phoenix Park is in Bongpyeong-myeon, and Baengnyong Cave is in Mitan-myeon.',
    ],
    facts: ['수 8', '이름 평창읍,미탄면,방림면,대화면,봉평면,용평면,진부면,대관령면', '넓은 진부면', '끝 북 진부면', '좁은 미탄면', '끝 남 미탄면', '끝 동 대관령면', '끝 서 방림면', '이웃 대화면 5'],
    marks: [['월정사', '진부면'], ['상원사', '진부면'], ['용평리조트', '대관령면'], ['평창역', '용평면'], ['알펜시아', '대관령면'], ['휘닉스파크', '봉평면'], ['백룡동굴', '미탄면']],
  },
  {
    id: 'kr:sgg:51770',   // 정선군
    ko: [
      '정선군은 읍 네 곳과 면 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 임계면이고, 가장 작은 곳은 사북읍이에요. 임계면은 맨 북쪽이면서 맨 동쪽이에요. 맨 남쪽은 고한읍, 맨 서쪽은 정선읍이에요. 화암면은 다른 읍·면 여섯 곳과 맞닿아 있어요.',
      '두 물줄기가 만나는 아우라지와 구절리역은 여량면에 있어요. 억새로 이름난 민둥산은 남면, 화암동굴은 화암면이에요. 강원랜드는 사북읍, 오래된 절 정암사와 고한역은 고한읍, 나전역은 북평면에서 찾아요.',
    ],
    en: [
      'Jeongseon is made up of four towns and five townships. The largest area is Imgye-myeon, and the smallest is Sabuk-eup. Imgye-myeon is both the northernmost and the easternmost. The southernmost is Gohan-eup, and the westernmost is Jeongseon-eup. Hwaam-myeon touches six other areas.',
      'Auraji, where two streams meet, and Gujeol-ri Station are in Yeoryang-myeon. Mindungsan Mountain, known for its silver grass, is in Nam-myeon, and Hwaam Cave is in Hwaam-myeon. Kangwon Land is in Sabuk-eup, the old temple Jeongamsa and Gohan Station are in Gohan-eup, and Najeon Station is in Bukpyeong-myeon.',
    ],
    facts: ['수 9', '이름 정선읍,고한읍,사북읍,신동읍,화암면,남면,여량면,북평면,임계면', '넓은 임계면', '좁은 사북읍', '끝 북 임계면', '끝 동 임계면', '끝 남 고한읍', '끝 서 정선읍', '이웃 화암면 6'],
    marks: [['아우라지', '여량면'], ['구절리역', '여량면'], ['민둥산', '남면'], ['화암동굴', '화암면'], ['강원랜드', '사북읍'], ['정암사', '고한읍'], ['고한역', '고한읍'], ['나전역', '북평면']],
  },
  {
    id: 'kr:sgg:51780',   // 철원군
    ko: [
      '철원군은 북한과 맞닿은 곳이에요. 이 지도에는 읍 네 곳과 면 세 곳이 나와요. 가장 넓은 곳은 맨 남쪽의 갈말읍이고, 가장 작은 곳은 근북면이에요. 맨 서쪽은 철원읍이고, 근남면은 맨 동쪽이면서 맨 북쪽이에요.',
      '한탄강의 바위 경치로 이름난 고석정은 동송읍에 있어요. 오래된 절 도피안사와 토교저수지도 동송읍이에요. 철원군청은 철원읍이 아니라 갈말읍에 있고, 삼부연폭포도 갈말읍이에요. 전쟁의 흔적이 남은 노동당사와 백마고지역은 철원읍에서 찾아요.',
    ],
    en: [
      'Cheorwon touches North Korea. This map shows four towns and three townships. The largest area is Galmal-eup at the southern end, and the smallest is Geunbuk-myeon. The westernmost is Cheorwon-eup, and Geunnam-myeon is both the easternmost and the northernmost.',
      'Goseokjeong, known for its rocky views on the Hantangang River, is in Dongsong-eup. The old temple Dopiansa and Togyo Reservoir are in Dongsong-eup too. The Cheorwon county office is not in Cheorwon-eup but in Galmal-eup, and so is Sambuyeon Falls. The old Workers\' Party Headquarters, which still shows the marks of war, and Baengmagoji Station are in Cheorwon-eup.',
    ],
    facts: ['수 7', '이름 철원읍,김화읍,갈말읍,동송읍,서면,근남면,근북면', '넓은 갈말읍', '끝 남 갈말읍', '좁은 근북면', '끝 서 철원읍', '끝 동 근남면', '끝 북 근남면'],
    marks: [['고석정', '동송읍'], ['도피안사', '동송읍'], ['토교저수지', '동송읍'], ['철원군청', '갈말읍'], ['삼부연폭포', '갈말읍'], ['노동당사', '철원읍'], ['백마고지역', '철원읍']],
  },
  {
    id: 'kr:sgg:51790',   // 화천군
    ko: [
      '화천군은 읍 한 곳과 면 네 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 화천읍으로, 화천 땅의 3분의 1이 넘어요. 가장 작은 곳은 하남면인데, 나머지 네 곳과 모두 맞닿아 있어요. 간동면은 맨 동쪽이면서 맨 남쪽이고, 맨 서쪽은 사내면이에요.',
      '큰 호수인 파로호는 화천읍과 간동면, 옆의 양구군에 걸쳐 있어요. 이 호수를 만든 화천댐은 화천읍과 간동면 사이에 있어요. 평화의댐과 화천향교는 화천읍, 파로호안보전시관은 간동면에서 찾아요.',
    ],
    en: [
      'Hwacheon is made up of one town and four townships. The largest area is Hwacheon-eup at the northern end, which takes up more than a third of the county. The smallest is Hanam-myeon, which touches all four of the others. Gandong-myeon is both the easternmost and the southernmost, and the westernmost is Sanae-myeon.',
      'Paroho, a large lake, lies across Hwacheon-eup, Gandong-myeon and the neighboring county of Yanggu. Hwacheon Dam, which made this lake, is between Hwacheon-eup and Gandong-myeon. The Peace Dam and Hwacheon Hyanggyo, an old Confucian school, are in Hwacheon-eup, and the Paroho Security Exhibition Hall is in Gandong-myeon.',
    ],
    facts: ['수 5', '이름 화천읍,간동면,하남면,상서면,사내면', '넓은 화천읍', '끝 북 화천읍', '몫 0.334 화천읍', '좁은 하남면', '이웃 하남면 4', '끝 동 간동면', '끝 남 간동면', '끝 서 사내면'],
    marks: [['화천댐', '화천읍,간동면'], ['평화의댐', '화천읍'], ['화천향교', '화천읍'], ['파로호안보전시관', '간동면']],
  },
  {
    id: 'kr:sgg:51800',   // 양구군
    ko: [
      '양구군은 읍 한 곳과 면 네 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 방산면이고, 가장 작은 곳은 해안면이에요. 해안면은 이름과 달리 바닷가가 아니라 산으로 둘러싸인 곳이고, 맨 동쪽이면서 맨 북쪽이에요. 동면은 나머지 네 곳과 모두 맞닿아 있어요.',
      '맨 남쪽의 국토정중앙면은 우리나라 땅의 한가운데 점이 이곳에 있다고 해서 2021년에 붙인 이름이에요. 국토정중앙천문대도 여기에 있어요. 박수근미술관과 양구선사박물관은 양구읍, 두타연은 방산면, 제4땅굴과 양구전쟁기념관은 해안면에서 찾아요.',
    ],
    en: [
      'Yanggu is made up of one town and four townships. The largest area is Bangsan-myeon at the western end, and the smallest is Haean-myeon. Haean-myeon sounds like the Korean word for "seaside," but it is not by the sea. It is surrounded by mountains, and it is both the easternmost and the northernmost. Dong-myeon touches all four of the others.',
      'Guktojeongjungang-myeon at the southern end got its name in 2021 because the center point of Korea is said to be here. The Gukto Jeongjungang Observatory is here too. The Park Soo Keun Museum and Yanggu Prehistory Museum are in Yanggu-eup, Dutayeon is in Bangsan-myeon, and the Fourth Tunnel and Yanggu War Memorial are in Haean-myeon.',
    ],
    facts: ['수 5', '이름 양구읍,국토정중앙면,동면,방산면,해안면', '넓은 방산면', '끝 서 방산면', '좁은 해안면', '끝 동 해안면', '끝 북 해안면', '이웃 동면 4', '끝 남 국토정중앙면'],
    marks: [['국토정중앙천문대', '국토정중앙면'], ['박수근미술관', '양구읍'], ['양구선사박물관', '양구읍'], ['두타연', '방산면'], ['제4땅굴', '해안면'], ['양구전쟁기념관', '해안면']],
  },
  {
    id: 'kr:sgg:51810',   // 인제군
    ko: [
      '인제군은 읍 한 곳과 면 다섯 곳으로 이루어져 있는데, 저마다 아주 넓어요. 가장 넓은 곳은 북면이고, 가장 작은 곳은 맨 남쪽의 상남면이에요. 북면은 이름과 달리 맨 북쪽이 아니에요. 맨 북쪽은 서화면이고, 맨 서쪽은 남면, 맨 동쪽은 기린면이에요.',
      '설악산 안쪽의 백담사와 봉정암, 대승폭포는 북면에 있어요. 대암산용늪은 서화면, 방태산자연휴양림과 방동약수는 기린면이에요. 인제군청과 인제산촌민속박물관, 강가의 정자 합강정은 인제읍에 모여 있어요.',
    ],
    en: [
      'Inje is made up of one town and five townships, and each of them is very large. The largest area is Buk-myeon, and the smallest is Sangnam-myeon at the southern end. The name Buk-myeon means "north township," but it is not the northernmost. That is Seohwa-myeon. The westernmost is Nam-myeon, and the easternmost is Girin-myeon.',
      'Baekdamsa Temple, Bongjeongam Hermitage and Daeseung Falls, all on the inner side of Seoraksan Mountain, are in Buk-myeon. The Yongneup wetland on Daeamsan Mountain is in Seohwa-myeon, and Bangtaesan Recreational Forest and Bangdong Mineral Spring are in Girin-myeon. The Inje county office, the Inje Mountain Village Museum and Hapgangjeong, a pavilion by the river, are all in Inje-eup.',
    ],
    facts: ['수 6', '이름 인제읍,남면,북면,기린면,서화면,상남면', '넓은 북면', '좁은 상남면', '끝 남 상남면', '끝 북 서화면', '끝 서 남면', '끝 동 기린면'],
    marks: [['백담사', '북면'], ['봉정암', '북면'], ['대승폭포', '북면'], ['대암산용늪', '서화면'], ['방태산자연휴양림', '기린면'], ['방동약수', '기린면'], ['인제군청', '인제읍'], ['인제산촌민속박물관', '인제읍'], ['합강정', '인제읍']],
  },
  {
    id: 'kr:sgg:51820',   // 고성군
    ko: [
      '고성군은 강원특별자치도의 북쪽 끝에 있고, 동쪽이 바다예요. 읍 두 곳과 면 세 곳이 바닷가를 따라 북쪽부터 현내면, 거진읍, 간성읍, 죽왕면, 토성면 차례로 이어져요. 가장 넓은 곳은 간성읍, 가장 작은 곳은 죽왕면이에요.',
      '화진포해수욕장은 거진읍과 현내면에 걸쳐 있어요. 오래된 절 건봉사는 거진읍, DMZ박물관은 현내면이에요. 송지호는 죽왕면, 바닷가 정자 청간정은 토성면, 고성군청은 간성읍에서 찾아요. 경상남도에도 이름이 같은 고성군이 있으니 헷갈리지 마세요.',
    ],
    en: [
      'Goseong is at the northern end of Gangwon, with the sea to the east. Its two towns and three townships follow the coast. From north to south, they are Hyeonnae-myeon, Geojin-eup, Ganseong-eup, Jugwang-myeon and Toseong-myeon. The largest is Ganseong-eup, and the smallest is Jugwang-myeon.',
      'Hwajinpo Beach lies across Geojin-eup and Hyeonnae-myeon. The old temple Geonbongsa is in Geojin-eup, and the DMZ Museum is in Hyeonnae-myeon. Songjiho Lake is in Jugwang-myeon, Cheongganjeong, a pavilion by the sea, is in Toseong-myeon, and the Goseong county office is in Ganseong-eup. South Gyeongsang Province also has a county called Goseong, so do not mix them up.',
    ],
    facts: ['수 5', '차례 북 토성면,죽왕면,간성읍,거진읍,현내면', '넓은 간성읍', '좁은 죽왕면'],
    marks: [['화진포해수욕장', '거진읍,현내면'], ['건봉사', '거진읍'], ['DMZ박물관', '현내면'], ['송지호', '죽왕면'], ['청간정', '토성면'], ['고성군청', '간성읍']],
  },
  {
    id: 'kr:sgg:51830',   // 양양군
    ko: [
      '양양군은 읍 한 곳과 면 다섯 곳으로 이루어져 있고, 동쪽이 바다예요. 가장 넓은 곳은 맨 서쪽의 서면으로, 양양 땅의 5분의 2가 넘어요. 가장 작은 곳은 양양읍이에요. 맨 북쪽은 강현면, 맨 남쪽은 현북면, 맨 동쪽은 현남면이에요.',
      '낙산사와 의상대는 강현면에 있고, 그 옆의 낙산해수욕장은 양양읍과 강현면에 걸쳐 있어요. 양양국제공항과 오산리선사유적박물관은 손양면, 오색약수는 서면, 하조대해수욕장은 현북면, 휴휴암은 현남면에서 찾아요.',
    ],
    en: [
      'Yangyang is made up of one town and five townships, with the sea to the east. The largest area is Seo-myeon at the western end, which takes up more than two fifths of the county. The smallest is Yangyang-eup. The northernmost is Ganghyeon-myeon, the southernmost is Hyeonbuk-myeon, and the easternmost is Hyeonnam-myeon.',
      'Naksansa Temple and Uisangdae Pavilion are in Ganghyeon-myeon, and Naksan Beach next to them lies across Yangyang-eup and Ganghyeon-myeon. Yangyang International Airport and the Osan-ri Prehistoric Site Museum are in Sonyang-myeon, Osaek Mineral Spring is in Seo-myeon, Hajodae Beach is in Hyeonbuk-myeon, and Hyuhyuam Hermitage is in Hyeonnam-myeon.',
    ],
    facts: ['수 6', '이름 양양읍,서면,손양면,현북면,현남면,강현면', '넓은 서면', '끝 서 서면', '몫 0.40 서면', '좁은 양양읍', '끝 북 강현면', '끝 남 현북면', '끝 동 현남면'],
    marks: [['낙산사', '강현면'], ['의상대', '강현면'], ['낙산해수욕장', '양양읍,강현면'], ['양양국제공항', '손양면'], ['오산리선사유적박물관', '손양면'], ['오색약수', '서면'], ['하조대해수욕장', '현북면'], ['휴휴암', '현남면']],
  },
];
