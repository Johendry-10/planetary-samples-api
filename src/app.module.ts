// src/app.module.ts
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { GraphqlRequestErrorsPlugin } from './common/plugins/graphql-request-errors.plugin';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz del servidor de exploración planetaria.
 */
@Module({
  imports: [
    // Sirve la interfaz web en `/` y sus assets (`/css`, `/js`) sin interceptar `/samples` ni `/graphql`.
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      renderPath: '/',
    }),
    // Enfoque "code first": el esquema se genera a partir de los decoradores.
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      sortSchema: true,
      graphiql: true,
      includeStacktraceInErrorResponses: false,
    }),
    SamplesModule,
  ],
  providers: [
    // Aspectos globales: se aplican a REST y GraphQL.
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    GraphqlRequestErrorsPlugin,
  ],
})
export class AppModule {}
