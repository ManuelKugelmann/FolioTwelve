// The title page: an illuminated leaf with the three doodles standing on its lower rule.
import { ORDER } from './data/party.js';
import { drawBorder } from './ink/border.js';
import { inksOf } from './ink/pen.js';
import { drawStick } from './ink/stick.js';
import { seeded } from './random.js';

const MOST_PIXELS = 2;

function drawArt(canvas) {
    const wide = canvas.clientWidth, high = canvas.clientHeight, ratio = Math.min(window.devicePixelRatio || 1, MOST_PIXELS);
    if (!wide || !high) return;
    canvas.width = Math.round(wide * ratio); canvas.height = Math.round(high * ratio);
    const ctx = canvas.getContext('2d'), inks = inksOf(true);
    ctx.scale(ratio, ratio);
    const edge = drawBorder(ctx, wide, high, inks, seeded('border')), tall = Math.min(high * 0.2, wide * 0.3, 190), across = tall * 0.8;
    ORDER.forEach((id, n) => {
        const figure = document.createElement('canvas');
        figure.width = Math.round(across * ratio); figure.height = Math.round(tall * ratio);
        drawStick(figure.getContext('2d'), figure.width, figure.height, id, inks, 0);
        ctx.drawImage(figure, wide / 2 + (n - 1) * across * 0.95 - across / 2, high - edge - tall + 6 / ratio, across, tall); // their feet stand 6 pixels over the lower edge of their sheet
    });
}

/** saved: a chronicle that was begun, or null; onOpen(saved or null): the book is opened */
export function showTitle(app, { saved, onOpen }) {
    app.innerHTML = `
        <section class="title page">
            <canvas class="title-art"></canvas>
            <div class="title-text">
                <p class="folio">fol. xii</p>
                <h1><span class="initial">F</span>olio Twelve</h1>
                <p class="sub">A chronicle kept in the margins</p>
                <p class="blurb">The red ink is gone. At Vespers the abbot scrapes the unfinished pages clean, margins first. Three doodles have nine candle-marks to find out who took it.</p>
                <div class="title-buttons"></div>
                <p class="build">Draft ${__VERSION__} · ${__BUILD__}</p>
            </div>
        </section>`;
    const canvas = app.querySelector('.title-art'), buttons = app.querySelector('.title-buttons');
    const watch = new ResizeObserver(() => drawArt(canvas));
    watch.observe(canvas);
    const button = (label, chronicle) => {
        const one = document.createElement('button');
        one.className = 'choice';
        one.innerHTML = '<span class="pilcrow">¶</span><span class="label"></span>';
        one.querySelector('.label').textContent = label;
        one.addEventListener('click', () => { for (const each of buttons.children) each.disabled = true; watch.disconnect(); onOpen(chronicle); });
        buttons.append(one);
    };
    if (saved) button('Go on with the chronicle', saved);
    button(saved ? 'Begin a new page' : 'Open the book', null);
}
