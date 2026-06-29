import {
  TABLE_LENGTH,
  TABLE_WIDTH,
  BALL_RADIUS,
  RESTITUTION_RAIL,
} from '../utils/constants.js';

/**
 * walls.js — cushion bounce (elastic reflection with restitution).
 */
// hello
export const TABLE_BOUNDS = {
  minX: -TABLE_LENGTH / 2 + BALL_RADIUS,
  maxX: TABLE_LENGTH / 2 - BALL_RADIUS,
  minZ: -TABLE_WIDTH / 2 + BALL_RADIUS,
  maxZ: TABLE_WIDTH / 2 - BALL_RADIUS,
};

/**
 * @param {import('./BallBody.js').BallBody} body
 */
export function resolveWallCollisions(body, restitution = RESTITUTION_RAIL) {
  const pos = body.position;
  const vel = body.velocity;

  if (pos.x < TABLE_BOUNDS.minX) {
    pos.x = TABLE_BOUNDS.minX;
    if (vel.x < 0) vel.x = -restitution * vel.x;
  }

  if (pos.x > TABLE_BOUNDS.maxX) {
    pos.x = TABLE_BOUNDS.maxX;
    if (vel.x > 0) vel.x = -restitution * vel.x;
  }

  if (pos.y < TABLE_BOUNDS.minZ) {
    pos.y = TABLE_BOUNDS.minZ;
    if (vel.y < 0) vel.y = -restitution * vel.y;
  }

  if (pos.y > TABLE_BOUNDS.maxZ) {
    pos.y = TABLE_BOUNDS.maxZ;
    if (vel.y > 0) vel.y = -restitution * vel.y;
  }
}
