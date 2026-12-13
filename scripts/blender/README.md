# Rebuild the asset library

The repository ships the production GLB and its authoring code. Set BLENDER to the path of Blender 5.2 LTS if the executable is outside the search paths in scripts/models.mjs. From the project root, run `npm ci`, `npm run models`, then `npm run render` and `npm run build`. A GLB-only audit runs as part of the normal build. No Blender installation is required to open the app.

The generator uses a new background session with factory settings and script auto-execution off. Inputs come from the current Keyfac model. Source meshes use X right, Y toward the rear, Z up. They are converted from mm to m before saving. The exporter converts to glTF Y up. All origins lie at the template datums, so meshes overlap in the Blender workspace. Select an object and use Local View to examine it. Edit the Python source for repeatable changes. Regeneration overwrites .audit/Keyfac.blend and public/models/library.glb.

- Each kit has an upper rim with a keywell and a separate tapered base. The Neo Cu, Neo60 Core, NUT65, Zen65 Ultra, SK71 Pro and Aurora 80 studies put the USB clearance in the lower casting. All other studies keep it in the rim. A hollow USB surround is shared. Additional hardware and weights are assembled in Three.js.
- The 57 cap masters include five sculpted rows for seven families, six ACA rows, four uniform profiles and twelve spacebar surfaces. The six ACA heights are checked against the [Akko chart](https://akkogear.eu/cdn/shop/files/Akko-MonsGeek-Timeline-Keycap-Set-3200-1600.jpg?v=1763695225). Every master starts as a single 18.05 mm footprint. Wide keys expand at runtime. The MX socket is separate.
- Common switch parts have independent material bindings. MX housing measurements are family references. The BOX collar and other guard styles are approximate. Topre retains the dome and slider model.
- Material colors and printing belong to the build. Neutral geometry allows one immutable template per part. The studio adds lights and surface shading. These are visual assets with no manufacturing certification.

The geometry audit checks bounds, rim openings, slider clearance, cross socket, skirt cavities and closed crowns on the actual exported file. The Khronos validator checks the glTF container. Inspect the [design protocol](../../DESIGN-AUDIT.md) before upgrading a variant's evidence level.
