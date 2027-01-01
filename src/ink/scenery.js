// The abbey yard, piece by piece: houses, well, garden, trees and the far hills, each on its own sheet that stands in the
// scene. After woodcuts and miniatures: ink lines, flat colour, shade as strokes. Every piece gets (ctx, wide, high, inks, rng)
// in pixels and is drawn in shares of a hundred of its sheet.
import { arch, disc, hatch, paint, shape, stones, stroke, tiles } from './pen.js';

/** Helpers for one sheet: x(), y() from shares of a hundred, u = one hundredth of its width, box() a four-cornered shape. */
function sheet(wide, high, rng) {
    const x = (v) => v * wide / 100, y = (v) => v * high / 100, u = wide / 100;
    const box = (left, top, right, bottom, off = 0.4) => shape([[x(left), y(top)], [x(right), y(top)], [x(right), y(bottom)], [x(left), y(bottom)]], rng, { off: u * off });
    return { x, y, u, box };
}

function wall(ctx, path, [left, top, right, bottom], { x, y, u }, inks, rng, size = 7) {
    paint(ctx, path, inks.stone, 0);
    stones(ctx, path, [x(left), y(top), x(right - left), y(bottom - top)], u * size, rng);
    hatch(ctx, path, [x(left + (right - left) * 0.78), y(top), x((right - left) * 0.22), y(bottom - top)], u * 1.5, { much: 0.32 });
    paint(ctx, path, null, u * 0.7);
}

function roof(ctx, path, [left, top, right, bottom], { x, y, u }, inks, size = 4.2) {
    paint(ctx, path, inks.red, 0);
    tiles(ctx, path, [x(left), y(top), x(right - left), y(bottom - top)], u * size);
    paint(ctx, path, null, u * 0.7);
}

