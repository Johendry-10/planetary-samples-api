import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppModule (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    // ServeStaticModule necesita el adaptador HTTP al instanciarse,
    // por eso se crea la app completa en lugar de usar Test.createTestingModule.
    app = await NestFactory.create(AppModule, { logger: false });
    await app.init();
  });

  it('/ (GET) sirve la interfaz web desde /public', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /html/)
      .expect(/Catálogo de Muestras Planetarias/);
  });

  it('/js/main.js (GET) sirve los módulos JS', () => {
    return request(app.getHttpServer())
      .get('/js/main.js')
      .expect(200)
      .expect('Content-Type', /javascript/);
  });

  it('/samples (GET) sigue respondiendo la API', () => {
    return request(app.getHttpServer())
      .get('/samples')
      .expect(200)
      .expect('Content-Type', /json/);
  });

  it('/graphql (POST) sigue respondiendo la API GraphQL', () => {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ __typename }' })
      .expect(200)
      .expect({ data: { __typename: 'Query' } });
  });

  afterEach(async () => {
    await app.close();
  });
});
