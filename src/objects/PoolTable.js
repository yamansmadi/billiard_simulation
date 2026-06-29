import * as THREE from 'three';
import {
  TABLE_LENGTH,
  TABLE_WIDTH,
  RAIL_WIDTH,
  RAIL_HEIGHT,
  FELT_HEIGHT,
  SLATE_HEIGHT,
  CABINET_HEIGHT,
  CABINET_OVERHANG,
  POCKET_RADIUS,
} from '../utils/constants.js';
import { POCKETS } from '../utils/pocketPositions.js';

/**
 * PoolTable — 9-foot table with slate bed, cabinet, cushions, and pockets.
 * Origin: center of playing surface (felt top at y = 0).
 */
export class PoolTable {
  constructor() {
    this.group = new THREE.Group();
    this._buildCabinet();
    this._buildSlate();
    this._buildPocketWells();
    this._buildFelt();
    this._buildRails();
    this._buildLegs();
  }

  _buildCabinet() {
    const cabinetLength = TABLE_LENGTH + CABINET_OVERHANG * 2;
    const cabinetWidth = TABLE_WIDTH + CABINET_OVERHANG * 2;
    const topY = -FELT_HEIGHT - SLATE_HEIGHT;

    const cabinetGeo = new THREE.BoxGeometry(
      cabinetLength,
      CABINET_HEIGHT,
      cabinetWidth
    );
    const cabinetMat = new THREE.MeshStandardMaterial({
      color: 0x4a3020,
      roughness: 0.7,
      metalness: 0.05,
    });
    const cabinet = new THREE.Mesh(cabinetGeo, cabinetMat);
    cabinet.position.y = topY - CABINET_HEIGHT / 2;
    this.group.add(cabinet);

    const apronMat = new THREE.MeshStandardMaterial({
      color: 0x6b4423,
      roughness: 0.55,
      metalness: 0.08,
    });
    const apronHeight = 0.035;
    const apronGeo = new THREE.BoxGeometry(
      cabinetLength,
      apronHeight,
      cabinetWidth
    );
    const apron = new THREE.Mesh(apronGeo, apronMat);
    apron.position.y = topY - apronHeight / 2;
    this.group.add(apron);
  }

  _buildSlate() {
    const slateGeo = new THREE.BoxGeometry(TABLE_LENGTH, SLATE_HEIGHT, TABLE_WIDTH);
    const slateMat = new THREE.MeshStandardMaterial({
      color: 0x3a3f44,
      roughness: 0.85,
      metalness: 0.1,
    });
    const slate = new THREE.Mesh(slateGeo, slateMat);
    slate.position.y = -FELT_HEIGHT - SLATE_HEIGHT / 2;
    this.group.add(slate);
  }

  /** Pocket wells recessed below felt — no geometry at the playing surface. */
  _buildPocketWells() {
    const wellDepth = SLATE_HEIGHT + 0.1;
    const wellGeo = new THREE.CylinderGeometry(
      POCKET_RADIUS * 0.88,
      POCKET_RADIUS * 0.94,
      wellDepth,
      28
    );
    const wellMat = new THREE.MeshStandardMaterial({
      color: 0x050505,
      roughness: 1,
      metalness: 0,
    });

    for (const { x, z } of POCKETS) {
      const well = new THREE.Mesh(wellGeo, wellMat);
      well.position.set(x, -FELT_HEIGHT - wellDepth / 2 - 0.002, z);
      this.group.add(well);
    }
  }

  _buildFelt() {
    const feltGeo = new THREE.BoxGeometry(TABLE_LENGTH, FELT_HEIGHT, TABLE_WIDTH);
    const feltMat = new THREE.MeshStandardMaterial({
      color: 0x1a6b3a,
      roughness: 0.9,
      metalness: 0.02,
    });
    const felt = new THREE.Mesh(feltGeo, feltMat);
    felt.position.y = -FELT_HEIGHT / 2;
    this.group.add(felt);

    // Dark pocket marks painted into the felt (same depth, no overlay plane)
    const markGeo = new THREE.CircleGeometry(POCKET_RADIUS * 0.9, 28);
    const markMat = new THREE.MeshStandardMaterial({
      color: 0x0d3d22,
      roughness: 0.95,
      metalness: 0,
    });

    for (const { x, z } of POCKETS) {
      const mark = new THREE.Mesh(markGeo, markMat);
      mark.rotation.x = -Math.PI / 2;
      mark.position.set(x, 0.0001, z);
      this.group.add(mark);
    }
  }

