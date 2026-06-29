import * as THREE from 'three';
import { applyCueStrike } from '../physics/cueStrike.js';
import { pickTablePoint } from '../utils/tablePick.js';
import {
  BALL_RADIUS,
  CUE_MAX_PULL_DISTANCE,
  CUE_MAX_IMPULSE,
  CUE_MIN_IMPULSE,
} from '../utils/constants.js';

/**
 * CueInput — drag-back on the felt to strike (like pulling the cue).
 */
export class CueInput {
  /**
   * @param {object} options
   * @param {HTMLElement} options.domElement
   * @param {THREE.Camera} options.camera
   * @param {import('three/addons/controls/OrbitControls.js').OrbitControls} options.controls
   * @param {import('../physics/BallBody.js').BallBody} options.body
   * @param {THREE.Line} [options.aimLine] - Optional visual aim line
   * @param {import('../objects/CueStick.js').CueStick} [options.cueStick]
   */
  constructor({ domElement, camera, controls, body, aimLine = null, cueStick = null }) {
    this.domElement = domElement;
    this.camera = camera;
    this.controls = controls;
    this.body = body;
    this.aimLine = aimLine;
    this.cueStick = cueStick;

    this.isDragging = false;
    this.dragPull = new THREE.Vector2(); // ball → pull point (backward)
    /** Click position minus ball center — cue hit offset for spin */
    this.hitOffset = new THREE.Vector2();

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);

    domElement.addEventListener('pointerdown', this._onPointerDown);
    domElement.addEventListener('pointermove', this._onPointerMove);
    domElement.addEventListener('pointerup', this._onPointerUp);
    domElement.addEventListener('pointerleave', this._onPointerUp);
  }

  /** Only start cueing when Shift is held (left mouse stays on OrbitControls) */
  _canStart(event) {
    return event.shiftKey;
  }

  _onPointerDown(event) {
    if (!this._canStart(event)) return;

    const tablePoint = pickTablePoint(event, this.domElement, this.camera);
    if (!tablePoint) return;

    const ballPos = this.body.position;
    const dist = tablePoint.distanceTo(ballPos);

    // Must click near the ball (within ~3 ball diameters)
    if (dist > BALL_RADIUS * 6) return;

    this.isDragging = true;
    this.controls.enabled = false;
    this.domElement.setPointerCapture(event.pointerId);

    // STEP 9: offset from ball center → top/back + side spin on strike
    this.hitOffset.set(
      tablePoint.x - ballPos.x,
      tablePoint.y - ballPos.y
    );

    this._updatePull(tablePoint);
  }

  _onPointerMove(event) {
    if (!this.isDragging) return;

    const tablePoint = pickTablePoint(event, this.domElement, this.camera);
    if (!tablePoint) return;

    this._updatePull(tablePoint);
  }

  _onPointerUp(event) {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.controls.enabled = true;

    if (this.domElement.hasPointerCapture(event.pointerId)) {
      this.domElement.releasePointerCapture(event.pointerId);
    }

    this._strike();
    this._hideAimLine();
  }

  /**
   * Pull vector: from mouse on table back toward ball → shot is opposite direction.
   */
  _updatePull(tablePoint) {
    const ballPos = this.body.position;
    // pull = ball - mouse (mouse is "behind" the shot when dragging back)
    this.dragPull.set(ballPos.x - tablePoint.x, ballPos.y - tablePoint.y);
    this._updateAimLine();
    this._updateCueStick();
  }

  _strike() {
    const pullLength = this.dragPull.length();
    if (pullLength < 0.02) return;

    const pullNorm = this.dragPull.clone().normalize();
    const t = Math.min(1, pullLength / CUE_MAX_PULL_DISTANCE);
    const impulseMag =
      CUE_MIN_IMPULSE + t * (CUE_MAX_IMPULSE - CUE_MIN_IMPULSE);

    // Forward shot = same direction as pull (you pulled back, ball goes forward)
    applyCueStrike(this.body, pullNorm.x * impulseMag, pullNorm.y * impulseMag, this.hitOffset);
  }

  _updateAimLine() {
  if (!this.aimLine) return;

  const pullLen = this.dragPull.length();
  if (pullLen < 0.02) {
    this.aimLine.visible = false;
    return;
  }

  const dir = this.dragPull.clone().normalize();
  const ballPos = this.body.position;
  const start = new THREE.Vector3(ballPos.x, 0.01, ballPos.y);

  // 1. طول افتراضي طويل للخط في حال لم يصطدم بأي شيء
  let finalLength = 5.0; 

  // 2. تصحيح السطر: استخدام THREE مرة واحدة فقط
  const rayDirection = new THREE.Vector3(dir.x, 0, dir.y).normalize();
  const raycaster = new THREE.Raycaster(start, rayDirection);
  
  // الفلترة: نبحث عن الاصطدامات في المشهد
  if (this.aimLine.parent) {
    const intersects = raycaster.intersectObjects(this.aimLine.parent.children, true);

    if (intersects.length > 0) {
      for (let hit of intersects) {
        // نتأكد أن المجسم الذي اصطدمنا به ليس الخط نفسه، وليس الأرضية، وأن المسافة منطقية
        if (hit.object !== this.aimLine && hit.distance > 0.05) {
          finalLength = hit.distance; 
          break; // التوقف عند أول اصطدام صحيح (الهدف)
        }
      }
    }
  }

  // 3. حساب نقطة النهاية الدقيقة عند الهدف
  const end = new THREE.Vector3(
    ballPos.x + dir.x * finalLength,
    0.01,
    ballPos.y + dir.y * finalLength
  );

  const positions = this.aimLine.geometry.attributes.position;
  positions.setXYZ(0, start.x, start.y, start.z);
  positions.setXYZ(1, end.x, end.y, end.z);
  positions.needsUpdate = true;
  this.aimLine.visible = true;
}

  _updateCueStick() {
    if (!this.cueStick) return;

    const pullLen = this.dragPull.length();
    if (pullLen < 0.001) {
      this.cueStick.hide();
      return;
    }

    const dir = this.dragPull.clone().normalize();
    const ballPos = this.body.position;
    const clampedPull = Math.min(pullLen, CUE_MAX_PULL_DISTANCE);
    this.cueStick.update(ballPos.x, ballPos.y, dir.x, dir.y, clampedPull);
  }

  _hideAimLine() {
    if (this.aimLine) this.aimLine.visible = false;
    if (this.cueStick) this.cueStick.hide();
  }
}