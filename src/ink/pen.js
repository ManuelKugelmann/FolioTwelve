// The pen and the colours everything is drawn with: lines by a hand that is never quite straight, flat colour inside,
// shade as strokes of a woodcut. All pictures of the game are drawn by code with these.

const TAU = Math.PI * 2;
export const INK = '#2a1c12';

/** The colours on the desk. Without the pot of vermilion there is no red in the world: what would be red stays a tired grey. */
export const inksOf = (red) => ({
    ink: INK, parchment: '#ead9b2', white: '#f6eed8', skin: '#ecc9a2', stone: '#cdbf9e', shade: '#a99a78', wood: '#946338', dark: '#4c3a2b',
    blue: '#2f5b8a', green: '#5b8353', leaf: '#7f9f58', ochre: '#cf9f3f', gold: '#d9a441', habit: '#3b3537', grey: '#8f8a83', brown: '#7a5638',
    steel: '#b4bac0',
    red: red ? '#bf3a22' : '#a39c8c', rose: red ? '#c9707a' : '#b3aa9c'
});

/** A shape through points, drawn by hand: every point lands `off` beside where it was meant. round: bends instead of corners. */
export function shape(points, rng, { off = 0, round = false, open = false } = {}) {
    const p = points.map(([x, y]) => [x + (rng() - 0.5) * 2 * off, y + (rng() - 0.5) * 2 * off]), out = new Path2D(), n = p.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (!round) {
        p.forEach(([x, y], i) => (i ? out.lineTo(x, y) : out.moveTo(x, y)));
    } else if (open) {
        out.moveTo(...p[0]);
        for (let i = 1; i < n - 1; i++) out.quadraticCurveTo(...p[i], ...mid(p[i], p[i + 1]));
        out.lineTo(...p[n - 1]);
    } else {
        out.moveTo(...mid(p[n - 1], p[0]));
        for (let i = 0; i < n; i++) out.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % n]));
    }
    if (!open) out.closePath();
    return out;
}

/** A limb with width: through two or three points [x, y, broad], softly bent at the middle one. Its ends are cut straight:
 *  a hand, a shoe or a sleeve lies over them. */
export function tube(points, steps = 8) {
    const [a, b, c] = points.length === 3 ? points : [points[0], points[0].map((value, i) => (value + points[1][i]) / 2), points[1]];
    const bend = b.map((value, i) => 2 * value - (a[i] + c[i]) / 2);
    const line = Array.from({ length: steps + 1 }, (_, n) => { const t = n / steps, u = 1 - t; return a.map((value, i) => u * u * value + 2 * u * t * bend[i] + t * t * c[i]); });
    const beside = (way) => line.map(([x, y, broad], n) => {
        const [x0, y0] = line[Math.max(0, n - 1)], [x1, y1] = line[Math.min(steps, n + 1)], far = Math.hypot(x1 - x0, y1 - y0) || 1;
        return [x - (y1 - y0) / far * broad / 2 * way, y + (x1 - x0) / far * broad / 2 * way];
    });
    const out = new Path2D();
    [...beside(1), ...beside(-1).reverse()].forEach(([x, y], n) => (n ? out.lineTo(x, y) : out.moveTo(x, y)));
    out.closePath();
    return out;
}

export const disc = (x, y, r, squash = 1) => { const out = new Path2D(); out.ellipse(x, y, r, r * squash, 0, 0, TAU); return out; };

/** An opening with a round head: a door, a window, a gate. */
export function arch(x, y, wide, high) {
    const out = new Path2D(), r = wide / 2;
    out.moveTo(x, y + high); out.lineTo(x, y + r); out.arc(x + r, y + r, r, Math.PI, 0); out.lineTo(x + wide, y + high); out.closePath();
    return out;
}

/** Colour inside, ink around. line 0: no outline. */
export function paint(ctx, path, fill, line = 2, ink = INK) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (!line) return;
    ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.lineJoin = ctx.lineCap = 'round';
    ctx.stroke(path);
}

/** A stroke of the pen from point to point. */
export function stroke(ctx, points, line = 2, ink = INK) {
    ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
}

/** Shade as in a woodcut: slanted strokes inside a shape. box: [x, y, wide, high] around what is to be shaded. */
export function hatch(ctx, path, [x, y, wide, high], gap, { slant = 0.5, line = 1, ink = INK, much = 0.5 } = {}) {
    ctx.save();
    ctx.clip(path);
    ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.globalAlpha = much; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let at = x - high * Math.abs(slant); at < x + wide + high * Math.abs(slant); at += gap) { ctx.moveTo(at, y + high); ctx.lineTo(at + high * slant, y); }
    ctx.stroke();
    ctx.restore();
}

/** Rows of round tiles on a roof, inside a shape. */
export function tiles(ctx, path, [x, y, wide, high], size, ink = INK) {
    ctx.save();
    ctx.clip(path);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, size / 9); ctx.globalAlpha = 0.7;
    for (let row = 0, at = y; at < y + high + size; row++, at += size * 0.62) {
        ctx.beginPath();
        for (let across = x - (row % 2) * size / 2; across < x + wide + size; across += size) { ctx.moveTo(across, at); ctx.arc(across + size / 2, at, size / 2, Math.PI, 0, true); }
        ctx.stroke();
    }
    ctx.restore();
}

/** Courses of stones on a wall, inside a shape: a few, as a woodcut hints at them. */
export function stones(ctx, path, [x, y, wide, high], size, rng, ink = INK) {
    ctx.save();
    ctx.clip(path);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, size / 14); ctx.globalAlpha = 0.45; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let row = 0, at = y + size * 0.6; at < y + high; row++, at += size * 0.6) {
        for (let across = x + (row % 2) * size / 2; across < x + wide; across += size) {
            if (rng() < 0.55) continue;
            ctx.moveTo(across, at); ctx.lineTo(across + size * (0.5 + rng() * 0.4), at);
            if (rng() < 0.6) { ctx.moveTo(across, at); ctx.lineTo(across, at - size * 0.6); }
        }
    }
    ctx.stroke();
    ctx.restore();
}
