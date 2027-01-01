// A figure as a body in space: the parts it is made of, for a build (data/looks.js) and what it has on
// (data/wearables.js). Pure: a part is a description, src/stage/figure.js makes the solid thing of it.
//
// A part sits on a joint (pose.js) and is one of:
//   ball    { at, r: [x, y, z] }                 round; chin: how much narrower it gets towards its lower end (a head); hood: [how far down it reaches, how far it is tipped back] makes a shell with a hole for the face
//   limb    { from, to, r: [at from, at to], swell: [how much thicker between them, where] }    a rod with round ends, with flesh on it (shape.js)
//   turned  { at, profile: [[r, y] from below to above], arc: [from, how far] }   turned on a lathe around the upright; arc: only a part of the round
//   flat    { at, points: [[x, y]], thick }      a cut-out sheet, standing along x
// ink: a name of src/ink/pen.js; stuff: what it is made of, for the brush (hair, cloth, metal); weave: how the cloth is made (plain, quilt, rings); face: what is drawn on a head
// (src/ink/face.js); bare: it gets no ink line around it; under: it is under a long gown, and stands behind that from wherever it is seen.
import { SLOTS, WEARABLES } from '../data/wearables.js';
import { BACK, HATS, WORN } from './worn.js';

const SIDES = [['Far', -1], ['Near', 1]];

/** What a hand carries, around the hand, upright. high: units the hand is over the ground. */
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
    /** A kite shield on the arm, with a star on it. */
    shield: () => [
        { shape: 'flat', at: [0, 0, 1.2], points: [[-8, 13], [8, 13], [9, 2], [5, -10], [0, -17], [-5, -10], [-9, 2]], thick: 1.6, ink: 'navy' },
        { shape: 'flat', at: [0, 0, 2.6], points: [[0, 9], [1.6, 3.6], [6, 2], [1.6, 0.4], [0, -6], [-1.6, 0.4], [-6, 2], [-1.6, 3.6]], thick: 0.6, ink: 'white', bare: true }
    ],
    /** A staff of wood with a knob of brass, standing on the ground; and one of pale wood with a blue stone, for storms. */
    staff: (high) => [
        { shape: 'limb', from: [0, 2 - high, 0], to: [0, 56, 0], r: [1.6, 1.3], ink: 'wood' },
        { shape: 'ball', at: [0, 59, 0], r: [3, 3.4, 3], ink: 'gold' }
    ],
    rod: (high) => [
        { shape: 'limb', from: [0, 2 - high, 0], to: [0, 58, 0], r: [1.3, 1.1], ink: 'white' },
        { shape: 'ball', at: [0, 61.5, 0], r: [2.6, 3.8, 2.6], ink: 'blue' }
    ],
    /** A lance with its pennon, standing on the ground. */
    pennon: (high) => [
        { shape: 'limb', from: [0, 2 - high, 0], to: [0, 74, 0], r: [1.5, 1.2], ink: 'wood' },
        { shape: 'flat', at: [0, 0, 0], points: [[1, 72], [1, 55], [28, 63.5]], thick: 1.2, ink: 'white' },
        { shape: 'ball', at: [0, 77, 0], r: [1.7, 3.6, 1.7], ink: 'steel' }
    ]
};

/** How broad the trunk is at a height above the hip: half its breadth. */
export function girthOf(build) {
    const high = build.hip - build.neck;
    return (y) => build.waist + (build.chest - build.waist) * Math.min(1, Math.max(0, y / high));
}

const EARS = { round: [[-1, 0.5], [3, 1.9]], leaf: [[-3.5, 4, 3], [2.6, 0.9]], point: [[-5.5, 5.5, 5.5], [2.8, 0.5]], long: [[-9.5, 8, 6.5], [2.6, 0.4]] };
/** Where the curls of a curly head sit, in shares of the head. */
const CURLS = [[0.66, 0.74, -0.34], [0.7, 0.7, 0.3], [0.2, 0.62, -0.84], [0.22, 0.6, 0.84], [0, 1.02, 0], [-0.5, 0.88, -0.3], [-0.5, 0.86, 0.34], [-0.72, 0.32, -0.62], [-0.72, 0.3, 0.62], [-0.96, 0.1, 0], [-0.82, -0.28, -0.42], [-0.82, -0.3, 0.42]];

