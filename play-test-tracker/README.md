# 테스트 현황판

Google Play Console 에 올린 앱의 테스트 진행 상황을 **나와 초대한 개발자 3명**이 함께 보는 웹앱이에요.
PWA(설치형 웹앱)라서 휴대폰 홈 화면에 바로 추가할 수 있고, 나중에 그대로 안드로이드 앱(TWA)으로 감쌀 수 있어요.

## 무엇을 보여 주나

| 화면 | 내용 | 어디서 오나 |
|---|---|---|
| 요약 | 프로덕션 신청 조건(테스터 12명 · 14일 연속) 진행도, 트랙별 최신 출시, 크래시·ANR, 리뷰 수 | 아래 모두 |
| 트랙 | 내부·비공개·공개 테스트·프로덕션의 출시 이름, 버전 코드, 상태(출시됨·단계적 출시·중지·초안), 출시 노트, 테스터 구글 그룹 | Play Developer API |
| 테스터 | 테스터별 참여 날짜·나간 날짜, 참여 일수, 조건까지 남은 날 | **팀이 직접 기록** |
| 안정성 | 최근 28일 크래시율·ANR율 그래프(나쁜 동작 기준선 포함), 많이 난 문제 | Play Developer Reporting API |
| 리뷰·의견 | Play 리뷰(가져올 때마다 쌓음), 팀이 적는 테스터 의견 메모 | Play Developer API + 직접 기록 |

### API 로 받을 수 없어서 직접 기록하는 것
- **테스터 한 명 한 명의 참여 여부**: API 는 테스터 구글 그룹 이름만 줘요. 그래서 '테스터' 탭에 참여한 날을 적으면, 그걸로 "12명 · 14일" 진행도를 계산해요. 공식 값은 Play Console 대시보드에서 확인해 주세요.
- **비공개 테스트 의견(비공개 피드백)**: API 로 받을 수 없어서 '리뷰·의견' 탭에 메모로 남겨요.
- **심사 상태(검토 중·거부됨)**: API 가 알려 주지 않아요.
- **리뷰**: API 는 최근 일주일 안에 쓰이거나 고쳐진 리뷰만 줘요. 서버가 6시간마다 가져와서 쌓아 둬요.

## 누가 들어올 수 있나 — 초대 코드

1. **주인(나)** 은 `OWNER_EMAIL` 에 적은 구글 계정이에요. 처음부터 들어올 수 있어요.
2. 주인이 **팀** 화면에서 **초대 코드**(예: `MLBD-B5TZ`)를 만들어 개발자에게 전해요.
3. 개발자는 이 앱에 들어와 **구글 계정으로 로그인 → 초대 코드 입력** 하면 팀원이 돼요. 다음부터는 로그인만 하면 돼요.

지켜지는 규칙
- 주인 말고 **3명까지**예요(`MAX_MEMBERS`). 쓰지 않은 코드도 자리를 차지해서, 코드를 4개 만들 수는 없어요.
- 코드는 **한 번만**, **7일 안에만** 쓸 수 있어요.
- 코드를 만들 때 받는 사람 이메일을 넣으면 **그 계정만** 쓸 수 있어요. 코드가 새어도 안전해요(권장).
- 한 계정이 코드를 **한 시간에 10번 틀리면** 한 시간 동안 막혀요.
- 주인이 팀원을 **내보내면 바로 로그아웃**되고, 다시 들어오려면 새 코드가 필요해요.
- 팀원은 앱 정보를 보고 테스터·메모를 기록할 수 있어요. 앱 등록·삭제와 팀 관리는 주인만 해요.
- 검색엔진에 나오지 않게 막아 뒀어요(`noindex`, `robots.txt`).

## 구조

```
play-test-tracker/
├─ src/            서버(Cloudflare Workers)
│  ├─ worker.js    /api 길 찾기, 로그인·초대·팀·앱·테스터·메모
│  ├─ google.js    서비스 계정 토큰, 구글 로그인 정보 확인
│  ├─ play.js      Play Developer API · Reporting API 읽기
│  └─ demo.js      내 컴퓨터 시험용 예시 데이터
├─ public/         화면(PWA): index.html, styles.css, js/, manifest, sw.js, icons/
├─ schema.sql      D1(SQLite) 표
├─ tests/          시험(npm test)
└─ wrangler.toml   Cloudflare 설정
```

- Play Console 데이터는 **서버가 서비스 계정으로** 읽어요. 그래서 팀원에게 Play Console 권한이 없어도 볼 수 있어요.
- 서비스 계정 키는 서버 비밀값에만 있고, 브라우저로는 나가지 않아요.
- 로그인 유지는 HttpOnly 쿠키(30일)를 써요. 서버에는 쿠키 값의 해시만 저장해요.

## 처음 설치하기

필요한 것: Cloudflare 계정(무료), Google Cloud 프로젝트, Play Console 관리자 권한

### 1) 내려받고 Cloudflare 에 로그인
```bash
cd play-test-tracker
npm install
npx wrangler login
```

### 2) 데이터베이스 만들기
```bash
npx wrangler d1 create play-test-tracker
```
나온 `database_id` 를 `wrangler.toml` 의 `database_id` 에 넣고, 표를 만들어요.
```bash
npm run db:init
```

