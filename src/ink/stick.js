// The three doodles: stick figures, as a bored scribe draws them in a margin. Plain ink, one colour each, never red.
// Drawn in units with the feet at 0 and up as minus; a figure of tall 1 is 110 units high.
import { PARTY } from '../data/party.js';
import { seeded } from '../random.js';
import { disc, paint, shape, stroke } from './pen.js';

const LIMB = 3.4;

function legs(ctx, hip, swing, reach = 8, line = LIMB) {
    for (const side of [-1, 1]) {
        const foot = side * (reach - swing);
        stroke(ctx, [hip, [foot, 0], [foot + 5, 0]], line);
    }
}

function face(ctx, y) {
    ctx.fillStyle = '#2a1c12';
    for (const x of [3, 9]) ctx.fill(disc(x, y - 2, 1.7));
    stroke(ctx, [[4, y + 5], [10, y + 4.4]], 1.6);
}

const FIGURES = {
    /** Nib: a knight, as far as a pot for a helmet and a quill for a sword make one. */
    nib(ctx, inks, swing, rng) {
        paint(ctx, shape([[-1, -79], [-21, -46 - swing * 0.3], [-5, -52]], rng, { off: 0.6 }), inks.blue, 2.2);
        legs(ctx, [0, -44], swing);
        stroke(ctx, [[0, -80], [0, -44]], LIMB);
        stroke(ctx, [[0, -72], [-13 - swing * 0.6, -54]], LIMB);
        const hand = [15 + swing * 0.5, -58], tip = [hand[0] + 13, hand[1] - 40];
        stroke(ctx, [[0, -72], hand], LIMB);
        paint(ctx, shape([[hand[0] + 4, hand[1] - 12], [hand[0] + 2, hand[1] - 32], tip, [hand[0] + 17, hand[1] - 24]], rng, { round: true, off: 0.5 }), inks.gold, 1.6);
        stroke(ctx, [[hand[0] - 3, hand[1] + 9], tip], 2.2);
        paint(ctx, disc(0, -94, 13), inks.white, 3.2);
        face(ctx, -93);
        paint(ctx, shape([[-15, -98], [-12.5, -113], [12.5, -113], [15, -98]], rng, { off: 0.5 }), inks.blue, 2.6);
        stroke(ctx, [[-17, -98], [17, -98]], 3);
        stroke(ctx, [[0, -113], [0, -119]], 2.4);
        paint(ctx, disc(0, -121, 2.8), inks.gold, 1.6);
    },
    /** Blot: a drop of ink that fell on the page and was given arms and legs to hide the mistake. */
    blot(ctx, inks, swing, rng) {
        const round = (cx, cy, rx, ry, off) => shape(Array.from({ length: 10 }, (_, n) => [cx + Math.cos(n * 0.628) * rx, cy + Math.sin(n * 0.628) * ry]), rng, { round: true, off });
        legs(ctx, [0, -38], swing, 9, 3);
        stroke(ctx, [[0, -62], [-23 - swing * 0.6, -48]], 3);
        stroke(ctx, [[0, -62], [23 + swing * 0.5, -54]], 3);
        paint(ctx, round(0, -56, 18, 23, 3), inks.ink, 0);
        paint(ctx, round(0, -91, 13, 12.5, 2), inks.ink, 0);
        for (const [x, y, r] of [[-23, -72, 2.6], [25, -38, 1.9], [-17, -24, 1.6], [13, -109, 2.1], [-11, -106, 1.3]]) paint(ctx, disc(x, y, r), inks.ink, 0);
        for (const x of [2, 10.5]) { paint(ctx, disc(x, -92, 3.7), inks.white, 0); paint(ctx, disc(x + 1.1, -92, 1.5), inks.ink, 0); }
    },
    /** Gloss: a note in the margin with a pointing hand, grown into a scholar. */
    gloss(ctx, inks, swing, rng) {
        legs(ctx, [0, -46], swing, 7);
        paint(ctx, shape([[0, -82], [-11, -30], [11, -30]], rng, { off: 0.6 }), inks.green, 2.4);
        stroke(ctx, [[0, -72], [-13, -56]], LIMB);
        const scroll = shape([[-20, -63], [-9, -60.5], [-10, -47], [-21, -49.5]], rng, { off: 0.4 });
        paint(ctx, scroll, inks.white, 1.6);
        for (const y of [-58, -54.5, -51]) stroke(ctx, [[-18, y - 0.8], [-12, y + 0.6]], 0.9);
        const lift = swing * 0.2;
        stroke(ctx, [[0, -72], [17, -68 + lift]], LIMB);
        paint(ctx, shape([[15, -74 + lift], [20.5, -74.5 + lift], [20.5, -62.5 + lift], [15, -63 + lift]], rng, { off: 0.3 }), inks.blue, 1.6);
        paint(ctx, shape([[27, -72.5 + lift], [42, -71.5 + lift], [42, -67.5 + lift], [28, -66 + lift]], rng, { round: true, off: 0.3 }), inks.white, 2);
        paint(ctx, disc(25, -68 + lift, 5.6), inks.white, 2);
        paint(ctx, disc(0, -96, 12.5), inks.white, 3.2);
        face(ctx, -95.5);
        ctx.strokeStyle = inks.ink; ctx.lineWidth = 1.4;
        for (const x of [3, 10.6]) ctx.stroke(disc(x, -97.5, 3.5));
        paint(ctx, shape([[-15, -106], [15, -106], [12, -113.5], [-12, -113.5]], rng, { off: 0.4 }), inks.green, 2.4);
        stroke(ctx, [[12, -110], [18, -102]], 1.6);
        paint(ctx, disc(18.5, -100.5, 2), inks.gold, 1.2);
    }
};

/** phase: where the legs are in their step; 0 stands still. The figure looks to the right. */
export function drawStick(ctx, wide, high, id, inks, phase = 0) {
    const by = high / 150 * PARTY[id].tall;
    ctx.save();
    ctx.translate(wide / 2, high - 6 - (phase ? Math.abs(Math.sin(phase)) * 2.5 * by : 0));
    ctx.scale(by, by);
    FIGURES[id](ctx, inks, Math.sin(phase) * 10, seeded(`stick-${id}`));
    ctx.restore();
}
