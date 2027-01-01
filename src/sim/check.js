// A throw: two dice and what a doodle is good at against what the thing needs. Pure.
import { PARTY, SKILLS } from '../data/party.js';
import { die } from '../random.js';

/** What a skill adds to the dice: the skill itself and half of the two attributes that help. */
export function bonusOf(skill) {
    const { by, pair } = SKILLS[skill], { attributes, skills } = PARTY[by];
    return (skills[skill] ?? 0) + Math.floor((attributes[pair[0]] + attributes[pair[1]]) / 2);
}

/** luck: what this throw is named by, so the same game throws the same dice again. */
export function roll(skill, needs, ...luck) {
    const dice = [die(...luck, 'first'), die(...luck, 'second')], bonus = bonusOf(skill), total = dice[0] + dice[1] + bonus;
    return { type: 'roll', skill, by: SKILLS[skill].by, dice, bonus, total, needs, ok: total >= needs };
}
