// What is drawn on a head, and the weaves of cloth; and a figure's parts made ready for the stage, each with its painting.
import { lineOf, paintPart } from './parts.js';
import { disc, INK, paint, stroke } from './pen.js';

const oval = (x, y, rx, ry) => { const out = new Path2D(); out.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); return out; };
const BROWS = { flat: [0, 0], stern: [0.07, -0.05], soft: [-0.05, 0.04] }; // how far a brow is lifted at its inner and its outer end

/** A face: large eyes (an iris that is dark above and light below, two lights in it, a heavy upper lid with a flick at its
 *  outer end), thin brows, a hint of a nose, a small mouth, a little colour in the cheeks.
 *  face: { eyes: the ink of the iris, brows: flat, stern or soft, lashes, lenses }; by: units of one head-radius; shut: the eyes are
 *  closed (a blink): only the lids. Drawn around the middle of the face, y down. */
function features(ctx, inks, by, face, shut) {
    ctx.save(); ctx.globalAlpha = 0.42;
    for (const x of [-0.58, 0.58]) ctx.fillStyle = inks.rose, ctx.fill(oval(x * by, 0.34 * by, 0.17 * by, 0.09 * by));
    ctx.restore();
    const [inner, outer] = BROWS[face.brows ?? 'flat'];
    for (const side of [-1, 1]) {
        const x = side * 0.34 * by, y = 0.0 * by, eye = oval(x, y, 0.17 * by, 0.235 * by);
        if (shut) {
            stroke(ctx, [[x - side * 0.17 * by, y + 0.03 * by], [x - side * 0.06 * by, y + 0.1 * by], [x + side * 0.08 * by, y + 0.09 * by], [x + side * 0.2 * by, y + 0.01 * by]], 0.055 * by);
            if (face.lashes) stroke(ctx, [[x + side * 0.17 * by, y + 0.04 * by], [x + side * 0.25 * by, y + 0.09 * by]], 0.04 * by);
            stroke(ctx, [[x - side * 0.16 * by, (-0.33 + inner) * by], [x + side * 0.16 * by, (-0.35 + outer) * by]], 0.05 * by);
            if (face.lenses) { ctx.strokeStyle = inks.ink; ctx.lineWidth = 0.035 * by; ctx.stroke(disc(x, y, 0.29 * by)); }
            continue;
        }
        paint(ctx, eye, inks.white, 0);
        ctx.save(); ctx.clip(eye);
        const iris = ctx.createLinearGradient(0, y - 0.2 * by, 0, y + 0.24 * by);
        iris.addColorStop(0, inks.ink); iris.addColorStop(0.45, inks[face.eyes]); iris.addColorStop(1, '#fff');
        ctx.fillStyle = iris; ctx.fill(oval(x, y + 0.03 * by, 0.145 * by, 0.215 * by));
        paint(ctx, oval(x, y + 0.02 * by, 0.065 * by, 0.11 * by), inks.ink, 0);
        paint(ctx, oval(x - 0.06 * by, y - 0.09 * by, 0.055 * by, 0.065 * by), '#fff', 0);
        paint(ctx, disc(x + 0.055 * by, y + 0.1 * by, 0.028 * by), '#fff', 0);
        ctx.fillStyle = inks.ink; ctx.globalAlpha = 0.45; ctx.fillRect(x - 0.2 * by, y - 0.26 * by, 0.4 * by, 0.09 * by); // the shade of the lid
        ctx.restore();
        // The upper lid: a heavy line with a flick outwards; the lower one only a hint.
        stroke(ctx, [[x - side * 0.17 * by, y - 0.1 * by], [x - side * 0.1 * by, y - 0.215 * by], [x + side * 0.08 * by, y - 0.225 * by], [x + side * 0.185 * by, y - 0.12 * by], [x + side * 0.24 * by, y - 0.17 * by]], 0.055 * by);
        ctx.save(); ctx.globalAlpha = 0.5; stroke(ctx, [[x - side * 0.1 * by, y + 0.225 * by], [x + side * 0.1 * by, y + 0.225 * by]], 0.028 * by); ctx.restore();
        if (face.lashes) stroke(ctx, [[x + side * 0.15 * by, y - 0.19 * by], [x + side * 0.23 * by, y - 0.27 * by]], 0.04 * by);
        stroke(ctx, [[x - side * 0.16 * by, (-0.36 + inner) * by], [x + side * 0.16 * by, (-0.38 + outer) * by]], 0.05 * by);
        if (face.lenses) { ctx.strokeStyle = inks.ink; ctx.lineWidth = 0.035 * by; ctx.stroke(disc(x, y, 0.29 * by)); }
    }
    if (face.lenses) stroke(ctx, [[-0.05 * by, -0.03 * by], [0.05 * by, -0.03 * by]], 0.035 * by);
    ctx.save(); ctx.globalAlpha = 0.6; stroke(ctx, [[0.02 * by, 0.27 * by], [-0.02 * by, 0.31 * by]], 0.03 * by); ctx.restore();
    stroke(ctx, [[-0.1 * by, 0.5 * by], [0, 0.525 * by], [0.1 * by, 0.495 * by]], 0.04 * by);
}

/** The face on its card before a head (src/stage/figure.js): wide, high: the head's radii, in the units the card is drawn in (y up). */
export function paintFace(ctx, wide, high, face, inks, shut = false) {
    ctx.scale(1, -high / wide);
    features(ctx, inks, wide * 0.95, face, shut);
}

/** Cloth as a tile that repeats: white where the colour of the cloth shows, ink where it is stitched or linked. */
export const WEAVES = {
    plain: null,
    quilt(ctx, size) {
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
        ctx.globalAlpha = 0.6;
        for (const x of [size * 0.25, size * 0.75]) stroke(ctx, [[x, 0], [x, size]], size / 26, INK);
        stroke(ctx, [[0, size / 2], [size, size / 2]], size / 44, INK);
    },
    rings(ctx, size) {
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = INK; ctx.lineWidth = size / 18; ctx.globalAlpha = 0.7;
        for (const [x, y] of [[0, 0], [size / 2, 0], [size, 0], [-size / 4, size / 2], [size / 4, size / 2], [size * 0.75, size / 2], [0, size], [size / 2, size], [size, size]]) {
            ctx.beginPath(); ctx.arc(x + size / 4, y, size / 4, 0, Math.PI); ctx.stroke();
        }
    }
};

/** A figure's parts (src/form/body.js) as the stage wants them: each with the painting of its card, a head with that of its face. */
export const solidOf = (parts, inks) => parts.map((part, n) => ({
    ...part,
    paint: (ctx, what) => paintPart(ctx, what, { color: inks[part.ink], weave: WEAVES[part.weave] ?? null, stuff: part.stuff, name: `${part.on}-${n}` }),
    line: part.bare ? null : lineOf(inks.ink, inks[part.ink]),
    paintFace: part.face ? (ctx, wide, high, shut) => paintFace(ctx, wide, high, part.face, inks, shut) : null
}));
