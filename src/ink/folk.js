// What of the court's folk is still drawn on a sheet: the swan, and the name that stands over everybody's head.
// (The people themselves are bodies in space: data/looks.js, src/form/.)
import { seeded } from '../random.js';
import { disc, paint, shape, stroke } from './pen.js';

const UNITS_HIGH = 96; // the swan's sheet is so many of the units it is drawn in from top to bottom

/** The swan of the quay on its sheet, looking to the right: feet at 0, up is minus. */
export function drawSwan(ctx, wide, high, inks) {
    const by = high / UNITS_HIGH, rng = seeded('folk-swan'), neck = [[13, -35], [21, -43], [24, -54], [17, -63], [15, -72], [20, -80]];
    ctx.save();
    ctx.translate(wide / 2 - 4 * by, high - 5);
    ctx.scale(by, by);
    for (const x of [-4, 6]) stroke(ctx, [[x, -13], [x, 0], [x + 7, 0]], 2.6, inks.dark);
    paint(ctx, shape([[-38, -40], [-24, -40], [-12, -46], [6, -44], [18, -34], [16, -19], [0, -11], [-18, -14], [-30, -26]], rng, { round: true, off: 0.8 }), inks.white, 2.4);
    stroke(ctx, neck, 11);
    stroke(ctx, neck, 6.6, inks.white);
    paint(ctx, shape([[-22, -39], [-2, -40], [8, -27], [-10, -21], [-27, -27]], rng, { round: true, off: 0.5 }), inks.white, 1.6);
    for (const y of [-33, -28]) stroke(ctx, [[-17, y], [-1, y + 1.5]], 1);
    paint(ctx, shape([[25, -85], [39, -80], [25, -77.5]], rng, { off: 0.3 }), inks.ochre, 1.6);
    paint(ctx, disc(21.5, -82, 6.2), inks.white, 2.2);
    paint(ctx, disc(26.4, -83.6, 2.1), inks.ink, 0);
    paint(ctx, disc(22.6, -83.2, 1.2), inks.ink, 0);
    ctx.restore();
}

/** A name on its sheet. strong: somebody one can talk to. */
export function drawTag(ctx, wide, high, text, inks, strong) {
    const size = high * 0.62;
    ctx.font = `small-caps 700 ${size.toFixed(1)}px Georgia, 'Noto Serif', serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    ctx.strokeStyle = inks.parchment; ctx.lineWidth = size * 0.36; ctx.strokeText(text, wide / 2, high * 0.76);
    ctx.fillStyle = strong ? inks.ink : inks.brown; ctx.fillText(text, wide / 2, high * 0.76);
}
