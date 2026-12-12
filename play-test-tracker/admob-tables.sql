-- 애드몹 광고 수입 표. schema.sql 에도 들어 있고, 이미 schema.sql 을 실행한 데이터베이스에는 이 파일만 더 실행한다(npm run db:admob).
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
