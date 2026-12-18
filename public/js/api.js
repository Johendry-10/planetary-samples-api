import { API_BASE } from './constants.js';

/**
 * Ejecuta una petición contra la API y lanza un Error con el mensaje del servidor si falla.
 */
async function request(path = '', options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const body = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(body?.message)
      ? body.message.join('. ')
      : body?.message ?? `Error ${response.status}`;
    throw new Error(message);
  }
  return body;
}

export function listSamples(filters = {}) {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  );
  const query = params.toString();
  return request(query ? `?${query}` : '');
}

export function createSample(data) {
  return request('', { method: 'POST', body: JSON.stringify(data) });
}

export function updateSample(id, data) {
  return request(`/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
}

export function deleteSample(id) {
  return request(`/${id}`, { method: 'DELETE' });
}
