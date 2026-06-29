import * as THREE from 'three';

/**
 * tablePick.js
 * ------------
 * Convert mouse screen position to a point on the felt (horizontal plane y = 0).
 * Used by the cue to aim on the table.
 */

const _plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();
const _hit = new THREE.Vector3();

/**
 * @param {MouseEvent|PointerEvent} event
 * @param {HTMLElement} domElement - Usually renderer.domElement
 * @param {THREE.Camera} camera
 * @returns {THREE.Vector2|null} Table coords (x, z) or null if ray misses plane
 */
export function pickTablePoint(event, domElement, camera) {
  const rect = domElement.getBoundingClientRect();
  _mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  _mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  _raycaster.setFromCamera(_mouse, camera);
  const intersection = _raycaster.ray.intersectPlane(_plane, _hit);

  if (!intersection) return null;

  return new THREE.Vector2(_hit.x, _hit.z);
}
