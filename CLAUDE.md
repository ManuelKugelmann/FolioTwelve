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

> More gondorian architecture, not so european

> Clothes layering, z correct. More natural limbs

> Half-chibi proportions. Similar to order of the stick.

> Lane = 2.5d walkable strip like in castle smashers.

> Headpos / shape

> A little bit of shape. Simple. Nose, ears, ...

> Haircards. Look at drag-go for details on dragon meshes

> Other color than pink for transparency ?

> More 'tube' like, bendy limbs... intermefiste between niw and before.

> Hair, gat, face... real 3d depths, real 3d cards or shapes

> Painted look, not 3d look. Correct perspective (limited viewpoint options) . Parallax. Projective texturing,...

> Less shading. Subtle. Animelike (quantized + glints)

> Match painterly styles

> Inverse kinematic. Foot ik. Hand ik. Lookjng, idljng, bljnkjng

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

- **The party** is six, by the owner's word: Astaron (a quarter elf among the High Men, arms master; swears by the stars,
  leads, stands in front), Drûn (a woman of the coast, thief with a little magic), Erdan Fuxfell (fire mage), Hâgbart
  (sailor), an elven storm mage and a plainsman martial artist. The last two have no names from the owner yet: `Sûlwen`
  and `Tarn` are placeholders of our own (`src/data/party.js`). The six replaced the three doodles of the first drafts;
  the book now tells of six companions who came to Dol Amroth, and an unfinished page is scraped with their tale on it.
- **"Real 3d depths … Painted look, not 3d look … Projective texturing"** was read as: depth and place are real (so
  parallax and what covers what are right), but nothing is shaded as a solid and every surface carries a painting; the
  face is laid on the head from the front. "Correct perspective (limited viewpoint options)" was read as the eye of the
  yard, which only turns a little. Paintings of a figure made for a few fixed views and laid on it from there are not
  built: ask before building them.
- **Proportions** went from four heads to six ("More natural poses and proportions") and back to a little under five
  ("Half-chibi proportions. Similar to order of the stick."): `src/data/peoples.js`. The last word counts.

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
- **Content as data** in `src/data/`, not as special cases in code. Every word of the story (narration, what folk and the party say,
  choices, diary) is in `src/data/words.js`; only the labels of the shell sit with their screens (`title.js`, `panel.js`, name tags in `looks.js`).
- **Everybody is of a people** (`src/data/peoples.js`: Men of the coast, High Men, Elves, Halflings, Dwarves, Orcs), in the
  normal range of skin and hair. Figures are stick figures with a little more to them (hair, ears, beards, large eyes, flat
  colour with one tone of shade, strong outlines): the owner's references (a stick-figure comic, a painter of this world,
  anime, two games with flat painted figures and ornament) say which qualities, and nothing of theirs is copied. No
  figure is a character of the books, the films or that comic.
- **How figures move is taken from people moving**: `src/data/moves.js` is baked by `scripts/anim/bake.py` from an open
  animation library (CC0, fetched into git-ignored `devlog/anim/`, credited in `CREDITS.md`): per frame, where each bone
  points. Figures keep their own joints and lengths (`src/form/pose.js`, `movedOf`); the rig and its model are not shipped.
  A walk's round is tied to the ground it covers (`roundOf`). To add a move: name its clip in `bake.py`, bake, use it.
- **The ends are put where they belong** (inverse kinematics, `reachOf` in `pose.js`, pure and tested): a foot that comes
  near the ground stands on it and stays where it stands while the body goes on over it (the yard remembers the spot); a
  hand that holds something is where that is held over the ground, whatever the body does. A head turns to what its
  owner looks at (whom the party has come to, the party when it is near, a glance now and then), eyes blink (a second
  picture of the face with the lids shut). When somebody blinks or glances comes from the clock and their own luck,
  never from the game's dice: a replay must not change.
