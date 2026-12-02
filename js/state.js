/**
 * Block 8: Centralized Application State
 */
export const appState = {
  mode: 'live',            // 'live' | 'interactive'
  scope: 'total',          // 'total' | 'direct'
  maxCapacityLiters: 1_000_000,

  // Cumulative liters poured in current session/mode
  cumulativeLiters: 0,

  // Transient burst flow added by interactive benchmark buttons
  burstRemainingLiters: 0,
  burstFlowPerSec: 0,
  activePresetName: '',
};

const listeners = new Set();

export function subscribeState(fn) {
  listeners.add(fn);
}

export function setState(patch) {
  Object.assign(appState, patch);
  for (const fn of listeners) {
    fn(appState);
  }
}

export function drainChamber() {
  appState.cumulativeLiters = 0;
  appState.burstRemainingLiters = 0;
  appState.burstFlowPerSec = 0;
  appState.activePresetName = '';
  for (const fn of listeners) {
    fn(appState);
  }
}
