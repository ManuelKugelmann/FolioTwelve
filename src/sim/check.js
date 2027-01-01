// A throw: two dice and what a doodle is good at against what the thing needs, and what its dress does to that. Pure.
import { FOLK } from '../data/court.js';
import { PARTY, SKILLS } from '../data/party.js';
import { REGARD, STEALTH, WEARABLES } from '../data/wearables.js';
import { die } from '../random.js';

/** What a skill adds to the dice: the skill itself and half of the two attributes that help. */
export function bonusOf(skill) {
    const { by, pair } = SKILLS[skill], { attributes, skills } = PARTY[by];
    return (skills[skill] ?? 0) + Math.floor((attributes[pair[0]] + attributes[pair[1]]) / 2);
}

/** The traits of everything somebody has on. outfit: { slot: thing or null } */
export const traitsOf = (outfit) => [...new Set(Object.values(outfit).flatMap((item) => (item ? WEARABLES[item].traits : [])))];

/** What the doer's dress does to a throw: one up for a trait that is respected (or helps to go unseen), one down for one
 *  that is scorned (or gives the doer away). who: the one it is tried on. -> { much: -1 | 0 | 1, liked, scorned: a trait or null } */
export function dressOf(skill, outfits, who) {
    const { by, dress } = SKILLS[skill], worn = traitsOf(outfits[by]);
    const drive = (trait) => FOLK[who].drives[REGARD.speaks[trait]];
    const [helps, hinders] = dress === 'stealth' ? [STEALTH.helps, STEALTH.hinders]
        : dress === 'regard' ? [Object.keys(REGARD.speaks).filter((trait) => drive(trait) >= REGARD.respects), Object.keys(REGARD.speaks).filter((trait) => drive(trait) <= REGARD.scorns)]
            : [[], []];
    const liked = helps.find((trait) => worn.includes(trait)) ?? null, scorned = hinders.find((trait) => worn.includes(trait)) ?? null;
    return { much: (liked ? 1 : 0) - (scorned ? 1 : 0), liked, scorned };
}

/** dress: what dressOf says; luck: what this throw is named by, so the same game throws the same dice again. */
export function roll(skill, needs, dress, ...luck) {
    const dice = [die(...luck, 'first'), die(...luck, 'second')], bonus = bonusOf(skill), total = dice[0] + dice[1] + bonus + dress.much;
    return { type: 'roll', skill, by: SKILLS[skill].by, dice, bonus, dress, total, needs, ok: total >= needs };
}
