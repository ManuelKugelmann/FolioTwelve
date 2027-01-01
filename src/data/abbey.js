// The abbey as data: its hours, places, folk and what they do all day. The rules in src/sim/ read this and nothing else;
// who takes the red ink is nowhere written down, it comes out of the drives and roles below and the luck of the seed.

/** The hours of the day. The world runs by itself through the first MORNING of them, then the doodles wake. */
export const HOURS = ['Matins', 'Lauds', 'Prime', 'Terce', 'Sext', 'None', 'Vespers'];
export const MORNING = 4;
/** Candle-marks: so many things the doodles can do in an hour. At Vespers the abbot comes. */
export const MARKS_PER_HOUR = 3;
export const MARKS = MARKS_PER_HOUR * (HOURS.length - MORNING);

/** sees: from here one sees who is in those places. at: how a sentence says it. */
export const PLACES = {
    scriptorium: { name: 'the scriptorium', at: 'in the scriptorium', sees: [] },
    chapel: { name: 'the chapel', at: 'in the chapel', sees: [] },
    cloister: { name: 'the cloister', at: 'in the cloister', sees: ['scriptorium'] },
    well: { name: 'the well', at: 'at the well', sees: [] },
    gate: { name: 'the gate', at: 'at the gate', sees: [] },
    garden: { name: 'the garden', at: 'in the garden', sees: [] }
};

/** The pot of vermilion. appeals: how much each drive pulls at it; holdsBack: how much each drive keeps a hand off it;
 *  mood: how far luck moves that, both ways; over `threshold` somebody who is alone with it takes it. */
export const POT = {
    home: 'scriptorium',
    owner: 'anselm',
    appeals: { luxury: 1, knowledge: 0.8, survival: 0.6 },
    holdsBack: { lawful: 0.5, moral: 0.5 },
    mood: 1.5,
    threshold: 3
};

/** Hearsay: how often a thing is passed on wrong, with somebody else in it. */
export const GOSSIP = { garbled: 0.3 };

/** What a throw of two dice and a skill has to reach. */
export const DIFFICULTY = { ask: 10, watch: 9, cross: 10, search: 10 };

/** drives 0..5 (AdventureCraft: survival, luxury, dominance, belonging, knowledge, lawful, moral). They also say what
 *  somebody makes of a doodle's dress (REGARD in data/wearables.js).
 *  guard: how hard they are to talk round; deceit: how well they hold a story together; stained: red hands for a good reason. */
export const FOLK = {
    anselm: {
        name: 'Brother Anselm', role: 'scribe', speaks: true, suspect: false, guard: 0, deceit: 0,
        drives: { survival: 2, luxury: 1, dominance: 1, belonging: 3, knowledge: 5, lawful: 5, moral: 4 }
    },
    hilde: {
        name: 'Hilde the dyer', role: 'dyer', speaks: true, suspect: true, guard: 1, deceit: 1, stained: true,
        drives: { survival: 2, luxury: 5, dominance: 2, belonging: 3, knowledge: 1, lawful: 3, moral: 3 }
    },
    odo: {
        name: 'Odo the cellarer', role: 'cellarer', speaks: true, suspect: true, guard: 2, deceit: 2,
        drives: { survival: 5, luxury: 3, dominance: 4, belonging: 1, knowledge: 0, lawful: 2, moral: 2 }
    },
    piet: {
        name: 'Piet the novice', role: 'novice', speaks: true, suspect: true, guard: 0, deceit: 0, stained: true,
        drives: { survival: 2, luxury: 1, dominance: 0, belonging: 2, knowledge: 5, lawful: 2, moral: 4 }
    },
    goose: {
        name: 'the goose', role: 'goose', speaks: false, suspect: true, guard: 0, deceit: 0,
        drives: { survival: 5, luxury: 0, dominance: 3, belonging: 0, knowledge: 0, lawful: 0, moral: 0 }
    }
};

/** Roles: what somebody does without thinking. The first rule that fits is taken; `go` with several places leaves it to luck.
 *  hours: only then; holds: only with the pot under the habit. */
export const ROLES = {
    scribe: [
        { hours: ['Terce'], go: ['chapel'] },
        { hours: ['Lauds'], go: ['chapel', 'scriptorium'] },
        { go: ['scriptorium'] }
    ],
    dyer: [
        { holds: true, go: ['well', 'garden'] },
        { hours: ['Lauds'], go: ['well', 'scriptorium'] },
        { hours: ['Prime', 'Terce'], go: ['scriptorium', 'well', 'cloister'] },
        { hours: ['None'], go: ['garden', 'well'] },
        { go: ['well'] }
    ],
    cellarer: [
        { holds: true, go: ['gate', 'garden'] },
        { hours: ['Lauds', 'Terce'], go: ['scriptorium', 'gate', 'garden'] },
        { hours: ['Sext'], go: ['garden', 'gate', 'cloister'] },
        { go: ['gate'] }
    ],
    novice: [
        { holds: true, go: ['garden', 'chapel'] },
        { hours: ['Matins'], go: ['chapel'] },
        { hours: ['Lauds'], go: ['cloister', 'scriptorium'] },
        { hours: ['Prime', 'Terce'], go: ['scriptorium', 'garden', 'cloister'] },
        { go: ['cloister', 'garden'] }
    ],
    goose: [
        { holds: true, go: ['garden', 'well', 'gate'] },
        { go: ['garden', 'well', 'scriptorium', 'gate', 'cloister'] }
    ]
};
