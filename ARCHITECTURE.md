# Architecture

Educational 8-ball pool simulation — vanilla Three.js, custom 2D physics on the felt plane.

## Layer diagram

```
main.js
  └── PoolSimulation.js      orchestration + game loop
        ├── SceneView.js       renderer, camera, lights (core/)
        ├── PoolTable.js       table mesh + pockets
        ├── BallRack.js        16 balls → PhysicsEngine.register()
        ├── CueInput.js        Shift + drag → cueStrike
        └── PhysicsEngine.js   substeps per frame
              ├── ballMotion.js
              ├── cueStrike.js
              ├── ballCollisions.js
              ├── walls.js
              └── pockets.js
```

## Physics frame (PhysicsEngine.update)

| Phase | Module | What happens |
|-------|--------|----------------|
| 1 | `ballMotion.js` | Friction + rolling torque → update velocity & ω |
| 2 | `BallBody.integratePosition` | `p' = p + v·t` |
| 3 | `ballCollisions.js` | Elastic pairs + overlap fix |
| 4 | `pockets.js` + `walls.js` | Pocket test, cue respawn, cushion bounce |
| 5 | `Ball.syncFromBody` | Mesh position, rotation, visibility |

`dt` is split into fixed `PHYSICS_SUBSTEP` (1/240 s) slices, capped at `MAX_PHYSICS_DT`.

## Coordinate system

- **X** — table length (head ↔ foot)
- **Y** — up (Three.js height)
- **Z** — table width
- Physics `Vector2.x` → world X, `Vector2.y` → world Z

## Tuning

All SI constants: `src/utils/constants.js`.  
Physics model details: `src/physics/README.md`.

## Performance (16 balls)

- Reused `_activeBodies` buffer (no per-frame `map`)
- Ball–ball: `dist²` reject before `sqrt`
- ~120 pair checks per substep — fine without broadphase at this scale
