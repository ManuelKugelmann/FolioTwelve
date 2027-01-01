# Folio Twelve – working instructions

A 2.5D RPG as an installable PWA. "Folio Twelve" is a working title (chosen by Claude, 2027-01-01; the owner has not named the game).
Static site. Vite + plain JavaScript (ESM), no framework. The scene is three.js.

## What the game is (the owner's brief – this is the authority)

Owner, 2027-01-01, verbatim:

> create a new subfolder and github project for an 2.5d rpg. it will combine DraGO tech and look with order of the stick
> and adventturecraft. pentimentlike. do a draft pwa

Owner, 2027-01-01, after the first draft, verbatim:

> Public repo, default releas and dev link. Refined OTS with arms and legs that have some width.. Capes, cloth. Armour,
> changeable wearables.

> Pentiment level of refinement. May use comfyui flux2 klein etc.

> Fantasy world. Lord of the rings. Dol amroth centered.

> 3d characters like drago-go dragons

> Normal skjn color range. Elves,himans, orcs, halfljngs, high men, etc. Lord of the rings lineup. John howe inspiration. Anime inspiration.

(then a link to a picture from the Order of the Stick page, and:)

> Banner saga

> Order of the stick with a bit more detail

> Schwanenkopf a bit more artistic art deco abstract

> Songs of Silence

> Refine characters

(then a link to a picture: an illustration by Alphonse Mucha, about 1898, and:)

> Thinner outlines, more painted/anime/pentiment/mucha/art deco

> The 3d nature of the jnderlying tech shoikd not be apparent. Use masked fins and cards along limbs, face, etc

> Shadows snd lighting. Normalmaps ? Check Drago-go rendering tricks.

> Lodoss war.
>
> Use an oodn animations library for skeletal mesh characters

> Chibi chars (not in proportions, but detail and paint style)

> Seamless limbs. Environs not art deco, art nueveau. Just a style reference. John howe lord of the rings, lord of the rings movies restyled.

> Gameplay point and clivk, lucas arts, pentiment meets banner sags, jrpg, king arthors hold sidescroller, castle crashers,... 2d lane with junctions. Pentiment like scenes. Try to adjust far view of player to characters far view - curve 'lane' into image, show distant goal/landmarks at horizon. 2d sideview lanes can follow any path when seen from top. E.g. circle a castle.

> 'Realistic' fantasy

> Rolemaster rpg system adjacent. Party: Astaron 1/4 elf high man arms master (worshiping stars and elbereth, some leader and pakadin elements, tank), Drûn a female human thief with some magic. Erdan Fuxfell a fire mage, Hâgbart a sailor, and an female elven stormmage and a plainsman martial artist

> More natural poses and proportions. Get an free anim lib ftom tge web

> Less disney, more gondor, minas ... john howe paintings

(then four pictures without words, not in this repo: a party of small figures in single file seen from the side on a path through a wood; the same party on a log over a river before far hazy mountains; on a hilltop looking over ridge after ridge to the horizon; a crowded hall. Read as how scenes are laid out: the party in a row on a lane seen from the side, ridge behind ridge in haze, the way bending to a far goal, things in the foreground overlapping. Nothing of those pictures is copied.)

How the first draft read that (Claude's reading, not the owner's word; change it when the owner says otherwise):

- **DraGo** (`C:\Projects\Drago-Go`): its tech and its way of working, and depth as it does it: drawn sheets standing in one
  world, seen by one eye. Pictures are code-drawn for now, as DraGo's fallbacks are.
