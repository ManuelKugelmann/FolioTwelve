// How the painted folk of the abbey look: colours are names of inks (src/ink/pen.js), sizes are beside a grown monk.
// tag: the name written over their head; stout: how broad; tops: how high the figure reaches, in the units it is drawn in.
export const LOOKS = {
    anselm: { tag: 'Anselm', tall: 1, stout: 1, tops: 126, robe: 'habit', trim: 'white', head: 'tonsure', holds: 'quill' },
    hilde: { tag: 'Hilde', tall: 0.95, stout: 1.1, tops: 128, robe: 'rose', trim: 'blue', head: 'wimple', holds: 'cloth' },
    odo: { tag: 'Odo', tall: 1, stout: 1.5, tops: 126, robe: 'brown', trim: 'ochre', head: 'tonsure', holds: 'keys' },
    piet: { tag: 'Piet', tall: 0.8, stout: 0.9, tops: 128, robe: 'grey', trim: 'white', head: 'bowl', holds: 'broom' },
    goose: { tag: 'Goose', tall: 1, stout: 1, tops: 76 }
};

/** The sheets figures are drawn on, in metres, and how many pixels a metre gets. */
export const FOLK_SHEET = { wide: 2.2, high: 2.7, px: 96 };
export const STICK_SHEET = { wide: 1.8, high: 2.1, px: 160 };

/** Metres that one unit of a build is, for a figure of tall 1. */
export const UNIT = 0.014;

/** The doodles' bodies, in the units they are drawn in: feet at 0, up is minus, and they look to the right.
 *  head: [x, y, half wide, half high]; neck: the top of the shoulders; shoulder, hip: where arms and legs begin;
 *  chest, waist: half the breadth of the trunk there (blob: the trunk is one round drop); arm, leg: how long; limb: how broad;
 *  stance: how far from the middle a foot stands; reach: how far the arms hang out, in radians; skin, shoe: inks;
 *  holds: what a hand carries, where that hand is (beside the middle, below the shoulder), and how it moves with a step. */
export const BUILDS = {
    nib: { head: [0, -95, 13, 13], neck: -81, shoulder: -76, hip: -44, chest: 6.5, waist: 5.5, arm: 30, leg: 44, limb: 5.4, stance: 8, reach: 0.32, skin: 'white', shoe: 'brown', face: 'dots',
        holds: { near: { item: 'quill', hand: [15, 15], sway: [3, -2] } } },
    blot: { head: [0, -91, 13, 12.5], neck: -77, shoulder: -62, hip: -40, chest: 17, waist: 17, arm: 27, leg: 40, limb: 5, stance: 9, reach: 1.1, skin: 'ink', shoe: 'ink', face: 'whites', blob: true,
        holds: {} },
    gloss: { head: [0, -97, 12.5, 12.5], neck: -83, shoulder: -78, hip: -46, chest: 5.5, waist: 5, arm: 30, leg: 46, limb: 4.6, stance: 7, reach: 0.3, skin: 'white', shoe: 'dark', face: 'lenses',
        holds: { near: { item: 'manicule', hand: [21, 4], sway: [0, 2] }, far: { item: 'scroll', hand: [10, 15], sway: [0, 1] } } }
};
