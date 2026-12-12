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