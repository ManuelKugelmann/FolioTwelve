// The three doodles of folio twelve and what they are good at. Attributes and skills after AdventureCraft:
// a skill is an action done in one of three approaches (direct, indirect, structured), and each doodle is one approach.

/** attributes 0..3: str, agi, bod, will, wit, spi, cha. tall: beside the others. */
export const PARTY = {
    nib: {
        name: 'Nib', approach: 'direct', tall: 1,
        attributes: { str: 2, agi: 1, bod: 2, will: 3, wit: 0, spi: 1, cha: 3 },
        skills: { persuasion: 2 }
    },
    blot: {
        name: 'Blot', approach: 'indirect', tall: 0.74,
        attributes: { str: 0, agi: 3, bod: 1, will: 2, wit: 3, spi: 1, cha: 1 },
        skills: { observation: 2, search: 2 }
    },
    gloss: {
        name: 'Gloss', approach: 'structured', tall: 1.14,
        attributes: { str: 0, agi: 0, bod: 1, will: 3, wit: 3, spi: 3, cha: 1 },
        skills: { intrigue: 2 }
    }
};

/** Who walks in front, then who follows whom. */
export const ORDER = ['nib', 'blot', 'gloss'];

/** by: who does it; pair: the two attributes that help; dress: what the doer's clothes have to do with it –
 *  regard: the one spoken to judges them; stealth: the doer wants to go unseen; null: nothing. */
export const SKILLS = {
    persuasion: { name: 'Persuasion', action: 'influence', approach: 'direct', by: 'nib', pair: ['cha', 'will'], dress: 'regard' },
    observation: { name: 'Observation', action: 'sense', approach: 'indirect', by: 'blot', pair: ['wit', 'will'], dress: 'stealth' },
    search: { name: 'Search', action: 'sense', approach: 'direct', by: 'blot', pair: ['agi', 'wit'], dress: null },
    intrigue: { name: 'Intrigue', action: 'influence', approach: 'structured', by: 'gloss', pair: ['wit', 'will'], dress: 'regard' }
};
