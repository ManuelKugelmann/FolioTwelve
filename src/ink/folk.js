// The painted folk of the abbey: figures as in the miniature of a manuscript, flat colour inside an ink line, with the
// name written over their head. Drawn in units with the feet at 0 and up as minus; a grown monk is about 125 units high.
import { FOLK } from '../data/abbey.js';
import { LOOKS } from '../data/looks.js';
import { seeded } from '../random.js';
import { disc, hatch, paint, shape, stroke } from './pen.js';

const HELD = {
    quill(ctx, inks, [x, y], rng) {
        paint(ctx, shape([[x + 2, y - 10], [x + 1, y - 28], [x + 9, y - 36], [x + 10, y - 16]], rng, { round: true, off: 0.4 }), inks.white, 1.4);
        stroke(ctx, [[x - 2, y + 8], [x + 8, y - 34]], 1.6);
    },
    cloth(ctx, inks, [x, y], rng) {
        paint(ctx, shape([[x - 5, y + 1], [x + 6, y], [x + 9, y + 27], [x + 2, y + 22], [x - 6, y + 29]], rng, { off: 0.6 }), inks.red, 1.8);
        stroke(ctx, [[x, y + 4], [x + 1, y + 21]], 1);
    },
    keys(ctx, inks, [x, y]) {
        ctx.strokeStyle = inks.ink; ctx.lineWidth = 3.2; ctx.stroke(disc(x + 1, y + 9, 5));
        ctx.strokeStyle = inks.gold; ctx.lineWidth = 1.6; ctx.stroke(disc(x + 1, y + 9, 5));
        for (const lean of [-3, 4]) { stroke(ctx, [[x + 1, y + 14], [x + 1 + lean, y + 28], [x + 4 + lean, y + 28]], 2.6); stroke(ctx, [[x + 1, y + 14], [x + 1 + lean, y + 28], [x + 4 + lean, y + 28]], 1.2, inks.gold); }
    },
    broom(ctx, inks, [x, y], rng) {
        stroke(ctx, [[x + 3, y - 52], [x - 1, y + 56]], 2.6, inks.ink);
        stroke(ctx, [[x + 3, y - 52], [x - 1, y + 56]], 1.2, inks.wood);
        paint(ctx, shape([[x - 4, y + 52], [x + 2, y + 52], [x + 9, y + 73], [x - 11, y + 73]], rng, { off: 0.6 }), inks.ochre, 1.6);
        for (const lean of [-5, 0, 5]) stroke(ctx, [[x - 1, y + 56], [x - 1 + lean, y + 72]], 0.9);
    }
};

