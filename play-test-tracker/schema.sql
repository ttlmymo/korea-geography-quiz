-- 테스트 현황판 D1(SQLite) 표. 처음 한 번: npx wrangler d1 execute play-test-tracker --remote --file=schema.sql

-- 초대받아 들어온 개발자(주인은 OWNER_EMAIL 비밀값으로 정하고 여기에 넣지 않는다)
CREATE TABLE IF NOT EXISTS members (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  joined_at TEXT NOT NULL,
  invite_code TEXT,
  can_view_revenue INTEGER NOT NULL DEFAULT 0 -- 수입 화면을 볼 수 있나(주인이 켠다)
);

-- 초대 코드: 한 번 쓰면 끝, 기한이 지나면 못 쓴다. for_email 을 정하면 그 계정만 쓸 수 있다.
CREATE TABLE IF NOT EXISTS invites (
  code TEXT PRIMARY KEY,
  note TEXT NOT NULL DEFAULT '',
  for_email TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_by TEXT,
  used_at TEXT,
  app_list TEXT NOT NULL DEFAULT '', -- 들어오면 볼 수 있게 할 앱(패키지 이름, 쉼표로 나눔)
  can_view_revenue INTEGER NOT NULL DEFAULT 0 -- 들어오면 수입 보기를 켜 둘까
);

-- 팀원이 볼 수 있는 앱. 주인은 늘 모든 앱을 보고, 팀원은 여기 있는 앱만 본다(주인이 팀 화면에서 앱마다 켠다).
CREATE TABLE IF NOT EXISTS member_apps (
  email TEXT NOT NULL,
  package_name TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  PRIMARY KEY (email, package_name)
);

-- 팀원이 수입을 볼 수 있는 앱(2026-12-17부터 앱마다 따로). 볼 수 있는 앱(member_apps) 가운데 주인이 수입까지 켠 앱만 여기 있다.
-- members.can_view_revenue 는 예전(앱 구분 없이 켜고 끄던) 값이라 이제 읽지 않고, '수입을 켠 앱이 하나라도 있나'로만 맞춰 적는다.
CREATE TABLE IF NOT EXISTS member_revenue (
  email TEXT NOT NULL,
  package_name TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  PRIMARY KEY (email, package_name)
);

-- 로그인 유지(쿠키 값의 SHA-256 만 저장)
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_email ON sessions(email);

