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

- **Switch** selects MX Black, Red, Brown, Blue, Topre Purple or EG Oreo. The first user gesture enables audio. On-screen keys also play browser-reserved keys.
- **Keycaps** changes the colorway. **Case** changes both the appearance and the sound. **Layout** offers 60%, 65%, 75%, TKL and full size.
- **Sound** controls material, foam, lube, pitch, brightness, depth and gain. Mobile volume is in this panel. The speaker button toggles mute.
- **Play demo** auditions a repeatable phrase. Drag the background to rotate, or use zoom, top and reset controls. A flat keyboard loads if WebGL 2 is unavailable.
- **Save build** stores a named snapshot. **My builds** restores or deletes it, exports the current build or imports a Keyfac v1 JSON file. Imported settings become the active build. Save them to add a named copy.

The studio handles events in the active page. Browser storage holds settings and up to 32 snapshots per origin. Use the same hostname and port to reopen them. Export JSON before clearing browser data. Keystrokes are never persisted.

## Verify or extend

`npm run check` checks types, all layouts, recording coverage and invalid build settings. After building, run `npm test` with Google Chrome installed. The Playwright suite starts a temporary preview server on port 4174 and saves screenshots in the ignored .audit directory. Set KEYFAC_BROWSER to msedge for a locally installed Edge browser.

The [masterplan](MASTERPLAN.md) covers research, architecture and acceptance criteria. The [progress log](PROGRESS.md) records milestones, remaining checks and handoff notes.

## Recording credits

Keyboard sounds from [Mechvibes](https://mechvibes.com) by Hai Nguyen, adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keyfac converts the original audio to mono MP3 and extracts down/up timing pairs. Separate ABS and PBT recordings are included for MX Black, Brown and Blue. Red, Topre and Oreo use modeled material adjustments. See the [source details](public/sounds/CREDITS.txt) and [full license](public/sounds/LICENSE.txt).

Audio files are committed. To regenerate them, install FFmpeg with ffprobe, connect to the internet and run `npm run sounds`. The importer uses a pinned source revision and validates the timing bounds before saving each manifest.

Third-party notices accompany [Three.js](public/Three.js-LICENSE.txt), [Lucide](public/Lucide-LICENSE.txt), [Space Grotesk](public/Space-Grotesk-LICENSE.txt) and [Manrope](public/Manrope-LICENSE.txt).
