import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';

import { AppModule } from '../src/app.module';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /docs expone la documentación Swagger', () => {
    return request(app.getHttpServer()).get('/docs').expect(200);
  });

  it('GET /categories responde sin autenticación', () => {
    return request(app.getHttpServer()).get('/categories').expect(200);
  });

  it('POST /auth/login valida credenciales inválidas', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'no-existe@horbath.com', password: 'Invalid123!' })
      .expect(401);
  });

  it('GET /products/low-stock requiere autenticación', () => {
    return request(app.getHttpServer()).get('/products/low-stock').expect(401);
  });
});
