import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesService } from './samples.service';

/**
 * Módulo de dominio de muestras planetarias.
 * Exporta `SamplesService` para su reutilización en la capa GraphQL.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService],
  exports: [SamplesService],
})
export class SamplesModule {}