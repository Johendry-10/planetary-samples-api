import { Module } from '@nestjs/common';
import { SamplesResolver } from './graphql/samples.resolver';
import { SamplesController } from './samples.controller';
import { SamplesService } from './samples.service';

/**
 * Módulo de dominio de muestras planetarias.
 * Exporta `SamplesService` para su reutilización en la capa GraphQL.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService, SamplesResolver],
  exports: [SamplesService],
})
export class SamplesModule {}
