/**
 * Block 9: Water Flow & Volume Calculator
 */
import { WATER_METRICS } from '../data/waterMetrics.js';

export function getActiveFlowPerSec(state) {
  if (state.mode === 'live') {
    return state.scope === 'total'
      ? WATER_METRICS.totalFlowPerSec
      : WATER_METRICS.directFlowPerSec;
  }

  // Interactive mode only pours while a benchmark burst is active
  return state.burstRemainingLiters > 0 ? state.burstFlowPerSec : 0;
}

export function stepSimulation(state, deltaSeconds) {
  if (deltaSeconds <= 0) return;

  if (state.mode === 'live') {
    const flow = getActiveFlowPerSec(state);
    state.cumulativeLiters += flow * deltaSeconds;
  } else if (state.mode === 'interactive' && state.burstRemainingLiters > 0) {
    const pourAmount = Math.min(
      state.burstRemainingLiters,
      state.burstFlowPerSec * deltaSeconds
    );
    state.cumulativeLiters += pourAmount;
    state.burstRemainingLiters -= pourAmount;

    if (state.burstRemainingLiters <= 0.00001) {
      state.burstRemainingLiters = 0;
      state.burstFlowPerSec = 0;
    }
  }
}

export function getBeakerFillRatio(state) {
  if (state.maxCapacityLiters <= 0) return 0;
  // Loop visually at 100% so long sessions stay engaging
  const remainder = state.cumulativeLiters % state.maxCapacityLiters;
  return state.cumulativeLiters > 0 && remainder === 0
    ? 1
    : remainder / state.maxCapacityLiters;
}

export function getFlowIntensity(state) {
  const flow = getActiveFlowPerSec(state);
  if (flow <= 0) return 0;

  // Normalize flow visually relative to capacity so big/small scales look natural
  const fillRatePerSec = flow / state.maxCapacityLiters;
  return Math.max(0.18, Math.min(1, fillRatePerSec * 12));
}

export function getPoolEquivalents(liters) {
  return liters / WATER_METRICS.equivalents.olympicPoolLiters;
}
