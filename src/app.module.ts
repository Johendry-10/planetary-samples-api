// src/app.module.ts
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz del servidor de exploración planetaria.
 */
@Module({
  imports: [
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
})
export class AppModule {}
