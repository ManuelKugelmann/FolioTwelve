// The Prince's court at Dol Amroth as data: its hours, places, folk and what they do all day. The rules in src/sim/ read this and nothing else;
// who takes the red ink is nowhere written down, it comes out of the drives and roles below and the luck of the seed.

/** The hours of the day. The world runs by itself through the first MORNING of them, then the companions come. */
export const HOURS = ['Midnight', 'Cockcrow', 'Sunrise', 'Forenoon', 'Noon', 'Waning', 'Sundown'];
export const MORNING = 4;
/** Candle-marks: so many things the companions can do in an hour. At Sundown the Keeper comes. */
export const MARKS_PER_HOUR = 3;
export const MARKS = MARKS_PER_HOUR * (HOURS.length - MORNING);

/** sees: from here one sees who is in those places. at: how a sentence says it. */
export const PLACES = {
    library: { name: 'the library', at: 'in the library', sees: [] },
    tower: { name: 'the sea-tower', at: 'up the sea-tower', sees: [] },
    arcade: { name: 'the arcade', at: 'under the arcade', sees: ['library'] },
    well: { name: 'the well', at: 'at the well', sees: [] },
    quay: { name: 'the quay', at: 'on the quay', sees: [] },
    garden: { name: 'the garden', at: 'in the garden', sees: [] }
};

/** The pot of vermilion. appeals: how much each drive pulls at it; holdsBack: how much each drive keeps a hand off it;
 *  mood: how far luck moves that, both ways; over `threshold` somebody who is alone with it takes it. */
export const POT = {
    home: 'library',
    owner: 'ivren',
    appeals: { luxury: 1, knowledge: 0.8, survival: 0.6 },
    holdsBack: { lawful: 0.5, moral: 0.5 },
    mood: 1.5,
    threshold: 3
};

/** Hearsay: how often a thing is passed on wrong, with somebody else in it. */
export const GOSSIP = { garbled: 0.3 };

/** What a throw (src/sim/check.js) has to reach. 101 is an even task; these are routine for who is good at them, and
 *  watching somebody unseen is a little harder. GRADE: what one step of guard, deceit or wariness adds to that. */
const EVEN = 101, ROUTINE = EVEN - 30;
export const DIFFICULTY = { ask: ROUTINE, watch: ROUTINE + 10, cross: ROUTINE, search: ROUTINE }, GRADE = 12;

/** drives 0..5 (AdventureCraft: survival, luxury, dominance, belonging, knowledge, lawful, moral). They also say what
 *  somebody makes of a companion's dress (REGARD in data/wearables.js).
 *  guard: how hard they are to talk round; deceit: how well they hold a story together, both in grades (GRADE); stained: red hands for a good reason. */
export const FOLK = {
    ivren: {
        name: 'Master Ivren', role: 'scribe', speaks: true, suspect: false, guard: 0, deceit: 0,
        drives: { survival: 2, luxury: 1, dominance: 1, belonging: 3, knowledge: 5, lawful: 5, moral: 4 }
    },
    sirwen: {
        name: 'Sirwen the dyer', role: 'dyer', speaks: true, suspect: true, guard: 1, deceit: 1, stained: true,
        drives: { survival: 2, luxury: 5, dominance: 2, belonging: 3, knowledge: 1, lawful: 3, moral: 3 }
    },
    brokk: {
        name: 'Brokk the butler', role: 'butler', speaks: true, suspect: true, guard: 2, deceit: 2,
        drives: { survival: 5, luxury: 3, dominance: 4, belonging: 1, knowledge: 0, lawful: 2, moral: 2 }
    },
    pim: {
        name: 'Pim the squire', role: 'squire', speaks: true, suspect: true, guard: 0, deceit: 0, stained: true,
        drives: { survival: 2, luxury: 1, dominance: 4, belonging: 2, knowledge: 5, lawful: 2, moral: 4 }
    },
    swan: {
        name: 'the swan', role: 'swan', speaks: false, suspect: true, guard: 0, deceit: 0,
        drives: { survival: 5, luxury: 0, dominance: 3, belonging: 0, knowledge: 0, lawful: 0, moral: 0 }
    }
};

/** Roles: what somebody does without thinking. The first rule that fits is taken; `go` with several places leaves it to luck.
 *  hours: only then; holds: only with the pot under the cloak. */
export const ROLES = {
    scribe: [
        { hours: ['Forenoon'], go: ['tower'] },
        { hours: ['Cockcrow'], go: ['tower', 'library'] },
        { go: ['library'] }
    ],
    dyer: [
        { holds: true, go: ['well', 'garden'] },
        { hours: ['Cockcrow'], go: ['well', 'library'] },
        { hours: ['Sunrise', 'Forenoon'], go: ['library', 'well', 'arcade'] },
        { hours: ['Waning'], go: ['garden', 'well'] },
        { go: ['well'] }
    ],
    butler: [
        { holds: true, go: ['quay', 'garden'] },
        { hours: ['Cockcrow', 'Forenoon'], go: ['library', 'quay', 'garden'] },
        { hours: ['Noon'], go: ['garden', 'quay', 'arcade'] },
        { go: ['quay'] }
    ],
    squire: [
        { holds: true, go: ['garden', 'tower'] },
        { hours: ['Midnight'], go: ['tower'] },
        { hours: ['Cockcrow'], go: ['arcade', 'library'] },
        { hours: ['Sunrise', 'Forenoon'], go: ['library', 'garden', 'arcade'] },
        { go: ['arcade', 'garden'] }
    ],
    swan: [
        { holds: true, go: ['garden', 'well', 'quay'] },
        { go: ['garden', 'well', 'library', 'quay', 'arcade'] }
    ]
};
