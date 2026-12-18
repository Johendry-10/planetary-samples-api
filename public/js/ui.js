/**
 * Utilidades de presentación: selects, renderizado de tarjetas y notificaciones.
 */

/**
 * Rellena un elemento `<select>` con las opciones indicadas.
 *
 * @param {HTMLSelectElement} select - Elemento `<select>` destino.
 * @param {string[]} values - Lista de opciones permitidas.
 * @param {string} [placeholder=''] - Texto opcional para la primera opción vacía.
 */
export function fillSelect(select, values, placeholder = '') {
  const options = values.map(
    (value) => `<option value="${value}">${value}</option>`,
  );
  if (placeholder) options.unshift(`<option value="">${placeholder}</option>`);
  select.innerHTML = options.join('');
}

/**
 * Escapa caracteres HTML especiales para prevenir inyección de scripts (XSS).
 *
 * @param {string} text - Texto sin escapar.
 * @returns {string} Texto seguro para insertar en HTML.
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Formatea una fecha ISO 8601 en formato legible local en español.
 *
 * @param {string} isoDate - Fecha en formato ISO 8601.
 * @returns {string} Fecha formateada o el texto original si no es válida.
 */
function formatDate(isoDate) {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? isoDate : date.toLocaleString('es');
}

/**
 * Renderiza el catálogo de muestras como tarjetas dentro de la lista indicada.
 *
 * @param {HTMLUListElement} list - Contenedor `<ul>` donde se mostrarán las muestras.
 * @param {Array<Record<string, unknown>>} samples - Arreglo de muestras a renderizar.
 */
export function renderSamples(list, samples) {
  list.innerHTML = samples
    .map(
      (sample) => `
      <li class="sample-card" data-id="${escapeHtml(sample.id)}">
        <div class="sample-card__header">
          <h3>${escapeHtml(sample.title)}</h3>
          <span class="status status--${sample.status.toLowerCase()}">${escapeHtml(sample.status)}</span>
        </div>
        <p>${escapeHtml(sample.description)}</p>
        <ul class="tags">
          ${sample.properties.map((property) => `<li class="tag">${escapeHtml(property)}</li>`).join('')}
        </ul>
        <p class="meta">${escapeHtml(sample.sector)} · ${formatDate(sample.collectedAt)}</p>
        <div class="sample-card__actions">
          <button type="button" class="btn" data-action="edit">Editar</button>
          <button type="button" class="btn btn-danger" data-action="delete">Eliminar</button>
        </div>
      </li>`,
    )
    .join('');
}

let toastTimer;

/**
 * Muestra una notificación temporal en la esquina inferior derecha.
 *
 * @param {string} message - Texto a mostrar al usuario.
 * @param {'success' | 'error'} [type='success'] - Tipo visual de la notificación.
 */
export function showToast(message, type = 'success') {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.className = `toast toast--${type}`;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}