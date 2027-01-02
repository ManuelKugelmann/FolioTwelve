// A figure as a body in space: the parts it is made of, for a build (data/looks.js) and what it has on
// (data/wearables.js). Pure: a part is a description, src/stage/figure.js makes the solid thing of it.
//
// A part sits on a joint (pose.js) and is one of:
//   ball    { at, r: [x, y, z] }                 round; chin: how much narrower it gets towards its lower end (a head); hood: [how far down it reaches, how far it is tipped back] makes a shell with a hole for the face
//   limb    { from, to, r: [at from, at to], swell: [how much thicker between them, where] }    a rod with round ends, with flesh on it (shape.js)
//   hose    { via: the next joint, end: where it ends in that, r: [at its joint, at the next, at its end], swell, span: [from, to] the share of its length it covers }
//           an arm or a leg in one piece, that goes in a soft bow where the two bones make a corner
//   locks   { locks: [{ root, grows, long, wide, bend, turn }] }    locks of hair: cards that grow from the skull (stage/shapes.js)
//   turned  { at, profile: [[r, y] from below to above], arc: [from, how far] }   turned on a lathe around the upright; arc: only a part of the round
//   flat    { at, points: [[x, y]], thick }      a cut-out sheet, standing along x
// ink: a name of src/ink/pen.js; stuff: what it is made of, for the brush (hair, cloth, metal); weave: how the cloth is made (plain, quilt, rings); face: what is drawn on a head
// (src/ink/face.js); bare: it gets no ink line around it.
import { SLOTS, WEARABLES } from '../data/wearables.js';
import { HATS, WORN } from './worn.js';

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

const LONG = 9, SHORT = 7; // locks of long hair around the back of a head; tufts of short hair
const EARS = { round: [[-1, 0.5], [3, 1.9]], leaf: [[-3.5, 4, 3], [2.6, 0.9]], point: [[-5.5, 5.5, 5.5], [2.8, 0.5]], long: [[-9.5, 8, 6.5], [2.6, 0.4]] };
/** Where the curls of a curly head sit, in shares of the head. */
const CURLS = [[0.66, 0.74, -0.34], [0.7, 0.7, 0.3], [0.2, 0.62, -0.84], [0.22, 0.6, 0.84], [0, 1.02, 0], [-0.5, 0.88, -0.3], [-0.5, 0.86, 0.34], [-0.72, 0.32, -0.62], [-0.72, 0.3, 0.62], [-0.96, 0.1, 0], [-0.82, -0.28, -0.42], [-0.82, -0.3, 0.42]];

/** Ears, hair, beard and tusks: what makes a head somebody's. covered: it has something on, and the hair lies flat under that
 *  ('hood': cloth all around it, and no lock looks out at the front). */
function headOf(build, covered) {
    const [, , wide, high] = build.head, { skin, hair, beard } = build, parts = [];
    const [to, r] = EARS[build.ears];
    // (Under a hood the ears are inside it.)
    if (covered !== 'hood') for (const [, z] of SIDES) {
        parts.push(to.length === 2 ? { on: 'head', shape: 'ball', at: [to[0], to[1] - 2, z * (wide - 0.3)], r: [r[0], r[0] * 1.3, r[1]], ink: skin }
            : { on: 'head', shape: 'limb', from: [-0.5, -1.5, z * (wide - 2)], to: [to[0], to[1], z * (wide + to[2])], r, ink: skin });
        if (build.tusks) parts.push({ on: 'head', shape: 'limb', from: [wide * 0.86, -high * 0.5, z * 3.6], to: [wide * 0.97, -high * 0.14, z * 4.1], r: [1.3, 0.4], ink: 'white', bare: true });
    }
    if (hair) {
        const over = covered ? 0.5 : 1.6, round = wide + over, ink = hair.ink;
        const locks = [], around = (angle, y, r = round) => [Math.cos(angle) * r - 0.8, y, Math.sin(angle) * r];
        if (hair.cut === 'tuft' && covered !== 'hood') locks.push({ root: [-1, high - 1, 0], grows: [-0.5, 1, 0], long: 10, wide: 6, bend: -0.5 }, { root: [-1, high - 1, 0], grows: [-0.5, 1, 0], long: 9, wide: 5, bend: -0.4, turn: 1.4 });
        else if (hair.cut !== 'tuft') parts.push({ on: 'head', shape: 'ball', at: [-0.8, 0.6, 0], r: [round, high + over, round], hood: [1.78, 0.78], ink, stuff: 'hair' });
        // A fringe: locks that fall from the hairline over the forehead.
        if (hair.fringe && covered !== 'hood') for (const [z, far] of [[-7.4, 0.2], [-3.6, 0.06], [0.4, 0.16], [4.2, 0.02], [7.8, 0.14]])
            locks.push({ root: [round * 0.7, high * 0.74, z], grows: [0.7, -1, z * 0.03], long: high * (0.52 - far), wide: 5.2, bend: 0.5, turn: z * 0.03 });
        if (hair.cut === 'long') {
            // Long hair: locks side by side around the back of the head, from ear to ear, and one before each ear.
            for (let n = 0; n < LONG; n++) {
                const angle = Math.PI * (0.56 + 0.88 * n / (LONG - 1)), back = Math.sin(Math.PI * n / (LONG - 1));
                locks.push({ root: around(angle, high * 0.1, round - 0.6), grows: [Math.cos(angle) * 0.12, -1, Math.sin(angle) * 0.12], long: high + 12 + back * 7 + n % 2 * 2, wide: 8.2, bend: 0.28, turn: (n % 3 - 1) * 0.3 });
            }
            for (const [, z] of SIDES) locks.push({ root: around(z * Math.PI * 0.4, high * 0.2, round - 0.8), grows: [0.1, -1, 0], long: high + 9, wide: 4.6, bend: 0.12, turn: z * 0.5 });
        } else if (hair.cut !== 'tuft' && !covered) {
            // Cut short: tufts around the nape and over the ears, so that the head is not a ball.
            for (let n = 0; n < SHORT; n++) {
                const angle = Math.PI * (0.5 + n / (SHORT - 1));
                locks.push({ root: around(angle, -high * 0.12, round - 0.5), grows: [Math.cos(angle) * 0.5, -1, Math.sin(angle) * 0.5], long: 6.5 + n % 2 * 2, wide: 6, bend: -0.5, turn: (n % 3 - 1) * 0.35 });
            }
        }
        if (locks.length) parts.push({ on: 'head', shape: 'locks', locks, ink, stuff: 'hair' });
        if (hair.cut === 'bun') parts.push({ on: 'head', shape: 'ball', at: [-round - 1.5, high * 0.42, 0], r: [5.2, 5.2, 5.2], ink, stuff: 'hair' });
        if (hair.cut === 'curls' && !covered) for (const [x, y, z] of CURLS) parts.push({ on: 'head', shape: 'ball', at: [x * round - 0.8, y * (high + over) + 0.6, z * round], r: [4.6, 4.6, 4.6], ink, stuff: 'hair' });
    }
    if (beard) {
        parts.push({ on: 'head', shape: 'ball', at: [wide * 0.4, -high * 0.68, 0], r: [wide * 0.68, high * 0.5, wide * 0.86], ink: beard.ink, stuff: 'beard' });
        if (beard.cut === 'long') parts.push({ on: 'head', shape: 'limb', from: [wide * 0.5, -high * 0.9, 0], to: [wide * 0.84, -high - 17, 0], r: [wide * 0.52, 1.5], ink: beard.ink, stuff: 'beard' });
    }
    return parts;
}

