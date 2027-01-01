// The cards of a figure (src/stage/figure.js), painted as the scenery is: watercolour. Each part is a flat shape in its
// colour, laid on as a thin wash: muted by the paper under it, uneven as paint dries, grainy where the pigment settles,
// darker where the wash ran to an edge, and with a little paper left bare where the light comes from. Neither the line around it (lineOf says its colour: the fine
// brown of the scenery with some of the part's own) nor the light is painted here: the stage lays both on, so that parts
// which meet (a limb in its joint) have no seam. Drawn in the part's units: y up, the middle of the card at 0.
import { seeded } from '../random.js';
import { radiusOf, thickest } from '../form/shape.js';

const TINT = 0.34, SCALLOP = 4.6, TILE = 48, TILE_UNITS = 9; // how much of the part's colour the line around it takes; units a scallop of a hem is broad; pixels and units of a tile of weave
const SHADE = '45 34 72', LIGHT = '255 247 226', PAPER = '232 222 200', BROWN = '#4a3222';
const MUTE = 0.17, GRAIN = 64; // how much of the paper shows through a wash; pixels of a tile of pigment grain // the line is the fine brown one of the painted scenery, whatever the ink of the page
const tiles = new Map();

const parts = (hex) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16));
/** The colour of a line around something of this colour. */
export const lineOf = (ink, color) => { const a = parts(BROWN), b = parts(color); return `#${a.map((value, n) => Math.round(value + (b[n] - value) * TINT).toString(16).padStart(2, '0')).join('')}`; };

/** The outline of a part, and the box it fills: [half wide, half high]. */
function outlineOf(what) {
    const path = new Path2D();
    if (what.kind === 'tube') {
        // A limb with flesh on it: round at both ends, and as thick between them as shape.js says.
        const { r0, r1, long } = what, STEPS = 12, side = Array.from({ length: STEPS + 1 }, (_, n) => [radiusOf(what, n / STEPS), (n / STEPS - 0.5) * long]);
        path.arc(0, -long / 2, r0, Math.PI, Math.PI * 2);
        for (const [r, y] of side) path.lineTo(r, y);
        path.arc(0, long / 2, r1, 0, Math.PI);
        for (const [r, y] of side.reverse()) path.lineTo(-r, y);
        path.closePath();
        return [path, thickest(what), long / 2 + Math.max(r0, r1)];
    }
    if (what.kind === 'round') {
        if (!what.chin) path.ellipse(0, 0, what.rx, what.ry, 0, 0, Math.PI * 2);
        // A head: round above, narrower towards the chin.
        else for (let n = 0; n <= 40; n++) {
            const turn = n / 40 * Math.PI * 2, down = Math.max(0, -Math.sin(turn)), x = Math.cos(turn) * what.rx * (1 - what.chin * down ** 1.5), y = Math.sin(turn) * what.ry;
            if (n) path.lineTo(x, y); else path.moveTo(x, y);
        }
        return [path, what.rx, what.ry];
    }
    if (what.kind === 'turned') {
        // Drawn, not turned on a lathe: its sides run in one soft curve, and a broad hem falls in scallops.
        const side = what.profile, other = [...side].reverse().map(([radius, y]) => [-radius, y]), [hem, low] = side[0];
        const run = (points) => { for (let n = 1; n < points.length - 1; n++) path.quadraticCurveTo(...points[n], (points[n][0] + points[n + 1][0]) / 2, (points[n][1] + points[n + 1][1]) / 2); path.lineTo(...points.at(-1)); };
        path.moveTo(...side[0]); run(side); path.lineTo(...other[0]); run(other);
        const count = hem > SCALLOP ? Math.round(hem * 2 / SCALLOP) : 0;
        for (let n = 0; n < count; n++) path.quadraticCurveTo(-hem + (n + 0.5) * hem * 2 / count, low - 1, -hem + (n + 1) * hem * 2 / count, low);
        path.closePath();
        return [path, Math.max(...side.map(([radius]) => radius)), Math.max(...side.map(([, y]) => Math.abs(y)))];
    }
    if (what.kind === 'shell') {
        // The picture that goes around a shell: all of it, but for hair its lower edge is the hairline, cut in points.
        const { wide, high, jags } = what, w = wide / 2, h = high / 2;
        path.moveTo(-w, h); path.lineTo(w, h); path.lineTo(w, what.hem ? -h : -h * 0.84);
        for (let n = jags * 2 - 1; n >= 0; n--) path.lineTo(-w + n / (jags * 2) * wide, n % 2 ? -h : -h * (0.8 + 0.06 * Math.sin(n * 2.4)));
        // A cape: its hem falls in scallops.
        for (let n = what.hem ?? 0; n > 0; n--) path.quadraticCurveTo(-w + (n - 0.5) / what.hem * wide, -h * 0.93, -w + (n - 1) / what.hem * wide, -h);
        if (!jags && !what.hem) path.lineTo(w, -h), path.lineTo(-w, -h);
        path.closePath();
        return [path, w, h];
    }
    const points = what.points;
    points.forEach(([x, y], n) => (n ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
    return [path, Math.max(...points.map(([x]) => Math.abs(x))), Math.max(...points.map(([, y]) => Math.abs(y)))];
}

/** Pigment that has settled in the grain of the paper: a tile of fine spots, a little lighter and darker. */
function grain(ctx, size) {
    const rng = seeded('grain'), tile = ctx.createImageData(size, size);
    for (let n = 0; n < size * size; n++) { const v = 255 - Math.floor(rng() ** 2 * 46); tile.data.set([v, v, Math.min(255, v + 3), 255], n * 4); }
    ctx.putImageData(tile, 0, 0);
}

function weaveOf(ctx, draw) {
    if (!tiles.has(draw)) {
        const tile = Object.assign(document.createElement('canvas'), { width: TILE, height: TILE });
        draw(tile.getContext('2d'), TILE);
        tiles.set(draw, tile);
    }
    const pattern = ctx.createPattern(tiles.get(draw), 'repeat');
    pattern.setTransform(new DOMMatrix().scale(TILE_UNITS / TILE));
    return pattern;
}

const line = (ctx, points, broad, colour) => { ctx.beginPath(); points.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = broad; ctx.lineCap = 'round'; ctx.strokeStyle = colour; ctx.stroke(); };
const bent = (ctx, [x0, y0], [x1, y1], [x2, y2], broad, colour) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x1, y1, x2, y2); ctx.lineWidth = broad; ctx.lineCap = 'round'; ctx.strokeStyle = colour; ctx.stroke(); };

