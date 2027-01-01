# Credits

## Pictures, text, sound

The houses, the ship, the well, the garden, the trees and the far sea (`public/art/`) were painted for this game on the
owner's own computer with **FLUX.2 [klein] 4B** (Black Forest Labs, weights under Apache-2.0) through ComfyUI; the words
they were asked for with are in `scripts/paint/jobs.json`, and `scripts/paint/cut.py` cut them out. Everything else is
drawn or built by the game's own code (`src/ink/`, `src/form/`, `scripts/gen-icons.mjs`). All text is written for this
game. There are no font or sound files in the repository. Fonts are those of the device.

How figures stand and walk (`src/data/moves.js`) is taken from the **Universal Animation Library** by Quaternius
(CC0 1.0, public domain; from opengameart.org): `scripts/anim/bake.py` reads a few of its moves and keeps, for every
frame, where each bone points. Neither its rig nor its model is in the game.

## Libraries

| Library | Licence | Used for |
|---|---|---|
| [three.js](https://threejs.org/) | MIT | the scene in depth (`src/stage/stage.js`) |
| [Workbox](https://developer.chrome.com/docs/workbox/) (`workbox-core`, `workbox-precaching`) | MIT | the service worker |
| [Vite](https://vite.dev/) | MIT | development server and build |
| [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) | MIT | builds the service worker |

## Inspiration

Ways of working and the idea of drawn sheets in real depth come from the owner's own DraGo. The simulation follows the
owner's own AdventureCraft specification. Stick-figure comics and the manuscript mysteries of recent games are an
inspiration for tone and look; no character, name, text, picture or font of any of them is in this game.

The place, Dol Amroth, is from J. R. R. Tolkien's The Lord of the Rings. No character, text or picture of the books or
of any film of them is in this game; this is a fan work without any tie to the rights holders.
