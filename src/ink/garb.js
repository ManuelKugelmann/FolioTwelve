// Capes, cloth and armour, drawn over a doodle as layers. A thing of data/wearables.js names one of these by `draw`;
// each has the layers it needs, and src/ink/stick.js calls them in their order:
//   behind (under the whole doodle), on (over the trunk, or over the head for what is worn there), front (over cloth
//   and armour), under (between shoulders and head), sleeve (over one arm).
// f: the doodle being drawn { ctx, inks, build, pose, rng(piece), flutter, half(y) } – half: half its breadth at a height.
import { disc, hatch, paint, shape, stroke, tiles, tube } from './pen.js';

const LINE = 2, FINE = 1, TAU = Math.PI * 2;
const part = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A band across the end of a sleeve that runs from `from` to `to`. */
function cuff(ctx, from, to, broad, ink) {
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, x = -(to[1] - from[1]) / far * broad / 2, y = (to[0] - from[0]) / far * broad / 2;
    stroke(ctx, [[to[0] + x, to[1] + y], [to[0] - x, to[1] - y]], 1.8, ink);
}

/** Draws inside a shape only. */
function within(ctx, path, draw) {
    ctx.save();
    ctx.clip(path);
    draw();
    ctx.restore();
}

/** How cloth is made: what is drawn into a coat. box: [x, y, wide, high] around it. */
const WEAVES = {
    plain({ ctx }, path, [x, y, wide, high]) {
        hatch(ctx, path, [x, y, wide * 0.4, high], 2.4, { much: 0.34, line: 0.8 });
    },
    quilt({ ctx }, path, [x, y, wide, high]) {
        within(ctx, path, () => {
            ctx.globalAlpha = 0.6;
            for (let at = x + 1.6; at < x + wide; at += 3.3) stroke(ctx, [[at, y], [at, y + high]], 0.8);
            for (let at = y + 5; at < y + high; at += 6) stroke(ctx, [[x, at], [x + wide, at]], 0.5);
        });
    },
    rings({ ctx }, path, box) {
        tiles(ctx, path, box, 3.1);
    }
};

/** A piece that lies over the shoulders: a collar, the cowl of a hood. */
function capelet(f, top, ink, piece) {
    const { ctx } = f, at = (y, more) => f.half(y) + more;
    const path = shape([[-at(top, 3), top], [at(top, 3), top], [at(top + 8, 4.5), top + 8], [0, top + 10.5], [-at(top + 8, 4.5), top + 9]], f.rng(piece), { off: 0.4 });
    paint(ctx, path, ink, LINE);
    hatch(ctx, path, [-at(top + 8, 5), top, at(top + 8, 5) * 0.8, 11], 2.2, { much: 0.34, line: 0.8 });
}

/** Cloth around the head that leaves the face free: first what shows around the head (under it), then what lies on it. */
const WRAP = 2.6;
function wrapUnder({ ctx, pose: { head: [x, y, rx, ry] } }, ink) {
    paint(ctx, disc(x - 1, y + 0.4, rx + WRAP, (ry + WRAP) / (rx + WRAP)), ink, 2.2);
}
function wrapOn(f, ink) {
    const { ctx, pose: { head: [x, y, rx, ry] } } = f;
    const cloth = shape([[x - rx - 4, y - ry - 4], [x + rx + 4, y - ry - 4], [x + rx + 4, y - ry * 0.55], [x + rx * 0.1, y - ry * 0.5], [x - rx * 0.42, y + ry * 0.3], [x - rx * 0.3, y + ry + 4], [x - rx - 4, y + ry + 4]], f.rng('wrap'), { round: true });
    within(ctx, disc(x - 1, y + 0.4, rx + WRAP - 1, (ry + WRAP - 1) / (rx + WRAP - 1)), () => paint(ctx, cloth, ink, 1.8));
}

