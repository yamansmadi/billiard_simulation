import * as THREE from 'three';
import { BALL_RADIUS } from '../utils/constants.js';

const TIP_CLEARANCE = 0.004;

/**
 * CueStick — tapered billiard cue: leather tip, ferrule, maple shaft, wrap, butt.
 * Tip at local origin (+Z toward ball); cue extends backward (−Z).
 */
export class CueStick {
  constructor() {
    this.group = new THREE.Group();
    this.group.visible = false;

    const parts = [
      { len: 0.01, r0: 0.0038, r1: 0.004, color: 0x6b4a32, rough: 0.55 }, // leather tip
      { len: 0.014, r0: 0.004, r1: 0.0055, color: 0xf2ece0, rough: 0.35 }, // ferrule
      { len: 0.88, r0: 0.0055, r1: 0.009, color: 0xd4b88a, rough: 0.42 }, // maple shaft
      { len: 0.11, r0: 0.009, r1: 0.0095, color: 0x2a1f18, rough: 0.8 }, // linen wrap
      { len: 0.26, r0: 0.011, r1: 0.014, color: 0x3d2817, rough: 0.5 }, // ebony butt
      { len: 0.03, r0: 0.014, r1: 0.016, color: 0x1a120c, rough: 0.45 }, // bumper
    ];

    let z = 0;
    for (const part of parts) {
      const geo = new THREE.CylinderGeometry(part.r1, part.r0, part.len, 16);
      geo.rotateX(Math.PI / 2);
      geo.translate(0, 0, -z - part.len / 2);

      const mat = new THREE.MeshStandardMaterial({
        color: part.color,
        roughness: part.rough,
        metalness: 0.04,
      });
      this.group.add(new THREE.Mesh(geo, mat));
      z += part.len;
    }
  }

  addToScene(scene) {
    scene.add(this.group);
  }

  /**
   * Tip stays just behind the cue ball; butt pulls back with drag distance.
   */
  update(ballX, ballZ, pullX, pullZ, pullDistance) {
    const pullBack = Math.max(0, Math.min(pullDistance, 0.35));
    const tipDist = BALL_RADIUS + TIP_CLEARANCE + pullBack;

    this.group.position.set(
      ballX - pullX * tipDist,
      BALL_RADIUS + 0.006,
      ballZ - pullZ * tipDist
    );

    this.group.rotation.y = Math.atan2(pullX, pullZ);
    // Slight downward aim angle like a real stroke
    this.group.rotation.x = -0.04;
    this.group.visible = true;
  }

  hide() {
    this.group.visible = false;
  }
}
