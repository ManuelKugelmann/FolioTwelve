// What is drawn on a head in space, and the weaves of cloth: small pictures that src/stage/figure.js lays on its parts.
// A head's picture goes once around it: its middle is the middle of the face, and it is twice as wide as high.
import { disc, INK, paint, stroke } from './pen.js';

/** by: pixels for one head-radius along the skin (a radian). Drawn around the middle of the face. */
const FACES = {
    dots(ctx, inks, by) {
        for (const x of [-0.3, 0.3]) paint(ctx, disc(x * by, -0.08 * by, 0.13 * by), inks.ink, 0);
        stroke(ctx, [[-0.5 * by, -0.42 * by], [-0.16 * by, -0.32 * by]], 0.1 * by);
        stroke(ctx, [[0.5 * by, -0.42 * by], [0.16 * by, -0.32 * by]], 0.1 * by);
        stroke(ctx, [[-0.24 * by, 0.47 * by], [0.24 * by, 0.43 * by]], 0.12 * by);
    },
    whites(ctx, inks, by) {
        for (const x of [-0.34, 0.34]) { paint(ctx, disc(x * by, -0.08 * by, 0.28 * by), inks.white, 0); paint(ctx, disc((x + 0.05) * by, -0.06 * by, 0.12 * by), inks.ink, 0); }
    },
    lenses(ctx, inks, by) {
        for (const x of [-0.3, 0.3]) paint(ctx, disc(x * by, -0.08 * by, 0.13 * by), inks.ink, 0);
        stroke(ctx, [[-0.24 * by, 0.47 * by], [0.24 * by, 0.43 * by]], 0.12 * by);
        ctx.strokeStyle = inks.ink; ctx.lineWidth = 0.09 * by;
        for (const x of [-0.31, 0.31]) ctx.stroke(disc(x * by, -0.1 * by, 0.27 * by));
        stroke(ctx, [[-0.05 * by, -0.12 * by], [0.05 * by, -0.12 * by]], 0.08 * by);
    },
    /** Somebody of the court, as in a miniature: small eyes under brows, a nose, a mouth, a little colour in the cheeks. */
    folk(ctx, inks, by) {
        ctx.save(); ctx.globalAlpha = 0.6;
        for (const x of [-0.52, 0.52]) paint(ctx, disc(x * by, 0.22 * by, 0.2 * by), inks.rose, 0);
        ctx.restore();
        for (const x of [-0.3, 0.3]) { paint(ctx, disc(x * by, -0.1 * by, 0.085 * by), inks.ink, 0); stroke(ctx, [[(x - 0.14) * by, -0.27 * by], [(x + 0.14) * by, -0.29 * by]], 0.06 * by); }
        stroke(ctx, [[0.02 * by, -0.08 * by], [0.1 * by, 0.2 * by], [-0.04 * by, 0.22 * by]], 0.06 * by);
        stroke(ctx, [[-0.17 * by, 0.48 * by], [0.17 * by, 0.46 * by]], 0.08 * by);
    },
    /** The same with a white beard. */
    elder(ctx, inks, by) {
        const beard = new Path2D();
        beard.moveTo(-0.62 * by, 0.2 * by);
        beard.quadraticCurveTo(-0.3 * by, 0.42 * by, 0, 0.34 * by);
        beard.quadraticCurveTo(0.3 * by, 0.42 * by, 0.62 * by, 0.2 * by);
        beard.quadraticCurveTo(0.6 * by, 1.05 * by, 0, 1.3 * by);
        beard.quadraticCurveTo(-0.6 * by, 1.05 * by, -0.62 * by, 0.2 * by);
        FACES.folk(ctx, inks, by);
        paint(ctx, beard, inks.white, 0.07 * by);
        stroke(ctx, [[-0.15 * by, 0.56 * by], [0.15 * by, 0.55 * by]], 0.07 * by);
        for (const x of [-0.25, 0, 0.25]) stroke(ctx, [[x * by, 0.75 * by], [x * 0.8 * by, 1.02 * by]], 0.04 * by);
    }
};

/** kind: a face of data/looks.js; skin: the colour of the head. */
export function drawFace(ctx, wide, high, kind, skin, inks) {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, wide, high);
    ctx.save();
    ctx.translate(wide / 2, high / 2);
    FACES[kind](ctx, inks, wide / (Math.PI * 2));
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
