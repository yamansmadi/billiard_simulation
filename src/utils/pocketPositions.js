import { TABLE_LENGTH, TABLE_WIDTH, POCKET_RADIUS } from './constants.js';

/**
 * pocketPositions.js — STEP 8: Six regulation pocket locations
 * ============================================================
 * Corners at playing-surface corners; side pockets mid-length on long rails.
 *
 * Coordinates match physics: x along table length, z along width.
 */

const halfL = TABLE_LENGTH / 2;
const halfW = TABLE_WIDTH / 2;

/** @type {{ x: number, z: number, name: string }[]} */
export const POCKETS = [
  { x: -halfL, z: -halfW, name: 'head-left' },
  { x: -halfL, z: halfW, name: 'head-right' },
  { x: halfL, z: -halfW, name: 'foot-left' },
  { x: halfL, z: halfW, name: 'foot-right' },
  { x: 0, z: -halfW, name: 'side-north' },
  { x: 0, z: halfW, name: 'side-south' },
];

/** Re-export for pocket tests (defined in constants.js) */
export { POCKET_RADIUS };