export const SCENERY = {
    scriptorium(ctx, wide, high, inks, rng) {
        const s = sheet(wide, high, rng), { x, y, u, box } = s;
        wall(ctx, box(7, 40, 93, 100), [7, 40, 93, 100], s, inks, rng);
        roof(ctx, shape([[x(2), y(42)], [x(16), y(9)], [x(84), y(9)], [x(98), y(42)]], rng, { off: u * 0.4 }), [2, 9, 98, 42], s, inks);
        const door = arch(x(15), y(60), x(18), y(40));
        paint(ctx, door, inks.wood, u * 0.7);
        hatch(ctx, door, [x(15), y(60), x(18), y(40)], u * 2.2, { slant: 0, much: 0.55 });
        ctx.lineWidth = u * 0.45; ctx.stroke(disc(x(29), y(83), u * 1));
        const window = arch(x(47), y(50), x(36), y(33));
        paint(ctx, window, inks.dark, u * 0.8);
        ctx.save();
        ctx.clip(window);
        paint(ctx, shape([[x(50), y(79)], [x(80), y(72)], [x(84), y(84)], [x(50), y(84)]], rng), inks.wood, u * 0.4);
        paint(ctx, shape([[x(54), y(74)], [x(69), y(70.5)], [x(70), y(75)], [x(55), y(78.5)]], rng), inks.white, u * 0.35);
        paint(ctx, box(74.5, 62, 76.5, 73, 0.1), inks.white, u * 0.3);
        paint(ctx, disc(x(75.5), y(59), u * 1.1, 1.6), inks.gold, u * 0.25);
        ctx.restore();
        stroke(ctx, [[x(45), y(83.5)], [x(85), y(83.5)]], u * 1.1);
    },
    chapel(ctx, wide, high, inks, rng) {
        const s = sheet(wide, high, rng), { x, y, u, box } = s;
        wall(ctx, box(33, 22, 67, 62), [33, 22, 67, 62], s, inks, rng, 9);
        roof(ctx, shape([[x(28), y(24)], [x(50), y(5)], [x(72), y(24)]], rng, { off: u * 0.4 }), [28, 5, 72, 24], s, inks, 6);
        stroke(ctx, [[x(50), y(0.8)], [x(50), y(6)]], u * 1.1);
        stroke(ctx, [[x(46.5), y(2.6)], [x(53.5), y(2.6)]], u * 1.1);
        paint(ctx, arch(x(45), y(31), x(10), y(12)), inks.dark, u * 0.7);
        wall(ctx, shape([[x(8), y(58)], [x(50), y(40)], [x(92), y(58)], [x(92), y(100)], [x(8), y(100)]], rng, { off: u * 0.5 }), [8, 40, 92, 100], s, inks, rng, 9);
        for (const [from, to] of [[[x(4), y(60)], [x(50), y(39)]], [[x(96), y(60)], [x(50), y(39)]]]) { stroke(ctx, [from, to], u * 3.4); stroke(ctx, [from, to], u * 2, inks.red); }
        const door = arch(x(39), y(74), x(22), y(26));
        paint(ctx, door, inks.wood, u * 0.8);
        hatch(ctx, door, [x(39), y(74), x(22), y(26)], u * 2.8, { slant: 0, much: 0.55 });
        paint(ctx, disc(x(50), y(61), u * 7), inks.blue, u * 0.8);
        for (let n = 0; n < 6; n++) paint(ctx, disc(x(50) + Math.cos(n * 1.047) * u * 4, y(61) + Math.sin(n * 1.047) * u * 4, u * 1.7), inks.red, u * 0.3);
        paint(ctx, disc(x(50), y(61), u * 1.6), inks.gold, u * 0.3);
    },
    cloister(ctx, wide, high, inks, rng) {
        const s = sheet(wide, high, rng), { x, y, u, box } = s;
        wall(ctx, box(2, 30, 98, 100), [2, 30, 98, 100], s, inks, rng, 4);
        roof(ctx, shape([[x(0), y(32)], [x(4), y(5)], [x(96), y(5)], [x(100), y(32)]], rng, { off: u * 0.3 }), [0, 5, 100, 32], s, inks, 2.6);
        for (let n = 0; n < 5; n++) {
            const opening = arch(x(5.5 + n * 18.2), y(40), x(16), y(46));
            paint(ctx, opening, inks.dark, u * 0.5);
            hatch(ctx, opening, [x(5.5 + n * 18.2), y(40), x(16), y(46)], u * 1.1, { slant: 0.6, ink: inks.parchment, much: 0.25 });
        }
        paint(ctx, box(1, 84, 99, 100, 0.2), inks.white, u * 0.5);
        for (let n = 0; n < 6; n++) {
            const at = 2.8 + n * 18.2;
            paint(ctx, box(at, 56, at + 2.4, 84, 0.1), inks.white, u * 0.4);
            paint(ctx, box(at - 0.8, 52, at + 3.2, 57, 0.1), inks.stone, u * 0.4);
        }
    },
    gate(ctx, wide, high, inks, rng) {
        const s = sheet(wide, high, rng), { x, y, u, box } = s;
        for (let n = 0; n < 4; n++) paint(ctx, box(12 + n * 20.7, 10, 26 + n * 20.7, 22, 0.3), inks.stone, u * 1);
        wall(ctx, box(12, 20, 88, 100), [12, 20, 88, 100], s, inks, rng, 10);
        const way = arch(x(27), y(52), x(46), y(48));
        paint(ctx, way, inks.dark, u * 1.1);
        ctx.save();
        ctx.clip(way);
        for (let n = 1; n < 6; n++) stroke(ctx, [[x(27 + n * 7.7), y(52)], [x(27 + n * 7.7), y(74)]], u * 1, inks.ochre);
        for (const at of [60, 67, 74]) stroke(ctx, [[x(27), y(at)], [x(73), y(at)]], u * 1, inks.ochre);
        ctx.restore();
        for (const at of [20, 73]) paint(ctx, arch(x(at), y(30), x(6), y(12)), inks.dark, u * 0.8);
        paint(ctx, shape([[x(42), y(25)], [x(58), y(25)], [x(58), y(45)], [x(50), y(41)], [x(42), y(45)]], rng, { off: u * 0.3 }), inks.red, u * 0.9);
        ctx.strokeStyle = inks.gold; ctx.lineWidth = u * 1.1; ctx.stroke(disc(x(50), y(30), u * 2));
        stroke(ctx, [[x(50), y(32)], [x(50), y(38.5)], [x(52.5), y(38.5)]], u * 1.1, inks.gold);
    },
    well(ctx, wide, high, inks, rng) {
        const s = sheet(wide, high, rng), { x, y, u, box } = s;
        for (const at of [17, 77]) { const post = box(at, 28, at + 6, 72, 0.3); paint(ctx, post, inks.wood, u * 1); }
        wall(ctx, shape([[x(10), y(66)], [x(90), y(66)], [x(86), y(99)], [x(14), y(99)]], rng, { off: u * 0.5 }), [10, 66, 90, 99], s, inks, rng, 14);
        paint(ctx, disc(x(50), y(66), u * 41, 0.19), inks.white, u * 1.1);
        paint(ctx, disc(x(50), y(66), u * 32, 0.15), inks.dark, u * 0.8);
        stroke(ctx, [[x(50), y(36)], [x(50), y(54)]], u * 0.9);
        paint(ctx, shape([[x(42), y(53)], [x(58), y(53)], [x(56), y(65)], [x(44), y(65)]], rng, { off: u * 0.4 }), inks.wood, u * 1);
        stroke(ctx, [[x(43), y(57)], [x(57), y(57)]], u * 0.7);
        stroke(ctx, [[x(19), y(36)], [x(81), y(36)]], u * 3.6);
        stroke(ctx, [[x(19), y(36)], [x(81), y(36)]], u * 2, inks.wood);
        roof(ctx, shape([[x(4), y(31)], [x(50), y(3)], [x(96), y(31)]], rng, { off: u * 0.5 }), [4, 3, 96, 31], s, inks, 9);
    },
    garden(ctx, wide, high, inks, rng) {
        const { x, y, box } = sheet(wide, high, rng), v = high / 100;
        for (let n = 0; n < 7; n++) {
            const cx = x(8 + n * 14), cy = y(40 + (n % 2) * 6), r = v * (17 + (n % 3) * 3);
            if (n % 3 === 1) { for (const lean of [-0.5, -0.15, 0.2, 0.5]) stroke(ctx, [[cx, cy + r], [cx + lean * r * 1.6, cy - r * 1.7]], v * 3.4, inks.green); continue; }
            paint(ctx, shape(Array.from({ length: 9 }, (_, i) => [cx + Math.cos(i * 0.7) * r, cy + Math.sin(i * 0.7) * r * 0.85]), rng, { round: true, off: v * 2 }), inks.leaf, v * 2);
            for (const turn of [0.6, 2.2, 3.9]) { ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, turn, turn + 1.7); ctx.lineWidth = v * 1.3; ctx.stroke(); }
        }
        for (let row = 0; row < 4; row++) {
            const points = Array.from({ length: 41 }, (_, i) => [x(i * 2.5), y(56 + row * 11) + Math.sin(i * 1.26 + row * Math.PI) * v * 3.2]);
            stroke(ctx, points, v * 7.5);
            stroke(ctx, points, v * 4.5, row % 2 ? inks.wood : inks.brown);
        }
        for (let n = 0; n < 9; n++) paint(ctx, box(2 + n * 11.6, 42, 4.6 + n * 11.6, 100, 0.2), inks.wood, v * 1.8);
    },
    tree(ctx, wide, high, inks, rng) {
        const { x, y, u } = sheet(wide, high, rng);
        const trunk = shape([[x(43), y(100)], [x(46), y(58)], [x(38), y(44)], [x(50), y(48)], [x(62), y(42)], [x(55), y(58)], [x(58), y(100)]], rng, { off: u * 0.8 });
        paint(ctx, trunk, inks.wood, 0);
        hatch(ctx, trunk, [x(50), y(40), x(12), y(60)], u * 1.6, { slant: 0.12, much: 0.5 });
        paint(ctx, trunk, null, u * 0.9);
        const lumps = [[50, 27, 25], [29, 36, 17], [71, 36, 18], [38, 15, 16], [63, 14, 16]];
        for (const [cx, cy, r] of lumps) paint(ctx, shape(Array.from({ length: 9 }, (_, i) => [x(cx) + Math.cos(i * 0.7) * r * u, y(cy) + Math.sin(i * 0.7) * r * u]), rng, { round: true, off: u * 1.6 }), inks.green, u * 0.9);
        ctx.lineWidth = u * 0.55; ctx.strokeStyle = inks.ink; ctx.globalAlpha = 0.7;
        for (let n = 0; n < 46; n++) {
            const [cx, cy, r] = lumps[n % lumps.length], turn = rng() * 6.283, far = Math.sqrt(rng()) * r * 0.8;
            ctx.beginPath(); ctx.arc(x(cx) + Math.cos(turn) * far * u, y(cy) + Math.sin(turn) * far * u, u * 2.2, 0.3, 2.8); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        for (const [cx, cy] of [[36, 30], [58, 22], [67, 40], [46, 38]]) paint(ctx, disc(x(cx), y(cy), u * 2.2), inks.red, u * 0.5);
    },
    /** The far hills with a village church, clouds and the sun. Its lower edge runs out into the page. */
    hills(ctx, wide, high, inks, rng) {
        const ridge = (base, swell, turns, shift) => Array.from({ length: 121 }, (_, n) => [n / 120 * wide, high * (base - swell * (0.5 + 0.5 * Math.sin(n / 120 * turns + shift)) - 0.03 * Math.sin(n * 0.9 + shift))]);
        const sun = [wide * 0.61, high * 0.26], r = high * 0.12;
        for (let n = 0; n < 16; n++) {
            const turn = n / 16 * 6.283, far = r * (n % 2 ? 1.7 : 2.1);
            stroke(ctx, [[sun[0] + Math.cos(turn) * r * 1.2, sun[1] + Math.sin(turn) * r * 1.2], [sun[0] + Math.cos(turn) * far, sun[1] + Math.sin(turn) * far]], high * 0.008, n % 2 ? inks.ink : inks.red);
        }
        paint(ctx, disc(...sun, r), inks.gold, high * 0.009);
        for (const side of [-1, 1]) { paint(ctx, disc(sun[0] + side * r * 0.36, sun[1] - r * 0.14, r * 0.08), inks.ink, 0); ctx.globalAlpha = 0.75; paint(ctx, disc(sun[0] + side * r * 0.55, sun[1] + r * 0.24, r * 0.16), inks.red, 0); ctx.globalAlpha = 1; }
        ctx.beginPath(); ctx.arc(sun[0], sun[1] + r * 0.2, r * 0.38, 0.5, 2.64); ctx.lineWidth = high * 0.008; ctx.strokeStyle = inks.ink; ctx.stroke();
        for (const [cx, cy, size] of [[0.2, 0.2, 1], [0.44, 0.13, 0.8], [0.8, 0.24, 1.1], [0.93, 0.1, 0.7]]) {
            const puffs = [[-1.5, 0.1, 0.7], [-0.6, -0.35, 0.95], [0.5, -0.3, 0.85], [1.4, 0.1, 0.65]];
            for (const fill of [false, true]) for (const [dx, dy, pr] of puffs) {
                const puff = disc(wide * cx + dx * high * 0.09 * size, high * (cy + dy * 0.09 * size), high * 0.075 * size * pr);
                if (fill) paint(ctx, puff, inks.white, 0); else paint(ctx, puff, null, high * 0.014);
            }
        }
        const washes = ['rgb(118 146 150 / 0.55)', 'rgb(136 158 108 / 0.7)', 'rgb(150 164 96 / 0.85)'];
        [[0.62, 0.3, 9, 0.4], [0.74, 0.2, 14, 2.1], [0.86, 0.13, 19, 4]].forEach(([base, swell, turns, shift], layer) => {
            const top = ridge(base, swell, turns, shift), hill = shape([...top, [wide, high], [0, high]], rng);
            paint(ctx, hill, inks.parchment, 0);
            paint(ctx, hill, washes[layer], 0);
            ctx.save(); ctx.clip(hill); ctx.globalAlpha = 0.45; ctx.lineWidth = high * 0.004; ctx.strokeStyle = inks.ink; ctx.beginPath();
            for (let n = 2; n < 120; n += 2) { const [px, py] = top[n], lean = (top[n + 1][1] - top[n - 1][1]) * 0.8; ctx.moveTo(px, py + high * 0.01); ctx.lineTo(px - lean, py + high * (0.05 + rng() * 0.05)); }
            ctx.stroke(); ctx.restore();
            stroke(ctx, top, high * 0.008);
            if (layer !== 1) return;
            for (let n = 6; n < 116; n += 5 + Math.floor(rng() * 6)) {
                const [px, py] = top[n], tall = high * (0.05 + rng() * 0.03);
                stroke(ctx, [[px, py], [px, py - tall]], high * 0.006);
                paint(ctx, disc(px, py - tall, tall * 0.5), inks.green, high * 0.005);
            }
            const [cx, cy] = top[34], v = high / 100;
            paint(ctx, shape([[cx - 5 * v, cy + 2 * v], [cx - 5 * v, cy - 9 * v], [cx + 9 * v, cy - 9 * v], [cx + 9 * v, cy + 2 * v]], rng), inks.white, high * 0.006);
            paint(ctx, shape([[cx - 6.5 * v, cy - 9 * v], [cx + 2 * v, cy - 15 * v], [cx + 10.5 * v, cy - 9 * v]], rng), inks.red, high * 0.006);
            paint(ctx, shape([[cx - 9 * v, cy + 2 * v], [cx - 9 * v, cy - 15 * v], [cx - 5 * v, cy - 15 * v], [cx - 5 * v, cy + 2 * v]], rng), inks.white, high * 0.006);
            paint(ctx, shape([[cx - 10 * v, cy - 15 * v], [cx - 7 * v, cy - 25 * v], [cx - 4 * v, cy - 15 * v]], rng), inks.red, high * 0.006);
        });
        const fade = ctx.createLinearGradient(0, high * 0.84, 0, high);
        fade.addColorStop(0, 'rgb(0 0 0 / 0)'); fade.addColorStop(1, 'rgb(0 0 0 / 1)');
        ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = fade; ctx.fillRect(0, high * 0.84, wide, high * 0.17);
        ctx.globalCompositeOperation = 'source-over';
    }
};

/** The shadow under a thing that stands on the ground. */
export function drawShadow(ctx, wide, high) {
    const soft = ctx.createRadialGradient(wide / 2, high / 2, 0, wide / 2, high / 2, wide / 2);
    soft.addColorStop(0, 'rgb(60 40 20 / 0.42)'); soft.addColorStop(0.6, 'rgb(60 40 20 / 0.2)'); soft.addColorStop(1, 'rgb(60 40 20 / 0)');
    ctx.save(); ctx.translate(0, high / 2); ctx.scale(1, high / wide); ctx.translate(0, -wide / 2);
    ctx.fillStyle = soft; ctx.fillRect(0, 0, wide, wide);
    ctx.restore();
}

/** The cross of ink where a finger sent the doodles. */
export function drawMark(ctx, wide, high, inks) {
    const u = wide / 100;
    stroke(ctx, [[u * 26, high * 0.3], [u * 74, high * 0.7]], u * 6, inks.ink);
    stroke(ctx, [[u * 74, high * 0.3], [u * 26, high * 0.7]], u * 6, inks.ink);
    ctx.lineWidth = u * 3; ctx.stroke(disc(wide / 2, high / 2, u * 44, high / wide));
}
