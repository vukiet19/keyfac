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

## Second iteration · the assembly workbench

Follow the [research and part mappings](PARTS.md). The three review angles exposed unstable scale during orbit, flat projection, thin stacked blocks, stretched wood UVs and shallow dishes. The keyboard should remain the primary object on a short laptop screen.

### M5 · Research and contracts
1. Verify the Cat 60 controls against the assembly guide. Trace selection dependencies, visual targets and sensor families.
2. Separate documented product characteristics from approximations and the nine existing recording banks. Store public sources with the plan.
3. Preserve local builds, JSON, layout codes, shortcuts, reduced motion and the flat fallback. Default only fields added in this iteration when reading older saves. Reject invalid palette and enum fields.

### M6 · Renderer
1. Retain Three.js and TypeScript. Procedural geometry allows holes and supports to track five layouts without downloading five GLB models. Use instancing for repeated details and canvas textures for local print. Dispose replaced GPU resources.
2. Use a perspective lens, fit the eight corners for preset views, allow user zoom, limit accidental quarter turns, and add explicit top, side, underside and exploded views. Separate layer transforms from key travel. Check the same short viewport as the review.
3. Model chamfers, recessed plate, PCB, sockets, switches, stabilizers, foam, foot pads, port, rear weight and inlays. Vary cap slope, crown, dish and roughness. Add contact shadow, fill and highlights. Map grain at a consistent physical scale.
4. Keep rendering on demand. Split cacheable Three core from WebGL code with Vite. Inspect actual output sizes without raising the warning threshold.

### M7 · Workbench
1. Group switches by sound provenance, expose mechanism and automatically select the PCB family. Apply distinct Web Audio curves for modeled presets.
2. Add profile, legends, shell and palette editing. Separate mount, plate, stabilization and damping from layout. Make changes visible from the relevant view and retain them through export.
3. Offer a quiet studio, custom solid, desk and mountain print. Bundle generated WebP locally and request large backgrounds only as needed. Keep controls readable over dark and busy scenes.
4. Verify new fields through model, audio, renderer, flat view, help, storage and import. Avoid rebuilding GPU resources for volume or tuning.

### M8 · Evidence
1. Check clean build, original flows, legacy imports, invalid colors, layout count, new controls, camera presets and image loading. Review screenshots at desktop, short, and phone sizes.
2. Run local Chromium, Firefox and WebKit checks and touch emulation. Record actual renderer and sound path. Measure digital output and browser latency estimates separately from physical round trip.
3. Record available hardware. Physical iPhone / Android, Safari and calibrated speaker tests require real devices and a loopback path. Keep any unverified checks explicit with reproduction steps. Refresh README, progress and preview. Commit and push each milestone.

## Third iteration · separate parts pages

The studio remains a playable home screen. Each dock opens a short list with a link to a full, addressable page. A single live board and audio context follow the user between pages. The existing local build and background must survive navigation and reloads.

### M9 · Selection and provenance
1. Review product pages and distinguish reference profiles from visual adaptations. Use MonsGeek M1W as confirmed by the user. Map Yeti to GMK Yeeti, Rainny75 to Rainy75 and Wave75 to PMOKEY.
2. Keep image references tied to their source pages. Draw offline keyboard previews from actual key layouts, palettes and case parameters. Offer original retailer imagery on demand where available. Mark adaptations clearly.
3. Rank hot picks by repeated explicit selections in this browser. Seed empty history with a short curated list and label it. Favorites are independent, deduplicated and persisted locally. Never collect keystrokes, infer global market share or promote a one-off nonfavorite.

### M10 · Catalog and physical model
1. Add typed switch family, brand, sound and source filters. Preserve the licensed sample banks. Model new voices individually and label them.
2. Bind each named set to its colors, legends and material. Offer fixed editions across supported profiles with clear labels for adaptations. Only Custom allows free changes. Keep the same lock on cases, including imports and indirect controls. Migrate legacy hand-tuned builds.
3. Add compact 40% support, native kit layouts and responsive case silhouettes. Model differences in bezel, edge treatment, inset weight, side strips, indicator and dial. Permit layout experiments with a visible adaptation notice.
4. Expand the internal stack with plate, mounting, PCB, acoustic layers, switch pads, treatment, stabilizers and lighting. Couple choices to geometry or sound. Include reusable internal stacks and sound presets.

### M11 · Navigation and editing
1. Give Switch, Keycaps, Case, Layout, Internals and Sound separate hash URLs, browser history and a studio return action. Keep live preview, saved builds and audio usable. Reset filters on page change.
2. Make each catalog searchable, filterable and favoritable. Show applied choices and an immediate preview. Keep quick menus limited to hot and favorite entries. Keep background and master volume accessible.
3. Design desktop split views and mobile stacked views. Preserve keyboard navigation, scrollability, focused editing, flat fallback and local storage recovery.