  _buildRails() {
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x5c3d2e,
      roughness: 0.55,
      metalness: 0.1,
    });
    const cushionMat = new THREE.MeshStandardMaterial({
      color: 0x2d8a52,
      roughness: 0.75,
      metalness: 0.02,
    });

    const halfLength = TABLE_LENGTH / 2 + RAIL_WIDTH / 2;
    const halfWidth = TABLE_WIDTH / 2 + RAIL_WIDTH / 2;
    const railY = RAIL_HEIGHT / 2;
    const cushionHeight = 0.014;
    const cushionY = cushionHeight / 2 + 0.001;

    const longRailGeo = new THREE.BoxGeometry(
      TABLE_LENGTH + RAIL_WIDTH * 2,
      RAIL_HEIGHT,
      RAIL_WIDTH
    );
    const longCushionGeo = new THREE.BoxGeometry(
      TABLE_LENGTH + RAIL_WIDTH * 0.4,
      cushionHeight,
      RAIL_WIDTH * 0.55
    );

    const railNorth = new THREE.Mesh(longRailGeo, woodMat);
    railNorth.position.set(0, railY, -halfWidth);
    const cushionNorth = new THREE.Mesh(longCushionGeo, cushionMat);
    cushionNorth.position.set(0, cushionY, -halfWidth + RAIL_WIDTH * 0.18);

    const railSouth = railNorth.clone();
    railSouth.position.z = halfWidth;
    const cushionSouth = cushionNorth.clone();
    cushionSouth.position.z = halfWidth - RAIL_WIDTH * 0.18;

    const shortRailGeo = new THREE.BoxGeometry(RAIL_WIDTH, RAIL_HEIGHT, TABLE_WIDTH);
    const shortCushionGeo = new THREE.BoxGeometry(
      RAIL_WIDTH * 0.55,
      cushionHeight,
      TABLE_WIDTH
    );

    const railWest = new THREE.Mesh(shortRailGeo, woodMat);
    railWest.position.set(-halfLength, railY, 0);
    const cushionWest = new THREE.Mesh(shortCushionGeo, cushionMat);
    cushionWest.position.set(-halfLength + RAIL_WIDTH * 0.18, cushionY, 0);

    const railEast = railWest.clone();
    railEast.position.x = halfLength;
    const cushionEast = cushionWest.clone();
    cushionEast.position.x = halfLength - RAIL_WIDTH * 0.18;

    this.group.add(
      railNorth,
      railSouth,
      railWest,
      railEast,
      cushionNorth,
      cushionSouth,
      cushionWest,
      cushionEast
    );
  }

  _buildLegs() {
    const legMat = new THREE.MeshStandardMaterial({
      color: 0x3d2817,
      roughness: 0.65,
    });
    const legHeight = 0.72;
    const legGeo = new THREE.CylinderGeometry(0.055, 0.065, legHeight, 14);
    const cabinetBottom = -FELT_HEIGHT - SLATE_HEIGHT - CABINET_HEIGHT;

    const offsets = [
      [TABLE_LENGTH / 2 + CABINET_OVERHANG * 0.55, TABLE_WIDTH / 2 + CABINET_OVERHANG * 0.55],
      [TABLE_LENGTH / 2 + CABINET_OVERHANG * 0.55, -TABLE_WIDTH / 2 - CABINET_OVERHANG * 0.55],
      [-TABLE_LENGTH / 2 - CABINET_OVERHANG * 0.55, TABLE_WIDTH / 2 + CABINET_OVERHANG * 0.55],
      [-TABLE_LENGTH / 2 - CABINET_OVERHANG * 0.55, -TABLE_WIDTH / 2 - CABINET_OVERHANG * 0.55],
    ];

    for (const [x, z] of offsets) {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(x, cabinetBottom - legHeight / 2, z);
      this.group.add(leg);
    }
  }

  addToScene(scene) {
    scene.add(this.group);
  }
}
