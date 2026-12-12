# Keyfac

A local keyboard studio for playing, comparing and saving mechanical keyboard sounds in the browser. Type on a physical keyboard, tap a key, or play a fixed demo phrase while comparing builds.

![Keyfac showing the Rally 65% board with an aluminum case and MX Black switches](studio.png)

## Run locally

Use Node.js 24 and npm. In a fresh checkout run the commands below, then open the local address printed by Vite, normally [127.0.0.1:5173](http://127.0.0.1:5173/).

```sh
git clone https://github.com/vukiet19/keyfac.git
cd keyfac
npm ci
npm run dev
```

For a production build use `npm run build` and `npm run preview`. The app uses a local HTTP server. All runtime sounds, fonts and scripts are served locally. Dependencies need a network connection during initial installation.

## Play and configure

- **Switch** selects MX Black, Red, Brown, Blue, Topre Purple or EG Oreo as the six recorded switch families. Seven extra modeled options cover Milky Yellow, Oil King, Holy Panda X, BOX White, Jade, Navy and Lekker L60. The first user gesture enables audio. On-screen keys also play browser-reserved keys.
- **Keycaps** offers six color sets, three independent color controls, Cherry, OEM, SA and DSA profiles, three legend styles and ABS or PBT. Selecting another color set resets the three overrides.
- **Case** changes the body material and tone. Select Underside to see the weight and its two inlays. Selecting a case material restores its default shell color.
- **Layout** offers 60%, 65%, 75%, TKL and full size. **Internals** shows the sensor family matched to your switch. Choose from five plates, three mounts, three foam configurations, stock or lubricated stabilizers and optional colored underglow.
- **Background** offers a dotted studio surface, custom solid color, oak desk and alpine print. Both illustrations are generated for this project and served locally. The scene choice and colors travel with the build.
- **Sound** controls material, foam, lube, pitch, brightness, depth and gain. Mobile volume is in this panel. The speaker button toggles mute.
- **Play demo** auditions a repeatable phrase. Drag to rotate. Hold Shift while dragging to pan. The camera controls go from zoom out and zoom in to top, low, underside, exploded and reset views. Reset assembles the keyboard without changing parts. A flat keyboard loads if WebGL 2 is unavailable.
- **Save build** stores a named snapshot. **My builds** restores or deletes it, exports the current build or imports a Keyfac v1 JSON file. Imported settings become the active build. Save them to add a named copy.

The studio models hardware for comparison. These are illustrative shapes and sound adjustments. Always check physical compatibility with the kit vendor. See the [parts guide](PARTS.md) for sound sources and design references.

![Inspecting a 65% build with a brass plate, gasket mount and Hall effect sensors](assembly.png)

The studio handles events in the active page. Browser storage holds settings and up to 32 snapshots per origin. Use the same hostname and port to reopen them. Export JSON before clearing browser data. Keystrokes are never persisted.

## Verify or extend

`npm run check` checks types, all layouts, recording coverage and invalid build settings. After building, run `npm test` with Google Chrome installed. The Playwright suite starts a temporary preview server on port 4174 and saves screenshots in the ignored .audit directory. Set KEYFAC_BROWSER to msedge for a locally installed Edge browser.

Run `npm run test:workbench` for the assembly, backgrounds, custom colors, export and phone controls. Run `npx playwright install firefox webkit` once, then `npm run test:compat` for desktop Chrome, Firefox, WebKit and two emulated mobile profiles. Test servers use ports 4176 and 4177. In Windows PowerShell, `.\scripts\endpoint.ps1` queries the default shared render stream without playing or recording audio.

A browser without Web Audio uses timed local MP3 playback. It retains gain and rate changes with less precise timing and no filter or compressor graph. The full path uses Web Audio. See [verification results and physical checks](VERIFICATION.md).

The [masterplan](MASTERPLAN.md) covers research, architecture and acceptance criteria. The [progress log](PROGRESS.md) records milestones, remaining checks and handoff notes.

## Recording credits

Keyboard sounds from [Mechvibes](https://mechvibes.com) by Hai Nguyen, adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keyfac converts the original audio to mono MP3 and extracts down/up timing pairs. Separate ABS and PBT recordings are included for MX Black, Brown and Blue. Red, Topre and Oreo use modeled material adjustments. See the [source details](public/sounds/CREDITS.txt) and [full license](public/sounds/LICENSE.txt).

Audio files are committed. To regenerate them, install FFmpeg with ffprobe, connect to the internet and run `npm run sounds`. The importer uses a pinned source revision and validates the timing bounds before saving each manifest.

Third-party notices accompany [Three.js](public/Three.js-LICENSE.txt), [Lucide](public/Lucide-LICENSE.txt), [Space Grotesk](public/Space-Grotesk-LICENSE.txt) and [Manrope](public/Manrope-LICENSE.txt).
