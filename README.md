# Folio Twelve

A 2.5D RPG kept in the margins of a manuscript. Runs in the browser and installs as an app (PWA). **Draft.**

| | Link | Branch |
|---|---|---|
| **Release** | https://manuelkugelmann.github.io/FolioTwelve/ | `main` |
| **Dev** | https://manuelkugelmann.github.io/FolioTwelve/dev/ | `dev` |

Open it in Chrome on a phone and tap **Install app** (or menu ⋮ → "Add to Home screen"). Release and dev install side by
side and keep separate chronicles.

![The court yard of Dol Amroth](docs/yard.png)

Dol Amroth, the library of the Prince. Folio twelve of the Book of the Swan-ships tells of six companions who came up
from the quay: an arms master of the High Men, a thief, a fire mage, a sailor, an elf who reads the weather and a man of
the plains. Then the pot of vermilion was gone: no red, no capitals, no rubrics, no sails at sunset. At Sundown the
Keeper of the Books scrapes the unfinished pages clean, and whoever is written on them. The six have nine candle-marks
to find out who took it.

The place is borrowed from The Lord of the Rings; the folk, the book and the story are this game's own.

## What it combines

| From | What |
|---|---|
| **DraGo** | The tech and the way of working: Vite + plain JavaScript (ESM), no framework, three.js, an installable offline PWA, pictures drawn by code, drawn sheets standing in real depth so near things pass far ones, content as data, pure rules with tests. |
| **Stick-figure comics** | Half-chibi heroes who know there are dice: they have stats, they throw, and they say so out loud. |
| **AdventureCraft** | The court is a small deterministic world: folk have drives and roles, rules have no agency, knowledge is passed on and goes wrong on the way. Nobody scripts the thief: a seed is run through the morning and whoever was alone with the pot and wanted it enough took it. |
| **Manuscripts** | The look: parchment, ink lines, flat colour, woodcut shade, rubrics. The world has no red until the pot is found. |

## What is in the draft

- **One place in depth**: the court yard with library, sea-tower, arcade, well, quay and garden, as painted pictures
  (white stonework of an ancient sea-empire, watercolour over pencil; painted locally with FLUX.2 klein) standing in real depth before the sea. Tap the page to walk,
  folk to talk to them, places to search them.
- **A party of six** with sheets of their own: Astaron asks straight out (Persuasion), Drûn watches from the side
  (Observation), Hâgbart searches (Search), Sûlwen goes through what somebody said: seen, heard from somebody, or made
  up (Lore); Erdan Fuxfell and Tarn have their say. (Sûlwen and Tarn are placeholder names.)
- **A throw** is percentile and open-ended, a system of our own: one d100, thrown again and added from 96 up, thrown
  again and taken off from 5 down, plus two stats, the ranks of the skill and the dress, against what the thing needs.
- **Lanes**: the party walks on strips of ground with depth, as in a side-scroller, that meet in junctions and may run
  any course. The eye goes along and looks a little the way they walk, so the lane runs into the picture and the citadel
  stands at the horizon.
- **Capes, cloth and armour**: the party has a wardrobe (tab "Dress"): four slots,
  sixteen things, drawn over them in layers. Things have traits, folk have drives: a mail shirt impresses the butler
  and puts off the master of the library, iron clinks when Drûn wants to go unseen. Changing costs no time and is part of the save.
- **Drawings on a skeleton**: everybody has their joints in space and moves as people do (stances and walks baked from
  an open animation library; feet are put on the ground and hands on what they hold by inverse kinematics; heads turn
  to what their owners look at, eyes blink). What is seen is painted: bendy drawn cards along arms and legs, cards for
  clothes, and real shapes for head, face, hair (a cap of hair with locks growing from it), hats and capes. A cape is
  laid over the figure for every picture: body and armour are solids with a distance to their skin, and the cloth
  goes out past them, so an elbow or a hand lifts it and nothing comes through. The
  sun lights them in two close tones with a crisp edge and they throw shadows on the ground, as the houses and trees do.
- **The peoples of Middle-earth**: everybody is one of a people (Men of the coast, High Men, Elves, Halflings, Dwarves,
  Orcs), each with its build, its ears and a range of skin and hair; stick figures with a little more to them: hair,
  beards, large eyes. `?figures` shows every people, the cast, and everybody of the party in every thing.
- **Five of the folk**, four of them suspects, one of them a swan. They move by the hour, gossip, and garble what they hear.
  The thief has a story ready, and the pot lies where the thief went next.
- **Nine candle-marks**: three to the hour, from Forenoon to Sundown. Then the Keeper of the Books comes and somebody has to be named.
- **A diary** of what was said, seen and found. The save is the seed and the list of actions; the game is their replay.
- `?seed=anything` gives the same day again.

## Run it

```bash
npm install
npm run dev      # http://localhost:8090
npm test
npm run build    # -> dist/
npm run preview  # serves dist/ on :8090, with the real service worker
```

## Layout

```
src/sim/      the rules: world.js (the court that runs by itself), check.js (a throw), game.js (act, replay). Pure.
src/data/     the court, the party, the yard and every word the game says
src/ink/      the pen: parchment, faces, scenery, ground, border; art.js draws the painted pictures
src/form/     figures as parts in space: bodies, what they wear, how they stand and walk. Pure.
src/stage/    sheets in real depth (the only file that talks to three.js), and walking as numbers
src/play/     the open book: the yard as a scene, the text column, the way through a game
tests/        node --test
```

## Not decided, not done

The balance is untuned: watching the right suspect early catches a thief who still carries the pot, and makes gossip and
cross-examination skippable in many games. Fonts are whatever the device has (a serif hand for the folk, a comic hand for the party). No sound. One scene, one
mystery. The name is a working title. The scenery is painted, with a drawing by code behind each picture for when it cannot be fetched; figures, ground and page are drawn by code.

Where the pictures and libraries come from: [`CREDITS.md`](CREDITS.md).
