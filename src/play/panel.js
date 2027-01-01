// The text column of the page: the hour and the candle-marks, the lines as they are written, and what can be done next.
// Its sizes are fixed: nothing moves because a text or a number changed.
import { MARKS } from '../data/court.js';
import { PARTY, SKILLS } from '../data/party.js';

const LETTER_MS = 22, LETTERS = 2, REST_MS = 420, KEPT = 8;

/** A throw as it is written: every die as it fell (one that was thrown again and added or taken off has its sign), what
 *  the doer adds, what the dress does, what it comes to and what it had to reach. */
function rollNode({ by, skill, throws, rolled, bonus, dress, total, needs, ok }) {
    const row = document.createElement('span');
    row.className = `roll ${ok ? 'made' : 'missed'}`;
    row.innerHTML = `<b class="who"></b> <span class="skill"></span> ${throws.map((die, n) => `<i class="die">${n ? (rolled > throws[0] ? '+' : '−') : ''}${die}</i>`).join('')} ${bonus < 0 ? '−' : '+'}${Math.abs(bonus)}${dress.much ? ` <span class="dress">${dress.much > 0 ? '+' : '−'}${Math.abs(dress.much)}</span>` : ''} = <b>${total}</b> <span class="needs">needs ${needs}</span> <b class="mark-of">${ok ? '✓' : '✗'}</b>`;
    row.querySelector('.who').textContent = PARTY[by].short;
    row.querySelector('.skill').textContent = SKILLS[skill].name;
    return row;
}

export function createPanel(node, { onTab }) {
    node.innerHTML = `
        <header class="panel-head">
            <span class="hour"></span><span class="marks" role="img"></span>
            <button class="tab" data-tab="diary">Diary</button><button class="tab" data-tab="dress">Dress</button><button class="tab" data-tab="accuse">Accuse</button>
        </header>
        <div class="lines" aria-live="polite"></div>
        <div class="choices"></div>`;
    const lines = node.querySelector('.lines'), choices = node.querySelector('.choices'), marks = node.querySelector('.marks');
    marks.replaceChildren(...Array.from({ length: MARKS }, () => Object.assign(document.createElement('i'), { className: 'mark' })));
    for (const tab of node.querySelectorAll('.tab')) tab.addEventListener('click', () => onTab(tab.dataset.tab));
    let hurried = false;
    node.addEventListener('click', ({ target }) => { if (!target.closest('button')) hurried = true; });
    const pause = (ms) => new Promise((done) => {
        const began = performance.now(), look = () => (hurried || performance.now() - began >= ms ? done() : setTimeout(look, 30));
        look();
    });

    async function write(line) {
        const row = document.createElement('p');
        row.className = `line voice-${line.voice}`;
        lines.append(row);
        while (lines.children.length > KEPT) lines.firstElementChild.remove();
        if (line.roll) { row.append(rollNode(line.roll)); await pause(REST_MS * 1.5); return; }
        if (line.who) row.append(Object.assign(document.createElement('b'), { className: 'who', textContent: line.who }), ' ');
        const done = document.createElement('span'), todo = Object.assign(document.createElement('span'), { className: 'todo', textContent: line.text });
        row.append(done, todo);
        for (let n = 0; n < line.text.length && !hurried; n += LETTERS) {
            done.textContent = line.text.slice(0, n); todo.textContent = line.text.slice(n);
            await new Promise((next) => { setTimeout(next, LETTER_MS); });
        }
        done.textContent = line.text; todo.textContent = '';
        await pause(REST_MS);
    }

    return {
        /** Whoever has read enough: what is being written stands there at once. */
        hurry() { hurried = true; },
        /** Writes lines one after the other, letter by letter; a tap beside the buttons writes the rest at once. */
        async say(all) {
            hurried = false;
            for (const line of all) await write(line);
        },
        /** options: [{ id, label, by, off }] -> a promise of the id that was tapped */
        choose(options) {
            return new Promise((done) => {
                choices.replaceChildren(...options.map(({ id, label, by, off }) => {
                    const button = document.createElement('button');
                    button.className = 'choice';
                    button.disabled = Boolean(off);
                    button.innerHTML = '<span class="pilcrow">¶</span><span class="label"><span class="what"></span><small></small></span>';
                    button.querySelector('.what').textContent = label;
                    button.querySelector('small').textContent = by ?? '';
                    button.addEventListener('click', () => { choices.replaceChildren(); done(id); });
                    return button;
                }));
            });
        },
        /** May the party change clothes or go to the Keeper right now? Not in the middle of something else. */
        free(now) { for (const tab of node.querySelectorAll('[data-tab="accuse"], [data-tab="dress"]')) tab.disabled = !now; },
        /** hour: its name; left: candle-marks still to burn */
        status({ hour, left }) {
            node.querySelector('.hour').textContent = hour;
            marks.setAttribute('aria-label', `${left} candle-marks left`);
            [...marks.children].forEach((mark, n) => mark.classList.toggle('spent', n >= left));
        }
    };
}
