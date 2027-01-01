// How everybody looks, as data: the doodles' bodies and the folk of the court. Colours are names of inks (src/ink/pen.js).

/** The sheet a doodle is drawn on where it is drawn flat (wardrobe, title page), in metres, and how many pixels a metre gets. */
export const STICK_SHEET = { wide: 1.8, high: 2.1, px: 160 };
/** The name over somebody's head: its sheet, and how far over the head it stands, in metres. */
export const TAG = { wide: 2.4, high: 0.4, px: 96, over: 0.3 };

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

/** A grown person of the court, in the same measures as a doodle: a smaller head on a longer body. hose: the ink of the legs. */
const PERSON = { head: [0, -118, 10.5, 11.5], neck: -105, shoulder: -100, hip: -56, chest: 10.5, waist: 9, arm: 40, leg: 56, limb: 7.4, stance: 7, reach: 0.2, skin: 'skin', shoe: 'dark', hose: 'dark', face: 'folk', holds: {} };

/** The folk of the court. tag: the name written over their head; tall: beside the others; build: their body; garb: what
 *  they have on, from the skin outwards: things as in data/wearables.js, but nobody takes them off.
 *  The swan is no body but a drawn sheet (sheet: metres and pixels a metre; tops: how high it reaches, in metres). */
export const FOLK_LOOKS = {
    ivren: {
        tag: 'Ivren', tall: 1, build: { ...PERSON, face: 'elder', holds: { near: { item: 'quill', hand: [15, 24], sway: [2, -1] } } },
        garb: [
            { draw: 'coat', cloth: 'navy', trim: 'white', belt: 'white', long: true, flare: 7, weave: 'plain', sleeve: 'wide' },
            { draw: 'hood', cloth: 'white' },
            { draw: 'cap', cloth: 'navy', trim: 'gold' }]
    },
    sirwen: {
        tag: 'Sirwen', tall: 0.95, build: { ...PERSON, chest: 11, waist: 10.5, holds: { near: { item: 'cloth', hand: [17, 20], sway: [2, 0] } } },
        garb: [
            { draw: 'coat', cloth: 'rose', trim: 'blue', belt: 'blue', long: true, flare: 9, weave: 'plain', sleeve: 'long' },
            { draw: 'hood', cloth: 'white', cowl: true }]
    },
    gwathor: {
        tag: 'Gwathor', tall: 1, build: { ...PERSON, chest: 14, waist: 16.5, limb: 8.4, holds: { near: { item: 'keys', hand: [21, 30], sway: [2, 0] } } },
        garb: [
            { draw: 'coat', cloth: 'brown', trim: 'ochre', belt: 'dark', hem: 24, flare: 5, weave: 'plain', sleeve: 'long' },
            { draw: 'hood', cloth: 'dark' },
            { draw: 'cap', cloth: 'ochre', trim: 'dark' }]
    },
    tegil: {
        tag: 'Tegil', tall: 0.8, build: { ...PERSON, head: [0, -119, 11.5, 12], chest: 9, waist: 8, limb: 6.6, hose: 'grey', holds: { near: { item: 'pennon', hand: [15, 26], sway: [1, 0] } } },
        garb: [
            { draw: 'coat', cloth: 'blue', trim: 'white', belt: 'brown', hem: 14, flare: 5, weave: 'plain', sleeve: 'long' },
            { draw: 'hood', cloth: 'ochre' }]
    },
    swan: { tag: 'Swan', sheet: { wide: 1.7, high: 1.5, px: 110 }, tops: 1.25 }
};
