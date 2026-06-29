import * as THREE from 'three';

/**
 * BallBody — state for Newtonian integration on the table (X–Z plane).
 *
 * position, velocity (Vector2), omega (Vector3) for visual rotation.
 * Study coords: X = length, Z = width, Y = up.
 */
export class BallBody {
  constructor(x = 0, z = 0, vx = 0, vz = 0) {
    this.position = new THREE.Vector2(x, z);
    this.velocity = new THREE.Vector2(vx, vz);
    this.omega = new THREE.Vector3(0, 0, 0);

    this.number = 0;
    this.isCue = false;
    this.pocketed = false;
  }

  /** p' = p + v·t */
  integratePosition(dt) {
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
  }

  getSpeed() {
    return this.velocity.length();
  }

  isMoving() {
    const v = this.getSpeed();
    const w = this.omega.lengthSq();
    return v > 0.0008 || w > 0.003;
  }

  stop() {
    this.velocity.set(0, 0);
    this.omega.set(0, 0, 0);
  }
}
