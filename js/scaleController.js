/**
 * Block 11: Dynamic Scale & Beaker Graduation Controller
 * Updates etched glass tick marks and formats volume units cleanly.
 */

export function formatVolume(liters) {
  if (liters === 0) return { value: '0', unit: 'LITERS' };
  if (liters < 1) {
    return {
      value: (liters * 1000).toFixed(1),
      unit: 'MILLILITERS (mL)',
    };
  }
  if (liters < 1_000_000) {
    return {
      value: Math.round(liters).toLocaleString('en-US'),
      unit: 'LITERS',
    };
  }
  if (liters < 1_000_000_000) {
    return {
      value: (liters / 1_000_000).toFixed(2),
      unit: 'MILLION LITERS',
    };
  }
  return {
    value: (liters / 1_000_000_000).toFixed(3),
    unit: 'BILLION LITERS',
  };
}

function formatTickLabel(liters) {
  if (liters < 1) return `${Math.round(liters * 1000)} mL`;
  if (liters >= 1_000_000) return `${+(liters / 1_000_000).toFixed(2)}M L`;
  if (liters >= 1_000) return `${+(liters / 1_000).toFixed(1)}K L`;
  return `${+liters.toFixed(2)} L`;
}

/**
 * Rebuilds the etched graduation lines on the beaker glass overlay.
 * @param {HTMLElement} listEl - The <ul id="graduation-marks"> element
 * @param {HTMLElement} labelEl - The <span id="beaker-capacity-label"> element
 * @param {number} maxCapacityLiters - Current maximum capacity of the beaker
 */
export function updateBeakerGraduations(listEl, labelEl, maxCapacityLiters) {
  labelEl.textContent = `MAX: ${formatTickLabel(maxCapacityLiters)}`;
  listEl.innerHTML = '';

  const steps = 10; // 10% increments from 10% to 100%
  for (let i = 1; i <= steps; i++) {
    const ratio = i / steps;
    const stepLiters = maxCapacityLiters * ratio;
    const isMajor = i % 2 === 0;

    const li = document.createElement('li');
    li.className = isMajor ? 'major' : 'minor';
    if (isMajor) {
      li.textContent = formatTickLabel(stepLiters);
    }
    listEl.appendChild(li);
  }
}
