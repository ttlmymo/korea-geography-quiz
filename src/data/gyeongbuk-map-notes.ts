// 경북 22개 시·군 쪽의 '지도로 보는 ○○' 글(2026-12-26, 사용자 지시: 한국어를 전국 다 쓴 뒤 영어). 쓰는 법과 facts 의 종류는 seoul-map-notes.ts·incheon-map-notes.ts 머리말과 tests/unit/gu-map-notes.test.ts.
import type { MapNote } from './map-notes.ts';

export const GYEONGBUK_NOTES: MapNote[] = [
  {
    id: 'kr:sgg:47111',   // 포항시 남구
    ko: [
      '남구는 포항시의 남쪽이에요. 가장 넓은 곳은 맨 남쪽의 장기면이고, 가장 작은 곳은 송도동이에요. 맨 북쪽은 호미곶면, 맨 동쪽은 구룡포읍, 맨 서쪽은 연일읍이에요. 해돋이로 이름난 호미곶면에는 국립등대박물관이 있어요. 오어사는 오천읍, 포항시청은 대이동, 포항공과대학교는 효곡동, 포항고속버스터미널은 해도동에서 찾아요.',
    ],
    en: [
      'Nam-gu is the southern part of Pohang. The largest area is Janggi-myeon at the southern end, and the smallest is Songdo-dong. The northernmost is Homigot-myeon, the easternmost is Guryongpo-eup, and the westernmost is Yeonil-eup. Homigot-myeon, known for its sunrise, has the National Lighthouse Museum. Oeosa Temple is in Ocheon-eup, Pohang City Hall is in Daei-dong, POSTECH is in Hyogok-dong, and Pohang Express Bus Terminal is in Haedo-dong.',
    ],
    facts: ['수 14', '넓은 장기면', '끝 남 장기면', '좁은 송도동', '끝 북 호미곶면', '끝 동 구룡포읍', '끝 서 연일읍'],
    marks: [['국립등대박물관', '호미곶면'], ['오어사', '오천읍'], ['포항시청', '대이동'], ['포항공과대학교', '효곡동'], ['포항고속버스터미널', '해도동']],
    zooms: [{ ko: '작은 동 다섯 곳', en: 'the five smaller neighborhoods', of: ['송도동', '해도동', '상대동', '대이동', '효곡동'] }],
  },
  {
    id: 'kr:sgg:47113',   // 포항시 북구
    ko: [
      '북구는 포항시의 북쪽이에요. 가장 넓은 곳은 죽장면이고, 죽장면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 두호동이에요. 맨 남쪽은 죽도동, 맨 동쪽은 흥해읍이에요. 포항역과 한동대학교는 흥해읍에 있어요. 폭포가 이어지는 골짜기의 절 보경사는 송라면, 경상북도수목원은 죽장면, 포항시립미술관은 환여동, 큰 수산 시장인 죽도시장은 죽도동에서 찾아요.',
    ],
    en: [
      'Buk-gu is the northern part of Pohang. The largest area is Jukjang-myeon, which is both the northernmost and the westernmost. The smallest is Duho-dong. The southernmost is Jukdo-dong, and the easternmost is Heunghae-eup. Pohang Station and Handong Global University are in Heunghae-eup. Bogyeongsa, a temple in a valley with many waterfalls, is in Songna-myeon, Gyeongbuk Arboretum is in Jukjang-myeon, Pohang Museum of Art is in Hwanyeo-dong, and Jukdo Market, a large fish market, is in Jukdo-dong.',
    ],
    facts: ['수 15', '넓은 죽장면', '끝 북 죽장면', '끝 서 죽장면', '좁은 두호동', '끝 남 죽도동', '끝 동 흥해읍'],
    marks: [['포항역', '흥해읍'], ['한동대학교', '흥해읍'], ['보경사', '송라면'], ['경상북도수목원', '죽장면'], ['포항시립미술관', '환여동'], ['죽도시장', '죽도동']],
    zooms: [{ ko: '시내의 동 여덟 곳', en: 'the eight neighborhoods in the city center', of: ['중앙동', '양학동', '죽도동', '용흥동', '우창동', '두호동', '장량동', '환여동'] }],
  },
  {
    id: 'kr:sgg:47130',   // 경주시
    ko: [
      '경주시는 읍 네 곳과 면 여덟 곳, 동 열 곳으로 이루어져 있고, 동쪽은 바다와 닿아 있어요. 가장 넓은 곳은 산내면이고, 산내면은 맨 남쪽이면서 맨 서쪽이에요. 가장 작은 곳은 황오동이에요. 맨 북쪽은 강동면, 맨 동쪽은 감포읍이에요.',
      '첨성대와 국립경주박물관은 월성동, 신라의 큰 무덤이 모인 대릉원은 황남동에 있어요. 불국사와 석굴암은 불국동, 옛집이 많은 양동마을은 강동면이에요. 경주역은 건천읍, 탑 두 개가 마주 선 감은사지는 문무대왕면, 보문관광단지는 보덕동에서 찾아요.',
    ],
    en: [
      'Gyeongju is made up of four towns, eight townships and ten neighborhoods, with the sea to the east. The largest area is Sannae-myeon, which is both the southernmost and the westernmost. The smallest is Hwango-dong. The northernmost is Gangdong-myeon, and the easternmost is Gampo-eup.',
      'Cheomseongdae Observatory and Gyeongju National Museum are in Wolseong-dong, and Daereungwon, a group of huge Silla tombs, is in Hwangnam-dong. Bulguksa Temple and Seokguram Grotto are in Bulguk-dong, and Yangdong Village, with its many old houses, is in Gangdong-myeon. Gyeongju Station is in Geoncheon-eup, the Gameunsa Temple Site with its two facing pagodas is in Munmudaewang-myeon, and the Bomun Tourist Complex is in Bodeok-dong.',
    ],
    facts: ['수 22', '넓은 산내면', '끝 남 산내면', '끝 서 산내면', '좁은 황오동', '끝 북 강동면', '끝 동 감포읍'],
    marks: [['첨성대', '월성동'], ['국립경주박물관', '월성동'], ['대릉원', '황남동'], ['불국사', '불국동'], ['석굴암', '불국동'], ['양동마을', '강동면'], ['경주역', '건천읍'], ['감은사지', '문무대왕면'], ['보문관광단지', '보덕동']],
    zooms: [{ ko: '시내의 동 여섯 곳', en: 'the six neighborhoods in the city center', of: ['황오동', '황성동', '동천동', '성건동', '용강동', '황남동'] }],
  },
  {
    id: 'kr:sgg:47150',   // 김천시
    ko: [
      '김천시는 읍 한 곳과 면 열네 곳, 동 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 대덕면이고, 가장 작은 곳은 자산동이에요. 맨 북쪽은 감문면, 맨 남쪽은 증산면, 맨 동쪽은 남면, 맨 서쪽은 부항면이에요. 개령면은 둘레의 읍·면·동 일곱 곳과 맞닿아 있어요.',
      '오래된 절 직지사와 직지문화공원은 대항면에 있어요. 산속의 절 청암사와 수도암은 증산면이에요. 고속 열차가 서는 김천구미역은 남면, 김천시청과 김천대학교는 대신동이에요. 벚꽃이 이름난 연못 연화지도 대신동에서 찾아요.',
    ],
    en: [
      'Gimcheon is made up of one town, fourteen townships and seven neighborhoods. The largest area is Daedeok-myeon, and the smallest is Jasan-dong. The northernmost is Gammun-myeon, the southernmost is Jeungsan-myeon, the easternmost is Nam-myeon, and the westernmost is Buhang-myeon. Gaeryeong-myeon touches seven areas around it.',
      'The old temple Jikjisa and Jikji Culture Park are in Daehang-myeon. The mountain temples Cheongamsa and Sudoam are in Jeungsan-myeon. Gimcheon-Gumi Station, where high-speed trains stop, is in Nam-myeon, and Gimcheon City Hall and Gimcheon University are in Daesin-dong. Yeonhwaji, a pond known for its cherry blossoms, is in Daesin-dong too.',
    ],
    facts: ['수 22', '넓은 대덕면', '좁은 자산동', '끝 북 감문면', '끝 남 증산면', '끝 동 남면', '끝 서 부항면', '이웃 개령면 7'],
    marks: [['직지사', '대항면'], ['직지문화공원', '대항면'], ['청암사', '증산면'], ['수도암', '증산면'], ['김천구미역', '남면'], ['김천시청', '대신동'], ['김천대학교', '대신동'], ['연화지', '대신동']],
    zooms: [{ ko: '시내의 동 다섯 곳', en: 'the five neighborhoods in the city center', of: ['자산동', '평화남산동', '양금동', '지좌동', '대곡동'] }],
  },
  {
    id: 'kr:sgg:47170',   // 안동시
    ko: [
      '안동시는 읍 한 곳과 면 열세 곳, 동 열 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 길안면이고, 가장 작은 곳은 평화동이에요. 맨 북쪽은 녹전면, 맨 동쪽은 임동면, 맨 서쪽은 풍천면이에요. 와룡면은 둘레의 면과 동 열 곳과 맞닿아 있어요.',
      '세계유산인 하회마을과 병산서원은 풍천면에 있어요. 경상북도청도 풍천면이에요. 이황을 기리는 도산서원과 퇴계종택은 도산면, 오래된 나무 건물 극락전이 있는 봉정사는 서후면이에요. 독립운동가를 여럿 낸 집 임청각은 중구동, 안동시청은 명륜동에서 찾아요.',
    ],
    en: [
      'Andong is made up of one town, thirteen townships and ten neighborhoods. The largest area is Giran-myeon at the southern end, and the smallest is Pyeonghwa-dong. The northernmost is Nokjeon-myeon, the easternmost is Imdong-myeon, and the westernmost is Pungcheon-myeon. Waryong-myeon touches ten areas around it.',
      'Hahoe Village and Byeongsan Seowon, both World Heritage Sites, are in Pungcheon-myeon. The Gyeongbuk provincial office is in Pungcheon-myeon too. Dosan Seowon, an academy that honors the scholar Yi Hwang, and Toegye Jongtaek, his family\'s head house, are in Dosan-myeon. Bongjeongsa Temple, with its very old wooden hall Geungnakjeon, is in Seohu-myeon. Imcheonggak, the home of many independence fighters, is in Junggu-dong, and Andong City Hall is in Myeongnyun-dong.',
    ],
    facts: ['수 24', '넓은 길안면', '끝 남 길안면', '좁은 평화동', '끝 북 녹전면', '끝 동 임동면', '끝 서 풍천면', '이웃 와룡면 10'],
    marks: [['하회동탈박물관', '풍천면'], ['병산서원', '풍천면'], ['경상북도청', '풍천면'], ['도산서원', '도산면'], ['퇴계종택', '도산면'], ['봉정사', '서후면'], ['임청각', '중구동'], ['안동시청', '명륜동']],
    zooms: [{ ko: '시내의 동 아홉 곳', en: 'the nine neighborhoods in the city center', of: ['중구동', '명륜동', '서구동', '태화동', '평화동', '안기동', '옥동', '송하동', '강남동'] }],
  },
  {
    id: 'kr:sgg:47190',   // 구미시
    ko: [
      '구미시는 읍 세 곳과 면 다섯 곳, 동 열일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 해평면이고, 가장 작은 곳은 신평2동이에요. 맨 북쪽은 옥성면, 맨 남쪽은 임오동, 맨 동쪽은 장천면, 맨 서쪽은 무을면이에요. 고아읍은 둘레의 읍·면·동 일곱 곳과 맞닿아 있어요.',
      '구미역은 원평동에 있어요. 금오산 자락의 정자 채미정과 구미대학교는 선주원남동, 신라에 불교를 전한 이야기가 남은 도리사는 해평면이에요. 금오공과대학교는 양포동, 경운대학교는 산동읍, 옥성자연휴양림은 옥성면에서 찾아요.',
    ],
    en: [
      'Gumi is made up of three towns, five townships and seventeen neighborhoods. The largest area is Haepyeong-myeon, and the smallest is Sinpyeong 2-dong. The northernmost is Okseong-myeon, the southernmost is Imo-dong, the easternmost is Jangcheon-myeon, and the westernmost is Mueul-myeon. Goa-eup touches seven areas around it.',
      'Gumi Station is in Wonpyeong-dong. Chaemijeong, a pavilion at the foot of Geumosan Mountain, and Gumi University are in Seonjuwonnam-dong, and Dorisa, a temple with a story about how Buddhism came to Silla, is in Haepyeong-myeon. Kumoh National Institute of Technology is in Yangpo-dong, Kyungwoon University is in Sandong-eup, and Okseong Recreational Forest is in Okseong-myeon.',
    ],
    facts: ['수 25', '넓은 해평면', '좁은 신평2동', '끝 북 옥성면', '끝 남 임오동', '끝 동 장천면', '끝 서 무을면', '이웃 고아읍 7'],
    marks: [['구미역', '원평동'], ['채미정', '선주원남동'], ['구미대학교', '선주원남동'], ['도리사', '해평면'], ['금오공과대학교', '양포동'], ['경운대학교', '산동읍'], ['옥성자연휴양림', '옥성면']],
    zooms: [{ ko: '시내의 동 열네 곳', en: 'the fourteen neighborhoods in the city center', of: ['송정동', '원평동', '지산동', '도량동', '형곡1동', '형곡2동', '신평1동', '신평2동', '비산동', '공단동', '광평동', '상모사곡동', '임오동', '진미동'] }],
  },
  {
    id: 'kr:sgg:47210',   // 영주시
    ko: [
      '영주시는 읍 한 곳과 면 아홉 곳, 동 아홉 곳으로 이루어져 있어요. 가장 넓은 두 곳은 맨 북쪽의 부석면과 단산면이고, 가장 작은 곳은 영주2동이에요. 평은면은 맨 남쪽이면서 맨 동쪽이고, 맨 서쪽은 풍기읍이에요. 안정면은 둘레의 읍·면·동 일곱 곳과 맞닿아 있어요.',
      '세계유산인 부석사는 부석면, 소수서원은 순흥면에 있어요. 인삼으로 이름난 풍기읍에는 희방사와 동양대학교가 있어요. 물길이 마을을 감싸 도는 무섬마을은 문수면, 국립산림치유원은 봉현면이에요. 영주역은 휴천2동에서 찾아요.',
    ],
    en: [
      'Yeongju is made up of one town, nine townships and nine neighborhoods. The two largest areas are Buseok-myeon and Dansan-myeon at the northern end, and the smallest is Yeongju 2-dong. Pyeongeun-myeon is both the southernmost and the easternmost, and the westernmost is Punggi-eup. Anjeong-myeon touches seven areas around it.',
      'Buseoksa Temple, a World Heritage Site, is in Buseok-myeon, and Sosu Seowon, another one, is in Sunheung-myeon. Punggi-eup, known for its ginseng, has Huibangsa Temple and Dongyang University. Museom Village, with a river curving around it, is in Munsu-myeon, and the National Center for Forest Therapy is in Bonghyeon-myeon. Yeongju Station is in Hyucheon 2-dong.',
    ],
    facts: ['수 19', '넓은둘 부석면,단산면', '끝 북 부석면', '좁은 영주2동', '끝 남 평은면', '끝 동 평은면', '끝 서 풍기읍', '이웃 안정면 7'],
    marks: [['부석사', '부석면'], ['소수서원', '순흥면'], ['희방사', '풍기읍'], ['동양대학교', '풍기읍'], ['무섬마을', '문수면'], ['국립산림치유원', '봉현면'], ['영주역', '휴천2동']],
    zooms: [{ ko: '시내의 동 일곱 곳', en: 'the seven neighborhoods in the city center', of: ['영주1동', '영주2동', '하망동', '휴천1동', '휴천2동', '휴천3동', '가흥1동'] }],
  },
  {
    id: 'kr:sgg:47230',   // 영천시
    ko: [
      '영천시는 읍 한 곳과 면 열 곳, 동 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 고경면이고, 가장 작은 곳은 완산동이에요. 맨 북쪽은 화북면, 맨 남쪽은 대창면, 맨 동쪽은 임고면, 맨 서쪽은 신녕면이에요. 중앙동은 둘레의 면과 동 여덟 곳과 맞닿아 있어요.',
      '팔공산 자락의 절 은해사는 청통면에 있어요. 고려의 학자 정몽주를 기리는 임고서원은 임고면이에요. 국립영천호국원과 육군3사관학교는 고경면, 만불사는 북안면, 보현산댐은 화북면이에요. 영천시청은 중앙동, 영천향교는 서부동에서 찾아요.',
    ],
    en: [
      'Yeongcheon is made up of one town, ten townships and five neighborhoods. The largest area is Gogyeong-myeon, and the smallest is Wansan-dong. The northernmost is Hwabuk-myeon, the southernmost is Daechang-myeon, the easternmost is Imgo-myeon, and the westernmost is Sinnyeong-myeon. Jungang-dong touches eight areas around it.',
      'Eunhaesa, a temple at the foot of Palgongsan Mountain, is in Cheongtong-myeon. Imgo Seowon, an academy that honors the Goryeo scholar Jeong Mongju, is in Imgo-myeon. Yeongcheon National Cemetery and the Korea Army Academy are in Gogyeong-myeon, Manbulsa Temple is in Bugan-myeon, and Bohyeonsan Dam is in Hwabuk-myeon. Yeongcheon City Hall is in Jungang-dong, and Yeongcheon Hyanggyo, an old Confucian school, is in Seobu-dong.',
    ],
    facts: ['수 16', '넓은 고경면', '좁은 완산동', '끝 북 화북면', '끝 남 대창면', '끝 동 임고면', '끝 서 신녕면', '이웃 중앙동 8'],
    marks: [['은해사', '청통면'], ['임고서원', '임고면'], ['국립영천호국원', '고경면'], ['육군3사관학교', '고경면'], ['만불사', '북안면'], ['보현산댐', '화북면'], ['영천시청', '중앙동'], ['영천향교', '서부동']],
    zooms: [{ ko: '시내의 동 다섯 곳', en: 'the five neighborhoods in the city center', of: ['동부동', '서부동', '중앙동', '완산동', '남부동'] }],
  },
  {
    id: 'kr:sgg:47250',   // 상주시
    ko: [
      '상주시는 읍 한 곳과 면 열일곱 곳, 동 여섯 곳으로 이루어져 있어요. 가장 넓은 곳은 화북면이고, 화북면은 맨 북쪽이면서 맨 서쪽이에요. 가장 작은 곳은 계림동이에요. 맨 남쪽은 공성면, 맨 동쪽은 중동면이에요. 외서면은 둘레의 면과 동 여덟 곳과 맞닿아 있어요.',
      '낙동강 가의 바위 절벽 경천대와 상주박물관은 사벌국면에 있어요. 국립낙동강생물자원관은 동문동, 곶감 마을 가까이의 절 남장사는 남원동이에요. 견훤산성은 화북면, 성주봉자연휴양림은 은척면, 상주역은 동성동에서 찾아요.',
    ],
    en: [
      'Sangju is made up of one town, seventeen townships and six neighborhoods. The largest area is Hwabuk-myeon, which is both the northernmost and the westernmost. The smallest is Gyerim-dong. The southernmost is Gongseong-myeon, and the easternmost is Jungdong-myeon. Oeseo-myeon touches eight areas around it.',
      'Gyeongcheondae, a rocky cliff by the Nakdonggang River, and Sangju Museum are in Sabeolguk-myeon. The Nakdonggang National Institute of Biological Resources is in Dongmun-dong, and Namjangsa, a temple near a village of dried persimmons, is in Namwon-dong. Gyeonhwonsanseong Fortress is in Hwabuk-myeon, Seongjubong Recreational Forest is in Euncheok-myeon, and Sangju Station is in Dongseong-dong.',
    ],
    facts: ['수 24', '넓은 화북면', '끝 북 화북면', '끝 서 화북면', '좁은 계림동', '끝 남 공성면', '끝 동 중동면', '이웃 외서면 8'],
    marks: [['경천대', '사벌국면'], ['상주박물관', '사벌국면'], ['국립낙동강생물자원관', '동문동'], ['남장사', '남원동'], ['견훤산성', '화북면'], ['성주봉자연휴양림', '은척면'], ['상주역', '동성동']],
  },
  {
    id: 'kr:sgg:47280',   // 문경시
    ko: [
      '문경시는 읍 두 곳과 면 일곱 곳, 동 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 문경읍이고, 가장 작은 곳은 점촌1동이에요. 동로면은 맨 북쪽이면서 맨 동쪽이에요. 맨 남쪽은 농암면, 맨 서쪽은 가은읍이에요. 시내의 다섯 동은 이름이 모두 \'점촌\'으로 시작해요.',
      '옛날에 한양으로 가던 고갯길 문경새재는 문경읍에 있어요. 석탄을 캐던 이야기를 들려주는 문경석탄박물관과 봉암사는 가은읍이에요. 김룡사와 대승사는 산북면, 고모산성은 마성면, 문경시청은 점촌5동, 점촌역은 점촌1동에서 찾아요.',
    ],
    en: [
      'Mungyeong is made up of two towns, seven townships and five neighborhoods. The largest area is Mungyeong-eup, and the smallest is Jeomchon 1-dong. Dongno-myeon is both the northernmost and the easternmost. The southernmost is Nongam-myeon, and the westernmost is Gaeun-eup. The names of the five neighborhoods in the city center all start with Jeomchon.',
      'Mungyeong Saejae, an old mountain pass on the road to Hanyang, is in Mungyeong-eup. The Mungyeong Coal Museum, about the days of coal mining, and Bongamsa Temple are in Gaeun-eup. Gimnyongsa Temple and Daeseungsa Temple are in Sanbuk-myeon, Gomosanseong Fortress is in Maseong-myeon, Mungyeong City Hall is in Jeomchon 5-dong, and Jeomchon Station is in Jeomchon 1-dong.',
    ],
    facts: ['수 14', '넓은 문경읍', '좁은 점촌1동', '끝 북 동로면', '끝 동 동로면', '끝 남 농암면', '끝 서 가은읍'],
    marks: [['문경새재', '문경읍'], ['문경석탄박물관', '가은읍'], ['봉암사', '가은읍'], ['김룡사', '산북면'], ['대승사', '산북면'], ['고모산성', '마성면'], ['문경시청', '점촌5동'], ['점촌역', '점촌1동']],
    zooms: [{ ko: '점촌의 동 다섯 곳', en: 'the five neighborhoods of Jeomchon', of: ['점촌1동', '점촌2동', '점촌3동', '점촌4동', '점촌5동'] }],
  },
  {
    id: 'kr:sgg:47290',   // 경산시
    ko: [
      '경산시는 읍 세 곳과 면 다섯 곳, 동 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 동쪽의 용성면이고, 가장 작은 곳은 중앙동이에요. 맨 북쪽은 와촌면이고, 남천면은 맨 남쪽이면서 맨 서쪽이에요. 압량읍은 둘레의 읍·면·동 여섯 곳과 맞닿아 있어요.',
      '경산에는 대학교가 많아요. 영남대학교는 북부동과 동부동에 걸쳐 있고, 대구가톨릭대학교와 하양역은 하양읍에 있어요. 삼성현역사문화관과 버드나무가 비치는 연못 반곡지는 남산면, 불굴사는 와촌면이에요. 경산역은 서부1동에서 찾아요.',
    ],
    en: [
      'Gyeongsan is made up of three towns, five townships and seven neighborhoods. The largest area is Yongseong-myeon at the eastern end, and the smallest is Jungang-dong. The northernmost is Wachon-myeon, and Namcheon-myeon is both the southernmost and the westernmost. Amnyang-eup touches six areas around it.',
      'Gyeongsan has many universities. Yeungnam University lies across Bukbu-dong and Dongbu-dong, and Daegu Catholic University and Hayang Station are in Hayang-eup. The Samseonghyeon History and Culture Museum and Bangokji, a pond that mirrors its willow trees, are in Namsan-myeon, and Bulgulsa Temple is in Wachon-myeon. Gyeongsan Station is in Seobu 1-dong.',
    ],
    facts: ['수 15', '넓은 용성면', '끝 동 용성면', '좁은 중앙동', '끝 북 와촌면', '끝 남 남천면', '끝 서 남천면', '이웃 압량읍 6'],
    marks: [['영남대학교', '북부동,동부동'], ['대구가톨릭대학교', '하양읍'], ['하양역', '하양읍'], ['삼성현역사문화관', '남산면'], ['반곡지', '남산면'], ['불굴사', '와촌면'], ['경산역', '서부1동']],
    zooms: [{ ko: '작은 동 다섯 곳', en: 'the five smaller neighborhoods', of: ['중앙동', '중방동', '남부동', '서부1동', '서부2동'] }],
  },
  {
    id: 'kr:sgg:47730',   // 의성군
    ko: [
      '의성군은 읍 한 곳과 면 열일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 옥산면이고, 가장 작은 곳은 단북면이에요. 맨 북쪽은 다인면, 맨 남쪽은 가음면, 맨 동쪽은 춘산면, 맨 서쪽은 단밀면이에요. 의성읍은 둘레의 면 여섯 곳과 맞닿아 있어요.',
      '옛 나라 조문국의 무덤에서 나온 물건을 보여 주는 의성조문국박물관은 금성면에 있어요. 고운사와 단촌역은 단촌면이고, 의성군청과 의성역은 의성읍에서 찾아요. 북쪽은 안동시와 예천군, 남쪽은 대구광역시 군위군과 맞닿아 있어요.',
    ],
    en: [
      'Uiseong is made up of one town and seventeen townships. The largest area is Oksan-myeon, and the smallest is Danbuk-myeon. The northernmost is Dain-myeon, the southernmost is Gaeum-myeon, the easternmost is Chunsan-myeon, and the westernmost is Danmil-myeon. Uiseong-eup touches six townships around it.',
      'The Uiseong Jomunguk Museum, which shows things found in the tombs of the old state of Jomunguk, is in Geumseong-myeon. Gounsa Temple and Danchon Station are in Danchon-myeon, and the Uiseong county office and Uiseong Station are in Uiseong-eup. Uiseong touches Andong and Yecheon to the north and Gunwi in Daegu to the south.',
    ],
    facts: ['수 18', '넓은 옥산면', '좁은 단북면', '끝 북 다인면', '끝 남 가음면', '끝 동 춘산면', '끝 서 단밀면', '이웃 의성읍 6', '이웃구 안동시,예천군,군위군'],
    marks: [['의성조문국박물관', '금성면'], ['고운사', '단촌면'], ['단촌역', '단촌면'], ['의성군청', '의성읍'], ['의성역', '의성읍']],
  },
  {
    id: 'kr:sgg:47750',   // 청송군
    ko: [
      '청송군은 읍 한 곳과 면 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 동쪽의 주왕산면이고, 가장 작은 곳은 현동면이에요. 맨 북쪽은 진보면이고, 현서면은 맨 남쪽이면서 맨 서쪽이에요. 파천면은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '바위산으로 이름난 주왕산의 대전사와 용연폭포, 물속에 나무가 자라는 주산지는 모두 주왕산면에 있어요. 큰 기와집 송소고택은 파천면, 군립청송야송미술관은 진보면, 청송자연휴양림은 부남면이에요. 청송군청과 소헌공원은 청송읍에서 찾아요.',
    ],
    en: [
      'Cheongsong is made up of one town and seven townships. The largest area is Juwangsan-myeon at the eastern end, and the smallest is Hyeondong-myeon. The northernmost is Jinbo-myeon, and Hyeonseo-myeon is both the southernmost and the westernmost. Pacheon-myeon touches five areas around it.',
      'Daejeonsa Temple and Yongyeon Falls on Juwangsan, a mountain known for its rocks, and Jusanji, a pond with trees growing in the water, are all in Juwangsan-myeon. Songso Gotaek, a large tile-roofed house, is in Pacheon-myeon, Cheongsong Yasong Art Museum is in Jinbo-myeon, and Cheongsong Recreational Forest is in Bunam-myeon. The Cheongsong county office and Soheon Park are in Cheongsong-eup.',
    ],
    facts: ['수 8', '넓은 주왕산면', '끝 동 주왕산면', '좁은 현동면', '끝 북 진보면', '끝 남 현서면', '끝 서 현서면', '이웃 파천면 5'],
    marks: [['대전사', '주왕산면'], ['용연폭포', '주왕산면'], ['주산지', '주왕산면'], ['송소고택', '파천면'], ['군립청송야송미술관', '진보면'], ['청송자연휴양림', '부남면'], ['청송군청', '청송읍'], ['소헌공원', '청송읍']],
  },
  {
    id: 'kr:sgg:47760',   // 영양군
    ko: [
      '영양군은 읍 한 곳과 면 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 수비면이고, 수비면은 맨 북쪽이면서 맨 동쪽이에요. 가장 작은 곳은 입암면이에요. 맨 남쪽은 석보면, 맨 서쪽은 청기면이에요. 영양읍은 가운데에서 다섯 면과 모두 맞닿아 있어요.',
      '시인 조지훈을 기리는 지훈문학관은 일월면에 있어요. 연못이 아름다운 정원 서석지와 영양산촌생활박물관은 입암면이에요. 밤하늘이 맑은 수비면에는 영양반딧불이천문대와 검마산자연휴양림이 있어요. 영양군청은 영양읍에서 찾아요.',
    ],
    en: [
      'Yeongyang is made up of one town and five townships. The largest area is Subi-myeon, which is both the northernmost and the easternmost. The smallest is Ibam-myeon. The southernmost is Seokbo-myeon, and the westernmost is Cheonggi-myeon. Yeongyang-eup in the middle touches all five townships.',
      'The Jihun Literary Museum, which honors the poet Cho Jihun, is in Irwol-myeon. Seoseokji, a garden with a beautiful pond, and the Yeongyang Mountain Village Life Museum are in Ibam-myeon. Subi-myeon, where the night sky is clear, has the Yeongyang Firefly Observatory and Geommasan Recreational Forest. The Yeongyang county office is in Yeongyang-eup.',
    ],
    facts: ['수 6', '넓은 수비면', '끝 북 수비면', '끝 동 수비면', '좁은 입암면', '끝 남 석보면', '끝 서 청기면', '이웃 영양읍 5'],
    marks: [['지훈문학관', '일월면'], ['서석지', '입암면'], ['영양산촌생활박물관', '입암면'], ['영양반딧불이천문대', '수비면'], ['검마산자연휴양림', '수비면'], ['영양군청', '영양읍']],
  },
  {
    id: 'kr:sgg:47770',   // 영덕군
    ko: [
      '영덕군은 읍 한 곳과 면 여덟 곳으로 이루어져 있고, 동쪽이 모두 바다예요. 가장 넓은 곳은 맨 북쪽의 창수면이고, 가장 작은 곳은 강구면이에요. 맨 남쪽은 남정면, 맨 동쪽은 축산면, 맨 서쪽은 지품면이에요. 지품면은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '대게로 이름난 강구면에는 강구역과 삼사해상공원이 있어요. 창포말등대와 영덕역은 영덕읍, 넓은 모래밭인 고래불해수욕장은 병곡면이에요. 의병을 이끈 신돌석장군유적지는 축산면, 영해향교는 영해면, 장사역은 남정면에서 찾아요.',
    ],
    en: [
      'Yeongdeok is made up of one town and eight townships, and its whole eastern side is the sea. The largest area is Changsu-myeon at the northern end, and the smallest is Ganggu-myeon. The southernmost is Namjeong-myeon, the easternmost is Chuksan-myeon, and the westernmost is Jipum-myeon. Jipum-myeon touches five areas around it.',
      'Ganggu-myeon, known for its snow crabs, has Ganggu Station and Samsa Marine Park. Changpomal Lighthouse and Yeongdeok Station are in Yeongdeok-eup, and Goraebul Beach, with its wide sand, is in Byeonggok-myeon. The site that honors Sin Dolseok, who led volunteer soldiers, is in Chuksan-myeon, Yeonghae Hyanggyo, an old Confucian school, is in Yeonghae-myeon, and Jangsa Station is in Namjeong-myeon.',
    ],
    facts: ['수 9', '넓은 창수면', '끝 북 창수면', '좁은 강구면', '끝 남 남정면', '끝 동 축산면', '끝 서 지품면', '이웃 지품면 5'],
    marks: [['강구역', '강구면'], ['삼사해상공원', '강구면'], ['창포말등대', '영덕읍'], ['영덕역', '영덕읍'], ['고래불해수욕장', '병곡면'], ['신돌석장군유적지', '축산면'], ['영해향교', '영해면'], ['장사역', '남정면']],
  },
  {
    id: 'kr:sgg:47820',   // 청도군
    ko: [
      '청도군은 읍 두 곳과 면 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 운문면이고, 운문면은 맨 북쪽이면서 맨 동쪽이에요. 가장 작은 곳은 화양읍이에요. 맨 남쪽은 청도읍, 맨 서쪽은 풍각면이에요. 남쪽은 경상남도 밀양시, 북쪽은 경산시와 맞닿아 있어요.',
      '오래된 절 운문사와 운문댐은 운문면에 있어요. 돌로 쌓은 청도읍성과 청도소싸움경기장, 연꽃이 피는 유등연지는 화양읍이에요. 청도군청도 화양읍이고, 청도역은 청도읍이에요. 큰 기와집 운강고택과 선암서원은 금천면에서 찾아요.',
    ],
    en: [
      'Cheongdo is made up of two towns and seven townships. The largest area is Unmun-myeon, which is both the northernmost and the easternmost. The smallest is Hwayang-eup. The southernmost is Cheongdo-eup, and the westernmost is Punggak-myeon. Cheongdo touches Miryang in Gyeongnam to the south and Gyeongsan to the north.',
      'The old temple Unmunsa and Unmun Dam are in Unmun-myeon. Cheongdoeupseong, an old stone fortress, the Cheongdo Bullfighting Stadium and Yudeung Yeonji, a pond full of lotus flowers, are in Hwayang-eup. The Cheongdo county office is in Hwayang-eup too, but Cheongdo Station is in Cheongdo-eup. Ungang Gotaek, a large tile-roofed house, and Seonam Seowon, an old Confucian academy, are in Geumcheon-myeon.',
    ],
    facts: ['수 9', '넓은 운문면', '끝 북 운문면', '끝 동 운문면', '좁은 화양읍', '끝 남 청도읍', '끝 서 풍각면', '이웃구 밀양시,경산시'],
    marks: [['운문사', '운문면'], ['운문댐', '운문면'], ['청도읍성', '화양읍'], ['청도소싸움경기장', '화양읍'], ['유등연지', '화양읍'], ['청도군청', '화양읍'], ['청도역', '청도읍'], ['운강고택', '금천면'], ['선암서원', '금천면']],
  },
  {
    id: 'kr:sgg:47830',   // 고령군
    ko: [
      '고령군은 읍 한 곳과 면 일곱 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 서쪽의 쌍림면이고, 가장 작은 곳은 덕곡면이에요. 다산면은 맨 북쪽이면서 맨 동쪽이고, 맨 남쪽은 우곡면이에요. 대가야읍은 둘레의 면 여섯 곳과 맞닿아 있어요.',
      '옛 나라 대가야의 이야기를 들려주는 대가야박물관은 대가야읍에 있어요. 세계유산인 지산동고분군도 대가야읍이에요. 고령군청과 고령향교, 대가야수목원도 모두 대가야읍에서 찾아요. 대가야읍은 원래 고령읍이었는데, 옛 나라의 이름을 따서 바꿨어요. 산속의 절 반룡사는 쌍림면에 있어요.',
    ],
    en: [
      'Goryeong is made up of one town and seven townships. The largest area is Ssangnim-myeon at the western end, and the smallest is Deokgok-myeon. Dasan-myeon is both the northernmost and the easternmost, and the southernmost is Ugok-myeon. Daegaya-eup touches six townships around it.',
      'The Daegaya Museum, which tells the story of the old state of Daegaya, is in Daegaya-eup. The Jisan-dong Tombs, a World Heritage Site, are in Daegaya-eup too. So are the Goryeong county office, Goryeong Hyanggyo, an old Confucian school, and Daegaya Arboretum. Daegaya-eup used to be called Goryeong-eup, and it was renamed after the old state. The mountain temple Bannyongsa is in Ssangnim-myeon.',
    ],
    facts: ['수 8', '넓은 쌍림면', '끝 서 쌍림면', '좁은 덕곡면', '끝 북 다산면', '끝 동 다산면', '끝 남 우곡면', '이웃 대가야읍 6'],
    marks: [['대가야박물관', '대가야읍'], ['지산동 고분군', '대가야읍'], ['고령군청', '대가야읍'], ['고령향교', '대가야읍'], ['대가야수목원', '대가야읍'], ['반룡사', '쌍림면']],
  },
  {
    id: 'kr:sgg:47840',   // 성주군
    ko: [
      '성주군은 읍 한 곳과 면 아홉 곳으로 이루어져 있어요. 가장 넓은 곳은 맨 남쪽의 수륜면이고, 가장 작은 곳은 대가면이에요. 맨 북쪽은 초전면, 맨 동쪽은 선남면, 맨 서쪽은 금수강산면이에요. 성주읍은 둘레의 면 여섯 곳과 맞닿아 있어요.',
      '왕버들이 늘어선 숲 성밖숲과 성주역사테마공원, 성주군청은 성주읍에 있어요. 가야산야생화식물원은 수륜면, 선석사는 월항면이에요. 넓은 호수 성주호와 독용산성자연휴양림은 금수강산면에서 찾아요.',
    ],
    en: [
      'Seongju is made up of one town and nine townships. The largest area is Suryun-myeon at the southern end, and the smallest is Daega-myeon. The northernmost is Chojeon-myeon, the easternmost is Seonnam-myeon, and the westernmost is Geumsugangsan-myeon. Seongju-eup touches six townships around it.',
      'Seongbaksup, a grove of old willow trees, Seongju History Theme Park and the Seongju county office are in Seongju-eup. Gayasan Wildflower Garden is in Suryun-myeon, and Seonseoksa Temple is in Wolhang-myeon. The large lake Seongjuho and Dogyongsanseong Recreational Forest are in Geumsugangsan-myeon.',
    ],
    facts: ['수 10', '넓은 수륜면', '끝 남 수륜면', '좁은 대가면', '끝 북 초전면', '끝 동 선남면', '끝 서 금수강산면', '이웃 성주읍 6'],
    marks: [['성밖숲', '성주읍'], ['성주역사테마공원', '성주읍'], ['성주군청', '성주읍'], ['가야산야생화식물원', '수륜면'], ['선석사', '월항면'], ['성주호', '금수강산면'], ['독용산성자연휴양림', '금수강산면']],
  },
  {
    id: 'kr:sgg:47850',   // 칠곡군
    ko: [
      '칠곡군은 읍 세 곳과 면 다섯 곳으로 이루어져 있어요. 가장 넓은 곳은 지천면이고, 가장 작은 곳은 약목면이에요. 맨 북쪽은 가산면, 맨 남쪽은 왜관읍, 맨 동쪽은 동명면, 맨 서쪽은 북삼읍이에요. 석적읍은 둘레의 읍·면 다섯 곳과 맞닿아 있어요.',
      '6·25 전쟁의 큰 싸움터에 세운 다부동전적기념관은 가산면에 있어요. 왜관역과 구상문학관, 칠곡군청은 왜관읍이에요. 오래된 절 송림사는 동명면, 낙동강의 칠곡보는 석적읍, 약목역은 약목면, 신동역은 지천면에서 찾아요.',
    ],
    en: [
      'Chilgok is made up of three towns and five townships. The largest area is Jicheon-myeon, and the smallest is Yangmok-myeon. The northernmost is Gasan-myeon, the southernmost is Waegwan-eup, the easternmost is Dongmyeong-myeon, and the westernmost is Buksam-eup. Seokjeok-eup touches five areas around it.',
      'The Dabudong War Memorial, on a great battlefield of the Korean War, is in Gasan-myeon. Waegwan Station, the Ku Sang Literary Museum and the Chilgok county office are in Waegwan-eup. The old temple Songnimsa is in Dongmyeong-myeon, Chilgokbo, a weir on the Nakdonggang River, is in Seokjeok-eup, Yangmok Station is in Yangmok-myeon, and Sindong Station is in Jicheon-myeon.',
    ],
    facts: ['수 8', '넓은 지천면', '좁은 약목면', '끝 북 가산면', '끝 남 왜관읍', '끝 동 동명면', '끝 서 북삼읍', '이웃 석적읍 5'],
    marks: [['다부동전적기념관', '가산면'], ['왜관역', '왜관읍'], ['구상문학관', '왜관읍'], ['칠곡군청', '왜관읍'], ['송림사', '동명면'], ['칠곡보', '석적읍'], ['약목역', '약목면'], ['신동역', '지천면']],
  },
  {
    id: 'kr:sgg:47900',   // 예천군
    ko: [
      '예천군은 읍 두 곳과 면 열 곳으로 이루어져 있어요. 가장 넓은 곳은 지보면이고, 가장 작은 곳은 용궁면이에요. 맨 북쪽은 효자면, 맨 동쪽은 보문면이고, 풍양면은 맨 남쪽이면서 맨 서쪽이에요. 예천읍은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '오래된 절 용문사와 냇가의 정자 초간정은 용문면에 있어요. 활쏘기 선수들이 연습하는 예천진호국제양궁장과 예천역은 예천읍이에요. 새 도시가 들어선 호명읍에는 경북도서관이 있고, 예천박물관과 한천사는 감천면에서 찾아요.',
    ],
    en: [
      'Yecheon is made up of two towns and ten townships. The largest area is Jibo-myeon, and the smallest is Yonggung-myeon. The northernmost is Hyoja-myeon, the easternmost is Bomun-myeon, and Pungyang-myeon is both the southernmost and the westernmost. Yecheon-eup touches six areas around it.',
      'The old temple Yongmunsa and Choganjeong, a pavilion by a stream, are in Yongmun-myeon. The Yecheon Jinho International Archery Field, where archers train, and Yecheon Station are in Yecheon-eup. Homyeong-eup, where a new city has been built, has Gyeongbuk Library, and Yecheon Museum and Hancheonsa Temple are in Gamcheon-myeon.',
    ],
    facts: ['수 12', '넓은 지보면', '좁은 용궁면', '끝 북 효자면', '끝 동 보문면', '끝 남 풍양면', '끝 서 풍양면', '이웃 예천읍 6'],
    marks: [['용문사', '용문면'], ['초간정', '용문면'], ['예천진호국제양궁장', '예천읍'], ['예천역', '예천읍'], ['경북도서관', '호명읍'], ['예천박물관', '감천면'], ['한천사', '감천면']],
  },
  {
    id: 'kr:sgg:47920',   // 봉화군
    ko: [
      '봉화군은 읍 한 곳과 면 아홉 곳으로 이루어져 있어요. 가장 넓은 곳은 소천면이고, 가장 작은 곳은 상운면이에요. 석포면은 맨 북쪽이면서 맨 동쪽이에요. 맨 남쪽은 재산면, 맨 서쪽은 봉화읍이에요. 봉성면은 둘레의 읍·면 여섯 곳과 맞닿아 있어요.',
      '호랑이가 사는 숲이 있는 국립백두대간수목원과 춘양역은 춘양면에 있어요. 산타 마을로 이름난 분천역은 소천면, 청량산의 절 청량사는 명호면이에요. 옛집이 모인 닭실마을과 바위 위의 정자 청암정은 봉화읍, 축서사는 물야면에서 찾아요.',
    ],
    en: [
      'Bonghwa is made up of one town and nine townships. The largest area is Socheon-myeon, and the smallest is Sangun-myeon. Seokpo-myeon is both the northernmost and the easternmost. The southernmost is Jaesan-myeon, and the westernmost is Bonghwa-eup. Bongseong-myeon touches six areas around it.',
      'The Baekdudaegan National Arboretum, which has a forest where tigers live, and Chunyang Station are in Chunyang-myeon. Buncheon Station, known for its Santa village, is in Socheon-myeon, and Cheongnyangsa, a temple on Cheongnyangsan Mountain, is in Myeongho-myeon. Dalksil Village, with its old houses, and Cheongamjeong, a pavilion on a rock, are in Bonghwa-eup, and Chukseosa Temple is in Murya-myeon.',
    ],
    facts: ['수 10', '넓은 소천면', '좁은 상운면', '끝 북 석포면', '끝 동 석포면', '끝 남 재산면', '끝 서 봉화읍', '이웃 봉성면 6'],
    marks: [['국립백두대간수목원', '춘양면'], ['춘양역', '춘양면'], ['분천역', '소천면'], ['청량사', '명호면'], ['닭실마을', '봉화읍'], ['청암정', '봉화읍'], ['축서사', '물야면']],
  },
  {
    id: 'kr:sgg:47930',   // 울진군
    ko: [
      '울진군은 읍 두 곳과 면 여덟 곳으로 이루어져 있고, 동쪽이 모두 바다예요. 가장 넓은 곳은 맨 서쪽의 금강송면이고, 가장 작은 곳은 죽변면이에요. 맨 북쪽은 북면, 맨 남쪽은 후포면, 맨 동쪽은 기성면이에요. 울진읍은 둘레의 면 네 곳과 맞닿아 있어요.',
      '오래된 석회 동굴 성류굴과 바닷가 정자 망양정은 근남면에 있어요. 불영사는 금강송면, 덕구온천은 북면, 월송정은 평해읍이에요. 바다를 공부하는 국립해양과학관과 죽변등대는 죽변면, 울진공항은 기성면에서 찾아요.',
    ],
    en: [
      'Uljin is made up of two towns and eight townships, and its whole eastern side is the sea. The largest area is Geumgangsong-myeon at the western end, and the smallest is Jukbyeon-myeon. The northernmost is Buk-myeon, the southernmost is Hupo-myeon, and the easternmost is Giseong-myeon. Uljin-eup touches four townships around it.',
      'Seongnyugul, an old limestone cave, and Mangyangjeong, a pavilion by the sea, are in Geunnam-myeon. Buryeongsa Temple is in Geumgangsong-myeon, Deokgu Hot Spring is in Buk-myeon, and Wolsongjeong Pavilion is in Pyeonghae-eup. The National Ocean Science Museum, a place to learn about the sea, and Jukbyeon Lighthouse are in Jukbyeon-myeon, and Uljin Airport is in Giseong-myeon.',
    ],
    facts: ['수 10', '넓은 금강송면', '끝 서 금강송면', '좁은 죽변면', '끝 북 북면', '끝 남 후포면', '끝 동 기성면', '이웃 울진읍 4'],
    marks: [['성류굴', '근남면'], ['망양정', '근남면'], ['불영사', '금강송면'], ['덕구온천', '북면'], ['월송정', '평해읍'], ['국립해양과학관', '죽변면'], ['죽변등대', '죽변면'], ['울진공항', '기성면']],
  },
  {
    id: 'kr:sgg:47940',   // 울릉군
    ko: [
      '울릉군은 동해에 있는 섬으로만 이루어져 있어서, 땅으로 이어진 이웃이 없어요. 읍 한 곳과 면 두 곳이 울릉도를 셋으로 나누고 있어요. 가장 넓은 곳은 맨 서쪽의 서면이고, 가장 작은 곳은 울릉읍이에요. 맨 북쪽은 북면이에요. 울릉읍은 맨 남쪽이면서 맨 동쪽이에요.',
      '우리나라에서 가장 동쪽에 있는 섬 독도는 울릉읍에 딸려 있어요. 울릉군청과 저동항, 봉래폭포, 독도박물관도 울릉읍이에요. 울릉도에서 드물게 넓고 평평한 나리분지와 안용복기념관은 북면이고, 바닷가 언덕의 태하등대는 서면에서 찾아요.',
    ],
    en: [
      'Ulleung is made up only of islands in the East Sea, so it has no neighbors by land. One town and two townships divide the island of Ulleungdo into three. The largest area is Seo-myeon at the western end, and the smallest is Ulleung-eup. The northernmost is Buk-myeon. Ulleung-eup is both the southernmost and the easternmost.',
      'Dokdo, the easternmost island of Korea, belongs to Ulleung-eup. The Ulleung county office, Jeodong Port, Bongnae Falls and the Dokdo Museum are in Ulleung-eup too. The Nari Basin, a rare wide and flat place on Ulleungdo, and the An Yongbok Memorial Hall are in Buk-myeon, and Taeha Lighthouse, on a hill by the sea, is in Seo-myeon.',
    ],
    facts: ['수 3', '넓은 서면', '끝 서 서면', '좁은 울릉읍', '끝 북 북면', '끝 남 울릉읍', '끝 동 울릉읍'],
    marks: [['독도', '울릉읍'], ['울릉군청', '울릉읍'], ['저동항', '울릉읍'], ['봉래폭포', '울릉읍'], ['독도박물관', '울릉읍'], ['나리분지', '북면'], ['안용복기념관', '북면'], ['태하등대', '서면']],
    zooms: [{ ko: '울릉도', en: 'Ulleungdo Island', of: ['서면', '북면'] }],
  },
];
