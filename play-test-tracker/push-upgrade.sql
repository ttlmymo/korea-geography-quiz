-- 푸시 알림(2026-12-19)을 넣기 전에 schema.sql 을 실행했던 데이터베이스에만 한 번 실행한다: npm run db:push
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
