// The ground of the yard, seen from above: flags of pale stone, worn ways, cobbles round the well, dry grass in the
// joints. It lies flat in the scene; its edges run out into the page.
import { drawParchment } from './parchment.js';
import { disc, paint, stroke } from './pen.js';

/** px([x, z]) -> the pixel of a spot in the yard; ways: [{ points: [[x, z]], wide }] the lanes, in metres; round: where cobbles lie; metre: pixels in one. */
export function drawGround(ctx, wide, high, inks, rng, { px, ways, round, metre }) {
    drawParchment(ctx, wide, high, 'ground', 0);
    ctx.fillStyle = 'rgb(206 203 194 / 0.72)'; ctx.fillRect(0, 0, wide, high);
    for (let n = 0; n < 140; n++) {
        const x = rng() * wide, y = rng() * high, r = (1.5 + rng() * 5) * metre, wash = ctx.createRadialGradient(x, y, 0, x, y, r), tone = ['132 130 122', '176 160 128', '236 232 222', '118 128 104'][n % 4];
        wash.addColorStop(0, `rgb(${tone} / 0.16)`); wash.addColorStop(1, `rgb(${tone} / 0)`);
        ctx.fillStyle = wash; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // Flags of pale stone, in courses across the yard: only their joints, and a stone here and there a tone apart.
    ctx.lineCap = 'round';
    for (let y = 0, row = 0; y < high; row++) {
        const deep = (1 + rng() * 0.5) * metre;
        stroke(ctx, [[0, y + deep], [wide * 0.5, y + deep + (rng() - 0.5) * 3], [wide, y + deep]], metre * 0.03, 'rgb(74 70 62 / 0.26)');
        for (let x = -rng() * 2 * metre; x < wide;) {
            const broad = (1.3 + rng() * 1.5) * metre;
            if (rng() < 0.3) { ctx.fillStyle = rng() < 0.5 ? 'rgb(96 94 88 / 0.07)' : 'rgb(248 244 234 / 0.16)'; ctx.fillRect(x, y, broad, deep); }
            x += broad;
            stroke(ctx, [[x + (rng() - 0.5) * 2, y], [x + (rng() - 0.5) * 2, y + deep]], metre * 0.03, 'rgb(74 70 62 / 0.22)');
        }
        y += deep;
    }
    // The ways are worn smooth and lighter.
    ctx.lineJoin = 'round';
    for (const [broad, colour] of [[0.5, 'rgb(84 78 66 / 0.12)'], [0, 'rgb(238 234 222 / 0.55)']]) {
        ctx.strokeStyle = colour;
        for (const { points, wide: lane } of ways) {
            ctx.lineWidth = (lane + broad) * metre;
            ctx.beginPath();
            points.forEach((point, n) => (n ? ctx.lineTo(...px(point)) : ctx.moveTo(...px(point))));
            ctx.stroke();
        }
    }
    const [cx, cy] = px(round);
    for (let ring = 0; ring < 3; ring++) for (let n = 0; n < 16 + ring * 6; n++) {
        const turn = n / (16 + ring * 6) * 6.283 + ring, far = (1.5 + ring * 0.55) * metre;
        ctx.save(); ctx.translate(cx + Math.cos(turn) * far, cy + Math.sin(turn) * far * 0.9); ctx.rotate(turn + 1.57);
        paint(ctx, disc(0, 0, metre * 0.24, 0.7), '#c2beb2', metre * 0.025);
        ctx.restore();
    }
    // Dry grass in the joints, more of it towards the edges of the yard.
    ctx.globalAlpha = 0.5;
    for (let n = 0; n < 420; n++) {
        const x = rng() * wide, y = rng() * high, out = Math.max(Math.abs(x / wide - 0.5), Math.abs(y / high - 0.5)) * 2, tall = (0.1 + rng() * 0.14) * metre;
        if (rng() > out * out) continue;
        for (const lean of [-0.5, 0, 0.5]) stroke(ctx, [[x, y], [x + lean * tall, y - tall]], metre * 0.03, n % 3 ? '#6d7350' : '#8a7d58');
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    for (const [x0, y0, x1, y1] of [[0, 0, wide * 0.14, 0], [wide, 0, wide * 0.86, 0], [0, 0, 0, high * 0.1], [0, high, 0, high * 0.82]]) {
        const fade = ctx.createLinearGradient(x0, y0, x1, y1);
        fade.addColorStop(0, 'rgb(0 0 0 / 1)'); fade.addColorStop(1, 'rgb(0 0 0 / 0)');
        ctx.fillStyle = fade; ctx.fillRect(0, 0, wide, high);
    }
    ctx.globalCompositeOperation = 'source-over';
}