/** What the brush adds for what a part is made of, inside its outline. wide, high: half its box. */
const STUFF = {
    /** Folds that fall from the upper half to the hem and spread, each a dark line with a light one beside it. */
    cloth(ctx, what, wide, high, rng) {
        if (what.kind === 'round' || what.kind === 'shell' && what.jags || wide < 3.4) return;
        for (let n = 0, count = Math.round(wide / 3.4); n < count; n++) {
            const x = ((n + 0.5) / count * 2 - 1 + (rng() - 0.5) * 0.3) * wide, from = high * (rng() * 0.7 - 0.1);
            bent(ctx, [x * 0.5, from], [x * 0.72, (from - high) / 2], [x * 0.96, -high], 0.55, `rgb(${SHADE} / 0.3)`);
            bent(ctx, [x * 0.5 - 0.8, from - 2], [x * 0.72 - 0.8, (from - high) / 2], [x * 0.96 - 0.8, -high], 0.7, `rgb(${LIGHT} / 0.2)`);
        }
    },
    /** Strands along a lock; on a head of hair a broken ring of light, as hair shines. */
    hair(ctx, what, wide, high, rng) {
        if (what.kind === 'shell') {
            // Strands from the crown to the hairline, and the ring of light that lies around a head of hair, broken.
            for (let n = 0, count = Math.round(wide / 1.7); n < count; n++) {
                const x = ((n + rng() * 0.6) / count * 2 - 1) * wide;
                line(ctx, [[x, high * 0.7], [x + (rng() - 0.5), -high * (0.5 + rng() * 0.4)]], 0.4, `rgb(${SHADE} / 0.26)`);
                if (rng() < 0.7) line(ctx, [[x + 0.8, high * (0.34 + rng() * 0.08)], [x + 0.8, high * (0.14 - rng() * 0.12)]], 0.9, `rgb(${LIGHT} / 0.5)`);
            }
            return;
        }
        if (what.kind === 'round') {
            for (let n = 0; n < 9; n++) {
                const x = (n / 8 * 1.5 - 0.75) * wide, y = high * (0.42 - 0.2 * (x / wide) ** 2), long = high * (0.16 + rng() * 0.16);
                line(ctx, [[x, y + long / 2], [x + 0.3, y - long / 2]], wide * 0.11, `rgb(${LIGHT} / 0.5)`);
            }
            for (const x of [-0.55, -0.2, 0.2, 0.55]) bent(ctx, [x * wide * 0.3, high], [x * wide * 1.1, high * 0.5], [x * wide * 1.5, -high * 0.4], 0.45, `rgb(${SHADE} / 0.3)`);
            return;
        }
        for (let n = 0, count = Math.max(1, Math.round(wide / 1.6)); n < count; n++) {
            const x = ((n + 0.5) / count * 2 - 1) * wide * 0.6;
            line(ctx, [[x, high * 0.8], [x * 0.5, -high * 0.8]], 0.4, `rgb(${SHADE} / 0.34)`);
            if (n % 2 === 0) line(ctx, [[x - 0.7, high * 0.5], [x * 0.5 - 0.7, -high * 0.2]], 0.5, `rgb(${LIGHT} / 0.4)`);
        }
    },
    /** A beard: strands that fall and spread from under the mouth, a few of them light. No ring of light: on a chin that is a row of teeth. */
    beard(ctx, what, wide, high, rng) {
        for (let n = 0, count = Math.max(3, Math.round(wide / 1.5)); n < count; n++) {
            const x = ((n + 0.5) / count * 2 - 1) * wide * 0.8, from = high * (0.5 + rng() * 0.3);
            bent(ctx, [x * 0.6, from], [x * 0.85, 0], [x, -high * (0.6 + rng() * 0.3)], 0.4, `rgb(${n % 3 ? SHADE : LIGHT} / ${n % 3 ? 0.3 : 0.32})`);
        }
    },
    /** A hard streak of light to the left, a dark one to the right. */
    metal(ctx, what, wide, high) {
        if (what.kind === 'shell') {
            // Around a hat: one soft streak of light and, a quarter round on, one of shade.
            ctx.fillStyle = `rgb(255 255 255 / 0.32)`; ctx.fillRect(-wide * 0.3, -high, wide * 0.1, high * 2);
            ctx.fillStyle = `rgb(${SHADE} / 0.2)`; ctx.fillRect(wide * 0.12, -high, wide * 0.2, high * 2);
            return;
        }
        if (what.kind === 'round') {
            ctx.fillStyle = `rgb(255 255 255 / 0.6)`; ctx.beginPath(); ctx.ellipse(-wide * 0.36, high * 0.38, wide * 0.2, high * 0.13, -0.5, 0, Math.PI * 2); ctx.fill();
            return;
        }
        ctx.fillStyle = `rgb(255 255 255 / 0.5)`; ctx.fillRect(-wide * 0.55, -high, wide * 0.18, high * 2);
        ctx.fillStyle = `rgb(255 255 255 / 0.25)`; ctx.fillRect(-wide * 0.3, -high, wide * 0.06, high * 2);
        ctx.fillStyle = `rgb(${SHADE} / 0.3)`; ctx.fillRect(wide * 0.45, -high, wide * 0.3, high * 2);
    }
};

