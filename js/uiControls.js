/**
 * Block 12: UI Controls & Readout Synchronizer
 */
import { WATER_METRICS } from '../data/waterMetrics.js';
import { appState, setState, drainChamber } from './state.js';
import { formatVolume, updateBeakerGraduations } from './scaleController.js';
import { getActiveFlowPerSec, getPoolEquivalents } from './calculator.js';

export function initUIControls(onScaleChange) {
  const els = {
    liveCounter: document.getElementById('live-liters-counter'),
    liveUnit: document.getElementById('live-liters-unit'),
    eyebrow: document.getElementById('readout-eyebrow'),
    eqValue: document.getElementById('equivalent-value'),
    flowTag: document.getElementById('flow-rate-tag'),
    chamberReadout: document.getElementById('current-volume-readout'),
    gradList: document.getElementById('graduation-marks'),
    capLabel: document.getElementById('beaker-capacity-label'),
    liveControls: document.getElementById('live-controls'),
    interactiveControls: document.getElementById('interactive-controls'),
    btnDrain: document.getElementById('btn-drain'),
    btnMethodology: document.getElementById('btn-methodology'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    modal: document.getElementById('methodology-modal'),
  };

  // Mode toggle (Live vs Interactive Benchmark)
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const mode = btn.dataset.mode;
      els.liveControls.classList.toggle('hidden', mode !== 'live');
      els.interactiveControls.classList.toggle('hidden', mode !== 'interactive');

      // Pick an appropriate default beaker scale when switching to interactive
      const nextCapacity =
        mode === 'interactive' ? WATER_METRICS.benchmarkScales.tiny : 1_000_000;

      setState({
        mode,
        cumulativeLiters: 0,
        burstRemainingLiters: 0,
        burstFlowPerSec: 0,
        maxCapacityLiters: nextCapacity,
      });

      syncScaleButtons(nextCapacity);
      updateBeakerGraduations(els.gradList, els.capLabel, nextCapacity);
      if (onScaleChange) onScaleChange(nextCapacity);
    });
  });

  // Scope toggle (Total vs Direct)
  document.querySelectorAll('[data-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-scope]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      setState({ scope: btn.dataset.scope });
    });
  });

  // Capacity scale toggle
  document.querySelectorAll('[data-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCapacity = Number(btn.dataset.scale);
      syncScaleButtons(nextCapacity);
      setState({ maxCapacityLiters: nextCapacity });
      updateBeakerGraduations(els.gradList, els.capLabel, nextCapacity);
      if (onScaleChange) onScaleChange(nextCapacity);
    });
  });

  // Benchmark workload preset buttons
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const liters = Number(btn.dataset.liters);
      const name = btn.dataset.name;

      // Choose a readable beaker scale for the clicked workload
      let scale = WATER_METRICS.benchmarkScales.tiny;
      if (liters >= 1_000_000) {
        scale = WATER_METRICS.benchmarkScales.hyperscale;
      } else if (liters >= 0.1) {
        scale = WATER_METRICS.benchmarkScales.bottle;
      }

      // Pour over ~2.2 seconds for smooth visual impact
      const pourDurationSec = 2.2;
      syncScaleButtons(scale);
      updateBeakerGraduations(els.gradList, els.capLabel, scale);

      setState({
        maxCapacityLiters: scale,
        burstRemainingLiters: appState.burstRemainingLiters + liters,
        burstFlowPerSec: liters / pourDurationSec,
        activePresetName: name,
      });
    });
  });

  // Drain beaker button
  els.btnDrain.addEventListener('click', () => {
    drainChamber();
  });

  // Methodology modal
  els.btnMethodology.addEventListener('click', () => els.modal.showModal());
  els.btnCloseModal.addEventListener('click', () => els.modal.close());
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) els.modal.close();
  });

  // Initial graduation marks
  updateBeakerGraduations(els.gradList, els.capLabel, appState.maxCapacityLiters);

  return function updateReadouts(state) {
    const formatted = formatVolume(state.cumulativeLiters);
    els.liveCounter.textContent = formatted.value;
    els.liveUnit.textContent = formatted.unit;

    const chamberFormatted = formatVolume(state.cumulativeLiters);
    els.chamberReadout.textContent = `${chamberFormatted.value} ${chamberFormatted.unit}`;

    const flow = getActiveFlowPerSec(state);
    const flowFormatted = formatVolume(flow);
    els.flowTag.textContent =
      flow > 0 ? `${flowFormatted.value} L / sec` : '0 L / sec (Idle)';

    const pools = getPoolEquivalents(state.cumulativeLiters);
    els.eqValue.textContent =
      pools < 0.01 ? pools.toExponential(2) : pools.toFixed(2);

    if (state.mode === 'live') {
      els.eyebrow.textContent =
        state.scope === 'total'
          ? 'GLOBAL TOTAL FOOTPRINT (SESSION)'
          : 'DIRECT COOLING EVAPORATION (SESSION)';
    } else {
      els.eyebrow.textContent = state.activePresetName
        ? `WORKLOAD POUR: ${state.activePresetName.toUpperCase()}`
        : 'INTERACTIVE WORKLOAD BENCHMARK';
    }
  };
}

function syncScaleButtons(capacity) {
  document.querySelectorAll('[data-scale]').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.scale) === capacity);
  });
}
