-- 인앱 결제 수입 표. schema.sql 에도 들어 있고, 이미 schema.sql 을 실행한 데이터베이스에는 이 파일만 더 실행한다.
-- (그때는 맨 아래 ALTER TABLE 도 함께 실행: npm run db:revenue)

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
