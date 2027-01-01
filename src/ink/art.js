// The painted pictures of the game (public/art/, painted on this computer by scripts/paint/, listed in data/art.js):
// they are fetched once, and drawn onto sheets as the drawings of this folder are. Until a picture is there, and where
// it cannot be fetched, the drawing by code stands in its place (scenery.js).
//
// Without the pot of vermilion there is no red in the world: a picture is then drawn with its red gone a tired grey.
import { ART } from '../data/art.js';

const pictures = new Map(), pale = new Map();
let fetched = null;

/** Fetches all pictures; done when every one is there or has failed. */
export function loadArt() {
    fetched ??= Promise.all(Object.entries(ART).map(([name, { file }]) => new Promise((done) => {
        const picture = new Image();
        picture.onload = () => { pictures.set(name, picture); done(); };
        picture.onerror = () => { console.warn(`No picture ${file}: its drawing stays.`); done(); };
        picture.src = new URL(file, document.baseURI).href;
    })));
    return fetched;
}

/** Is this picture there to be drawn? */
export const painted = (name) => pictures.has(name);

const GREY = [163, 156, 140], step = (from, to, value) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** The picture with everything red in it gone grey: lighter where the red was light, darker where it was dark. */
function withoutRed(name) {
    if (pale.has(name)) return pale.get(name);
    const picture = pictures.get(name), copy = Object.assign(document.createElement('canvas'), { width: picture.naturalWidth, height: picture.naturalHeight });
    const ctx = copy.getContext('2d');
    ctx.drawImage(picture, 0, 0);
    const all = ctx.getImageData(0, 0, copy.width, copy.height), { data } = all;
    for (let n = 0; n < data.length; n += 4) {
        const r = data[n], g = data[n + 1], b = data[n + 2], over = r - Math.max(g, b);
        if (over < 20) continue;
        // Red and what leans to it (pink, terracotta), not the browns and oranges of wood and gold: those have far more green than blue in them.
        const much = step(20, 52, over) * step(0.16, 0.36, over / r) * (1 - step(0.26, 0.46, (g - b) / Math.max(1, r - b)));
        if (!much) continue;
        const light = 0.5 + 0.55 * (0.3 * r + 0.59 * g + 0.11 * b) / 120;
        data[n] = r + (Math.min(255, GREY[0] * light) - r) * much;
        data[n + 1] = g + (Math.min(255, GREY[1] * light) - g) * much;
        data[n + 2] = b + (Math.min(255, GREY[2] * light) - b) * much;
    }
    ctx.putImageData(all, 0, 0);
    pale.set(name, copy);
    return copy;
}

/** Draws a picture over the whole sheet. red: is there red in the world? fade: its lower edge runs out into the page (true), or over so small a share of its height (the sea, which water lies before). */
export function drawArt(ctx, wide, high, name, red, fade = false) {
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(red ? pictures.get(name) : withoutRed(name), 0, 0, wide, high);
    if (!fade) return;
    const share = fade === true ? 0.14 : fade, out = ctx.createLinearGradient(0, high * (1 - share), 0, high);
    out.addColorStop(0, 'rgb(0 0 0 / 0)'); out.addColorStop(1, 'rgb(0 0 0 / 1)');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = out; ctx.fillRect(0, high * (1 - share), wide, high * share + 1);
    ctx.globalCompositeOperation = 'source-over';
}
