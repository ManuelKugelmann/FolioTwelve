// Capes, cloth and armour as parts in space: shells a little larger than the body, on the same joints. A thing of
// data/wearables.js names one of these by `draw`, as it names a drawn layer in src/ink/garb.js. Pure.
// (build, item, girth) -> parts (see body.js); girth(y): half the breadth of the trunk at a height above the hip.
// A cape is given a fourth: how far out the arms reach with what is on them (body.js, armsOut).
import { HANG, hangs, scallopsOf } from './shape.js';


const SIDES = ['Far', 'Near'], ROUND = Math.PI * 2;
/** Where the back of a turned part is, as the angle its arc starts from. */
export const BACK = Math.PI * 1.5;
/** What sits on a head: hair lies flat under it. */
export const HATS = ['pot', 'kettle', 'cap', 'hood'];

/** A piece that lies over the shoulders: a collar, the cowl of a hood. */
const capelet = (top, girth, ink) => ({ on: 'body', shape: 'turned', at: [0, 0, 0], profile: [[girth(top - 9) + 4.6, top - 9.5], [girth(top) + 2.8, top - 1.5], [girth(top) * 0.5, top + 0.8], [0, top + 1]], ink, stuff: 'cloth' });

/** Cloth around a head that leaves the face free. */
const wrap = ([, , wide, high], ink) => ({ on: 'head', shape: 'ball', at: [-0.8, -0.3, 0], r: [wide + 2.4, high + 2.4, wide + 2.4], hood: [2.16, 0.86], ink, stuff: 'cloth' });

