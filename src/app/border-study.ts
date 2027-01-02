// 접경지역 공부하기(#/border/map, 2027-01-02)의 자료: 문제(border.ts)의 17곳. 이름은 지역 표의 이름을 쓰고, 설명은 문제에서 찾은 뒤 나오는 글과 같다
import { BORDER } from './border.ts';
import type { StudyData, WhyStep } from './study-data.ts';
import { UI_EN, UI_KO } from './text/ui.ts';

const story = (t: typeof UI_KO.border, touch: boolean, since?: [number, number]) => [touch ? t.whyTouch : t.whyNear, since ? t.since(...since) : ''].filter(Boolean).join(' ');

// 접경지역이 생긴 까닭(2027-01-02 사용자 승인 시안 docs/border-why/). 근거:
// - 1945 · 1950 한국민족문화대백과 '한국전쟁'(E0042143): 38선을 경계로 미·소 양군이 나누어 점령, 1948년 남북에 따로 정부, 1950-06-25 새벽 북한군 남침, 낙동강 방어선, 09-15 인천상륙작전과 서울 수복, 10월 중국군 참전
// - 1951 같은 책 '휴전회담'(E0065859): 1951-07-10 ~ 1953-07-27, 조인 때까지 전투 계속 · 국가기록원 '6.25전쟁': 휴전회담이 시작된 뒤 백마고지 등에서 서로 밀고 당기기를 반복
// - 1953 정전협정(1953-07-27) 제1조: 군사분계선을 긋고 양쪽이 2km 씩 물러나 비무장지대를 둔다
// - 1954 한국민족문화대백과 '민간인통제선': 1954년 2월 미군이 귀농선을 긋고, 1958년 6월 민간인통제선으로 이름이 바뀜
// - 2000 접경지역지원법(법률 제6185호, 2000-01-21) 제정이유 · 2011 접경지역 지원 특별법(법률 제10653호) 개정이유 '읍·면·동 단위 → 시·군 단위', 시행령 2011-07-22 15곳
// - 2025 시행령(대통령령 제35372호, 2025-03-11) 가평군·속초시
const WHY: readonly WhyStep[] = [
  { year: 1945, ko: '광복 뒤 38도선을 경계로 남쪽에는 미군이, 북쪽에는 소련군이 들어왔어요. 1948년에는 남과 북에 정부가 따로 생겼어요.',
    en: 'After Korea was freed from Japanese rule, U.S. troops came into the south and Soviet troops into the north, with the 38th parallel between them. In 1948 the south and the north each set up a government.' },
  { year: 1950, ko: '6월 25일 새벽에 북한군이 38도선을 넘어 쳐들어와 6·25 전쟁이 일어났어요. 국군과 유엔군은 낙동강까지 밀렸다가 인천상륙작전으로 서울을 되찾았어요. 그 뒤 중국군이 북한을 도우러 들어와 전쟁이 길어졌어요.',
    en: 'At dawn on June 25, North Korean troops crossed the 38th parallel and the Korean War began. South Korean and UN forces were pushed back to the Nakdonggang River, then landed at Incheon and took back Seoul. Chinese troops then came to help the North, and the war dragged on.' },
  { year: 1951, ko: '7월에 휴전회담을 시작했지만, 철원의 백마고지 같은 곳에서 밀고 밀리는 싸움이 2년 더 이어졌어요.',
    en: 'Truce talks began in July, but the two sides fought back and forth for two more years in places like White Horse Hill in Cheorwon.' },
  { year: 1953, photo: 0, ko: '7월 27일에 정전협정을 맺어 6·25 전쟁이 멈췄어요. 이때 군사분계선을 긋고, 양쪽이 2km씩 물러나 비무장지대를 만들었어요.',
    en: 'The armistice signed on July 27 stopped the Korean War. A Military Demarcation Line was drawn, and each side pulled back 2 km from it. The land in between became the Demilitarized Zone (DMZ).' },
  { year: 1954, photo: 1, ko: '비무장지대 남쪽에 민간인통제선의 시작이 된 선을 그어, 일반 사람이 드나드는 것을 막았어요.',
    en: 'A line was drawn south of the DMZ to keep ordinary people out. It later became the Civilian Control Line.' },
  { year: 2000, ko: '분단 때문에 발전이 늦어진 이 지역을 돕고 자연을 지키려고 접경지역을 지원하는 법을 만들었어요.',
    en: 'Development was slow here because Korea was divided. A law was made to support the border areas and protect their nature.' },
  { year: 2011, ko: '읍·면·동으로 정하던 것을 시·군으로 넓혔고, 15곳이 됐어요.', en: 'Border areas used to be named by town or neighborhood. They were widened to whole cities and counties, 15 in all.' },
  { year: 2025, ko: '가평군과 속초시가 들어가 17곳이 됐어요.', en: 'Gapyeong-gun and Sokcho-si were added, making 17.' },
];

export const DATA: StudyData = {
  kind: 'border', sites: [], why: WHY,
  items: BORDER.flatMap((r) => r.places.map(({ id, ko, touch, since }) => ({ site: 0, ids: [id], ko, en: '', tone: touch ? 3 as const : 1 as const, storyKo: story(UI_KO.border, touch, since), storyEn: story(UI_EN.border, touch, since) }))),
};
