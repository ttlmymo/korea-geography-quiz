// 경기 시·군과 일반구 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 승인 '인천이랑 경기부터'). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
// 일반구가 있는 시 여덟 곳(수원·성남·안양·부천·안산·고양·용인·화성)은 일반구마다 한 글이고, 시 쪽 한 곳에 이어서 나온다.
import type { MapNote } from './map-notes.ts';

export const GYEONGGI_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:41111',   // 수원시 장안구
    ko: [
      '장안구는 수원시의 북쪽에 있어요. 가장 넓은 동은 북동쪽의 연무동이고, 가장 작은 동은 정자1동이에요. 송죽동은 다른 동 여섯 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
      '만석공원은 송죽동, 광교공원은 연무동에 있어요. 수원종합운동장은 조원1동, 성균관대학교 자연과학캠퍼스는 서쪽의 율천동에서 찾아요.',
    ],
    en: [
      'Jangan-gu is in the north of Suwon. The largest neighborhood is Yeonmu-dong in the northeast, and the smallest is Jeongja 1-dong. Songjuk-dong touches six other neighborhoods, so if you learn it first, the ones around it are easier to find.',
      'Manseok Park is in Songjuk-dong, and Gwanggyo Park is in Yeonmu-dong. Suwon Sports Complex is in Jowon 1-dong, and the Natural Sciences Campus of Sungkyunkwan University is in Yulcheon-dong in the west.',
    ],
    facts: ['넓은 연무동', '끝 북 연무동', '끝 동 연무동', '좁은 정자1동', '이웃 송죽동 6', '끝 서 율천동'],
    marks: [['만석공원', '송죽동'], ['광교공원', '연무동'], ['수원종합운동장', '조원1동'], ['성균관대학교 자연과학캠퍼스', '율천동']],
  },
  {
    id: 'kr:sgg:41113',   // 수원시 권선구
    ko: [
      '권선구는 수원시의 남서쪽에 있고, 화성시와 안산시에 맞닿아 있어요. 가장 넓은 동은 평동이고, 가장 작은 동은 세류1동이에요. 맨 북쪽은 입북동, 맨 남쪽은 곡선동이에요.',
      '칠보산은 서쪽의 호매실동, 여기산과 국립농업박물관은 서둔동에 있어요. 공장이 모인 수원델타플렉스는 평동이고, 수원버스터미널은 권선2동이에요. 권선2동은 다른 구나 시와 맞닿지 않은 하나뿐인 동이에요.',
    ],
    en: [
      'Gwonseon-gu is in the southwest of Suwon and touches Hwaseong and Ansan. The largest neighborhood is Pyeong-dong, and the smallest is Seryu 1-dong. The northernmost is Ipbuk-dong, and the southernmost is Gokseon-dong.',
      'Chilbosan Mountain is in Homaesil-dong in the west, and Yeogisan Mountain and the National Agricultural Museum of Korea are in Seodun-dong. Suwon Delta Plex, a large group of factories, is in Pyeong-dong, and Suwon Bus Terminal is in Gwonseon 2-dong. Gwonseon 2-dong is the only neighborhood that does not touch another district or city.',
    ],
    facts: ['이웃구 화성시,안산시', '넓은 평동', '좁은 세류1동', '끝 북 입북동', '끝 남 곡선동', '안쪽 권선2동', '안쪽수 1'],
    marks: [['칠보산', '호매실동'], ['여기산', '서둔동'], ['국립농업박물관', '서둔동'], ['수원델타플렉스', '평동'], ['수원버스터미널', '권선2동']],
  },
  {
    id: 'kr:sgg:41115',   // 수원시 팔달구
    ko: [
      '팔달구는 수원시의 한가운데에 있어요. 장안구·영통구·권선구에 둘러싸여 있어서 다른 시와 맞닿은 곳이 없어요. 가장 넓은 동은 남쪽의 인계동이고, 가장 작은 동은 매교동이에요.',
      '수원화성의 장안문과 팔달문, 화서문, 그리고 화성행궁은 모두 행궁동에 있어요. 장안문은 장안구와 이름이 같지만 팔달구에 있는 거예요. 수원역은 매산동, 수원시청은 인계동, 지동시장은 지동, 수원월드컵경기장은 우만1동에서 찾아요.',
    ],
    en: [
      'Paldal-gu is in the middle of Suwon. Jangan-gu, Yeongtong-gu and Gwonseon-gu surround it, so it does not touch any other city. The largest neighborhood is Ingye-dong in the south, and the smallest is Maegyo-dong.',
      'Janganmun, Paldalmun and Hwaseomun, three gates of Hwaseong Fortress, and Hwaseong Haenggung Palace are all in Haenggung-dong. Janganmun shares its name with Jangan-gu, but it stands in Paldal-gu. Suwon Station is in Maesan-dong, Suwon City Hall is in Ingye-dong, Jidong Market is in Ji-dong, and Suwon World Cup Stadium is in Uman 1-dong.',
    ],
    facts: ['이웃구수 3', '이웃구 수원시 장안구,수원시 영통구,수원시 권선구', '넓은 인계동', '끝 남 인계동', '좁은 매교동'],
    marks: [['장안문', '행궁동'], ['팔달문', '행궁동'], ['화서문', '행궁동'], ['화성행궁', '행궁동'], ['수원역', '매산동'], ['수원시청', '인계동'], ['지동시장', '지동'], ['수원월드컵경기장', '우만1동']],
  },
  {
    id: 'kr:sgg:41117',   // 수원시 영통구
    ko: [
      '영통구는 수원시의 동쪽에 있고, 용인시와 길게 맞닿아 있어요. 가장 넓은 동은 북쪽의 광교1동이고, 가장 작은 동은 매탄1동이에요. 매탄동은 매탄1동부터 매탄4동까지 네 곳으로 나뉘어 있어요.',
      '광교호수공원과 수원컨벤션센터는 광교2동, 수원광교박물관은 광교1동에 있어요. 아주대학교는 원천동, 삼성전자 디지털시티는 매탄3동이에요. 원천동은 다른 동 여덟 곳과 맞닿아서, 여기서부터 둘레로 넓혀 가며 외우면 좋아요.',
    ],
    en: [
      'Yeongtong-gu is in the east of Suwon and has a long border with Yongin. The largest neighborhood is Gwanggyo 1-dong in the north, and the smallest is Maetan 1-dong. Maetan is split into four neighborhoods, from Maetan 1-dong to Maetan 4-dong.',
      'Gwanggyo Lake Park and the Suwon Convention Center are in Gwanggyo 2-dong, and the Suwon Gwanggyo Museum is in Gwanggyo 1-dong. Ajou University is in Woncheon-dong, and Samsung Digital City is in Maetan 3-dong. Woncheon-dong touches eight other neighborhoods, so it is a good place to start and work outward.',
    ],
    facts: ['이웃구 용인시 기흥구,용인시 수지구', '넓은 광교1동', '끝 북 광교1동', '좁은 매탄1동', '이름 매탄1동,매탄2동,매탄3동,매탄4동', '없음 매탄5동', '이웃 원천동 8'],
    marks: [['광교호수공원', '광교2동'], ['수원컨벤션센터', '광교2동'], ['수원광교박물관', '광교1동'], ['아주대학교', '원천동'], ['삼성전자 디지털시티', '매탄3동']],
  },
  {
    id: 'kr:sgg:41131',   // 성남시 수정구
    ko: [
      '수정구는 성남시의 북서쪽에 있어요. 동쪽에는 태평동·신흥동·수진동을 나눈 작은 동이 촘촘히 모여 있고, 서쪽의 시흥동과 고등동은 넓어요. 가장 넓은 동은 시흥동, 가장 작은 동은 신흥1동이에요.',
      '서울공항은 이름에 서울이 들어 있지만 성남시 땅이고, 신촌동과 고등동에 걸쳐 있어요. 가천대학교 글로벌캠퍼스는 복정동, 성남시의료원과 봉국사는 태평2동, 희망대공원은 신흥2동에서 찾아요.',
    ],
    en: [
      'Sujeong-gu is in the northwest of Seongnam. In the east, small neighborhoods split from Taepyeong, Sinheung and Sujin sit close together, while Siheung-dong and Godeung-dong in the west are wide. The largest is Siheung-dong, and the smallest is Sinheung 1-dong.',
      'Seoul Air Base has Seoul in its name, but it is on Seongnam land and lies across Sinchon-dong and Godeung-dong. The Global Campus of Gachon University is in Bokjeong-dong, Seongnam Citizens Medical Center and Bongguksa Temple are in Taepyeong 2-dong, and Huimangdae Park is in Sinheung 2-dong.',
    ],
    facts: ['이름 태평1동,태평2동,태평3동,태평4동,신흥1동,신흥2동,신흥3동,수진1동,수진2동', '넓은둘 시흥동,고등동', '좁은 신흥1동', '차례 동 고등동,신촌동,태평1동,신흥1동'],
    marks: [['서울공항', '신촌동,고등동'], ['가천대학교 글로벌캠퍼스', '복정동'], ['성남시의료원', '태평2동'], ['봉국사', '태평2동'], ['희망대공원', '신흥2동']],
    zooms: [{ ko: '동쪽의 작은 동 열두 곳', en: 'the twelve small neighborhoods in the east', of: ['신흥1동', '신흥2동', '신흥3동', '태평1동', '태평2동', '태평3동', '태평4동', '수진1동', '수진2동', '단대동', '산성동', '양지동'] }],
  },
  {
    id: 'kr:sgg:41133',   // 성남시 중원구
    ko: [
      '중원구는 성남시의 동쪽에 있고, 광주시와 길게 맞닿아 있어요. 가장 넓은 동은 남쪽의 도촌동이고, 가장 작은 동은 은행1동이에요. 맨 북쪽은 은행1동과 붙어 있는 은행2동이에요.',
      '성남시청은 도촌동, 신구대학교는 금광2동에 있어요. 상대원동은 세 곳으로 나뉘어 있는데, 상대원1동은 다른 동 일곱 곳과 맞닿을 만큼 넓고 상대원2동과 상대원3동은 아주 작아요.',
    ],
    en: [
      'Jungwon-gu is in the east of Seongnam and has a long border with Gwangju. The largest neighborhood is Dochon-dong in the south, and the smallest is Eunhaeng 1-dong. The northernmost is Eunhaeng 2-dong, right next to Eunhaeng 1-dong.',
      'Seongnam City Hall is in Dochon-dong, and Shingu College is in Geumgwang 2-dong. Sangdaewon is split into three neighborhoods. Sangdaewon 1-dong is wide enough to touch seven other neighborhoods, while Sangdaewon 2-dong and Sangdaewon 3-dong are very small.',
    ],
    facts: ['이웃구 광주시', '넓은 도촌동', '끝 남 도촌동', '좁은 은행1동', '끝 북 은행2동', '맞붙음 은행1동 은행2동', '이름 상대원1동,상대원2동,상대원3동', '없음 상대원4동', '이웃 상대원1동 7', '넓이차례 상대원1동,상대원2동,상대원3동'],
    marks: [['성남시청', '도촌동'], ['신구대학교', '금광2동']],
  },
  {
    id: 'kr:sgg:41135',   // 성남시 분당구
    ko: [
      '분당구는 성남시의 남쪽에 있고, 동이 스물두 곳이나 돼요. 가장 넓은 동은 서쪽의 운중동이에요. 이 동 하나가 구 넓이의 4분의 1이 넘어요. 가장 작은 동은 정자2동이에요.',
      '판교테크노밸리와 화랑공원은 삼평동에 있어요. 율동공원은 서현1동, 탄천종합운동장은 야탑1동, 분당서울대학교병원은 맨 남쪽의 구미동이에요. 서현1동은 다른 동 여덟 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'Bundang-gu is in the south of Seongnam and has as many as twenty-two neighborhoods. The largest is Unjung-dong in the west, which alone takes up more than a quarter of the district. The smallest is Jeongja 2-dong.',
      'Pangyo Techno Valley and Hwarang Park are in Sampyeong-dong. Yuldong Park is in Seohyeon 1-dong, Tancheon Sports Complex is in Yatap 1-dong, and Seoul National University Bundang Hospital is in Gumi-dong at the southern end. Seohyeon 1-dong touches eight other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['수 22', '넓은 운중동', '끝 서 운중동', '몫 0.25 운중동', '좁은 정자2동', '끝 남 구미동', '이웃 서현1동 8'],
    marks: [['판교테크노밸리', '삼평동'], ['화랑공원', '삼평동'], ['율동공원', '서현1동'], ['탄천종합운동장', '야탑1동'], ['분당서울대학교병원', '구미동']],
    zooms: [{ ko: '북동쪽의 일곱 동', en: 'the seven neighborhoods in the northeast', of: ['야탑1동', '야탑2동', '야탑3동', '이매1동', '이매2동', '서현1동', '서현2동'] }, { ko: '남동쪽의 열한 동', en: 'the eleven neighborhoods in the southeast', of: ['수내1동', '수내2동', '수내3동', '분당동', '정자동', '정자1동', '정자2동', '정자3동', '금곡동', '구미동', '구미1동'] }],
  },
  {
    id: 'kr:sgg:41150',   // 의정부시
    ko: [
      '의정부시는 남쪽이 서울과 맞닿아 있어요. 북쪽과 서쪽은 양주시, 동쪽은 포천시와 남양주시예요. 가장 넓은 동은 북쪽의 자금동이고, 가장 작은 동은 송산2동이에요. 다른 시나 구와 맞닿지 않은 안쪽의 동은 의정부1동을 비롯해 여섯 곳이에요.',
      '의정부역은 의정부1동에 있어요. 회룡사는 호원2동, 망월사와 신한대학교는 호원1동이에요. 의정부종합운동장은 녹양동, 의정부미술도서관은 송산3동, 임진왜란 때 의병을 이끈 정문부 장군의 묘는 송산1동에서 찾아요. 송산1동은 다른 동 일곱 곳과 맞닿아서, 여기서부터 둘레로 넓혀 가며 외우면 좋아요.',
    ],
    en: [
      'The south side of Uijeongbu touches Seoul. Yangju is to the north and west, and Pocheon and Namyangju are to the east. The largest neighborhood is Jageum-dong in the north, and the smallest is Songsan 2-dong. Six neighborhoods, including Uijeongbu 1-dong, lie on the inside and do not touch any other city or district.',
      'Uijeongbu Station is in Uijeongbu 1-dong. Hoeryongsa Temple is in Howon 2-dong, and Mangwolsa Temple and Shinhan University are in Howon 1-dong. Uijeongbu Sports Complex is in Nogyang-dong, Uijeongbu Art Library is in Songsan 3-dong, and the tomb of General Jeong Mun-bu, who led volunteer fighters in the Imjin War, is in Songsan 1-dong. Songsan 1-dong touches seven other neighborhoods, so it is a good place to start and work outward.',
    ],
    facts: ['이웃구 도봉구,노원구,양주시,포천시,남양주시', '넓은 자금동', '끝 북 자금동', '좁은 송산2동', '안쪽 의정부1동', '안쪽수 6', '이웃 송산1동 7'],
    marks: [['의정부역', '의정부1동'], ['회룡사', '호원2동'], ['망월사', '호원1동'], ['신한대학교', '호원1동'], ['의정부종합운동장', '녹양동'], ['의정부미술도서관', '송산3동'], ['정문부장군묘', '송산1동']],
  },
  {
    id: 'kr:sgg:41171',   // 안양시 만안구
    ko: [
      '만안구는 안양시의 서쪽에 있어요. 가장 넓은 동은 북쪽의 석수1동이고, 가장 작은 동은 안양4동이에요. 맨 남쪽은 병목안동이에요. 안양3동은 다른 동 여섯 곳과 맞닿아요.',
      '삼막사와 안양예술공원, 안양박물관은 모두 석수1동에 있어요. 안양일번가는 안양1동, 안양중앙시장은 안양4동, 안양대학교는 안양5동이에요. 병목안시민공원은 이름 그대로 병목안동에서 찾아요.',
    ],
    en: [
      'Manan-gu is in the west of Anyang. The largest neighborhood is Seoksu 1-dong in the north, and the smallest is Anyang 4-dong. The southernmost is Byeongmogan-dong. Anyang 3-dong touches six other neighborhoods.',
      'Sammaksa Temple, Anyang Art Park and the Anyang Museum are all in Seoksu 1-dong. Anyang Ilbeonga, a busy shopping street, is in Anyang 1-dong, Anyang Jungang Market is in Anyang 4-dong, and Anyang University is in Anyang 5-dong. Byeongmogan Citizens Park is in Byeongmogan-dong, just as its name says.',
    ],
    facts: ['넓은 석수1동', '끝 북 석수1동', '좁은 안양4동', '끝 남 병목안동', '이웃 안양3동 6'],
    marks: [['삼막사', '석수1동'], ['안양예술공원', '석수1동'], ['안양박물관', '석수1동'], ['안양일번가', '안양1동'], ['안양중앙시장', '안양4동'], ['안양대학교', '안양5동'], ['병목안시민공원', '병목안동']],
  },
  {
    id: 'kr:sgg:41173',   // 안양시 동안구
    ko: [
      '동안구는 안양시의 동쪽에 있어요. 가장 넓은 동은 북쪽의 비산3동이에요. 이 동 하나가 구 넓이의 4분의 1이 넘어요. 가장 작은 동은 신촌동이에요. 부림동은 다른 동 여섯 곳과 맞닿아요.',
      '안양종합운동장은 비산3동, 안양시청은 부림동에 있어요. 동안구청은 달안동, 범계역은 범계동, 평촌중앙공원은 평안동이에요. 이름에 평촌이 들어 있지만 평촌동이 아니니 조심하세요.',
    ],
    en: [
      'Dongan-gu is in the east of Anyang. The largest neighborhood is Bisan 3-dong in the north, which alone takes up more than a quarter of the district. The smallest is Sinchon-dong. Burim-dong touches six other neighborhoods.',
      'Anyang Sports Complex is in Bisan 3-dong, and Anyang City Hall is in Burim-dong. The Dongan-gu Office is in Daran-dong, Beomgye Station is in Beomgye-dong, and Pyeongchon Central Park is in Pyeongan-dong. The park has Pyeongchon in its name, but it is not in Pyeongchon-dong, so be careful.',
    ],
    facts: ['넓은 비산3동', '끝 북 비산3동', '몫 0.25 비산3동', '좁은 신촌동', '이웃 부림동 6', '이름 평촌동'],
    marks: [['안양종합운동장', '비산3동'], ['안양시청', '부림동'], ['동안구청', '달안동'], ['범계역', '범계동'], ['평촌중앙공원', '평안동']],
  },
  {
    id: 'kr:sgg:41192',   // 부천시 원미구
    ko: [
      '원미구는 부천시의 가운데에 있고, 북쪽의 오정구와 남쪽의 소사구 사이에 끼어 있어요. 동은 스무 곳이에요. 가장 넓은 동은 동쪽의 춘의동이고, 가장 작은 동은 심곡3동이에요.',
      '상동호수공원은 상2동, 한국만화박물관은 상3동에 있어요. 둘 다 서쪽 끝이에요. 부천시청은 중1동, 부천종합운동장과 활박물관은 춘의동이에요. 심곡1동은 다른 동 여섯 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'Wonmi-gu is in the middle of Bucheon, between Ojeong-gu to the north and Sosa-gu to the south. It has twenty neighborhoods. The largest is Chunui-dong in the east, and the smallest is Simgok 3-dong.',
      'Sangdong Lake Park is in Sang 2-dong, and the Korea Manhwa Museum, a museum of comics, is in Sang 3-dong. Both are at the western end. Bucheon City Hall is in Jung 1-dong, and Bucheon Stadium and the Bow Museum are in Chunui-dong. Simgok 1-dong touches six other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['이웃구 부천시 오정구,부천시 소사구', '수 20', '넓은 춘의동', '끝 동 춘의동', '좁은 심곡3동', '끝 서 상3동', '이웃 심곡1동 6'],
    marks: [['상동호수공원', '상2동'], ['한국만화박물관', '상3동'], ['부천시청', '중1동'], ['부천종합운동장', '춘의동'], ['활박물관', '춘의동']],
  },
  {
    id: 'kr:sgg:41194',   // 부천시 소사구
    ko: [
      '소사구는 부천시의 남쪽에 있어요. 가장 넓은 동은 남동쪽의 옥길동이고, 가장 작은 동은 괴안동이에요. 이름이 비슷한 동이 많아서, 소사본동과 소사본1동, 심곡본동과 심곡본1동을 잘 가려야 해요.',
      '서울신학대학교는 소사본동, 펄벅기념관은 심곡본동에 있어요. 유한대학교는 맨 북쪽의 역곡3동에서 찾아요. 송내1동과 송내2동은 서쪽 끝에 붙어 있어요.',
    ],
    en: [
      'Sosa-gu is in the south of Bucheon. The largest neighborhood is Okgil-dong in the southeast, and the smallest is Goean-dong. Many names look alike, so take care to tell Sosabon-dong from Sosabon 1-dong, and Simgokbon-dong from Simgokbon 1-dong.',
      'Seoul Theological University is in Sosabon-dong, and the Pearl S. Buck Memorial Hall is in Simgokbon-dong. Yuhan University is in Yeokgok 3-dong at the northern end. Songnae 1-dong and Songnae 2-dong sit side by side at the western end.',
    ],
    facts: ['넓은 옥길동', '끝 남 옥길동', '끝 동 옥길동', '좁은 괴안동', '이름 소사본동,소사본1동,심곡본동,심곡본1동', '끝 북 역곡3동', '끝 서 송내1동', '맞붙음 송내1동 송내2동'],
    marks: [['서울신학대학교', '소사본동'], ['펄벅기념관', '심곡본동'], ['유한대학교', '역곡3동']],
  },
  {
    id: 'kr:sgg:41196',   // 부천시 오정구
    ko: [
      '오정구는 부천시의 북쪽에 있고, 동쪽은 서울, 서쪽은 인천과 맞닿아 있어요. 동은 일곱 곳뿐이에요. 가장 넓은 동은 북쪽의 오정동이고, 가장 작은 동은 원종2동이에요.',
      '오정구청과 오정대공원은 오정동, 고강선사유적공원은 고강본동에 있어요. 원종2동은 다른 구나 시와 맞닿지 않은 하나뿐인 동이에요.',
    ],
    en: [
      'Ojeong-gu is in the north of Bucheon. It touches Seoul to the east and Incheon to the west. It has only seven neighborhoods. The largest is Ojeong-dong in the north, and the smallest is Wonjong 2-dong.',
      'The Ojeong-gu Office and Ojeong Grand Park are in Ojeong-dong, and Gogang Prehistoric Site Park is in Gogangbon-dong. Wonjong 2-dong is the only neighborhood that does not touch another district or city.',
    ],
    facts: ['이웃구 강서구,양천구,계양구', '수 7', '넓은 오정동', '끝 북 오정동', '좁은 원종2동', '안쪽 원종2동', '안쪽수 1'],
    marks: [['오정구청', '오정동'], ['오정대공원', '오정동'], ['고강선사유적공원', '고강본동']],
  },
  {
    id: 'kr:sgg:41210',   // 광명시
    ko: [
      '광명시는 동쪽과 북쪽이 서울, 서쪽이 시흥시와 맞닿아 있어요. 가장 넓은 동은 남쪽의 학온동이고, 이 동 하나가 시 넓이의 3분의 1쯤 돼요. 반대로 북쪽에는 광명동과 철산동을 나눈 작은 동이 모여 있어요. 가장 작은 동은 광명2동이에요.',
      '광명동굴은 학온동에 있어요. 도덕산은 광명7동, 광명전통시장은 광명3동이에요. 충현박물관과 오리서원은 소하2동, 안터생태공원은 하안1동에서 찾아요. 하안1동은 다른 동 여덟 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'Gwangmyeong touches Seoul to the east and north, and Siheung to the west. The largest neighborhood is Hagon-dong in the south, which alone takes up about a third of the city. In the north, small neighborhoods split from Gwangmyeong and Cheolsan sit close together. The smallest is Gwangmyeong 2-dong.',
      'Gwangmyeong Cave is in Hagon-dong. Dodeoksan Mountain is in Gwangmyeong 7-dong, and Gwangmyeong Traditional Market is in Gwangmyeong 3-dong. The Chunghyeon Museum and Ori Seowon are in Soha 2-dong, and Anteo Ecological Park is in Haan 1-dong. Haan 1-dong touches eight other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['이웃구 금천구,구로구,시흥시', '넓은 학온동', '끝 남 학온동', '몫 0.33 학온동', '이름 광명1동,광명2동,광명3동,광명4동,광명5동,광명6동,광명7동,철산1동,철산2동,철산3동,철산4동', '평균북 소하,하안,철산', '좁은 광명2동', '이웃 하안1동 8'],
    marks: [['광명동굴', '학온동'], ['도덕산', '광명7동'], ['광명전통시장', '광명3동'], ['충현박물관', '소하2동'], ['오리서원', '소하2동'], ['안터생태공원', '하안1동']],
  },
  {
    id: 'kr:sgg:41220',   // 평택시
    ko: [
      '평택시는 서쪽이 바다, 동쪽이 안성시와 맞닿아 있어요. 가장 넓은 곳은 팽성읍이고, 그다음은 포승읍이에요. 작은 동은 북동쪽과 남동쪽 두 군데에 모여 있어요. 1995년에 합쳐지기 전에 북동쪽은 송탄시, 남동쪽은 평택시였어요.',
      '평택항은 서쪽 끝의 포승읍, 캠프 험프리스는 팽성읍에 있어요. 오산공군기지는 이름과 달리 오산시가 아니라 평택시 서탄면에 있어요. 진위향교는 맨 북쪽의 진위면, 통복시장은 통복동, 평택대학교는 동쪽의 용이동에서 찾아요.',
    ],
    en: [
      'Pyeongtaek faces the sea to the west and touches Anseong to the east. The largest area is Paengseong-eup, and the next is Poseung-eup. The small neighborhoods are gathered in two places, the northeast and the southeast. Before they were joined in 1995, the northeast was Songtan-si and the southeast was Pyeongtaek-si.',
      'Pyeongtaek Port is in Poseung-eup at the western end, and Camp Humphreys is in Paengseong-eup. Osan Air Base, despite its name, is not in Osan but in Seotan-myeon, Pyeongtaek. Jinwi Hyanggyo, an old Confucian school, is in Jinwi-myeon at the northern end, Tongbok Market is in Tongbok-dong, and Pyeongtaek University is in Yongi-dong in the east.',
    ],
    facts: ['이웃구 안성시', '넓은둘 팽성읍,포승읍', '끝 서 포승읍', '끝 북 진위면', '끝 동 용이동'],
    marks: [['평택항', '포승읍'], ['캠프 험프리스', '팽성읍'], ['오산공군기지', '서탄면'], ['진위향교', '진위면'], ['통복시장', '통복동'], ['평택대학교', '용이동']],
    zooms: [{ ko: '북동쪽의 작은 동 여섯 곳', en: 'the six small neighborhoods in the northeast', of: ['서정동', '신장1동', '신장2동', '지산동', '송북동', '중앙동'] }, { ko: '남동쪽의 동 여덟 곳', en: 'the eight neighborhoods in the southeast', of: ['비전1동', '비전2동', '동삭동', '세교동', '신평동', '용이동', '원평동', '통복동'] }],
  },
  {
    id: 'kr:sgg:41250',   // 동두천시
    ko: [
      '동두천시는 여덟 동으로 이루어져 있어요. 가장 넓은 동은 동쪽의 불현동이고, 그다음은 북쪽의 소요동이에요. 이 두 동이 시 넓이의 3분의 2가 넘어요. 반대로 가운데의 중앙동과 생연2동은 아주 작아요. 가장 작은 동은 중앙동이에요.',
      '소요산과 자유수호평화박물관은 맨 북쪽의 소요동에 있어요. 보산역은 보산동, 동두천시청은 생연1동, 어등산은 불현동에서 찾아요. 가장 작은 중앙동은 다른 동 다섯 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'Dongducheon is made up of eight neighborhoods. The largest is Bulhyeon-dong in the east, and the next is Soyo-dong in the north. These two take up more than two thirds of the city. Jungang-dong and Saengyeon 2-dong in the middle are very small. The smallest is Jungang-dong.',
      'Soyosan Mountain and the Freedom Protection Peace Museum are in Soyo-dong at the northern end. Bosan Station is in Bosan-dong, Dongducheon City Hall is in Saengyeon 1-dong, and Eodeungsan Mountain is in Bulhyeon-dong. The smallest one, Jungang-dong, touches five other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['수 8', '넓은둘 불현동,소요동', '끝 동 불현동', '끝 북 소요동', '몫 0.66 불현동,소요동', '좁은 중앙동', '넓이차례 생연1동,생연2동,중앙동', '이웃 중앙동 5'],
    marks: [['소요산', '소요동'], ['자유수호평화박물관', '소요동'], ['보산역', '보산동'], ['동두천시청', '생연1동'], ['어등산', '불현동']],
  },
  {
    id: 'kr:sgg:41271',   // 안산시 상록구
    ko: [
      '상록구는 안산시의 동쪽에 있어요. 가장 넓은 동은 동쪽 끝의 반월동이고, 가장 작은 동은 본오2동이에요. 일동과 이동은 번호가 아니라 동의 이름이에요.',
      '수암봉은 맨 북쪽의 안산동, 안산갈대습지공원은 맨 남쪽의 본오1동에 있어요. 최용신기념관은 본오3동, 안산식물원은 일동, 한양대학교 ERICA캠퍼스는 해양동에서 찾아요.',
    ],
    en: [
      'Sangnok-gu is in the east of Ansan. The largest neighborhood is Banwol-dong at the eastern end, and the smallest is Bono 2-dong. Il-dong and I-dong sound like the numbers one and two in Korean, but they are real neighborhood names.',
      'Suambong Peak is in Ansan-dong at the northern end, and Ansan Reed Marsh Park is in Bono 1-dong at the southern end. The Choi Yongsin Memorial Hall is in Bono 3-dong, Ansan Botanical Garden is in Il-dong, and the ERICA Campus of Hanyang University is in Haeyang-dong.',
    ],
    facts: ['넓은 반월동', '끝 동 반월동', '좁은 본오2동', '이름 일동,이동', '끝 북 안산동', '끝 남 본오1동'],
    marks: [['수암봉', '안산동'], ['안산갈대습지공원', '본오1동'], ['최용신기념관', '본오3동'], ['안산식물원', '일동'], ['한양대학교 ERICA캠퍼스', '해양동']],
  },
  {
    id: 'kr:sgg:41273',   // 안산시 단원구
    ko: [
      '단원구는 안산시의 서쪽에 있어요. 가장 넓은 대부동은 서해에 있는 섬들이고, 이 동 하나가 구 넓이의 절반에 가까워요. 나머지 열한 동은 육지에 모여 있어요. 가장 작은 동은 선부1동이에요.',
      '안산시청은 중앙동, 안산문화예술의전당은 고잔동에 있어요. 화랑유원지와 경기도미술관은 초지동이에요. 시화호조력발전소와 구봉도, 선감도는 대부동에서 찾아요. 고잔역은 이름과 달리 고잔동이 아니라 호수동에 있어요.',
    ],
    en: [
      'Danwon-gu is in the west of Ansan. Daebu-dong, the largest neighborhood, is a group of islands in the Yellow Sea, and it alone takes up nearly half of the district. The other eleven neighborhoods are gathered on the mainland. The smallest is Seonbu 1-dong.',
      'Ansan City Hall is in Jungang-dong, and Ansan Arts Center is in Gojan-dong. Hwarang Recreation Area and the Gyeonggi Museum of Modern Art are in Choji-dong. The Sihwa Lake Tidal Power Plant, Gubongdo and Seongamdo are in Daebu-dong. Gojan Station, despite its name, is not in Gojan-dong but in Hosu-dong.',
    ],
    facts: ['수 12', '넓은 대부동', '몫 0.45 대부동', '끝 서 대부동', '좁은 선부1동'],
    marks: [['안산시청', '중앙동'], ['안산문화예술의전당', '고잔동'], ['화랑유원지', '초지동'], ['경기도미술관', '초지동'], ['시화호조력발전소', '대부동'], ['구봉도', '대부동'], ['선감도', '대부동'], ['고잔역', '호수동']],
    zooms: [{ ko: '육지의 열한 동', en: 'the eleven neighborhoods on the mainland', of: ['와동', '고잔동', '중앙동', '호수동', '원곡동', '백운동', '신길동', '초지동', '선부1동', '선부2동', '선부3동'] }],
  },
  {
    id: 'kr:sgg:41281',   // 고양시 덕양구
    ko: [
      '덕양구는 고양시의 동쪽에 있고, 서울 은평구와 길게 맞닿아 있어요. 가장 넓은 동은 동쪽의 효자동이고, 그다음은 맨 북쪽의 고양동이에요. 가장 작은 동은 행신3동이에요. 흥도동은 다른 동 열 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
      '행주산성은 남쪽의 행주동에 있어요. 조선 왕실의 무덤인 서오릉은 창릉동, 서삼릉은 원신동이에요. 중남미문화원은 고양동, 한국항공대학교는 대덕동에서 찾아요.',
    ],
    en: [
      'Deogyang-gu is in the east of Goyang and has a long border with Eunpyeong-gu, Seoul. The largest neighborhood is Hyoja-dong in the east, and the next is Goyang-dong at the northern end. The smallest is Haengsin 3-dong. Heungdo-dong touches ten other neighborhoods, so if you learn it first, the ones around it are easier to find.',
      'Haengjusanseong Fortress is in Haengju-dong in the south. Seooreung, a group of Joseon royal tombs, is in Changneung-dong, and Seosamneung, another group, is in Wonsin-dong. The Latin American Cultural Center is in Goyang-dong, and Korea Aerospace University is in Daedeok-dong.',
    ],
    facts: ['이웃구 은평구', '넓은둘 효자동,고양동', '끝 동 효자동', '끝 북 고양동', '좁은 행신3동', '이웃 흥도동 10'],
    marks: [['행주산성', '행주동'], ['서오릉', '창릉동'], ['서삼릉', '원신동'], ['중남미문화원', '고양동'], ['한국항공대학교', '대덕동']],
    zooms: [{ ko: '가운데의 작은 동 여덟 곳', en: 'the eight small neighborhoods in the middle', of: ['성사1동', '성사2동', '화정1동', '화정2동', '행신1동', '행신2동', '행신3동', '행신4동'] }],
  },
  {
    id: 'kr:sgg:41285',   // 고양시 일산동구
    ko: [
      '일산동구는 고양시의 가운데에 있어요. 가장 넓은 동은 북쪽의 고봉동이고, 이 동 하나가 구 넓이의 5분의 2가 넘어요. 가장 작은 동은 마두2동이에요. 맨 남쪽은 장항1동이에요.',
      '일산호수공원과 선인장전시관은 장항2동, 고양종합터미널은 백석1동에 있어요. 국립암센터와 고양아람누리는 마두1동이에요. 정발산도 정발산동이 아니라 마두1동에서 찾아야 해요.',
    ],
    en: [
      'Ilsandong-gu is in the middle of Goyang. The largest neighborhood is Gobong-dong in the north, which alone takes up more than two fifths of the district. The smallest is Madu 2-dong. The southernmost is Janghang 1-dong.',
      'Ilsan Lake Park and its Cactus Exhibition Hall are in Janghang 2-dong, and Goyang Bus Terminal is in Baekseok 1-dong. The National Cancer Center and Goyang Aram Nuri Arts Center are in Madu 1-dong. Jeongbalsan Mountain is also in Madu 1-dong, not in Jeongbalsan-dong.',
    ],
    facts: ['넓은 고봉동', '끝 북 고봉동', '몫 0.40 고봉동', '좁은 마두2동', '끝 남 장항1동', '이름 정발산동'],
    marks: [['일산호수공원', '장항2동'], ['선인장전시관', '장항2동'], ['고양종합터미널', '백석1동'], ['국립암센터', '마두1동'], ['고양아람누리', '마두1동'], ['정발산', '마두1동']],
  },
  {
    id: 'kr:sgg:41287',   // 고양시 일산서구
    ko: [
      '일산서구는 고양시의 서쪽에 있고, 남서쪽으로 한강 건너 김포시와 마주 봐요. 넓은 동은 서쪽의 송포동과 가좌동이고, 가장 작은 동은 일산1동이에요.',
      '킨텍스와 고양종합운동장, 원마운트는 대화동에 있어요. 일산시장은 일산2동에서 찾아요. 덕이동은 다른 동 여섯 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'Ilsanseo-gu is in the west of Goyang and faces Gimpo across the Hangang (Han River) to the southwest. The two widest neighborhoods are Songpo-dong and Gajwa-dong in the west, and the smallest is Ilsan 1-dong.',
      'KINTEX, a large exhibition center, and Goyang Stadium are in Daehwa-dong. One Mount is in Daehwa-dong too, and Ilsan Market is in Ilsan 2-dong. Deogi-dong touches six other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['이웃구 김포시', '넓은둘 송포동,가좌동', '끝 서 가좌동', '좁은 일산1동', '이웃 덕이동 6'],
    marks: [['킨텍스', '대화동'], ['고양종합운동장', '대화동'], ['일산시장', '일산2동'], ['원마운트', '대화동']],
  },
  {
    id: 'kr:sgg:41290',   // 과천시
    ko: [
      '과천시는 일곱 동으로 이루어진 시이고, 북쪽이 서울과 맞닿아 있어요. 가장 넓은 동은 동쪽의 문원동이고, 그다음은 과천동이에요. 이 두 동이 시 넓이의 5분의 3이 넘어요. 가장 작은 동은 부림동이에요.',
      '정부과천청사와 과천시청은 중앙동에 있어요. 서울대공원과 서울랜드는 이름에 서울이 들어 있지만 과천시 문원동에 있어요. 국립현대미술관 과천관도 문원동이에요. 국립과천과학관과 추사박물관, 경마가 열리는 렛츠런파크 서울은 맨 북쪽의 과천동에서 찾아요.',
    ],
    en: [
      'Gwacheon is a city of seven neighborhoods, and its north side touches Seoul. The largest is Munwon-dong in the east, and the next is Gwacheon-dong. These two take up more than three fifths of the city. The smallest is Burim-dong.',
      'The Government Complex Gwacheon and Gwacheon City Hall are in Jungang-dong. Seoul Grand Park and Seoul Land have Seoul in their names, but they are in Munwon-dong, Gwacheon. The National Museum of Modern and Contemporary Art, Gwacheon is in Munwon-dong too. The Gwacheon National Science Museum, the Chusa Museum and LetsRun Park Seoul, a horse racing track, are in Gwacheon-dong at the northern end.',
    ],
    facts: ['수 7', '이웃구 서초구,관악구', '넓은둘 문원동,과천동', '끝 동 문원동', '몫 0.60 문원동,과천동', '좁은 부림동', '끝 북 과천동'],
    marks: [['정부과천청사', '중앙동'], ['과천시청', '중앙동'], ['서울대공원', '문원동'], ['서울랜드', '문원동'], ['국립현대미술관 과천관', '문원동'], ['국립과천과학관', '과천동'], ['추사박물관', '과천동'], ['렛츠런파크 서울', '과천동']],
  },
  {
    id: 'kr:sgg:41310',   // 구리시
    ko: [
      '구리시는 여덟 동으로 이루어져 있고, 남쪽으로 한강이 흘러요. 강에 닿는 동은 교문1동과 수택3동이에요. 서쪽은 서울이고, 북쪽과 동쪽은 남양주시예요. 가장 넓은 동은 교문1동이고, 가장 작은 동은 수택2동이에요.',
      '조선 왕실의 무덤 아홉 곳이 모인 동구릉은 맨 북쪽의 동구동에 있어요. 구리시청과 아차산은 교문1동, 구리한강시민공원과 구리타워는 수택3동이에요. 구리전통시장은 수택1동, 갈매역은 갈매동에서 찾아요.',
    ],
    en: [
      'Guri is made up of eight neighborhoods, and the Hangang (Han River) flows along its south side. Gyomun 1-dong and Sutaek 3-dong reach the river. Seoul is to the west, and Namyangju is to the north and east. The largest neighborhood is Gyomun 1-dong, and the smallest is Sutaek 2-dong.',
      'Donggureung, a group of nine Joseon royal tombs, is in Donggu-dong at the northern end. Guri City Hall and Achasan Mountain are in Gyomun 1-dong, and Guri Hangang Park and Guri Tower are in Sutaek 3-dong. Guri Traditional Market is in Sutaek 1-dong, and Galmae Station is in Galmae-dong.',
    ],
    facts: ['수 8', '한강 교문1동,수택3동', '이웃구 중랑구,노원구,남양주시', '넓은 교문1동', '좁은 수택2동', '끝 북 동구동'],
    marks: [['동구릉', '동구동'], ['구리시청', '교문1동'], ['아차산', '교문1동'], ['구리한강시민공원', '수택3동'], ['구리타워', '수택3동'], ['구리전통시장', '수택1동'], ['갈매역', '갈매동']],
  },
  {
    id: 'kr:sgg:41360',   // 남양주시
    ko: [
      '남양주시는 남쪽으로 한강이 흘러요. 다산2동과 양정동, 와부읍, 조안면이 차례로 강에 닿아요. 가장 넓은 곳은 북동쪽의 수동면이고, 그다음은 화도읍이에요. 가장 작은 곳은 서쪽의 퇴계원읍이에요. 별내면과 별내동은 이름이 비슷하지만 서로 다른 곳이에요.',
      '수종사와 다산생태공원은 맨 남쪽의 조안면에 있어요. 조선 단종의 왕비가 묻힌 사릉은 진건읍, 봉선사는 진접읍, 비금계곡은 수동면이에요. 오남호수공원은 오남읍, 마석역은 화도읍에서 찾아요. 진건읍은 다른 읍·면·동 여덟 곳과 맞닿아요.',
    ],
    en: [
      'The Hangang (Han River) flows along the south side of Namyangju. From west to east, Dasan 2-dong, Yangjeong-dong, Wabu-eup and Joan-myeon reach the river. The largest area is Sudong-myeon in the northeast, and the next is Hwado-eup. The smallest is Toegyewon-eup in the west. Byeollae-myeon and Byeollae-dong have similar names, but they are two different places.',
      'Sujongsa Temple and Dasan Ecological Park are in Joan-myeon at the southern end. Sareung, the tomb of the queen of King Danjong of Joseon, is in Jingeon-eup. Bongseonsa Temple is in Jinjeop-eup, and Bigeum Valley is in Sudong-myeon. Onam Lake Park is in Onam-eup, and Maseok Station is in Hwado-eup. Jingeon-eup touches eight other areas.',
    ],
    facts: ['한강 다산2동,양정동,와부읍,조안면', '넓은둘 수동면,화도읍', '좁은 퇴계원읍', '이름 별내면,별내동', '끝 남 조안면', '이웃 진건읍 8'],
    marks: [['수종사', '조안면'], ['다산생태공원', '조안면'], ['사릉', '진건읍'], ['봉선사', '진접읍'], ['비금계곡', '수동면'], ['오남호수공원', '오남읍'], ['마석역', '화도읍']],
  },
  {
    id: 'kr:sgg:41370',   // 오산시
    ko: [
      '오산시는 여덟 동으로 이루어져 있어요. 북쪽과 동쪽, 서쪽은 화성시이고, 남쪽은 평택시예요. 가장 넓은 동은 맨 북쪽의 세마동이고, 이 동 하나가 시 넓이의 10분의 3이 넘어요. 가장 작은 동은 맨 남쪽의 대원1동이에요.',
      '독산성과 그 안의 세마대는 세마동에 있어요. 물향기수목원과 고인돌공원은 신장1동, 오산시청과 오산오색시장은 중앙동, 오산대학교와 맑음터공원은 남촌동이에요. 이름에 오산이 들어간 오산공군기지는 이웃한 평택시에 있어요.',
    ],
    en: [
      'Osan is made up of eight neighborhoods. Hwaseong is to the north, east and west, and Pyeongtaek is to the south. The largest neighborhood is Sema-dong at the northern end, which alone takes up more than three tenths of the city. The smallest is Daewon 1-dong at the southern end.',
      'Doksanseong Fortress and Semadae, a pavilion inside it, are in Sema-dong. Mulhyanggi Arboretum and Dolmen Park are in Sinjang 1-dong, Osan City Hall and Osan Osaek Market are in Jungang-dong, and Osan University and Malgeumteo Park are in Namchon-dong. Osan Air Base has Osan in its name, but it is in the neighboring city of Pyeongtaek.',
    ],
    facts: ['수 8', '이웃구 화성시,평택시', '넓은 세마동', '끝 북 세마동', '몫 0.30 세마동', '좁은 대원1동', '끝 남 대원1동'],
    marks: [['독산성', '세마동'], ['세마대', '세마동'], ['물향기수목원', '신장1동'], ['고인돌공원', '신장1동'], ['오산시청', '중앙동'], ['오산오색시장', '중앙동'], ['오산대학교', '남촌동'], ['맑음터공원', '남촌동']],
  },
  {
    id: 'kr:sgg:41390',   // 시흥시
    ko: [
      '시흥시는 남서쪽 끝이 바다와 맞닿아 있어요. 가장 넓은 동은 동쪽의 목감동이고, 가장 작은 동은 정왕4동이에요. 정왕본동과 정왕1동부터 정왕4동까지, 이름에 정왕이 들어간 동이 다섯 곳이나 돼요. 맨 북쪽은 대야동이에요.',
      '시흥시청과 연꽃테마파크, 연못인 관곡지는 모두 연성동에 있어요. 시흥갯골생태공원은 장곡동과 신현동에 걸쳐 있고, 배곧한울공원은 배곧1동과 배곧2동의 바닷가에 이어져 있어요. 거북섬은 거북섬동, 옥구공원은 정왕3동, 오이도역은 정왕본동에서 찾아요.',
    ],
    en: [
      'The southwestern end of Siheung faces the sea. The largest neighborhood is Mokgam-dong in the east, and the smallest is Jeongwang 4-dong. Five neighborhoods have Jeongwang in their names: Jeongwangbon-dong and Jeongwang 1-dong to Jeongwang 4-dong. The northernmost is Daeya-dong.',
      'Siheung City Hall, Lotus Theme Park and Gwangokji Pond are all in Yeonseong-dong. Siheung Gaetgol Eco Park lies across Janggok-dong and Sinhyeon-dong, and Baegot Hanul Park runs along the coast of Baegot 1-dong and Baegot 2-dong. Geobukseom is in Geobukseom-dong, Okgu Park is in Jeongwang 3-dong, and Oido Station is in Jeongwangbon-dong.',
    ],
    facts: ['넓은 목감동', '끝 동 목감동', '좁은 정왕4동', '이름 정왕본동,정왕1동,정왕2동,정왕3동,정왕4동', '없음 정왕5동', '끝 북 대야동', '끝 서 거북섬동'],
    marks: [['시흥시청', '연성동'], ['연꽃테마파크', '연성동'], ['관곡지', '연성동'], ['시흥갯골생태공원', '장곡동,신현동'], ['배곧한울공원', '배곧1동,배곧2동'], ['거북섬', '거북섬동'], ['옥구공원', '정왕3동'], ['오이도역', '정왕본동']],
  },
  {
    id: 'kr:sgg:41410',   // 군포시
    ko: [
      '군포시는 열두 동으로 이루어져 있어요. 가장 넓은 동은 남서쪽의 대야동이고, 이 동 하나가 시 넓이의 3분의 1이 넘어요. 반대로 북쪽에는 작은 동이 모여 있어요. 가장 작은 동은 맨 북쪽의 산본1동이에요.',
      '수리사와 반월호수, 대야미역은 대야동에 있어요. 초막골생태공원과 철쭉동산은 수리동이에요. 군포역과 한세대학교는 군포1동, 금정역은 금정동에서 찾아요. 산본역은 이름과 달리 산본1동이나 산본2동이 아니라 광정동에 있어요.',
    ],
    en: [
      'Gunpo is made up of twelve neighborhoods. The largest is Daeya-dong in the southwest, which alone takes up more than a third of the city. In the north, small neighborhoods sit close together. The smallest is Sanbon 1-dong at the northern end.',
      'Surisa Temple, Banwol Lake and Daeyami Station are in Daeya-dong. Chomakgol Ecological Park and Azalea Hill are in Suri-dong. Gunpo Station and Hansei University are in Gunpo 1-dong, and Geumjeong Station is in Geumjeong-dong. Sanbon Station, despite its name, is not in Sanbon 1-dong or Sanbon 2-dong but in Gwangjeong-dong.',
    ],
    facts: ['수 12', '넓은 대야동', '끝 서 대야동', '몫 0.33 대야동', '좁은 산본1동', '끝 북 산본1동', '이름 산본1동,산본2동'],
    marks: [['수리사', '대야동'], ['반월호수', '대야동'], ['대야미역', '대야동'], ['초막골생태공원', '수리동'], ['철쭉동산', '수리동'], ['군포역', '군포1동'], ['한세대학교', '군포1동'], ['금정역', '금정동'], ['산본역', '광정동']],
  },
  {
    id: 'kr:sgg:41430',   // 의왕시
    ko: [
      '의왕시는 여섯 동뿐이지만 이웃이 많아요. 수원시·군포시·안양시·과천시·성남시·용인시·안산시까지 다른 시 일곱 곳과 맞닿아 있어요. 가장 넓은 동은 북쪽의 청계동이고, 이 동 하나가 시 넓이의 5분의 2가 넘어요. 가장 작은 동은 내손2동이에요.',
      '청계사와 백운호수는 청계동에 있어요. 의왕시청은 고천동, 모락산과 계원예술대학교는 내손1동이에요. 철도박물관과 한국교통대학교 의왕캠퍼스는 맨 남쪽의 부곡동에서 찾아요.',
    ],
    en: [
      'Uiwang has only six neighborhoods but many neighbors. It touches seven other cities: Suwon, Gunpo, Anyang, Gwacheon, Seongnam, Yongin and Ansan. The largest neighborhood is Cheonggye-dong in the north, which alone takes up more than two fifths of the city. The smallest is Naeson 2-dong.',
      'Cheonggyesa Temple and Baegun Lake are in Cheonggye-dong. Uiwang City Hall is in Gocheon-dong, and Moraksan Mountain and Kaywon University of Art and Design are in Naeson 1-dong. The Railroad Museum and the Uiwang Campus of Korea National University of Transportation are in Bugok-dong at the southern end.',
    ],
    facts: ['수 6', '이웃구 수원시,군포시,안양시,과천시,성남시,용인시,안산시', '이웃구수 9', '넓은 청계동', '끝 북 청계동', '몫 0.40 청계동', '좁은 내손2동', '끝 남 부곡동'],
    marks: [['청계사', '청계동'], ['백운호수', '청계동'], ['의왕시청', '고천동'], ['모락산', '내손1동'], ['계원예술대학교', '내손1동'], ['철도박물관', '부곡동'], ['한국교통대학교 의왕캠퍼스', '부곡동']],
  },
  {
    id: 'kr:sgg:41450',   // 하남시
    ko: [
      '하남시는 북쪽과 동쪽으로 한강이 흐르고, 서쪽은 서울과 맞닿아 있어요. 가장 넓은 동은 동쪽의 천현동이고, 이 동 하나가 시 넓이의 3분의 1이 넘어요. 가장 작은 동은 신장1동이에요. 미사동은 미사1동부터 미사3동까지 세 곳으로 나뉘어 있어요.',
      '검단산은 천현동, 하남시청은 신장2동, 하남역사박물관은 덕풍3동에 있어요. 광주향교는 이름에 광주가 들어 있지만 하남시 춘궁동에 있어요. 옛 절터인 동사지도 춘궁동이에요. 덕풍1동은 다른 동 일곱 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
    ],
    en: [
      'The Hangang (Han River) flows along the north and east of Hanam, and Seoul is to the west. The largest neighborhood is Cheonhyeon-dong in the east, which alone takes up more than a third of the city. The smallest is Sinjang 1-dong. Misa is split into three neighborhoods, from Misa 1-dong to Misa 3-dong.',
      'Geomdansan Mountain is in Cheonhyeon-dong, Hanam City Hall is in Sinjang 2-dong, and the Hanam Museum of History is in Deokpung 3-dong. Gwangju Hyanggyo, an old Confucian school, has Gwangju in its name, but it is in Chungung-dong, Hanam. Dongsaji, an old temple site, is in Chungung-dong too. Deokpung 1-dong touches seven other neighborhoods, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['이웃구 강동구,송파구', '한강 미사2동,미사1동,신장2동,천현동', '넓은 천현동', '끝 동 천현동', '몫 0.33 천현동', '좁은 신장1동', '이름 미사1동,미사2동,미사3동', '없음 미사4동', '이웃 덕풍1동 7'],
    marks: [['검단산', '천현동'], ['하남시청', '신장2동'], ['하남역사박물관', '덕풍3동'], ['광주향교', '춘궁동'], ['동사지', '춘궁동']],
  },
  {
    id: 'kr:sgg:41461',   // 용인시 처인구
    ko: [
      '처인구는 용인시의 동쪽에 있고, 용인시의 세 구 가운데 가장 넓어요. 가장 넓은 곳은 이동읍이고, 그다음은 동쪽 끝의 백암면이에요. 가장 작은 동은 역북동이에요.',
      '에버랜드와 호암미술관은 포곡읍, 용인자연휴양림은 맨 북쪽의 모현읍에 있어요. 용인시청은 삼가동, 용인중앙시장은 중앙동이에요. 고려 때 몽골군을 물리친 처인성은 맨 남쪽의 남사읍, 한택식물원은 백암면, 용인농촌테마파크는 원삼면에서 찾아요.',
    ],
    en: [
      'Cheoin-gu is in the east of Yongin and is the largest of its three districts. The largest area is Idong-eup, and the next is Baegam-myeon at the eastern end. The smallest neighborhood is Yeokbuk-dong.',
      'Everland and the Ho-Am Art Museum are in Pogok-eup, and Yongin Recreational Forest is in Mohyeon-eup at the northern end. Yongin City Hall is in Samga-dong, and Yongin Jungang Market is in Jungang-dong. Cheoinseong, a fortress where the Mongol army was driven back in the Goryeo period, is in Namsa-eup at the southern end. Hantaek Botanical Garden is in Baegam-myeon, and Yongin Agricultural Theme Park is in Wonsam-myeon.',
    ],
    facts: ['넓은둘 이동읍,백암면', '끝 동 백암면', '좁은 역북동', '끝 북 모현읍', '끝 남 남사읍'],
    marks: [['에버랜드', '포곡읍'], ['호암미술관', '포곡읍'], ['용인자연휴양림', '모현읍'], ['용인시청', '삼가동'], ['용인중앙시장', '중앙동'], ['처인성', '남사읍'], ['한택식물원', '백암면'], ['용인농촌테마파크', '원삼면']],
  },
  {
    id: 'kr:sgg:41463',   // 용인시 기흥구
    ko: [
      '기흥구는 용인시의 가운데에 있고, 서쪽으로 수원시 영통구와 길게 맞닿아 있어요. 가장 넓은 동은 맨 남쪽의 기흥동이고, 가장 작은 동은 동백3동이에요. 신갈동은 다른 동 일곱 곳과 맞닿아서, 이 동을 먼저 외우면 둘레의 동을 찾기 쉬워요.',
      '한국민속촌은 보라동, 백남준아트센터는 상갈동, 기흥호수공원은 기흥동에 있어요. 동백호수공원은 동백2동, 강남대학교는 구갈동, 경희대학교 국제캠퍼스는 서농동에서 찾아요.',
    ],
    en: [
      'Giheung-gu is in the middle of Yongin and has a long border with Yeongtong-gu, Suwon, to the west. The largest neighborhood is Giheung-dong at the southern end, and the smallest is Dongbaek 3-dong. Singal-dong touches seven other neighborhoods, so if you learn it first, the ones around it are easier to find.',
      'The Korean Folk Village is in Bora-dong, the Nam June Paik Art Center is in Sanggal-dong, and Giheung Lake Park is in Giheung-dong. Dongbaek Lake Park is in Dongbaek 2-dong, Kangnam University is in Gugal-dong, and the Global Campus of Kyung Hee University is in Seonong-dong.',
    ],
    facts: ['이웃구 수원시 영통구', '넓은 기흥동', '끝 남 기흥동', '좁은 동백3동', '이웃 신갈동 7'],
    marks: [['한국민속촌', '보라동'], ['백남준아트센터', '상갈동'], ['기흥호수공원', '기흥동'], ['동백호수공원', '동백2동'], ['강남대학교', '구갈동'], ['경희대학교 국제캠퍼스', '서농동']],
  },
  {
    id: 'kr:sgg:41465',   // 용인시 수지구
    ko: [
      '수지구는 용인시의 북서쪽에 있고, 성남시 분당구와 길게 맞닿아 있어요. 가장 넓은 동은 북쪽의 동천동이고, 이 동 하나가 구 넓이의 3분의 1이 넘어요. 가장 작은 동은 상현1동이에요.',
      '조선 때 학자 조광조를 모신 심곡서원은 상현1동에 있어요. 단국대학교 죽전캠퍼스는 죽전3동, 광교산 시루봉은 동천동이에요. 동천역은 이름과 달리 동천동이 아니라 죽전2동에서 찾아야 해요.',
    ],
    en: [
      'Suji-gu is in the northwest of Yongin and has a long border with Bundang-gu, Seongnam. The largest neighborhood is Dongcheon-dong in the north, which alone takes up more than a third of the district. The smallest is Sanghyeon 1-dong.',
      'Simgok Seowon, a school that honors the Joseon scholar Jo Gwang-jo, is in Sanghyeon 1-dong. The Jukjeon Campus of Dankook University is in Jukjeon 3-dong, and Sirubong, a peak of Gwanggyosan Mountain, is in Dongcheon-dong. Dongcheon Station, despite its name, is not in Dongcheon-dong but in Jukjeon 2-dong.',
    ],
    facts: ['이웃구 성남시 분당구', '넓은 동천동', '끝 북 동천동', '몫 0.33 동천동', '좁은 상현1동'],
    marks: [['심곡서원', '상현1동'], ['단국대학교 죽전캠퍼스', '죽전3동'], ['광교산 시루봉', '동천동'], ['동천역', '죽전2동']],
  },
  {
    id: 'kr:sgg:41480',   // 파주시
    ko: [
      '파주시는 북한과 가까운 도시예요. 가장 넓은 곳은 북서쪽의 장단면이고, 이 면 하나가 시 넓이의 5분의 1이 넘어요. 반대로 남쪽에는 금촌동과 운정동을 나눈 작은 동이 모여 있어요. 가장 작은 동은 금촌2동이에요. 교하동은 다른 읍·면·동 열 곳과 맞닿아요.',
      '도라산역과 제3땅굴은 장단면, 임진각과 반구정은 문산읍에 있어요. 오두산통일전망대와 파주장릉은 탄현면이에요. 화석정은 파평면, 벽초지수목원은 광탄면, 파주삼릉은 조리읍, 운정호수공원은 운정1동에서 찾아요.',
    ],
    en: [
      'Paju is a city close to North Korea. The largest area is Jangdan-myeon in the northwest, which alone takes up more than a fifth of the city. In the south, small neighborhoods split from Geumchon and Unjeong sit close together. The smallest is Geumchon 2-dong. Gyoha-dong touches ten other areas.',
      'Dorasan Station and the Third Tunnel are in Jangdan-myeon, and Imjingak and Bangujeong Pavilion are in Munsan-eup. The Odusan Unification Observatory and Paju Jangneung, a royal tomb, are in Tanhyeon-myeon. Hwaseokjeong Pavilion is in Papyeong-myeon, Byeokchoji Arboretum is in Gwangtan-myeon, Paju Samneung, a group of three royal tombs, is in Jori-eup, and Unjeong Lake Park is in Unjeong 1-dong.',
    ],
    facts: ['넓은 장단면', '끝 서 장단면', '몫 0.20 장단면', '이름 금촌1동,금촌2동,금촌3동,운정1동,운정2동,운정3동,운정4동,운정5동,운정6동', '좁은 금촌2동', '이웃 교하동 10'],
    marks: [['도라산역', '장단면'], ['제3땅굴', '장단면'], ['임진각', '문산읍'], ['반구정', '문산읍'], ['오두산통일전망대', '탄현면'], ['파주장릉', '탄현면'], ['화석정', '파평면'], ['벽초지수목원', '광탄면'], ['파주삼릉', '조리읍'], ['운정호수공원', '운정1동']],
    zooms: [{ ko: '남쪽의 금촌동·운정동', en: 'Geumchon and Unjeong in the south', of: ['금촌1동', '금촌2동', '금촌3동', '운정1동', '운정2동', '운정3동', '운정4동', '운정5동', '운정6동'] }],
  },
  {
    id: 'kr:sgg:41500',   // 이천시
    ko: [
      '이천시는 두 읍과 여덟 면, 네 동으로 이루어져 있어요. 가장 넓은 곳은 남동쪽의 장호원읍이에요. 창전동·중리동·관고동·증포동은 북쪽 가운데에 모여 있고, 그 가운데 창전동이 가장 작아요. 맨 북쪽은 백사면, 맨 남쪽은 율면이에요.',
      '설봉공원과 영월암은 관고동에 있어요. 이천시청과 이천역은 중리동, 이천향교는 창전동이에요. SK하이닉스 이천캠퍼스는 부발읍, 지산포레스트리조트는 마장면에서 찾아요. 중리동은 다른 읍·면·동 여덟 곳과 맞닿아서, 이 동을 먼저 외우면 둘레를 찾기 쉬워요.',
    ],
    en: [
      'Icheon is made up of two towns, eight townships and four neighborhoods. The largest area is Janghowon-eup in the southeast. Changjeon-dong, Jungni-dong, Gwango-dong and Jeungpo-dong are gathered in the upper middle, and Changjeon-dong is the smallest of them. The northernmost is Baeksa-myeon, and the southernmost is Yul-myeon.',
      'Seolbong Park and Yeongworam Hermitage are in Gwango-dong. Icheon City Hall and Icheon Station are in Jungni-dong, and Icheon Hyanggyo, an old Confucian school, is in Changjeon-dong. The Icheon campus of SK hynix is in Bubal-eup, and Jisan Forest Resort is in Majang-myeon. Jungni-dong touches eight other areas, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['수 14', '넓은 장호원읍', '끝 동 장호원읍', '좁은 창전동', '끝 북 백사면', '끝 남 율면', '이웃 중리동 8'],
    marks: [['설봉공원', '관고동'], ['영월암', '관고동'], ['이천시청', '중리동'], ['이천역', '중리동'], ['이천향교', '창전동'], ['SK하이닉스 이천캠퍼스', '부발읍'], ['지산포레스트리조트', '마장면']],
    zooms: [{ ko: '북쪽 가운데의 네 동', en: 'the four neighborhoods in the upper middle', of: ['창전동', '중리동', '관고동', '증포동'] }],
  },
  {
    id: 'kr:sgg:41550',   // 안성시
    ko: [
      '안성시는 경기도의 남쪽 끝에 있고, 남쪽으로 충청도와 맞닿아 있어요. 가장 넓은 곳은 금광면이고, 그다음은 죽산면이에요. 안성1동·안성2동·안성3동은 가운데에 모여 있고, 그 가운데 안성1동이 가장 작아요. 맨 동쪽은 일죽면, 맨 서쪽은 원곡면이에요.',
      '칠장사와 죽주산성은 죽산면, 석남사는 금광면, 청룡사와 서운산은 서운면에 있어요. 안성팜랜드는 공도읍, 안성맞춤랜드는 보개면, 미리내성지는 양성면이에요. 안성시청은 안성1동, 안성시장은 안성2동에서 찾아요.',
    ],
    en: [
      'Anseong is at the southern end of Gyeonggi Province and touches the Chungcheong region to the south. The largest area is Geumgwang-myeon, and the next is Juksan-myeon. Anseong 1-dong, Anseong 2-dong and Anseong 3-dong are gathered in the middle, and Anseong 1-dong is the smallest of them. The easternmost is Iljuk-myeon, and the westernmost is Wongok-myeon.',
      'Chiljangsa Temple and Jukjusanseong Fortress are in Juksan-myeon, Seoknamsa Temple is in Geumgwang-myeon, and Cheongnyongsa Temple and Seounsan Mountain are in Seoun-myeon. Anseong Farmland is in Gongdo-eup, Anseong Matchum Land is in Bogae-myeon, and the Mirinae Holy Site is in Yangseong-myeon. Anseong City Hall is in Anseong 1-dong, and Anseong Market is in Anseong 2-dong.',
    ],
    facts: ['넓은둘 금광면,죽산면', '좁은 안성1동', '이름 안성1동,안성2동,안성3동', '없음 안성4동', '끝 동 일죽면', '끝 서 원곡면'],
    marks: [['칠장사', '죽산면'], ['죽주산성', '죽산면'], ['석남사', '금광면'], ['청룡사', '서운면'], ['서운산', '서운면'], ['안성팜랜드', '공도읍'], ['안성맞춤랜드', '보개면'], ['미리내성지', '양성면'], ['안성시청', '안성1동'], ['안성시장', '안성2동']],
  },
  {
    id: 'kr:sgg:41570',   // 김포시
    ko: [
      '김포시는 북쪽과 동쪽으로 한강이 흘러요. 가장 넓은 곳은 북쪽의 하성면이고, 그다음은 월곶면이에요. 가장 작은 동은 구래동이에요. 서울 강서구와 맞닿은 고촌읍은 맨 동쪽에 있어요. 양촌읍은 다른 읍·면·동 일곱 곳과 맞닿아서, 양촌읍을 먼저 외우면 둘레를 찾기 쉬워요.',
      '문수산은 월곶면에 있어요. 통진향교도 통진읍이 아니라 월곶면이에요. 옛 군사 시설인 덕포진과 대명항, 김포함상공원은 대곶면이에요. 조선 왕실의 무덤인 장릉은 풍무동, 김포시청은 사우동, 물길을 따라 가게가 늘어선 라베니체는 장기동에서 찾아요.',
    ],
    en: [
      'The Hangang (Han River) flows along the north and east of Gimpo. The largest area is Haseong-myeon in the north, and the next is Wolgot-myeon. The smallest neighborhood is Gurae-dong. Gochon-eup, which touches Gangseo-gu, Seoul, is at the eastern end. Yangchon-eup touches seven other areas, so if you learn it first, the ones around it are easier to find.',
      'Munsusan Mountain is in Wolgot-myeon. Tongjin Hyanggyo, an old Confucian school, is also in Wolgot-myeon, not in Tongjin-eup. Deokpojin, an old defense post, Daemyeong Port and Gimpo Naval Ship Park are in Daegot-myeon. Jangneung, a Joseon royal tomb, is in Pungmu-dong, Gimpo City Hall is in Sau-dong, and Laveniche, a row of shops along a canal, is in Janggi-dong.',
    ],
    facts: ['이웃구 강서구', '닿음한곳 강서구 고촌읍', '넓은둘 하성면,월곶면', '좁은 구래동', '끝 동 고촌읍', '이웃 양촌읍 7', '이름 통진읍'],
    marks: [['문수산', '월곶면'], ['통진향교', '월곶면'], ['덕포진', '대곶면'], ['대명항', '대곶면'], ['김포함상공원', '대곶면'], ['장릉', '풍무동'], ['김포시청', '사우동'], ['라베니체', '장기동']],
    zooms: [{ ko: '가운데의 작은 동 다섯 곳', en: 'the five small neighborhoods in the middle', of: ['구래동', '마산동', '장기동', '장기본동', '운양동'] }],
  },
  {
    id: 'kr:sgg:41591',   // 화성시 만세구
    ko: [
      '만세구는 화성시의 서쪽에 있고, 바다와 맞닿아 있어요. 화성시의 네 구 가운데 가장 넓어요. 가장 넓은 곳은 장안면이고, 그다음은 남양읍이에요. 가장 작은 곳은 맨 북쪽의 새솔동이에요.',
      '물이 빠지면 길이 드러나는 섬 제부도와 옛 산성인 당성은 서신면에 있어요. 화성시청과 남양성모성지는 남양읍, 화성종합경기타운은 향남읍이에요. 바다 가운데의 작은 섬 국화도와 입파도는 우정읍, 옛날에 섬이었던 우음도는 송산면에서 찾아요.',
    ],
    en: [
      'Manse-gu is in the west of Hwaseong and faces the sea. It is the largest of the four districts of Hwaseong. The largest area is Jangan-myeon, and the next is Namyang-eup. The smallest is Saesol-dong at the northern end.',
      'Jebudo, an island reached by a road that appears when the tide goes out, and Dangseong, an old mountain fortress, are in Seosin-myeon. Hwaseong City Hall and the Namyang Shrine of Our Lady are in Namyang-eup, and Hwaseong Sports Town is in Hyangnam-eup. The small islands of Gukhwado and Ippado out at sea belong to Ujeong-eup, and Ueumdo, which used to be an island, is in Songsan-myeon.',
    ],
    facts: ['넓은둘 장안면,남양읍', '좁은 새솔동', '끝 북 새솔동'],
    marks: [['제부도', '서신면'], ['당성', '서신면'], ['화성시청', '남양읍'], ['남양성모성지', '남양읍'], ['화성종합경기타운', '향남읍'], ['국화도', '우정읍'], ['입파도', '우정읍'], ['우음도', '송산면']],
  },
  {
    id: 'kr:sgg:41593',   // 화성시 효행구
    ko: [
      '효행구는 화성시의 북쪽 가운데에 있고, 수원시 권선구와 맞닿아 있어요. 읍·면·동은 다섯 곳이에요. 가장 넓은 곳은 봉담읍이고, 가장 작은 곳은 기배동이에요. 맨 북쪽은 매송면, 맨 서쪽은 비봉면, 맨 남쪽은 정남면이에요.',
      '수원대학교는 이름에 수원이 들어 있지만 화성시 봉담읍에 있어요. 협성대학교와 장안대학교도 봉담읍이고, 어천역은 매송면이에요. 봉담읍은 나머지 네 곳과 모두 맞닿아서, 봉담읍을 먼저 찾으면 둘레를 쉽게 외울 수 있어요.',
    ],
    en: [
      'Hyohaeng-gu is in the upper middle of Hwaseong and touches Gwonseon-gu, Suwon. It has only five areas. The largest is Bongdam-eup, and the smallest is Gibae-dong. The northernmost is Maesong-myeon, the westernmost is Bibong-myeon, and the southernmost is Jeongnam-myeon.',
      'The University of Suwon has Suwon in its name, but it is in Bongdam-eup, Hwaseong. Hyupsung University and Jangan University are in Bongdam-eup too, and Eocheon Station is in Maesong-myeon. Bongdam-eup touches all four of the others, so if you find it first, the ones around it are easy to learn.',
    ],
    facts: ['이웃구 수원시 권선구', '수 5', '넓은 봉담읍', '좁은 기배동', '끝 북 매송면', '끝 서 비봉면', '끝 남 정남면', '이웃 봉담읍 4'],
    marks: [['수원대학교', '봉담읍'], ['협성대학교', '봉담읍'], ['장안대학교', '봉담읍'], ['어천역', '매송면']],
  },
  {
    id: 'kr:sgg:41595',   // 화성시 병점구
    ko: [
      '병점구는 수원시와 오산시 사이에 있는 작은 구예요. 동은 다섯 곳이에요. 가장 넓은 동은 서쪽의 화산동이고, 이 동 하나가 구 넓이의 5분의 2가 넘어요. 가장 작은 동은 병점2동이에요.',
      '조선 정조와 사도세자가 묻힌 융건릉은 화산동에 있어요. 융건릉을 지키던 절인 용주사도 화산동이에요. 진안동은 나머지 네 동과 모두 맞닿아 있어요.',
    ],
    en: [
      'Byeongjeom-gu is a small district between Suwon and Osan. It has five neighborhoods. The largest is Hwasan-dong in the west, which alone takes up more than two fifths of the district. The smallest is Byeongjeom 2-dong.',
      'Yunggeonneung, the royal tombs where King Jeongjo of Joseon and his father Crown Prince Sado are buried, is in Hwasan-dong. Yongjusa, the temple that looked after the tombs, is in Hwasan-dong too. Jinan-dong touches all four of the other neighborhoods.',
    ],
    facts: ['이웃구 수원시 영통구,오산시', '수 5', '넓은 화산동', '끝 서 화산동', '몫 0.40 화산동', '좁은 병점2동', '이웃 진안동 4'],
    marks: [['융건릉', '화산동'], ['용주사', '화산동']],
  },
  {
    id: 'kr:sgg:41597',   // 화성시 동탄구
    ko: [
      '동탄구는 화성시의 동쪽에 있고, 오산시와 용인시 사이예요. 아홉 동의 이름이 모두 동탄에 번호를 붙인 이름이에요. 가장 넓은 동은 동탄5동이고, 가장 작은 동은 맨 서쪽의 동탄3동이에요.',
      '번호는 서쪽에서 시작해요. 동탄1동·동탄2동·동탄3동이 서쪽에 모여 있고, 맨 남쪽은 동탄8동, 맨 동쪽은 동탄9동이에요. 메타폴리스와 동탄복합문화센터는 동탄1동, 동탄역은 동탄6동에 있어요. 동탄6동은 다른 동 일곱 곳과 맞닿아서, 이 동을 가운데에 두고 둘레를 외우면 좋아요.',
    ],
    en: [
      'Dongtan-gu is in the east of Hwaseong, between Osan and Yongin. All nine neighborhoods are named Dongtan plus a number. The largest is Dongtan 5-dong, and the smallest is Dongtan 3-dong at the western end.',
      'The numbers start in the west. Dongtan 1-dong, Dongtan 2-dong and Dongtan 3-dong are gathered there. The southernmost is Dongtan 8-dong, and the easternmost is Dongtan 9-dong. Metapolis and the Dongtan Cultural Complex are in Dongtan 1-dong, and Dongtan Station is in Dongtan 6-dong. Dongtan 6-dong touches seven other neighborhoods, so put it in the middle and learn the ones around it.',
    ],
    facts: ['이웃구 오산시,용인시', '수 9', '넓은 동탄5동', '좁은 동탄3동', '끝 서 동탄3동', '끝 남 동탄8동', '끝 동 동탄9동', '이웃 동탄6동 7', '차례 동 동탄3동,동탄2동,동탄6동', '차례 동 동탄1동,동탄4동'],
    marks: [['메타폴리스', '동탄1동'], ['동탄복합문화센터', '동탄1동'], ['동탄역', '동탄6동']],
  },
  {
    id: 'kr:sgg:41610',   // 광주시
    ko: [
      '경기도 광주시는 서쪽의 성남시와 동쪽의 이천시·여주시·양평군 사이에 있어요. 가장 넓은 곳은 동쪽의 곤지암읍이고, 그다음은 퇴촌면이에요. 가장 작은 동은 광남2동이에요. 맨 북쪽은 남종면, 맨 남쪽은 도척면이에요.',
      '세계유산인 남한산성은 남한산성면에 있어요. 도자기를 보여 주는 경기도자박물관은 곤지암읍, 한강이 내려다보이는 팔당전망대는 남종면이에요. 천진암성지는 퇴촌면, 화담숲은 도척면, 시인 허난설헌의 묘는 초월읍, 광주시청은 송정동에서 찾아요. 초월읍은 다른 읍·면·동 일곱 곳과 맞닿아요.',
    ],
    en: [
      'Gwangju in Gyeonggi Province lies between Seongnam to the west and Icheon, Yeoju and Yangpyeong to the east. The largest area is Gonjiam-eup in the east, and the next is Toechon-myeon. The smallest neighborhood is Gwangnam 2-dong. The northernmost is Namjong-myeon, and the southernmost is Docheok-myeon.',
      'Namhansanseong Fortress, a World Heritage Site, is in Namhansanseong-myeon. The Gyeonggi Ceramic Museum is in Gonjiam-eup, and the Paldang Observatory, which looks down on the Hangang (Han River), is in Namjong-myeon. The Cheonjinam Holy Site is in Toechon-myeon, Hwadam Botanic Garden is in Docheok-myeon, the tomb of the poet Heo Nanseolheon is in Chowol-eup, and Gwangju City Hall is in Songjeong-dong. Chowol-eup touches seven other areas.',
    ],
    facts: ['이웃구 성남시,이천시,여주시,양평군', '넓은둘 곤지암읍,퇴촌면', '끝 동 곤지암읍', '좁은 광남2동', '끝 북 남종면', '끝 남 도척면', '이웃 초월읍 7'],
    marks: [['남한산성', '남한산성면'], ['경기도자박물관', '곤지암읍'], ['팔당전망대', '남종면'], ['천진암성지', '퇴촌면'], ['화담숲', '도척면'], ['허난설헌묘', '초월읍'], ['광주시청', '송정동']],
  },
  {
    id: 'kr:sgg:41630',   // 양주시
    ko: [
      '양주시는 의정부시의 북쪽과 서쪽을 둘러싸고 있어요. 가장 넓은 곳은 맨 남쪽의 장흥면이고, 그다음은 광적면이에요. 가장 작은 동은 회천3동이에요. 이름과 반대로 남면은 양주시의 맨 북쪽에 있어요. 동쪽에는 양주·회천·옥정에 번호를 붙인 동이 모여 있어요.',
      '조선의 왕비가 묻힌 온릉과 임진왜란 때 싸운 권율 장군의 묘는 장흥면에 있어요. 옛 고을 관청인 양주관아지와 양주향교는 양주1동이에요. 큰 절이 있던 회암사지는 옥정1동, 조명박물관은 광적면에서 찾아요.',
    ],
    en: [
      'Yangju wraps around the north and west of Uijeongbu. The largest area is Jangheung-myeon at the southern end, and the next is Gwangjeok-myeon. The smallest neighborhood is Hoecheon 3-dong. Nam-myeon means south township, but it is at the northern end of Yangju. In the east, neighborhoods named Yangju, Hoecheon and Okjeong plus a number sit close together.',
      'Olleung, the tomb of a Joseon queen, and the tomb of General Gwon Yul, who fought in the Imjin War, are in Jangheung-myeon. The Yangju Government Office Site and Yangju Hyanggyo, an old Confucian school, are in Yangju 1-dong. Hoeamsaji, the site of a great temple, is in Okjeong 1-dong, and the Lighting Museum is in Gwangjeok-myeon.',
    ],
    facts: ['이웃구 의정부시', '넓은둘 장흥면,광적면', '끝 남 장흥면', '좁은 회천3동', '끝 북 남면', '이름 양주1동,양주2동,회천1동,회천2동,회천3동,옥정1동,옥정2동'],
    marks: [['온릉', '장흥면'], ['권율장군묘', '장흥면'], ['양주관아지', '양주1동'], ['양주향교', '양주1동'], ['회암사지', '옥정1동'], ['조명박물관', '광적면']],
  },
  {
    id: 'kr:sgg:41650',   // 포천시
    ko: [
      '포천시는 경기도의 북동쪽에 있고, 가평군과 길게 맞닿아 있어요. 가장 넓은 곳은 동쪽의 이동면이고, 그다음은 신북면이에요. 가장 작은 곳은 포천동이에요. 맨 북쪽은 관인면이고, 남쪽 끝은 소흘읍과 내촌면이에요.',
      '산정호수와 비둘기낭폭포는 영북면에 있어요. 포천아트밸리와 허브아일랜드는 신북면이에요. 국립수목원은 소흘읍, 대진대학교는 선단동, 포천향교는 군내면, 둥근 용암 바위를 볼 수 있는 아우라지베개용암은 창수면에서 찾아요. 신북면은 다른 면·동 여섯 곳과 맞닿아서, 신북면을 먼저 외우면 둘레를 찾기 쉬워요.',
    ],
    en: [
      'Pocheon is in the northeast of Gyeonggi Province and has a long border with Gapyeong. The largest area is Idong-myeon in the east, and the next is Sinbuk-myeon. The smallest is Pocheon-dong. The northernmost is Gwanin-myeon, and Soheul-eup and Naechon-myeon are at the southern end.',
      'Sanjeong Lake and Bidulginang Falls are in Yeongbuk-myeon. Pocheon Art Valley and Herb Island are in Sinbuk-myeon. The Korea National Arboretum is in Soheul-eup, Daejin University is in Seondan-dong, Pocheon Hyanggyo, an old Confucian school, is in Gunnae-myeon, and the Auraji Pillow Lava, a group of round lava rocks, is in Changsu-myeon. Sinbuk-myeon touches six other areas, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['이웃구 가평군', '넓은둘 이동면,신북면', '끝 동 이동면', '좁은 포천동', '끝 북 관인면', '끝 남 소흘읍', '이웃 신북면 6'],
    marks: [['산정호수', '영북면'], ['비둘기낭폭포', '영북면'], ['포천아트밸리', '신북면'], ['허브아일랜드', '신북면'], ['국립수목원', '소흘읍'], ['대진대학교', '선단동'], ['포천향교', '군내면'], ['아우라지베개용암', '창수면']],
  },
  {
    id: 'kr:sgg:41670',   // 여주시
    ko: [
      '여주시는 경기도의 남동쪽 끝에 있어요. 가장 넓은 곳은 가남읍이고, 그다음은 대신면이에요. 가운데에 있는 여흥동·중앙동·오학동 세 동 가운데 오학동이 가장 작아요. 맨 동쪽은 강천면, 맨 남쪽은 점동면, 맨 서쪽은 산북면이에요.',
      '세종대왕릉이 있는 면은 이름도 세종대왕면이에요. 신륵사는 오학동, 고달사지는 북내면, 명성황후생가는 여흥동, 여주역은 중앙동에 있어요. 강천섬과 목아박물관은 강천면이에요. 북쪽의 금사면과 남쪽의 점동면을 먼저 찾아 두면 나머지 자리를 잡기 쉬워요.',
    ],
    en: [
      'Yeoju is at the southeastern end of Gyeonggi Province. The largest area is Ganam-eup, and the next is Daesin-myeon. Of the three neighborhoods in the middle, Yeoheung-dong, Jungang-dong and Ohak-dong, the smallest is Ohak-dong. The easternmost is Gangcheon-myeon, the southernmost is Jeomdong-myeon, and the westernmost is Sanbuk-myeon.',
      'The township that has the Tomb of King Sejong the Great is also named Sejongdaewang-myeon, after the king. Silleuksa Temple is in Ohak-dong, Godalsaji, an old temple site, is in Bungnae-myeon, the Birthplace of Empress Myeongseong is in Yeoheung-dong, and Yeoju Station is in Jungang-dong. Gangcheonseom and the Moka Museum are in Gangcheon-myeon. Find Geumsa-myeon in the north and Jeomdong-myeon in the south first, and the rest are easier to place.',
    ],
    facts: ['넓은둘 가남읍,대신면', '좁은 오학동', '이름 여흥동,중앙동,오학동', '끝 동 강천면', '끝 남 점동면', '끝 서 산북면', '끝 북 금사면'],
    marks: [['세종대왕릉', '세종대왕면'], ['신륵사', '오학동'], ['고달사', '북내면'], ['명성황후생가', '여흥동'], ['여주역', '중앙동'], ['강천섬', '강천면'], ['목아박물관', '강천면']],
  },
  {
    id: 'kr:sgg:41800',   // 연천군
    ko: [
      '연천군은 경기도의 맨 북쪽에 있는 군이에요. 두 읍과 여덟 면으로 이루어져 있어요. 가장 넓은 곳은 맨 북쪽의 신서면이고, 이 면 하나가 군 넓이의 5분의 1이 넘어요. 가장 작은 면은 맨 서쪽의 장남면이에요.',
      '아주 오래전 사람들이 쓴 주먹도끼가 나온 전곡리유적과 전곡선사박물관은 전곡읍에 있어요. 재인폭포와 연천군청은 연천읍이에요. 호로고루와 신라 경순왕릉은 장남면, 고려 왕들을 모신 숭의전은 미산면, 태풍전망대는 중면에서 찾아요.',
    ],
    en: [
      'Yeoncheon-gun is the northernmost county of Gyeonggi Province. It is made up of two towns and eight townships. The largest area is Sinseo-myeon at the northern end, which alone takes up more than a fifth of the county. The smallest township is Jangnam-myeon at the western end.',
      'The Jeongok-ri Site, where hand axes used by people long ago were found, and the Jeongok Prehistory Museum are in Jeongok-eup. Jaein Falls and the Yeoncheon County Office are in Yeoncheon-eup. Horogoru Fortress and the tomb of King Gyeongsun of Silla are in Jangnam-myeon, Sunguijeon, a shrine to the kings of Goryeo, is in Misan-myeon, and the Typhoon Observatory is in Jung-myeon.',
    ],
    facts: ['수 10', '넓은 신서면', '끝 북 신서면', '몫 0.20 신서면', '좁은 장남면', '끝 서 장남면'],
    marks: [['전곡선사박물관', '전곡읍'], ['재인폭포', '연천읍'], ['연천군청', '연천읍'], ['호로고루', '장남면'], ['경순왕릉', '장남면'], ['숭의전', '미산면'], ['태풍전망대', '중면']],
  },
  {
    id: 'kr:sgg:41820',   // 가평군
    ko: [
      '가평군은 읍 하나와 면 다섯 곳, 모두 여섯 곳뿐이라 외우기 쉬워요. 가장 넓은 곳은 맨 북쪽의 북면이고, 이 면 하나가 군 넓이의 4분의 1이 넘어요. 가장 작은 면은 상면이에요. 맨 남쪽은 설악면이에요.',
      '자라섬과 가평역은 가평읍에 있어요. 아침고요수목원은 상면, 쁘띠프랑스와 청평역은 청평면이에요. 명지산은 북면, 절인 현등사는 조종면에서 찾아요. 가평에서 배를 타고 들어가는 남이섬은 강원특별자치도 춘천시 땅이에요.',
    ],
    en: [
      'Gapyeong-gun has only six areas, one town and five townships, so it is easy to learn. The largest is Buk-myeon at the northern end, which alone takes up more than a quarter of the county. The smallest township is Sang-myeon. The southernmost is Seorak-myeon.',
      'Jaraseom and Gapyeong Station are in Gapyeong-eup. The Garden of Morning Calm is in Sang-myeon, and Petite France and Cheongpyeong Station are in Cheongpyeong-myeon. Myeongjisan Mountain is in Buk-myeon, and Hyeondeungsa Temple is in Jojong-myeon. Namiseom, which you reach by boat from Gapyeong, belongs to Chuncheon in Gangwon State.',
    ],
    facts: ['수 6', '넓은 북면', '끝 북 북면', '몫 0.25 북면', '좁은 상면', '끝 남 설악면'],
    marks: [['자라섬', '가평읍'], ['가평역', '가평읍'], ['아침고요수목원', '상면'], ['쁘띠프랑스', '청평면'], ['청평역', '청평면'], ['명지산', '북면'], ['현등사', '조종면']],
  },
  {
    id: 'kr:sgg:41830',   // 양평군
    ko: [
      '양평군은 읍 하나와 면 열한 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 양동면이고, 그다음은 단월면이에요. 가장 작은 면은 개군면이에요. 맨 서쪽은 양서면, 맨 북쪽은 서종면, 맨 동쪽은 청운면이에요.',
      '두 강이 만나는 두물머리와 연꽃으로 이름난 세미원은 양서면에 있어요. 용문사는 용문면, 황순원문학관이 있는 소나기마을은 서종면, 사나사는 옥천면이에요. 양평군청과 양평군립미술관은 양평읍에서 찾아요. 옥천면은 다른 읍·면 일곱 곳과 맞닿아서, 옥천면을 먼저 외우면 둘레를 찾기 쉬워요.',
    ],
    en: [
      'Yangpyeong-gun is made up of one town and eleven townships. The largest is Yangdong-myeon at the southern end, and the next is Danwol-myeon. The smallest is Gaegun-myeon. The westernmost is Yangseo-myeon, the northernmost is Seojong-myeon, and the easternmost is Cheongun-myeon.',
      'Dumulmeori, where two rivers meet, and Semiwon, a garden known for its lotus flowers, are in Yangseo-myeon. Yongmunsa Temple is in Yongmun-myeon, Sonagi Village, with a museum about the writer Hwang Sun-won, is in Seojong-myeon, and Sanasa Temple is in Okcheon-myeon. The Yangpyeong County Office and the Yangpyeong Art Museum are in Yangpyeong-eup. Okcheon-myeon touches seven other areas, so if you learn it first, the ones around it are easier to find.',
    ],
    facts: ['수 12', '넓은둘 양동면,단월면', '끝 남 양동면', '좁은 개군면', '끝 서 양서면', '끝 북 서종면', '끝 동 청운면', '이웃 옥천면 7'],
    marks: [['양평 두물머리', '양서면'], ['세미원', '양서면'], ['용문사', '용문면'], ['황순원문학관', '서종면'], ['사나사', '옥천면'], ['양평군청', '양평읍'], ['양평군립미술관', '양평읍']],
  },
];
