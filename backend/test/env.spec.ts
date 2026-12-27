import { validateEnv } from '../src/config/env.js';

describe('validateEnv', () => {
  it('бере порт 3000, якщо його не вказали', () => {
    const env = validateEnv({
      PORT: '',
      FRONTEND_URL: 'http://localhost:5173',
    });
    expect(env.PORT).toBe(3000);
  });

  it('перетворює порт на число і прибирає слеш з адреси', () => {
    const env = validateEnv({
      PORT: '4000',
      FRONTEND_URL: 'https://harmoniq.example/',
    });
    expect(env.PORT).toBe(4000);
    expect(env.FRONTEND_URL).toBe('https://harmoniq.example');
  });

  it.each([{}, { FRONTEND_URL: '' }, { FRONTEND_URL: 'localhost' }])(
    'називає FRONTEND_URL, коли його немає або він неправильний: %o',
    (raw) => {
      expect(() => validateEnv(raw)).toThrow(/FRONTEND_URL is required/);
    },
  );

  it.each(['abc', '0', '70000'])('не приймає порт %s', (PORT) => {
    expect(() =>
      validateEnv({ PORT, FRONTEND_URL: 'http://localhost:5173' }),
    ).toThrow(/PORT must be/);
  });
});
