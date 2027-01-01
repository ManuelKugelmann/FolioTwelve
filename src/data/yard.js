import { ART } from './art.js';

// The court yard as a place: what stands where, in metres. x runs to the right, z towards the eye; the eye looks along -z.
// Every thing is a sheet that stands upright on its spot (at), so nearer things pass farther ones when the eye moves.

/** The ground under everything: its middle and its size. */
export const GROUND = { at: [0, -5], wide: 52, deep: 40, px: 34 };

/** Where the doodles can walk. */
export const BOUNDS = { x: [-15, 16], z: [-3.6, 6.8] };

/** Where the doodles stand when the book is opened. */
export const START = [-2, 4.6];

/** A sheet for a painted picture (data/art.js), so wide in metres: as high as the picture is, a pixel for each of its pixels. */
const picture = (art, wide) => ({ art, wide, high: wide * ART[art].high / ART[art].wide, px: ART[art].wide / wide });

/** The places of the court (data/court.js) in the yard: the sheet that shows each (art: its painted picture, draw: its
 *  drawing by code until that is there), and the spot where folk stand who are there. */
export const SITES = {
    library: { draw: 'library', ...picture('library', 9.4), at: [-11.5, -6], spot: [-10.4, -4.2] },
    tower: { draw: 'tower', ...picture('tower', 4.6), at: [-2.6, -9], spot: [-3, -6] },
    arcade: { draw: 'arcade', ...picture('arcade', 12), at: [5.6, -7.2], spot: [5.2, -5.2] },
    quay: { draw: 'quay', ...picture('quay', 11.5), at: [16.5, -6], spot: [12.6, -3.4] },
    well: { draw: 'well', ...picture('well', 2.7), at: [1, -0.6], spot: [3.6, -0.2] },
    garden: { draw: 'garden', ...picture('garden', 5.4), at: [9.4, 2.6], spot: [9.2, 1.5] }
};

/** What only stands there. fade: its lower edge runs out into the page; flip: it is seen mirrored. */
export const PROPS = [
    { draw: 'hills', ...picture('sea', 104), at: [0, -24.5], fade: true },
    { draw: 'tower', ...picture('castle', 17), at: [12, -23.8], fade: true },
    { draw: 'tree', ...picture('pine', 4.6), at: [-18.5, -3] },
    { draw: 'tree', ...picture('cypress', 2), at: [-6.8, -11] },
    { draw: 'tree', ...picture('cypress', 1.8), at: [11.6, -10.5], flip: true },
    { draw: 'tree', ...picture('stonepine', 4.8), at: [21.5, -1] },
    { draw: 'tree', ...picture('stonepine', 5.2), at: [-19, 5.5], flip: true },
    { draw: 'tree', ...picture('pine', 5.2), at: [20.5, 7], flip: true }
];

/** Trodden ways, from the middle of the yard to every place. */
export const CROSSING = [1.5, 2];

/** The eye: how high, how far behind the doodles, how far it looks ahead of them (and at what height), and how much of their
 *  way it goes along. across: degrees it sees from left to right; where it sees more than `level` degrees from top to bottom,
 *  it looks `rise` metres higher for each degree more. */
export const EYE = { high: 4.2, back: 11.5, ahead: 3, down: 1.3, along: [0.85, 0.5], x: [-10, 10], z: [-1, 2.6], across: 44, level: 34, rise: 0.09 };
