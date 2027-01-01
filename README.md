# Folio Twelve

A 2.5D RPG kept in the margins of a manuscript. Runs in the browser and installs as an app (PWA). **Draft.**

| | Link | Branch |
|---|---|---|
| **Release** | https://manuelkugelmann.github.io/FolioTwelve/ | `main` |
| **Dev** | https://manuelkugelmann.github.io/FolioTwelve/dev/ | `dev` |

Open it in Chrome on a phone and tap **Install app** (or menu ⋮ → "Add to Home screen"). Release and dev install side by
side and keep separate chronicles.

![The court yard of Dol Amroth](docs/yard.png)

Dol Amroth, the library of the Prince. While the red ink dried, Master Ivren drew three little figures in the margin
of folio twelve of the Book of the Swan-ships: a man-at-arms, an elf with a book and, where the pen blotted, a small orc. Then the pot of vermilion was gone: no red, no capitals, no rubrics, no sails
at sunset. At Sundown the Keeper of the Books scrapes the unfinished pages clean, margins first. The three doodles have
nine candle-marks to find out who took it.

The place is borrowed from The Lord of the Rings; the folk, the book and the story are this game's own.

## What it combines

| From | What |
|---|---|
| **DraGo** | The tech and the way of working: Vite + plain JavaScript (ESM), no framework, three.js, an installable offline PWA, pictures drawn by code, drawn sheets standing in real depth so near things pass far ones, content as data, pure rules with tests. |
| **Stick-figure comics** | The heroes are doodles and know it: they have stats, they throw dice, and they say so out loud. |
| **AdventureCraft** | The court is a small deterministic world: folk have drives and roles, rules have no agency, knowledge is passed on and goes wrong on the way. Nobody scripts the thief: a seed is run through the morning and whoever was alone with the pot and wanted it enough took it. |
| **Manuscripts** | The look: parchment, ink lines, flat colour, woodcut shade, rubrics. The world has no red until the pot is found. |

## What is in the draft

- **One place in depth**: the court yard with library, sea-tower, arcade, well, quay and garden, as painted pictures
  (pale stonework of an old sea-kingdom, watercolour over pencil; painted locally with FLUX.2 klein) standing in real depth before the sea. Tap the page to walk,
  folk to talk to them, places to search them.
- **Three doodles, three approaches** (AdventureCraft's direct / indirect / structured):
  Nib asks straight out (Persuasion), Blot watches from the side and searches (Observation, Search),
  Gloss cross-examines what somebody said: seen, heard from somebody, or made up (Intrigue).
- **A throw** is two dice plus the skill plus half of two attributes, against what the thing needs.
- **Capes, cloth and armour**: the doodles have arms and legs with some width and a wardrobe (tab "Dress"): four slots,
  sixteen things, drawn over them in layers. Things have traits, folk have drives: a mail shirt impresses the butler
  and puts off the master of the library, iron clinks when Blot wants to go unseen. Changing costs no time and is part of the save.
- **Drawings on a skeleton**: the doodles and the folk have their joints in space, but what is seen is flat drawn cards
  along limbs, head and face, and fins for capes and hair, each turning to the eye. The sun lights them in two tones
  (every card knows how the thing it shows is rounded) and they throw shadows on the ground, as the houses and trees do.
- **The peoples of Middle-earth**: everybody is one of a people (Men of the coast, High Men, Elves, Halflings, Dwarves,
  Orcs), each with its build, its ears and a range of skin and hair; stick figures with a little more to them: hair,
  beards, large eyes. `?figures` shows every people, the cast, and every doodle in every thing.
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
src/data/     the court, the doodles, the yard and every word the game says
src/ink/      the pen: parchment, faces, scenery, ground, border; art.js draws the painted pictures
src/form/     figures as parts in space: bodies, what they wear, how they stand and walk. Pure.
src/stage/    sheets in real depth (the only file that talks to three.js), and walking as numbers
src/play/     the open book: the yard as a scene, the text column, the way through a game
tests/        node --test
```

## Not decided, not done

The balance is untuned: watching the right suspect early catches a thief who still carries the pot, and makes gossip and
cross-examination skippable in many games. Fonts are whatever the device has (a serif hand for the folk, a comic hand for the doodles). No sound. One scene, one
mystery. The name is a working title. The scenery is painted, with a drawing by code behind each picture for when it cannot be fetched; figures, ground and page are drawn by code.

Where the pictures and libraries come from: [`CREDITS.md`](CREDITS.md).
