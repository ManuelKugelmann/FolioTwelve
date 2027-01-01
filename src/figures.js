// For looking at the doodles (open the game with ?figures, add &pale for the world without red): each of them in the
// steps of its walk, bare, in every thing of the wardrobe, and in a few whole outfits. ?figures shows them drawn flat
// (as the wardrobe and the title page do), ?figures=solid as they stand in the yard, in space; add &turn=1.6 to see
// them from another side.
import { BUILDS, FOLK_LOOKS, STICK_SHEET, UNIT } from './data/looks.js';
import { ORDER, PARTY } from './data/party.js';
import { OUTFITS, SLOTS, WEARABLES } from './data/wearables.js';
import { inksOf } from './ink/pen.js';
import { formOf, partsOf } from './form/body.js';
import { jointsOf, turnsOf } from './form/pose.js';
import { drawFace, WEAVES } from './ink/face.js';
import { drawStick } from './ink/stick.js';

const STEPS = [0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6];
const SETS = {
    'in iron': { head: 'kettle', back: 'feast', armour: 'plate', body: 'surcoat' },
    'in mail': { head: 'pot', back: 'cloak', armour: 'mail', body: 'tunic' },
    'of the harbour watch': { head: 'hood', back: 'warden', armour: null, body: 'livery' },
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

/** The same row as bodies in space, each doodle a row; turn: how far they are turned away from looking to the right, in radians. */
export async function showSolid(app, red, turn) {
    const { createStage } = await import('./stage/stage.js');
    const inks = inksOf(red), bare = Object.fromEntries(SLOTS.map((slot) => [slot, null])), GAP = 1.25, ROW = 2.6;
    app.innerHTML = '<main class="figures-solid page"><canvas></canvas></main>';
    const stage = createStage(app.querySelector('canvas'), { across: 58, least: 40, most: 80 });
    const looks = (id) => [[OUTFITS[id], 0], [OUTFITS[id], 0.8], [OUTFITS[id], 2.4], [OUTFITS[id], 4], [bare, 0],
        ...Object.entries(WEARABLES).map(([key, item]) => [{ ...bare, [item.slot]: key }, 0]), ...Object.values(SETS).flatMap((outfit) => [[outfit, 0], [outfit, 1.2]])];
    const LINE = 15, wide = LINE * GAP;
    function stand(build, tall, parts, phase, [x, z]) {
        const figure = stage.figure({ joints: jointsOf(build), scale: UNIT * tall });
        figure.dress(parts.map((part) => ({
            ...part, color: inks[part.ink], tile: WEAVES[part.weave] ?? null,
            texture: part.face ? (ctx, across, high) => drawFace(ctx, across, high, part.face, inks[part.ink], inks) : null
        })), inks.ink);
        const pose = turnsOf(build, phase);
        pose.turns.back = [0, 0, phase ? -0.2 : 0];
        figure.pose(pose);
        figure.turn(turn);
        figure.put([x, z]);
    }
    ORDER.forEach((id, row) => looks(id).forEach(([outfit, phase], n) =>
        stand(BUILDS[id], PARTY[id].tall, partsOf(BUILDS[id], outfit), phase, [(n % LINE + 0.5) * GAP - wide / 2, -(row * 2 + Math.floor(n / LINE)) * ROW])));
    // The folk of the court stand in front of them, each once standing and once in a step.
    Object.values(FOLK_LOOKS).filter((look) => look.build).forEach((look, n) => [0, 1.2].forEach((phase, step) =>
        stand(look.build, look.tall, formOf(look.build, look.garb), phase, [(n * 2 + step + 0.5) * GAP * 1.5 - wide / 2, ROW])));
    stage.look([0, 10.5, 14.5], [0, 0.4, -ROW * 2]);
    stage.run(() => {});
}
