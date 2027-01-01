// The peoples of the world as bodies: how each is built, and the range of skin and hair among them. Colours are names
// of inks (src/ink/pen.js). Everybody of the game is one of these (data/looks.js); the measures are those of a figure:
// feet at 0, up is minus, it looks to the right.
//   head: [x, y, half wide, half high]; neck: the top of the shoulders; shoulder, hip: where arms and legs begin;
//   chest, waist: half the breadth of the trunk there; arm, leg: how long; limb: how broad; stance: how far from the
//   middle a foot stands; reach: how far the arms hang out, in radians; tall: beside the others;
//   ears: round, leaf, point or long; feet: bare (no shoes, and large); tusks.

/** Figures are drawn with a large head on a small body, as in the margin of a book. */
export const PEOPLES = {
    man: {
        name: 'Men of the coast',
        build: { head: [0, -96, 12.5, 12.5], neck: -83, shoulder: -78, hip: -44, chest: 7.5, waist: 6.5, arm: 31, leg: 44, limb: 5.8, stance: 8, reach: 0.28, tall: 1, ears: 'round' },
        skins: ['skin', 'tan', 'umber', 'deep'], hairs: ['chestnut', 'black', 'flax', 'brown']
    },
    highman: {
        name: 'High Men',
        build: { head: [0, -105, 12, 12.5], neck: -92, shoulder: -87, hip: -51, chest: 8, waist: 6.5, arm: 34, leg: 51, limb: 5.8, stance: 8, reach: 0.25, tall: 1.03, ears: 'round' },
        skins: ['fair', 'skin', 'tan'], hairs: ['black', 'silver', 'chestnut']
    },
    elf: {
        name: 'Elves',
        build: { head: [0, -101, 11.5, 12.5], neck: -88, shoulder: -83, hip: -48, chest: 6, waist: 5, arm: 33, leg: 48, limb: 4.8, stance: 7, reach: 0.26, tall: 1, ears: 'long' },
        skins: ['fair', 'skin', 'tan'], hairs: ['silver', 'flax', 'black']
    },
    halfling: {
        name: 'Halflings',
        build: { head: [0, -86, 13.5, 13], neck: -72.5, shoulder: -68, hip: -36, chest: 8.5, waist: 8.5, arm: 27, leg: 36, limb: 6.4, stance: 8, reach: 0.3, tall: 0.64, ears: 'leaf', feet: 'bare' },
        skins: ['fair', 'skin', 'tan', 'umber'], hairs: ['flax', 'chestnut', 'brown']
    },
    dwarf: {
        name: 'Dwarves',
        build: { head: [0, -88, 13.5, 13], neck: -74.5, shoulder: -70, hip: -34, chest: 12.5, waist: 12, arm: 29, leg: 34, limb: 7.8, stance: 9.5, reach: 0.34, tall: 0.74, ears: 'round' },
        skins: ['skin', 'tan', 'umber'], hairs: ['chestnut', 'black', 'silver']
    },
    orc: {
        name: 'Orcs',
        build: { head: [0, -89, 13, 12], neck: -77, shoulder: -71, hip: -38, chest: 10, waist: 7.5, arm: 37, leg: 38, limb: 6.2, stance: 10, reach: 0.5, tall: 0.82, ears: 'point', tusks: true },
        skins: ['sallow', 'ashen', 'deep'], hairs: ['black', 'dark']
    }
};
