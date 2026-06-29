/**
 * main.js — STEP 10: Bootstrap only
 * ================================
 * Full simulation lives in PoolSimulation.js and submodules.
 */

import { PoolSimulation } from './PoolSimulation.js';

const container = document.getElementById('app');
if (!container) {
  throw new Error('Missing #app container');
}

const sim = new PoolSimulation(container);
sim.start();
//hamza dihna