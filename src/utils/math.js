/**
 * math.js — small shared helpers
 */

/** Clamp value to [min, max] */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
