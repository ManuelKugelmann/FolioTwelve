// The cards of a figure (src/stage/figure.js), painted: each part as a flat shape in its colour, laid on as paint (a wash
// that lies a little unevenly, darker where the part ends) with a thin line around it that takes some of the part's own
// colour. The light is not painted here: the stage lays it on. Drawn in the part's units: y up, the middle of the card at 0.
import { seeded } from '../random.js';

const LINE = 0.6, TINT = 0.25, TILE = 48, TILE_UNITS = 9; // units the line is broad; how much of the part's colour it takes; pixels and units of a tile of weave
const SHADE = '45 34 72', LIGHT = '255 247 226';
const tiles = new Map();

const parts = (hex) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16));
/** The colour of a line around something of this colour. */
export const lineOf = (ink, color) => { const a = parts(ink), b = parts(color); return `rgb(${a.map((value, n) => Math.round(value + (b[n] - value) * TINT)).join(' ')})`; };

/** The outline of a part, and the box it fills: [half wide, half high]. */
function outlineOf(what) {
    const path = new Path2D();
    if (what.kind === 'tube') {
        const { r0, r1, long } = what;
        path.arc(0, -long / 2, r0, Math.PI, Math.PI * 2);
        path.arc(0, long / 2, r1, 0, Math.PI);
        path.closePath();
        return [path, Math.max(r0, r1), long / 2 + Math.max(r0, r1)];
    }
    if (what.kind === 'round') {
        path.ellipse(0, 0, what.rx, what.ry, 0, 0, Math.PI * 2);
        return [path, what.rx, what.ry];
    }
    const points = what.kind === 'turned' ? [...what.profile, ...[...what.profile].reverse().map(([radius, y]) => [-radius, y])] : what.points;
    points.forEach(([x, y], n) => (n ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
    return [path, Math.max(...points.map(([x]) => Math.abs(x))), Math.max(...points.map(([, y]) => Math.abs(y)))];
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

/** what: the part as its card shows it (figure.js); color: its colour; ink: the colour of lines; weave: a tile of src/ink/face.js or null;
 *  bare: no line around it; name: it names the luck of its wash. */
export function paintPart(ctx, what, { color, ink, weave = null, bare = false, name = '' }) {
    const [path, wide, high] = outlineOf(what), rng = seeded(`wash-${name}`);
    ctx.fillStyle = color;
    ctx.fill(path);
    ctx.save();
    ctx.clip(path);
    if (weave) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = weaveOf(ctx, weave); ctx.fillRect(-wide, -high, wide * 2, high * 2); ctx.globalCompositeOperation = 'source-over'; }
    // Where a part ends it is a little darker, as paint gathers at an edge (the light itself comes on the stage: figure.js).
    ctx.strokeStyle = `rgb(${SHADE} / 0.1)`; ctx.lineWidth = Math.min(3.2, wide * 0.7); ctx.stroke(path);
    // The wash: a few soft clouds, lighter and darker, as paint dries.
    for (let n = 0; n < 5; n++) {
        const x = (rng() * 2 - 1) * wide, y = (rng() * 2 - 1) * high, r = (0.5 + rng()) * Math.max(3, Math.min(wide, high)), cloud = ctx.createRadialGradient(x, y, 0, x, y, r);
        cloud.addColorStop(0, `rgb(${n % 2 ? LIGHT : SHADE} / 0.09)`); cloud.addColorStop(1, `rgb(${n % 2 ? LIGHT : SHADE} / 0)`);
        ctx.fillStyle = cloud; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
    if (bare) return;
    ctx.strokeStyle = lineOf(ink, color); ctx.lineWidth = LINE; ctx.lineJoin = 'round';
    ctx.stroke(path);
}
