import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';

/** Реєструє людину і повертає її id та cookie для запитів від її імені. */
export async function registerUser(app: INestApplication<App>, name: string) {
  const { body, headers } = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send({
      name,
      email: `${name.toLowerCase()}@example.com`,
      password: 'correct horse',
    })
    .expect(201);

  return {
    id: body.id as string,
    cookie: headers['set-cookie'][0].split(';')[0],
  };
}
