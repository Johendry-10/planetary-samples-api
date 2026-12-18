import { PROPERTIES, SECTORS, STATUSES } from './constants.js';
import { fillSelect } from './ui.js';

/**
 * Inicializa y controla el formulario de registro y edición de muestras.
 *
 * @param {HTMLFormElement} form - Elemento `<form>` del DOM.
 * @param {{ onSubmit: (id: string | null, data: Record<string, unknown>) => Promise<boolean> }} callbacks - Manejadores de eventos del formulario.
 * @returns {{ edit: (sample: Record<string, unknown>) => void, reset: () => void, getEditingId: () => string | null }} API de control del formulario.
 */
export function createSampleForm(form, { onSubmit }) {
  const submitBtn = form.querySelector('#submit-btn');
  const cancelBtn = form.querySelector('#cancel-btn');
  const title = document.querySelector('#form-title');
  const propertiesBox = form.querySelector('#properties');

  fillSelect(form.elements.sector, SECTORS);
  fillSelect(form.elements.status, STATUSES, 'Quarantined (por defecto)');
  propertiesBox.innerHTML = PROPERTIES.map(
    (property) => `
      <label class="checkbox">
        <input type="checkbox" name="properties" value="${property}" /> ${property}
      </label>`,
  ).join('');

  /**
   * Extrae y normaliza los valores actuales del formulario.
   *
   * @returns {Record<string, unknown>} Datos listos para enviarse a la API.
   */
  function readData() {
    const data = {
      title: form.elements.title.value.trim(),
      description: form.elements.description.value.trim(),
      sector: form.elements.sector.value,
      properties: [...form.querySelectorAll('input[name="properties"]:checked')].map(
        (input) => input.value,
      ),
    };
    if (form.elements.status.value) data.status = form.elements.status.value;
    if (form.elements.collectedAt.value) {
      data.collectedAt = new Date(form.elements.collectedAt.value).toISOString();
    }
    return data;
  }

  /**
   * Restablece el formulario al modo de creación de una nueva muestra.
   */
  function reset() {
    form.reset();
    form.elements.id.value = '';
    title.textContent = 'Registrar muestra';
    submitBtn.textContent = 'Guardar';
    cancelBtn.hidden = true;
  }

  /**
   * Carga los datos de una muestra existente para editarla en el formulario.
   *
   * @param {Record<string, unknown>} sample - Muestra seleccionada para edición.
   */
  function edit(sample) {
    form.elements.id.value = sample.id;
    form.elements.title.value = sample.title;
    form.elements.description.value = sample.description;
    form.elements.sector.value = sample.sector;
    form.elements.status.value = sample.status;
    form.querySelectorAll('input[name="properties"]').forEach((input) => {
      input.checked = sample.properties.includes(input.value);
    });
    form.elements.collectedAt.value = toLocalInput(sample.collectedAt);
    title.textContent = 'Editar muestra';
    submitBtn.textContent = 'Actualizar';
    cancelBtn.hidden = false;
    form.scrollIntoView({ behavior: 'smooth' });
  }

  /**
   * Devuelve el UUID de la muestra actualmente en edición, o `null` si está en modo creación.
   *
   * @returns {string | null} ID en edición o `null`.
   */
  function getEditingId() {
    return form.elements.id.value || null;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submitBtn.disabled = true;
    try {
      const saved = await onSubmit(getEditingId(), readData());
      if (saved) reset();
    } finally {
      submitBtn.disabled = false;
    }
  });
  cancelBtn.addEventListener('click', reset);

  return { edit, reset, getEditingId };
}

/**
 * Convierte una fecha ISO 8601 al formato requerido por `<input type="datetime-local">`.
 *
 * @param {string} isoDate - Fecha en formato ISO 8601.
 * @returns {string} Cadena `YYYY-MM-DDTHH:mm` en hora local, o cadena vacía si es inválida.
 */
function toLocalInput(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}