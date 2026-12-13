# Keyfac progress

Updated 2026-12-13 · M25 catalog expansion complete · Physical checks remain open

**Live catalog** · 25 case studies, 30 retail keycap sets and 60 switches. The M21 baseline was 10, 10 and 30. Additions total **15/15 kits, 20/20 sets and 30/30 switches**. There are 120 finish records on 22 kits including defaults. The other three kits have their original fixed appearance. [Browse the source review](SOURCING.md).

## Context

English local web studio in [vukiet19/keyfac](https://github.com/vukiet19/keyfac), main branch. Follow [MASTERPLAN.md](MASTERPLAN.md) in order. Keep audio and settings local to the browser. Publish code at each milestone. This file tracks work in progress and remaining checks.

## Milestones

- [x] M0 · Public repository, reference recheck, upstream terms and masterplan.
- [x] M1 · Typed layout, model and sound engine.
- [x] M2 · Interactive 3D and fallback.
- [x] M3 · Configurator, settings, presets and help.
- [x] M4 · Regression, visual review and local handoff.

- [x] M5 · Parts research and implementation plan.
- [x] M6 · Perspective renderer and assembly views.
- [x] M7 · Parts configurator and backgrounds.
- [x] M8 · Compatibility, audio evidence and handoff.

- [x] M9 · Catalog research and navigation plan.
- [x] M10 · Typed parts and simulation.
- [x] M11 · Six pages and quick picks.
- [x] M12 · Regression, visual review and delivery.

- [x] M13 · Reference study and visual acceptance.
- [x] M14 · Fixed kit dimensions, compatibility and key printing.
- [x] M15 · Shared product renders, 3D desk and stable quick menus.
- [x] M16 · Regression, screenshots and publication.

- [x] M17 · Product audit protocol and toolchain check.
- [x] M18 · Blender source, GLB export and validation.
- [x] M19 · Studio integration and previews.
- [x] M20 · Visual acceptance and regression.
- [ ] M21 · Per-variant physical matching and evidence.

- [x] M22 · Research 15 additional kits, 20 sets, 30 switches and current kit finishes.
- [ ] M23 · Release only products with reviewed evidence and kit-specific finishes.
- [ ] M24 · Numpad, acrylic, hardware and physical validation.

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

- M5 · Mapped Cat 60 assembly choices and component sources in PARTS.md. Added acceptance checks to the plan. Firefox and WebKit test runtimes installed.

- M6 · Perspective, low, top, exploded and rear views now render separate layers. Checked short-screen Chrome captures. Toned down bright caps and lowered the end-on sightline. Added migration defaults, sensor families and modeled voices. Build passes. The two lazy 3D chunks total about 150 kB gzip, up from 136 kB before the visual upgrades.

- Read all four project documents. Remote main holds M5 at 60d97da and M6 at 6e4c615. Chrome passed the original suite and new workbench flows. Corrected a desktop foam control overflow and rectangular glow. Firefox passed the digital audio probe. Windows Playwright WebKit lacks AudioContext but can seek and play MP3.

- M7 · Assembly options, color pickers, profile geometry, scene gallery and local WebP files integrated. Production workbench tests passed, including the desktop panel width, phone panels, reload and custom JSON round trip. Rechecked the inspector image after the foam and light fixes.

- M7 pushed as a9e7a86. Clean npm ci, production build and original browser suite passed. Firefox and Chrome delivered nonzero signal. Verified two media playback events and stops on Windows WebKit after correcting its initial seek timing. Queried the Windows shared output period without capturing audio.

- M8 · Clean isolated build and both Chrome suites passed. Reviewed the final low, end-on, exploded, solid, alpine and desk captures. Chrome and Firefox reported nonzero post-compressor output. Windows WebKit passed paired media starts and stops in desktop and iPhone emulation. Queried shared endpoint periods. See [verification](VERIFICATION.md) for the evidence and limits.

- M8 pushed as 880eed7. New scope covers six pages, locally ranked quick choices, favorites, immutable product editions, custom modes and expanded internals. User confirmed MonsGeek M1W.

- M9 · Reviewed catalog sources, confirmed M1W, specified local ranking and separated product editions from custom edits. See MASTERPLAN.md and PARTS.md.

- M10 · 30 switch choices, 10 retail colorways, seven cap shapes, ten case references, six layouts and expanded parts. Confirmed all ten external image URLs returned image headers. Checked fixed colors and kit parameters during parsing, legacy edits, key placement and recording coverage.

- M11 · Six hash routes, inline 3D preview, presets, search, filters, local hot picks, favorite hearts, reusable custom drafts and opt-in product photos. Inspected desktop and phone screenshots. Updated the phone navigation to expose every page and seated the dials in the last 75% function position.

- M11 pushed as 6e82b86. Passed desktop layout review, new home ranking and favorites, locked editions, 40% case pairing, component draft recall, six page routes, mobile widths and previous browser flows. Confirmed all ten product photos actually decoded in Chrome. Added an opt-in online gallery with local fallbacks.

- M12 · Build, catalog, Chrome integration, workbench and cross-engine tests passed on the final application. Reviewed the new mobile tabs and M1W, Neo65 and Internals previews. The online gallery showed ten product images and switching back restored all 17 local previews. Updated README, screenshots and VERIFICATION.md.

- M12 pushed as 32de7dd. Inspected all ten source images. Yeeti, SA 1976, Laser, Samurai and Botanical need individual color and print maps. Reviewing kit dimensions, USB location, rear details and layouts.

- M13 · Added product variants, source links and limitations in REFERENCES.md. Compared ten key sets, kit drawings and firmware matrices.

- M14 · Kit first, fixed assemblies and sensor guards, brand names, calibrated layouts, per-key ink and colors, split spacebar, tapered cases, directional weight details, hardware and ports. Model checks passed for every variant. Quick options now occupy the dock.

- M14 pushed as 48cff53. M15 · 68 local WebGL renders generated. Added a rotatable switch inspection mode, wooden desk, props, shared orbit, underside depth separation and desk blur. Production, Chrome integration, offline catalog, assembly and compatibility suites passed before the final blur refinement.

- M15 · Compared all 18 WebGL frames across 1440, 1280 and 375 px with identical buffers and unchanged scene bounds. Fixed mobile switch label overlap and corrected underside orientation. Refined five chassis dimensions, PCB gauges, housing details and rear finishes. Regenerated and validated the 68 WebP renders.

- M15 pushed as 09de308. M16 · Production build, Chrome desktop and touch integration, WebGL-free catalog, workbench, Firefox, WebKit and emulated phones passed. Reviewed assembly and inspected the end-on view. Closed a gap in the room below the desk. Switched phone menus to a vertical list with a sticky browse link. Rechecked 18 WebGL buffers, mobile touch and overflow after the refinements. Published the reference limits and five current captures.

- M16 pushed as 7733e84. Verified Blender 5.2.3 LTS and glTF 2.0 exporter. Recorded the reference protocol, first anchors and separate evidence requirements in DESIGN-AUDIT.md.

- M17 pushed as 29d9771. Generated 61 templates with Blender 5.2.3 LTS. An initial ray test found overlapping socket faces. Triangulating concave faces before conversion to meters cleared the obstruction. Rebuilt and verified all openings, dimensions and zero Khronos warnings or errors.

- M18 pushed as 1e98e30. M19 · Integrated the library, revised the cap lip, added a per-key inspection view and rebuilt 68 previews. Corrected Holy Panda X colors from the teardown and removed simulated metal contacts from Lekker. Verified one GLB load per page, fallback, cap selection and phone width in Chrome.

- M19 pushed as 51426cd. M20 · Catalog coverage is now checked against 50 dated review rows. Passed build and all six suites. Captured the top, rear, studio, underside, switch, assembly and cap views. Compared the Yeeti base photo in the product viewer and flagged its numpad and modifier art.

- M20 pushed as 4f76541. M21 · Added [Rainy75, Yeeti and CHERRY family checks](DESIGN-AUDIT.md#first-evidence-records--13-december-2026). Verified rated width and depth against the rim and measured the base slope. Corrected Yeeti modifier art, colors and numpad mapping. Checked all 104 ANSI positions. Reduced the GLB to 2,008,784 bytes, refined the crown mesh and suppressed internal-layer artifacts in high views. Rebuilt the affected previews, passed final build, inspection and 18 dock checks.

- M21 first pass pushed as 73d790a. Reopened the limits in verification and split source gathering from release. Catalog expansion is gated on actual multi-angle review.

- Plan pushed as fb644bb. M22 · [Source register](SOURCING.md) now covers 15 additional kits, 20 sets, 52 switch candidates and all ten existing kit identities. Three additional kits, three existing finish groups and 30 additional switches have multi-angle coverage. No new models generated during review.

- M22 pushed as 03fdbb8. Added 30 switch studies with nominal travel and modeled audio. Compared the oblique references to all 30 rendered thumbnails and revised color, latch relief and framing. Production build passed with 98 thumbnails and 80 catalog records. These share MX templates and estimated mold details.

- Switch studies pushed as d9098b7. Added Neo60 Cu, Neo65 Cu and Neo80 Cu with lower USB openings and dark compass weights. Added 46 finish options on six models. The first mobile capture exposed invisible swatches. Switched to explicit color elements and verified their computed colors and screenshots. Production checks passed with 67 GLB parts, 101 previews and 83 catalog records. Catalog, expansion and 18 dock tests passed.

- WK batch pushed as 67a96a1. Follow-up on Timeline revealed the manufacturer ACA drawing, per-row assignments, rear-facing loose key, MX sockets and base kit legends. Cleared the 151-key set for an ANSI visual study. No physical approval.

- ACA evidence pushed as fa1be0d. Added Akko Timeline, eight profile choices including ACA, a 104-key color check, six independent Blender row heights and a convex spacebar. Build passed with 74 GLB parts and 102 previews. Inspected the full-size screenshot. Workbench timed out once on Full, then passed in isolation. Browser, inspection and compatibility runs passed on the WK batch.

- Found a matching [NUT65 rear and underside](https://www.hlplanet.com/weikav-nut65-in-depth-review/). The port is in the bottom casting. The Weikav page shows six colors and lists nine in the selector. Release only the six pictured pairings. M1W barebone rear now available. Original underside still needed.

- Timeline shipped as 9ba9b70. NUT65 evidence pushed as 620582c. Added six pictured finishes, paired metal inserts, twin acorns, front diffuser and lower port. Used the review’s 7° angle as an estimate. Rebuilt GLB and previews. Production build, catalog and all seven finish groups passed, including mobile and Timeline close-up.

- NUT65 shipped as e14022a. M24 · Reproduced software-only numpad streaks and isolated MSAA sensitivity. Added wall depth bias and retained the acrylic internals at all viewing angles. [Recorded the two actual renderers, captures and controls](VERIFICATION.md#m23-and-m24--13-december-2026). Production build, surface captures and the inspection and fallback suite passed after the fix.

## M25 · 13 December 2026

- Resumed from 9a34485 with a clean main branch. The remaining minimum at handover was 12 distinct kits and 19 distinct keycap sets. Reopened the manufacturer galleries, dimension drawings and shop photos. Incomplete colors can stay on hold individually. A missing surface still blocks the model.

- Reviewed 19 additional sets from Akko, YUNZII and YMDK, including loose-cap photographs and manufacturer sections. Filed links in the [review register](evidence/review.json). No new releases at this checkpoint.

- Stored six views for 12 additional case studies and Tofu40, including underside and port references, in the [case register](SOURCING.md#m25--case-review-13-december-2026). WD75 V2 has a single documented walnut enclosure across multiple keycap editions. This completed the research stage.

- Implemented the 12 kits and 19 retail sets. Added GK7, MAO, MDA and MOG, dual-script legends, row and column color maps, illustrated crowns and translucent GK7 walls. Added 51 finish records, including three Tofu40 choices. Rebuilt the library and 31 local previews. Corrected the D0110 port depth, the Zen65 badge position, truss junctions and foot placement after inspection. Build, GLB validation and offline catalog checks passed. The browser runs are recorded below.

- Expansion passed for 20 finish groups. Inspected two more original revisions and recorded 13 Neo65 and four Zoom75 finishes ahead of integration.

- Integrated the additional finishes and matched the Essential gold weight and dial. Ran the full browser suite, including 22 finish groups, representative new caps, offline navigation, kit locks, phone widths, 18 dock openings, WebGL inspection and fallback. Validated 133 WebP previews, 115 product records and 114 GLB parts. See [test conditions and benchmark](VERIFICATION.md#m25--13-december-2026).

- Added the Adapted label for limited kit sheets on other layouts. The final production build and expansion run on D3D11 passed. The standalone benchmark exported [raw intervals](evidence/render/m25-frames.json). Full assembly changes were the slowest path at 199.9 ms median in that desktop stress run.

## Remaining verification

- M21 · Compare against physical samples using [the design protocol](DESIGN-AUDIT.md). Dimensions without drawings, legends, artwork, socket details and display colors are estimates. Exact weight engravings, molds, calibrated colors and retail fit outside photographed key counts remain unverified.
- Individual finish holds · Original M1W lacks a confirmed assembled bottom. Original Neo80 lacks a clear exterior socket view. Lucky75 remains provisional without a reliable manufacturer and revision match. Keep unpaired NUT65, Neo80 Cu, Redux and other colors out until independently identifiable. The initial candidate queue is historical. Unverified designs do not count toward the release.
- M24 · Desktop hardware and software comparisons passed the interaction checks. Minor edge differences remain on software WebGL. [Frame timing](http://127.0.0.1:5173/benchmark.html) is ready for an actual phone. Physical phone thermals, macOS Safari, listening tests and measured switch-to-audio loopback still require the equipment described in [verification](VERIFICATION.md).
