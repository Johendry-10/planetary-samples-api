import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleDto } from './create-sample.dto';

/**
 * Objeto de transferencia de datos para actualizar parcialmente una muestra.
 */
@InputType('UpdateSampleInput')
export class UpdateSampleDto extends PartialType(CreateSampleDto) {}
