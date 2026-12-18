/**
 * Constantes de dominio y mapas de conversión entre REST y GraphQL.
 * Los valores deben coincidir con `src/samples/enums/sample.enums.ts`.
 */

/** Sectores de exploración planetaria permitidos. */
export const SECTORS = ['Cráter Norte', 'Subsuelo Alpha', 'Zona Abisal'];

/** Estados posibles en el ciclo de vida de una muestra. */
export const STATUSES = ['Quarantined', 'Scanning', 'Cataloged', 'Decommissioned'];

/** Propiedades detectables en una muestra. */
export const PROPERTIES = ['Radioactive', 'Organic', 'Crystalline', 'Volatile'];

/** Ruta base de la API REST. */
export const API_BASE = '/samples';

/** Ruta del endpoint de la API GraphQL. */
export const GRAPHQL_ENDPOINT = '/graphql';

/** Protocolos disponibles en la interfaz web. */
export const PROTOCOLS = {
  REST: 'rest',
  GRAPHQL: 'graphql',
};

/** Mapa de valores REST a claves de enum de GraphQL para sectores. */
export const SECTOR_TO_GQL = {
  'Cráter Norte': 'NORTH_CRATER',
  'Subsuelo Alpha': 'ALPHA_SUBSOIL',
  'Zona Abisal': 'ABYSSAL_ZONE',
};

/** Mapa de valores REST a claves de enum de GraphQL para estados. */
export const STATUS_TO_GQL = {
  Quarantined: 'QUARANTINED',
  Scanning: 'SCANNING',
  Cataloged: 'CATALOGED',
  Decommissioned: 'DECOMMISSIONED',
};

/** Mapa de valores REST a claves de enum de GraphQL para propiedades. */
export const PROPERTY_TO_GQL = {
  Radioactive: 'RADIOACTIVE',
  Organic: 'ORGANIC',
  Crystalline: 'CRYSTALLINE',
  Volatile: 'VOLATILE',
};

/**
 * Invierte las claves y valores de un mapa plano.
 *
 * @param {Record<string, string>} map - Diccionario origen.
 * @returns {Record<string, string>} Diccionario invertido.
 */
function invertMap(map) {
  return Object.fromEntries(
    Object.entries(map).map(([key, value]) => [value, key]),
  );
}

/** Mapa de claves GraphQL a valores legibles (REST/UI) para sectores. */
export const GQL_TO_SECTOR = invertMap(SECTOR_TO_GQL);

/** Mapa de claves GraphQL a valores legibles (REST/UI) para estados. */
export const GQL_TO_STATUS = invertMap(STATUS_TO_GQL);

/** Mapa de claves GraphQL a valores legibles (REST/UI) para propiedades. */
export const GQL_TO_PROPERTY = invertMap(PROPERTY_TO_GQL);