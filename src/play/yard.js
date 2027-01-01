// The court yard as a scene in depth: the ground, the houses, trees and the far sea as standing sheets; the folk on their
// spots and the party are bodies in space. The party walks on lanes (src/stage/lane.js): strips of ground with depth, as
// in a side-scroller, that may run any course; a finger sends them to a spot on a lane and they go there over the
// junctions, one behind the other. The eye goes along and looks a little the way they walk, so the lane runs into the
// picture and what lies ahead stands at the horizon. What stands where is data (src/data/yard.js).
import { FOLK } from '../data/court.js';
import { BUILDS, FOLK_LOOKS, TAG, UNIT } from '../data/looks.js';
import { ORDER } from '../data/party.js';
import { APRON, EYE, GROUND, LANES, PAVED, PROPS, SEA, SHORE, SITES, START } from '../data/yard.js';
import { formOf, gowned, partsOf } from '../form/body.js';
import { blinks, GOWNED, jointsOf, movedOf, roundOf } from '../form/pose.js';
import { drawArt, loadArt, painted } from '../ink/art.js';
import { solidOf } from '../ink/face.js';
import { drawSwan, drawTag } from '../ink/folk.js';
import { drawGround, drawSea } from '../ink/ground.js';
import { inksOf } from '../ink/pen.js';
import { drawMark, drawShadow, SCENERY } from '../ink/scenery.js';
import { seeded } from '../random.js';
import { createStage } from '../stage/stage.js';
import { createLanes } from '../stage/lane.js';
import { beside, toward } from '../stage/walk.js';

const WALK = 2.3, STROLL = 1.3, GAP = 1.2, HASTE = 1.3, TRAIL = 0.15, STAGGER = 0.5, REACH = 1.5;
// WALK, STROLL: metres a second for the party and the folk; GAP: metres between two of the party; HASTE: how much longer than the move's own a step may be;
// TRAIL: metres between the spots the first one leaves behind; STAGGER: metres who follows walks beside them; REACH: metres before somebody the party stops
const LAYER = { sea: -11, ground: -10, shadow: -5, mark: -4 };
const MARK_S = 0.9, SWAY = { far: 0.3, pace: 0.45 };
// One of the party who stands turns a little towards the eye (TOWARD), the folk of the court much more (FRONT), and a head a little
// more still; it turns at TURN radians a second-ish; a cape lifts when it walks.
const TOWARD = 0.5, FRONT = 1.2, TURN = 9, CAPE = [0.14, 0.1], WEST = Math.PI;
// A head turns to what its owner looks at: at most so far to a side and up or down, so fast; who is within NEARBY metres is looked at
// by the folk; a glance lasts GLANCE seconds and more.
const LOOK = { most: 1, up: 0.32, ease: 5 }, NEARBY = 4.5, GLANCE = 2.6, FACE_HIGH = 1.25;
const EASY = 2.5, SHUFFLE = 7; // units a foot that stands may be away from where the move has it before it shuffles after; how fast it does
const chance = (n, luck) => { const x = Math.sin(n * 12.9898 + luck * 78.233) * 43758.5453; return x - Math.floor(x); };
const nearest = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const bound = (value, most) => Math.min(most, Math.max(-most, value));

