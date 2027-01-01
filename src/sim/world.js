// The abbey as a small world that runs by itself (after AdventureCraft: fundamental state only, rules without agency,
// roles as reactive agency, knowledge as things that are passed on and go wrong on the way). Pure: no DOM, no clock,
// no Math.random; the same seed gives the same morning. Nothing here knows who the thief "should" be.
import { FOLK, GOSSIP, HOURS, MORNING, PLACES, POT, ROLES } from '../data/abbey.js';
import { chance, pick } from '../random.js';

const IDS = Object.keys(FOLK), SPEAKERS = IDS.filter((id) => FOLK[id].speaks);
export const SUSPECTS = IDS.filter((id) => FOLK[id].suspect);

/** Two things somebody knows are the same thing when they say the same. */
export const keyOf = ({ kind, who, where = '', hour }) => `${kind}:${who}:${where}:${hour}`;
const knows = (world, id, item) => world.knows[id].some((known) => keyOf(known) === keyOf(item));

/** Does what somebody knows match what happened? */
export function isReal(world, { kind, who, where, hour }) {
    const was = world.log[hour]?.[who];
    return kind === 'at' ? was === where : kind === 'entered' ? was === POT.home : true;
}

/** Role: where somebody goes this hour. */
function goes(world, id, hour) {
    const holds = world.pot.heldBy === id;
    const rule = ROLES[FOLK[id].role].find((one) => (!one.hours || one.hours.includes(HOURS[hour])) && (!one.holds || holds));
    return pick(rule.go, world.seed, hour, 'goes', id);
}

/** Rule: who carries the pot out of the scriptorium puts it down, out of sight, in the first place they come to. */
function stash(world, hour) {
    const { pot, where } = world;
    if (!pot.heldBy || where[pot.heldBy] === POT.home) return;
    Object.assign(pot, { at: where[pot.heldBy], hidden: true, since: hour, heldBy: null });
}

/** Rule: everybody sees who is with them, and who is in the places their own place looks into. */
function see(world, hour) {
    const { where } = world;
    for (const a of SPEAKERS) for (const b of IDS) {
        if (a === b) continue;
        const item = where[a] === where[b] ? { kind: 'at', who: b, where: where[b], hour }
            : PLACES[where[a]].sees.includes(where[b]) && where[b] === POT.home ? { kind: 'entered', who: b, hour } : null;
        if (item && !knows(world, a, item)) world.knows[a].push({ ...item, by: a, via: [], lie: false });
    }
}

/** Rule: who is alone with the pot and wants it more than their conscience holds them back takes it, and has a story ready. */
function steal(world, hour) {
    const { pot, where, seed } = world;
    if (pot.heldBy || pot.hidden || pot.at !== POT.home) return;
    const there = IDS.filter((id) => where[id] === POT.home);
    if (there.length !== 1 || there[0] === POT.owner) return;
    const [id] = there, { drives } = FOLK[id], weigh = (weights) => Object.entries(weights).reduce((sum, [drive, much]) => sum + much * drives[drive], 0);
    if (weigh(POT.appeals) - weigh(POT.holdsBack) + (chance(seed, hour, 'tempted', id) * 2 - 1) * POT.mood < POT.threshold) return;
    Object.assign(pot, { heldBy: id, at: null });
    world.theft = { by: id, hour };
    if (!FOLK[id].speaks) return;
    const blamed = pick(SUSPECTS.filter((other) => other !== id), seed, hour, 'blames', id);
    world.knows[id].unshift({ kind: 'entered', who: blamed, hour, by: id, via: [], lie: true });
}

/** Rule: the owner at his desk sees whether the pot still stands there. */
function miss(world, hour) {
    const { pot, where } = world;
    if (where[POT.owner] !== POT.home) return;
    if (pot.at === POT.home && !pot.hidden) pot.lastSeen = hour;
    else pot.noticed ??= hour;
}

/** Rule: who stand together tell each other one thing, and sometimes it arrives with the wrong name in it. */
function gossip(world, hour) {
    const { where, seed } = world, told = [];
    for (const a of SPEAKERS) for (const b of SPEAKERS) {
        if (a === b || where[a] !== where[b]) continue;
        const worth = world.knows[a].filter((item) => item.who !== b && item.hour < hour && !knows(world, b, item));
        if (!worth.length) continue;
        const item = pick(worth, seed, hour, 'tells', a, b), heard = { ...item, via: [...item.via, a], lie: false };
        if (chance(seed, hour, 'garbles', a, b) < GOSSIP.garbled) heard.who = pick(IDS.filter((id) => id !== a && id !== b && id !== heard.who), seed, hour, 'means', a, b);
        told.push([b, heard]);
    }
    for (const [b, heard] of told) if (!knows(world, b, heard)) world.knows[b].push(heard);
}

/** One hour passes. -> who went where: [{ who, from, to }] */
export function tick(world) {
    const hour = world.hour + 1, before = world.where;
    if (hour >= HOURS.length) throw new Error('The day has no hour after Vespers.');
    world.hour = hour;
    world.where = Object.fromEntries(IDS.map((id) => [id, goes(world, id, hour)]));
    world.log.push(world.where);
    stash(world, hour); see(world, hour); steal(world, hour); miss(world, hour); gossip(world, hour);
    return IDS.filter((id) => before[id] !== world.where[id]).map((id) => ({ who: id, from: before[id] ?? null, to: world.where[id] }));
}

function morning(seed) {
    const world = {
        seed, hour: -1, where: {}, log: [], theft: null,
        knows: Object.fromEntries(IDS.map((id) => [id, []])),
        pot: { at: POT.home, heldBy: null, hidden: false, since: null, lastSeen: null, noticed: null }
    };
    for (let n = 0; n < MORNING; n++) tick(world);
    return world;
}

/** The abbey at the end of the morning, with the red ink gone. A morning in which nobody took it is no story: the next
 *  one is tried (AdventureCraft: tune the start until the world has the property that is wanted, then let it run). */
export function createWorld(seed) {
    for (let n = 0; n < 500; n++) {
        const world = morning(`${seed}/${n}`);
        if (world.theft) return world;
    }
    throw new Error(`No morning of seed ${seed} loses its red ink: the roles or drives in data/abbey.js no longer allow a theft.`);
}

/** What the owner has to say about his pot: when he last saw it, and when he found it gone (null: he has not looked yet). */
export const ownersWord = (world) => ({ kind: 'full', who: POT.owner, hour: world.pot.lastSeen, gone: world.pot.noticed, by: POT.owner, via: [], lie: false });
