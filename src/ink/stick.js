// The three doodles: stick figures as a bored scribe draws them in a margin, with arms and legs that have some width,
// and whatever they have put on (data/wearables.js) drawn over them in layers. Their bodies are data (BUILDS in
// data/looks.js), their stance is numbers (pose.js); drawn in units with the feet at 0 and up as minus.
import { BUILDS } from '../data/looks.js';
import { PARTY } from '../data/party.js';
import { OUTFITS, SLOTS, WEARABLES } from '../data/wearables.js';
import { seeded } from '../random.js';
import { GARB } from './garb.js';
import { disc, paint, shape, stroke, tube } from './pen.js';
import { poseOf } from '../form/pose.js';

const HIGH = 150, FOOT = 0.03; // units a sheet is high for a doodle of tall 1; how far above its lower edge the feet stand, as a share

function leg(f, side) {
    const { ctx, inks, build } = f, [hip, knee, foot] = f.pose[side].leg, [x, y] = foot;
    paint(ctx, tube([[...hip, build.limb * 1.1], [...knee, build.limb], [...foot, build.limb * 0.82]]), inks[build.skin], 1.8);
    paint(ctx, shape([[x - 3.4, y + 0.6], [x - 3.1, y - 4.4], [x + 2.6, y - 4.6], [x + 10, y - 1.3], [x + 9.6, y + 0.6]], f.rng(`shoe-${side}`), { round: true, off: 0.25 }), inks[build.shoe], 1.6);
}

/** What a hand carries, drawn around the hand at [x, y]. */
const HELD = {
    /** Nib's sword: a goose quill. */
    quill({ ctx, inks, build }, [x, y], rng) {
        const tip = [x + 13, y - 40];
        paint(ctx, shape([[x + 4, y - 12], [x + 2, y - 32], tip, [x + 17, y - 24]], rng, { round: true, off: 0.5 }), inks.gold, 1.6);
        for (const t of [0.35, 0.5, 0.65]) stroke(ctx, [[x + 3 + 10 * t, y - 9 - 31 * t + 4], [x + 9 + 10 * t, y - 14 - 31 * t + 4]], 0.7);
        stroke(ctx, [[x - 3, y + 9], tip], 2.2);
        paint(ctx, disc(x, y, build.limb * 0.68), inks[build.skin], 1.6);
    },
    /** Gloss's notes. */
    scroll({ ctx, inks, build }, [x, y], rng) {
        paint(ctx, shape([[x - 7, y - 7], [x + 4, y - 4.5], [x + 3, y + 9], [x - 8, y + 6.5]], rng, { off: 0.4 }), inks.white, 1.6);
        for (const at of [-2, 1.5, 5]) stroke(ctx, [[x - 5, y + at - 0.8], [x + 1, y + at + 0.6]], 0.9);
        paint(ctx, disc(x, y + 1, build.limb * 0.68), inks[build.skin], 1.6);
    },
    /** The pointing hand of a note in the margin. */
    manicule({ ctx, inks }, [x, y], rng) {
        paint(ctx, shape([[x - 2, y - 6], [x + 3.5, y - 6.5], [x + 3.5, y + 5.5], [x - 2, y + 5]], rng, { off: 0.3 }), inks.blue, 1.6);
        paint(ctx, shape([[x + 10, y - 4.5], [x + 25, y - 3.5], [x + 25, y + 0.5], [x + 11, y + 2]], rng, { round: true, off: 0.3 }), inks.white, 2);
        paint(ctx, disc(x + 8, y, 5.6), inks.white, 2);
        stroke(ctx, [[x + 9, y + 2.5], [x + 12.5, y + 3.4]], 0.9);
    }
};

/** One arm with the sleeves over it, and its hand or what that hand holds. */
function arm(f, side) {
    const { ctx, inks, build } = f, [shoulder, elbow, hand] = f.pose[side].arm, broad = build.limb * 0.88, held = build.holds[side];
    paint(ctx, tube([[...shoulder, broad], [...elbow, broad * 0.95], [...hand, broad * 0.8]]), inks[build.skin], 1.8);
    for (const item of f.worn) GARB[item.draw].sleeve?.(f, item, side);
    if (held) HELD[held.item](f, hand, f.rng(`held-${side}`));
    else paint(ctx, disc(hand[0], hand[1], broad * 0.72), inks[build.skin], 1.6);
}

