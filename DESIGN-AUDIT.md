# Product design audit

One record per variant. No row is physically signed off yet. Store original URLs, variant ID, date, diagram page, units, view and uncertainty. A manufacturer's dimension governs that dimension alone. Designations shared across generations do not establish common tooling.

## Review protocol

1. Lock the version, finish, market, plate, bottom row and pictured accents. Reject images of a different revision. Use vendor drawings first, then firmware, product photos and independent measurements. Keep disputed values alongside both sources. Use the conservative model until resolved.
2. Obtain front, rear, side, top, underside and three-quarter views. Prefer orthographic drawings. Correct perspective using four coplanar landmarks. Scale from a dimension in that plane. Use 19.05 mm pitch only when the matrix supports it. Reserve a second feature as a scale check. A photo without a scale or distinct revision stays visual evidence.
3. Record an XYZ datum and tolerance per feature. Compare the exported GLB envelope to its input within 0.05 mm. This measures export error only. For a calibrated orthographic overlay require exact topology and a projected outline error below 1% of the long edge. Inspect local outliers independently, particularly USB, dial, logo and keys. Never use a render as its own design reference.
4. Record material, finish and lighting separately. Only report color differences from calibrated samples under a shared illuminant. For those samples target CIEDE2000 at or below 3. Web images support a visual estimate. Do not equate an sRGB hex sample with a plastic or anodizing specification.
5. Compare a second independent view, mark each feature as drawing-backed, measured, photo-derived, estimated or missing, and record reviewer and date. Physical sign-off requires a matching sample or dimensioned manufacturer master. File rejections with source, difference, corrective action and a new capture.

## Acceptance by part

| Part | Mandatory checks | Failure examples |
| --- | --- | --- |
| Kit | Case dimensions and typing angle, footprint and total height separately, exact matrix and blockers, split variants, bezel and seam sections, feet and screws, dial, badge, port side and XYZ, weight and engraving | Using total height for the enclosure, replacing a missing dimension with another revision |
| Keycap | Match base kit inventory and per-key physical row and width. Compare alpha and mod ink, punctuation pairs, icons and accents, legend baseline and bounding box. Measure skirt, draft, roof curvature, row tilt, homing marks, wall, MX sockets and stabilizer spacing | Treating print width as top width, treating a profile adaptation as retail, fabricating missing novelty artwork |
| Switch | Shell outline and latches, LED orientation, cross and guards, spring exposure, pole, mounting pins and contacts, travel stops, housing material, translucency and actual revision | Treating all five-pin switches as the same mold, modeling an electrocapacitive slider as MX |
| Accessories | Verify interface with corresponding plate, PCB and support. Record cutout, board thickness, wire clearance, foam gaps and light paths | Treating a visual stack as a compatibility guarantee |

## Initial anchors

- [WOBKEY Rainy75 specifications](https://wiki.wobkey.com/en/Products/Rainy-75/Specs) give 317.5 × 139.7 mm, 81 keys and 7°. Separate the 37.6 mm total from case height. The photo and community matrix in [the register](REFERENCES.md) inform decoration and layout. USB offset and cutout radii remain estimates.
- [GMK design guide revision 14](https://www.gmk.net/fileadmin/user_upload/faq/Guidelines_for_Custom_GMK_Keycap_Set_14.pdf) gives a 9.6 mm horizontal design area on 1u, 14.4 mm on 1.25u and 33.5 mm on 2.25u. Review [Yeeti](https://matrixzj.github.io/docs/gmk-keycaps/Yeeti/) against its base sheet. No mold radii or font contours are certified by these widths. [Signature Plastics](https://spkeyboards.com/blogs/product-guides/keycap-family-specs) distinguishes uniform spherical DSA and sculptured spherical SA. Check uniform row exceptions separately.
- [CHERRY archived MX drawing](https://datasheet.octopart.com/MX1A-C1NW-Cherry-datasheet-15918975.pdf) gives 15.6 mm across the housing, a 14 mm plate opening and nominal 1.5 mm plate. The [current MX Black product](https://www.cherry.de/en-us/product/mx2a-black) is a separate reference for the mechanism. Do not infer that revised stem or spring tooling matches legacy MX1A. [Akko Rosewood](https://en.akkogear.com/product/akko-rosewood-switch/) has a five-pin design, nylon stem, PA12 top and PA6 base. Do not assume the same resins across Akko.

## Review queue

First review the three anchors, followed by the nine other enclosures and nine remaining retail cap sets in [the variant register](REFERENCES.md). Prioritize the provisional Lucky75 for identity checks before any detailed tooling. Audit switches by exact name and brand, starting with PCB pin count and top shell. Use the [catalog-checked inventory](VARIANTS.md) to track all variants and unresolved fields.

## First evidence records · 13 December 2026

- [Rainy75](evidence/kit/rainy/2026-12-13.md) compares the rim and the slope measured on the exported lower shell.
- [Yeeti Base](evidence/caps/yeeti/2026-12-13.md) records the source sheet, the corrections and a positional test for the full ANSI palette.
- [CHERRY MX Black](evidence/switch/black/2026-12-13.md) separates the mechanical family envelope from version-specific tooling.
