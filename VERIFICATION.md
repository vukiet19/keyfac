# Workbench verification · 12 December 2026

## Local reproduction

1. Use Node.js 24, run `npm ci` and `npm run build`. Verify 61, 67, 83, 87 and 104 key layouts, no overlaps, nine sample banks, invalid fields, legacy defaults and background presence. The build produced lazy Three core and scene chunks of 214.90 and 366.41 kB, about 149.91 kB combined after gzip. The previous 3D payload was about 136 kB gzip. No warning threshold was changed.
2. Run `npm test` with Chrome installed. This covers playback, pointer and touch input, camera, original recording choices, tuning, delayed responses, blocked storage, JSON validation, demo, dialogs, disabled WebGL and local-only requests. Review 320, 390, 768, 1024 and 1440 px captures in the ignored .audit directory.
3. Run `npm run test:workbench`. Select a Hall effect build, brass plate, gasket mount, full damping, lubricated stabilizers, light, SA profile, center legends and edited accent. Inspect the PCB and rear weight. Test solid, landscape and desk scenes. Check that all fields survive both a reload and an export, change and import cycle. Review 1280 × 605 end-on and low views and 360 × 720 panel widths.
4. Run `npx playwright install firefox webkit` once and `npm run test:compat`. Each engine opens the production build, plays one key, changes a profile and reloads. Device descriptors emulate viewport, user agent and touch input. These are Windows browser processes.

## Observed browser results

| Engine and profile | View | Audio evidence |
| --- | --- | --- |
| Chrome 158 desktop | WebGL | Nonzero post-compressor signal at 48 kHz. Reported base 10 ms and output 40 ms. |
| Chrome 158 emulating Pixel 5 | WebGL | Touch produced a nonzero signal. Base 10 ms and output 40 ms. |
| Firefox 162 | WebGL | Nonzero signal at 48 kHz. Base reported 0 ms, output approximately 34 ms. |
| Playwright WebKit 27.2 | WebGL | HTML audio started and paused both cuts. Requested offsets 22.85 and 22.93 s. |
| Playwright WebKit emulating iPhone 13 | WebGL | Touch started and paused both cuts. Requested offsets 30.248 and 30.3175 s. |

The Web Audio probe taps the compressor with an AnalyserNode in the test page. It verifies signal for the tested stroke. It cannot establish speaker quality, peak safety for every combination, or physical latency. Browser numbers can vary by run and output device. Windows WebKit here lacks AudioContext and can report time zero during the playing event after a seek. The fallback stops using each manifest duration. The test records requested offsets and checks playback and pause events. It cannot measure the actual decoded waveform in that engine.

## Hardware boundary

Windows enumerated Realtek, display and USB audio outputs. Run `.\scripts\endpoint.ps1` in PowerShell to initialize a temporary shared output client. The default mix was 48 kHz, with a 1056-frame shared buffer, 10 ms default engine period and 3 ms minimum device period. The driver returned zero for maximum stream latency. Treat this as inconclusive. See [Microsoft device period](https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudioclient-getdeviceperiod) and [stream latency](https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudioclient-getstreamlatency). These values describe separate layers and should not be summed.

No physical phone, Apple Safari runtime or calibrated electromechanical loopback was available. The following checks remain unverified.

- On a trusted LAN serve the production preview with `npm run preview -- --host 0.0.0.0` for the duration of a real-device test. Open the printed LAN URL on iPhone Safari and Android Chrome. Test first tap after navigation, simultaneous holds, rotate the device, background and resume, demo, export and reload. Stop the preview after the test.
- On macOS Safari repeat the same desktop preset, orbit, play and storage checks. Record OS, browser version, output route and whether Web Audio was available.
- With a listener on speakers and headphones, compare quiet letters, spacebar, fast repetitions and the fixed demo across switch families at a comfortable volume. Check for clicks, missing releases, clipping and unwanted sprite spill. Document listening conditions.
- For physical latency, capture switch closure and analog audio onset on a common clock. Separate first-load and warmed presses. Record the median and p95 across at least 30 trials per route, keeping sample rate and output device fixed. No physical latency or subjective listening result is claimed here.

## Catalog iteration · M9 through M12

The build now checks six layouts from 44 to 104 keys, plus 82-key M1W and Zoom75 renderings on the 75% layout. The 3D chunks measure 214.90 and 368.83 kB, about 151.13 kB gzip in total. The catalog and interface are in the main module at 59.93 kB or 23.75 kB gzip.

- Run `npm run test:catalog` after building. The suite uses Chrome without WebGL. It checks all six routes, search, switch filters, initial suggestions, repeated selection, pinning and unpinning, custom drafts, fixed editions, sensor and kit layout changes, preset restoration, browser history, reload and overflow at five widths.
- The Chrome and workbench suites use the same routes and the live WebGL preview. The compatibility suite edits the profile after selecting Custom keycaps. Local-only assertions cover the default offline previews.
- Manually verified the ten photo endpoints with HTTP HEAD and decoded all ten original images in Chrome through the Product photo action. The online gallery created ten image entries. Switching back restored 17 procedural thumbnails. These checks depend on external hosts and are kept out of automated offline tests.
- To repeat the photo check, open Keycaps, select a retail colorway and choose Product photo. Then close the dialog and enable Show original photos online. Source links and local previews are available if an image fails. The gallery is off by default and resets on page change.
