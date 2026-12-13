-- 콘텐츠 등급 칸을 넣기 전에 schema.sql 을 실행했던 데이터베이스에만 한 번 실행한다: npm run db:content-rating
ALTER TABLE apps ADD COLUMN content_rating TEXT NOT NULL DEFAULT '';
