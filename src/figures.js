// For looking at the figures (open the game with ?figures; &pale for the world without red; &turn=2.4 to see them from
// another side; &show=peoples, cast or wardrobe for one part only; &pick=2-5 for some of them only, seen from near;
// &eye=0,1.5,12 for where the eye is; &shut with their eyes shut).
// From the front row to the back:
//   peoples   every people in its range of skin and hair, in plain clothes
//   cast      the party and the folk of the court, standing and in a step
//   wardrobe  each of the party bare, in every thing of the wardrobe, and in a few whole outfits
import { BUILDS, FOLK_LOOKS, UNIT } from './data/looks.js';
import { ORDER } from './data/party.js';
import { PEOPLES } from './data/peoples.js';
import { OUTFITS, SLOTS, WEARABLES } from './data/wearables.js';
import { formOf, gowned, partsOf } from './form/body.js';
import { DRAPE } from './form/drape.js';
import { GOWNED, jointsOf, movedOf } from './form/pose.js';
import { solidOf } from './ink/face.js';
import { inksOf } from './ink/pen.js';
import { createStage } from './stage/stage.js';

const SETS = [
    { head: 'kettle', back: 'feast', armour: 'plate', body: 'surcoat' },
    { head: 'pot', back: 'cloak', armour: 'mail', body: 'tunic' },
    { head: 'hood', back: 'warden', armour: null, body: 'livery' },
    { head: 'coif', back: 'cape', armour: 'jack', body: 'gown' }
];
const GAP = 1.5, ROW = 4.2, LINE = 10;
const CUTS = ['short', 'long', 'bun', 'curls'], EYES = ['brown', 'blue', 'green', 'grey'], PLAIN = ['tunic', 'gown', 'surcoat', 'sack', 'livery'];

/** Every people, each of its skins once, with hair and clothes that change from one to the next. */
function peoples() {
    return Object.entries(PEOPLES).flatMap(([people, { build, skins, hairs }]) => skins.map((skin, n) => {
        const body = { ...build, people, skin, shoe: 'dark', hose: n % 2 ? 'grey' : 'dark', holds: {}, hair: { ink: hairs[n % hairs.length], cut: people === 'orc' ? (n % 2 ? 'short' : 'tuft') : CUTS[(n + people.length) % CUTS.length], fringe: n % 2 === 0 },
            beard: people === 'dwarf' ? { ink: hairs[n % hairs.length], cut: 'long' } : null, face: { eyes: people === 'orc' ? 'ochre' : EYES[(n + people.length) % EYES.length], brows: ['flat', 'stern', 'soft'][n % 3], lashes: n % 2 === 1 } };
        return [body, formOf(body, [WEARABLES[PLAIN[(n + people.length) % PLAIN.length]]]), 0];
    }));
}

function cast() {
    const folk = Object.values(FOLK_LOOKS).filter((look) => look.build);
    return [0, 1.2].flatMap((phase) => [...ORDER.map((id) => [BUILDS[id], partsOf(BUILDS[id], OUTFITS[id]), phase]), ...folk.map((look) => [look.build, formOf(look.build, look.garb), phase])]);
}

function wardrobe() {
    const bare = Object.fromEntries(SLOTS.map((slot) => [slot, null]));
    return ORDER.flatMap((id) => [bare, ...Object.entries(WEARABLES).map(([key, item]) => ({ ...bare, [item.slot]: key })), ...SETS].map((outfit) => [BUILDS[id], partsOf(BUILDS[id], outfit), 0]));
}

/** red: is there red in the world; turn: how far they are turned away from looking to the right, in radians; show: one part only, or null. */
export function showFigures(app, red, turn, show) {
    const shut = new URLSearchParams(location.search).has('shut');
    DRAPE.shoulders = new URLSearchParams(location.search).has('mantle'); // to compare: a cape that lies over the shoulder pieces of an armour
    const pick = new URLSearchParams(location.search).get('pick')?.split('-').map(Number), inks = inksOf(red), rows = Object.entries({ peoples, cast, wardrobe }).filter(([name]) => !show || show === name);
    app.innerHTML = '<main class="figures page"><canvas></canvas></main>';
    const stage = createStage(app.querySelector('canvas'), { across: 58, least: 40, most: 80 });
    let z = 0;
    for (const [, figures] of rows) {
        const all = pick ? figures().slice(pick[0], pick[1] + 1) : figures();
        all.forEach(([build, parts, phase], n) => {
            const figure = stage.figure({ joints: jointsOf(build), scale: UNIT * build.tall }), pose = movedOf(build, phase ? 'walk' : 'idle', phase ? phase / 6.283 + n * 0.13 : n * 0.21, gowned(parts) ? GOWNED : 1), line = Math.min(LINE, all.length - Math.floor(n / LINE) * LINE);
            figure.dress(solidOf(parts, inks));
            pose.turns.back = [0, 0, phase ? -0.2 : 0];
            figure.pose(pose);
            if (shut) figure.blink(true);
            figure.turn(turn);
            figure.put([(n % LINE - (line - 1) / 2) * GAP, z - Math.floor(n / LINE) * ROW]);
        });
        z -= Math.ceil(all.length / LINE) * ROW + 1;
    }
    const deep = -z;
    const eyeAt = new URLSearchParams(location.search).get('eye')?.split(',').map(Number);
    if (eyeAt) stage.look(eyeAt, [0, 0.82, 0]);
    else if (pick) stage.look([0, 1.5, 2.4 + (pick[1] - pick[0]) * 1.1], [0, 0.82, 0]);
    else stage.look([0, 5 + deep * 0.55, 15 + deep * 0.3], [0, 0.6, -deep * 0.25]);
    stage.run(() => {});
}
