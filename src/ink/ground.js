// The ground of the yard, seen from above: a terrace of pale stone flags with worn ways, cobbles round the well and dry
// grass in the joints; around it the sand of the shore, and over that a paved causeway. It lies flat in the scene; its
// edges run out into the page.
import { drawParchment } from './parchment.js';
import { disc, paint, stroke } from './pen.js';

/** Flags of pale stone, in courses: only their joints, and a stone here and there a tone apart. */
function flags(ctx, wide, high, rng, metre) {
    ctx.fillStyle = 'rgb(206 203 194 / 0.72)'; ctx.fillRect(0, 0, wide, high);
    for (let n = 0; n < 140; n++) {
        const x = rng() * wide, y = rng() * high, r = (1.5 + rng() * 5) * metre, wash = ctx.createRadialGradient(x, y, 0, x, y, r), tone = ['132 130 122', '176 160 128', '236 232 222', '118 128 104'][n % 4];
        wash.addColorStop(0, `rgb(${tone} / 0.16)`); wash.addColorStop(1, `rgb(${tone} / 0)`);
        ctx.fillStyle = wash; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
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
}

/** Still water: grey near the shore, deeper towards the open sea (from pixel row `near` up to row `open`). */
function still(ctx, wide, high, open, near) {
    ctx.fillStyle = '#9aa9a6'; ctx.fillRect(0, 0, wide, high);
    const deeper = ctx.createLinearGradient(0, open, 0, near);
    deeper.addColorStop(0, 'rgb(118 136 140 / 0.7)'); deeper.addColorStop(1, 'rgb(118 136 140 / 0)');
    ctx.fillStyle = deeper; ctx.fillRect(0, 0, wide, high);
}

/** The sea beyond the ground, as far as the horizon: water north of the shore, which runs on level to the west and to the east of where it is given.
 *  Far out it is as pale as the painted sea it meets there, and washed and rippled as that is.
 *  px([x, z]) -> its pixel; road: { points, wide } the causeway, which runs on over it; metre: pixels in one; north: where the ground ends
 *  in the north: as deep as the water is there, and `shallow` metres south of that it is as near the shore; far: metres north of that it is pale. */
export function drawSea(ctx, wide, high, rng, { px, shore, road, metre, north, shallow, far }) {
    const water = new Path2D(), open = px([0, north])[1], pale = px([0, north - far])[1];
    water.moveTo(0, px(shore[0])[1]);
    for (const point of shore) water.lineTo(...px(point));
    water.lineTo(wide, px(shore.at(-1))[1]); water.lineTo(wide, 0); water.lineTo(0, 0); water.closePath();
    ctx.save();
    ctx.clip(water);
    still(ctx, wide, high, open, px([0, north + shallow])[1]);
    const out = ctx.createLinearGradient(0, pale, 0, open);
    out.addColorStop(0, 'rgb(172 182 180 / 1)'); out.addColorStop(1, 'rgb(172 182 180 / 0)');
    ctx.fillStyle = out; ctx.fillRect(0, 0, wide, open);
    // Washes, lighter and darker, as paint dries; and long ripples, more of them far out.
    for (let n = 0; n < 90; n++) {
        const x = rng() * wide, y = rng() * open, r = (6 + rng() * 22) * metre, cloud = ctx.createRadialGradient(x, y, 0, x, y, r), tone = n % 2 ? '238 242 236' : '96 112 118';
        cloud.addColorStop(0, `rgb(${tone} / 0.13)`); cloud.addColorStop(1, `rgb(${tone} / 0)`);
        ctx.save(); ctx.translate(x, y); ctx.scale(2.4, 1); ctx.translate(-x, -y); ctx.fillStyle = cloud; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
    }
    for (let n = 0; n < 900; n++) {
        const x = rng() * wide, y = rng() ** 1.4 * open, long = (2 + rng() * 9) * metre;
        stroke(ctx, [[x, y], [x + long * 0.5, y + (rng() - 0.5) * 0.3 * metre], [x + long, y]], (0.1 + rng() * 0.16) * metre, n % 3 ? 'rgb(240 243 236 / 0.34)' : 'rgb(84 102 108 / 0.26)');
    }
    ctx.restore();
    // The causeway runs on over the water to the citadel.
    const along = new Path2D();
    road.points.forEach((point, n) => (n ? along.lineTo(...px(point)) : along.moveTo(...px(point))));
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    ctx.strokeStyle = 'rgb(70 64 54 / 0.5)'; ctx.lineWidth = (road.wide + 1.5) * metre; ctx.stroke(along);
    ctx.strokeStyle = '#d0ccc0'; ctx.lineWidth = (road.wide + 1.2) * metre; ctx.stroke(along);
}

/** px([x, z]) -> the pixel of a spot in the yard; ways: [{ points: [[x, z]], wide }] the lanes, in metres; paved: [west, north, east, south]
 *  of the terrace; apron: the same of the quay before its wall; shore: [[x, z]] where the sea begins, from west to east; road: { points, wide } the lane that is a causeway over the sand; round: where cobbles lie; metre: pixels in one. */
export function drawGround(ctx, wide, high, inks, rng, { px, ways, paved, apron, shore, road, round, metre }) {
    // The shore: pale sand, rippled, with a few stones; darker and wet towards the sea in the north.
    drawParchment(ctx, wide, high, 'ground', 0);
    ctx.fillStyle = 'rgb(226 212 176 / 0.6)'; ctx.fillRect(0, 0, wide, high);
    for (let n = 0; n < 260; n++) {
        const x = rng() * wide, y = rng() * high, long = (0.6 + rng() * 2.2) * metre;
        stroke(ctx, [[x, y], [x + long * 0.5, y + (rng() - 0.5) * 0.12 * metre], [x + long, y]], metre * 0.025, n % 3 ? 'rgb(150 128 92 / 0.2)' : 'rgb(250 244 226 / 0.35)');
        if (n % 9 === 0) paint(ctx, disc(x, y + metre, (0.08 + rng() * 0.14) * metre, 0.7), '#b9b2a2', metre * 0.02);
    }
    // The sea, north of the shore: wet sand along it, still grey water with a few lines of light, a pale edge where it laps.
    const edge = new Path2D(), water = new Path2D();
    shore.forEach((point, n) => { const [x, y] = px(point); if (n) { edge.lineTo(x, y); water.lineTo(x, y); } else { edge.moveTo(x, y); water.moveTo(x, y); } });
    water.lineTo(wide, 0); water.lineTo(0, 0); water.closePath();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgb(150 138 112 / 0.45)'; ctx.lineWidth = metre * 1.6; ctx.stroke(edge);
    ctx.save();
    ctx.clip(water);
    still(ctx, wide, high, 0, high * 0.5);
    for (let n = 0; n < 50; n++) {
        const x = rng() * wide, y = rng() * high * 0.6, r = (2 + rng() * 6) * metre, cloud = ctx.createRadialGradient(x, y, 0, x, y, r), tone = n % 2 ? '238 242 236' : '96 112 118';
        cloud.addColorStop(0, `rgb(${tone} / 0.14)`); cloud.addColorStop(1, `rgb(${tone} / 0)`);
        ctx.save(); ctx.translate(x, y); ctx.scale(2.4, 1); ctx.translate(-x, -y); ctx.fillStyle = cloud; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
    }
    for (let n = 0; n < 700; n++) {
        const x = rng() * wide, y = rng() * high * 0.6, long = (1 + rng() * 4.5) * metre;
        stroke(ctx, [[x, y], [x + long * 0.5, y + (rng() - 0.5) * 0.14 * metre], [x + long, y]], (0.04 + rng() * 0.07) * metre, n % 3 ? 'rgb(240 243 236 / 0.42)' : 'rgb(84 104 110 / 0.3)');
    }
    ctx.strokeStyle = 'rgb(244 244 236 / 0.75)'; ctx.lineWidth = metre * 0.34; ctx.stroke(edge);
    ctx.strokeStyle = 'rgb(244 244 236 / 0.3)'; ctx.lineWidth = metre * 1.1; ctx.stroke(edge);
    ctx.restore();
    // The terrace, and the causeway over the sand and the shallows: stone flags, with a kerb where they end.
    const [x0, y0] = px([paved[0], paved[1]]), [x1, y1] = px([paved[2], paved[3]]), stone = new Path2D();
    stone.roundRect(x0, y0, x1 - x0, y1 - y0, metre * 1.2);
    const [ax, ay] = px([apron[0], apron[1]]), [bx, by] = px([apron[2], apron[3]]);
    stone.roundRect(ax, ay, bx - ax, by - ay, metre * 1.2);
    const along = new Path2D();
    road.points.forEach((point, n) => (n ? along.lineTo(...px(point)) : along.moveTo(...px(point))));
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    ctx.strokeStyle = 'rgb(70 64 54 / 0.5)'; ctx.lineWidth = metre * 0.16; ctx.stroke(stone);
    ctx.lineWidth = (road.wide + 1.5) * metre; ctx.stroke(along);
    ctx.save();
    ctx.clip(stone);
    flags(ctx, wide, high, rng, metre);
    ctx.restore();
    // The causeway: its stones lie across it.
    ctx.strokeStyle = '#d0ccc0'; ctx.lineWidth = (road.wide + 1.2) * metre; ctx.stroke(along);
    const last = road.points.at(-2), end = road.points.at(-1), steps = Math.ceil(Math.hypot(end[0] - last[0], end[1] - last[1]) / 0.4);
    const stones = [...road.points.slice(0, -1), ...Array.from({ length: steps }, (_, n) => [last[0] + (end[0] - last[0]) * (n + 1) / steps, last[1] + (end[1] - last[1]) * (n + 1) / steps])];
    for (let n = 1; n < stones.length; n++) {
        const [ax, ay] = px(stones[n - 1]), [bx, by] = px(stones[n]), far = Math.hypot(bx - ax, by - ay) || 1, half = (road.wide + 1.2) / 2 * metre, nx = -(by - ay) / far * half, ny = (bx - ax) / far * half;
        if (n % 3 === 0) stroke(ctx, [[ax + nx, ay + ny], [ax - nx, ay - ny]], metre * 0.03, 'rgb(74 70 62 / 0.3)');
        if (n % 6 === 0) stroke(ctx, [[ax + nx * (rng() - 0.5), ay + ny * (rng() - 0.5)], [bx + nx * (rng() - 0.5), by + ny * (rng() - 0.5)]], metre * 0.03, 'rgb(74 70 62 / 0.2)');
    }
    // The ways are worn smooth and lighter: all of them as one stroke, so that where they meet nothing lies twice.
    const worn = new Path2D();
    for (const { points } of ways) points.forEach((point, n) => (n ? worn.lineTo(...px(point)) : worn.moveTo(...px(point))));
    const broadest = Math.max(...ways.map((way) => way.wide));
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [broad, colour] of [[0.5, 'rgb(84 78 66 / 0.12)'], [0, 'rgb(238 234 222 / 0.55)']]) {
        ctx.strokeStyle = colour; ctx.lineWidth = (broadest + broad) * metre; ctx.stroke(worn);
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
        const x = x0 + rng() * (x1 - x0), y = y0 + rng() * (y1 - y0), out = Math.max(Math.abs((x - x0) / (x1 - x0) - 0.5), Math.abs((y - y0) / (y1 - y0) - 0.5)) * 2, tall = (0.1 + rng() * 0.14) * metre;
        if (rng() > out * out) continue;
        for (const lean of [-0.5, 0, 0.5]) stroke(ctx, [[x, y], [x + lean * tall, y - tall]], metre * 0.03, n % 3 ? '#6d7350' : '#8a7d58');
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    for (const [fx, fy, tx, ty] of [[0, 0, wide * 0.1, 0], [wide, 0, wide * 0.9, 0], [0, 0, 0, high * 0.1], [0, high, 0, high * 0.82]]) {
        const fade = ctx.createLinearGradient(fx, fy, tx, ty);
        fade.addColorStop(0, 'rgb(0 0 0 / 1)'); fade.addColorStop(1, 'rgb(0 0 0 / 0)');
        ctx.fillStyle = fade; ctx.fillRect(0, 0, wide, high);
    }
    ctx.globalCompositeOperation = 'source-over';
}
