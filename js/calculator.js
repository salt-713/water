/**
 * Block 9: Water Flow & Volume Calculator
 */
import { WATER_METRICS } from '../data/waterMetrics.js';

export function isBeakerFull(state) {
  return (
    state.maxCapacityLiters > 0 &&
    state.cumulativeLiters >= state.maxCapacityLiters
  );
}

export function getActiveFlowPerSec(state) {
  if (isBeakerFull(state)) return 0;

  if (state.mode === 'live') {
    return state.scope === 'total'
      ? WATER_METRICS.totalFlowPerSec
      : WATER_METRICS.directFlowPerSec;
  }

  // Interactive mode only pours while a benchmark burst is active
  return state.burstRemainingLiters > 0 ? state.burstFlowPerSec : 0;
}

export function stepSimulation(state, deltaSeconds) {
  if (deltaSeconds <= 0 || isBeakerFull(state)) return;

  if (state.mode === 'live') {
    const flow = getActiveFlowPerSec(state);
    state.cumulativeLiters = Math.min(
      state.maxCapacityLiters,
      state.cumulativeLiters + flow * deltaSeconds
    );
  } else if (state.mode === 'interactive' && state.burstRemainingLiters > 0) {
    const remainingCapacity = Math.max(
      0,
      state.maxCapacityLiters - state.cumulativeLiters
    );
    const pourAmount = Math.min(
      state.burstRemainingLiters,
      state.burstFlowPerSec * deltaSeconds,
      remainingCapacity
    );
    state.cumulativeLiters += pourAmount;
    state.burstRemainingLiters -= pourAmount;

    if (state.burstRemainingLiters <= 0.00001 || isBeakerFull(state)) {
      state.burstRemainingLiters = 0;
      state.burstFlowPerSec = 0;
    }
  }
}

export function getBeakerFillRatio(state) {
  if (state.maxCapacityLiters <= 0) return 0;
  return Math.max(0, Math.min(1, state.cumulativeLiters / state.maxCapacityLiters));
}

export function getFlowIntensity(state) {
  if (isBeakerFull(state)) return 0;
  const flow = getActiveFlowPerSec(state);
  if (flow <= 0) return 0;

  // Normalize flow visually relative to capacity so big/small scales look natural
  const fillRatePerSec = flow / state.maxCapacityLiters;
  return Math.max(0.18, Math.min(1, fillRatePerSec * 12));
}

export function getPoolEquivalents(liters) {
  return liters / WATER_METRICS.equivalents.olympicPoolLiters;
}
