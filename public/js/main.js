import { createSample, deleteSample, listSamples, updateSample } from './api.js';
import { SECTORS, STATUSES } from './constants.js';
import { createSampleForm } from './form.js';
import { fillSelect, renderSamples, showToast } from './ui.js';

const list = document.querySelector('#sample-list');
const emptyState = document.querySelector('#empty-state');
const counter = document.querySelector('#sample-count');
const filters = document.querySelector('#filters');

let samples = [];

fillSelect(filters.elements.sector, SECTORS, 'Todos los sectores');
fillSelect(filters.elements.status, STATUSES, 'Todos los estados');

const sampleForm = createSampleForm(document.querySelector('#sample-form'), {
  async onSubmit(id, data) {
    try {
      if (id) {
        await updateSample(id, data);
        showToast('Muestra actualizada.');
      } else {
        await createSample(data);
        showToast('Muestra registrada.');
      }
      await loadSamples();
      return true;
    } catch (error) {
      showToast(error.message, 'error');
      return false;
    }
  },
});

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

list.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const sample = samples.find((item) => item.id === button.closest('[data-id]').dataset.id);
  if (!sample) return;

  if (button.dataset.action === 'edit') {
    sampleForm.edit(sample);
    return;
  }
  if (!confirm(`¿Eliminar la muestra "${sample.title}"?`)) return;
  try {
    await deleteSample(sample.id);
    showToast('Muestra eliminada.');
    await loadSamples();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

filters.addEventListener('change', loadSamples);
filters.addEventListener('reset', () => setTimeout(loadSamples));

loadSamples();
