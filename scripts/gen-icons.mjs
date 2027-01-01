// App icons for the installed game (192/512, plain + maskable). A painted icon in public/art/app-icon/ is taken as it is;
// without one the script draws a doodle on parchment itself, so the build never depends on an image file.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public');

function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
}

/** RGBA PNG; pixel(u, v) gives [r, g, b, a] for u, v in 0..1. */
function png(size, pixel) {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(size, 0);
    ihdr.writeUInt32BE(size, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    const raw = Buffer.alloc(size * (size * 4 + 1));
    let p = 0;
    for (let y = 0; y < size; y++) {
        raw[p++] = 0; // filter: none
        for (let x = 0; x < size; x++) for (const c of pixel((x + 0.5) / size, (y + 0.5) / size)) raw[p++] = c;
    }
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** How far a point is from the stroke between two points. */
function toStroke(x, y, [ax, ay], [bx, by]) {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

const INK = [42, 28, 18, 255], RED = [184, 52, 31, 255], GOLD = [201, 154, 58, 255];
const LIMBS = [[[0.5, 0.42], [0.5, 0.64]], [[0.5, 0.64], [0.4, 0.82]], [[0.5, 0.64], [0.6, 0.82]], [[0.5, 0.48], [0.36, 0.56]], [[0.5, 0.48], [0.66, 0.4]]];

/** The drawn fallback: a stick figure in a red frame on parchment; pad = safe margin for maskable icons. */
function doodle(pad) {
    return (u, v) => {
        const x = (u - 0.5) / (1 - 2 * pad) + 0.5, y = (v - 0.5) / (1 - 2 * pad) + 0.5;
        const edge = Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5));
        if (edge > 0.5) return [61, 36, 23, 255]; // the binding around the page
        if (edge > 0.4 && edge < 0.435) return RED;
        if (edge > 0.45 && edge < 0.462) return GOLD;
        const head = Math.abs(Math.hypot(x - 0.5, y - 0.32) - 0.085);
        if (head < 0.022 || LIMBS.some(([a, b]) => toStroke(x, y, a, b) < 0.022)) return INK;
        const shade = 1 - 0.5 * Math.max(0, edge - 0.25);
        return [234 * shade, 217 * shade, 178 * shade, 255];
    };
}

const PAINTED = `${OUT}/art/app-icon`;

mkdirSync(OUT, { recursive: true });
for (const s of [192, 512]) {
    for (const [name, pad] of [[`pwa-${s}x${s}.png`, 0], [`maskable-${s}.png`, 0.14]]) {
        if (existsSync(`${PAINTED}/${name}`)) copyFileSync(`${PAINTED}/${name}`, `${OUT}/${name}`);
        else writeFileSync(`${OUT}/${name}`, png(s, doodle(pad)));
    }
}
console.log(existsSync(PAINTED) ? 'Icons: painted.' : 'Icons: drawn.');
