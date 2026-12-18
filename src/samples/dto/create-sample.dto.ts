import { Field, InputType } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Objeto de transferencia de datos para registrar una nueva muestra.
 */
@InputType('CreateSampleInput')
export class CreateSampleDto {
  /** Título identificador de la muestra (3 a 100 caracteres). */
  @Field()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  title: string;

  /** Descripción detallada del hallazgo (máximo 500 caracteres). */
  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description: string;

  /**
   * Estado inicial de la muestra.
   * Si se omite, el servicio asigna 'Quarantined' por protocolo de seguridad.
   */
  @Field(() => SampleStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Conjunto sin duplicados de propiedades detectadas (al menos una). */
  @Field(() => [SampleProperty])
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties: SampleProperty[];

  /**
   * Fecha de recolección en formato ISO 8601.
   * Si se omite, el servicio registra la fecha y hora actuales.
   */
  @Field({ nullable: true })
  @IsOptional()
  @IsISO8601()
  collectedAt?: string;

  /** Sector o bioma donde fue hallada la muestra. */
  @Field(() => ExplorationSector)
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
