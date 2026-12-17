/**
 * Utilidades de presentación: selects, listado de muestras y notificaciones.
 */
export function fillSelect(select, values, placeholder = '') {
  const options = values.map((value) => `<option value="${value}">${value}</option>`);
  if (placeholder) options.unshift(`<option value="">${placeholder}</option>`);
  select.innerHTML = options.join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(isoDate) {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? isoDate : date.toLocaleString('es');
}

export function renderSamples(list, samples) {
  list.innerHTML = samples
    .map(
      (sample) => `
      <li class="sample-card" data-id="${sample.id}">
        <div class="sample-card__header">
          <h3>${escapeHtml(sample.title)}</h3>
          <span class="status status--${sample.status.toLowerCase()}">${sample.status}</span>
        </div>
        <p>${escapeHtml(sample.description)}</p>
        <ul class="tags">
          ${sample.properties.map((property) => `<li class="tag">${property}</li>`).join('')}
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