- **Painted scenery**: things that only stand there are painted pictures (`public/art/`), made on the owner's computer by
  `scripts/paint/` (FLUX.2 klein, local; never a paid service without the owner's word) and never edited by hand: change
  the words in `jobs.json`, paint, cut. Each keeps its drawing by code (`src/ink/scenery.js`) for when it cannot be fetched.
  A picture may have red in it: the game takes it out until the pot is found (`src/ink/art.js`).
  The look (the owner's lines "John howe lord of the rings, lord of the rings movies restyled", "'Realistic' fantasy",
  "Less disney, more gondor, minas ...", "More gondorian architecture, not so european"): the stonework of an ancient
  sea-empire in its long decline, older than the Middle Ages: colossal smooth white walls that lean inward, almost without
  windows, shallow domes, round arches on plain thick columns, flat roofs and terraces, bronze doors green with age, a few
  carved emblems; weathered, solemn, real in form and material, under a hazy sea light; painted in watercolour over fine
  pencil, muted. Not medieval Europe: no battlements, no pointed arches, no turret roofs. Said in the prompts as qualities,
  never with the name of an artist, a film or a game. The set in the game is `realm/…` (house of records, sea-tower,
  arcade, well, the citadel on its rock) with the ship and sea of `stern/…` and trees and garden of the sets before; all
  earlier sets stay in `jobs.json`. Pictures are cut from a flat pink background (`cut.py`; `keen` for white things).
  The ground is pale flagstones (`src/ink/ground.js`). The swan-ship keeps a small plain carved swan's head on her prow.
- **The rules are our own, percentile, open-ended** (the owner: "Rolemaster rpg system adjacent": in spirit only; no table,
  number set or text of any published game is copied). A sheet (`src/data/party.js`) has eight stats from 1 to 100 and
  skills in ranks; `statBonus` and `rankBonus` say what they add. A throw (`src/sim/check.js`) is one d100, thrown again and
  added from 96 up, thrown again and taken off from 5 down, plus the two stats of the skill, its ranks and ±10 for dress,
  against what the thing needs (`DIFFICULTY`, `GRADE` in `src/data/court.js`; 101 is an even task). Every die is named by
  seed, rule, mark and its place in the chain (`src/random.js`), so a replay throws the same. Who does a skill is the best
  of the party at it (`SKILLS[...].by`; a test holds that). When the rules change what a saved chronicle would replay
  into, raise the number in the save key (`src/save.js`).
- **One walks on lanes** (`src/stage/lane.js`, pure; the lanes of a scene are data, `LANES` in `src/data/yard.js`): a lane is
  a strip of ground with depth, as in a side-scroller, from junction to junction, and may run any course seen from above
  (a curve, a ring around a castle). A tap sends the party to the nearest place on a lane; they go the shortest way over
  the junctions, one behind the other on the way the first one came. The eye goes along and looks a little the way they
  walk (`EYE`), so the lane runs into the picture and what lies ahead (the citadel) stands at the horizon, with the
  road drawn on towards it beyond where one can walk (the causeway: `PAVED`, `road` in `src/ink/ground.js`). North of
  `SHORE` the ground is water, and a plain sheet of it (`SEA`) lies on to the painted sea at the horizon: what floats
  must not stand on sand; it never turns
  far from looking across the yard, because houses are flat sheets that face it. What only stands there and is round
  (trees, name tags, far landmarks) turns to the eye about its upright; the far sea stands before the eye wherever it looks.
  Walking is only shown: the sim and the save know places, not spots.
- **3D always means depth, layers and parallax**: things have their places in one world and are seen by one eye.
  `src/stage/` is the only folder that talks to three.js.
- **Characters are drawings on a skeleton in space**, the party and the folk alike (the swan is a painted sheet): the
  joints are in space, and what is seen is painted, never a lit solid. Bodies are flat drawn cards that turn to the eye:
  one bendy card for each arm and leg (a `hose`: it bows where the two bones make a corner, a little thicker where it
  begins, with a hint of flesh: between a plain tube and a muscled limb), cards for trunk and clothes.
  What sits on a head and what hangs has real depth and its own place (`src/stage/shapes.js`): a cape as a sheet around
  the back (fins of cards flickered against what was under them): held together at the throat and falling open from there to its
  arc at the hem, in folds to a scalloped hem, its open edges turned in (`hangs` in `src/form/shape.js`, pure), cut
  as wide as the arms and what is on them reach when they hang (`armsOut`), darker inside, its line a second sheet a
  little further around. It is laid over the figure anew for every picture (`src/form/drape.js`, pure): every part of
  the body and of what is worn is a solid with a distance to its skin (`solidsOf`), and each point of the sheet goes
  straight out from the upright past all that is solid on its way (`drape`), the cloth around it with it. Nothing is
  remembered, so the same stance gives the same cape; where a limb comes to the cloth from the side the push is eased
  in, and the stage lets the cloth take its time by the wall clock (never the game's dice). Tests count that nothing
  comes through and that it does not jump: change the numbers of `DRAPE` against them, not by eye. What lies over a
  cape is marked `over` (its collar, its clasp), what is carried `carried`; shoulder pieces lie on the cloth
  (`DRAPE.shoulders`, the owner's call). Hats are turned on a lathe, the head, a cap of hair or a
  hood as shells, hair as locks (cards rooted on the skull, as the dragons of Drago-Go wear theirs: all of one head in one shape
  with one picture), the face as its drawing laid on the front of the head as from a lantern, so it goes around with it.
  Thin lines that take some of the colour they surround, and only around a figure's parts, never between two that meet.
  What covers what is right from everywhere: every spot of a card knows how far the round thing it shows stands out and
  is that much nearer in the depth of the picture (`bulgeOf` in `figure.js`, counted along where the eye looks).
  What a figure is made of is a pure description (`src/form/`); `src/ink/parts.js` paints each card as the scenery is
  painted (watercolour: a thin muted wash, grain, paint gathered at the edges, paper left bare towards the light);
  `src/stage/figure.js` puts the cards and shapes on the joints, lights them and lets them throw shadows.
- **Light and shadow** (tricks read in Drago-Go): a card knows how the thing it shows is rounded (a picture of slopes,
  as a normal map), and the sun lights it as a cel is painted: two tones that are not far apart, with a crisp edge
  between them, and a small glint on metal. Slight: the paint carries the figure, not the light. Figures and standing
  sheets throw their shadow on the ground along the same sun; where several fall on one spot the ground is darkened
  once (a stencil). One sun for all: `LIGHT` in `src/stage/stage.js`.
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
src/figures.js          everybody on one stage: the peoples in their range, the cast, everybody of the party in every thing
src/title.js            the title page
src/update.js           registers the service worker; a new version is shown on the next visit to the title page
src/sw.js               the service worker: keeps the whole game on the device
src/save.js             the chronicle on the device: seed and actions
src/random.js           luck by name: chance(), pick(), die(), seeded()
src/style.css           global style and colour tokens
src/data/court.js       the court of Dol Amroth: hours, places, the pot, folk with drives, roles, difficulties
src/data/party.js       the party of six: their sheets (stats, skills in ranks)
src/data/wearables.js   capes, cloth and armour: slots, things with traits, what each of the party has on, what traits do
src/data/peoples.js     the peoples: how each is built, its ears, its range of skin and hair
src/data/looks.js       who is of which people and what is their own: the party (BUILDS), the folk and their clothes (FOLK_LOOKS)
src/data/yard.js        what stands where in the yard, its lanes, and the eye
src/data/words.js       every word the game says; events become lines here
src/sim/world.js        the court that runs by itself: tick(), createWorld()
src/sim/check.js        a throw of two dice and a skill, and what the doer's dress does to it
src/sim/game.js         start(), act(game, action) -> { game, events }, replay()
src/ink/                pen.js (lines, colours, hatching, limbs with width), parchment.js, folk.js, scenery.js, ground.js, border.js
src/ink/art.js          fetches the painted pictures and draws them on sheets; without the pot their red is grey
src/data/art.js         the painted pictures and their sizes (written by scripts/paint/cut.py)
public/art/             the painted pictures (webp)
src/ink/face.js         what is drawn on a face, and the weaves of cloth; parts.js: a part of a figure painted on its card
src/form/pose.js        a figure's stance as numbers (pure): its step seen from the side, as joints and turns in space, and where every joint then is (placedOf: the stage poses by it)
src/form/drape.js       what hangs (a cape) as a sheet of points, what of a figure is solid under it, and the sheet laid over that (pure)
src/form/body.js        a figure as parts in space (pure); worn.js: what it wears as parts
src/stage/stage.js      sheets and figures in real depth, one sun; figure.js: a figure as drawn cards on joints, lit, with shadows; shapes.js: what sits on a head and capes as real shapes (shell, lathe, face, locks); walk.js, lane.js: walking and lanes as numbers (pure)
src/play/yard.js        the yard as a scene: sheets, folk, the party on its lanes, the eye
src/play/panel.js       the text column: hour, candle-marks, lines, choices
src/play/play.js        the way through a game
src/play/wardrobe.js    the page where the party is dressed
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
npm run dev        # http://localhost:8090   (?seed=anything for the same day again; &start=causeway,12 opens the book with the party on that lane, so many metres along it)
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
