// What is drawn on a head in space, and the weaves of cloth: small pictures that src/stage/figure.js lays on its parts.
// A head's picture goes once around it: its middle is the middle of the face, and it is twice as wide as high.
import { disc, INK, paint, stroke } from './pen.js';

const oval = (x, y, rx, ry) => { const out = new Path2D(); out.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); return out; };
const BROWS = { flat: [0, 0], stern: [0.07, -0.05], soft: [-0.05, 0.04] }; // how far a brow is lifted at its inner and its outer end

/** A face: large eyes with a coloured iris and a light in it under a dark lid, brows, a small nose and mouth, a little
 *  colour in the cheeks. face: { eyes: the ink of the iris, brows: flat, stern or soft, lashes, lenses };
 *  by: pixels for one head-radius along the skin (a radian). Drawn around the middle of the face. */
function features(ctx, inks, by, face) {
    ctx.save(); ctx.globalAlpha = 0.5;
    for (const x of [-0.56, 0.56]) ctx.fillStyle = inks.rose, ctx.fill(oval(x * by, 0.3 * by, 0.17 * by, 0.11 * by));
    ctx.restore();
    const [inner, outer] = BROWS[face.brows ?? 'flat'];
    for (const side of [-1, 1]) {
        const x = side * 0.31 * by, y = -0.05 * by, eye = oval(x, y, 0.135 * by, 0.2 * by);
        paint(ctx, eye, inks.white, 0);
        ctx.save(); ctx.clip(eye);
        paint(ctx, oval(x, y + 0.035 * by, 0.115 * by, 0.165 * by), inks[face.eyes], 0);
        paint(ctx, oval(x, y + 0.05 * by, 0.06 * by, 0.1 * by), inks.ink, 0);
        paint(ctx, disc(x - 0.05 * by, y - 0.07 * by, 0.04 * by), '#fff', 0);
        ctx.fillStyle = inks.ink; ctx.fillRect(x - 0.2 * by, y - 0.26 * by, 0.4 * by, 0.1 * by); // the shade of the lid
        ctx.restore();
        ctx.strokeStyle = inks.ink; ctx.lineWidth = 0.035 * by; ctx.stroke(eye);
        stroke(ctx, [[x - 0.16 * by, y - 0.13 * by], [x - 0.08 * by, y - 0.2 * by], [x + 0.08 * by, y - 0.2 * by], [x + 0.16 * by, y - 0.13 * by]], 0.055 * by);
        if (face.lashes) stroke(ctx, [[x + side * 0.15 * by, y - 0.14 * by], [x + side * 0.23 * by, y - 0.2 * by]], 0.045 * by);
        stroke(ctx, [[x - side * 0.15 * by, (-0.37 + inner) * by], [x + side * 0.15 * by, (-0.39 + outer) * by]], 0.075 * by);
        if (face.lenses) { ctx.strokeStyle = inks.ink; ctx.lineWidth = 0.05 * by; ctx.stroke(disc(x, y, 0.27 * by)); }
    }
    if (face.lenses) stroke(ctx, [[-0.05 * by, -0.07 * by], [0.05 * by, -0.07 * by]], 0.05 * by);
    stroke(ctx, [[0.03 * by, 0.2 * by], [-0.03 * by, 0.25 * by]], 0.04 * by);
    stroke(ctx, [[-0.13 * by, 0.47 * by], [0, 0.5 * by], [0.13 * by, 0.46 * by]], 0.055 * by);
}

/** face: what the build says of it (data/looks.js); skin: the colour of the head. */
export function drawFace(ctx, wide, high, face, skin, inks) {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, wide, high);
    ctx.save();
    ctx.translate(wide / 2, high / 2);
    features(ctx, inks, wide / (Math.PI * 2), face);
    ctx.restore();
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

/** A figure's parts (src/form/body.js) as the stage wants them: colours of the desk, the face and the weave as small pictures. */
export const solidOf = (parts, inks) => parts.map((part) => ({
    ...part, color: inks[part.ink], tile: WEAVES[part.weave] ?? null,
    texture: part.face ? (ctx, wide, high) => drawFace(ctx, wide, high, part.face, inks[part.ink], inks) : null
}));
