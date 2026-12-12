-- 팀원별 앱 권한 기능을 넣기 전에 schema.sql 을 실행했던 데이터베이스에만 한 번 실행한다: npm run db:member-apps
ALTER TABLE invites ADD COLUMN app_list TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS member_apps (
  email TEXT NOT NULL,
  package_name TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  PRIMARY KEY (email, package_name)
);