function trunk(f) {
    const { ctx, inks, build, pose } = f, hip = pose.hip[1];
    if (!build.blob) {
        paint(ctx, tube([[0, pose.neck, build.chest * 2], [0, (pose.neck + hip) / 2, build.chest + build.waist], [0, hip + 2, build.waist * 2]]), inks[build.skin], 2);
        return;
    }
    // A drop of ink that fell on the page: round, with its splashes.
    const rng = f.rng('blob'), [x, y, rx, ry] = pose.head, round = (cx, cy, wide, high, off) => shape(Array.from({ length: 10 }, (_, n) => [cx + Math.cos(n * 0.628) * wide, cy + Math.sin(n * 0.628) * high]), rng, { round: true, off });
    paint(ctx, round(0, f.drop.y, f.drop.rx, f.drop.ry, 3), inks[build.skin], 0);
    for (const [dx, dy, r] of [[-23, -14, 2.6], [25, 20, 1.9], [-17, 34, 1.6]]) paint(ctx, disc(dx, f.drop.y + dy, r), inks[build.skin], 0);
    for (const [dx, dy, r] of [[13, -18, 2.1], [-11, -15, 1.3]]) paint(ctx, disc(x + dx, y + dy, r), inks[build.skin], 0);
}

const FACES = {
    dots({ ctx, inks }, y) {
        for (const x of [3, 9]) paint(ctx, disc(x, y - 1, 1.7), inks.ink, 0);
        stroke(ctx, [[0.8, y - 5.6], [5, y - 4.4]], 1.3);
        stroke(ctx, [[7.4, y - 4.6], [11.4, y - 5.8]], 1.3);
        stroke(ctx, [[4, y + 6], [10, y + 5.4]], 1.6);
    },
    whites({ ctx, inks }, y) {
        for (const x of [2, 10.5]) { paint(ctx, disc(x, y - 1, 3.7), inks.white, 0); paint(ctx, disc(x + 1.1, y - 1, 1.5), inks.ink, 0); }
    },
    lenses({ ctx, inks }, y) {
        for (const x of [3, 9]) paint(ctx, disc(x, y - 1, 1.7), inks.ink, 0);
        stroke(ctx, [[4, y + 6], [10, y + 5.4]], 1.6);
        ctx.strokeStyle = inks.ink; ctx.lineWidth = 1.4;
        for (const x of [3, 10.6]) ctx.stroke(disc(x, y - 1.5, 3.5));
    }
};

function head(f) {
    const { ctx, inks, build, pose: { head: [x, y, rx, ry] } } = f;
    if (build.blob) paint(ctx, shape(Array.from({ length: 10 }, (_, n) => [x + Math.cos(n * 0.628) * rx, y + Math.sin(n * 0.628) * ry]), f.rng('head'), { round: true, off: 2 }), inks[build.skin], 0);
    else paint(ctx, disc(x, y, rx, ry / rx), inks[build.skin], 2.6);
    FACES[build.face](f, y);
}

/** phase: where the legs are in their step; 0 stands still. outfit: { slot: the thing worn there, or null }. The doodle looks to the right. */
export function drawStick(ctx, wide, high, id, inks, phase = 0, outfit = OUTFITS[id]) {
    const build = BUILDS[id], pose = poseOf(build, phase), by = high / HIGH * PARTY[id].tall, hip = pose.hip[1];
    const drop = { y: (pose.neck + hip) / 2, rx: build.chest + 1, ry: (hip - pose.neck) / 2 + 4.5 };
    const between = (y) => Math.min(1, Math.max(0, (y - pose.neck) / (hip - pose.neck)));
    const f = {
        ctx, inks, build, pose, drop,
        worn: SLOTS.map((slot) => WEARABLES[outfit[slot]]).filter(Boolean),
        rng: (piece) => seeded(`stick-${id}-${piece}`),
        flutter: pose.walks ? 3.5 - 3 * Math.cos(2 * phase) : 0,
        half: build.blob ? (y) => drop.rx * Math.sqrt(Math.max(0.2, 1 - ((y - drop.y) / drop.ry) ** 2)) : (y) => build.chest + (build.waist - build.chest) * between(y)
    };
    const layer = (slot, name) => { const item = WEARABLES[outfit[slot]]; if (item) GARB[item.draw][name]?.(f, item); };
    ctx.save();
    ctx.translate(wide / 2, high * (1 - FOOT));
    ctx.scale(by, by);
    layer('back', 'behind');
    arm(f, 'far');
    leg(f, 'far');
    leg(f, 'near');
    trunk(f);
    layer('body', 'on');
    layer('armour', 'on');
    layer('back', 'front');
    layer('head', 'under');
    arm(f, 'near');
    head(f);
    layer('head', 'on');
    ctx.restore();
}
