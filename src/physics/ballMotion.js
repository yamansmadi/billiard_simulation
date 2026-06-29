import {
  BALL_RADIUS,
  GRAVITY,
  KINETIC_FRICTION,
  ROLLING_FRICTION,
  SPEED_STOP_THRESHOLD,
  ROLL_MATCH_EPS,
} from '../utils/constants.js';

const R = BALL_RADIUS;
const ALPHA_K = 2.5 * GRAVITY / R;

const _vHat = { x: 0, z: 0 };
const _rollAxis = { x: 0, z: 0 };

/**
 * @param {import('./BallBody.js').BallBody} body
 * @param {number} dt
 */
export function applyTableMotion(
  body,
  dt,
  muK = KINETIC_FRICTION,
  muR = ROLLING_FRICTION
) {
  const vx = body.velocity.x;
  const vz = body.velocity.y;
  const speed = Math.hypot(vx, vz);

  if (speed < SPEED_STOP_THRESHOLD) {
    _decaySpinInPlace(body, dt);
    if (!body.isMoving()) body.stop();
    return;
  }

  _vHat.x = vx / speed;
  _vHat.z = vz / speed;

  // Roll axis perpendicular to velocity in XZ (rotation axis is horizontal)
  _rollAxis.x = -_vHat.z;
  _rollAxis.z = _vHat.x;

  const rollRate = speed / R;
  const currentRoll =
    body.omega.x * _rollAxis.x + body.omega.z * _rollAxis.z;
  const rollError = rollRate - currentRoll;
  const isRolling = Math.abs(rollError) < ROLL_MATCH_EPS;

  const mu = isRolling ? muR : muK;

  // Linear: a = -μ·g·v̂
  const accel = mu * GRAVITY;
  body.velocity.x -= accel * _vHat.x * dt;
  body.velocity.y -= accel * _vHat.z * dt;

  if (isRolling) {
    // Pure rolling: ω locked to v/r
    body.omega.x = _rollAxis.x * rollRate;
    body.omega.z = _rollAxis.z * rollRate;
  } else {
    // Sliding: τ = μ·m·g·r  →  build spin toward v/r
    const alpha = ALPHA_K * muK * dt;
    const delta =
      Math.sign(rollError) * Math.min(Math.abs(rollError), alpha);
    body.omega.x += _rollAxis.x * delta;
    body.omega.z += _rollAxis.z * delta;
  }

  _decayVerticalSpin(body, dt);
}

function _decayVerticalSpin(body, dt) {
  const damp = Math.max(0, 1 - 1.5 * dt);
  body.omega.y *= damp;
}

function _decaySpinInPlace(body, dt) {
  const damp = Math.max(0, 1 - 2.5 * dt);
  body.omega.x *= damp;
  body.omega.y *= damp;
  body.omega.z *= damp;
}
