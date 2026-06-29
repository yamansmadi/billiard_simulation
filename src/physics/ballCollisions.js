import { BALL_RADIUS } from '../utils/constants.js';

/**
 * ballCollisions.js — frictionless elastic 2D collisions (study, Chapter 3).
 *
 * Ball–ball friction neglected (smooth balls).
 * Normal/tangent decomposition via dot product:
 *   v'₁ₙ = [v₁ₙ(m₁-m₂) + 2m₂v₂ₙ] / (m₁+m₂)
 * Tangent components unchanged.
 * Overlap resolved by half-separation along normal.
 */

const R = BALL_RADIUS;
const DIAMETER = 2 * R;
const DIAMETER_SQ = DIAMETER * DIAMETER;
const MIN_DIST = 1e-8;

/**
 * @param {import('./BallBody.js').BallBody[]} activeBodies
 */
export function resolveBallCollisions(activeBodies) {
  const n = activeBodies.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      _resolvePair(activeBodies[i], activeBodies[j]);
    }
  }
}

function _resolvePair(a, b) {
  const dx = b.position.x - a.position.x;
  const dz = b.position.y - a.position.y;
  const distSq = dx * dx + dz * dz;

  if (distSq >= DIAMETER_SQ) return;

  const dist = Math.max(Math.sqrt(distSq), MIN_DIST);
  const nx = dx / dist;
  const nz = dz / dist;
  const tx = -nz;
  const tz = nx;

  // Overlap correction: each ball moves ½ΔX along normal
  const overlap = DIAMETER - dist;
  const half = overlap * 0.5;
  a.position.x -= nx * half;
  a.position.y -= nz * half;
  b.position.x += nx * half;
  b.position.y += nz * half;

  const m1 = 1;
  const m2 = 1;

  const v1x = a.velocity.x;
  const v1z = a.velocity.y;
  const v2x = b.velocity.x;
  const v2z = b.velocity.y;

  const v1n = v1x * nx + v1z * nz;
  const v1t = v1x * tx + v1z * tz;
  const v2n = v2x * nx + v2z * nz;
  const v2t = v2x * tx + v2z * tz;

  // Already separating along normal
  if (v2n - v1n > 0) return;

  // Elastic collision — study formulas (equal mass → swap normal components)
  const v1nNew = (v1n * (m1 - m2) + 2 * m2 * v2n) / (m1 + m2);
  const v2nNew = (v2n * (m2 - m1) + 2 * m1 * v1n) / (m1 + m2);

  a.velocity.x = v1nNew * nx + v1t * tx;
  a.velocity.y = v1nNew * nz + v1t * tz;
  b.velocity.x = v2nNew * nx + v2t * tx;
  b.velocity.y = v2nNew * nz + v2t * tz;

  // Ball–ball friction neglected: ω unchanged per study
}
