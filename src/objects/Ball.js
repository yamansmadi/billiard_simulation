import * as THREE from 'three';
import { BALL_RADIUS } from '../utils/constants.js';
import { createBallTexture, createBallNumberDecal } from '../utils/ballTexture.js';

/**
 * Ball — visual sphere synced to BallBody (position + angular velocity).
 */
export class Ball {
  constructor(x = 0, z = 0, color = 0xf5f5f0, options = {}) {
    const { isStripe = false, number = 0 } = options;

    this.group = new THREE.Group();
    this._omega = new THREE.Vector3();
    this._axis = new THREE.Vector3();
    this._deltaQuat = new THREE.Quaternion();

    const geometry = new THREE.SphereGeometry(BALL_RADIUS, 36, 36);
    const material = new THREE.MeshStandardMaterial({
      map: createBallTexture(color, isStripe, number),
      roughness: 0.35,
      metalness: 0.15,
    });

    this.mesh = new THREE.Mesh(geometry, material);

    const numberDecal = createBallNumberDecal(number, color, isStripe);
    if (numberDecal) {
      this.mesh.add(numberDecal);
    }

    this.mesh.position.y = BALL_RADIUS;
    this.group.position.set(x, 0, z);
    this.group.add(this.mesh);
  }

  addToScene(scene) {
    scene.add(this.group);
  }

  syncFromBody(body, dt) {
    this.group.position.set(body.position.x, 0, body.position.y);

    this._omega.set(body.omega.x, body.omega.y, body.omega.z);
    const angle = this._omega.length() * dt;
    if (angle < 1e-9) return;

    this._axis.copy(this._omega).multiplyScalar(1 / this._omega.length());
    this._deltaQuat.setFromAxisAngle(this._axis, -angle);
    this.mesh.quaternion.premultiply(this._deltaQuat);
  }

  resetRotation() {
    this.mesh.quaternion.identity();
  }

  getPosition() {
    const p = this.group.position;
    return new THREE.Vector3(p.x, BALL_RADIUS, p.z);
  }
}