### 3) Google Cloud 에서 API 켜기
[Google Cloud 콘솔](https://console.cloud.google.com/) → 프로젝트 선택(없으면 새로 만들기) → **API 및 서비스 → 라이브러리** 에서 두 개를 **사용 설정** 해요.
- Google Play Android Developer API
- Google Play Developer Reporting API

### 4) 서비스 계정 만들기(서버가 Play 데이터를 읽을 계정)
1. **IAM 및 관리자 → 서비스 계정 → 서비스 계정 만들기** (역할은 주지 않아도 돼요)
2. 만든 계정 → **키 → 키 추가 → JSON** 으로 키 파일을 내려받아요. **이 파일은 절대 저장소에 올리지 마세요.**
3. [Play Console](https://play.google.com/console) → **사용자 및 권한 → 새 사용자 초대** 에 서비스 계정 이메일(`...@...iam.gserviceaccount.com`)을 넣어요.
   - 앱 권한: 볼 앱을 고르고 **앱 정보 보기(읽기 전용)** 를 줘요.
   - 리뷰를 못 가져오면 **리뷰에 답변** 권한도 줘 보세요.
   - 권한이 반영되기까지 몇 시간에서 하루쯤 걸리기도 해요.

### 5) 구글 로그인용 OAuth 클라이언트 ID 만들기(누가 들어왔는지 확인용)
1. **API 및 서비스 → OAuth 동의 화면**: 사용자 유형 '외부', 앱 이름 '테스트 현황판'. 범위는 따로 추가하지 않아도 돼요(이메일만 써요).
2. **사용자 인증 정보 → 사용자 인증 정보 만들기 → OAuth 클라이언트 ID → 웹 애플리케이션**
3. **승인된 자바스크립트 원본** 에 배포 주소를 넣어요. 예: `https://play-test-tracker.<내계정>.workers.dev`
   (내 컴퓨터에서 실제 로그인을 시험하려면 `http://localhost:8787` 도 추가해요)
4. 나온 **클라이언트 ID** 를 적어 둬요.

### 6) 비밀값 넣기(공개 저장소라서 파일에 쓰지 않아요)
```bash
npx wrangler secret put OWNER_EMAIL                  # 내 구글 이메일
npx wrangler secret put GOOGLE_CLIENT_ID             # 5)에서 받은 클라이언트 ID
npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_JSON < 내려받은키.json
```

### 7) 배포
```bash
npm run deploy
```
나온 주소로 들어가 내 구글 계정으로 로그인 → **앱 등록**(Play Console 에서 앱 목록 불러오기) → **팀** 에서 초대 코드를 만들어 개발자에게 전해 주세요.

## 내 컴퓨터에서 예시로 보기
구글 설정 없이 예시 데이터로 모든 화면을 둘러볼 수 있어요.
```bash
npm run dev:demo
```
`http://localhost:8787` 에서 시험용 로그인 칸에 `owner@example.com`(주인)을 넣고 들어가요.
다른 이메일로 들어가면 초대 코드 입력 화면이 나와요. 시험용 로그인은 `localhost` 에서 `DEV_LOGIN=1` 일 때만 켜지고, 배포한 서버에서는 꺼져 있어요.

## 시험
```bash
npm test
```
초대 코드(한 번만·기한·이메일 지정·틀린 횟수 제한), 인원 제한, 주인 권한, 내보낸 팀원 차단, 다른 사이트 요청 차단, 구글 로그인 정보의 서명·대상·만료 확인, 서비스 계정 토큰 서명, 진행도 계산을 확인해요.

## 나중에 안드로이드 앱으로 만들기(TWA)
이 웹앱은 이미 PWA 조건(매니페스트, 아이콘, 서비스 워커, HTTPS)을 갖췄어요. [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap)으로 감싸면 돼요.
```bash
npx @bubblewrap/cli init --manifest https://<배포주소>/manifest.webmanifest
npx @bubblewrap/cli build
```
1. 만들어진 `.aab` 를 Play Console 에 올려요.
2. Play Console → **앱 무결성 → 앱 서명** 의 SHA-256 지문으로 `public/.well-known/assetlinks.json` 을 만들고 다시 배포해요(주소창 없이 앱처럼 보이게 하는 연결 파일).
3. 구글 로그인은 앱 안에서도 크롬으로 열려서 그대로 동작해요.
4. 개인 개발자 계정이면 이 앱도 프로덕션 출시 전에 비공개 테스트(12명 · 14일)를 거쳐야 해요. 이 현황판으로 자기 자신을 추적하면 돼요.

## 문제가 생기면
| 증상 | 확인할 것 |
|---|---|
| "권한이 없어요"(403) | 3)의 API 두 개가 켜져 있는지, 4)-3 에서 서비스 계정에 그 앱 권한을 줬는지. 그래도 안 되면 Play Console **설정 → API 액세스** 에서 Cloud 프로젝트를 연결해 보세요 |
| 크래시·ANR 이 비어 있음 | 사용자가 적으면 Google 이 값을 보여 주지 않아요 |
| 로그인 단추가 안 보임 | 5)-3 의 '승인된 자바스크립트 원본' 이 지금 주소와 똑같은지(https, 끝에 `/` 없이) |
| "서버 설정이 아직 끝나지 않았어요" | 6)의 `OWNER_EMAIL`, `GOOGLE_CLIENT_ID` 를 넣었는지 |
