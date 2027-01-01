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

How the first draft read that (Claude's reading, not the owner's word; change it when the owner says otherwise):

- **DraGo** (`C:\Projects\Drago-Go`): its tech and its way of working, and depth as it does it: drawn sheets standing in one
  world, seen by one eye. Pictures are code-drawn for now, as DraGo's fallbacks are.
- **Order of the Stick**: stick-figure heroes who know they are in a game with rules and dice, and joke about it.
- **AdventureCraft** (the owner's `adventurecraft_WIP`, `adventurecraft_HTN_GOAP`, `adventurecraft_SimpleSim` on GitHub):
  a deterministic world of nodes with drives, rules without agency, roles as reactive agency, knowledge that is passed on
  and goes wrong. No scripted story: the culprit comes out of the simulation.
- **Pentiment-like**: the look of a manuscript, a mystery among the folk of an abbey, time that runs out before every lead
  is followed.

Not in the brief = not decided. Genre details, setting, names, length, combat, fonts, sound, language: all open.

## Rules

- **Inspiration only.** No characters, names, text, art or fonts from Order of the Stick, Pentiment or any other work.
  Stick figures and the look of medieval manuscripts belong to nobody; the doodles, the abbey and every line are our own.
- **Code is English**: identifiers, file and directory names, comments, docs, commit messages. UI text is English for now.
- **Pure rules**: everything in `src/sim/` is deterministic: no DOM, no `Math.random`, no `Date.now`. Luck comes from
  `src/random.js`, named by seed, hour, rule and subject. A save is the seed and the list of actions; `replay` is the game.
  The page only sends actions and shows events.
- **Fail early**: the rules throw on what must not happen; no silent fallbacks.
- **No scripted events**: what happens in the abbey comes out of drives, roles and rules in `src/data/abbey.js`. A morning
  without a theft is not patched, the next seed is tried.
- **Content as data** in `src/data/`, not as special cases in code. Every word of the story (narration, what folk and doodles say,
  choices, diary) is in `src/data/words.js`; only the labels of the shell sit with their screens (`title.js`, `panel.js`, name tags in `looks.js`).
- **3D always means depth, layers and parallax**: things have their places in one world and are seen by one eye.
  `src/stage/stage.js` is the only file that talks to three.js.
- **Every picture is drawn by code** (`src/ink/`); the game runs without image files. A painted sheet may replace a drawn
  one later, never the other way round as a requirement.
- **The red**: the world has no red until the pot is found (`inksOf(red)`, `body.has-red`). Never show the stolen red early.
- **Wearables are data**: a thing has a slot, a picture (`draw`, a layer set in `src/ink/garb.js`) and traits. What it does
  comes from the traits and from the drives of the folk, never from the thing's name. Changing clothes is an action (`wear`)
  like any other, so the save stays a replay; it costs no time. Look at `?figures` after touching a body or a garment.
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
src/figures.js          the doodles on one sheet: every step, every thing of the wardrobe (for looking at them)
src/title.js            the title page
src/update.js           registers the service worker; a new version is shown on the next visit to the title page
src/sw.js               the service worker: keeps the whole game on the device
src/save.js             the chronicle on the device: seed and actions
src/random.js           luck by name: chance(), pick(), die(), seeded()
src/style.css           global style and colour tokens
src/data/abbey.js       hours, places, the pot, folk with drives, roles, difficulties
src/data/party.js       the three doodles, their attributes and skills
src/data/wearables.js   capes, cloth and armour: slots, things with traits, what each doodle has on, what traits do
src/data/looks.js       how the folk look, the doodles' bodies (BUILDS), sizes of the figure sheets
src/data/yard.js        what stands where in the yard, and the eye
src/data/words.js       every word the game says; events become lines here
src/sim/world.js        the abbey that runs by itself: tick(), createWorld()
src/sim/check.js        a throw of two dice and a skill, and what the doer's dress does to it
src/sim/game.js         start(), act(game, action) -> { game, events }, replay()
src/ink/                pen.js (lines, colours, hatching, limbs with width), parchment.js, folk.js, scenery.js, ground.js, border.js
src/ink/stick.js        a doodle in layers: limbs, trunk, head, what it holds; pose.js: its stance as numbers (pure)
src/ink/garb.js         what is worn, drawn as layers over a doodle
src/stage/stage.js      sheets in real depth; walk.js: walking as numbers (pure)
src/play/yard.js        the yard as a scene: sheets, folk, doodles, the eye
src/play/panel.js       the text column: hour, candle-marks, lines, choices
src/play/play.js        the way through a game
src/play/wardrobe.js    the page where the doodles are dressed
public/manifest.json    PWA manifest (relative paths)
scripts/gen-icons.mjs   draws the PWA icons (prebuild)
tests/                  node --test
```

## Commands

```bash
npm install
npm run dev        # http://localhost:8090   (?seed=anything for the same abbey again)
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