/** what: the part as its card shows it (figure.js); color: its colour; weave: a tile of src/ink/face.js or null;
 *  stuff: what it is made of (hair, cloth, metal) or nothing; name: it names the luck of its wash. */
export function paintPart(ctx, what, { color, weave = null, stuff = null, name = '' }) {
    const [path, wide, high] = outlineOf(what), rng = seeded(`wash-${name}`);
    ctx.fillStyle = color;
    ctx.fill(path);
    ctx.save();
    ctx.clip(path);
    // A wash is thin: the paper shows through it and mutes it; and its pigment settles in the paper's grain.
    ctx.fillStyle = `rgb(${PAPER} / ${MUTE})`; ctx.fillRect(-wide, -high, wide * 2, high * 2);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = weaveOf(ctx, grain); ctx.fillRect(-wide, -high, wide * 2, high * 2); ctx.globalCompositeOperation = 'source-over';
    if (weave) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = weaveOf(ctx, weave); ctx.fillRect(-wide, -high, wide * 2, high * 2); ctx.globalCompositeOperation = 'source-over'; }
    // Colour laid on from above: lighter where it began, deeper and a little darker where it ran to.
    // (Not on a limb: its parts must meet in their joints without a seam.)
    if (what.kind !== 'tube') {
        const run = ctx.createLinearGradient(0, high, 0, -high);
        run.addColorStop(0, `rgb(${LIGHT} / 0.13)`); run.addColorStop(0.45, `rgb(${LIGHT} / 0)`); run.addColorStop(1, `rgb(${SHADE} / 0.16)`);
        ctx.fillStyle = run; ctx.fillRect(-wide, -high, wide * 2, high * 2);
    }
    STUFF[stuff]?.(ctx, what, wide, high, rng);
    // Where a part ends it is a little darker, as paint gathers at an edge (the light itself comes on the stage: figure.js).
    if (what.kind !== 'tube') {
        ctx.strokeStyle = `rgb(${SHADE} / 0.13)`; ctx.lineWidth = Math.min(3.6, wide * 0.7); ctx.stroke(path);
        // Paper left bare along the side the light comes from.
        if (what.kind !== 'shell') { ctx.save(); ctx.translate(-wide * 0.16, high * 0.1); ctx.strokeStyle = `rgb(${LIGHT} / 0.2)`; ctx.lineWidth = Math.min(2.6, wide * 0.3); ctx.stroke(path); ctx.restore(); }
    }
    // The wash: soft clouds, lighter and darker, as paint dries.
    for (let n = 0; n < 8; n++) {
        const x = (rng() * 2 - 1) * wide, y = (rng() * 2 - 1) * high, r = (0.5 + rng()) * Math.max(3, Math.min(wide, high)), cloud = ctx.createRadialGradient(x, y, 0, x, y, r);
        cloud.addColorStop(0, `rgb(${n % 2 ? LIGHT : SHADE} / 0.12)`); cloud.addColorStop(1, `rgb(${n % 2 ? LIGHT : SHADE} / 0)`);
        ctx.fillStyle = cloud; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
}
