-- 지출 장부 표를 넣기 전에 schema.sql 을 실행했던 데이터베이스에만 한 번 실행한다: npm run db:expenses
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
