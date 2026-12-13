# Keyfac

A local keyboard studio for playing, comparing and saving mechanical keyboard sounds in the browser. Type on a physical keyboard, tap a key, or play a fixed demo phrase while comparing builds.

![Keyfac showing the Rally 65% board with a Neo65-inspired case and MX Black switches](studio.png)

## Run locally

Use Node.js 24 and npm. In a fresh checkout run the commands below, then open the local address printed by Vite, normally [127.0.0.1:5173](http://127.0.0.1:5173/).

```sh
git clone https://github.com/vukiet19/keyfac.git
cd keyfac
npm ci
npm run dev
```

For a production build use `npm run build` and `npm run preview`. The app uses a local HTTP server. All runtime sounds, fonts, scripts, the Blender geometry library and product previews are served locally. Only the optional original photo viewer and gallery contact third-party image hosts. Dependencies need a network connection during initial installation.

## Play and configure

Open **Parts** or choose **Browse all** in a quick menu. The six pages share a live board, audio and saved settings. Open a direct link after starting the default development server.

| Page | Controls |
| --- | --- |
| [Switch](http://127.0.0.1:5173/#/switch) | Drag the switch to see its pins. Reset view returns to the board. Search 60 switches by name, brand, type, sound and source. Selecting one auditions a key. Six have their own recording banks and 54 are modeled from those banks. |
| [Keycaps](http://127.0.0.1:5173/#/keycaps) | Explore 30 retail designs and six original themes. Filter by brand or fixed profile edition. Choose **Custom keycaps** to edit Cherry, OEM, SA, DSA, ACA, ASA, ASA Low, XDA, MOG, MAO, MDA or GK7 shape, legends, ABS or PBT, alphas, modifiers and accents. |
| [Case](http://127.0.0.1:5173/#/case) | Browse 25 kit studies by brand and size. Choose from 120 documented finish entries across 22 models, counting each default once. WD75 V2 has a single walnut option. The color chips use estimates. See the [angle and finish review](SOURCING.md). A kit applies its native layout. Choose **Custom case** to edit material, rim, shell, rear weight and inlays. |
| [Layout](http://127.0.0.1:5173/#/layout) | Compare 40%, 60%, 65%, 75%, TKL and full size. Choose Custom case to change size. M1W uses 82 keys and a dial. Zoom75 uses 80 keys and a dial. |
| [Internals](http://127.0.0.1:5173/#/internals) | Inspect the exploded assembly. With Custom case, try six stacks or choose a plate, mount, PCB thickness and color, foam, pads, lining, tape, spring, stabilizers, wire and underglow. Sensors follow the switch. |
| [Sound](http://127.0.0.1:5173/#/sound) | Compare six presets and adjust volume, lube, pitch, brightness, depth and gain. Mute and unmute from the header. |

**Case comes first.** Choose a fixed kit to load its geometry, physical key positions, plate, mount and damping. Incompatible sensor choices revert to Cherry MX Black. Fixed cases keep compatible MX switches, keycaps and sound tuning available. Choose **Use Custom case** to unlock alternatives. [See the reference variants and precision limits](REFERENCES.md).

**Studio** returns home. The quick menu replaces the controls inside the dock. Scroll sideways on desktop or vertically on a phone to see additional options. Mark the heart on any entry to keep it in the quick menu. Hot picks use the top three nonfavorite items with at least two selections on this browser. Selecting the active item again does not increment its count. Curated starter picks fill empty positions. Counts, favorites and the last custom edits stay local to this browser and origin. A custom favorite recalls the latest edits. Use a named build to freeze a snapshot.

**Product photo** shows a source image for a selected retail set. **Show original photos online** loads those images in the grid for the current visit. External images require a connection. Local thumbnails remain available offline. Adapted editions share their original set's reference photo. Profiles, case details and sound curves are visual or acoustic approximations.

In [Keycaps](http://127.0.0.1:5173/#/keycaps), click a key on the board and select **Inspect keycap**. Use the key list or type a letter to change the sample. Drag it vertically to examine the socket. Choose **View keyboard** to return. The close-up requires WebGL 2 and the local GLB. If the file is unavailable the studio uses procedural parts.

![Close-up of GMK Yeeti](keycap-detail.png)

[Yeeti Base on full ANSI](yeeti-full.png) · [Socket and ribs](socket.png) · [Rainy75 rear view](rear.png) · [Rainy75 with Yeeti from above](top-view.png)

![Keycaps catalog with live preview](keycaps.png)

![Kailh BOX Jade inspection](switch.png)

![Rainy75 underside](underside.png)

- **Workspace** uses a 3D oak desk with a notebook, pen, coffee and succulent. Drag to orbit the whole setup. Underside flips the board and blurs a second pass of the live workspace. Older scene choices migrate to the desk.
- **Play demo** auditions a repeatable phrase. Drag to rotate. Hold Shift while dragging to pan. The camera controls go from zoom out and zoom in to top, low, underside, exploded and reset views. Reset assembles the keyboard without changing parts. A flat keyboard loads if WebGL 2 is unavailable.
- **Save build** stores a named snapshot. **My builds** restores or deletes it, exports the current build or imports a Keyfac v1 JSON file. Imported settings become the active build. Save them to add a named copy.

The studio models hardware for comparison. These are illustrative shapes and sound adjustments. Always check physical compatibility with the kit vendor. See the [parts guide](PARTS.md) for sound sources and design references.

![Inspecting an exploded assembly on the oak desk](assembly.png)

The studio handles events in the active page. Browser storage holds settings and up to 32 snapshots per origin. Use the same hostname and port to reopen them. Export JSON before clearing browser data. Keystrokes are never persisted.

## Verify or extend

The [Blender build guide](scripts/blender/README.md) explains how to edit and regenerate the geometry with `npm run models`. Run `npm run models:check` to validate the GLB and [variant register](VARIANTS.md) without Blender. After a production build run `npm run test:inspection` on port 4185 for close-ups, input, asset reuse and fallback. Follow the [design audit](DESIGN-AUDIT.md) for physical comparison.

`npm run render` regenerates 133 local WebP thumbnails in Chrome from the Three.js models. `npm run render -- case` refreshes only the enclosure renders. Adapted keycap cards use the base edition image. The interactive board shows the selected profile. `npm run test:fidelity` checks the WebGL buffer and placement across 18 dock openings on port 4181.

`npm run check` checks types, all layouts, recording coverage and invalid build settings. After building, run `npm test` with Google Chrome installed. The Playwright suite starts a temporary preview server on port 4174 and saves screenshots in the ignored .audit directory. Set KEYFAC_BROWSER to msedge for a locally installed Edge browser.

Run `npm run test:surfaces` on port 4188 to record Chrome renderer identities and compare numpad and acrylic captures. Run `npm run test:expansion` on port 4187 for finish groups, persistence, connector views, mobile and switch travel. Run `npm run test:catalog` on port 4179 for quick picks, locked products, favorites, custom drafts, history, phone widths and network isolation. Run `npm run test:workbench` for the assembly, workspace, custom colors, export and phone controls. Run `npx playwright install firefox webkit` once, then `npm run test:compat` for desktop Chrome, Firefox, WebKit and two emulated mobile profiles. Test servers use ports 4176 and 4177. In Windows PowerShell, `.\scripts\endpoint.ps1` queries the default shared render stream without playing or recording audio.

A browser without Web Audio uses timed local MP3 playback. It retains gain and rate changes with less precise timing and no filter or compressor graph. The full path uses Web Audio. See [verification results and physical checks](VERIFICATION.md).

The [masterplan](MASTERPLAN.md) covers research, architecture and acceptance criteria. The [progress log](PROGRESS.md) records milestones, remaining checks and handoff notes.

## Recording credits

Keyboard sounds from [Mechvibes](https://mechvibes.com) by Hai Nguyen, adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keyfac converts the original audio to mono MP3 and extracts down/up timing pairs. Separate ABS and PBT recordings are included for MX Black, Brown and Blue. Red, Topre and Oreo use modeled material adjustments. See the [source details](public/sounds/CREDITS.txt) and [full license](public/sounds/LICENSE.txt).

Audio files are committed. To regenerate them, install FFmpeg with ffprobe, connect to the internet and run `npm run sounds`. The importer uses a pinned source revision and validates the timing bounds before saving each manifest.

Third-party notices accompany [Three.js](public/Three.js-LICENSE.txt), [Lucide](public/Lucide-LICENSE.txt), [Space Grotesk](public/Space-Grotesk-LICENSE.txt) and [Manrope](public/Manrope-LICENSE.txt).

With the local dev server running, open [Frame timing](http://127.0.0.1:5173/benchmark.html) on the device being tested. Run the silent scene benchmark and save the individual frame intervals as JSON. It uses its own temporary builds and requires WebGL 2. See [verification](VERIFICATION.md) for the tested environment and interpretation.
