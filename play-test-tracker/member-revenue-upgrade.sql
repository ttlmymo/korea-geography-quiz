-- 수입 권한을 앱마다 따로 두는 기능(2026-12-17)을 넣기 전에 schema.sql 을 실행했던 데이터베이스에만 한 번 실행한다: npm run db:member-revenue
-- 예전에 '수입 보기'를 켜 둔 팀원은, 지금 볼 수 있는 앱 모두에 수입을 켠 상태로 옮긴다.
-- 한 번 옮기면 meta 에 표시를 남겨, 다시 실행해도 관리자가 그 뒤에 끈 앱 수입이 되살아나지 않는다.
CREATE TABLE IF NOT EXISTS member_revenue (
  email TEXT NOT NULL,
  package_name TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  PRIMARY KEY (email, package_name)
);
INSERT OR IGNORE INTO member_revenue (email, package_name, granted_at)
  SELECT a.email, a.package_name, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM member_apps a JOIN members m ON m.email = a.email
  WHERE m.can_view_revenue = 1 AND NOT EXISTS (SELECT 1 FROM meta WHERE key = 'member_revenue_moved_at');
INSERT OR IGNORE INTO meta (key, value) VALUES ('member_revenue_moved_at', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