-- 초대 코드 틀린 횟수(무작위 대입 막기)
CREATE TABLE IF NOT EXISTS join_failures (
  email TEXT NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS join_failures_email ON join_failures(email, at);

CREATE TABLE IF NOT EXISTS apps (
  package_name TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  rule_required INTEGER NOT NULL DEFAULT 12,
  rule_days INTEGER NOT NULL DEFAULT 14,
  added_by TEXT NOT NULL,
  added_at TEXT NOT NULL,
  content_rating TEXT NOT NULL DEFAULT '' -- 콘텐츠 등급(예: 15세 이용가). API 로 못 읽어서 주인이 부탁하면 직접 넣는다
);

-- Play Console 에서 가져온 값(kind: tracks / reviews / vitals)
CREATE TABLE IF NOT EXISTS play_cache (
  package_name TEXT NOT NULL,
  kind TEXT NOT NULL,
  data TEXT,
  error TEXT,
  fetched_at TEXT NOT NULL,
  PRIMARY KEY (package_name, kind)
);

-- 직접 기록하는 테스터(API 가 개별 테스터 참여 여부를 주지 않아서)
CREATE TABLE IF NOT EXISTS testers (
  id TEXT PRIMARY KEY,
  package_name TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  opted_in_date TEXT NOT NULL,
  left_date TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS testers_pkg ON testers(package_name);

-- 테스터 의견 메모
CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  package_name TEXT NOT NULL,
  date TEXT NOT NULL,
  text TEXT NOT NULL,
  author TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS notes_pkg ON notes(package_name);

-- 이름-값 저장소(마지막 동기화 시각, 오류 등)
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT
);

-- 처리한 보고서 묶음(예: sales:2026-12)과 그때의 파일 서명. 바뀐 것만 다시 읽는다.
CREATE TABLE IF NOT EXISTS revenue_files (
  group_key TEXT PRIMARY KEY,
  signature TEXT NOT NULL,
  processed_at TEXT NOT NULL
);

-- 판매 보고서 일별 합계(구매자 통화). gross 는 결제 금액(세금 포함), refunded 는 그 가운데 환불된 금액
CREATE TABLE IF NOT EXISTS revenue_daily (
  package_name TEXT NOT NULL,
  date TEXT NOT NULL,
  currency TEXT NOT NULL,
  orders INTEGER NOT NULL DEFAULT 0,
  refunds INTEGER NOT NULL DEFAULT 0,
  gross REAL NOT NULL DEFAULT 0,
  refunded REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (package_name, date, currency)
);

-- 판매 보고서 상품별 월 합계(환불 뺀 금액)
CREATE TABLE IF NOT EXISTS revenue_products (
  package_name TEXT NOT NULL,
  month TEXT NOT NULL,
  sku TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'inapp',
  currency TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  amount REAL NOT NULL DEFAULT 0,
  refunds INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (package_name, month, sku, currency)
);

-- 수익 보고서 월 합계(판매자 통화). net = 실수령(매출 + 수수료 + 세금 + 환불 + 기타, 빼는 값은 음수)
CREATE TABLE IF NOT EXISTS revenue_monthly (
  package_name TEXT NOT NULL,
  month TEXT NOT NULL,
  currency TEXT NOT NULL,
  charges REAL NOT NULL DEFAULT 0,
  fees REAL NOT NULL DEFAULT 0,
  taxes REAL NOT NULL DEFAULT 0,
  refunds REAL NOT NULL DEFAULT 0,
  other REAL NOT NULL DEFAULT 0,
  net REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (package_name, month, currency)
);

-- 애드몹 광고 예상 수입(앱별·일별, 애드몹 계정 통화). 패키지 이름은 애드몹 앱의 스토어 연결로 찾는다
CREATE TABLE IF NOT EXISTS admob_daily (
  package_name TEXT NOT NULL,
  date TEXT NOT NULL,
  currency TEXT NOT NULL,
  earnings REAL NOT NULL DEFAULT 0,
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  requests INTEGER NOT NULL DEFAULT 0,
  matched INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (package_name, date)
);

-- 애드몹 앱 ↔ 현황판 앱 짝(정기 작업마다 새로 만든다). how: store = 애드몹의 스토어 연결, name = 스토어 연결이 없어 이름으로 짝지음
CREATE TABLE IF NOT EXISTS admob_apps (
  app_id TEXT PRIMARY KEY,
  package_name TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  how TEXT NOT NULL DEFAULT 'store'
);

-- 팀 지출 장부(원). apps 는 어느 앱 몫인지(패키지 이름, 쉼표로 나눔), 비면 공통. 여러 앱이면 똑같이 나눠 센다.
-- settled_at: 주인이 '정산 완료'로 바꾼 날(비면 정산 전). 정산 완료한 지출은 총 지출·1인당에서 뺀다.
CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  amount INTEGER NOT NULL DEFAULT 0,
  method TEXT NOT NULL DEFAULT '',
  apps TEXT NOT NULL DEFAULT '',
  settled_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 푸시 알림을 받을 기기(2026-12-19)
CREATE TABLE IF NOT EXISTS push_subs (
  endpoint TEXT PRIMARY KEY, -- 푸시 서버가 정해 준 기기 주소
  email TEXT NOT NULL, -- 이 기기로 알림을 받는 사람
  p256dh TEXT NOT NULL, -- 기기 공개 키(내용을 이 키로 잠가 보낸다)
  auth TEXT NOT NULL,
  kinds TEXT NOT NULL DEFAULT 'start,closed,review,crash,revenue', -- 받을 알림: 비공개 테스트 시작·끝, 새 리뷰, 비정상 종료, 새 수입
  created_at TEXT NOT NULL,
  ok_at TEXT NOT NULL DEFAULT '', -- 마지막으로 잘 보낸 때
  fails INTEGER NOT NULL DEFAULT 0 -- 연달아 실패한 횟수
);
CREATE INDEX IF NOT EXISTS push_subs_email ON push_subs(email);

-- 팀원 앱(테트라이더스 관리자앱) 기기 묶기
CREATE TABLE IF NOT EXISTS app_devices (
  id TEXT PRIMARY KEY, -- 서버가 정한 기기 번호(무작위)
  email TEXT NOT NULL, -- 이 폰을 쓰는 사람
  android_id TEXT NOT NULL, -- 앱 전용 기기 번호의 해시(같은 폰에 다시 깔았는지 알아본다)
  public_key TEXT NOT NULL, -- 보안 칩 안 기기 열쇠의 공개 키(SPKI, base64)
  model TEXT NOT NULL DEFAULT '', -- 폰 이름(예: SM-S928N)
  os TEXT NOT NULL DEFAULT '', -- 안드로이드 버전
  security TEXT NOT NULL DEFAULT '', -- 열쇠가 있는 곳(TEE·StrongBox)
  app_version TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL, -- pending(승인 대기)·approved(승인)·revoked(끊김)
  created_at TEXT NOT NULL,
  approved_at TEXT NOT NULL DEFAULT '',
  used_at TEXT NOT NULL DEFAULT '', -- 처음으로 자료를 본 때
  seen_at TEXT NOT NULL DEFAULT '', -- 마지막 요청(5분 넘게 없으면 잠긴다)
  country TEXT NOT NULL DEFAULT '', -- 마지막 접속 나라
  unlocked INTEGER NOT NULL DEFAULT 0, -- 비밀번호로 연 상태
  fcm_token TEXT NOT NULL DEFAULT '', -- 파이어베이스 푸시 주소
  kinds TEXT NOT NULL DEFAULT 'start,closed,review,crash,revenue' -- 받을 알림
);
CREATE INDEX IF NOT EXISTS app_devices_email ON app_devices(email);
CREATE TABLE IF NOT EXISTS app_pins (
  email TEXT PRIMARY KEY, -- 사람마다 비밀번호 하나
  salt TEXT NOT NULL,
  hash TEXT NOT NULL, -- HMAC-SHA256(PIN_PEPPER, salt:비밀번호)
  fails INTEGER NOT NULL DEFAULT 0, -- 연달아 틀린 횟수
  locked INTEGER NOT NULL DEFAULT 0, -- 5번 틀려 잠김(관리자가 풀면 지워진다)
  set_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS app_challenges (
  value TEXT PRIMARY KEY, -- 기기 등록용 일회용 값(5분)
  created_at TEXT NOT NULL
);