/** Ears, hair, beard and tusks: what makes a head somebody's. covered: it has something on, and the hair lies flat under that. */
function headOf(build, covered) {
    const [, , wide, high] = build.head, { skin, hair, beard } = build, parts = [];
    const [to, r] = EARS[build.ears];
    for (const [, z] of SIDES) {
        parts.push(to.length === 2 ? { on: 'head', shape: 'ball', at: [to[0], to[1] - 2, z * (wide - 0.3)], r: [r[0], r[0] * 1.3, r[1]], ink: skin }
            : { on: 'head', shape: 'limb', from: [-0.5, -1.5, z * (wide - 2)], to: [to[0], to[1], z * (wide + to[2])], r, ink: skin });
        if (build.tusks) parts.push({ on: 'head', shape: 'limb', from: [wide * 0.86, -high * 0.5, z * 3.6], to: [wide * 0.97, -high * 0.14, z * 4.1], r: [1.3, 0.4], ink: 'white', bare: true });
    }
    if (hair) {
        const over = covered ? 0.5 : 1.6, round = wide + over, ink = hair.ink;
        if (hair.cut === 'tuft') parts.push({ on: 'head', shape: 'limb', from: [-1, high - 1, 0], to: [-6, high + 8, 0], r: [3, 0.6], ink, stuff: 'hair' });
        else parts.push({ on: 'head', shape: 'ball', at: [-0.8, 0.6, 0], r: [round, high + over, round], hood: [1.78, 0.78], ink, stuff: 'hair' });
        // A fringe: locks that fall from the hairline over the forehead.
        if (hair.fringe) for (const [z, far] of [[-7, 0.2], [-2.6, 0.08], [2, 0.16], [6.6, 0.02]]) parts.push({ on: 'head', shape: 'limb', from: [round * 0.72, high * 0.66, z], to: [round * (0.96 - far * 0.1), high * (0.3 + far), z * 1.12], r: [3, 0.7], ink, stuff: 'hair' });
        if (hair.cut === 'long') {
            parts.push({ on: 'head', shape: 'turned', at: [-0.8, 0, 0], profile: [[wide * 0.72, -high - 17], [round + 0.4, -high * 0.3], [round, 3]], arc: [BACK - 1.5, 3], ink, stuff: 'hair' });
            for (const [, z] of SIDES) parts.push({ on: 'head', shape: 'limb', from: [2.5, 3, z * (round - 1)], to: [4, -high - 10, z * (wide - 2.5)], r: [2.8, 1.1], ink, stuff: 'hair' });
        }
        if (hair.cut === 'bun') parts.push({ on: 'head', shape: 'ball', at: [-round - 1.5, high * 0.42, 0], r: [5.2, 5.2, 5.2], ink, stuff: 'hair' });
        if (hair.cut === 'curls' && !covered) for (const [x, y, z] of CURLS) parts.push({ on: 'head', shape: 'ball', at: [x * round - 0.8, y * (high + over) + 0.6, z * round], r: [4.6, 4.6, 4.6], ink, stuff: 'hair' });
    }
    if (beard) {
        parts.push({ on: 'head', shape: 'ball', at: [wide * 0.4, -high * 0.68, 0], r: [wide * 0.68, high * 0.5, wide * 0.86], ink: beard.ink, stuff: 'hair' });
        if (beard.cut === 'long') parts.push({ on: 'head', shape: 'limb', from: [wide * 0.5, -high * 0.9, 0], to: [wide * 0.84, -high - 17, 0], r: [wide * 0.52, 1.5], ink: beard.ink, stuff: 'hair' });
    }
    return parts;
}

function bare(build, covered, gowned) {
    const { limb, arm, leg, skin, shoe } = build, hose = build.hose ?? skin, high = build.hip - build.neck, [, , headWide, headHigh] = build.head, unshod = build.feet === 'bare';
    const parts = [
        { on: 'body', shape: 'limb', from: [0, 1, 0], to: [0, high - build.chest * 0.7, 0], r: [build.waist, build.chest], ink: skin },
        { on: 'body', shape: 'limb', from: [0, high - build.chest * 0.5, 0], to: [0, high + 5, 0], r: [limb * 0.5, limb * 0.42], ink: skin },
        { on: 'head', shape: 'ball', at: [0, 0, 0], r: [headWide, headHigh, headWide], chin: build.chin, ink: skin, face: build.face },
        // A nose: little, and seen best from the side.
        { on: 'head', shape: 'limb', from: [headWide * 0.86, -headHigh * 0.1, 0], to: [headWide + 1.9, -headHigh * 0.22, 0], r: [1.9, 1.5], ink: skin },
        ...headOf(build, covered)];
    for (const [side] of SIDES) {
        const held = build.holds[side.toLowerCase()];
        parts.push(
            { on: `arm${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -arm / 2, 0], r: [limb * 0.52, limb * 0.38], swell: [limb * 0.1, 0.4], ink: skin },
            { on: `fore${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -arm / 2, 0], r: [limb * 0.38, limb * 0.27], swell: [limb * 0.1, 0.3], ink: skin },
            { on: `leg${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -leg / 2, 0], r: [limb * 0.66, limb * 0.44], swell: [limb * 0.1, 0.35], ink: hose, under: gowned },
            { on: `shin${side}`, shape: 'limb', from: [0, 0, 0], to: [0, -leg / 2 + 2, 0], r: [limb * 0.44, limb * 0.29], swell: [limb * 0.15, 0.3], ink: unshod ? skin : hose, under: gowned },
            { on: `shin${side}`, shape: 'ball', at: [unshod ? 4 : 3, -leg / 2 + 2.5, 0], r: unshod ? [limb * 1.2, limb * 0.4, limb * 0.62] : [limb, limb * 0.4, limb * 0.52], ink: unshod ? skin : shoe, under: gowned });
        if (unshod && build.hair) parts.push({ on: `shin${side}`, shape: 'ball', at: [5, -leg / 2 + 4.6, 0], r: [3.4, 1.2, 2.6], ink: build.hair.ink, bare: true });
        if (held) parts.push(...HELD[held.item](-build.shoulder - held.hand[1]).map((part) => ({ on: `hand${side}`, ...part })));
        if (held?.item !== 'manicule') parts.push({ on: `hand${side}`, shape: 'ball', at: [0, -limb * 0.3, 0], r: [limb * 0.46, limb * 0.68, limb * 0.36], ink: skin });
    }
    return parts;
}

/** things: what it has on, from the skin outwards -> the parts of the figure, the body first. */
export const formOf = (build, things) => [...bare(build, things.some((item) => HATS.includes(item.draw)), things.some((item) => item.draw === 'coat' && item.long)), ...things.flatMap((item) => WORN[item.draw](build, item, girthOf(build)))];

/** The same for one of the party and their wardrobe. outfit: { slot: a thing of data/wearables.js or null } */
export const partsOf = (build, outfit) => formOf(build, [...SLOTS].reverse().map((slot) => WEARABLES[outfit[slot]]).filter(Boolean));
