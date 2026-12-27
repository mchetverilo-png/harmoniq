import { QueryFailedError } from 'typeorm';

// коди помилок Postgres
export const UNIQUE_VIOLATION = '23505';

export const isDatabaseError = (error: unknown, code: string) =>
  error instanceof QueryFailedError &&
  'code' in error.driverError &&
  error.driverError.code === code;