function bare(build, covered) {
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
            // An arm and a leg: each one hose, a little thicker where it begins and with a hint of flesh, that bends in a bow.
            { on: `arm${side}`, shape: 'hose', via: `fore${side}`, end: [0, -arm / 2, 0], r: [limb * 0.47, limb * 0.39, limb * 0.31], swell: [limb * 0.05, 0.4], ink: skin },
            { on: `leg${side}`, shape: 'hose', via: `shin${side}`, end: [0, -leg / 2 + 2, 0], r: [limb * 0.58, limb * 0.46, limb * 0.35], swell: [limb * 0.06, 0.35], ink: hose },
            { on: `shin${side}`, shape: 'ball', at: [unshod ? 4 : 3, -leg / 2 + 2.5, 0], r: unshod ? [limb * 1.2, limb * 0.4, limb * 0.62] : [limb, limb * 0.4, limb * 0.52], ink: unshod ? skin : shoe });
        if (unshod && build.hair) parts.push({ on: `shin${side}`, shape: 'ball', at: [5, -leg / 2 + 4.6, 0], r: [3.4, 1.2, 2.6], ink: build.hair.ink, bare: true });
        if (held) parts.push(...HELD[held.item](-build.shoulder - held.hand[1]).map((part) => ({ on: `hand${side}`, carried: true, ...part })));
        if (held?.item !== 'manicule') parts.push({ on: `hand${side}`, shape: 'ball', at: [0, -limb * 0.3, 0], r: [limb * 0.46, limb * 0.68, limb * 0.36], ink: skin });
    }
    return parts;
}

/** Is one of the parts a long gown: who wears one takes short steps (pose.js). */
export const gowned = (parts) => parts.some((part) => part.gown);

/** things: what it has on, from the skin outwards -> the parts of the figure, the body first. */
export function formOf(build, things) {
    const body = bare(build, things.some((item) => item.draw === 'hood') ? 'hood' : things.some((item) => HATS.includes(item.draw))), girth = girthOf(build);
    // What hangs over the arms is cut last, as wide as they and what is on them need it.
    const made = things.map((item) => (item.draw === 'cape' ? null : WORN[item.draw](build, item, girth))), out = armsOut(build, [...body, ...made.flat().filter(Boolean)]);
    return [...body, ...things.flatMap((item, n) => made[n] ?? WORN[item.draw](build, item, girth, out))];
}

/** How far out from the upright of the body a hanging arm reaches, with what is worn on it from the elbow down and along all of it
 *  (a piece on the shoulder stands out of a cape, as it does). */
export function armsOut(build, parts) {
    let most = 0;
    for (const part of parts) {
        if (part.shape === 'hose' && /^arm/.test(part.on)) most = Math.max(most, Math.max(...part.r) + (part.swell?.[0] ?? 0));
        if (part.shape === 'ball' && /^fore/.test(part.on)) most = Math.max(most, Math.hypot(part.at[0], part.at[2]) + Math.max(part.r[0], part.r[2]));
    }
    return build.chest + build.limb * 0.45 + most;
}

/** The same for one of the party and their wardrobe. outfit: { slot: a thing of data/wearables.js or null } */
export const partsOf = (build, outfit) => formOf(build, [...SLOTS].reverse().map((slot) => WEARABLES[outfit[slot]]).filter(Boolean));
