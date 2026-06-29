import * as THREE from 'three';
import { SceneView } from './core/SceneView.js';
import { PoolTable } from './objects/PoolTable.js';
import { BallRack } from './objects/BallRack.js';
import { createAimLine } from './objects/AimLine.js';
import { CueStick } from './objects/CueStick.js';
import { PhysicsEngine } from './physics/PhysicsEngine.js';
import { CueInput } from './input/CueInput.js';
import { isStripeBall, isSolidBall } from './utils/ballColors.js';

/**
 * PoolSimulation — top-level app: scene + physics + input + loop.
 */
export class PoolSimulation {
  /**
   * @param {HTMLElement} container - #app element
   */
constructor(container) {
  this.view = new SceneView(container);
  this.physics = new PhysicsEngine();
  this.clock = new THREE.Clock();

  const table = new PoolTable();
  table.addToScene(this.view.scene);

  this.rack = new BallRack(this.view.scene, this.physics);

  // تصحيح: تخزين الخط في الكلاس واستخدامه بـ this
  this.aimLine = createAimLine();
  this.view.scene.add(this.aimLine); 

  const cueStick = new CueStick();
  cueStick.addToScene(this.view.scene);

  this.cueInput = new CueInput({
    domElement: this.view.renderer.domElement,
    camera: this.view.camera,
    controls: this.view.controls,
    body: this.rack.cueBallBody,
    aimLine: this.aimLine, // تمرير المتغير الصحيح
    cueStick,
  });

  this.pocketedHud = document.getElementById('pocketed-count');
  this.pocketedStripes = document.getElementById('pocketed-stripes');
  this.pocketedSolids = document.getElementById('pocketed-solids');
  this._lastPocketedLen = 0;
  this._tick = this._tick.bind(this);
}

  start() {
    this._tick();
  }

  _tick() {
    requestAnimationFrame(this._tick);

    const dt = this.clock.getDelta();
    this.physics.update(dt);
    this._updateHud();
    this.view.render();
  }

  _updateHud() {
    if (this.pocketedHud) {
      const n = this.physics.getPocketedObjectBallCount();
      this.pocketedHud.textContent = `Pocketed: ${n} / 15`;
    }

    const numbers = this.physics.getPocketedBallNumbers();
    if (numbers.length === this._lastPocketedLen) return;
    this._lastPocketedLen = numbers.length;

    this._fillPocketList(this.pocketedStripes, numbers.filter(isStripeBall));
    this._fillPocketList(this.pocketedSolids, numbers.filter(isSolidBall));
  }

  _fillPocketList(listEl, numbers) {
    if (!listEl) return;

    listEl.replaceChildren();
    for (const num of numbers) {
      const item = document.createElement('li');
      item.className = 'pocketed-ball';
      if (isStripeBall(num)) item.classList.add('is-stripe');
      item.dataset.number = String(num);
      item.title = `Ball ${num}`;
      item.textContent = String(num);
      listEl.appendChild(item);
    }
  }
}
