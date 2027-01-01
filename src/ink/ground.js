// The ground of the yard, seen from above: parchment with a wash of green, trodden ways, cobbles round the well, tufts and
// flowers. It lies flat in the scene; its edges run out into the page.
import { drawParchment } from './parchment.js';
import { disc, paint, stroke } from './pen.js';

/** px([x, z]) -> the pixel of a spot in the yard; ways: [[from, to]] in metres; round: where cobbles lie; metre: pixels in one. */
export function drawGround(ctx, wide, high, inks, rng, { px, ways, round, metre }) {
    drawParchment(ctx, wide, high, 'ground', 0);
    for (let n = 0; n < 90; n++) {
        const x = rng() * wide, y = rng() * high, r = (2 + rng() * 5) * metre, wash = ctx.createRadialGradient(x, y, 0, x, y, r);
        wash.addColorStop(0, 'rgb(112 146 72 / 0.2)'); wash.addColorStop(1, 'rgb(112 146 72 / 0)');
        ctx.fillStyle = wash; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    ctx.lineCap = 'round';
    for (const [broad, colour] of [[1.9, 'rgb(122 92 52 / 0.16)'], [1.5, 'rgb(240 228 196 / 0.8)']]) {
        ctx.strokeStyle = colour; ctx.lineWidth = broad * metre;
        for (const [from, to] of ways) {
            const [ax, ay] = px(from), [bx, by] = px(to);
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + (by - ay) * 0.12, (ay + by) / 2 - (bx - ax) * 0.12, bx, by); ctx.stroke();
        }
    }
    const [cx, cy] = px(round);
    for (let ring = 0; ring < 3; ring++) for (let n = 0; n < 16 + ring * 6; n++) {
        const turn = n / (16 + ring * 6) * 6.283 + ring, far = (1.5 + ring * 0.55) * metre;
        ctx.save(); ctx.translate(cx + Math.cos(turn) * far, cy + Math.sin(turn) * far * 0.9); ctx.rotate(turn + 1.57);
        paint(ctx, disc(0, 0, metre * 0.24, 0.7), inks.stone, metre * 0.035);
        ctx.restore();
    }
    ctx.globalAlpha = 0.6;
    for (let n = 0; n < 900; n++) {
        const x = rng() * wide, y = rng() * high, tall = (0.16 + rng() * 0.2) * metre;
        for (const lean of [-0.5, 0, 0.5]) stroke(ctx, [[x, y], [x + lean * tall, y - tall]], metre * 0.035, n % 3 ? '#4f6a37' : inks.ink);
    }
    ctx.globalAlpha = 1;
    for (let n = 0; n < 110; n++) {
        const x = rng() * wide, y = rng() * high, colour = [inks.white, inks.blue, inks.gold, inks.red][n % 4];
        for (let petal = 0; petal < 5; petal++) paint(ctx, disc(x + Math.cos(petal * 1.257) * metre * 0.09, y + Math.sin(petal * 1.257) * metre * 0.09, metre * 0.07), colour, metre * 0.02);
    }
    ctx.globalCompositeOperation = 'destination-out';
    for (const [x0, y0, x1, y1] of [[0, 0, wide * 0.14, 0], [wide, 0, wide * 0.86, 0], [0, 0, 0, high * 0.1], [0, high, 0, high * 0.82]]) {
        const fade = ctx.createLinearGradient(x0, y0, x1, y1);
        fade.addColorStop(0, 'rgb(0 0 0 / 1)'); fade.addColorStop(1, 'rgb(0 0 0 / 0)');
        ctx.fillStyle = fade; ctx.fillRect(0, 0, wide, high);
    }
    ctx.globalCompositeOperation = 'source-over';
}
