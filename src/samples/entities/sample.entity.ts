import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Entidad que representa una muestra geológica o anomalía biológica
 * catalogada por la base científica de exploración planetaria.
 */
export class Sample {
  /** Identificador único universal (UUID v4) de la muestra. */
  id: string;

  /** Nombre corto o código descriptivo de la muestra. */
  title: string;

  /** Detalle científico de las características observadas. */
  description: string;

  /** Estado actual del procesamiento de la muestra. */
  status: SampleStatus;

  /** Lista de propiedades detectadas durante el análisis. */
  properties: SampleProperty[];

  /** Fecha y hora de recolección en formato ISO 8601. */
  collectedAt: string;

  /** Sector o bioma planetario donde se recolectó la muestra. */
  sector: ExplorationSector;
}