/** where: { id: place } of the folk; outfits: { who of the party: what they have on }; red: is there red in the world; onTouch({ kind: 'person' | 'place', id } | { kind: 'ground', at }) */
export function createYard(canvas, { where, outfits, red, onTouch }) {
    const stage = createStage(canvas, { across: EYE.across }), coloured = [], net = createLanes(LANES);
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
    // Worn ways over the flags of the terrace; the causeway is a road of its own.
    const ways = Object.entries(net.lanes).filter(([name]) => name !== 'causeway').map(([, { points, wide }]) => ({ points, wide }));
    // The causeway goes on over the water to the citadel, beyond where one can walk.
    const road = { points: [...net.lanes.causeway.points, PROPS.find((thing) => thing.art === 'castle').at], wide: net.lanes.causeway.wide };
    const north = GROUND.at[1] - GROUND.deep / 2, inSea = ([x, z]) => [(x - SEA.at[0] + SEA.wide / 2) * SEA.px, (z - SEA.at[1] + SEA.deep / 2) * SEA.px];
    standing({ wide: SEA.wide, high: SEA.deep, px: SEA.px, lying: true, order: LAYER.sea }, (ctx, wide, high) => drawSea(ctx, wide, high, seeded('sea'), { px: inSea, shore: SHORE, road, metre: SEA.px, north, shallow: GROUND.deep / 2, far: 24 })).put(SEA.at);
    standing({ wide: GROUND.wide, high: GROUND.deep, px: GROUND.px, lying: true, order: LAYER.ground },
        (ctx, wide, high, colours) => drawGround(ctx, wide, high, colours, seeded('ground'), { px: toPixel, ways, paved: PAVED, apron: APRON, shore: SHORE, road, round: SITES.well.at, metre: GROUND.px })).put(GROUND.at);

    const things = [...Object.entries(SITES).map(([place, site]) => ({ ...site, touch: { kind: 'place', id: place } })), ...PROPS];
    // A thing is its painted picture where there is one (art), and its drawing until that is there.
    const pictured = things.map((thing, n) => {
        const one = standing({ ...thing, cast: !thing.fade }, (ctx, wide, high, colours) => (painted(thing.art) ? drawArt(ctx, wide, high, thing.art, reddened, thing.fade)
            : SCENERY[thing.draw](ctx, wide, high, colours, seeded(`${thing.draw}-${n}`))), thing.touch);
        if (thing.at) one.put(thing.at);
        if (thing.flip) one.face(-1);
        return thing.art ? one : null;
    }).filter(Boolean);


    /** Somebody who walks as a body: parts(): what it is made of right now; front: how far it turns to the eye when it stands.
     *  stale: it must be made again (new colours, new clothes). */
    const walker = (build, parts, front, touch = null) => ({
        build, parts, front, figure: stage.figure({ joints: jointsOf(build), scale: UNIT * build.tall, touch }), round: 0, heading: 0, yaw: front, walks: false, stale: true,
        luck: seeded(`idle-${walkers++}`)(), stands: {}, look: [0, 0] // luck: when it blinks and glances; stands: where its feet stand on the ground; look: how its head is turned
    });
    let walkers = 0;

    const folk = Object.fromEntries(Object.keys(FOLK).map((id) => {
        const look = FOLK_LOOKS[id], touch = { kind: 'person', id };
        const body = look.build ? { ...walker(look.build, () => formOf(look.build, look.garb), FRONT, touch), heading: WEST, yaw: WEST - FRONT }
            : { sheet: standing({ ...look.sheet, cast: true, turns: true }, (ctx, wide, high, colours) => (painted(look.art) ? drawArt(ctx, wide, high, look.art, reddened) : drawSwan(ctx, wide, high, colours)), touch) };
        return [id, {
            ...body, shade: shadow(look.build ? 1.1 * look.build.tall : 0.8), at: [0, 0], goal: [0, 0],
            tag: standing({ ...TAG, turns: true }, (ctx, wide, high, colours) => drawTag(ctx, wide, high, look.tag, colours, FOLK[id].speaks), touch),
            tops: look.tops ?? (look.build.head[3] - look.build.head[1] + 8) * UNIT * look.build.tall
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
    loadArt().then(() => { if (open) for (const one of [...pictured, ...Object.values(folk).map((one) => one.sheet).filter(Boolean)]) one.paint(inks); });
    place(where, false);

    // The spots the first of the party has left behind, the newest first: who follows walks on them. Before anybody has
    // walked they lie back along the lane the party stands on.
    // ?start=lane,metres puts the party there when the book is opened: for looking at a far end of the yard.
    const asked = new URLSearchParams(location.search).get('start')?.split(','), BEGIN = asked && LANES.lanes[asked[0]] ? { lane: asked[0], far: Number(asked[1]) || 0, off: 0 } : START;
    const trail = Array.from({ length: Math.ceil(ORDER.length * GAP / TRAIL) + 2 }, (_, n) => net.spot({ ...BEGIN, far: BEGIN.far - n * TRAIL }));
    /** The spot `back` metres behind the first one, on the way they came, and which way that runs there. */
    function behind(back) {
        let left = back, from = party[0].at;
        for (const to of trail) {
            const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
            if (far >= left && far > 0) return { at: [from[0] + (to[0] - from[0]) * left / far, from[1] + (to[1] - from[1]) * left / far], along: [(from[0] - to[0]) / far, (from[1] - to[1]) / far] };
            left -= far;
            from = to;
        }
        return { at: from, along: [1, 0] };
    }
    const party = ORDER.map((id) => ({ ...walker(BUILDS[id], () => partsOf(BUILDS[id], worn[id]), TOWARD), id, shade: shadow(1.1 * BUILDS[id].tall), at: trail[0] }));
    party.forEach((one, n) => { if (n) one.at = behind(n * GAP).at; });
    const mark = stage.sheet({ wide: 0.9, high: 0.6, px: 64, lying: true, order: LAYER.mark, draw: drawMark });
    mark.paint(inks);
    mark.fade(0);

    // here: the place of the first one on the lanes; way: the route they are on and how far they have got; looks: which way they walk (or walked).
    let here = { ...BEGIN, way: 1 }, way = null, gone = 0, looks = net.frame(BEGIN.lane, BEGIN.far).along, faces = null, arrived = null, marked = 0;
    const eye = { at: net.spot(BEGIN), turn: 0, from: [0, 0, 0] };

    /** What somebody looks at, as a spot in space. Who walks looks where they go; the party looks at whom or what it has come to;
     *  the folk look at the party when it is near; otherwise a glance now and then: at the eye, at a companion, ahead. */
    function regard(one, time) {
        const ahead = [one.at[0] + Math.cos(one.heading) * 6, FACE_HIGH * one.build.tall, one.at[1] + Math.sin(one.heading) * 6], [lead] = party, mine = party.includes(one);
        if (one.walks) return ahead;
        if (mine && faces && !way) return [faces[0], FACE_HIGH, faces[1]];
        if (!mine && Math.hypot(lead.at[0] - one.at[0], lead.at[1] - one.at[1]) < NEARBY) return [lead.at[0], FACE_HIGH * lead.build.tall, lead.at[1]];
        const glance = Math.floor((time + one.luck * 11) / (GLANCE + one.luck * 2)), lot = chance(glance, one.luck);
        if (lot < 0.3) return eye.from;
        if (lot < 0.55 && mine) { const other = party[(party.indexOf(one) + 1 + glance) % party.length]; if (other !== one) return [other.at[0], FACE_HIGH * other.build.tall, other.at[1]]; }
        return ahead;
    }

    function step(one, [x, z], passed, time) {
        const far = Math.hypot(x - one.at[0], z - one.at[1]);
        one.walks = far > 1e-4;
        if (one.walks) {
            one.round += far / (roundOf(one.build, 'walk', UNIT * one.build.tall, one.gait) * HASTE);
            one.heading = Math.atan2(z - one.at[1], x - one.at[0]);
            one.at = [x, z];
        }
        if (one.stale) {
            const parts = one.parts();
            one.gait = gowned(parts) ? GOWNED : 1;
            one.figure.dress(solidOf(parts, inks));
        }
        one.stale = false;
        // Who stands turns a little towards the eye; a head a little more still, unless the eye is behind its back.
        const toEye = Math.atan2(eye.from[2] - one.at[1], eye.from[0] - one.at[0]);
        const want = one.walks ? one.heading : one.heading + bound(nearest(toEye - one.heading), one.front);
        one.yaw += nearest(want - one.yaw) * Math.min(1, passed * TURN);
        // A foot that stands stays where it stands on the ground, while the body goes on over it and turns.
        const unit = UNIT * one.build.tall, cos = Math.cos(one.yaw), sin = Math.sin(one.yaw), feet = {};
        for (const [side, at] of Object.entries(one.stands)) if (at) feet[side] = [((at[0] - one.at[0]) * cos + (at[1] - one.at[1]) * sin) / unit, (-(at[0] - one.at[0]) * sin + (at[1] - one.at[1]) * cos) / unit];
        const pose = one.walks ? movedOf(one.build, 'walk', one.round, one.gait, { feet }) : movedOf(one.build, 'idle', time / 2.5 + one.round + one.luck, 1, { feet });
        for (const side of ['Far', 'Near']) {
            const [x, , z] = pose.ankles[side], world = (fx, fz) => [one.at[0] + (fx * cos - fz * sin) * unit, one.at[1] + (fx * sin + fz * cos) * unit];
            if (!pose.down[side]) { one.stands[side] = null; continue; }
            one.stands[side] ??= world(x, z);
            // Where the body has turned or gone too far over a foot, the foot shuffles after it.
            const want = world(...pose.free[side]), at = one.stands[side], slack = Math.hypot(want[0] - at[0], want[1] - at[1]) / unit;
            if (slack > EASY) { const much = (1 - EASY / slack) * Math.min(1, passed * SHUFFLE); one.stands[side] = [at[0] + (want[0] - at[0]) * much, at[1] + (want[1] - at[1]) * much]; }
        }
        // Its head turns to what it looks at, as far as a head turns; and its eyes blink.
        const [lx, ly, lz] = regard(one, time), aside = nearest(Math.atan2(lz - one.at[1], lx - one.at[0]) - one.yaw), away = Math.hypot(lx - one.at[0], lz - one.at[1]);
        const turned = Math.abs(aside) > 2.1 ? [0, 0] : [-bound(aside, LOOK.most), bound(Math.atan2(ly - FACE_HIGH * one.build.tall, away), LOOK.up)], ease = Math.min(1, passed * LOOK.ease);
        one.look = [one.look[0] + (turned[0] - one.look[0]) * ease, one.look[1] + (turned[1] - one.look[1]) * ease];
        pose.turns.head = [0, one.look[0], one.look[1]];
        one.figure.blink(!still && blinks(time, one.luck));
        pose.turns.back = [0, 0, one.walks ? -CAPE[0] - CAPE[1] * Math.sin(one.round * 4 * Math.PI) : 0];
        one.figure.pose(pose);
        one.figure.turn(one.yaw);
        one.figure.put(one.at);
        one.shade.put(one.at, 0.01);
    }

    stage.run((passed, time) => {
        const [lead] = party;
        if (way) {
            gone += WALK * passed;
            here = net.along(way, gone);
            const { along } = net.frame(here.lane, here.far);
            looks = [along[0] * here.way, along[1] * here.way];
            step(lead, net.spot(here), passed, time);
            if (Math.hypot(lead.at[0] - trail[0][0], lead.at[1] - trail[0][1]) >= TRAIL) { trail.unshift(lead.at); trail.pop(); }
            if (here.done) {
                way = null;
                if (faces) lead.heading = Math.atan2(faces[1] - lead.at[1], faces[0] - lead.at[0]);
                arrived?.(true);
                arrived = null;
            }
        } else step(lead, lead.at, passed, time);
        for (let n = 1; n < party.length; n++) {
            // One behind the other on the way the first one came, by turns a little to its left and to its right.
            const { at, along } = behind(n * GAP), out = (n % 2 ? 1 : -1) * STAGGER;
            step(party[n], toward(party[n].at, [at[0] - along[1] * out, at[1] + along[0] * out], WALK * 1.15 * passed), passed, time);
            if (!party[n].walks) party[n].heading = lead.heading; // whoever has arrived looks where the first one looks
        }
        for (const one of Object.values(folk)) {
            const [x, z, there] = toward(one.at, one.goal, STROLL * passed);
            if (one.figure) {
                step(one, [x, z], passed, time);
                if (there) one.heading = WEST; // who stands looks to where the party comes to talk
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
        // The eye looks at a spot of the lane ahead of the party, from the south, turned a little the way they walk (more where the
        // lane runs north, into the picture), and never far from looking straight across the yard: the houses are flat and face it.
        const ahead = net.spot({ ...here, far: here.far + here.way * EYE.ahead * (way ? 1 : 0.4) });
        const turn = bound(looks[0] * (EYE.turn + (EYE.most - EYE.turn) * Math.min(1, 1.4 * Math.max(0, -looks[1]))), EYE.most);
        const [follow, swing] = EYE.ease.map((fast) => Math.min(1, passed * fast));
        eye.at = [eye.at[0] + (ahead[0] - eye.at[0]) * follow, eye.at[1] + (ahead[1] - eye.at[1]) * follow];
        eye.turn += (turn - eye.turn) * swing;
        const sway = still ? 0 : Math.sin(time * SWAY.pace) * SWAY.far, across = [Math.sin(eye.turn), -Math.cos(eye.turn)];
        // A tall window sees far more above and below: the eye looks higher then, so the yard fills the picture and not the ground before it.
        const lift = Math.max(0, stage.opening() - EYE.level) * EYE.rise;
        eye.from = [eye.at[0] - across[0] * EYE.back - across[1] * sway, EYE.high, eye.at[1] - across[1] * EYE.back + across[0] * sway];
        stage.look(eye.from, [eye.at[0] + across[0] * 3, EYE.down + lift, eye.at[1] + across[1] * 3]);
    });

    canvas.addEventListener('click', (event) => {
        const hit = stage.under(event.clientX, event.clientY);
        if (hit) onTouch(hit.touch ?? { kind: 'ground', at: hit.ground });
    });

    return {
        place,
        /** Sends the party to the place on the lanes that is nearest to a spot. face: a spot they look at when they are there, or as they came.
         *  -> a promise: true when they are there, false when they were sent elsewhere first. */
        walkTo(at, face = null) {
            arrived?.(false);
            const goal = net.nearest(at);
            way = net.route(here, goal);
            gone = 0;
            faces = face;
            mark.put(net.spot(goal), 0.02);
            marked = MARK_S;
            return new Promise((done) => { arrived = done; });
        },
        /** Where the party stands to talk to somebody or to look at a place: on the lane, a few steps before them on the way there,
         *  looking at them. -> { at, face } for walkTo */
        before({ kind, id }) {
            const face = kind === 'person' ? folk[id].goal : SITES[id].spot, goal = net.nearest(face), legs = net.route(here, goal).legs, last = legs.at(-1);
            const back = Math.sign(last.from - last.to) || -1, far = Math.min(net.lanes[goal.lane].long, Math.max(0, goal.far + back * REACH));
            return { at: net.spot({ lane: goal.lane, far, off: Math.min(net.lanes[goal.lane].wide / 2, goal.off + 0.9) }), face };
        },
        /** The red comes back into the world, or leaves it. */
        setRed(now) {
            inks = inksOf(now);
            reddened = now;
            for (const one of coloured) one.paint(inks);
            for (const one of [...party, ...Object.values(folk)]) one.stale = true;
            mark.paint(inks);
        },
        /** The party has changed clothes. */
        dress(now) {
            worn = now;
            for (const one of party) one.stale = true;
        },
        close() { open = false; stage.close(); }
    };
}
