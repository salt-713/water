/**
 * Block 7: Main Application Entry Point
 */
import { appState } from './state.js';
import { BeakerRenderer } from './beakerRenderer.js';
import {
  stepSimulation,
  getBeakerFillRatio,
  getFlowIntensity,
} from './calculator.js';
import { initUIControls } from './uiControls.js';

function boot() {
  const canvas = document.getElementById('beaker-canvas');
  const renderer = new BeakerRenderer(canvas);
  const updateReadouts = initUIControls();

  let lastTimestamp = performance.now();

  function frame(now) {
    const deltaSeconds = Math.min(0.1, (now - lastTimestamp) / 1000);
    lastTimestamp = now;

    stepSimulation(appState, deltaSeconds);

    const fillRatio = getBeakerFillRatio(appState);
    const flowIntensity = getFlowIntensity(appState);

    renderer.render(fillRatio, flowIntensity);
    updateReadouts(appState);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', boot);
