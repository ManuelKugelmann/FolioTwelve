// The peoples of the world as bodies: how each is built, and the range of skin and hair among them. Colours are names
// of inks (src/ink/pen.js). Everybody of the game is one of these (data/looks.js); the measures are those of a figure:
// feet at 0, up is minus, it looks to the right.
//   head: [x, y, half wide, half high]; neck: the top of the shoulders; shoulder, hip: where arms and legs begin;
//   chest, waist: half the breadth of the trunk there; arm, leg: how long; limb: how broad; stance: how far from the
//   middle a foot stands; reach: how far the arms hang out, in radians; tall: beside the others;
//   ears: round, leaf, point or long; feet: bare (no shoes, and large); tusks.

/** Figures are half-chibi (the owner: "Half-chibi proportions. Similar to order of the stick."): a little under five heads tall, with limbs that have flesh, each people in its own way. */
export const PEOPLES = {
    man: {
        name: 'Men of the coast',
        build: { head: [0, -109, 12.5, 13.1], chin: 0.2, neck: -93, shoulder: -87.4, hip: -49.3, chest: 11, waist: 9.4, arm: 34.7, leg: 49.3, limb: 6.6, stance: 9.6, reach: 0.28, tall: 1, ears: 'round' },
        skins: ['skin', 'tan', 'umber', 'deep'], hairs: ['chestnut', 'black', 'flax', 'brown']
    },
    highman: {
        name: 'High Men',
        build: { head: [0, -119, 12, 13.1], chin: 0.22, neck: -103, shoulder: -97.4, hip: -57.1, chest: 11.7, waist: 9.4, arm: 38.1, leg: 57.1, limb: 6.6, stance: 9.6, reach: 0.25, tall: 1.03, ears: 'round' },
        skins: ['fair', 'skin', 'tan'], hairs: ['black', 'silver', 'chestnut']
    },
    elf: {
        name: 'Elves',
        build: { head: [0, -116.3, 11.5, 13.1], chin: 0.26, neck: -100.3, shoulder: -94.6, hip: -54.7, chest: 8.8, waist: 7.2, arm: 37.6, leg: 54.7, limb: 5.4, stance: 8.4, reach: 0.26, tall: 1, ears: 'long' },
        skins: ['fair', 'skin', 'tan'], hairs: ['silver', 'flax', 'black']
    },
    halfling: {
        name: 'Halflings',
        build: { head: [0, -91.9, 13.5, 13.6], chin: 0.12, neck: -75.4, shoulder: -70.7, hip: -37.4, chest: 12.4, waist: 12.3, arm: 28, leg: 37.4, limb: 7.3, stance: 9.6, reach: 0.3, tall: 0.7, ears: 'leaf', feet: 'bare' },
        skins: ['fair', 'skin', 'tan', 'umber'], hairs: ['flax', 'chestnut', 'brown']
    },
    dwarf: {
        name: 'Dwarves',
        build: { head: [0, -92.5, 13.5, 13.6], chin: 0.1, neck: -76, shoulder: -71.4, hip: -34.7, chest: 18.2, waist: 17.4, arm: 29.6, leg: 34.7, limb: 8.8, stance: 11.4, reach: 0.34, tall: 0.84, ears: 'round' },
        skins: ['skin', 'tan', 'umber'], hairs: ['chestnut', 'black', 'silver']
    },
    orc: {
        name: 'Orcs',
        build: { head: [0, -96.6, 13, 12.6], chin: 0.14, neck: -81.6, shoulder: -75.3, hip: -40.3, chest: 14.6, waist: 10.9, arm: 39.2, leg: 40.3, limb: 7, stance: 12, reach: 0.5, tall: 0.86, ears: 'point', tusks: true },
        skins: ['sallow', 'ashen', 'deep'], hairs: ['black', 'dark']
    }
};
