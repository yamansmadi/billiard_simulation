/**
 * constants.js — pool table + physics per billiards study (Newton, friction, elastic collision).
 *
 * Friction model: F = -μ·m·g·v̂  (Chapter 3)
 * Rolling: ω = v/r  (Rolling section)
 * I = (2/5)·m·r²  (Torque section)
 */

// --- Table (9-foot regulation) ---
export const TABLE_LENGTH = 2.80;
export const TABLE_WIDTH = 1.40;

export const RAIL_WIDTH = 0.1;
export const RAIL_HEIGHT = 0.042;

export const SLATE_HEIGHT = 0;
export const FELT_HEIGHT = 0.003;

export const CABINET_HEIGHT = 0.22;
export const CABINET_OVERHANG = 0.1;

// --- Ball (regulation ~57 mm) ---
export const BALL_RADIUS = 0.028575;
export const BALL_MASS = 0.170;
export const BALL_MOMENT_INERTIA = (2 / 5) * BALL_MASS * BALL_RADIUS * 2;

// --- Cue ---
export const CUE_MAX_IMPULSE = 0.85;
export const CUE_MIN_IMPULSE = 0.08;
export const CUE_MAX_PULL_DISTANCE = 0.35;

// --- Forces (Chapter 3) ---
export const GRAVITY = 9.8;
/** Kinetic (sliding) friction μ — cloth on sliding ball */
export const KINETIC_FRICTION = 0.09;
/** Rolling friction μr — ball rolling without slip */
export const ROLLING_FRICTION = 0.02;

// --- Cushions ---
export const RESTITUTION_RAIL = 0.85;

// --- Pockets ---
export const POCKET_RADIUS = 0.08;

// --- Integrator: v' = v + a·t,  p' = p + v·t ---
export const PHYSICS_SUBSTEP = 1 / 240;
export const MAX_PHYSICS_DT = 1 / 20;
export const SPEED_STOP_THRESHOLD = 0.0008;
export const ROLL_MATCH_EPS = 0.15;
