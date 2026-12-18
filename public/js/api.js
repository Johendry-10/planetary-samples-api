import {
  API_BASE,
  GQL_TO_PROPERTY,
  GQL_TO_SECTOR,
  GQL_TO_STATUS,
  GRAPHQL_ENDPOINT,
  PROPERTY_TO_GQL,
  PROTOCOLS,
  SECTOR_TO_GQL,
  STATUS_TO_GQL,
} from './constants.js';


const SAMPLE_FIELDS = `
  id
  title
  description
  status
  properties
  collectedAt
  sector
`;

/** Protocolo activo para las peticiones de la interfaz (`rest` o `graphql`). */
let currentProtocol = PROTOCOLS.REST;

/**
 * Devuelve el protocolo activo actualmente (`rest` o `graphql`).
 *
 * @returns {string} Protocolo en uso.
 */
export function getProtocol() {
  return currentProtocol;
}

/**
 * Cambia el protocolo con el que se comunican las operaciones CRUD.
 *
 * @param {string} protocol - Protocolo destino (`rest` o `graphql`).
 */
export function setProtocol(protocol) {
  if (protocol === PROTOCOLS.REST || protocol === PROTOCOLS.GRAPHQL) {
    currentProtocol = protocol;
  }
}

/**
 * Ejecuta una petición contra la API REST y lanza un Error si el servidor responde con fallo.
 *
 * @param {string} [path=''] - Subruta relativa a `/samples`.
 * @param {RequestInit} [options={}] - Opciones de `fetch`.
 * @returns {Promise<unknown>} Cuerpo JSON devuelto por el servidor.
 */
async function restRequest(path = '', options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const body =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(body?.message)
      ? body.message.join('. ')
      : body?.message ?? `Error ${response.status}`;
    throw new Error(message);
  }
  return body;
}

/**
 * Ejecuta una consulta o mutación contra el endpoint GraphQL.
 *
 * @param {string} query - Documento GraphQL (query o mutation).
 * @param {Record<string, unknown>} [variables={}] - Variables de la operación.
 * @returns {Promise<Record<string, unknown>>} Campo `data` de la respuesta GraphQL.
 */
async function graphqlRequest(query, variables = {}) {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });

  const body = await response.json().catch(() => null);

  if (body?.errors?.length) {
    const message = body.errors.map((err) => err.message).join('. ');
    throw new Error(message);
  }

  if (!response.ok || !body?.data) {
    throw new Error(`Error GraphQL ${response.status}`);
  }

  return body.data;
}

/**
 * Convierte un objeto de entrada de la UI al formato de enums esperado por GraphQL.
 *
 * @param {Record<string, unknown>} data - Datos capturados del formulario.
 * @returns {Record<string, unknown>} Objeto compatible con `CreateSampleInput` / `UpdateSampleInput`.
 */
function toGraphqlInput(data) {
  const input = { ...data };
  if (input.sector) {
    input.sector = SECTOR_TO_GQL[input.sector] ?? input.sector;
  }
  if (input.status) {
    input.status = STATUS_TO_GQL[input.status] ?? input.status;
  }
  if (Array.isArray(input.properties)) {
    input.properties = input.properties.map(
      (property) => PROPERTY_TO_GQL[property] ?? property,
    );
  }
  return input;
}

/**
 * Normaliza una muestra devuelta por GraphQL al formato legible usado por la UI y REST.
 *
 * @param {Record<string, unknown>} sample - Muestra recibida desde GraphQL.
 * @returns {Record<string, unknown>} Muestra con enums convertidos a texto legible.
 */
function fromGraphqlSample(sample) {
  return {
    ...sample,
    sector: GQL_TO_SECTOR[sample.sector] ?? sample.sector,
    status: GQL_TO_STATUS[sample.status] ?? sample.status,
    properties: Array.isArray(sample.properties)
      ? sample.properties.map((property) => GQL_TO_PROPERTY[property] ?? property)
      : [],
  };
}

/**
 * Lista las muestras registradas aplicando filtros opcionales de sector y estado.
 *
 * @param {{ sector?: string, status?: string }} [filters={}] - Filtros opcionales.
 * @returns {Promise<Array<Record<string, unknown>>>} Lista de muestras normalizadas.
 */
export async function listSamples(filters = {}) {
  if (currentProtocol === PROTOCOLS.GRAPHQL) {
    const variables = {};
    if (filters.sector) variables.sector = SECTOR_TO_GQL[filters.sector];
    if (filters.status) variables.status = STATUS_TO_GQL[filters.status];

    const data = await graphqlRequest(
      `query ListSamples($sector: ExplorationSector, $status: SampleStatus) {
        samples(sector: $sector, status: $status) { ${SAMPLE_FIELDS} }
      }`,
      variables,
    );
    return data.samples.map(fromGraphqlSample);
  }

  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  );
  const query = params.toString();
  return restRequest(query ? `?${query}` : '');
}

/**
 * Crea una nueva muestra utilizando el protocolo activo.
 *
 * @param {Record<string, unknown>} data - Datos de la muestra a registrar.
 * @returns {Promise<Record<string, unknown>>} Muestra creada.
 */
export async function createSample(data) {
  if (currentProtocol === PROTOCOLS.GRAPHQL) {
    const result = await graphqlRequest(
      `mutation CreateSample($input: CreateSampleInput!) {
        createSample(input: $input) { ${SAMPLE_FIELDS} }
      }`,
      { input: toGraphqlInput(data) },
    );
    return fromGraphqlSample(result.createSample);
  }

  return restRequest('', { method: 'POST', body: JSON.stringify(data) });
}

/**
 * Actualiza parcialmente una muestra existente por su UUID.
 *
 * @param {string} id - Identificador UUID v4 de la muestra.
 * @param {Record<string, unknown>} data - Campos a actualizar.
 * @returns {Promise<Record<string, unknown>>} Muestra actualizada.
 */
export async function updateSample(id, data) {
  if (currentProtocol === PROTOCOLS.GRAPHQL) {
    const result = await graphqlRequest(
      `mutation UpdateSample($id: ID!, $input: UpdateSampleInput!) {
        updateSample(id: $id, input: $input) { ${SAMPLE_FIELDS} }
      }`,
      { id, input: toGraphqlInput(data) },
    );
    return fromGraphqlSample(result.updateSample);
  }

  return restRequest(`/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
}

/**
 * Elimina una muestra del catálogo por su UUID.
 *
 * @param {string} id - Identificador UUID v4 de la muestra.
 * @returns {Promise<Record<string, unknown>>} Muestra eliminada.
 */
export async function deleteSample(id) {
  if (currentProtocol === PROTOCOLS.GRAPHQL) {
    const result = await graphqlRequest(
      `mutation RemoveSample($id: ID!) {
        removeSample(id: $id) { ${SAMPLE_FIELDS} }
      }`,
      { id },
    );
    return fromGraphqlSample(result.removeSample);
  }

  return restRequest(`/${id}`, { method: 'DELETE' });
}