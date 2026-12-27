import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';

/** Реєструє людину і повертає її id та cookie для запитів від її імені. */
export async function registerUser(app: NestExpressApplication, name: string) {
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
