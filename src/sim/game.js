// The game as a reducer: act(game, action) -> { game, events }. Pure and deterministic, so a save is nothing but the
// seed and the list of actions, and replay(seed, actions) is the game again. The page only shows events and sends actions.
import { DIFFICULTY, FOLK, MARKS, MARKS_PER_HOUR, PLACES } from '../data/abbey.js';
import { PARTY } from '../data/party.js';
import { OUTFITS, SLOTS, WEARABLES } from '../data/wearables.js';
import { dressOf, roll } from './check.js';
import { createWorld, keyOf, ownersWord, SUSPECTS, tick } from './world.js';

export const start = (seed) => ({ seed, world: createWorld(seed), marks: 0, diary: [], told: {}, wary: {}, outfits: structuredClone(OUTFITS), found: null, over: null });

export const marksLeft = (game) => MARKS - game.marks;

/** What somebody says next, when they say something: their own story first, then what touches the scriptorium, first-hand before hearsay. */
function nextWord(game, who) {
    const { world } = game, said = game.told[who] ?? [];
    const rank = (item) => (item.lie || item.kind === 'full' ? 0 : item.kind === 'entered' || item.where === 'scriptorium' ? 1 : 3) + (item.via.length ? 1 : 0);
    const all = who === ownersWord(world).by ? [ownersWord(world), ...world.knows[who]] : world.knows[who];
    return all.filter((item) => !said.includes(keyOf(item))).sort((a, b) => rank(a) - rank(b) || b.hour - a.hour)[0] ?? null;
}

const ACTS = {
    /** Nib asks straight out: one thing they know, if they care to tell. */
    ask(game, { who }, events) {
        if (!FOLK[who].speaks) { events.push({ type: 'honk', who }); return; }
        const thrown = roll('persuasion', DIFFICULTY.ask + FOLK[who].guard + (game.wary[who] ?? 0), dressOf('persuasion', game.outfits, who), game.seed, 'throw', game.marks);
        events.push(thrown);
        if (!thrown.ok) { game.wary[who] = (game.wary[who] ?? 0) + 1; events.push({ type: 'silent', who }); return; }
        const item = nextWord(game, who);
        if (!item) { events.push({ type: 'empty', who }); return; }
        game.told[who] = [...(game.told[who] ?? []), keyOf(item)];
        game.diary.push({ kind: 'said', speaker: who, item, verdict: null, from: null });
        events.push({ type: 'statement', who, entry: game.diary.length - 1 });
    },
    /** Blot watches from the side: hands, and what is under the habit. */
    watch(game, { who }, events) {
        const thrown = roll('observation', DIFFICULTY.watch, dressOf('observation', game.outfits, who), game.seed, 'throw', game.marks), { world } = game;
        events.push(thrown);
        if (!thrown.ok) { events.push({ type: 'unseen', who }); return; }
        const seen = { kind: 'seen', who, stained: Boolean(FOLK[who].stained) || world.theft.by === who, carrying: world.pot.heldBy === who, hour: world.hour };
        game.diary.push(seen);
        events.push({ type: 'seen', who, entry: game.diary.length - 1 });
    },
    /** Gloss goes through what somebody said: seen with their own eyes, heard from somebody, or made up. */
    cross(game, { who }, events) {
        if (!FOLK[who].speaks) { events.push({ type: 'honk', who }); return; }
        const open = game.diary.map((entry, index) => [entry, index]).filter(([entry]) => entry.kind === 'said' && entry.speaker === who && !entry.verdict);
        if (!open.length) { events.push({ type: 'unasked', who }); return; }
        const thrown = roll('intrigue', DIFFICULTY.cross + FOLK[who].deceit, dressOf('intrigue', game.outfits, who), game.seed, 'throw', game.marks);
        events.push(thrown);
        if (!thrown.ok) { game.wary[who] = (game.wary[who] ?? 0) + 1; events.push({ type: 'slipped', who }); return; }
        for (const [entry] of open) Object.assign(entry, entry.item.lie ? { verdict: 'invented' } : entry.item.via.length ? { verdict: 'heard', from: entry.item.via.at(-1) } : { verdict: 'seen' });
        events.push({ type: 'verdicts', who, entries: open.map(([, index]) => index) });
    },
    /** Blot looks into the dark corners of a place. */
    search(game, { where }, events) {
        const thrown = roll('search', DIFFICULTY.search, dressOf('search', game.outfits, null), game.seed, 'throw', game.marks), { pot, hour } = game.world;
        events.push(thrown);
        if (!thrown.ok) { events.push({ type: 'overlooked', where }); return; }
        const found = pot.hidden && pot.at === where;
        if (found) game.found = where;
        game.diary.push({ kind: 'searched', where, found, since: found ? pot.since : null, hour });
        events.push({ type: 'searched', where, entry: game.diary.length - 1 });
    }
};

/** One thing the doodles do. Fails loudly on what the page must never send. */
export function act(before, action) {
    if (before.over) throw new Error('The chronicle is closed: nothing more can be done.');
    const game = structuredClone(before), events = [];
    if (action.type === 'accuse') {
        if (!SUSPECTS.includes(action.who)) throw new Error(`Nobody called ${action.who} can be accused.`);
        game.over = { accused: action.who, thief: game.world.theft.by, right: action.who === game.world.theft.by };
        return { game, events: [{ type: 'ended', ...game.over }] };
    }
    // Changing clothes takes no time: a doodle is redrawn in a moment, at any hour.
    if (action.type === 'wear') {
        const { who, slot, item } = action;
        if (!PARTY[who] || !SLOTS.includes(slot)) throw new Error(`Nobody called ${who} has a ${slot} to dress.`);
        if (item !== null && WEARABLES[item]?.slot !== slot) throw new Error(`${item} is nothing to wear on the ${slot}.`);
        game.outfits[who][slot] = item;
        return { game, events: [{ type: 'worn', who, slot, item }] };
    }
    if (!ACTS[action.type]) throw new Error(`Unknown action: ${action.type}`);
    if (action.type === 'search' ? !PLACES[action.where] : !FOLK[action.who]) throw new Error(`Action ${action.type} has nobody and nowhere to go to.`);
    if (marksLeft(game) <= 0) throw new Error('It is Vespers: only an accusation is left.');
    ACTS[action.type](game, action, events);
    game.marks++;
    if (game.marks % MARKS_PER_HOUR === 0) events.push({ type: 'hour', hour: game.world.hour + 1, moves: tick(game.world) });
    if (marksLeft(game) === 0) events.push({ type: 'vespers' });
    return { game, events };
}

/** The game that a seed and a list of actions lead to. */
export const replay = (seed, actions) => actions.reduce((game, action) => act(game, action).game, start(seed));
