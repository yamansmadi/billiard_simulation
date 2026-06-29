# Physics (billiards study model)

Implementation follows `billiards_ar_updated.md`:

## Motion pipeline
**Forces → acceleration → velocity → position** (Newton II)

- `v' = v + a·t`
- `p' = p + v·t`

## Friction (Chapter 3)
`F = -μ · m · g · v̂`

Torque at contact: `τ = F · r` → `α = (5/2) · μ · g / r` for a solid sphere (`I = 2/5·m·r²`).

## Rolling
When `|ω| ≈ v/r`, ball rolls without slip. Rotation axis is perpendicular to velocity; `ω = v/r`.

## Cue strike
`τ = F · h` — off-center hit imparts spin; center hit slides then friction builds roll.

## Ball–ball collision
Frictionless elastic collision in 2D (normal/tangent dot products). Ball–ball friction neglected per study.

## Modules
- `ballMotion.js` — friction + rolling
- `cueStrike.js` — impulse + torque
- `ballCollisions.js` — elastic collision + overlap fix
- `walls.js` — cushion restitution
- `PhysicsEngine.js` — fixed substeps
