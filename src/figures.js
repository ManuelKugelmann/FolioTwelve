// A sheet for looking at the doodles (open the game with ?figures, add &pale for the world without red): each of them
// in the steps of its walk, bare, in every thing of the wardrobe, and in a few whole outfits. The frame around each is
// the edge of the sheet it is drawn on in the yard: nothing may be cut off by it.
import { STICK_SHEET } from './data/looks.js';
import { ORDER, PARTY } from './data/party.js';
import { OUTFITS, SLOTS, WEARABLES } from './data/wearables.js';
import { inksOf } from './ink/pen.js';
import { drawStick } from './ink/stick.js';

const STEPS = [0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6];
const SETS = {
    'in iron': { head: 'kettle', back: 'feast', armour: 'plate', body: 'surcoat' },
    'in mail': { head: 'pot', back: 'cloak', armour: 'mail', body: 'tunic' },
    'on pilgrimage': { head: 'hood', back: 'pilgrim', armour: null, body: 'habit' },
    'well read': { head: 'coif', back: 'cape', armour: 'jack', body: 'gown' }
};

export function showFigures(app, red) {
    const inks = inksOf(red), wide = STICK_SHEET.wide * STICK_SHEET.px, high = STICK_SHEET.high * STICK_SHEET.px;
    const bare = Object.fromEntries(SLOTS.map((slot) => [slot, null]));
    app.innerHTML = '<main class="figures page"></main>';
    const sheet = app.firstElementChild;
    function show(label, id, phase, outfit) {
        const cell = document.createElement('figure'), canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high });
        drawStick(canvas.getContext('2d'), wide, high, id, inks, phase, outfit);
        cell.append(canvas, Object.assign(document.createElement('figcaption'), { textContent: label }));
        sheet.append(cell);
    }
    for (const id of ORDER) {
        show(PARTY[id].name, id, 0, OUTFITS[id]);
        for (const phase of STEPS) show(`step ${phase}`, id, phase, OUTFITS[id]);
        show('bare', id, 0, bare);
        show('bare, step', id, 1.6, bare);
        for (const [key, item] of Object.entries(WEARABLES)) show(item.name, id, 0, { ...bare, [item.slot]: key });
        for (const [label, outfit] of Object.entries(SETS)) { show(label, id, 0, outfit); show(`${label}, step`, id, 1.2, outfit); }
    }
}
