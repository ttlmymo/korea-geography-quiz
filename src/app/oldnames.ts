// 옛 이름 찾기(2027-01-01 사용자 승인, 학습 계획 R6)의 자료: 곳마다 옛 이름(또는 옛 나라 이름) 하나와 설명 문장.
// 설명은 새로 쓰지 않는다 — 원문 확인을 마친 소개 글(한 seoul-intro·intro-kr, 영 intro-en)의 문장을 그대로 옮긴 것(tests/unit/oldnames.test.ts 가 대조한다).
// 소개 글을 고치면 여기도 함께 고친다. 판을 열 때만 받는다(main.ts 의 동적 import — 부팅 묶음에 넣지 않는다)
export interface OldName { id: string; ko: string; en: string; storyKo: string; storyEn: string }

export const OLD_NAMES: readonly OldName[] = [
  { id: 'kr:sgg:12150', ko: "승평", en: "Seungpyeong", // 순천시
    storyKo: "순천은 통일신라 경덕왕 16년(757)에 승평군이라 불렸어요.",
    storyEn: "In the 16th year of King Gyeongdeok of Silla (757), Suncheon was called Seungpyeong-gun." },
  { id: 'kr:sgg:12190', ko: "희양", en: "Huiyang", // 광양시
    storyKo: "광양은 백제 때는 마로, 통일신라 때는 희양, 고려 때부터는 광양이라고 불렸어요.",
    storyEn: "Gwangyang was called Maro in the Baekje period and Huiyang in the Unified Silla period." },
  { id: 'kr:sgg:12730', ko: "구차례", en: "Guchare", // 구례군
    storyKo: "구례는 백제 때 '구차례'라고 부르던 곳이고, 조선 때인 1413년에 구례현이 됐어요.",
    storyEn: "In the Baekje period Gurye was called Guchare, and it became Gurye-hyeon in 1413, in the Joseon period." },
  { id: 'kr:sgg:12740', ko: "흥양", en: "Heungyang", // 고흥군
    storyKo: "조선 때는 흥양이라고 불렀고, 1914년에 고흥이라는 이름을 되찾았어요.",
    storyEn: "In the Joseon period it was Heungyang, and it got the name Goheung back in 1914." },
  { id: 'kr:sgg:12790', ko: "침명", en: "Chimmyeong", // 해남군
    storyKo: "통일신라 때 새금현이 침명현으로 바뀌었다가, 고려 때인 940년에 침명현이 해남현이 됐어요.",
    storyEn: "In the Unified Silla period, Saegeum-hyeon was renamed Chimmyeong-hyeon. In 940, in the Goryeo period, Chimmyeong-hyeon became Haenam-hyeon." },
  { id: 'kr:sgg:12840', ko: "갑성", en: "Gapseong", // 장성군
    storyKo: "장성군은 통일신라 때 갑성군이었는데, 고려 초인 940년에 장성군으로 이름이 바뀌었어요.",
    storyEn: "In the Unified Silla period, Jangseong was called Gapseong-gun." },
  { id: 'kr:sgg:26200', ko: "절영도", en: "Jeoryeongdo", // 영도구
    storyKo: "영도의 옛 이름은 절영도예요.",
    storyEn: "Yeongdo used to be called Jeoryeongdo." },
  { id: 'kr:sgg:26710', ko: "갑화양곡", en: "Gaphwayanggok", // 기장군
    storyKo: "기장이라는 이름은 신라 경덕왕 때인 757년에 붙었어요. 그전에는 갑화양곡이라고 불렀어요.",
    storyEn: "The name Gijang was given in 757, under King Gyeongdeok of Silla. Before that the place was called Gaphwayanggok." },
  { id: 'kr:sgg:28155', ko: "자연도", en: "Jayeondo", // 영종구
    storyKo: "영종도는 조선 중기까지 '자연도'라고 불렸고, 그 뒤에 영종도라는 이름이 붙었어요.",
    storyEn: "Yeongjongdo was called Jayeondo until the middle of the Joseon period, and it was given the name Yeongjongdo after that." },
  { id: 'kr:sgg:28275', ko: "서곶", en: "Seogot", // 서해구
    storyKo: "이곳은 옛날에 '서곶'이라고 불렸는데, 서쪽으로 길게 뻗은 해안이라는 뜻이라고 구청 누리집이 소개해요.",
    storyEn: "In the past, this area was called Seogot, and the district office website says the name means a coast that stretches long to the west." },
  { id: 'kr:sgg:41110', ko: "매홀", en: "Maehol", // 수원시
    storyKo: "수원시청은 옛 이름 '매홀'의 '매'는 '물', '홀'은 '고을'을 뜻하는 말로 짐작된다고 설명해요.",
    storyEn: "The Suwon City Hall explains that in the old name Maehol, \"mae\" probably meant water and \"hol\" meant a town." },
  { id: 'kr:sgg:41250', ko: "내을매", en: "Naeulmae", // 동두천시
    storyKo: "옛날에 고구려 때는 내을매라고 불렀고, 신라 경덕왕 때인 757년에는 사천으로 이름이 바뀌었다고 해요.",
    storyEn: "In ancient times, during Goguryeo, it was called Naeulmae." },
  { id: 'kr:sgg:41550', ko: "내혜홀", en: "Naehyehol", // 안성시
    storyKo: "5세기에 고구려 땅이 되었을 때 안성은 내혜홀이라고 불렸고, 조선 때인 1413년에 충청도에서 경기도로 들어왔어요.",
    storyEn: "When it became Goguryeo land in the 5th century, Anseong was called Naehyehol." },
  { id: 'kr:sgg:41670', ko: "여흥", en: "Yeoheung", // 여주시
    storyKo: "여주는 고려 때인 1305년에 여흥이라는 이름으로 불렸어요.",
    storyEn: "Yeoju was given the name Yeoheung in 1305, in the Goryeo period." },
  { id: 'kr:sgg:41800', ko: "장주", en: "Jangju", // 연천군
    storyKo: "고려 때인 1309년에 군 이름이 장주에서 연천으로 바뀌었어요.",
    storyEn: "In 1309, in the Goryeo period, the county's name was changed from Jangju to Yeoncheon." },
  { id: 'kr:sgg:43730', ko: "고시산", en: "Gosisan", // 옥천군
    storyKo: "옥천은 삼국 시대에 고시산군이라고 불렸어요.",
    storyEn: "In the Three Kingdoms period, Okcheon was called Gosisan-gun." },
  { id: 'kr:sgg:43750', ko: "금물노", en: "Geummuno", // 진천군
    storyKo: "진천은 고구려 때 금물노군(만노군이라고도 해요)이라 불렸고, 신라 때는 흑양군으로 고쳤어요.",
    storyEn: "In the Goguryeo period, Jincheon was called Geummuno-gun (also said to be Manno-gun), and in the Silla period it was changed to Heugyang-gun." },
  { id: 'kr:sgg:43770', ko: "잉홀", en: "Inghol", // 음성군
    storyKo: "고구려 때 이름인 잉홀은 '넓은 성'이라는 뜻이었다고 보기도 해요.",
    storyEn: "Some think that Inghol, the name in the Goguryeo period, meant \"wide fortress.\"" },
  { id: 'kr:sgg:44825', ko: "소태", en: "Sotae", // 태안군
    storyKo: "태안이라는 이름은 고려 충렬왕 24년(1298년)에 소태현이 태안으로 이름을 바꾸고 군으로 올라서 생겼어요.",
    storyEn: "The name Taean came about in 1298, the 24th year of King Chungnyeol of Goryeo, when Sotae-hyeon was renamed Taean and raised to a gun (county)." },
  { id: 'kr:sgg:47250', ko: "사벌주", en: "Sabeolju", // 상주시
    storyKo: "상주라는 이름은 신라 때인 757년에 사벌주를 고치면서 생겼어요.",
    storyEn: "The name Sangju was given in 757, in the Silla period, to replace Sabeolju." },
  { id: 'kr:sgg:47280', ko: "문희", en: "Munhui", // 문경시
    storyKo: "문경은 고려 때의 이름인 '문희'를 고친 이름이에요.",
    storyEn: "Mungyeong is a name that replaced Munhui, the one used in the Goryeo period." },
  { id: 'kr:sgg:47290', ko: "압독국", en: "Apdokguk", // 경산시
    storyKo: "신라 초에는 이곳에 압독국이라는 작은 나라가 있었고, 그 무덤이 시내 옆에 남아 있어요.",
    storyEn: "In early Silla times there was a small state here known as Apdokguk, and its tombs are still next to downtown." },
  { id: 'kr:sgg:47730', ko: "조문국", en: "Jomunguk", // 의성군
    storyKo: "그보다 훨씬 전에는 '조문국'이라는 작은 나라가 있었는데 185년에 신라가 쳤다고 『삼국사기』에 적혀 있어요.",
    storyEn: "Long before that there was a small state known as Jomunguk, and the history book Samguksagi says that Silla attacked it in 185." },
  { id: 'kr:sgg:47760', ko: "고은", en: "Goeun", // 영양군
    storyKo: "영양은 신라 초에는 고은이라 불렀고, 끝 무렵에 영양이라는 이름이 붙었어요.",
    storyEn: "Yeongyang was called Goeun in early Silla, and the name Yeongyang was added toward the end of that period." },
  { id: 'kr:sgg:47820', ko: "이서국", en: "Iseo-guk", // 청도군
    storyKo: "옛날 청도 땅에는 이서국이라는 작은 나라가 있었어요.",
    storyEn: "Long ago, there was a small state called Iseo-guk in the Cheongdo area." },
  { id: 'kr:sgg:47830', ko: "대가야", en: "Daegaya", // 고령군
    storyKo: "고령이라는 이름은 신라 때인 757년에 붙었어요. 그전에는 '대가야'라는 나라의 도읍이었어요.",
    storyEn: "The name Goryeong was given in 757, in the Silla period. Before that it was the capital of a state, Daegaya." },
  { id: 'kr:sgg:47840', ko: "성산가야", en: "Seongsan Gaya", // 성주군
    storyKo: "성주는 서기 4세기 무렵 성산가야로 발전했다고 군청 누리집이 소개해요.",
    storyEn: "The county office website says that Seongju grew into Seongsan Gaya around the 4th century." },
  { id: 'kr:sgg:47940', ko: "우산국", en: "Usanguk", // 울릉군
    storyKo: "512년에 신라의 이사부가 이곳에 있던 '우산국'을 신라 땅으로 만들었어요.",
    storyEn: "In 512 Isabu of Silla made Usanguk, a state on this island, part of Silla." },
  { id: 'kr:sgg:48220', ko: "충무", en: "Chungmu", // 통영시
    storyKo: "1955년부터는 시내를 '충무시'라고 부르다가, 1995년 1월 1일에 통영군과 합치면서 통영시가 됐어요.",
    storyEn: "From 1955 the city was Chungmu-si, and it became Tongyeong-si on January 1, 1995, when it was joined with Tongyeong-gun." },
  { id: 'kr:sgg:48250', ko: "금관가야", en: "Geumgwan Gaya", // 김해시
    storyKo: "김해라는 이름은 신라 때인 757년에 '김해소경'에서 처음 쓰였어요. 그보다 앞서 42년에 김수로왕이 세웠다는 가야의 나라, 금관가야가 이곳에 있었어요.",
    storyEn: "The name Gimhae was first used in 757, in the Silla period, as Gimhae Sogyeong. Before that, Geumgwan Gaya, a Gaya state said to have been founded by King Suro in 42, was here." },
  { id: 'kr:sgg:48730', ko: "아라가야", en: "Aragaya", // 함안군
    storyKo: "함안이라는 이름은 신라 때인 757년에 붙었어요. 그전에는 '아라가야'라는 가야의 나라가 있었고, 가야읍의 말이산에 왕들의 큰 무덤이 줄지어 있어요.",
    storyEn: "The name Haman was given in 757, in the Silla period. Before that there was a Gaya state here known as Aragaya, and the great tombs of its kings stand in a row on Marisan in Gaya-eup." },
  { id: 'kr:sgg:48740', ko: "비화가야", en: "Bihwagaya", // 창녕군
    storyKo: "가야 때는 불사국 또는 비화가야라는 나라로 있다가 일찍이 신라에 합쳐졌어요.",
    storyEn: "In the Gaya period it was a state called Bulsaguk or Bihwagaya, and it was joined to Silla early on." },
  { id: 'kr:sgg:48820', ko: "소가야", en: "Sogaya", // 고성군
    storyKo: "고성은 신라 때인 757년에 붙은 이름이에요. 그전에는 '소가야'라는 가야의 나라가 있었고, 읍내에 큰 무덤이 남아 있어요.",
    storyEn: "The name Goseong was given in 757, in the Silla period. Before that there was a Gaya state here known as Sogaya, and its large tombs are still in the town." },
  { id: 'kr:sgg:48850', ko: "한다사", en: "Handasa", // 하동군
    storyKo: "본래 한다사군이라 불렸는데 757년에 하동군으로 바뀌었고, 고려 때는 하동현이라 불리며 진주목에 속했어요.",
    storyEn: "It was originally called Handasa-gun, and in 757 it was renamed Hadong-gun." },
  { id: 'kr:sgg:48860', ko: "산음", en: "Saneum", // 산청군
    storyKo: "산청이라는 이름은 조선 때인 1767년에 산음을 고쳐 부르면서 생겼어요.",
    storyEn: "The name Sancheong was given in 1767, in the Joseon period, to replace Saneum." },
  { id: 'kr:sgg:48880', ko: "거열", en: "Geoyeol", // 거창군
    storyKo: "옛 이름인 거열과 거창 모두 '크고 넓은 들'이라는 뜻으로 풀어요.",
    storyEn: "Both Geochang and the older name Geoyeol are explained as \"a large, wide field.\"" },
  { id: 'kr:sgg:48890', ko: "강양", en: "Gangyang", // 합천군
    storyKo: "통일신라 때인 757년에는 강양군이라 불렸고, 고려 때인 1018년에 합주로 올랐어요.",
    storyEn: "In 757, in Unified Silla, it was called Gangyang-gun, and in 1018, in the Goryeo period, it was raised to Hapju." },
  { id: 'kr:sgg:51110', ko: "춘주", en: "Chunju", // 춘천시
    storyKo: "고려 때는 춘주라고 불렀어요.",
    storyEn: "In the Goryeo period it was Chunju." },
  { id: 'kr:sgg:51150', ko: "하슬라", en: "Haseulla", // 강릉시
    storyKo: "고구려 때는 '하슬라'라고 불렸고, 신라 경덕왕 때인 757년에 '명주'가 됐다가, 고려 때인 1308년에 '강릉부'로 바뀌었어요.",
    storyEn: "In the Goguryeo period it was called Haseulla." },
  { id: 'kr:sgg:51720', ko: "벌력천", en: "Beollyeokcheon", // 홍천군
    storyKo: "홍천은 고구려 때 벌력천현이라 했고, 신라 경덕왕 때 녹효로 고쳤어요.",
    storyEn: "Hongcheon was called Beollyeokcheon-hyeon in the Goguryeo period, and in the time of King Gyeongdeok of Silla it was changed to Nokhyo." },
  { id: 'kr:sgg:51790', ko: "낭천", en: "Nangcheon", // 화천군
    storyKo: "화천이라는 이름은 조선 고종 때 붙었고, 통일신라 때부터 쓰던 이름은 낭천이었어요.",
    storyEn: "The name Hwacheon was given under King Gojong of Joseon, and the older name, used since the Unified Silla period, was Nangcheon." },
  { id: 'kr:sgg:51810', ko: "저족", en: "Jeojok", // 인제군
    storyKo: "인제군청은 이곳이 고구려 때는 저족현이었다가 신라 때 희제현으로 바뀌었다고 소개해요.",
    storyEn: "The Inje County Office says that this area was Jeojok-hyeon in the Goguryeo period and was changed to Huije-hyeon in the Silla period." },
  { id: 'kr:sgg:52140', ko: "이리", en: "Iri", // 익산시
    storyKo: "지금 시내는 철도역이 생기면서 커진 곳으로 '이리'라고 불렸어요.",
    storyEn: "Today's downtown grew up around the railway station and was known as Iri." },
  { id: 'kr:sgg:52210', ko: "벽골", en: "Byeokgol", // 김제시
    storyKo: "백제 비류왕 27년에 벽골군이라는 이름이 붙었고, 통일신라 경덕왕 16년에 김제군으로 이름이 바뀌었어요.",
    storyEn: "In the 27th year of King Biryu of Baekje it was given the name Byeokgol-gun, and in the 16th year of King Gyeongdeok of Silla its name changed to Gimje-gun." },
  { id: 'kr:sgg:52770', ko: "도실", en: "Dosil", // 순창군
    storyKo: "마한 시대에는 오산과 옥천, 백제 때는 도실, 통일신라 때는 순화라고 했어요.",
    storyEn: "In the Mahan period it was called Osan and Okcheon, in the Baekje period Dosil, and in the Unified Silla period Sunhwa." },
  { id: 'kr:sgg:11650', ko: "서리풀", en: "Seoripul", // 서초구
    storyKo: "서초라는 이름은 '서리풀'이라는 옛 이름에서 왔어요.",
    storyEn: "The name Seocho comes from an old name, Seoripul." },
];