const HEADS = {
    tonsure(ctx, inks) {
        ctx.strokeStyle = inks.brown; ctx.lineWidth = 4.2; ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.arc(0, -111, 9.6, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    },
    bowl(ctx, inks, rng) {
        paint(ctx, shape([[-12.5, -111], [-11, -121], [0, -125], [11, -121], [12.5, -111], [6, -116], [-6, -116]], rng, { round: true, off: 0.3 }), inks.brown, 1.8);
    },
    wimple(ctx, inks, rng) {
        paint(ctx, shape([[-13, -121], [0, -127], [13, -121], [16, -99], [9, -92], [-9, -92], [-16, -99]], rng, { round: true, off: 0.3 }), inks.white, 2.2);
        paint(ctx, disc(1, -110, 9), inks.skin, 1.6);
    }
};

function face(ctx, inks) {
    ctx.save();
    ctx.globalAlpha = 0.7;
    paint(ctx, disc(-2.5, -106.5, 2.6), inks.rose, 0);
    ctx.restore();
    for (const x of [0.5, 6.5]) { stroke(ctx, [[x - 1.6, -114.2], [x + 1.6, -114.6]], 1); paint(ctx, disc(x, -112.6, 1.1), inks.ink, 0); }
    stroke(ctx, [[4.2, -112.5], [5.8, -107.6], [3.4, -107.2]], 1.1);
    stroke(ctx, [[1.2, -104], [6.2, -103.6]], 1.3);
}

function person(ctx, inks, look, rng) {
    const w = look.stout, robe = inks[look.robe];
    for (const x of [-10, 6]) paint(ctx, shape([[x - 4, 0], [x + 10, 0], [x + 2, -5]], rng, { off: 0.4 }), inks.dark, 1.6);
    const body = shape([[-11 * w, -100], [-15 * w, -60], [-25 * w, -3], [25 * w, -3], [15 * w, -60], [11 * w, -100]], rng, { off: 0.8 });
    paint(ctx, body, robe, 0);
    hatch(ctx, body, [3 * w, -100, 24 * w, 100], 3.6, { slant: -0.22, much: 0.42 });
    paint(ctx, body, null, 2.6);
    for (const x of [-9, 1, 10]) stroke(ctx, [[x * w * 0.8, -56 - rng() * 8], [x * w * 1.5, -7]], 1.2);
    stroke(ctx, [[-14.6 * w, -62], [14.6 * w, -62]], 3.6);
    stroke(ctx, [[-14.6 * w, -62], [14.6 * w, -62]], 1.8, inks[look.trim]);
    paint(ctx, shape([[-11 * w, -97], [-19 * w - 2, -70], [-15 * w - 2, -58], [-8 * w, -66], [-7 * w, -90]], rng, { off: 0.5 }), robe, 2.2);
    paint(ctx, disc(-17 * w - 1, -56, 3.6), inks.skin, 1.6);
    const hand = [20 * w + 3, -74];
    paint(ctx, shape([[10 * w, -97], [hand[0] - 1, hand[1] - 5], [hand[0] - 3, hand[1] + 6], [8 * w, -80]], rng, { off: 0.5 }), robe, 2.2);
    HELD[look.holds](ctx, inks, hand, rng);
    paint(ctx, disc(hand[0], hand[1], 3.8), inks.skin, 1.6);
    paint(ctx, disc(0, -111, 11.5), inks.skin, 2.4);
    HEADS[look.head](ctx, inks, rng);
    face(ctx, inks);
}

function goose(ctx, inks, rng) {
    for (const x of [-4, 6]) stroke(ctx, [[x, -14], [x, 0], [x + 6, 0]], 2.4, inks.ochre);
    paint(ctx, shape([[-26, -32], [-14, -45], [6, -45], [18, -35], [16, -19], [0, -12], [-16, -16]], rng, { round: true, off: 0.8 }), inks.white, 2.4);
    stroke(ctx, [[13, -37], [20, -52], [18, -64]], 11);
    stroke(ctx, [[13, -37], [20, -52], [18, -64]], 7, inks.white);
    paint(ctx, shape([[-13, -37], [5, -37], [9, -25], [-7, -22]], rng, { round: true, off: 0.5 }), inks.white, 1.6);
    stroke(ctx, [[-8, -31], [3, -30]], 1);
    paint(ctx, shape([[23, -69], [35, -65.5], [23, -62]], rng, { off: 0.3 }), inks.ochre, 1.6);
    paint(ctx, disc(19, -66, 6.2), inks.white, 2.2);
    paint(ctx, disc(20.8, -67.6, 1.2), inks.ink, 0);
}

/** One of the folk on their sheet, looking to the right, the name over their head. */
export function drawFolk(ctx, wide, high, id, inks) {
    const look = LOOKS[id], by = high / 170 * look.tall, rng = seeded(`folk-${id}`);
    ctx.save();
    ctx.translate(wide / 2, high - 5);
    ctx.scale(by, by);
    if (id === 'goose') goose(ctx, inks, rng); else person(ctx, inks, look, rng);
    ctx.restore();
    const size = high / 170 * 19;
    ctx.font = `small-caps 700 ${size.toFixed(1)}px Georgia, 'Noto Serif', serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const y = high - 5 - (look.tops + 7) * by;
    ctx.strokeStyle = inks.parchment; ctx.lineWidth = size * 0.36; ctx.strokeText(look.tag, wide / 2, y);
    ctx.fillStyle = FOLK[id].speaks ? inks.ink : inks.brown; ctx.fillText(look.tag, wide / 2, y);
}
