import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Entidad que representa una muestra geológica o anomalía biológica
 * catalogada por la base científica de exploración planetaria.
 */
@ObjectType()
export class Sample {
  /** Identificador único universal (UUID v4) de la muestra. */
  @Field(() => ID)
  id: string;

  /** Nombre corto o código descriptivo de la muestra. */
  @Field()
  title: string;

  /** Detalle científico de las características observadas. */
  @Field()
  description: string;

  /** Estado actual del procesamiento de la muestra. */
  @Field(() => SampleStatus)
  status: SampleStatus;

  /** Lista de propiedades detectadas durante el análisis. */
  @Field(() => [SampleProperty])
  properties: SampleProperty[];

  /** Fecha y hora de recolección en formato ISO 8601. */
  @Field()
  collectedAt: string;

  /** Sector o bioma planetario donde se recolectó la muestra. */
  @Field(() => ExplorationSector)
  sector: ExplorationSector;
}
