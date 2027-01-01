import { ART } from './art.js';

// The court yard as a place: what stands where, in metres. x runs east, z south; the houses stand along the north of the
// yard and face south, and the eye looks across the yard from the south, a little the way the party walks.
// Every thing is a sheet that stands upright on its spot (at), so nearer things pass farther ones when the eye moves.

/** The ground under everything: its middle and its size. */
export const GROUND = { at: [5, -6], wide: 66, deep: 44, px: 30 };

/** The paved terrace of the yard: [west, north, east, south]. Around it lies the sand of the shore; the causeway is paved too. */
export const PAVED = [-23.5, -13, 15.2, 10.5];

/** The quay before its wall, paved as the terrace is: [west, north, east, south]. */
export const APRON = [13, -6.6, 23.4, -0.6];

/** The sea beyond the ground: a plain sheet of water as far as the horizon, north of the shore and of where it runs on to west and east. */
export const SEA = { at: [5, -70], wide: 420, deep: 170, px: 4 };

/** Where the sea begins, from west to east: behind the houses, in to the quay wall where the ship lies, and on eastward. North of it is water. */
export const SHORE = [[-30, -14.6], [-14, -15.2], [1, -14.6], [10.6, -14.2], [11.1, -6.2], [22.7, -6.2], [26.5, -5.4], [32, -6.6], [40, -10]];

/** Where one can walk: lanes, strips of ground as broad as `wide`, from junction to junction (src/stage/lane.js). They run
 *  past the houses from the library in the west to the quay, on along the causeway towards the citadel, and from the crossing
 *  past the well to the garden. */
export const LANES = {
    nodes: { west: [-14.5, -2.4], crossing: [0.6, -2.6], quay: [12.4, -2.4], causeway: [23.5, -10.5], garden: [8.6, 4.6] },
    lanes: {
        court: { from: 'west', to: 'crossing', via: [[-7, -3.3]], wide: 2.8 },
        harbour: { from: 'crossing', to: 'quay', via: [[6.5, -3.4]], wide: 2.8 },
        causeway: { from: 'quay', to: 'causeway', via: [[18.5, -3.2], [22.5, -6]], wide: 2.4 },
        well: { from: 'crossing', to: 'garden', via: [[2.6, 1.6], [5.4, 3.9]], wide: 2.4 }
    }
};

/** Where the party stands when the book is opened: a place on a lane. */
export const START = { lane: 'court', far: 12.5, off: 0.5 };

/** A sheet for a painted picture (data/art.js), so wide in metres: as high as the picture is, a pixel for each of its pixels. */
const picture = (art, wide) => ({ art, wide, high: wide * ART[art].high / ART[art].wide, px: ART[art].wide / wide });

/** The places of the court (data/court.js) in the yard: the sheet that shows each (art: its painted picture, draw: its
 *  drawing by code until that is there), and the spot where folk stand who are there. */
export const SITES = {
    library: { draw: 'library', ...picture('library', 10.5), at: [-11.5, -6], spot: [-10.4, -4.2] },
    tower: { draw: 'tower', ...picture('tower', 4.6), at: [-2.6, -9], spot: [-3, -6] },
    arcade: { draw: 'arcade', ...picture('arcade', 12), at: [5.6, -7.2], spot: [5.2, -5.2] },
    quay: { draw: 'quay', ...picture('quay', 11.5), at: [16.5, -6], spot: [12.6, -3.4] },
    well: { draw: 'well', ...picture('well', 3.1), at: [1, -0.6], spot: [3.6, -0.2] },
    garden: { draw: 'garden', ...picture('garden', 5.4), at: [9.4, 2.6], spot: [9.2, 1.5] }
};

/** What only stands there. fade: its lower edge runs out into the page; flip: it is seen mirrored; turns: it turns to the
 *  eye about its upright (a tree, a far landmark); far: it has no spot but stands so many metres before the eye, wherever that looks (the sea). */
export const PROPS = [
    { draw: 'hills', ...picture('sea', 150), far: 62, fade: 0.04 },
    { draw: 'tower', ...picture('castle', 34), at: [46, -40], fade: true, turns: true },
    { draw: 'tree', ...picture('pine', 4.6), at: [-18.5, -3], turns: true },
    { draw: 'tree', ...picture('cypress', 2), at: [-6.8, -11], turns: true },
    { draw: 'tree', ...picture('cypress', 1.8), at: [9.4, -11], flip: true, turns: true },
    { draw: 'tree', ...picture('stonepine', 4.8), at: [27.5, -2.4], turns: true },
    { draw: 'tree', ...picture('stonepine', 5.2), at: [-19, 5.5], flip: true, turns: true },
    { draw: 'tree', ...picture('pine', 5.2), at: [20.5, 7], flip: true, turns: true }
];

/** The eye goes with the party as in a side-scroller, but looks a little the way they walk, so that the lane runs into the
 *  picture and what lies ahead stands at the horizon. high: metres over the ground; back: metres before what it looks at;
 *  ahead: metres of lane it looks ahead of the party; down: how high over the ground the spot it looks at is;
 *  turn: radians it turns towards where they walk; most: the most it turns away from looking straight across the yard
 *  (the houses are flat and face the yard); ease: how fast it follows, and how fast it turns, in shares a second.
 *  across: degrees it sees from left to right; where it sees more than `level` degrees from top to bottom, it looks `rise`
 *  metres higher for each degree more. */
export const EYE = { high: 3.9, back: 12.5, ahead: 2.6, down: 1.4, turn: 0.3, most: 0.62, ease: [2.4, 0.9], across: 44, level: 34, rise: 0.09 };
