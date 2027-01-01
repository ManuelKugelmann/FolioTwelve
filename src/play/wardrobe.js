// The wardrobe: a page over the book where each doodle is dressed, slot by slot. It only asks for a change
// (onWear) and shows the outfits it is given back; its sizes are fixed, whatever the things are called.
import { ORDER, PARTY } from '../data/party.js';
import { SLOTS, WEARABLES } from '../data/wearables.js';
import { WARDROBE } from '../data/words.js';
import { drawStick } from '../ink/stick.js';

const WIDE = 216, HIGH = 252; // the pictures of the doodles, in pixels of their canvas

/** outfits: { doodle: { slot: thing or null } }; inks: the colours on the desk; onWear(who, slot, item) -> the outfits after that. */
export function openWardrobe(section, { outfits, inks, onWear }) {
    const page = document.createElement('div');
    page.className = 'overlay page wardrobe';
    page.innerHTML = `<h2></h2><div class="wearers"></div><div class="slots"></div><p class="hint"></p>
        <button class="choice close"><span class="pilcrow">¶</span><span class="label"></span></button>`;
    page.querySelector('h2').textContent = WARDROBE.title;
    page.querySelector('.hint').textContent = WARDROBE.hint;
    page.querySelector('.label').textContent = WARDROBE.close;
    let worn = outfits, who = ORDER[0];

    const wearers = Object.fromEntries(ORDER.map((id) => {
        const button = document.createElement('button'), canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH });
        button.className = 'wearer';
        button.append(canvas, Object.assign(document.createElement('span'), { textContent: PARTY[id].name }));
        button.addEventListener('click', () => { who = id; show(); });
        page.querySelector('.wearers').append(button);
        return [id, { button, ctx: canvas.getContext('2d') }];
    }));
    const rows = Object.fromEntries(SLOTS.map((slot) => {
        const row = document.createElement('div'), things = [null, ...Object.keys(WEARABLES).filter((key) => WEARABLES[key].slot === slot)];
        row.className = 'slot';
        row.innerHTML = '<span class="slot-name"></span><button class="turn" data-way="-1" aria-label="the one before">‹</button><span class="thing"><b></b><small></small></span><button class="turn" data-way="1" aria-label="the next one">›</button>';
        row.querySelector('.slot-name').textContent = WARDROBE.slots[slot];
        for (const turn of row.querySelectorAll('.turn')) turn.addEventListener('click', () => {
            const next = things[(things.indexOf(worn[who][slot]) + Number(turn.dataset.way) + things.length) % things.length];
            worn = onWear(who, slot, next);
            show();
        });
        page.querySelector('.slots').append(row);
        return [slot, row];
    }));

    function show() {
        for (const id of ORDER) {
            const { button, ctx } = wearers[id];
            button.classList.toggle('chosen', id === who);
            ctx.clearRect(0, 0, WIDE, HIGH);
            drawStick(ctx, WIDE, HIGH, id, inks, 0, worn[id]);
        }
        for (const slot of SLOTS) {
            const item = WEARABLES[worn[who][slot]];
            rows[slot].querySelector('b').textContent = item ? item.name : WARDROBE.none;
            rows[slot].querySelector('small').textContent = item ? (item.traits.map((trait) => WARDROBE.traits[trait]).join(', ') || WARDROBE.plain) : '';
        }
    }

    page.querySelector('.close').addEventListener('click', () => page.remove());
    section.append(page);
    show();
}
