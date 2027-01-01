// The open book: the miniature of the yard above (or beside), the text column below, and the way through a game: walk,
// talk, search, accuse. It only sends actions to the rules (src/sim/game.js) and shows what comes back.
import { HOURS } from '../data/court.js';
import { ACCUSE, CHOICES, DIARY, diaryLine, greeting, HINT, INTRO, linesOf, opener, placeLine, RESUMED, suspectChoice, walksOff } from '../data/words.js';
import { inksOf } from '../ink/pen.js';
import { clear, store } from '../save.js';
import { act, marksLeft, replay } from '../sim/game.js';
import { SUSPECTS } from '../sim/world.js';
import { createPanel } from './panel.js';
import { openWardrobe } from './wardrobe.js';
import { createYard } from './yard.js';

/** seed, actions: the chronicle so far; onClose(): the book is shut. */
export function openPlay(app, { seed, actions, onClose }) {
    let game = replay(seed, actions), busy = true;
    /** busy: the party is in the middle of something; taps on the page wait, and so does the Keeper. */
    const occupy = (now) => { busy = now; panel.free(!now); };
    const done = [...actions], hasRed = () => Boolean(game.found || game.over?.right);
    app.innerHTML = '<section class="play"><div class="miniature"><canvas class="stage"></canvas></div><aside class="panel page"></aside></section>';
    const section = app.firstElementChild;
    const panel = createPanel(section.querySelector('.panel'), { onTab: (tab) => ({ diary: openDiary, dress: dressNow, accuse: accuseNow })[tab]() });
    const yard = createYard(section.querySelector('.stage'), { where: game.world.where, outfits: game.outfits, red: hasRed(), onTouch: touched });

    function show() {
        panel.status({ hour: HOURS[game.world.hour], left: marksLeft(game) });
        document.body.classList.toggle('has-red', hasRed());
    }

    /** Does one thing, keeps it, and tells what came of it. -> the events */
    async function perform(action) {
        if (action.type !== 'accuse') await panel.say([opener(action.type, game.seed, game.marks)]);
        const hadRed = hasRed(), { game: next, events } = act(game, action);
        game = next;
        done.push(action);
        if (game.over) clear(); else store({ seed, actions: done });
        if (events.some((event) => event.type === 'hour')) yard.place(game.world.where, true);
        if (hasRed() !== hadRed) yard.setRed(hasRed());
        show();
        await panel.say(linesOf(events, game, action.who ?? null));
        return events;
    }

    async function talk(who) {
        await panel.say([greeting(who)]);
        while (marksLeft(game) > 0) {
            const open = game.diary.some((entry) => entry.kind === 'said' && entry.speaker === who && !entry.verdict);
            const choice = await panel.choose([CHOICES.ask, CHOICES.watch, { ...CHOICES.cross, off: !open }, CHOICES.leave]);
            if (choice === 'leave') return;
            const events = await perform({ type: choice, who });
            if (events.some((event) => event.type === 'hour' && event.moves.some((move) => move.who === who))) { await panel.say([walksOff(who)]); return; }
        }
    }

    async function search(where) {
        await panel.say([placeLine(where)]);
        while (marksLeft(game) > 0 && game.found !== where) {
            if (await panel.choose([CHOICES.search, CHOICES.leave]) === 'leave') return;
            await perform({ type: 'search', where });
        }
    }

    /** forced: it is Sundown, there is no "not yet". -> true when the chronicle is closed */
    async function accuse(forced) {
        const who = await panel.choose([...SUSPECTS.map(suspectChoice), ...(forced ? [] : [CHOICES.notYet])]);
        if (who === 'leave') return false;
        await perform({ type: 'accuse', who });
        await panel.choose([CHOICES.again]);
        yard.close();
        document.body.classList.add('has-red');
        onClose();
        return true;
    }

    /** After anything: at Sundown the Keeper comes; otherwise the page waits for a finger. */
    async function settle() {
        if (marksLeft(game) === 0 && await accuse(true)) return;
        occupy(false);
    }

    async function touched(hit) {
        if (busy) { panel.hurry(); return; }
        if (section.querySelector('.overlay')) return;
        if (hit.kind === 'ground') { yard.walkTo(hit.at); return; }
        occupy(true);
        const stand = yard.before(hit);
        await yard.walkTo(stand.at, stand.face);
        await (hit.kind === 'person' ? talk(hit.id) : search(hit.id));
        await settle();
    }

    async function accuseNow() {
        if (busy || section.querySelector('.overlay')) return;
        occupy(true);
        await panel.say([ACCUSE]);
        if (!await accuse(false)) await settle();
    }

    /** One thing put on or taken off: it takes no time and says nothing; the party in the yard is drawn again. */
    function wear(who, slot, item) {
        const action = { type: 'wear', who, slot, item };
        game = act(game, action).game;
        // Trying things on one after the other: only the last one on a slot is worth keeping.
        const last = done.at(-1);
        if (last?.type === 'wear' && last.who === who && last.slot === slot) done.pop();
        done.push(action);
        store({ seed, actions: done });
        yard.dress(game.outfits);
        return game.outfits;
    }

    function dressNow() {
        if (busy || section.querySelector('.overlay')) return;
        openWardrobe(section, { outfits: game.outfits, inks: inksOf(hasRed()), onWear: wear });
    }

    function openDiary() {
        if (section.querySelector('.overlay')) return;
        const page = document.createElement('div');
        page.className = 'overlay page';
        page.innerHTML = '<h2></h2><ol class="diary"></ol><button class="choice close"><span class="pilcrow">¶</span><span class="label"></span></button>';
        page.querySelector('h2').textContent = DIARY.title;
        page.querySelector('.label').textContent = DIARY.close;
        const list = page.querySelector('.diary');
        if (!game.diary.length) list.append(Object.assign(document.createElement('li'), { className: 'none', textContent: DIARY.none }));
        for (const entry of game.diary) {
            const { text, note } = diaryLine(entry), item = Object.assign(document.createElement('li'), { textContent: text });
            if (note) item.append(Object.assign(document.createElement('em'), { textContent: note }));
            list.append(item);
        }
        page.querySelector('.close').addEventListener('click', () => page.remove());
        section.append(page);
    }

    show();
    occupy(true);
    (async () => {
        await panel.say([...(done.length ? [RESUMED] : INTRO), HINT]);
        await settle();
    })();
}
