# 8-Ball Pool Physics Simulation

Educational Three.js billiards simulation with custom Newtonian physics based on the billiards study model (`billiards_ar_updated.md`).

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

**Controls:** Hold **Shift**, click slightly off-center on the cue ball for spin, drag back, release to shoot.

## Project structure

```
src/
  main.js              — bootstrap (starts PoolSimulation)
  PoolSimulation.js    — game loop + wiring
  core/
    SceneView.js       — Three.js scene / render / camera
  objects/             — Table, balls, rack, cue stick, aim line
  physics/             — Newtonian engine (see src/physics/README.md)
  input/               — Cue drag-to-strike
  utils/               — constants, rack layout, colors, ball textures
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for module layout and [src/physics/README.md](src/physics/README.md) for the physics model.

## Features

- 9-foot table with slate, cushions, pockets, and cue stick
- Solids (1–8) and stripes (9–15) with numbered balls
- Ball rotation synced to angular velocity
- Pocketed balls UI: stripes (left), solids (right)

## Physics summary

Based on Newton II: **forces → acceleration → velocity → position**.

| Quantity | Value |
|----------|-------|
| Ball mass | 0.17 kg |
| Ball radius | 0.028575 m |
| Table | 2.54 × 1.27 m |
| Kinetic friction μ | 0.20 |
| Rolling friction μ | 0.012 |
| Rail restitution | 0.85 |
| Gravity | 9.8 m/s² |

- **Friction:** `F = -μ·m·g·v̂` with torque `τ = F·r` building roll until `ω = v/r`
- **Cue:** impulse + torque `τ = F·h` from hit offset
- **Ball–ball:** frictionless elastic collision (normal/tangent decomposition)
- **Integration:** fixed 1/240 s substeps, no external physics engine
