// The abbey yard as a place: what stands where, in metres. x runs to the right, z towards the eye; the eye looks along -z.
// Every thing is a sheet that stands upright on its spot (at), so nearer things pass farther ones when the eye moves.

/** The ground under everything: its middle and its size. */
export const GROUND = { at: [0, -5], wide: 52, deep: 40, px: 34 };

/** Where the doodles can walk. */
export const BOUNDS = { x: [-15, 16], z: [-3.6, 6.8] };

/** Where the doodles stand when the book is opened. */
export const START = [-2, 4.6];

/** The places of the abbey (data/abbey.js) in the yard: the sheet that shows each, and the spot where folk stand who are there. */
export const SITES = {
    scriptorium: { draw: 'scriptorium', at: [-11, -6], wide: 8, high: 7, px: 64, spot: [-10.4, -4.2] },
    chapel: { draw: 'chapel', at: [-3, -8.5], wide: 6.4, high: 9.4, px: 64, spot: [-3, -6] },
    cloister: { draw: 'cloister', at: [5.5, -7.2], wide: 10, high: 5, px: 64, spot: [5.2, -5.2] },
    gate: { draw: 'gate', at: [14.5, -5.4], wide: 6, high: 8, px: 64, spot: [12.6, -3.4] },
    well: { draw: 'well', at: [1, -0.6], wide: 2.6, high: 3.2, px: 96, spot: [3.6, -0.2], shadow: 3 },
    garden: { draw: 'garden', at: [9.4, 2.6], wide: 5.6, high: 1.9, px: 96, spot: [9.2, 1.5] }
};

/** What only stands there. */
export const PROPS = [
    { draw: 'hills', at: [0, -24], wide: 96, high: 16, px: 24 },
    { draw: 'tree', at: [-17.5, -3], wide: 4.4, high: 6, px: 72, shadow: 3.4 },
    { draw: 'tree', at: [-7.2, -11], wide: 4, high: 5.4, px: 72, shadow: 3 },
    { draw: 'tree', at: [11.5, -10.5], wide: 4.2, high: 5.8, px: 72, shadow: 3.2 },
    { draw: 'tree', at: [19.5, -1], wide: 4.6, high: 6.2, px: 72, shadow: 3.6 },
    { draw: 'tree', at: [-19, 5.5], wide: 5, high: 6.6, px: 72, shadow: 3.8 },
    { draw: 'tree', at: [20.5, 7], wide: 5, high: 6.6, px: 72, shadow: 3.8 }
];

/** Trodden ways, from the middle of the yard to every place. */
export const CROSSING = [1.5, 2];

/** The eye: how high, how far behind the doodles, how far it looks ahead of them (and at what height), and how much of their
 *  way it goes along. across: degrees it sees from left to right; where it sees more than `level` degrees from top to bottom,
 *  it looks `rise` metres higher for each degree more. */
export const EYE = { high: 4.2, back: 11.5, ahead: 3, down: 1.3, along: [0.85, 0.5], x: [-10, 10], z: [-1, 2.6], across: 44, level: 34, rise: 0.09 };
