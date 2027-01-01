// The shell: the title page, and the open book behind it (loaded when it is opened: it brings the 3D library along).
import { skinUrl } from './ink/parchment.js';
import { load } from './save.js';
import { showTitle } from './title.js';
import { watchUpdates } from './update.js';

const app = document.querySelector('#app');
document.documentElement.style.setProperty('--skin', skinUrl());

/** A new chronicle: ?seed=… gives the same abbey again, for testing; otherwise the clock names it. */
const newSeed = () => new URLSearchParams(location.search).get('seed') ?? Date.now().toString(36);

function title() {
    document.body.classList.add('has-red');
    showTitle(app, { saved: load(), onOpen: open });
}

async function open(saved) {
    const { openPlay } = await import('./play/play.js');
    openPlay(app, { ...(saved ?? { seed: newSeed(), actions: [] }), onClose: title });
}

const asked = new URLSearchParams(location.search);
// ?figures, ?figures=solid: the doodles and their wardrobe on one sheet or in space, for looking at them.
if (asked.has('figures')) import('./figures.js').then(({ showFigures, showSolid }) => (asked.get('figures') === 'solid' ? showSolid(app, !asked.has('pale'), Number(asked.get('turn') ?? 0.5)) : showFigures(app, !asked.has('pale'))));
else title();
watchUpdates(() => !document.querySelector('.play'));
console.info(`Folio Twelve ${__VERSION__} (${__BUILD__})`);
