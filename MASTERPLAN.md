# Keyfac · local keyboard studio

## Product and scope

Build an English-only browser instrument for people comparing mechanical keyboards. The main action is to play a board and hear each change. Launch from a local HTTP server with all runtime resources in the checkout. Publish source and milestone history to [vukiet19/keyfac](https://github.com/vukiet19/keyfac). Keep the site local. The user can play without an account, network API or desktop permission.

Use the public [KeySound demo](https://keysound.vienhuynh.dev/) as a functional benchmark. The December 2 audit compared nine live files to revision c76f98e. A December 12 recheck found updated markup and the same six switches, four cases and five visible themes. [Reference catalog](https://github.com/h-vien/keysound-page/blob/dcb620d5c818b68abaa891c8389bfa47e7927760/catalog.js) · [Input](https://github.com/h-vien/keysound-page/blob/dcb620d5c818b68abaa891c8389bfa47e7927760/main.js) · [Audio](https://github.com/h-vien/keysound-page/blob/dcb620d5c818b68abaa891c8389bfa47e7927760/audio.js)

| User journey | Benchmark | Keyfac acceptance criterion |
| --- | --- | --- |
| Play | Physical and on-screen keys, two sound slices | Press, hold and release remain synchronized across keyboard and pointer. Ignore repeat. Support multiple contacts and recover from blur. |
| Configure | Six switches, four cases, five keycap styles | Offer all six switch families, four case treatments and at least five original palettes. Make layout, cap material, damping, lube and tone accessible in the browser. |
| Inspect | Orbit and press on a 3D desk | Original product-view stage, beveled key profiles, printed legends, tactile light response, drag, zoom and restore view. Provide playable 2D fallback. |
| Keep | Reference web resets the build | Persist current settings and named snapshots. Restore, export and import validated local JSON. |
| Learn | Parts explanation, desktop setup, privacy and download | Explain sound, shortcuts, local storage and recording credits inside the studio. Replace desktop acquisition with a portable preset workflow. |

The browser receives events only while the document has focus. System-wide hooks, a signed macOS binary, license sales and native pack compatibility are outside this local web release. Keyfac uses its own visuals, artwork, controls, DSP tuning and code. Similarity is assessed through observable behavior. There is no claim of identical waveforms or pixel equivalence.

## Decisions and research

- **TypeScript and Vite**. Use a strict typed build model, direct DOM controls and ES modules. A single interactive workspace needs little routing or server state. Vite bundles assets, splits the 3D module and provides a loopback development server. Pin dependencies in the lockfile. [Vite guide](https://vite.dev/guide/)
- **Three.js and Canvas 2D**. Parametric geometry reuses a few cap silhouettes at different widths and row profiles. This makes arbitrary key legends and layouts practical. A baked scene would need extra meshes or an equivalent runtime mapping. Use physical shading, warm directional light, contact shadows, local artwork and demand rendering. Bound resolution, cache reusable geometry and dispose superseded textures. Keep WebGL isolated from audio and UI startup. [Renderer](https://threejs.org/docs/pages/WebGLRenderer.html) · [Picking](https://threejs.org/docs/pages/Raycaster.html)
- **Web Audio API**. Decode a local sample sprite per recording, reuse buffers, create a source per stroke, filter and envelope it, then mix into master gain. Short bursts can overlap. Browser-created nodes cover this scope without a custom audio worklet. [AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode) · [Web Audio](https://www.w3.org/TR/webaudio/)
- **Recording provenance**. Use the [Mechvibes upstream assets](https://github.com/hainguyents13/mechvibes/tree/d9192e34885dc8700806361301d0d4c3ccf3382b/soundpacks) under their [CC BY 4.0 terms](https://github.com/hainguyents13/mechvibes/blob/d9192e34885dc8700806361301d0d4c3ccf3382b/soundpacks/LICENSE). Credit Hai Nguyen, include the notice, record transformations. Use FFmpeg for offline conversion and validate all timings. Carry both materials where recorded. Label modeled variants in help.
- **Verification**. Use TypeScript, Vite production build, deterministic model checks and [Playwright](https://playwright.dev/docs/intro) against the actual browser entry point. Inspect screenshots at desktop, tablet and phone widths. Record scheduling separately from perceived latency. Use synthetic network delays to force order-sensitive cases.
- **Storage**. Keep a versioned, whitelisted settings object and bounded named presets in localStorage. Never persist physical keystrokes. Reject malformed or oversized imports before applying any change. Provide a download path even when storage is unavailable.

## Execution order and release gates

Each milestone updates PROGRESS.md in the working tree as work proceeds. Stage only reviewed files, check the staged diff, commit, push main and verify the remote. Record previous hashes in the next update. A failure stays visible until retested.

### M0 · Repository and plan

1. Verify account and visibility, initialize main and check the remote URL.
2. Establish parity boundaries and upstream licenses. Freeze tool choices and quality gates.
3. Publish this plan and the progress log before implementing the web app.

### M1 · Typed model, local recordings and player

1. Add npm scripts, strict TS and the lockfile. Normalize switch IDs, material, case, theme, layout and tuning fields. Validate optional file inputs using the same constraints as the controls.
2. Fetch the pinned audio and v2 timing manifests. Convert to browser-friendly sprites and retain offsets. Verify file sizes, key coverage, paired ranges and durations.
3. Build normalized ANSI rows in key units. Preserve identifiers across five layouts. Check duplicate codes, bounds, wide keys and number pad alignment.
4. Implement gesture unlock, latest-selection wins, preload, bounded decoded cache and paired scheduling for cold taps. Pin a held note to its original pack. Apply material, case, stabilizer, foam, lube, pitch, brightness, depth and gain before mixing. Limit active voices.
5. Gate on type checks, recording inspection and layout invariants. Defer audible interaction checks to the integrated browser.

### M2 · Playable scene

1. Create the stage and 2D keyboard first. Route keyboard, mouse and multi-pointer down/up into one dispatcher with per-source ownership.
2. Isolate WebGL initialization. Generate board, rounded case, inset plate, tapered keycaps, legends, accent art and shadows. Index targets by physical code.
3. Fit the board within the available stage on every resize. Map screen to scene, interpolate travel and highlight. Separate drag gestures from taps. Add view reset and zoom bounds.
4. Render on demand. Respect motion preferences. Release keys on cancellation, blur, layout change and modal entry. Preserve navigation, editing and shortcut keys.
5. Gate on a production build, a rendered board, keyboard and pointer audio and a WebGL-disabled run.

### M3 · Complete English studio

1. Place a compact toolbar above a large product view. Use a light drafting surface, an ink-and-ivory board, orange accents and a parts dock with current selections. Use a responsive control grid on narrow screens.
2. Wire switches, cases, palettes, layouts, keycap materials and sound adjustments. Make active choices legible without color. Include volume, mute and one-click audition.
3. Add accessible dialogs, return focus, instructions, privacy and source credits. Keep the studio playable while changing parts.
4. Store current settings, let users name and reload builds, remove individual builds, and exchange versioned JSON. Show errors and recovery for storage, decode and validation failures.
5. Gate on working controls, persistence after reload, safe invalid input and an English UI throughout.

### M4 · Regression, visual review and handoff

1. Build from a clean lockfile, run model checks, and serve the production bundle locally. Verify all six switches and paired sample starts, repeated key suppression, shortcut behavior and view changes.
2. Delay a cold load and reverse two recording completions. A tap must produce ordered down/up and the last selected switch must win. Run without WebGL and with blocked storage.
3. Review desktop, tablet and phone views, compact controls, focus, reduced motion and overflow. Check the browser makes only local requests during play. Confirm no external font or analytics dependency.
4. Document setup, tests, usage, attribution and limitations. Push the tested milestone and verify public visibility, clean status and matching heads. Leave the local studio available to open.

## Maintenance

When adding a switch, update the recording provenance, regenerate the sprite, validate every range and exercise rapid switching. When changing layout, check row widths, duplicate IDs and pointer picking in both renderers. For future improvements, compare native audio latency on physical devices and profile the slowest GPU before increasing shadow resolution.