- **Order of the Stick**: stick-figure heroes who know they are in a game with rules and dice, and joke about it.
- **AdventureCraft** (the owner's `adventurecraft_WIP`, `adventurecraft_HTN_GOAP`, `adventurecraft_SimpleSim` on GitHub):
  a deterministic world of nodes with drives, rules without agency, roles as reactive agency, knowledge that is passed on
  and goes wrong. No scripted story: the culprit comes out of the simulation.
- **Pentiment-like**: the look of a manuscript, a mystery among the folk of one place, time that runs out before every lead
  is followed.
- **The place** is Dol Amroth, in the world of The Lord of the Rings (the owner's line of 2027-01-01 above): the Prince's
  court by the sea, its library, sea-tower, arcade, well, quay and garden; swans, swan-ships, blue and white.

Not in the brief = not decided. Genre details, setting, names, length, combat, fonts, sound, language: all open.

## Rules

- **The place is borrowed, the rest is our own.** Dol Amroth and its people (a Prince, his court, swan-ships) are the setting
  by the owner's word. No character of the books or films appears or is named, no line of them is quoted, no design of the
  films or of any illustrator is copied: the folk, the book, the story and every line are ours. No characters, names, text,
  art or fonts from Order of the Stick, Pentiment or any other work either; stick figures and the look of medieval
  manuscripts belong to nobody.
- **Code is English**: identifiers, file and directory names, comments, docs, commit messages. UI text is English for now.
- **Pure rules**: everything in `src/sim/` is deterministic: no DOM, no `Math.random`, no `Date.now`. Luck comes from
  `src/random.js`, named by seed, hour, rule and subject. A save is the seed and the list of actions; `replay` is the game.
  The page only sends actions and shows events.
- **Fail early**: the rules throw on what must not happen; no silent fallbacks.
- **No scripted events**: what happens at the court comes out of drives, roles and rules in `src/data/court.js`. A morning
  without a theft is not patched, the next seed is tried.
- **Content as data** in `src/data/`, not as special cases in code. Every word of the story (narration, what folk and doodles say,
  choices, diary) is in `src/data/words.js`; only the labels of the shell sit with their screens (`title.js`, `panel.js`, name tags in `looks.js`).
- **Everybody is of a people** (`src/data/peoples.js`: Men of the coast, High Men, Elves, Halflings, Dwarves, Orcs), in the
  normal range of skin and hair. Figures are stick figures with a little more to them (hair, ears, beards, large eyes, flat
  colour with one tone of shade, strong outlines): the owner's references (a stick-figure comic, a painter of this world,
  anime, two games with flat painted figures and ornament) say which qualities, and nothing of theirs is copied. No
  figure is a character of the books, the films or that comic.
- **How figures move is taken from people moving**: `src/data/moves.js` is baked by `scripts/anim/bake.py` from an open
  animation library (CC0, fetched into git-ignored `devlog/anim/`, credited in `CREDITS.md`): per frame, where each bone
  points. Figures keep their own joints and lengths (`src/form/pose.js`, `movedOf`); the rig and its model are not shipped.
  A walk's round is tied to the ground it covers (`roundOf`), so feet do not slide. A hand that holds something goes where
  it is held (`turnsOf`). To add a move: name its clip in `bake.py`, bake, use it.
- **Painted scenery**: things that only stand there are painted pictures (`public/art/`), made on the owner's computer by
  `scripts/paint/` (FLUX.2 klein, local; never a paid service without the owner's word) and never edited by hand: change
  the words in `jobs.json`, paint, cut. Each keeps its drawing by code (`src/ink/scenery.js`) for when it cannot be fetched.
  A picture may have red in it: the game takes it out until the pot is found (`src/ink/art.js`).
  The look (the owner's lines "John howe lord of the rings, lord of the rings movies restyled", "'Realistic' fantasy",
  "Less disney, more gondor, minas ..."): the stonework of an old, proud, fading sea-kingdom of Men: monumental and austere,
  great pale ashlar, round arches, plain strong towers, slate and old bronze, weathered and real in form and material, under
  a grey sea light; painted in watercolour over fine pencil, muted. No fairy-tale shapes, no bright colours, no ornament
  painted on walls. Said in the prompts as qualities, never with the name of an artist, a film or a game. The set in the game
  is `stern/…` (house, tower, arcade, citadel, ship, sea) with trees, well and garden of the sets before it; the earlier
  sets (`art/…` woodcuts, `nouveau/…` posters, `painted/…` washes with ornament, `gondor/…` too sweet) stay in `jobs.json`.
  The ground is pale flagstones (`src/ink/ground.js`). The swan-ship keeps a small plain carved swan's head on her prow.
- **3D always means depth, layers and parallax**: things have their places in one world and are seen by one eye.
  `src/stage/` is the only folder that talks to three.js.
- **Characters are drawings on a skeleton in space**, the doodles and the folk alike (the swan is a sheet): the joints are
  in space, but what is seen is never a solid, only flat drawn cards along limbs, head and face, and fins for what hangs
  (capes, long hair), each turning to the eye; so a figure reads as a drawing. Thin lines that take some of the colour
  they surround, and only around a figure's parts, never between two that meet: limbs have no seams. What a figure is made of is a pure description (`src/form/`); `src/ink/parts.js` paints each card;
  `src/stage/figure.js` puts the cards on the joints, lights them and lets them throw shadows.
- **Light and shadow** (tricks read in Drago-Go): a card knows how the thing it shows is rounded (a picture of slopes,
  as a normal map), and the sun lights it in two tones with a warm seam, the sky on what faces up and the ground on what
  faces down. Figures and standing sheets throw their shadow on the ground along the same sun; where several fall on one
  spot the ground is darkened once (a stencil). One sun for all: `LIGHT` in `src/stage/stage.js`.
- **Every picture is drawn by code** (`src/ink/`); the game runs without image files. A painted sheet may replace a drawn
  one later, never the other way round as a requirement.
- **The red**: the world has no red until the pot is found (`inksOf(red)`, `body.has-red`). Never show the stolen red early.
- **Wearables are data**: a thing has a slot, a shape (`draw`, parts in `src/form/worn.js`) and traits. What it does
  comes from the traits and from the drives of the folk, never from the thing's name. Changing clothes is an action (`wear`)
  like any other, so the save stays a replay; it costs no time. Look at `?figures` after touching a body or a garment:
  every head thing on every hair, every coat on every build.
- **Stable layout**: fixed sizes or shares of the window; nothing moves because a text or a value changed. Touch targets ≥ 48 px.
- **Offline**: after the first visit everything works without a network; whatever a screen needs is in the precache.
- **Privacy**: no accounts, no personal data, no network calls beyond the game's own files.
- Only free libraries and assets (open source, CC0/CC-BY). Record source and licence in `CREDITS.md`.
- Small files, one job per file, no dead code. Pure logic gets a test in `tests/`; a red test blocks the deploy.
- `References/` and `devlog/` are local and git-ignored. Never commit them.

## Layout

```
index.html              shell
src/main.js             title page, opens the book (the yard and three.js load then); ?figures opens figures.js
src/figures.js          everybody on one stage: the peoples in their range, the cast, every doodle in every thing
src/title.js            the title page
src/update.js           registers the service worker; a new version is shown on the next visit to the title page
src/sw.js               the service worker: keeps the whole game on the device
src/save.js             the chronicle on the device: seed and actions
src/random.js           luck by name: chance(), pick(), die(), seeded()
src/style.css           global style and colour tokens
src/data/court.js       the court of Dol Amroth: hours, places, the pot, folk with drives, roles, difficulties
src/data/party.js       the three doodles, their attributes and skills
src/data/wearables.js   capes, cloth and armour: slots, things with traits, what each doodle has on, what traits do
src/data/peoples.js     the peoples: how each is built, its ears, its range of skin and hair
src/data/looks.js       who is of which people and what is their own: the doodles (BUILDS), the folk and their clothes (FOLK_LOOKS)
src/data/yard.js        what stands where in the yard, and the eye
src/data/words.js       every word the game says; events become lines here
src/sim/world.js        the court that runs by itself: tick(), createWorld()
src/sim/check.js        a throw of two dice and a skill, and what the doer's dress does to it
src/sim/game.js         start(), act(game, action) -> { game, events }, replay()
src/ink/                pen.js (lines, colours, hatching, limbs with width), parchment.js, folk.js, scenery.js, ground.js, border.js
src/ink/art.js          fetches the painted pictures and draws them on sheets; without the pot their red is grey
src/data/art.js         the painted pictures and their sizes (written by scripts/paint/cut.py)
public/art/             the painted pictures (webp)
src/ink/face.js         what is drawn on a face, and the weaves of cloth; parts.js: a part of a figure painted on its card
src/form/pose.js        a figure's stance as numbers (pure): its step seen from the side, and as joints and turns in space
src/form/body.js        a figure as parts in space (pure); worn.js: what it wears as parts
src/stage/stage.js      sheets and figures in real depth, one sun; figure.js: a figure as drawn cards on joints, lit, with shadows; walk.js: walking as numbers (pure)
src/play/yard.js        the yard as a scene: sheets, folk, doodles, the eye
src/play/panel.js       the text column: hour, candle-marks, lines, choices
src/play/play.js        the way through a game
src/play/wardrobe.js    the page where the doodles are dressed
src/play/cast.js        a few figures in a small window of their own (wardrobe, title page)
public/manifest.json    PWA manifest (relative paths)
scripts/gen-icons.mjs   draws the PWA icons (prebuild)
scripts/paint/          paint.py: paints with FLUX.2 klein on this computer's ComfyUI (jobs.json: what is asked for);
                        cut.py: cuts the paintings out into public/art/ (cut.json: which, how large)
tests/                  node --test
```

## Commands

```bash
npm install
npm run dev        # http://localhost:8090   (?seed=anything for the same day again)
npm test
npm run build      # -> dist/
npm run preview    # serves dist/ on :8090 (real service worker)
```

## Branches and deploy

- Release: https://manuelkugelmann.github.io/FolioTwelve/ (`main`)
- Dev: https://manuelkugelmann.github.io/FolioTwelve/dev/ (`dev`)
- Any other branch: `https://manuelkugelmann.github.io/FolioTwelve/<branch-slug>/`
- Work happens on `dev` or on a branch off `dev`. **Never push to `main`**: a merge to `main` is a release, and only the
  owner decides that.
- Every push is tested, built and published (`.github/workflows/deploy.yml`); a red test blocks the deploy.
- Release and dev share one origin. The service worker has no navigation fallback on purpose (the release worker would
  otherwise answer `/dev/`), the save is named by the folder the game is served from (`src/save.js`), and manifest paths
  stay relative.

## Environment traps (Windows)

- In Git Bash, `--base=/FolioTwelve/` gets mangled into a Windows path: prefix `MSYS_NO_PATHCONV=1`.
- Headless checks need WebGL: launch Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader`.
