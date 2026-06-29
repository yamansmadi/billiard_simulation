import { applyTableMotion } from './ballMotion.js';
import { resolveWallCollisions } from './walls.js';
import { resolveBallCollisions } from './ballCollisions.js';
import { checkPocket, respawnCueBall, syncPocketedVisual } from './pockets.js';
import {
  KINETIC_FRICTION,
  ROLLING_FRICTION,
  RESTITUTION_RAIL,
  PHYSICS_SUBSTEP,
  MAX_PHYSICS_DT,
} from '../utils/constants.js';

/**
 * PhysicsEngine — Newtonian loop per billiards study:
 *   Forces → acceleration → velocity → position
 */
export class PhysicsEngine {
  constructor(options = {}) {
    this.kineticFriction = options.kineticFriction ?? KINETIC_FRICTION;
    this.rollingFriction = options.rollingFriction ?? ROLLING_FRICTION;
    this.railRestitution = options.railRestitution ?? RESTITUTION_RAIL;

    /** @type {{ body: import('./BallBody.js').BallBody, ball: import('../objects/Ball.js').Ball }[]} */
    this.entries = [];
    this._activeBodies = [];
    this.pocketedBallNumbers = [];
  }

  register(body, ball) {
    this.entries.push({ body, ball });
  }

  update(dt) {
    dt = Math.min(dt, MAX_PHYSICS_DT);

    let remaining = dt;
    while (remaining > 1e-8) {
      const step = Math.min(PHYSICS_SUBSTEP, remaining);
      this._substep(step);
      remaining -= step;
    }

    for (const { body, ball } of this.entries) {
      syncPocketedVisual(ball, body, dt);
    }
  }

  _substep(dt) {
    this._fillActiveBodies();

    // 1. Forces → v' = v + a·t
    for (const body of this._activeBodies) {
      applyTableMotion(body, dt, this.kineticFriction, this.rollingFriction);
    }

    // 2. p' = p + v·t
    for (const body of this._activeBodies) {
      body.integratePosition(dt);
    }

    // 3. Collisions + overlap fix
    resolveBallCollisions(this._activeBodies);

    for (const { body, ball } of this.entries) {
      if (body.pocketed) continue;

      const newlyPocketed = checkPocket(body);
      if (newlyPocketed) {
        if (body.isCue) {
          respawnCueBall(body);
          ball.resetRotation();
        } else {
          this.pocketedBallNumbers.push(body.number);
        }
      }

      if (!body.pocketed) {
        resolveWallCollisions(body, this.railRestitution);
      }
    }
  }

  _fillActiveBodies() {
    this._activeBodies.length = 0;
    for (const { body } of this.entries) {
      if (!body.pocketed) this._activeBodies.push(body);
    }
  }

  getPocketedObjectBallCount() {
    return this.pocketedBallNumbers.length;
  }

  getPocketedBallNumbers() {
    return this.pocketedBallNumbers;
  }
}