export const GARB = {
    /** Tunic, gown, livery, padded jack, mail shirt: cloth from the shoulders down, by its cut and its weave. */
    coat: {
        on(f, item) {
            const { ctx, inks, pose } = f, top = pose.neck + 1.5, hip = pose.hip[1], low = item.long ? -4 : hip + item.hem, sway = item.long ? pose.swing * 2.5 : 0;
            const at = (y, more) => f.half(y) + more, hem = at(hip, item.flare);
            const path = shape([[-at(top, 1.5), top], [at(top, 1.5), top], [at(hip - 7, 2), hip - 7], [hem + sway, low], [-hem + sway, low], [-at(hip - 7, 2), hip - 7]], f.rng(`coat-${item.slot}`), { off: 0.35 });
            paint(ctx, path, inks[item.cloth], 0);
            WEAVES[item.weave](f, path, [-hem - 4, top, 2 * hem + 8, low - top]);
            within(ctx, path, () => {
                stroke(ctx, [[-hem - 4, low - 2.6], [hem + 4, low - 2.6]], 2, inks[item.trim]);
                if (item.long) for (const x of [-2.5, 3]) stroke(ctx, [[x, hip - 2], [x * 1.7 + sway * 0.7, low - 3]], FINE);
            });
            paint(ctx, path, null, LINE);
            stroke(ctx, [[-3, top + 0.4], [0.6, top + 4.6], [4.2, top + 0.4]], FINE);
            if (!item.belt) return;
            const girth = at(hip - 6.5, 2.1);
            stroke(ctx, [[-girth, hip - 6.5], [girth, hip - 6.5]], 3.6);
            stroke(ctx, [[-girth, hip - 6.5], [girth, hip - 6.5]], 2, inks[item.belt]);
            paint(ctx, disc(2.6, hip - 6.5, 1.6), inks.gold, 0.9);
        },
        sleeve(f, item, side) {
            if (!item.sleeve) return;
            const { ctx, inks, build } = f, [shoulder, elbow, hand] = f.pose[side].arm, broad = build.limb * 0.88, ink = inks[item.cloth];
            if (item.sleeve === 'short') {
                const end = part(shoulder, elbow, 0.85);
                paint(ctx, tube([[...shoulder, broad * 1.75], [...end, broad * 1.65]]), ink, 1.8);
                cuff(ctx, shoulder, end, broad * 1.65, inks[item.trim]);
            } else {
                const wrist = part(elbow, hand, 0.8), end = broad * (item.sleeve === 'wide' ? 2.6 : 1.65);
                paint(ctx, tube([[...shoulder, broad * 1.75], [...elbow, broad * 1.75], [...wrist, end]]), ink, 1.8);
                cuff(ctx, elbow, wrist, end, inks[item.trim]);
            }
        }
    },

    /** A breastplate with its skirt of plates, and plates on shoulder and elbow. */
    plate: {
        on(f, item) {
            const { ctx, inks, pose } = f, top = pose.neck + 2, hip = pose.hip[1], steel = inks[item.metal], rng = f.rng('plate'), at = (y, more) => f.half(y) + more;
            for (const [n, y] of [[1, hip - 1.5], [0, hip - 6]]) paint(ctx, shape([[-at(y, 3) - n, y], [at(y, 3.5) + n, y], [at(y, 4) + n, y + 4.8], [-at(y, 3.5) - n, y + 4.8]], rng, { off: 0.25 }), steel, 1.6);
            const chest = shape([[-at(top, 2), top], [at(top, 3), top], [at(top + 12, 5), top + 12], [at(hip - 6, 3), hip - 5.5], [-at(hip - 6, 2.5), hip - 5.5], [-at(top + 10, 2.5), top + 10]], rng, { off: 0.3 });
            paint(ctx, chest, steel, 0);
            hatch(ctx, chest, [-at(top + 10, 4), top, at(top + 10, 4) * 0.85, hip - top], 2.2, { much: 0.4, line: 0.8 });
            paint(ctx, chest, null, LINE);
            stroke(ctx, [[at(top + 3, 0.6), top + 3.5], [at(top + 11, 2.6), top + 11.5]], 1.5, inks.white);
            stroke(ctx, [[1.5, top + 1], [2.6, hip - 6.5]], FINE);
            for (const x of [-2.2, 3]) paint(ctx, disc(x, hip - 3.4, 0.75), inks.ink, 0);
        },
        sleeve(f, item, side) {
            const { ctx, inks, build } = f, [shoulder, elbow] = f.pose[side].arm, broad = build.limb * 0.88, steel = inks[item.metal];
            paint(ctx, disc(elbow[0], elbow[1], broad * 0.95), steel, 1.5);
            paint(ctx, disc(shoulder[0], shoulder[1] - 0.5, broad * 1.55, 0.86), steel, 1.8);
            stroke(ctx, [[shoulder[0] - broad * 1.1, shoulder[1] + 1], [shoulder[0] + broad * 1.1, shoulder[1] + 1]], FINE);
        }
    },

    /** A cape or a cloak: it hangs behind the doodle and lifts when it walks. collar: it also lies over the shoulders. */
    cape: {
        behind(f, item) {
            const { ctx, inks, pose } = f, top = pose.neck + 1, hip = pose.hip[1], low = item.long ? -8 : hip + 6, at = (y, more) => f.half(y) + more;
            const out = at(hip, item.long ? 12 : 11) + f.flutter * (item.long ? 0.6 : 1), middle = (top + low) / 2;
            const edge = [[at(top, 1), top], [-at(top, 1), top - 0.5], [-out * 0.74, middle], [-out, low - 1.5], [-out * 0.45, low + 0.5]];
            const path = shape(item.long ? [...edge, [at(hip, 4), low - 1], [at(top + 14, 3.5), top + 14]] : [...edge, [at(hip, -2), low - 2]], f.rng('cape'), { off: 0.5 });
            paint(ctx, path, inks[item.cloth], 0);
            hatch(ctx, path, [-out, top, out * 0.55, low - top], 2.6, { much: 0.3, line: 0.8, slant: -0.4 });
            within(ctx, path, () => stroke(ctx, [[-out - 1, low - 3.6], [-out * 0.45, low - 1.6], [at(hip, 5), low - 3]], 2, inks[item.trim]));
            paint(ctx, path, null, LINE);
            stroke(ctx, [[-at(top, 0) * 0.5, top + 3], [-out * 0.6, low - 4]], FINE);
            stroke(ctx, [[-at(top, 0.5), top + 5], [-out * 0.86, low - 5]], FINE);
        },
        front(f, item) {
            const { ctx, inks, pose } = f, top = pose.neck + 1, girth = f.half(top);
            if (item.collar) capelet(f, top, inks[item.cloth], 'collar');
            else { stroke(ctx, [[-girth, top + 1.8], [girth, top + 1.8]], 3.6); stroke(ctx, [[-girth, top + 1.8], [girth, top + 1.8]], 2, inks[item.cloth]); }
            paint(ctx, disc(girth * 0.5, top + 2.2, 1.9), inks.gold, 0.9);
            if (!item.badge) return;
            paint(ctx, disc(-girth * 0.45, top + 5, 2.4), inks[item.trim], 0.9);
            for (const x of [-1.2, 0, 1.2]) stroke(ctx, [[-girth * 0.45, top + 7.2], [-girth * 0.45 + x, top + 3]], 0.6);
        }
    },

    /** A pot from the kitchen, worn as a helmet: the handle to the back, the knob on top. */
    pot: {
        on(f, item) {
            const { ctx, inks, pose: { head: [x, y, rx, ry] } } = f, rim = y - 4, lid = y - ry - 6;
            stroke(ctx, [[x - rx - 1, lid + 5], [x - rx - 7, lid + 6], [x - rx - 7, lid + 11], [x - rx - 1.5, lid + 12]], 2);
            const path = shape([[x - rx - 2, rim], [x - rx + 0.5, lid], [x + rx - 0.5, lid], [x + rx + 2, rim]], f.rng('pot'), { off: 0.5 });
            paint(ctx, path, inks[item.metal], 0);
            hatch(ctx, path, [x - rx - 2, lid, rx, rim - lid], 2.2, { much: 0.4, line: 0.8 });
            paint(ctx, path, null, 2.4);
            stroke(ctx, [[x - rx - 4, rim], [x + rx + 4, rim]], 3);
            stroke(ctx, [[x + rx * 0.45, lid + 3], [x + rx * 0.6, rim - 3]], 1.4, inks.white);
            stroke(ctx, [[x, lid], [x, lid - 5.5]], 2.2);
            paint(ctx, disc(x, lid - 7.5, 2.8), inks[item.trim], 1.5);
        }
    },

    /** An iron hat with a broad brim. */
    kettle: {
        on(f, item) {
            const { ctx, inks, pose: { head: [x, y, rx, ry] } } = f, rim = y - 5, steel = inks[item.metal], dome = new Path2D();
            dome.ellipse(x, rim, rx + 1, ry + 3, 0, Math.PI, TAU);
            dome.closePath();
            paint(ctx, dome, steel, 0);
            hatch(ctx, dome, [x - rx - 1, rim - ry - 3, rx, ry + 3], 2.2, { much: 0.4, line: 0.8 });
            paint(ctx, dome, null, 2.2);
            stroke(ctx, [[x, rim - ry - 3], [x, rim - 2]], FINE);
            paint(ctx, disc(x, rim, rx + 9, 0.2), steel, 2);
            for (const at of [-0.7, -0.25, 0.25, 0.7]) paint(ctx, disc(x + at * (rx + 7), rim, 0.7), inks.ink, 0);
        }
    },

    /** The flat cap of somebody who has read a book, with its tassel. */
    cap: {
        on(f, item) {
            const { ctx, inks, pose: { head: [x, y, rx] } } = f;
            const path = shape([[x - rx - 2.5, y - 10], [x + rx + 2.5, y - 10], [x + rx - 0.5, y - 17.5], [x - rx + 0.5, y - 17.5]], f.rng('cap'), { off: 0.4 });
            paint(ctx, path, inks[item.cloth], 0);
            hatch(ctx, path, [x - rx - 3, y - 18, rx, 8], 2.2, { much: 0.34, line: 0.8 });
            paint(ctx, path, null, 2.4);
            stroke(ctx, [[x + rx - 0.5, y - 14], [x + rx + 5.5, y - 6]], 1.6);
            paint(ctx, disc(x + rx + 6, y - 4.5, 2), inks[item.trim], 1.2);
        }
    },

    /** A hood (with a tail and a cowl over the shoulders) or a plain coif: cloth around the head. */
    hood: {
        under(f, item) {
            const { ctx, inks, pose } = f, [x, y, rx, ry] = pose.head, ink = inks[item.cloth];
            if (item.cowl) capelet(f, pose.neck + 1, ink, 'cowl');
            if (item.tail) paint(ctx, tube([[x - rx + 1, y - ry + 2, 6], [x - rx - 8 - f.flutter * 0.4, y + 2, 4], [x - rx - 6 - f.flutter, y + 21, 1.6]]), ink, 1.8);
            wrapUnder(f, ink);
        },
        on(f, item) {
            const { ctx, pose: { head: [x, y, , ry] } } = f;
            wrapOn(f, f.inks[item.cloth]);
            if (!item.cowl) for (const to of [-1.5, 2.5]) stroke(ctx, [[x + 1, y + ry + 1], [x + 1 + to, y + ry + 5.5]], 1.2);
        }
    }
};
