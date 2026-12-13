# Workbench verification · 13 December 2026

## First product checks · M21

The current file has 61 parts, 111,136 triangles and 2,008,784 bytes. The two measurements on the [Rainy75 shell](evidence/kit/rainy/2026-12-13.md) and the [MX housing envelope](evidence/switch/black/2026-12-13.md) are covered by the loader audit. The [Yeeti Base record](evidence/caps/yeeti/2026-12-13.md) links the new 104-position regression to the base sheet. View the [full ANSI rendering](yeeti-full.png).

An overhead capture showed thin lines on some key tops. The lines persisted with solid shading, no shadow map and a rebuilt crown. Isolating the internal layers removed them. High views of the assembled board now use a continuous plate surface behind the caps. Low, exploded and underside views retain the detailed stack. Compare top, oblique and rear captures after changes to the layer selection.

## Blender and Three.js · M17 to M20

- Blender 5.2.3 LTS generated 61 reusable templates. The M19 GLB contained 115,148 triangles in 2,247,216 bytes. Khronos Validator reported zero errors and zero warnings. Loader checks cover size, names, normals, openings and cavities. A socket obstruction found during development was corrected before publication.
- The [variant register](VARIANTS.md) covers 10 kits, 10 keycap sets and 30 switches. The build checks unique coverage and link presence. The register records evidence limits for each part. No physical units were measured.
- Chrome on Windows loaded the local file once across changes of kit, keycaps, inspection target and switch. Blocking the GLB and reloading produced the procedural board. The separate WebGL-disabled suite exercised the flat board. See [keyboard](studio.png), [top](top-view.png), [rear](rear.png), [underside](underside.png), [cap](keycap-detail.png), [socket](socket.png), [switch](switch.png) and [assembly](assembly.png).
- All 68 WebP previews regenerated. Chrome integration, touch, workbench, offline catalog and 18 stable-buffer checks passed at M19. The compatibility suite passed on Chrome 158, Firefox 162 and WebKit 27.2, plus iPhone 13 and Pixel 5 emulation. These checks do not measure hardware frame rates or color accuracy.
- After building, run `npm run test:inspection` for the capture sequence and blocked-file check. Repeat the checks below after any geometry change.

## Local reproduction

1. Use Node.js 24, run `npm ci` and `npm run build`. Check all six custom layouts, all ten fixed matrices, non-overlap, the 68 WebP files, nine banks, invalid settings and legacy migration.
2. Run `npm test` with Chrome installed. This covers playback, pointer and touch input, camera, original recording choices, tuning, delayed responses, blocked storage, JSON validation, demo, dialogs, disabled WebGL and local-only requests. Review 320, 390, 768, 1024 and 1440 px captures in the ignored .audit directory.
3. Run `npm run test:workbench`. Select a Hall effect build, brass plate, gasket mount, full damping, lubricated stabilizers, light, SA profile, center legends and edited accent. Inspect the PCB and rear weight. Test the workspace and blurred underside. Check that all fields survive both a reload and an export, change and import cycle. Review 1280 × 605 end-on and low views and 360 × 720 panel widths.
4. Run `npx playwright install firefox webkit` once and `npm run test:compat`. Each engine opens the production build, plays one key, changes a profile and reloads. Device descriptors emulate viewport, user agent and touch input. These are Windows browser processes.
5. Run `npm run test:fidelity` for 18 identical-buffer checks, bounds, first visible mobile choice, stock lock, switch inspection and the custom escape path. This test retains the WebGL color buffer in Playwright only. Comparing that buffer avoids treating the surrounding UI shadow as a camera change. Inspect the saved screenshots for clipping or overlapping controls.
6. Run `npm run test:catalog` with Chrome and WebGL disabled. The flat keyboard shares the layout and print lookup while catalog items still use pre-rendered geometry.

## Workspace iteration · M13 through M16

- The final scene and Three core chunks weigh 380.63 and 224.12 kB, about 158.36 kB combined gzip. The main app is 63.96 kB or 25.04 kB gzip. The WebP renders are lazy-loaded independently.
- At 1440 × 900, 1280 × 605 and 375 × 780 the complete WebGL frame was byte-identical after opening Case, Switch, Keycaps, Layout, Internals and Sound. The stage retained its bounds and the open menu stayed below it. The mobile dock scrolls vertically with a sticky catalog link. A touch smoke test exercised all six categories at 320, 375 and 390 px.
- Checked native matrices for 42-key Tofu40, 61-key Tofu60 Redux, 66-key NUT65, 67-key Neo65, 80-key Wave75 and Zoom75, 81-key Rainy75, 82-key M1W, provisional 83-key Lucky75 and 87-key Neo80. A conflicting import is normalized in the model tests. Fixed hardware presets cannot override the kit. The UI disables incompatible switch actions.
- Verified reference ink and color relationships for Yeeti, Red Samurai, Olivia, Botanical and 1976. These fixtures prevent specific regressions. Physical dimensions without drawings, actual cap molds, font outlines, wordmarks, exact pigments and all port offsets still require physical validation. See [the variant register](REFERENCES.md).
- Review [the board](studio.png), [switch](switch.png), [keycaps](keycaps.png), [underside](underside.png) and [assembly](assembly.png). Camera output and the WebGL-free fallback were inspected separately. The fallback has flat keys on a plain surface.

