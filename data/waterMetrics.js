/**
 * Block 6: Global Data Center Water Benchmarks & Constants
 * All flow rates are in Liters per Second (L/s).
 */

export const WATER_METRICS = {
  // ~4.5 trillion liters/year total footprint (direct cooling + electricity generation water)
  totalFlowPerSec: 142_694,

  // ~900 billion liters/year direct on-site cooling evaporation/blowdown
  directFlowPerSec: 28_539,

  // Real-world reference volumes (in liters)
  equivalents: {
    olympicPoolLiters: 2_500_000, // Standard 50m x 25m x 2m Olympic swimming pool
    bathtubLiters: 150,
  },

  // Suggested beaker scales for interactive benchmark mode
  benchmarkScales: {
    tiny: 0.05,          // 50 mL (great for 1 AI prompt at 15 mL)
    bottle: 1.0,         // 1 Liter (great for 25 AI queries at 0.5 L)
    hyperscale: 10_000_000, // 10M Liters (great for 1.8M L hyperscale day & 5.4M L training)
  },
};
