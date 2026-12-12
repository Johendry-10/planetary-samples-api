// src/app.module.ts
import { Module } from '@nestjs/common';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz del servidor de exploración planetaria.
 */
@Module({
  imports: [SamplesModule],
})
export class AppModule {}
