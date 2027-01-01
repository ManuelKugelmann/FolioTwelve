// How everybody looks, as data: the companions and the folk of the court, each somebody of a people. Colours are names of
// inks (src/ink/pen.js).
import { PEOPLES } from './peoples.js';

/** The name over somebody's head: its sheet, and how far over the head it stands, in metres. */
export const TAG = { wide: 1.9, high: 0.31, px: 120, over: 0.26 };

/** Metres that one unit of a build is, for a figure of tall 1. */
export const UNIT = 0.0149;

/** Somebody of a people (data/peoples.js), with what is their own:
 *  skin, shoe, hose (the legs; none: bare): inks; hair: { ink, cut: short, long, bun, curls, tuft; fringe }; beard: { ink, cut: short, long };
 *  face: { eyes: the ink of the iris, brows: flat, stern, soft; lashes; lenses };
 *  holds: what a hand carries, where that hand is (beside the middle, below the shoulder), and how it moves with a step. */
const of = (people, own) => ({ ...PEOPLES[people].build, people, shoe: 'dark', holds: {}, ...own });

/** The six companions of folio twelve (data/party.js): a tall man-at-arms of the High Men with a little of the elves in
 *  him, a slight woman of the coast, a bearded man with a staff, a broad sailor, an elf with a storm-staff, a lean man of the plains. */
export const BUILDS = {
    astaron: of('highman', { tall: 1.06, chest: 12.6, waist: 9.8, ears: 'leaf', skin: 'skin', shoe: 'brown', hose: 'grey', hair: { ink: 'black', cut: 'short', fringe: true }, face: { eyes: 'grey', brows: 'stern' },
        holds: { near: { item: 'shield', hand: [9, 30], sway: [1, -1] } } }),
    drun: of('man', { tall: 0.93, chest: 9.4, waist: 8.2, limb: 5.8, skin: 'tan', hose: 'dark', hair: { ink: 'chestnut', cut: 'short', fringe: true }, face: { eyes: 'green', brows: 'soft', lashes: true } }),
    erdan: of('man', { tall: 0.98, skin: 'skin', hose: 'dark', hair: { ink: 'chestnut', cut: 'short' }, beard: { ink: 'chestnut', cut: 'short' }, face: { eyes: 'brown', brows: 'stern' },
        holds: { far: { item: 'staff', hand: [18, 25], sway: [1, 0] } } }),
    hagbart: of('man', { tall: 1.02, chest: 12.4, waist: 10.8, limb: 7.4, skin: 'tan', shoe: 'brown', hose: 'grey', hair: { ink: 'flax', cut: 'short' }, beard: { ink: 'flax', cut: 'short' }, face: { eyes: 'blue', brows: 'flat' } }),
    sulwen: of('elf', { skin: 'fair', hair: { ink: 'silver', cut: 'long' }, face: { eyes: 'grey', brows: 'flat', lashes: true },
        holds: { far: { item: 'rod', hand: [17, 26], sway: [1, 0] } } }),
    tarn: of('man', { chest: 10.4, waist: 8.6, skin: 'deep', shoe: 'brown', hose: 'brown', hair: { ink: 'black', cut: 'bun' }, face: { eyes: 'brown', brows: 'flat' } })
};

/** The folk of the court. tag: the name written over their head; build: their body; garb: what they have on, from the
 *  skin outwards: things as in data/wearables.js, but nobody takes them off.
 *  The swan is no body but a sheet (sheet: metres and pixels a metre; art: its painted picture; tops: how high it reaches, in metres). */
export const FOLK_LOOKS = {
    ivren: {
        tag: 'Ivren',
        build: of('highman', { skin: 'skin', hose: 'dark', hair: { ink: 'silver', cut: 'short' }, beard: { ink: 'silver', cut: 'long' }, face: { eyes: 'grey', brows: 'flat' },
            holds: { near: { item: 'quill', hand: [16, 23], sway: [2, -1] } } }),
        garb: [
            { draw: 'coat', cloth: 'navy', trim: 'white', belt: 'white', long: true, flare: 10, weave: 'plain', sleeve: 'wide' },
            { draw: 'cap', cloth: 'navy', trim: 'gold' }]
    },
    sirwen: {
        tag: 'Sirwen',
        build: of('man', { tall: 0.96, skin: 'umber', chest: 9.8, waist: 8.6, hair: { ink: 'black', cut: 'bun', fringe: true }, face: { eyes: 'brown', brows: 'soft', lashes: true },
            holds: { near: { item: 'cloth', hand: [17, 19], sway: [2, 0] } } }),
        garb: [{ draw: 'coat', cloth: 'rose', trim: 'blue', belt: 'blue', long: true, flare: 14, weave: 'plain', sleeve: 'long' }]
    },
    brokk: {
        tag: 'Brokk',
        build: of('dwarf', { skin: 'tan', hose: 'dark', hair: { ink: 'chestnut', cut: 'short' }, beard: { ink: 'chestnut', cut: 'long' }, face: { eyes: 'brown', brows: 'stern' },
            holds: { near: { item: 'keys', hand: [20, 23], sway: [2, 0] } } }),
        garb: [
            { draw: 'coat', cloth: 'brown', trim: 'ochre', belt: 'dark', hem: 18, flare: 8, weave: 'plain', sleeve: 'long' },
            { draw: 'cap', cloth: 'ochre', trim: 'dark' }]
    },
    pim: {
        tag: 'Pim',
        build: of('halfling', { skin: 'fair', hose: 'grey', hair: { ink: 'flax', cut: 'curls' }, face: { eyes: 'green', brows: 'soft' },
            holds: { near: { item: 'pennon', hand: [14, 21], sway: [1, 0] } } }),
        garb: [{ draw: 'coat', cloth: 'blue', trim: 'white', belt: 'brown', hem: 13, flare: 8, weave: 'plain', sleeve: 'long' }]
    },
    swan: { tag: 'Swan', sheet: { wide: 1.12, high: 1.3, px: 200 }, art: 'swan', tops: 1.3 }
};
