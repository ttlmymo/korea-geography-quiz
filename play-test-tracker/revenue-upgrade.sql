-- 수입 기능을 넣기 전에 schema.sql 을 실행했던 데이터베이스에만 한 번 실행한다: npm run db:revenue
ALTER TABLE members ADD COLUMN can_view_revenue INTEGER NOT NULL DEFAULT 0;
