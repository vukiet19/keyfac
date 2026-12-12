# Keyfac progress

Updated 2026-12-12 · M3 complete · M4 next

## Context

English local web studio in [vukiet19/keyfac](https://github.com/vukiet19/keyfac), main branch. Follow [MASTERPLAN.md](MASTERPLAN.md) in order. Keep audio and settings local to the browser. Publish code at each milestone. This file tracks work in progress and remaining checks.

## Milestones

- [x] M0 · Public repository, reference recheck, upstream terms and masterplan.
- [x] M1 · Typed layout, model and sound engine.
- [x] M2 · Interactive 3D and fallback.
- [x] M3 · Configurator, settings, presets and help.
- [ ] M4 · Regression, visual review and local handoff.

## Work log

- M0 · Created the public repository on the authenticated account. Confirmed the upstream recordings have their own CC BY 4.0 license. Selected a local TypeScript, Three.js and Web Audio stack.

- M0 pushed as 3533737. Preparing the local recordings and typed build settings.

- M1 · Nine mono sprites generated and duration-checked. TypeScript and npm run check passed across 61, 67, 83, 87 and 104 keys. Each stroke uses a recording-specific promise. Superseded pending starts are discarded.

- M1 pushed as e6031e3. Building the scene, input ownership and fallback.

- M2 · Production build passed. Chrome rendered the 3D board. A physical A and a pointer tap scheduled four slices in WebGL and disabled-WebGL runs. The optional Three.js bundle currently triggers a size advisory.

- M2 pushed as 4ffd94c. Integrating the parts dock, persistence, audition and help.

- M3 · All choices, tone, mute, audition, keyboard navigation, named save/load, deletion and valid/invalid JSON passed in the production browser test. Five viewport checks and both delayed recording cases passed.

## Remaining work

Review final contrast, input edge cases, regenerate a clean build, repeat tests and verify remote.
