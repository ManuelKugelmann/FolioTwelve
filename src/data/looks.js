// How everybody looks, as data: the doodles and the folk of the court, each somebody of a people. Colours are names of
// inks (src/ink/pen.js).
import { PEOPLES } from './peoples.js';

/** The name over somebody's head: its sheet, and how far over the head it stands, in metres. */
export const TAG = { wide: 2.4, high: 0.4, px: 96, over: 0.3 };

/** Metres that one unit of a build is, for a figure of tall 1. */
export const UNIT = 0.011;

/** Somebody of a people (data/peoples.js), with what is their own:
 *  skin, shoe, hose (the legs; none: bare): inks; hair: { ink, cut: short, long, bun, curls, tuft; fringe }; beard: { ink, cut: short, long };
 *  face: { eyes: the ink of the iris, brows: flat, stern, soft; lashes; lenses };
 *  holds: what a hand carries, where that hand is (beside the middle, below the shoulder), and how it moves with a step. */
const of = (people, own) => ({ ...PEOPLES[people].build, people, shoe: 'dark', holds: {}, ...own });

/** The three doodles of folio twelve: a man-at-arms of the coast, a small orc where the pen blotted, an elf who is a footnote. */
export const BUILDS = {
    nib: of('man', { skin: 'tan', shoe: 'brown', hose: 'grey', hair: { ink: 'chestnut', cut: 'short', fringe: true }, face: { eyes: 'brown', brows: 'stern' },
        holds: { near: { item: 'quill', hand: [25, 38], sway: [3, -2] } } }),
    blot: of('orc', { tall: 0.7, skin: 'sallow', shoe: 'black', hair: { ink: 'black', cut: 'tuft' }, face: { eyes: 'ochre', brows: 'soft' } }),
    gloss: of('elf', { tall: 1.06, skin: 'fair', hair: { ink: 'silver', cut: 'long', fringe: true }, face: { eyes: 'blue', brows: 'flat', lenses: true },
        holds: { near: { item: 'manicule', hand: [30, 6], sway: [0, 2] }, far: { item: 'scroll', hand: [14, 22], sway: [0, 1] } } })
};

/** The folk of the court. tag: the name written over their head; build: their body; garb: what they have on, from the
 *  skin outwards: things as in data/wearables.js, but nobody takes them off.
 *  The swan is no body but a drawn sheet (sheet: metres and pixels a metre; tops: how high it reaches, in metres). */
export const FOLK_LOOKS = {
    ivren: {
        tag: 'Ivren',
        build: of('highman', { skin: 'skin', hose: 'dark', hair: { ink: 'silver', cut: 'short' }, beard: { ink: 'silver', cut: 'long' }, face: { eyes: 'grey', brows: 'flat' },
            holds: { near: { item: 'quill', hand: [22, 33], sway: [2, -1] } } }),
        garb: [
            { draw: 'coat', cloth: 'navy', trim: 'white', belt: 'white', long: true, flare: 10, weave: 'plain', sleeve: 'wide' },
            { draw: 'cap', cloth: 'navy', trim: 'gold' }]
    },
    sirwen: {
        tag: 'Sirwen',
        build: of('man', { tall: 0.96, skin: 'umber', chest: 11.4, waist: 9.6, hair: { ink: 'black', cut: 'bun', fringe: true }, face: { eyes: 'brown', brows: 'soft', lashes: true },
            holds: { near: { item: 'cloth', hand: [23, 27], sway: [2, 0] } } }),
        garb: [{ draw: 'coat', cloth: 'rose', trim: 'blue', belt: 'blue', long: true, flare: 14, weave: 'plain', sleeve: 'long' }]
    },
    brokk: {
        tag: 'Brokk',
        build: of('dwarf', { skin: 'tan', hose: 'dark', hair: { ink: 'chestnut', cut: 'short' }, beard: { ink: 'chestnut', cut: 'long' }, face: { eyes: 'brown', brows: 'stern' },
            holds: { near: { item: 'keys', hand: [28, 33], sway: [2, 0] } } }),
        garb: [
            { draw: 'coat', cloth: 'brown', trim: 'ochre', belt: 'dark', hem: 26, flare: 8, weave: 'plain', sleeve: 'long' },
            { draw: 'cap', cloth: 'ochre', trim: 'dark' }]
    },
    pim: {
        tag: 'Pim',
        build: of('halfling', { skin: 'fair', hose: 'grey', hair: { ink: 'flax', cut: 'curls' }, face: { eyes: 'green', brows: 'soft' },
            holds: { near: { item: 'pennon', hand: [20, 30], sway: [1, 0] } } }),
        garb: [{ draw: 'coat', cloth: 'blue', trim: 'white', belt: 'brown', hem: 19, flare: 8, weave: 'plain', sleeve: 'long' }]
    },
    swan: { tag: 'Swan', sheet: { wide: 1.7, high: 1.5, px: 110 }, tops: 1.25 }
};
