-- 팀원 앱(테트라이더스 관리자앱) 기기 묶기(2026-12-19)를 넣기 전에 schema.sql 을 실행했던 데이터베이스에만 한 번 실행한다: npm run db:app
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
