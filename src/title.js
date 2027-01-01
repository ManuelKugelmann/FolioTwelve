// The title page: an illuminated leaf with the six companions standing on its lower rule. They are bodies in
// space: they come a moment later, with the 3D library (src/play/cast.js).
import { TITLE } from './data/words.js';
import { drawBorder } from './ink/border.js';
import { inksOf } from './ink/pen.js';
import { seeded } from './random.js';

const MOST_PIXELS = 2;

/** Draws the leaf and says where the party stands: { edge: pixels from the lower rim to the rule, tall: how high their window is } */
function drawArt(canvas) {
    const wide = canvas.clientWidth, high = canvas.clientHeight, ratio = Math.min(window.devicePixelRatio || 1, MOST_PIXELS);
    if (!wide || !high) return null;
    canvas.width = Math.round(wide * ratio); canvas.height = Math.round(high * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    return { edge: drawBorder(ctx, wide, high, inksOf(true), seeded('border')), tall: Math.min(high * 0.22, wide * 0.3, 200) };
}

/** saved: a chronicle that was begun, or null; onOpen(saved or null): the book is opened */
export function showTitle(app, { saved, onOpen }) {
    app.innerHTML = `
        <section class="title page">
            <canvas class="title-art"></canvas>
            <canvas class="title-cast"></canvas>
            <div class="title-text">
                <p class="folio">${TITLE.folio}</p>
                <h1><span class="initial">F</span>olio Twelve</h1>
                <p class="sub">${TITLE.sub}</p>
                <p class="blurb">${TITLE.blurb}</p>
                <div class="title-buttons"></div>
                <p class="build">Draft ${__VERSION__} · ${__BUILD__}</p>
            </div>
        </section>`;
    const canvas = app.querySelector('.title-art'), stand = app.querySelector('.title-cast'), buttons = app.querySelector('.title-buttons');
    const watch = new ResizeObserver(() => {
        const place = drawArt(canvas);
        if (place) Object.assign(stand.style, { bottom: `${place.edge - 2}px`, height: `${place.tall}px`, width: `${place.tall * 2.8}px` }); // six stand side by side
    });
    watch.observe(canvas);
    let cast = null, open = true;
    Promise.all([import('./play/cast.js'), import('./data/looks.js'), import('./data/party.js'), import('./data/wearables.js'), import('./form/body.js')])
        .then(([{ createCast }, { BUILDS }, { ORDER }, { OUTFITS }, { partsOf }]) => {
            if (!open) return;
            cast = createCast(stand, ORDER.map((id) => BUILDS[id]));
            ORDER.forEach((id, n) => cast.dress(n, partsOf(BUILDS[id], OUTFITS[id]), inksOf(true)));
        });
    const button = (label, chronicle) => {
        const one = document.createElement('button');
        one.className = 'choice';
        one.innerHTML = '<span class="pilcrow">¶</span><span class="label"></span>';
        one.querySelector('.label').textContent = label;
        one.addEventListener('click', () => { for (const each of buttons.children) each.disabled = true; watch.disconnect(); open = false; cast?.close(); onOpen(chronicle); });
        buttons.append(one);
    };
    if (saved) button(TITLE.resume, saved);
    button(saved ? TITLE.fresh : TITLE.open, null);
}
