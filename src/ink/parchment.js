// The skin everything is written and drawn on. Drawn by code: clouds in the skin, pores, and edges gone brown with age.
import { seeded } from '../random.js';

/** edge 0..1: how dark the edges have gone. */
export function drawParchment(ctx, wide, high, seed = 'skin', edge = 0.3) {
    const rng = seeded(seed);
    ctx.fillStyle = '#ead9b2';
    ctx.fillRect(0, 0, wide, high);
    for (let n = 0; n < 60; n++) {
        const x = rng() * wide, y = rng() * high, r = (0.06 + rng() * 0.22) * Math.max(wide, high), cloud = ctx.createRadialGradient(x, y, 0, x, y, r), dark = rng() < 0.5;
        cloud.addColorStop(0, dark ? 'rgb(150 112 60 / 0.06)' : 'rgb(255 250 232 / 0.1)');
        cloud.addColorStop(1, 'rgb(150 112 60 / 0)');
        ctx.fillStyle = cloud;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let n = 0; n < wide * high / 300; n++) {
        ctx.fillStyle = `rgb(110 80 44 / ${(0.05 + rng() * 0.13).toFixed(2)})`;
        ctx.fillRect(rng() * wide, rng() * high, 0.6 + rng() * 0.9, 0.6 + rng() * 0.9);
    }
    if (!edge) return;
    const rim = ctx.createRadialGradient(wide / 2, high / 2, Math.min(wide, high) * 0.4, wide / 2, high / 2, Math.hypot(wide, high) * 0.56);
    rim.addColorStop(0, 'rgb(120 78 34 / 0)');
    rim.addColorStop(1, `rgb(120 78 34 / ${edge})`);
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, wide, high);
}

/** The skin as a picture for the pages of the interface (style.css takes it as --skin). */
export function skinUrl(size = 640) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    drawParchment(canvas.getContext('2d'), size, size, 'page', 0.34);
    return `url(${canvas.toDataURL('image/jpeg', 0.82)})`;
}
