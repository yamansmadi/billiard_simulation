import { POCKETS, POCKET_RADIUS } from '../utils/pocketPositions.js';
import { CUE_BALL_X, RACK_APEX_Z } from '../utils/rackLayout.js';

export function checkPocket(body) {
  if (body.pocketed) return false;

  const px = body.position.x;
  const pz = body.position.y;
  const rSq = POCKET_RADIUS * POCKET_RADIUS;

  for (const pocket of POCKETS) {
    const dx = px - pocket.x;
    const dz = pz - pocket.z;
    if (dx * dx + dz * dz < rSq) {
      _pocketBall(body);
      return true;
    }
  }
  return false;
}

function _pocketBall(body) {
  body.pocketed = true;
  body.stop();
}

export function respawnCueBall(body) {
  body.pocketed = false;
  body.position.set(CUE_BALL_X, RACK_APEX_Z);
  body.stop();
}

export function syncPocketedVisual(ball, body, dt) {
  if (body.pocketed) {
    ball.group.visible = false;
    return;
  }
  ball.group.visible = true;
  ball.syncFromBody(body, dt);
}
