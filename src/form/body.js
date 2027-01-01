// A figure as a body in space: the parts it is made of, for a build (data/looks.js) and what it has on
// (data/wearables.js). Pure: a part is a description, src/stage/figure.js makes the solid thing of it.
//
// A part sits on a joint (pose.js) and is one of:
//   ball    { at, r: [x, y, z] }                 round; hood: [how far down it reaches, how far it is tipped back] makes a shell with a hole for the face
//   limb    { from, to, r: [at from, at to] }    a rod with round ends
//   turned  { at, profile: [[r, y] from below to above], arc: [from, how far] }   turned on a lathe around the upright; arc: only a part of the round
//   flat    { at, points: [[x, y]], thick }      a cut-out sheet, standing along x
// ink: a name of src/ink/pen.js; weave: how the cloth is made (plain, quilt, rings); face: what is drawn on a head;
// bare: it gets no ink line around it.
import { SLOTS, WEARABLES } from '../data/wearables.js';
import { WORN } from './worn.js';

const SIDES = [['Far', -1], ['Near', 1]];

/** What a hand carries, around the hand, upright. */
const HELD = {
    quill: () => [
        { shape: 'limb', from: [-3, -9, 0], to: [13, 40, 0], r: [0.9, 0.5], ink: 'ink', bare: true },
        { shape: 'flat', at: [0, 0, 0], points: [[4, 12], [1.5, 24], [5, 34], [13, 41], [18, 30], [15, 18]], thick: 1, ink: 'gold' }
    ],
    scroll: () => [{ shape: 'flat', at: [0, 0, 0], points: [[-6, 8], [5, 7], [5, -9], [-6, -8]], thick: 1.6, ink: 'white' }],
    manicule: () => [
        { shape: 'limb', from: [-2, 0, 0], to: [3, 0, 0], r: [5.4, 5.4], ink: 'blue' },
        { shape: 'ball', at: [8, 0, 0], r: [5.6, 5.6, 5], ink: 'white' },
        { shape: 'limb', from: [11, -0.8, 0], to: [25, -1.4, 0], r: [2.6, 2], ink: 'white' }
    ],
    /** A length of dyed cloth, over the hand. */
    cloth: () => [{ shape: 'flat', at: [0, 0, 0], points: [[-5, 3], [6, 3.5], [9, -27], [2.5, -22], [-6, -30]], thick: 1.8, ink: 'red' }],
    /** A ring of keys, hanging from the hand. */
    keys: () => [
        { shape: 'limb', from: [0, -2, 0], to: [0, -8, 0], r: [0.8, 0.8], ink: 'gold', bare: true },
        { shape: 'ball', at: [0, -12, 0], r: [4.2, 4.2, 1.3], ink: 'gold' },
        { shape: 'limb', from: [-1, -15, 0], to: [-4, -27, 0], r: [1.2, 1.6], ink: 'gold' },
        { shape: 'limb', from: [1, -15, 0], to: [4.5, -25, 0], r: [1.2, 1.6], ink: 'gold' }
    ],
    /** A lance for a boy, with its pennon. */
    pennon: () => [
        { shape: 'limb', from: [0, -72, 0], to: [0, 62, 0], r: [1.5, 1.2], ink: 'wood' },
        { shape: 'flat', at: [0, 0, 0], points: [[1, 60], [1, 44], [27, 52]], thick: 1.2, ink: 'white' },
        { shape: 'ball', at: [0, 64, 0], r: [1.6, 3.4, 1.6], ink: 'steel' }
    ]
};

/** How broad the trunk is at a height above the hip: half its breadth. */
export function girthOf(build) {
    const high = build.hip - build.neck;
    if (build.blob) return (y) => (build.chest + 1) * Math.sqrt(Math.max(0.2, 1 - ((y - high / 2) / (high / 2 + 4.5)) ** 2));
    return (y) => build.waist + (build.chest - build.waist) * Math.min(1, Math.max(0, y / high));
}

function bare(build) {
    const { limb, arm, leg, skin, shoe } = build, hose = build.hose ?? skin, high = build.hip - build.neck, [, , headWide, headHigh] = build.head, parts = [];
    if (build.blob) {
        parts.push({ on: 'body', shape: 'ball', at: [0, high / 2, 0], r: [build.chest + 1, high / 2 + 4.5, build.chest + 1], ink: skin });
        for (const [x, y, z, r] of [[-23, 32, 6, 2.6], [25, -2, -5, 1.9], [-17, -16, 8, 1.6], [13, 69, -4, 2.1], [-11, 66, 7, 1.3]]) parts.push({ on: 'body', shape: 'ball', at: [x, y, z], r: [r, r, r], ink: skin, bare: true });
    } else parts.push({ on: 'body', shape: 'limb', from: [0, 1, 0], to: [0, high - build.chest * 0.7, 0], r: [build.waist, build.chest], ink: skin });
    parts.push({ on: 'head', shape: 'ball', at: [0, 0, 0], r: [headWide, headHigh, headWide], ink: skin, face: build.face });
    for (const [side] of SIDES) {
        const held = build.holds[side.toLowerCase()];
        parts.push(
            { on: `arm${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -arm / 2, 0], r: [limb * 0.44, limb * 0.42], ink: skin },
            { on: `fore${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -arm / 2, 0], r: [limb * 0.42, limb * 0.36], ink: skin },
            { on: `leg${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -leg / 2, 0], r: [limb * 0.55, limb * 0.5], ink: hose },
            { on: `shin${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -leg / 2 + 2, 0], r: [limb * 0.5, limb * 0.42], ink: hose },
            { on: `shin${side}`, shape: 'ball', at: [3, -leg / 2 + 2.5, 0], r: [6.2, 2.5, 3.3], ink: shoe });
        if (held) parts.push(...HELD[held.item]().map((part) => ({ on: `hand${side}`, ...part })));
        if (held?.item !== 'manicule') parts.push({ on: `hand${side}`, shape: 'ball', at: [0, 0, 0], r: [limb * 0.62, limb * 0.62, limb * 0.62], ink: skin });
    }
    return parts;
}

/** things: what it has on, from the skin outwards -> the parts of the figure, the body first. */
export const formOf = (build, things) => [...bare(build), ...things.flatMap((item) => WORN[item.draw](build, item, girthOf(build)))];

/** The same for a doodle and its wardrobe. outfit: { slot: a thing of data/wearables.js or null } */
export const partsOf = (build, outfit) => formOf(build, [...SLOTS].reverse().map((slot) => WEARABLES[outfit[slot]]).filter(Boolean));
