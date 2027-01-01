// The court yard as a scene in depth: the ground, the houses, trees and the far sea as standing sheets; the folk on their
// spots and the three doodles who walk where a finger sends them are bodies in space. What stands where is data (src/data/yard.js).
import { FOLK } from '../data/court.js';
import { BUILDS, FOLK_LOOKS, TAG, UNIT } from '../data/looks.js';
import { ORDER, PARTY } from '../data/party.js';
import { BOUNDS, CROSSING, EYE, GROUND, PROPS, SITES, START } from '../data/yard.js';
import { formOf, partsOf } from '../form/body.js';
import { jointsOf, turnsOf } from '../form/pose.js';
import { drawArt, loadArt, painted } from '../ink/art.js';
import { drawFace, WEAVES } from '../ink/face.js';
import { drawSwan, drawTag } from '../ink/folk.js';
import { drawGround } from '../ink/ground.js';
import { inksOf } from '../ink/pen.js';
import { drawMark, drawShadow, SCENERY } from '../ink/scenery.js';
import { seeded } from '../random.js';
import { createStage } from '../stage/stage.js';
import { beside, inRow, toward, within } from '../stage/walk.js';

const WALK = 3.6, STROLL = 2.2, GAP = 1.05, STRIDE = 5.2; // metres a second for doodles and folk; metres between doodles; how fast legs swing by the metre
const LAYER = { ground: -10, shadow: -5, mark: -4 };
const MARK_S = 0.9, SWAY = { far: 0.3, pace: 0.45 };
// A doodle that stands turns a little towards the eye (TOWARD), the folk of the court much more (FRONT), and a head a little
// more still; it turns at TURN radians a second-ish; a cape lifts when it walks.
const TOWARD = 0.5, FRONT = 1.2, HEAD = 0.6, TURN = 9, CAPE = [0.14, 0.1], EYE_AT = Math.PI / 2;
const nearest = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const between = (value, [from, to]) => Math.min(to, Math.max(from, value));