### M12 · Acceptance
1. Verify every part ID and sample, native layouts, dimensions, presets and locks. Test older JSON, corrupt data, repeated hot selection, favorites, reload, back/forward, filters and import/export.
2. Update the previous browser tests for the new page paths, retain regression checks for playback and rendering. Check production desktop and phone views and default network isolation.
3. Refresh documentation, screenshots and progress. Push main after each reviewed milestone and verify remote state.

## Fourth iteration · physical references and workspace

The previous renderer reused an ANSI template, three colors and a generic backplate. Two-dimensional card drawings diverged from the actual board. The dock changed scene bounds and the surface was a fixed photo. Replace these assumptions at their source.

### M13 · Evidence and visual acceptance
1. Inspect original kit diagrams, manufacturer specs, rear views, VIA definitions and actual base-set images. Document the reference variant and confidence level in REFERENCES.md. Separate observed features, inferred dimensions and illustrative substitutions.
2. Keep Three.js for a shared geometric model. Derive small product renders from the same meshes and materials as the interactive stage. Preserve local operation, release GPU resources and avoid multiple permanent WebGL contexts.
3. Review assembled and rear views plus off-axis, short and mobile captures. Use fixture checks for key positions, colors, lock enforcement and UI bounds.

### M14 · Kit-first configuration
1. Move Case to the start of both menus. Show brands beside product names. Define one native layout per fixed SKU. Centralize kit constraints at application, storage, quick menu, import and preset boundaries. Keep compatible MX cap sets and switches selectable. Prevent sensor, layout and internal conflicts. Provide an explicit path back to Custom case.
2. Replace shared shell details with SKU geometry, calibrated perimeter dimensions, distinct backs, feet, USB-C recesses, dials and accent hardware. Prioritize visible surfaces. Model only enough of the internals for inspection.
3. Draw print per key. Match base colors, accents, row placement, shifted characters, navigation, legends and icon choices across ten named sets. Reuse the lookup for the flat fallback.

### M15 · Rendering and interaction
1. Render catalog assets locally from geometry. Model switch stem construction, pins, housings and material families. Inspect full-color product renders with and without a GPU.
2. Build a dimensional wooden desk and workspace props. Use a real orbit camera with a shared pivot and lighting. Preserve top, low, zoom, pan and exploded inspection. Render the underside over a blurred desk pass. Retire flat scenes and migrate older scene choices.
3. Place quick menus in the control area outside the stage. Assert that opening any menu preserves both the scene rectangle and the projected keyboard, including mobile.

### M16 · Regression and release
Run model and browser suites, including fixed/custom swaps and import conflicts. Inspect and publish current captures and note the limits of photo-derived geometry. Push milestones with the progress log.

## Fifth iteration · Blender assets and design validation · 13 December 2026

Goal: a reproducible asset library in millimeters with a provenance trail down to the SKU and revision. The existing studio, audio, fixed kit constraints, custom drafts, quick menus, exploded and underside views must keep working offline.

### M17 · Establish the reference record

1. Inventory local modeling tools and check the glTF exporter with factory settings and automatic scripts disabled. Keep unrelated scenes out of the public repository. Store authoring scripts beside source control and transient .blend files in .audit.
2. Index the 10 retail sets, 10 fixed kits and 30 switches. Keep original themes and adapted profiles marked as Keyfac designs. Separate dimensional evidence, visual evidence, inferred geometry and unverified claims. Use [the audit protocol](DESIGN-AUDIT.md) and [the source register](REFERENCES.md).
3. Choose a cross-section for the first inspection pass: WOBKEY Rainy75 Standard, GMK CYL Yeeti, CHERRY MX Black. Compare against official drawings where available. Flag extrapolations for related products individually.

### M18 · Offline modeling and quality controls

1. Export the canonical kit and profile inputs from TypeScript. Use Blender Python for rounded milled housings, through openings and recessed USB seats. Keep the underside accessories independently editable.
2. Author concave row masters and convex spacebar masters, hollow undersides and MX mounts. Keep the crown, skirt, corner radii and legend coordinates consistent when changing width.
3. Build switch parts around a plate datum. Separate plunger, shell, recesses, contact blades and PCB locators. Apply family-specific differences and preserve an independent Topre path.
4. Export local GLB at meter scale with named meshes. Audit dimensions after export, validate with Khronos glTF Validator, reject missing nodes and external references. Check triangle count and transfer cost. Keep source data and binaries together.

### M19 · Three.js studio

