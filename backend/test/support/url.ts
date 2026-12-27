// окрема база: тести її очищають, тому DATABASE_URL з .env сюди не потрапляє
export const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgres://postgres:postgres@localhost:5433/harmoniq_test';
