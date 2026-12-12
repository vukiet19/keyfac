# Parts research and implementation notes

Field review on 12 December 2026. This is a curated set of familiar families covering distinct mechanisms. Names identify references. No sales ranking, endorsement, measured sound match or physical fit guarantee is implied.

## Interaction study

[KBDfans Cat 60](https://kbdfans.com/products/cat-60) uses a compact case as the starting point. The description links the assembly choice to a mounting diagram and separates the appearance of the shell, backplate and two removable inserts. Its MX kit offers hot swap, ANSI or ISO, underglow and optional damping. The default O-ring system uses mid gaskets. The OG option uses mini gaskets. Its HE case guide branches again according to the donor board and sometimes keeps its plate. The thin lip, radiused walls and hidden hardware matter at low angles. The useful pattern is to make the part visible while the user makes a choice.

| Reference decision | Keyfac action | Guardrail |
| --- | --- | --- |
| Kit or conversion | Derive sensor family from switch and show it in the parts inspector | MX, Hall and capacitive systems never share a socket label |
| Multiple views | Top, low, underside and exploded presets plus free orbit and zoom | Preserve typing and build while changing cameras |
| Personal back | Independent shell, inset weight and two stripe colors | Original Keyfac mark and rails, no Cat artwork |
| Plate and damping | Show cutouts, switch array, pads, PCB, mount and foam layers | Model tone changes, avoid fit assertions |
| Layout-specific plate | Regenerate holes and supports from each ANSI layout | ISO and real manufacturing files are outside the five existing layouts |
| Assembly overview | Show effective PCB and key count with controls | No store, checkout, prices or firmware |

## Switch families

| Reference | Mechanism and implications | Studio sound source |
| --- | --- | --- |
| [Cherry MX Black](https://www.cherry.de/fileadmin/media/Industrial/Switch/MX_BLACK/Data_sheet_MX2A_Black.pdf) and [Red](https://www.cherry.de/fileadmin/media/Industrial/Switch/MX_RED/Data_sheet_MX2A_Red.pdf) | Linear. Black 60 cN and Red 45 cN nominal operating force in MX2A sheets. A spring value alone cannot predict the sound. | Existing Black PBT / ABS and Red ABS samples. Recording revisions unspecified. |
| MX Brown, MX Blue and EG Oreo | Tactile, clicky and tactile baselines | Separate Brown and Blue PBT / ABS banks, single Oreo bank. See [credits](public/sounds/CREDITS.txt). |
| [Gateron Milky Yellow Pro](https://www.gateron.com/products/gateron-ks-3-milky-pro-switch-set?VariantsId=10404) and [Oil King](https://www.gateron.com/pages/product-specification/) | Linear families with different stem colors and housings. Compare with the [linear guide](https://www.gateron.com/blog/detail/gateron-linear-switches). | Model with Red and Black, respectively, using different rate and filter curves. |
| [Kailh BOX White, Jade, Navy](https://www.kailh.net/blogs/news/kailh-box-switches-buying-guide) | Click bar family. White is the lighter reference. Jade and Navy offer a more emphatic click. | Model with Blue and individual EQ. A filtered recording cannot reproduce the exact return click. |
| [Holy Panda X](https://drop.com/buy/drop-holy-panda-x-clear-hand-lubed-switch-pack?defaultSelectionIds=976306) | Pronounced tactile bump, MX family | Model from Brown. |
| [Lekker L60 v2](https://wooting.io/product/lekker-switch-l60-v2) | Magnetic linear with a Hall sensor board. Magnetic polarity and sensor calibration matter. | Model from Red. No analogue actuation data is inferred from keyboard events. |
| [Topre](https://hhkeyboard.us/resources/features/best-topre-mechanical-keyboards) | Dome and spring over capacitive sensor, dedicated slider and stem compatibility | Existing Purple sample. Profile previews on this board represent adapted caps. |

## Keycap and accessory choices

- [Keychron profiles](https://www.keychron.com/blogs/news/keycap-profiles) and [kits](https://www.keychron.com/collections/all-keycaps) inform a lower Cherry and taller OEM row curve. Separate ABS / PBT finish from palette. Material, thickness, tooling, printing and wear all affect the result. Stock themes plus editable alphas, modifiers, accents and legend modes cover light, dark and mixed sets.
- [Signature Plastics family specs](https://spkeyboards.com/blogs/product-guides/keycap-family-specs) distinguish spherical DSA with even rows from tall SA with sculpted variants. Implement the sculpted SA variant. Give space a convex crown, and F/J raised marks. Profiles are approximations in key units.
- [Cat 60 plate options](https://kbdfans.com/products/cat-60) include aluminum, FR4 and carbon fiber. Include brass and polycarbonate for further comparisons. Thickness and cuts affect flexibility. EQ values are creative choices.
- [Typeplus and YIKB screw-in stabilizers](https://kbdfans.com/collections/on-sale-items/products/typeplus-x-yikb-screw-in-stabilizers) illustrate PCB retention. Support the long keys with paired housings and wires. Vary wire treatment on the long-key sound. Check PCB thickness and spacebar span separately when shopping.
- Keep original samples local and version the catalog in source. Adding a real bank requires redistribution rights, attribution, separate press and release windows and a decode check. Until then label approximations as modeled. See [recording credits](public/sounds/CREDITS.txt).

## Catalog references · 12 December 2026

Each product is a design reference. Previews are approximate and built in Keyfac. A profile adaptation applies the same theme to a different shape. Each fixed kit uses a single reference assembly in [the variant register](REFERENCES.md). Changing layout requires Custom case. Manufacturers may offer other options. Product artwork remains with the respective creators. Product photo requests require an explicit click. Default rendering is local.

- [Yeeti designer thread](https://geekhack.org/index.php?topic=109227.0), [Olivia No.3](https://novelkeys.com/products/gmk-olivia-no3), [Botanical 2](https://omnitype.com/collections/gmk/products/gmk-botanical-2-keycap-set), [Laser Cyberdeck](https://keysloom.com/library/keycaps/gmk-laser), [Red Samurai](https://docs.drop.com/DROP_Keycap_Designer_Program.pdf#page=14) and [Blue Samurai](https://milled.com/massdrop-1/gmk-blue-samurai-is-back-in-stock-Xiksbf5OzpCxfNdI) inform the GMK sets. Use contrasting legends, grouped number rows, accent placement and secondary labels where appropriate.
- [Akko Black & Pink](https://en.akkogear.com/product/black-pink-keycap-set-154-key/), [ePBT 9009](https://stackskb.com/store/epbt-9009-keycap-set/), [SP DSA Dolch](https://spkeyboards.com/products/dsa-dolch) and [SP SA 1976](https://spkeyboards.com/products/sa-1976-keycaps) cover other plastics, heights and arrangements.
- [Rainy75](https://www.wobkey.com/pages/specs), [Wave75](https://wiki.wobkey.com/en/products/pmokey-wave-75/overview), [M1W](https://www.monsgeek.com/product/m1w-barebone/), [NUT65](https://ktechs.store/products/nut65-keyboard-kit), [Tofu60](https://kbdfans.com/collections/tofu60), [Tofu40](https://kbdfans.com/products/tofu40-diy-kit), [Neo series](https://www.qwertykeys.com/collections/neo-product-collection) and [Zoom75](https://meletrix.com/collections/in-stock-zoom75-add-on) inform kit proportions and distinguishing details. The BOYI Lucky75 variant is provisional. Its external details still need a manufacturer drawing.
- The [Akko catalog](https://en.akkogear.com/store/switch/), [Cherry Silent Red](https://www.cherry.de/en-gb/product/mx2a-silent-red) and [Gateron data sheets](https://www.gateron.com/pages/product-specification/) extend the switch families above. Sound keywords describe Keyfac tuning, not measured spectra. No reference implies availability, endorsement or popularity.
