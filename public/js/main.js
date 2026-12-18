import {
  createSample,
  deleteSample,
  getProtocol,
  listSamples,
  setProtocol,
  updateSample,
} from './api.js';
import { PROTOCOLS, SECTORS, STATUSES } from './constants.js';
import { createSampleForm } from './form.js';
import { fillSelect, renderSamples, showToast } from './ui.js';

const list = document.querySelector('#sample-list');
const emptyState = document.querySelector('#empty-state');
const counter = document.querySelector('#sample-count');
const filters = document.querySelector('#filters');
const protocolSwitch = document.querySelector('#protocol-switch');

let samples = [];

fillSelect(filters.elements.sector, SECTORS, 'Todos los sectores');
fillSelect(filters.elements.status, STATUSES, 'Todos los estados');

/**
 * Etiqueta legible del protocolo actualmente seleccionado.
 *
 * @returns {string} `'GraphQL'` o `'REST'`.
 */
function protocolLabel() {
  return getProtocol() === PROTOCOLS.GRAPHQL ? 'GraphQL' : 'REST';
}

const sampleForm = createSampleForm(document.querySelector('#sample-form'), {
  async onSubmit(id, data) {
    try {
      if (id) {
        await updateSample(id, data);
        showToast(`Muestra actualizada vía ${protocolLabel()}.`);
      } else {
        await createSample(data);
        showToast(`Muestra registrada vía ${protocolLabel()}.`);
      }
      await loadSamples();
      return true;
    } catch (error) {
      showToast(error.message, 'error');
      return false;
    }
  },
});

/**
 * Consulta las muestras según los filtros y el protocolo activos, y actualiza la vista.
 *
 * @returns {Promise<void>}
 */
async function loadSamples() {
  try {
    samples = await listSamples({
      sector: filters.elements.sector.value,
      status: filters.elements.status.value,
    });
    renderSamples(list, samples);
    counter.textContent = samples.length;
    emptyState.hidden = samples.length > 0;
  } catch (error) {
    showToast(error.message, 'error');
  }
}

/**
 * Actualiza el estado visual y accesible de los botones del selector de protocolo.
 *
 * @param {string} activeProtocol - Protocolo seleccionado (`rest` o `graphql`).
 */
function updateProtocolButtons(activeProtocol) {
  protocolSwitch.querySelectorAll('button[data-protocol]').forEach((button) => {
    const isActive = button.dataset.protocol === activeProtocol;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

protocolSwitch.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-protocol]');
  if (!button) return;

  const nextProtocol = button.dataset.protocol;
  if (nextProtocol === getProtocol()) return;

  setProtocol(nextProtocol);
  updateProtocolButtons(nextProtocol);
  await loadSamples();
  showToast(`Modo ${protocolLabel()} activado.`);
});

list.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const sample = samples.find(
    (item) => item.id === button.closest('[data-id]').dataset.id,
  );
  if (!sample) return;

  if (button.dataset.action === 'edit') {
    sampleForm.edit(sample);
    return;
  }
  if (!confirm(`¿Eliminar la muestra "${sample.title}"?`)) return;
  try {
    await deleteSample(sample.id);
    if (sampleForm.getEditingId() === sample.id) {
      sampleForm.reset();
    }
    showToast(`Muestra eliminada vía ${protocolLabel()}.`);
    await loadSamples();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

filters.addEventListener('change', loadSamples);
filters.addEventListener('reset', () => setTimeout(loadSamples));

loadSamples();