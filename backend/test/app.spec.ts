import { Body, Controller, Get, Module, Post } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Type } from 'class-transformer';
import { IsEmail, IsString, ValidateNested } from 'class-validator';
import request from 'supertest';
import type { App } from 'supertest/types.js';

const FRONTEND_URL = 'http://localhost:5173';

class AuthorDto {
  @IsString()
  name: string;
}

class SampleDto {
  @IsEmail()
  email: string;

  @ValidateNested()
  @Type(() => AuthorDto)
  author: AuthorDto;
}

@Controller('sample')
class SampleController {
  @Post()
  create(@Body() dto: SampleDto) {
    return dto;
  }

  @Get('crash')
  crash() {
    throw new Error('secret database details');
  }
}

@Module({ controllers: [SampleController] })
class SampleModule {}

describe('API', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    vi.stubEnv('FRONTEND_URL', FRONTEND_URL);
    const { AppModule } = await import('../src/app.module.js');
    const { setupApp } = await import('../src/app.setup.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, SampleModule],
    }).compile();

    app = moduleRef.createNestApplication({ logger: false });
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    vi.unstubAllEnvs();
  });

  it('GET /api/health відповідає ok', async () => {
    await request(app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok' });
  });

  it('Swagger відкривається і бачить маршрути', async () => {
    await request(app.getHttpServer())
      .get('/api/docs')
      .expect(200)
      .expect('Content-Type', /html/);
    const { body } = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    expect(body.paths).toHaveProperty('/api/health');
  });

  it('CORS дозволяє лише адресу фронтенда, разом з cookie', async () => {
    const { headers } = await request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', 'https://other.example');
    expect(headers['access-control-allow-origin']).toBe(FRONTEND_URL);
    expect(headers['access-control-allow-credentials']).toBe('true');
  });

  it('невідомий маршрут - 404', async () => {
    await request(app.getHttpServer())
      .get('/api/nothing')
      .expect(404, { statusCode: 404, message: 'Cannot GET /api/nothing' });
  });

  it('помилки валідації розкладені по полях, також вкладених', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/sample')
      .send({ email: 'nope', author: {}, admin: true })
      .expect(400);
    expect(body).toEqual({
      statusCode: 400,
      message: 'Validation failed',
      errors: {
        email: 'email must be an email',
        'author.name': 'name must be a string',
        admin: 'property admin should not exist',
      },
    });
  });

  it('зламаний JSON - 400', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/sample')
      .set('Content-Type', 'application/json')
      .send('{"email":')
      .expect(400);
    expect(body).toEqual({ statusCode: 400, message: expect.any(String) });
  });

  it('завелике тіло запиту - 413', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/sample')
      .send({ email: 'a'.repeat(200_000) })
      .expect(413);
    expect(body.statusCode).toBe(413);
  });

  it('несподівана помилка - 500 без внутрішніх подробиць', async () => {
    await request(app.getHttpServer())
      .get('/api/sample/crash')
      .expect(500, { statusCode: 500, message: 'Internal server error' });
  });
});
