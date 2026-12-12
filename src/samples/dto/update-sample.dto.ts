import { PartialType } from '@nestjs/mapped-types';
import { CreateSampleDto } from './create-sample.dto';

/**
 * Objeto de transferencia de datos para actualizar parcialmente una muestra.
 */
export class UpdateSampleDto extends PartialType(CreateSampleDto) {}