## Observed browser results

| Engine and profile | View | Audio evidence |
| --- | --- | --- |
| Chrome 158 desktop | WebGL | Nonzero post-compressor signal at 48 kHz. Reported base 10 ms and output 40 ms. |
| Chrome 158 emulating Pixel 5 | WebGL | Touch produced a nonzero signal. Base 10 ms and output 40 ms. |
| Firefox 162 | WebGL | Nonzero signal at 48 kHz. Base reported 0 ms, output approximately 35 ms. |
| Playwright WebKit 27.2 | WebGL | HTML audio started and paused both cuts. Requested offsets 22.85 and 22.93 s. |
| Playwright WebKit emulating iPhone 13 | WebGL | Touch started and paused both cuts. Requested offsets 25.181 and 25.263 s. |

The Web Audio probe taps the compressor with an AnalyserNode in the test page. It verifies signal for the tested stroke. It cannot establish speaker quality, peak safety for every combination, or physical latency. Browser numbers can vary by run and output device. Windows WebKit here lacks AudioContext and can report time zero during the playing event after a seek. The fallback stops using each manifest duration. The test records requested offsets and checks playback and pause events. It cannot measure the actual decoded waveform in that engine.

## Hardware boundary

Windows enumerated Realtek, display and USB audio outputs. Run `.\scripts\endpoint.ps1` in PowerShell to initialize a temporary shared output client. The default mix was 48 kHz, with a 1056-frame shared buffer, 10 ms default engine period and 3 ms minimum device period. The driver returned zero for maximum stream latency. Treat this as inconclusive. See [Microsoft device period](https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudioclient-getdeviceperiod) and [stream latency](https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudioclient-getstreamlatency). These values describe separate layers and should not be summed.

No physical phone, Apple Safari runtime or calibrated electromechanical loopback was available. The following checks remain unverified.

- On a trusted LAN serve the production preview with `npm run preview -- --host 0.0.0.0` for the duration of a real-device test. Open the printed LAN URL on iPhone Safari and Android Chrome. Test first tap after navigation, simultaneous holds, rotate the device, background and resume, demo, export and reload. Stop the preview after the test.
- On macOS Safari repeat the same desktop preset, orbit, play and storage checks. Record OS, browser version, output route and whether Web Audio was available.
- With a listener on speakers and headphones, compare quiet letters, spacebar, fast repetitions and the fixed demo across switch families at a comfortable volume. Check for clicks, missing releases, clipping and unwanted sprite spill. Document listening conditions.
- For physical latency, capture switch closure and analog audio onset on a common clock. Separate first-load and warmed presses. Record the median and p95 across at least 30 trials per route, keeping sample rate and output device fixed. No physical latency or subjective listening result is claimed here.

## Catalog iteration · M9 through M12

The M12 build checked six layouts from 44 to 104 keys, plus 82-key M1W and Zoom75 renderings on the 75% layout. The M12 3D chunks measured 214.90 and 368.83 kB, about 151.13 kB gzip in total. The catalog and interface were in the main module at 59.93 kB or 23.75 kB gzip.

- Run `npm run test:catalog` after building. The suite uses Chrome without WebGL. It checks all six routes, search, switch filters, initial suggestions, repeated selection, pinning and unpinning, custom drafts, fixed editions, sensor and kit layout changes, preset restoration, browser history, reload and overflow at five widths.
- The Chrome and workbench suites use the same routes and the live WebGL preview. The compatibility suite edits the profile after selecting Custom keycaps. Local-only assertions cover the default offline previews.
- Manually verified the ten photo endpoints with HTTP HEAD and decoded all ten original images in Chrome through the Product photo action. The online gallery created ten image entries. Switching back restored 17 procedural thumbnails. These checks depend on external hosts and are kept out of automated offline tests.
- To repeat the photo check, open Keycaps, select a retail colorway and choose Product photo. Then close the dialog and enable Show original photos online. Source links and local previews are available if an image fails. The gallery is off by default and resets on page change.

## M23 and M24 · 13 December 2026

