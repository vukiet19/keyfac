# Keyfac progress

Updated 2026-12-12 · M1 complete · M2 next

## Context

English local web studio in [vukiet19/keyfac](https://github.com/vukiet19/keyfac), main branch. Follow [MASTERPLAN.md](MASTERPLAN.md) in order. Keep audio and settings local to the browser. Publish code at each milestone. This file tracks work in progress and remaining checks.

## Milestones

- [x] M0 · Public repository, reference recheck, upstream terms and masterplan.
- [x] M1 · Typed layout, model and sound engine.
- [ ] M2 · Interactive 3D and fallback.
- [ ] M3 · Configurator, settings, presets and help.
- [ ] M4 · Regression, visual review and local handoff.

## Work log

- M0 · Created the public repository on the authenticated account. Confirmed the upstream recordings have their own CC BY 4.0 license. Selected a local TypeScript, Three.js and Web Audio stack.

- M0 pushed as 3533737. Preparing the local recordings and typed build settings.

- M1 · Nine mono sprites generated and duration-checked. TypeScript and npm run check passed across 61, 67, 83, 87 and 104 keys. Each stroke uses a recording-specific promise. Superseded pending starts are discarded.

## Remaining work

Build the interactive scene, integrate controls, then test audio scheduling in Chrome.