/** where: { id: place } of the folk; outfits: { doodle: what it has on }; red: is there red in the world; onTouch({ kind: 'person' | 'place', id } | { kind: 'ground', at }) */
export function createYard(canvas, { where, outfits, red, onTouch }) {
    const stage = createStage(canvas, { across: EYE.across }), coloured = [];
    let inks = inksOf(red), worn = outfits, reddened = red, open = true;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /** A sheet painted with the colours on the desk: painted again when the red comes back. */
    function standing(spec, draw, touch = null) {
        const one = stage.sheet({ ...spec, draw, touch });
        coloured.push(one);
        one.paint(inks);
        return one;
    }
    function shadow(wide) {
        const one = stage.sheet({ wide, high: wide * 0.34, px: 24, lying: true, order: LAYER.shadow, draw: drawShadow });
        one.paint();
        return one;
    }

    const toPixel = ([x, z]) => [(x - GROUND.at[0] + GROUND.wide / 2) * GROUND.px, (z - GROUND.at[1] + GROUND.deep / 2) * GROUND.px];
    const ways = [...Object.values(SITES).map(({ spot }) => [CROSSING, spot]), [CROSSING, START]];
    standing({ wide: GROUND.wide, high: GROUND.deep, px: GROUND.px, lying: true, order: LAYER.ground },
        (ctx, wide, high, colours) => drawGround(ctx, wide, high, colours, seeded('ground'), { px: toPixel, ways, round: SITES.well.at, metre: GROUND.px })).put(GROUND.at);

    const things = [...Object.entries(SITES).map(([place, site]) => ({ ...site, touch: { kind: 'place', id: place } })), ...PROPS];
    // A thing is its painted picture where there is one (art), and its drawing until that is there.
    const pictured = things.map((thing, n) => {
        const one = standing(thing, (ctx, wide, high, colours) => (painted(thing.art) ? drawArt(ctx, wide, high, thing.art, reddened, thing.fade)
            : SCENERY[thing.draw](ctx, wide, high, colours, seeded(`${thing.draw}-${n}`))), thing.touch);
        one.put(thing.at);
        if (thing.flip) one.face(-1);
        if (thing.shadow) shadow(thing.shadow).put(thing.at, 0.01);
        return thing.art ? one : null;
    }).filter(Boolean);
    loadArt().then(() => { if (open) for (const one of pictured) one.paint(inks); });

    /** A figure's parts as the stage wants them: colours of the desk, the face and the weave as small pictures. */
    const solid = (parts) => parts.map((part) => ({
        ...part, color: inks[part.ink], tile: WEAVES[part.weave] ?? null,
        texture: part.face ? (ctx, wide, high) => drawFace(ctx, wide, high, part.face, inks[part.ink], inks) : null
    }));
    /** Somebody who walks as a body: parts(): what it is made of right now; front: how far it turns to the eye when it stands.
     *  stale: it must be made again (new colours, new clothes). */
    const walker = (build, tall, parts, front, touch = null) => ({
        build, parts, front, figure: stage.figure({ joints: jointsOf(build), scale: UNIT * tall, touch }), phase: 0, side: 1, yaw: front, walks: false, stale: true
    });

    const folk = Object.fromEntries(Object.keys(FOLK).map((id) => {
        const look = FOLK_LOOKS[id], touch = { kind: 'person', id };
        const body = look.build ? { ...walker(look.build, look.tall, () => formOf(look.build, look.garb), FRONT, touch), side: -1, yaw: Math.PI - FRONT }
            : { sheet: standing(look.sheet, drawSwan, touch) };
        return [id, {
            ...body, shade: shadow(look.build ? 1.5 : 1), at: [0, 0], goal: [0, 0],
            tag: standing(TAG, (ctx, wide, high, colours) => drawTag(ctx, wide, high, look.tag, colours, FOLK[id].speaks), touch),
            tops: look.tops ?? (look.build.head[3] - look.build.head[1] + 8) * UNIT * look.tall
        }];
    }));
    /** Everybody goes to their place; walk false: they are there at once. */
    function place(now, walk) {
        const there = {};
        for (const id of Object.keys(FOLK)) {
            there[now[id]] = (there[now[id]] ?? -1) + 1;
            folk[id].goal = beside(SITES[now[id]].spot, there[now[id]]);
            if (!walk) folk[id].at = folk[id].goal;
        }
    }
    place(where, false);

    const party = ORDER.map((id, n) => ({
        ...walker(BUILDS[id], PARTY[id].tall, () => partsOf(BUILDS[id], worn[id]), TOWARD), id, shade: shadow(id === 'blot' ? 0.9 : 1.1),
        at: [START[0] - n * GAP, START[1] + n * 0.3]
    }));
    const mark = stage.sheet({ wide: 0.9, high: 0.6, px: 64, lying: true, order: LAYER.mark, draw: drawMark });
    mark.paint(inks);
    mark.fade(0);

    let goal = null, facing = null, arrived = null, marked = 0, eye = [between(START[0] * EYE.along[0], EYE.x), between(START[1] * EYE.along[1], EYE.z)];

    function step(one, [x, z], passed) {
        const far = Math.hypot(x - one.at[0], z - one.at[1]);
        one.walks = far > 1e-4;
        let want = one.side > 0 ? one.front : Math.PI - one.front;
        if (one.walks) {
            one.phase += far * STRIDE;
            want = Math.atan2(z - one.at[1], x - one.at[0]);
            if (Math.abs(x - one.at[0]) > 0.002) one.side = Math.sign(x - one.at[0]);
            one.at = [x, z];
        }
        if (one.stale) one.figure.dress(solid(one.parts()), inks.ink);
        one.stale = false;
        one.yaw += nearest(want - one.yaw) * Math.min(1, passed * TURN);
        // The head looks a little towards the eye, unless that is behind its back.
        const aside = nearest(EYE_AT - one.yaw), pose = turnsOf(one.build, one.walks ? one.phase : 0);
        pose.turns.head = [0, Math.abs(aside) > 2.2 ? 0 : -Math.max(-HEAD, Math.min(HEAD, aside)), 0];
        pose.turns.back = [0, 0, one.walks ? -CAPE[0] - CAPE[1] * Math.sin(one.phase * 2) : 0];
        one.figure.pose(pose);
        one.figure.turn(one.yaw);
        one.figure.put(one.at);
        one.shade.put(one.at, 0.01);
    }

    stage.run((passed, time) => {
        const [lead] = party;
        if (goal) {
            const [x, z, there] = toward(lead.at, goal, WALK * passed);
            step(lead, [x, z], passed);
            if (there) { goal = null; lead.side = facing ?? lead.side; arrived?.(true); arrived = null; }
        } else step(lead, lead.at, passed);
        for (let n = 1; n < party.length; n++) {
            step(party[n], toward(party[n].at, inRow(lead.at, lead.side, n, GAP), WALK * 1.15 * passed), passed);
            if (!party[n].walks) party[n].side = lead.side; // whoever has arrived looks where the first one looks
        }
        for (const one of Object.values(folk)) {
            const [x, z, there] = toward(one.at, one.goal, STROLL * passed);
            if (one.figure) {
                step(one, [x, z], passed);
                if (there) one.side = -1; // who stands looks to where the doodles come to talk
            } else {
                if (Math.abs(x - one.at[0]) > 0.002) one.sheet.face(Math.sign(x - one.at[0]));
                one.at = [x, z];
                one.sheet.put(one.at, there ? 0 : Math.abs(Math.sin(time * 9)) * 0.09);
                one.shade.put(one.at, 0.01);
            }
            one.tag.put(one.at, one.tops + TAG.over);
        }
        marked = Math.max(0, marked - passed);
        mark.fade(marked / MARK_S);
        const want = [between(lead.at[0] * EYE.along[0], EYE.x), between(lead.at[1] * EYE.along[1], EYE.z)], ease = Math.min(1, passed * 2.4);
        eye = [eye[0] + (want[0] - eye[0]) * ease, eye[1] + (want[1] - eye[1]) * ease];
        const sway = still ? 0 : Math.sin(time * SWAY.pace) * SWAY.far;
        // A tall window sees far more above and below: the eye looks higher then, so the yard fills the picture and not the grass before it.
        const lift = Math.max(0, stage.opening() - EYE.level) * EYE.rise;
        stage.look([eye[0] + sway, EYE.high, eye[1] + EYE.back], [eye[0], EYE.down + lift, eye[1] - EYE.ahead]);
    });

    canvas.addEventListener('click', (event) => {
        const hit = stage.under(event.clientX, event.clientY);
        if (hit) onTouch(hit.touch ?? { kind: 'ground', at: within(hit.ground, BOUNDS) });
    });

    return {
        place,
        /** Sends the doodles to a spot. looks: which way they look when they are there (1 right, -1 left), or as they came.
         *  -> a promise: true when they are there, false when they were sent elsewhere first. */
        walkTo(at, looks = null) {
            arrived?.(false);
            goal = within(at, BOUNDS);
            facing = looks;
            mark.put(goal, 0.02);
            marked = MARK_S;
            return new Promise((done) => { arrived = done; });
        },
        /** Where the doodles stand to talk to somebody (to their left, looking at them) or to look at a place (to the right of the
         *  spot where its folk stand, looking back at it): always a little nearer to the eye, and covering nobody. */
        before({ kind, id }) {
            const [x, z] = kind === 'person' ? folk[id].goal : SITES[id].spot;
            return kind === 'person' ? [x - 1.5, z + 0.7] : [x + 1.2, z + 1.9];
        },
        /** The red comes back into the world, or leaves it. */
        setRed(now) {
            inks = inksOf(now);
            reddened = now;
            for (const one of coloured) one.paint(inks);
            for (const one of [...party, ...Object.values(folk)]) one.stale = true;
            mark.paint(inks);
        },
        /** The doodles have changed clothes. */
        dress(now) {
            worn = now;
            for (const one of party) one.stale = true;
        },
        close() { open = false; stage.close(); }
    };
}
