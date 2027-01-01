// The six companions of folio twelve, by the owner's word (2027-01-01), and what they are good at: a sheet each.
// The rules are our own, in the spirit of the percentile role-playing games of the table: stats from 1 to 100, skills
// learned in ranks, one open-ended throw of a hundred-sided die (src/sim/check.js). No table, number or word of any
// published game is in here. After AdventureCraft a skill is still an action done in one of three approaches.

/** The stats, each 1..100; 50 is anybody. */
export const STATS = {
    strength: 'Strength', agility: 'Agility', stamina: 'Stamina', wits: 'Wits',
    memory: 'Memory', presence: 'Presence', insight: 'Insight', resolve: 'Resolve'
};

/** What a stat adds to a throw: one for every four points over 50, and as much less under it (-12..12). */
export const statBonus = (stat) => Math.trunc((stat - 50) / 4);

/** What ranks in a skill add: the first five are worth most, the next five less, every further one little.
 *  Who never learned it at all is worse off than that. */
export const RANKS = { steps: [[5, 6], [5, 4], [Infinity, 2]], none: -15 };
export function rankBonus(ranks) {
    if (ranks <= 0) return RANKS.none;
    let left = ranks, sum = 0;
    for (const [count, worth] of RANKS.steps) {
        const here = Math.min(left, count);
        sum += here * worth;
        left -= here;
    }
    return sum;
}

/** name: as it is written; short: as the others call them; calling: what they are, in a word or two (not yet a rule);
 *  stats: see STATS; skills: { skill: ranks }. Only the skills of SKILLS are thrown for so far: the others are who they are.
 *  Sûlwen and Tarn are names of our own for the two the owner has not named yet: placeholders. */
export const PARTY = {
    astaron: {
        name: 'Astaron', short: 'Astaron', calling: 'arms master', // a quarter elf among the High Men; swears by the stars; leads, and stands in front
        stats: { strength: 90, agility: 70, stamina: 92, wits: 62, memory: 58, presence: 90, insight: 66, resolve: 86 },
        skills: { persuasion: 6, arms: 9, shield: 7, command: 5 }
    },
    drun: {
        name: 'Drûn', short: 'Drûn', calling: 'thief', // a woman of the coast, with a little magic
        stats: { strength: 52, agility: 92, stamina: 60, wits: 86, memory: 64, presence: 58, insight: 90, resolve: 66 },
        skills: { observation: 6, stealth: 8, locks: 6, search: 3, charms: 2 }
    },
    erdan: {
        name: 'Erdan Fuxfell', short: 'Erdan', calling: 'fire mage',
        stats: { strength: 44, agility: 56, stamina: 58, wits: 88, memory: 90, presence: 72, insight: 70, resolve: 80 },
        skills: { fire: 8, lore: 3, persuasion: 1 }
    },
    hagbart: {
        name: 'Hâgbart', short: 'Hâgbart', calling: 'sailor',
        stats: { strength: 84, agility: 82, stamina: 86, wits: 60, memory: 56, presence: 64, insight: 78, resolve: 70 },
        skills: { search: 7, seamanship: 9, ropes: 7, observation: 2 }
    },
    sulwen: {
        name: 'Sûlwen', short: 'Sûlwen', calling: 'storm mage', // an elf; her name is a placeholder
        stats: { strength: 46, agility: 78, stamina: 54, wits: 86, memory: 90, presence: 76, insight: 84, resolve: 78 },
        skills: { lore: 6, storm: 8, observation: 3 }
    },
    tarn: {
        name: 'Tarn', short: 'Tarn', calling: 'martial artist', // a man of the plains; his name is a placeholder
        stats: { strength: 80, agility: 90, stamina: 84, wits: 58, memory: 52, presence: 56, insight: 80, resolve: 88 },
        skills: { unarmed: 9, tracking: 6, riding: 7, search: 3 }
    }
};

/** Who walks in front, then who follows whom. */
export const ORDER = ['astaron', 'drun', 'erdan', 'hagbart', 'sulwen', 'tarn'];

/** The skills that are thrown for. by: who of the party does it (the best at it); pair: the two stats that help;
 *  dress: what the doer's clothes have to do with it – regard: the one spoken to judges them; stealth: the doer wants
 *  to go unseen; null: nothing. */
export const SKILLS = {
    persuasion: { name: 'Persuasion', action: 'influence', approach: 'direct', by: 'astaron', pair: ['presence', 'resolve'], dress: 'regard' },
    observation: { name: 'Observation', action: 'sense', approach: 'indirect', by: 'drun', pair: ['insight', 'wits'], dress: 'stealth' },
    search: { name: 'Search', action: 'sense', approach: 'direct', by: 'hagbart', pair: ['agility', 'insight'], dress: null },
    lore: { name: 'Lore', action: 'influence', approach: 'structured', by: 'sulwen', pair: ['memory', 'wits'], dress: 'regard' }
};
