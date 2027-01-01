// A throw: one open-ended hundred-sided die and what a companion is good at, against what the thing needs, and what
// their dress does to that. Our own rules (see data/party.js). Pure.
import { FOLK } from '../data/court.js';
import { PARTY, rankBonus, SKILLS, statBonus } from '../data/party.js';
import { REGARD, STEALTH, WEARABLES } from '../data/wearables.js';
import { d100 } from '../random.js';

/** From `high` up a die is thrown again and added; down to `low` it is thrown again and taken off. What dress is worth. */
export const OPEN = { high: 96, low: 5 }, DRESS = 10;

/** What somebody adds to a throw for a skill: { stats: of the two stats that help, ranks: of what they learned }.
 *  who: one of the party; left out, the one who does it in the game. */
export function bonusParts(skill, who = SKILLS[skill].by) {
    const { pair } = SKILLS[skill], { stats, skills } = PARTY[who];
    return { stats: statBonus(stats[pair[0]]) + statBonus(stats[pair[1]]), ranks: rankBonus(skills[skill] ?? 0) };
}
export function bonusOf(skill, who) {
    const { stats, ranks } = bonusParts(skill, who);
    return stats + ranks;
}

/** One open-ended throw. A die of 96 or more is thrown again and added, and again as long as it stays that high;
 *  a first die of 5 or less is thrown again and taken off, with the same chain. luck: what the throw is named by.
 *  -> { throws: every die as it fell, rolled: what they come to } */
export function openEnded(...luck) {
    const throws = [d100(...luck, 0)], [first] = throws;
    if (first < OPEN.high && first > OPEN.low) return { throws, rolled: first };
    let more = 0;
    do { throws.push(d100(...luck, throws.length)); more += throws.at(-1); } while (throws.at(-1) >= OPEN.high);
    return { throws, rolled: first >= OPEN.high ? first + more : first - more };
}

/** The traits of everything somebody has on. outfit: { slot: thing or null } */
export const traitsOf = (outfit) => [...new Set(Object.values(outfit).flatMap((item) => (item ? WEARABLES[item].traits : [])))];

/** What the doer's dress does to a throw: DRESS up for a trait that is respected (or helps to go unseen), as much down
 *  for one that is scorned (or gives the doer away). who: the one it is tried on. -> { much: -DRESS | 0 | DRESS, liked, scorned: a trait or null } */
export function dressOf(skill, outfits, who) {
    const { by, dress } = SKILLS[skill], worn = traitsOf(outfits[by]);
    const drive = (trait) => FOLK[who].drives[REGARD.speaks[trait]];
    const [helps, hinders] = dress === 'stealth' ? [STEALTH.helps, STEALTH.hinders]
        : dress === 'regard' ? [Object.keys(REGARD.speaks).filter((trait) => drive(trait) >= REGARD.respects), Object.keys(REGARD.speaks).filter((trait) => drive(trait) <= REGARD.scorns)]
            : [[], []];
    const liked = helps.find((trait) => worn.includes(trait)) ?? null, scorned = hinders.find((trait) => worn.includes(trait)) ?? null;
    return { much: ((liked ? 1 : 0) - (scorned ? 1 : 0)) * DRESS, liked, scorned };
}

/** dress: what dressOf says; luck: what this throw is named by, so the same game throws the same dice again.
 *  -> the event: throws, rolled (see openEnded), stats, ranks, bonus (their sum), dress, total, needs, ok */
export function roll(skill, needs, dress, ...luck) {
    const { throws, rolled } = openEnded(...luck), { stats, ranks } = bonusParts(skill), total = rolled + stats + ranks + dress.much;
    return { type: 'roll', skill, by: SKILLS[skill].by, throws, rolled, stats, ranks, bonus: stats + ranks, dress, total, needs, ok: total >= needs };
}
