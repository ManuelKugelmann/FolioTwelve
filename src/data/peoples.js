// The peoples of the world as bodies: how each is built, and the range of skin and hair among them. Colours are names
// of inks (src/ink/pen.js). Everybody of the game is one of these (data/looks.js); the measures are those of a figure:
// feet at 0, up is minus, it looks to the right.
//   head: [x, y, half wide, half high]; neck: the top of the shoulders; shoulder, hip: where arms and legs begin;
//   chest, waist: half the breadth of the trunk there; arm, leg: how long; limb: how broad; stance: how far from the
//   middle a foot stands; reach: how far the arms hang out, in radians; tall: beside the others;
//   ears: round, leaf, point or long; feet: bare (no shoes, and large); tusks.

/** Figures are built as people are, some six heads tall (the owner: chibi in detail and paint, not in proportions), each people in its own way. */
export const PEOPLES = {
    man: {
        name: 'Men of the coast',
        build: { head: [0, -147.5, 12.5, 12.5], neck: -134.5, shoulder: -126.4, hip: -71.3, chest: 12.8, waist: 10.7, arm: 50.2, leg: 71.3, limb: 7.3, stance: 12, reach: 0.28, tall: 1, ears: 'round' },
        skins: ['skin', 'tan', 'umber', 'deep'], hairs: ['chestnut', 'black', 'flax', 'brown']
    },
    highman: {
        name: 'High Men',
        build: { head: [0, -162, 12, 12.5], neck: -149, shoulder: -140.9, hip: -82.6, chest: 13.6, waist: 10.7, arm: 55.1, leg: 82.6, limb: 7.3, stance: 12, reach: 0.25, tall: 0.98, ears: 'round' },
        skins: ['fair', 'skin', 'tan'], hairs: ['black', 'silver', 'chestnut']
    },
    elf: {
        name: 'Elves',
        build: { head: [0, -159.1, 11.5, 12.5], neck: -146.1, shoulder: -137.8, hip: -79.7, chest: 10.2, waist: 8.2, arm: 54.8, leg: 79.7, limb: 6, stance: 10.5, reach: 0.26, tall: 0.97, ears: 'long' },
        skins: ['fair', 'skin', 'tan'], hairs: ['silver', 'flax', 'black']
    },
    halfling: {
        name: 'Halflings',
        build: { head: [0, -118.6, 13.5, 13], neck: -105.1, shoulder: -98.6, hip: -52.2, chest: 14.4, waist: 14, arm: 39.1, leg: 52.2, limb: 8.1, stance: 12, reach: 0.3, tall: 0.78, ears: 'leaf', feet: 'bare' },
        skins: ['fair', 'skin', 'tan', 'umber'], hairs: ['flax', 'chestnut', 'brown']
    },
    dwarf: {
        name: 'Dwarves',
        build: { head: [0, -117.8, 13.5, 13], neck: -104.3, shoulder: -98, hip: -47.6, chest: 21.2, waist: 19.8, arm: 40.6, leg: 47.6, limb: 9.8, stance: 14.2, reach: 0.34, tall: 0.95, ears: 'round' },
        skins: ['skin', 'tan', 'umber'], hairs: ['chestnut', 'black', 'silver']
    },
    orc: {
        name: 'Orcs',
        build: { head: [0, -127.5, 13, 12], neck: -115.5, shoulder: -106.5, hip: -57, chest: 17, waist: 12.4, arm: 55.5, leg: 57, limb: 7.8, stance: 15, reach: 0.5, tall: 0.9, ears: 'point', tusks: true },
        skins: ['sallow', 'ashen', 'deep'], hairs: ['black', 'dark']
    }
};
