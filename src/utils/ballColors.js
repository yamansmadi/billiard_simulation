/**
 * ballColors.js — 8-ball solids (1–7) and stripes (9–15).
 */

/** @type {Record<number, number>} Ball number → hex color */
export const BALL_COLORS = {
  0: 0xf8f8f2, // cue ball
  1: 0xffd700, // yellow solid
  2: 0x1e4a9a, // blue solid
  3: 0xc41e3a, // red solid
  4: 0x6b2d8a, // purple solid
  5: 0xff6b35, // orange solid
  6: 0x1a7a4c, // green solid
  7: 0x8b1538, // maroon solid
  8: 0x1a1a1a, // black (8-ball)
  9: 0xffd700, // yellow stripe
  10: 0x1e4a9a,
  11: 0xc41e3a,
  12: 0x6b2d8a,
  13: 0xff6b35,
  14: 0x1a7a4c,
  15: 0x8b1538,
};

export function getBallColor(number) {
  return BALL_COLORS[number] ?? 0x888888;
}

/** Striped balls 9–15 (white with colored band). */
export function isStripeBall(number) {
  return number >= 9 && number <= 15;
}

/** Solid balls 1–8. */
export function isSolidBall(number) {
  return number >= 1 && number <= 8;
}
