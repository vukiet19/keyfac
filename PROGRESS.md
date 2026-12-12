# Keyfac progress

Updated 2026-12-12 · M0–M4 complete · local studio ready

## Context

English local web studio in [vukiet19/keyfac](https://github.com/vukiet19/keyfac), main branch. Follow [MASTERPLAN.md](MASTERPLAN.md) in order. Keep audio and settings local to the browser. Publish code at each milestone. This file tracks work in progress and remaining checks.

## Milestones

- [x] M0 · Public repository, reference recheck, upstream terms and masterplan.
- [x] M1 · Typed layout, model and sound engine.
- [x] M2 · Interactive 3D and fallback.
- [x] M3 · Configurator, settings, presets and help.
- [x] M4 · Regression, visual review and local handoff.

## Work log

- M0 · Created the public repository on the authenticated account. Confirmed the upstream recordings have their own CC BY 4.0 license. Selected a local TypeScript, Three.js and Web Audio stack.

- M0 pushed as 3533737. Preparing the local recordings and typed build settings.

- M1 · Nine mono sprites generated and duration-checked. TypeScript and npm run check passed across 61, 67, 83, 87 and 104 keys. Each stroke uses a recording-specific promise. Superseded pending starts are discarded.

- M1 pushed as e6031e3. Building the scene, input ownership and fallback.

- M2 · Production build passed. Chrome rendered the 3D board. A physical A and a pointer tap scheduled four slices in WebGL and disabled-WebGL runs. The optional Three.js bundle currently triggers a size advisory.

- M2 pushed as 4ffd94c. Integrating the parts dock, persistence, audition and help.

- M3 · All choices, tone, mute, audition, keyboard navigation, named save/load, deletion and valid/invalid JSON passed in the production browser test. Five viewport checks and both delayed recording cases passed.

- M3 pushed as a33f4b1. Reviewing contrast, mobile controls, keyboard behavior and fresh-install reproducibility.

- Clean install and build passed. Touch emulation at 2× density exposed a CSS sizing issue. The canvas now matches its host and the diagnostic tap scheduled both strokes. Added an explicit regression assertion.

- M4 · Reinstalled dependencies from the lockfile in an isolated copy. Build and all production Playwright checks passed, including the 2× touch regression. Local probes at 1440 and 390 px measured about 839 KiB transferred, one WebGL context, zero broken requests and zero layout shift. The parts dock keeps taller targets for the material thumbnail and selection on two lines.

## Remaining work

All local web milestones are complete. See README.md for startup and verification. Optional follow-up includes physical iOS and Android testing, Safari and Firefox checks, listening tests on speakers and hardware latency measurement. The browser suite confirms scheduling and decoded sample selection. The lazy 3D bundle is about 541 kB minified or 136 kB gzip, above the default Vite size advisory. The audio engine uses recorded samples and modeled adjustments.