- The build checked 84 registered products, 102 offline previews, 74 GLB templates, 133,498 triangles and a 2,408,596-byte library. The GLB validator reported zero errors or warnings. Ray tests check the upper keywells and the correct rim or lower casting at each USB center. ACA height assertions allow 0.05 mm export error. This tests the authored mesh against the row chart. Physical mold tolerances remain unmeasured.
- The expansion suite checks seven finish groups, computed swatch color, mobile overflow, persistence across reload, a BOX Lotus selection and the Timeline edition. The model suite covers cross-kit finish rejection and JSON round trips. Reference captures are produced in the local .audit directory.
- Run `npm run test:surfaces` after building. Chrome on Windows at 1440 × 900, DPR 1 reported ANGLE Direct3D 11 on an NVIDIA GeForce RTX 5070 Laptop GPU and ANGLE Vulkan on SwiftShader. The script captures the same full-size Yeeti numpad and acrylic assembly on both. Check the adapter strings before treating the first run as a hardware result.
- The initial software crop showed vertical streaks along the right of several numpad caps, most clearly on +. The hardware crop did not show the long lines. Changing the near plane and disabling received shadows individually left them visible. Disabling MSAA removed them at the cost of jagged silhouettes. A slope-dependent depth offset on the unprinted cap walls suppressed the long streaks while preserving antialiasing. A few isolated dark pixels remain in the software crop. Compare the [original software crop](evidence/render/software-before.png), [revised software crop](evidence/render/software-after.png) and [hardware crop](evidence/render/hardware.png).
- At 0.725 and 0.715 radians the original acrylic assembly switched between a solid plane with hidden electronics and a perforated plate. Acrylic now uses the perforated plate and visible components throughout. The opaque optimization is unchanged. This check covers two desktop renderers. Mobile emulation cannot establish physical device frame times or end-to-end audio latency.

## M25 · 13 December 2026

The production check validates 115 product IDs, 133 local WebP thumbnails and nine recording banks. The Blender 5.2.3 export has 114 parts, 147,126 triangles and 2,653,460 bytes. The Khronos checker returned no errors or warnings. Check each physical layout against its key count, boundaries and intersection tests. The M0110 needed a deeper cutter behind its thick rim. The Zen65 Ultra has a badge above the right arrow. The final matrix has 66 keys. A second Hollow60 build corrected overlapping cutouts. The truss pattern, label artwork, internal stack, switch details and illustrated keycap art are simplified. Compare with [the product views](evidence/review.json) before using a study for physical fit or color decisions.

- Ran the browser, workbench, compatibility, fidelity, inspection, catalog, expansion and surface suites during this update. Chrome checked 18 dock openings across 1440, 1280 and 375 CSS pixels. Inspection covered normal and missing GLB. The compatibility runs covered desktop Chromium, Firefox and WebKit, plus emulated iPhone 13 and Pixel 5. Browser audio outputs are software checks only.
- Expansion exercised 22 finish groups, including the single walnut case, cross-kit resets and persisted colors. Reviewed the rendered catalog sheets and interactive captures for the illustrated and printed additions. The checks iterate the 104-key board for every fixed set and validate color and label types. This catches missing fields but cannot certify every legend. In the catalog, a restricted 61, 88, 98 or full-size sheet outside its intended family is labeled Adapted.
- The Yeeti numpad was rechecked at 1440 × 900 with Direct3D 11 and SwiftShader. In a small area of the + key (crop coordinates 286,225, width 18, height 59), six software pixels had green below 210, versus five on hardware. Doubling the wall depth offset factor gave the same result. Retain the original factor. This is a local comparison, not a certification of every adapter or angle.

### Frame intervals

Run the dev server, open [Frame timing](http://127.0.0.1:5173/benchmark.html) and choose **Run test**. The harness uses a separate WebGL scene with the same desk, GLB and rendering code as the studio. It does not play audio, modify saved builds or transmit results. Keep the viewport and tab fixed. Use **Save results** to export per-frame intervals. On a test phone, record model, OS, refresh rate, power mode, battery and temperature before and after repeated runs.

The [desktop sample](evidence/render/m25-frames.json) ran on Chrome 158 headless with the NVIDIA GeForce RTX 5070 Laptop GPU via ANGLE D3D11. The viewport was 1280 × 800 and the canvas was 1080 × 344 at DPR 1. A 60-frame warm-up precedes measurement. Values describe browser animation timestamps. They cannot establish GPU time, mobile thermals or switch-to-sound latency. Other work was running on this computer.

| Scenario | Samples | p50 ms | p95 ms |
| --- | ---: | ---: | ---: |
| Orbit | 120 | 6.1 | 6.2 |
| Simulated key travel | 120 | 6.1 | 6.2 |
| Alternate Neo75 Cu and WD75 V2 with new caps each frame | 30 | 199.9 | 230.3 |
| Exploded orbit | 120 | 6.1 | 6.2 |

Full assembly changes take much longer than camera changes. The stress loop intentionally rebuilds on every frame. Investigate template reuse and texture caching before enabling continuous build scrubbing. No dedicated phone, physical reference boards, calibrated color samples, macOS Safari session or synchronized electrical and audio capture were available.
