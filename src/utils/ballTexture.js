import * as THREE from 'three';
import { BALL_RADIUS } from './constants.js';

/**
 * Canvas texture for pool balls with color, stripe band, and numbered roundel.
 */
export function createBallTexture(colorHex, isStripe, number = 0) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const hex = '#' + colorHex.toString(16).padStart(6, '0');

  if (isStripe) {
    ctx.fillStyle = '#f5f5f0';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = hex;
    ctx.fillRect(0, size * 0.32, size, size * 0.36);
  } else if (number === 0) {
    ctx.fillStyle = '#f8f8f2';
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, size, size);
  }

  if (number > 0) {
    _drawNumberRoundel(ctx, size, number, colorHex, isStripe);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * White circle number patch (classic pool ball style).
 */
function _drawNumberRoundel(ctx, size, number, colorHex, isStripe) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.19;

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f8f8f8';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const darkNumbers = new Set([1, 9]);
  const onDark = number === 8;
  const onLight = isStripe || darkNumbers.has(number);

  if (onDark) {
    ctx.fillStyle = '#ffffff';
  } else if (onLight) {
    ctx.fillStyle = '#' + colorHex.toString(16).padStart(6, '0');
  } else {
    ctx.fillStyle = '#1a1a1a';
  }

  ctx.font = `bold ${size * 0.2}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), cx, cy + size * 0.01);
}

/**
 * Numbered disc on the ball top (readable from the default camera angle).
 */
export function createBallNumberDecal(number, colorHex, isStripe) {
  if (number <= 0) return null;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  _drawNumberRoundel(ctx, size, number, colorHex, isStripe);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const radius = BALL_RADIUS * 0.38;
  const geometry = new THREE.CircleGeometry(radius, 32);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const decal = new THREE.Mesh(geometry, material);
  decal.position.set(0, BALL_RADIUS * 0.992, 0);
  decal.rotation.x = -Math.PI / 2;
  return decal;
}
