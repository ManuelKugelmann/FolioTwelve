// The border of the title page, as in an illuminated book: ruled lines in red and blue, gold in the corners, and a vine
// that climbs the left margin. Drawn by code.
import { disc, paint, shape, stroke } from './pen.js';

/** -> how far the ruled frame stands in from the edge, in px */
export function drawBorder(ctx, wide, high, inks, rng) {
    const edge = Math.max(12, Math.min(wide, high) * 0.035);
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = inks.red; ctx.lineWidth = 3; ctx.strokeRect(edge, edge, wide - 2 * edge, high - 2 * edge);
    ctx.strokeStyle = inks.blue; ctx.lineWidth = 1.2; ctx.strokeRect(edge + 6, edge + 6, wide - 2 * edge - 12, high - 2 * edge - 12);
    for (const [x, y] of [[edge, edge], [wide - edge, edge], [edge, high - edge], [wide - edge, high - edge]]) {
        paint(ctx, shape([[x - 8, y - 8], [x + 8, y - 8], [x + 8, y + 8], [x - 8, y + 8]], rng, { off: 0.5 }), inks.gold, 1.6);
        paint(ctx, disc(x, y, 3), inks.red, 1);
    }
    const stem = [], at = edge + 24;
    for (let y = high - edge - 26, n = 0; y > edge + 26; y -= 24, n++) stem.push([at + Math.sin(n * 0.95) * 8, y]);
    if (stem.length < 3) return edge;
    const vine = shape(stem, rng, { round: true, open: true });
    paint(ctx, vine, null, 5.5);
    paint(ctx, vine, null, 3, inks.green);
    const colours = [inks.green, inks.blue, inks.rose, inks.leaf];
    stem.forEach(([x, y], n) => {
        if (n % 3 === 2) { paint(ctx, disc(x + (n % 2 ? 11 : -11), y, 3.4), inks.gold, 1.2); return; }
        const side = n % 2 ? 1 : -1;
        ctx.save();
        ctx.translate(x, y); ctx.rotate(side * 0.9 - Math.PI / 2 + (side < 0 ? Math.PI * 0.1 : 0));
        stroke(ctx, [[0, 0], [7, 0]], 1.2);
        paint(ctx, shape([[6, 0], [13, -6], [24, 0], [13, 6]], rng, { round: true, off: 0.5 }), colours[n % colours.length], 1.3);
        stroke(ctx, [[9, 0], [21, 0]], 0.8);
        ctx.restore();
    });
    return edge;
}
