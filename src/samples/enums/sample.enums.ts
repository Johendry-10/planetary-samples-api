import { registerEnumType } from '@nestjs/graphql';

/**
 * Estados posibles en el ciclo de vida de una muestra planetaria.
 */
export enum SampleStatus {
  QUARANTINED = 'Quarantined',
  SCANNING = 'Scanning',
  CATALOGED = 'Cataloged',
  DECOMMISSIONED = 'Decommissioned',
}

/**
 * Propiedades físicas o biológicas detectables en una muestra.
 */
export enum SampleProperty {
  RADIOACTIVE = 'Radioactive',
  ORGANIC = 'Organic',
  CRYSTALLINE = 'Crystalline',
  VOLATILE = 'Volatile',
}

/**
 * Sectores o biomas de exploración planetaria autorizados.
 */
export enum ExplorationSector {
  NORTH_CRATER = 'Cráter Norte',
  ALPHA_SUBSOIL = 'Subsuelo Alpha',
  ABYSSAL_ZONE = 'Zona Abisal',
}

// Los enums se registran para exponerlos como tipos del esquema GraphQL.
registerEnumType(SampleStatus, {
  name: 'SampleStatus',
  description: 'Estado actual de la muestra.',
});
registerEnumType(SampleProperty, {
  name: 'SampleProperty',
  description: 'Propiedad detectada en la muestra.',
});
registerEnumType(ExplorationSector, {
  name: 'ExplorationSector',
  description: 'Sector o bioma de exploración.',
});