export const WORN = {
    /** Tunic, gown, livery, padded jack, mail shirt: cloth from the shoulders down. */
    coat(build, item, girth) {
        const top = build.hip - build.neck - 1.5, low = item.long ? build.hip + 4 : -item.hem, hem = girth(0) + item.flare, parts = [];
        parts.push({ on: 'body', shape: 'turned', at: [0, 0, 0], profile: [[hem, low], [girth(7) + 2, 7], [girth(top - 3) + 1.6, top - 3], [girth(top) * 0.55, top + 0.6], [0, top + 1]], ink: item.cloth, stuff: 'cloth', weave: item.weave, gown: Boolean(item.long) });
        parts.push({ on: 'body', shape: 'turned', at: [0, 0, 0], profile: [[hem + 0.5, low], [hem + 0.5 - (hem - girth(7) - 2) * 2.6 / (7 - low), low + 2.6]], ink: item.trim, bare: true });
        if (item.belt) {
            const around = girth(6.5) + 2.4;
            parts.push({ on: 'body', shape: 'turned', at: [0, 0, 0], profile: [[around, 5.2], [around, 7.8]], ink: item.belt, bare: true }, { on: 'body', shape: 'ball', at: [around, 6.5, 0], r: [1.2, 1.7, 1.7], ink: 'gold', bare: true });
        }
        if (!item.sleeve) return parts;
        const { limb, arm } = build;
        for (const side of SIDES) {
            // A sleeve: a hose around the arm's, as far down it as it goes.
            parts.push({ on: `arm${side}`, shape: 'hose', via: `fore${side}`, end: [0, -arm / 2, 0], span: [0, item.sleeve === 'short' ? 0.4 : 0.89], r: [limb * 0.8, limb * 0.74, limb * (item.sleeve === 'wide' ? 1.1 : item.sleeve === 'short' ? 0.74 : 0.68)], ink: item.cloth, stuff: 'cloth', weave: item.weave });
        }
        return parts;
    },

    /** A breastplate with its skirt of plates, and plates on shoulder and elbow. */
    plate(build, item, girth) {
        const top = build.hip - build.neck - 2, { limb } = build;
        return [
            { on: 'body', shape: 'turned', at: [0, 0, 0], profile: [[girth(0) + 4.4, -4], [girth(0) + 4, 1.2]], ink: item.metal, stuff: 'metal' },
            { on: 'body', shape: 'turned', at: [0, 0, 0], profile: [[girth(3) + 3.6, 1], [girth(5) + 3.2, 6]], ink: item.metal, stuff: 'metal' },
            { on: 'body', shape: 'turned', at: [0.6, 0, 0], profile: [[girth(6) + 2.6, 5.5], [girth(top - 12) + 4.2, top - 12], [girth(top - 4) + 3.2, top - 4], [girth(top) * 0.6, top + 0.5], [0, top + 0.9]], ink: item.metal, stuff: 'metal' },
            ...SIDES.flatMap((side) => [
                { on: `arm${side}`, shape: 'ball', at: [0, 0.5, 0], r: [limb * 1.3, limb * 1.05, limb * 1.25], ink: item.metal, stuff: 'metal', shoulder: true },
                { on: `fore${side}`, shape: 'ball', at: [0, 0, 0], r: [limb * 0.85, limb * 0.85, limb * 0.85], ink: item.metal, stuff: 'metal' }])
        ];
    },

    /** A cape or a cloak: it hangs from the shoulders down the back (on the joint `back`, which lifts it when the figure walks). */
    cape(build, item, girth, reach = build.chest + build.limb) {
        const top = build.hip - build.neck, long = item.long ? top - build.hip - 8 : top + 6, open = item.long ? ROUND * 0.68 : ROUND * 0.56, arc = [BACK - open / 2, open];
        // As wide as the arms under it need it where they hang (reach), in the depth of a fold and where its edge turns in; and at the hem as wide as a hand that swings back.
        const beside = (y) => { const down = Math.min(1, (1.4 - y) / (1.4 + long)), { around } = hangs(arc, scallopsOf(arc), down, 0.5); return hangs(arc, scallopsOf(arc), down, Math.max(0, 0.5 - Math.PI / 2 / around)).least; };
        const elbow = build.neck - build.shoulder - build.arm / 2, hand = elbow - build.arm / 2, over = (reach + 1.4) / Math.min(beside(elbow), beside(hand));
        const out = Math.max(girth(0) + (item.long ? 12 : 11), over + 1.5, (Math.hypot(reach, build.arm * 0.4) + 1) / (1 - HANG.fold));
        const parts = [{ on: 'back', shape: 'turned', at: [0, 0, 0], profile: [[out, -long], [Math.max(girth(top / 2) + out * 0.42 + 3, over + 0.8), -long * 0.5], [over, -8], [over - 2.4, -2.6], [girth(top) * 0.55 + 1.5, 1.4]], arc, hang: [1.4, -long], ink: item.cloth, stuff: 'cloth' }]; // wider than what is worn under it and than the arms that hang under it, at every height; gathered at the neck
        parts.push({ on: 'back', shape: 'turned', at: [0, 0, 0], profile: [[out + 0.5, -long], [out + 0.45, -long + 2.6]], arc, hang: [1.4, -long], ink: item.trim, bare: true });
        // (What lies over it is not in its way: `over`.)
        if (item.collar) parts.push({ ...capelet(top - 1, girth, item.cloth), over: true });
        else parts.push({ on: 'body', shape: 'turned', at: [0, 0, 0], profile: [[girth(top - 1) + 1.5, top - 3.4], [girth(top - 1) + 1.5, top - 1.2]], ink: item.cloth, stuff: 'cloth', bare: true, over: true });
        parts.push({ on: 'body', shape: 'ball', at: [girth(top - 1) + (item.collar ? 3 : 1.8), top - 2.4, 0], r: [1.3, 1.9, 1.9], ink: 'gold', bare: true, over: true });
        if (item.badge) parts.push({ on: 'body', shape: 'ball', at: [girth(top - 5) + 2.6, top - 5.5, 4.5], r: [1.2, 2.4, 2.4], ink: item.trim, bare: true, over: true });
        return parts;
    },

    /** A pot from the kitchen, worn as a helmet: the handle to the back, the knob on top. */
    pot({ head: [, , wide, high] }, item) {
        return [
            { on: 'head', shape: 'turned', at: [0, 0, 0], profile: [[wide + 2, 4], [wide - 0.5, high + 6], [0, high + 6.3]], ink: item.metal, stuff: 'metal' },
            { on: 'head', shape: 'turned', at: [0, 0, 0], profile: [[wide + 4.4, 3], [wide + 4.4, 4.8], [wide + 1.6, 5]], ink: 'dark', bare: true },
            { on: 'head', shape: 'limb', from: [-wide, high + 1, 0], to: [-wide - 6.5, high - 1.5, 0], r: [1.2, 1.2], ink: 'dark', bare: true },
            { on: 'head', shape: 'limb', from: [-wide - 6.5, high - 1.5, 0], to: [-wide - 1.5, high - 6, 0], r: [1.2, 1.2], ink: 'dark', bare: true },
            { on: 'head', shape: 'limb', from: [0, high + 6, 0], to: [0, high + 10.5, 0], r: [1, 1], ink: 'dark', bare: true },
            { on: 'head', shape: 'ball', at: [0, high + 12.5, 0], r: [2.8, 2.8, 2.8], ink: item.trim }
        ];
    },

    /** An iron hat with a broad brim. */
    kettle({ head: [, , wide, high] }, item) {
        const dome = Array.from({ length: 6 }, (_, n) => [(wide + 1) * Math.cos(n / 5 * Math.PI / 2), 5 + (high + 3) * Math.sin(n / 5 * Math.PI / 2)]);
        return [
            { on: 'head', shape: 'turned', at: [0, 0, 0], profile: dome, ink: item.metal, stuff: 'metal' },
            { on: 'head', shape: 'turned', at: [0, 0, 0], profile: [[wide + 1, 3.4], [wide + 9.5, 3.4], [wide + 9.5, 4.8], [wide + 1, 6]], ink: item.metal, stuff: 'metal' }
        ];
    },

    /** The flat cap of somebody who has read a book, with its tassel. */
    cap({ head: [, , wide] }, item) {
        return [
            { on: 'head', shape: 'turned', at: [0, 0, 0], profile: [[wide - 2, 8.6], [wide + 2.4, 9.6], [wide + 2.8, 11.6], [wide + 0.6, 14.4], [wide - 4, 16.4], [wide - 9, 17.3], [0, 17.6]], ink: item.cloth, stuff: 'cloth' }, // a soft cap: round over its band, not a drum
            { on: 'head', shape: 'limb', from: [-2, 17, wide - 4], to: [-5, 8, wide + 3.5], r: [0.7, 0.7], ink: 'ink', bare: true },
            { on: 'head', shape: 'ball', at: [-5.5, 6.5, wide + 4], r: [2, 2, 2], ink: item.trim }
        ];
    },

    /** A hood (with a tail and a cowl over the shoulders) or a plain coif: cloth around the head. */
    hood(build, item, girth) {
        const [, , wide, high] = build.head, parts = [wrap(build.head, item.cloth)];
        if (item.cowl) parts.push({ ...capelet(build.hip - build.neck - 1, girth, item.cloth), over: true });
        if (item.tail) parts.push(
            { on: 'head', shape: 'limb', from: [-wide + 2, high - 1, 0], to: [-wide - 8, -1, 0], r: [3.4, 2.2], ink: item.cloth, stuff: 'cloth' },
            { on: 'head', shape: 'limb', from: [-wide - 8, -1, 0], to: [-wide - 7, -21, 0], r: [2.2, 0.8], ink: item.cloth, stuff: 'cloth' });
        return parts;
    }
};
