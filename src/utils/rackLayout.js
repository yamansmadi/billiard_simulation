import { BALL_RADIUS, TABLE_LENGTH } from './constants.js';

/**
 * rackLayout.js — STEP 6: Triangle rack positions (15 object balls)
 * =================================================================
 * Balls touch when center distance = 2r.
 *
 *   Row spacing (along table length X):  √3 · r   (equilateral triangle height)
 *   Ball spacing within a row (Z):     2 · r
 *
 * Apex of triangle points toward the foot rail (+X).
 */

/** Center-to-center distance along X between rack rows */
export const RACK_ROW_SPACING = BALL_RADIUS * Math.sqrt(3);

/** Center-to-center distance along Z within one row */
export const RACK_COL_SPACING = 2 * BALL_RADIUS;

/** Foot-side apex X (standard 8-ball: rack on foot spot area) */
export const RACK_APEX_X = TABLE_LENGTH * 0.22;

/** Rack centered on table width */
export const RACK_APEX_Z = 0;

/** Cue ball X on head string side */
export const CUE_BALL_X = -TABLE_LENGTH * 0.25;

/**
 * Generate 15 positions in a triangular rack (rows 1..5).
 * @returns {{ x: number, z: number, row: number, slot: number }[]}
 */
export function getTriangleRackPositions(
  apexX = RACK_APEX_X,
  apexZ = RACK_APEX_Z
) {
  const positions = [];

  for (let row = 0; row < 5; row++) {
    for (let slot = 0; slot <= row; slot++) {
      positions.push({
        x: apexX + row * RACK_ROW_SPACING,
        z: apexZ + (slot - row / 2) * RACK_COL_SPACING,
        row,
        slot,
      });
    }
  }

  return positions;
}

/**
 * Map rack slot → ball number 1–15 (8-ball in center of third row).
 * Row 2 has 3 balls; center slot (index 1) is the 8-ball.
 */
export function assignBallNumbers(rackPositions) {
  // Order balls in rack order, then assign numbers 1-15 with 8 in center slot
  const numbers = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15];
  let numIndex = 0;

  return rackPositions.map((pos) => {
    let number;
    if (pos.row === 2 && pos.slot === 1) {
      number = 8;
    } else {
      number = numbers[numIndex++];
    }
    return { ...pos, number };
  });
}