1. Load the geometry once. Share templates between builds and the catalog renderer. Keep user colors, per-key legends, interaction, camera fit and a functional fallback if an asset fails.
2. Improve reflections, edge highlights, shadowing and part inspection. Provide a way to inspect individual caps, including their undersides. Check desktop and mobile.
3. Re-render the product catalog from the new geometry. Verify mounts, recesses, legend placement, key travel and fixed-kit guards. Test loading in isolation and switching products repeatedly.

### M20 · First visual acceptance

Rebuild and run browser tests. Record representative top, oblique, rear, underside, switch and cap captures. Publish measured results and outstanding needs. Regression and dimensional tests establish implementation consistency. Design sign-off requires independent comparison to the exact variant.

### M21 · Physical matching backlog

Run the review sheet per SKU in priority order. Resolve unknown revisions before publishing an exact match. Replace family approximations only when evidence supports them. Retain dated evidence, measurements, test fixtures and a revision diff for each promotion. Re-run the catalog renders and browser checks for every changed asset.

## Evidence before modeling · 13 December 2026

### M22 · Audit and sourcing

- Preserve the M21 catalog as the migration baseline (10 enclosures, 10 retail keycap sets, 30 switches). Target at least 15 additional distinct kits, 20 sets and 30 switches across manufacturers. Count a revision or color once per model. Keep research candidates separate from installed products.
- Search official drawings, build guides and the manufacturer's configuration list, then authorized stores, teardowns and independent build videos. Check public YouTube, Facebook, X, Instagram and community posts for occluded surfaces. Record the original link, revision, image index or timestamp, date, author if available and any disagreement. Reposts of the same photo count once. Explicitly mark inaccessible sources. Keep third-party media out of the distribution.
- Before modeling or rendering any new product, visually confirm the exact variant from the top, bottom, front, rear, side and oblique views. A composite can establish several surfaces only if each is actually visible. Require kit layout, rear port and weight, a cap kit sheet, row profile and socket, or switch stem, latches and pins as applicable. Do not infer coverage from a gallery length or a video title. Hold records with missing views or disputed identity. Follow [DESIGN-AUDIT.md](DESIGN-AUDIT.md) for physical acceptance.
- Inventory every existing kit finish by exact generation and market. Track finish names, coating, paired bottom, accents and weight separately. Preserve unsupported finishes as research leads only. Require a manufacturer finish inventory for each future kit and an image for each released finish. Do not infer a shell color from keycaps.

### M23 · Controlled release

- Attach reviewed evidence to the exact catalog ID. Check source completeness before authoring, generating GLB, baking thumbnails or releasing catalog changes. Keep a separate count of leads, visually reviewed products, in-app releases and measured physical matches.
- Reuse existing geometry only for finishes of the same enclosure. Preserve fixed-kit constraints and custom drafts. Store a stable kit-scoped finish ID across menu selection, history, reload, save and import. Reject arbitrary color overrides. Identify estimated display colors and avoid promising calibrated matches.
- For eligible new products, build to the verified geometry, then validate scale, silhouettes, layout and material with the dated references. Compare source and in-app captures at matching angles. Re-run inspection, catalog, locked build, mobile and browser tests. Publish each reviewed batch separately.

### M24 · Outstanding physical and graphics checks

1. Recheck Lucky75 by distributor, model number, rear plate and port. Keep it provisional until at least one verifiable manufacturer or matching owner teardown resolves its identity.
2. Capture full-size numpad and an acrylic assembly immediately above and below the plate visibility threshold on SwiftShader and hardware WebGL. Use matching viewport, DPR, model and lighting. Compare crops and occlusion, then test without changing the angle. Record actual adapter and fallback. Avoid hiding the internals of transparent parts.
3. On a physical phone collect frame times after warm-up while orbiting, typing, switching and exploding. Record device, refresh rate, browser, p50/p95 and thermal conditions. Desktop emulation covers responsive UI only.
4. Review lettering with orthographic crops and a reference scale. Measure material samples under controlled light. Follow the separate audio loopback and listening protocol in [VERIFICATION.md](VERIFICATION.md). Keep any unavailable hardware checks open.

### M25 · Complete the expansion by design

1. Reconcile released IDs with the M21 baseline. Preserve the 30 switch additions. Check the remaining 12 case and 19 cap slots against actual views. Follow up the original leads, then substitute distinct, better documented designs if necessary. A size, translation or color option of an existing product never consumes another slot.
2. Review surfaces and individual finish pairings before implementation. Skip unsupported colors after checking the available sources. Record holds and reasons separately. A missing color no longer blocks an otherwise supported variant. The surface requirement stays unchanged.
3. Commit the source register before modeling each batch. Bind the photographed layout, geometry, printing, brand and finish to fixed products. Test selector locks, saved state, preview generation and rendering. Reconcile totals against running code and document limits separately from physical measurements.
