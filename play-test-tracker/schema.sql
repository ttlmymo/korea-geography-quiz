-- 테스트 현황판 D1(SQLite) 표. 처음 한 번: npx wrangler d1 execute play-test-tracker --remote --file=schema.sql

-- 초대받아 들어온 개발자(주인은 OWNER_EMAIL 비밀값으로 정하고 여기에 넣지 않는다)
CREATE TABLE IF NOT EXISTS members (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  joined_at TEXT NOT NULL,
  invite_code TEXT
);

-- 초대 코드: 한 번 쓰면 끝, 기한이 지나면 못 쓴다. for_email 을 정하면 그 계정만 쓸 수 있다.
CREATE TABLE IF NOT EXISTS invites (
  code TEXT PRIMARY KEY,
  note TEXT NOT NULL DEFAULT '',
  for_email TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_by TEXT,
  used_at TEXT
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
  added_at TEXT NOT NULL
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
