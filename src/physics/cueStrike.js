import {
  BALL_MASS,
  BALL_MOMENT_INERTIA,
} from '../utils/constants.js';

/**
 * cueStrike.js — cue force impulse + torque τ = F·h (study, Torque section).
 *
 * h = hit offset perpendicular to shot → initial spin.
 * Center hit (h = 0) → ball slides, friction converts to roll.
 */
export function applyCueStrike(body, impulseX, impulseZ, hitOffset) {
  const jMag = Math.hypot(impulseX, impulseZ);
  if (jMag < 1e-6) return;

  // v' = v + J/m
  body.velocity.x += impulseX / BALL_MASS;
  body.velocity.y += impulseZ / BALL_MASS;

  const dx = impulseX / jMag;
  const dz = impulseZ / jMag;
  const perpX = -dz;
  const perpZ = dx;

  // h: offset perpendicular to shot (top/back spin analogue)
  const h = hitOffset.x * perpX + hitOffset.y * perpZ;

  // τ = F·h  →  Δω = τ/I = J·h/I  (impulse J substitutes F·Δt)
  const dRoll = (jMag * h) / BALL_MOMENT_INERTIA;
  body.omega.x += perpX * dRoll;
  body.omega.z += perpZ * dRoll;

  // Side offset along shot → ω about vertical axis
  const sideH = hitOffset.x * dx + hitOffset.y * dz;
  body.omega.y += (jMag * sideH) / BALL_MOMENT_INERTIA;
}
