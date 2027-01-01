import test from 'node:test';
import assert from 'node:assert/strict';
import { FOLK } from '../src/data/court.js';
import { BUILDS, FOLK_LOOKS } from '../src/data/looks.js';
import { PARTY, SKILLS } from '../src/data/party.js';
import { PEOPLES } from '../src/data/peoples.js';
import { OUTFITS, REGARD, SLOTS, STEALTH, WEARABLES } from '../src/data/wearables.js';
import { armsOut, formOf, partsOf } from '../src/form/body.js';
import { hangs, scallopsOf } from '../src/form/shape.js';
import { blinks, GOWNED, jointsOf, movedOf, poseOf, reachOf, roundOf, turnsOf, walks } from '../src/form/pose.js';
import { MOVES } from '../src/data/moves.js';
import { WORN } from '../src/form/worn.js';
import { inksOf } from '../src/ink/pen.js';
import { DRESS, dressOf, traitsOf } from '../src/sim/check.js';
import { act, marksLeft, replay, start } from '../src/sim/game.js';

const INKS = inksOf(true);

const bare = Object.fromEntries(SLOTS.map((slot) => [slot, null]));
const dressed = (who, outfit) => ({ ...OUTFITS, [who]: { ...bare, ...outfit } });

test('the wardrobe is sound: every thing has a slot, a picture and known traits, everybody of the party an outfit that fits', () => {
    const known = [...Object.keys(REGARD.speaks), ...STEALTH.helps, ...STEALTH.hinders];
    for (const [key, item] of Object.entries(WEARABLES)) {
        assert.ok(SLOTS.includes(item.slot), `${key} has a slot`);
        assert.ok(WORN[item.draw], `${key} can be made`);
        assert.ok(item.name && item.traits.every((trait) => known.includes(trait)), `${key} has a name and traits that mean something`);
    }
    for (const slot of SLOTS) assert.ok(Object.values(WEARABLES).some((item) => item.slot === slot), `something goes on the ${slot}`);
    assert.deepEqual(Object.keys(OUTFITS).sort(), Object.keys(PARTY).sort());
    for (const outfit of Object.values(OUTFITS)) {
        assert.deepEqual(Object.keys(outfit), SLOTS);
        for (const slot of SLOTS) assert.ok(outfit[slot] === null || WEARABLES[outfit[slot]].slot === slot);
    }
    for (const trait of Object.values(REGARD.speaks)) assert.ok(Object.values(FOLK).every((one) => trait in one.drives));
});

test('putting something on costs no time, is kept in the chronicle, and can be done at Sundown', () => {
    const game = start('wardrobe'), { game: next, events } = act(game, { type: 'wear', who: 'drun', slot: 'back', item: 'cloak' });
    assert.equal(next.outfits.drun.back, 'cloak');
    assert.equal(game.outfits.drun.back, null);
    assert.equal(marksLeft(next), marksLeft(game));
    assert.deepEqual(events, [{ type: 'worn', who: 'drun', slot: 'back', item: 'cloak' }]);
    assert.equal(act(next, { type: 'wear', who: 'drun', slot: 'back', item: null }).game.outfits.drun.back, null);
    const actions = [{ type: 'wear', who: 'astaron', slot: 'armour', item: 'mail' }, ...Array.from({ length: 9 }, () => ({ type: 'search', where: 'garden' })), { type: 'wear', who: 'sulwen', slot: 'head', item: 'hood' }];
    const late = replay('wardrobe', actions);
    assert.equal(marksLeft(late), 0);
    assert.equal(late.outfits.astaron.armour, 'mail');
    assert.equal(late.outfits.sulwen.head, 'hood');
    assert.deepEqual(replay('wardrobe', actions), late);
});

test('what cannot be worn is refused loudly', () => {
    const game = start('refused');
    assert.throws(() => act(game, { type: 'wear', who: 'astaron', slot: 'head', item: 'cloak' }), /nothing to wear/);
    assert.throws(() => act(game, { type: 'wear', who: 'astaron', slot: 'head', item: 'crown' }), /nothing to wear/);
    assert.throws(() => act(game, { type: 'wear', who: 'astaron', slot: 'tail', item: null }), /Nobody/);
    assert.throws(() => act(game, { type: 'wear', who: 'ivren', slot: 'head', item: null }), /Nobody/);
});

test('folk judge a companion by their dress, by their drives', () => {
    assert.deepEqual(traitsOf({ ...bare, head: 'pot', armour: 'mail' }).sort(), ['loud', 'martial']);
    // Ivren lives for knowledge and has no love of force; Brokk is the other way round.
    assert.deepEqual(dressOf('persuasion', dressed('astaron', { body: 'gown' }), 'ivren'), { much: DRESS, liked: 'learned', scorned: null });
    assert.deepEqual(dressOf('persuasion', dressed('astaron', { armour: 'mail' }), 'ivren'), { much: -DRESS, liked: null, scorned: 'martial' });
    assert.equal(dressOf('persuasion', dressed('astaron', { armour: 'mail', body: 'gown' }), 'ivren').much, 0);
    assert.equal(dressOf('persuasion', dressed('astaron', { armour: 'mail' }), 'brokk').much, DRESS);
    assert.equal(dressOf('persuasion', dressed('astaron', {}), 'brokk').much, 0);
    // It is the dress of whoever does the thing: Sûlwen cross-examines, Astaron's mail does not matter then.
    assert.equal(dressOf('lore', { ...dressed('astaron', { armour: 'mail' }), sulwen: bare }, 'ivren').much, 0);
    for (const [skill, { dress }] of Object.entries(SKILLS)) for (const who of Object.keys(FOLK)) {
        const { much } = dressOf(skill, OUTFITS, who);
        assert.ok([-DRESS, 0, DRESS].includes(much));
        if (!dress) assert.equal(much, 0);
    }
});

test('where somebody wants to go unseen, soft cloth helps and iron clinks', () => {
    assert.equal(dressOf('observation', dressed('drun', { back: 'cloak' }), 'swan').much, DRESS);
    assert.equal(dressOf('observation', dressed('drun', { armour: 'plate' }), 'swan').much, -DRESS);
    assert.equal(dressOf('observation', dressed('drun', { back: 'cloak', armour: 'plate' }), 'swan').much, 0);
    assert.equal(dressOf('search', dressed('drun', { back: 'cloak' }), null).much, 0);
});

test('the dress goes into the throw', () => {
    const bareHeaded = replay('thrown', [{ type: 'wear', who: 'drun', slot: 'head', item: null }]), plain = act(bareHeaded, { type: 'watch', who: 'sirwen' }).events[0];
    const soft = replay('thrown', [{ type: 'wear', who: 'drun', slot: 'head', item: 'hood' }]);
    const thrown = act(soft, { type: 'watch', who: 'sirwen' }).events[0];
    assert.equal(plain.dress.much, 0);
    assert.deepEqual(thrown.throws, plain.throws);
    assert.equal(thrown.total, plain.total + DRESS);
    assert.equal(thrown.dress.liked, 'quiet');
});

test('one of the party stands on the ground, whatever the step', () => {
    for (const [id, build] of Object.entries(BUILDS)) {
        const still = poseOf(build, 0);
        assert.ok(Math.abs(still.far.leg[2][1]) < 1e-9 && Math.abs(still.near.leg[2][1]) < 1e-9, `${id} stands on both feet`);
        assert.ok(still.near.leg[2][0] > still.far.leg[2][0]);
        for (let phase = 0.1; phase < 13; phase += 0.37) {
            const { far, near, head, neck, hip } = poseOf(build, phase), feet = [far.leg[2][1], near.leg[2][1]];
            assert.ok(Math.abs(Math.max(...feet)) < 1e-9, `${id} has a foot on the ground at ${phase}`);
            assert.ok(Math.min(...feet) > -6, `${id} lifts no foot high at ${phase}`);
            assert.ok(head[1] < neck && neck < hip[1] && hip[1] < 0, `${id} is the right way up at ${phase}`);
            for (const { leg } of [far, near]) assert.ok(Math.hypot(leg[2][0] - leg[0][0], leg[2][1] - leg[0][1]) <= build.leg + 1e-9, `${id} has legs of one length`);
        }
        // Half a step later the other foot is in front.
        assert.ok(poseOf(build, Math.PI / 2).near.leg[2][0] > 0 && poseOf(build, 3 * Math.PI / 2).near.leg[2][0] < 0);
    }
});

/** Everybody who is a body: the party, and the folk of the court but the swan. */
const BODIES = { ...BUILDS, ...Object.fromEntries(Object.entries(FOLK_LOOKS).filter(([, look]) => look.build).map(([id, look]) => [id, look.build])) };

test('a figure in space is made of sound parts on joints it has, whatever it wears', () => {
    const SHAPES = { ball: ['at', 'r'], limb: ['from', 'to', 'r'], hose: ['end', 'r'], locks: [], turned: ['at', 'profile'], flat: ['at', 'points', 'thick'] };
    const numbers = (value) => (Array.isArray(value) ? value.every(numbers) : Number.isFinite(value));
    const sound = (id, build, parts) => {
        const joints = jointsOf(build);
        for (const joint of Object.values(joints)) assert.ok(joint.in === null || joints[joint.in], `${id}: every joint sits in one that is there`);
        for (const part of parts) {
            assert.ok(joints[part.on], `${id}: ${part.on} is a joint`);
            assert.ok(SHAPES[part.shape].every((name) => numbers(part[name])), `${id}: a ${part.shape} on ${part.on} has its measures`);
            assert.ok(part.ink in INKS, `${id}: ${part.ink} is an ink`);
            if (part.shape === 'hose') assert.ok(joints[part.via]?.in === part.on && part.r.length === 3, `${id}: a hose on ${part.on} goes over the joint that sits in it`);
            if (part.shape === 'locks') assert.ok(part.locks.length && part.locks.every((lock) => numbers([lock.root, lock.grows, lock.long, lock.wide]) && lock.long > 0 && lock.wide > 0), `${id}: every lock has its measures`);
            if (part.shape === 'turned') assert.ok(part.profile.every(([radius], n) => radius >= 0 && (n === 0 || part.profile[n][1] >= part.profile[n - 1][1])), `${id}: a turned part on ${part.on} goes from below to above`);
        }
    };
    for (const [id, build] of Object.entries(BUILDS)) {
        for (const outfit of [OUTFITS[id], bare, ...Object.entries(WEARABLES).map(([key, item]) => ({ ...bare, [item.slot]: key }))]) sound(id, build, partsOf(build, outfit));
        assert.ok(partsOf(build, OUTFITS[id]).length >= partsOf(build, bare).length);
    }
});

test('a cape hangs outside the arms under it, whatever is worn on them', () => {
    // The outline of a cape at a height: straight between the points it is given (the soft curve the stage draws goes through them).
    const radiusAt = (profile, y) => {
        const n = profile.findIndex(([, high], at) => at > 0 && high >= y), [r0, y0] = profile[n - 1], [r1, y1] = profile[n];
        return r0 + (r1 - r0) * (y - y0) / (y1 - y0);
    };
    let seen = 0;
    for (const [id, build] of Object.entries(BUILDS)) for (const [key, item] of Object.entries(WEARABLES)) {
        if (item.draw !== 'cape') continue;
        for (const armour of [null, ...Object.keys(WEARABLES).filter((name) => WEARABLES[name].slot === 'armour')]) for (const body of Object.keys(WEARABLES).filter((name) => WEARABLES[name].slot === 'body')) {
            const parts = partsOf(build, { head: null, back: key, armour, body }), cape = parts.find((part) => part.on === 'back' && part.arc && part.stuff), reach = armsOut(build, parts);
            const shoulder = build.neck - build.shoulder, [above, below] = cape.hang;
            for (const y of [shoulder - build.arm / 2, shoulder - build.arm]) {
                if (y <= below) continue; // the hand hangs out under a short cape
                const down = (above - y) / (above - below), { around } = hangs(cape.arc, scallopsOf(cape.arc), down, 0.5), along = 0.5 - Math.PI / 2 / around;
                assert.ok(along > 0, `${id} in ${key}: it goes around the arms at ${y.toFixed(0)}`);
                const out = radiusAt(cape.profile, y) * hangs(cape.arc, scallopsOf(cape.arc), down, along).least;
                assert.ok(out > reach, `${id} in ${key} over ${armour} and ${body}: at ${y.toFixed(0)} it hangs ${out.toFixed(1)} out, the arm reaches ${reach.toFixed(1)}`);
                seen++;
            }
        }
    }
    assert.ok(seen > 20);
});

test('everybody of the court has a look: a body with clothes that can be made, or a sheet, and a name over the head', () => {
    assert.deepEqual(Object.keys(FOLK_LOOKS).sort(), Object.keys(FOLK).sort());
    for (const [id, look] of Object.entries(FOLK_LOOKS)) {
        assert.ok(look.tag && FOLK[id].name.includes(look.tag === 'Swan' ? 'swan' : look.tag), `${id}: the tag is their name`);
        if (!look.build) { assert.ok(look.sheet && look.tops > 0); continue; }
        for (const thing of look.garb) assert.ok(WORN[thing.draw], `${id}: a ${thing.draw} can be made`);
        const parts = formOf(look.build, look.garb), joints = jointsOf(look.build);
        assert.ok(parts.length > formOf(look.build, []).length);
        for (const part of parts) assert.ok(joints[part.on] && part.ink in INKS && (part.shape !== 'turned' || part.profile.every(([radius], n) => radius >= 0 && (n === 0 || part.profile[n][1] >= part.profile[n - 1][1]))), `${id}: a sound ${part.shape} on ${part.on}`);
    }
});

test('in space a figure stands on straight legs, and its feet reach where the step puts them', () => {
    for (const [id, build] of Object.entries(BODIES)) {
        const still = turnsOf(build, 0);
        assert.equal(still.lift, 0);
        for (const side of ['Far', 'Near']) assert.deepEqual([still.turns[`leg${side}`], still.turns[`shin${side}`]], [[0, 0, 0], [0, 0, 0]]);
        assert.deepEqual(Object.keys(still.turns).filter((name) => !jointsOf(build)[name]), [], `${id}: only joints are turned`);
        for (let phase = 0.2; phase < 7; phase += 0.45) {
            const { lift, turns } = turnsOf(build, phase), pose = poseOf(build, phase);
            for (const [side, key] of [['Far', 'far'], ['Near', 'near']]) {
                const thigh = turns[`leg${side}`][2], shin = thigh + turns[`shin${side}`][2], half = build.leg / 2;
                // from the hip down both bones: forward by the sine, down by the cosine of how far each is turned
                const foot = [half * (Math.sin(thigh) + Math.sin(shin)), build.hip + lift + half * (Math.cos(thigh) + Math.cos(shin))];
                assert.ok(Math.hypot(foot[0] - pose[key].leg[2][0], foot[1] - pose[key].leg[2][1]) < 1e-6, `${id}: the ${key} foot is where the step puts it at ${phase}`);
                assert.ok(turns[`shin${side}`][2] <= 1e-9, `${id}: a knee bends one way only`);
            }
        }
    }
});

test('everybody is of a people, in the range of skin and hair that people has', () => {
    for (const [people, { name, build, skins, hairs }] of Object.entries(PEOPLES)) {
        assert.ok(name && build.tall > 0 && ['round', 'leaf', 'point', 'long'].includes(build.ears), `${people} has a name, a size and ears`);
        assert.ok(skins.length >= 3 && [...skins, ...hairs].every((ink) => ink in INKS), `${people} has a range of skin, and inks for all of it`);
    }
    for (const [id, build] of Object.entries(BODIES)) {
        const people = PEOPLES[build.people];
        assert.ok(people, `${id} is of a people`);
        assert.ok(people.skins.includes(build.skin), `${id} has a skin of the ${build.people}`);
        assert.ok(!build.hair || build.hair.ink in INKS);
        assert.ok(build.face.eyes in INKS, `${id} has eyes of a colour`);
    }
    assert.ok(new Set(Object.values(BODIES).map((build) => build.people)).size >= 5, 'the cast is of many peoples');
    assert.ok(new Set(Object.values(BODIES).map((build) => build.skin)).size >= 5, 'and of many skins');
});

test('a move taken from people moving: every bone points somewhere, a foot is on the ground, a walk gets somewhere', () => {
    assert.ok(walks('walk') && !walks('idle'));
    for (const [name, move] of Object.entries(MOVES)) for (const dirs of Object.values(move.bones)) assert.equal(dirs.length, move.frames * 3, `${name} has every frame`);
    for (const [id, build] of Object.entries(BODIES)) {
        const joints = jointsOf(build);
        for (const name of Object.keys(MOVES)) for (const gait of [1, GOWNED]) for (let at = -0.3; at < 2.2; at += 0.083) {
            const { lift, aims, turns, ankles, down } = movedOf(build, name, at, gait);
            for (const [joint, aim] of Object.entries(aims)) assert.ok(joints[joint] && Math.abs(Math.hypot(...aim) - 1) < 1e-9, `${id}: ${joint} points somewhere in ${name}`);
            for (const joint of Object.keys(turns)) assert.ok(joints[joint] && !aims[joint], `${id}: ${joint} is turned or aimed, not both`);
            // No foot is under the ground, and one stands on it; who only stands, stands on both.
            assert.ok(ankles.Far[1] > -1e-9 && ankles.Near[1] > -1e-9 && (down.Far || down.Near), `${id}: a foot is on the ground in ${name} at ${at}`);
            if (name === 'idle') assert.ok(down.Far && down.Near, `${id} stands on both feet`);
            assert.ok(lift >= 0 && lift < build.leg * 0.45, `${id} stands in ${name} at ${at}: ${lift}`);
            assert.ok(aims.body[1] > 0.8 && aims.legFar[1] < 0 && aims.legNear[1] < 0, `${id} is the right way up in ${name}`);
        }
        // The ends are where they belong: the legs end at the ankles, a foot that is held stays where it is held, and a hand
        // that holds something is at the same height over the ground whatever the body does.
        const end = (from, bones, long) => bones.reduce((spot, aim) => spot.map((v, k) => v + aim[k] * long), from);
        for (const at of [0, 0.2, 0.55, 0.8]) {
            const free = movedOf(build, 'walk', at), side = free.down.Near ? 'Near' : 'Far', [x, , z] = free.ankles[side];
            const held = movedOf(build, 'walk', at, 1, { feet: { [side]: [x + 2, z - 1] } });
            assert.ok(Math.abs(held.ankles[side][0] - x - 2) < 1e-9 && Math.abs(held.ankles[side][2] - z + 1) < 1e-9, `${id}: a foot stays where it stands`);
            const hip = [0, build.leg - held.lift, 0].map((v, k) => v + joints[`leg${side}`].at[k] * (k === 2 ? 1 : 0));
            const foot = end(hip, [held.aims[`leg${side}`], held.aims[`shin${side}`]], build.leg / 2);
            assert.ok(Math.hypot(foot[0] - held.ankles[side][0], foot[2] - held.ankles[side][2]) < 1.5 && Math.abs(foot[1] - held.ankles[side][1]) < 1.5, `${id}: the leg ends at its ankle`);
        }
        for (const [side, hold] of Object.entries(build.holds)) if (hold) {
            const name = side[0].toUpperCase() + side.slice(1), highs = [0, 0.3, 0.6].map((at) => {
                const { lift, aims } = movedOf(build, 'idle', at);
                return end([0, build.leg - lift + joints[`arm${name}`].at[1], 0], [aims[`arm${name}`], aims[`fore${name}`]], build.arm / 2)[1];
            });
            assert.ok(Math.max(...highs) - Math.min(...highs) < 1.2, `${id}: the ${side} hand holds still: ${highs}`);
        }
        const [first, second] = reachOf([0, 0, 0], [3, -4, 0], 3, 3, [1, 0, 0]);
        assert.ok(Math.hypot(first[0] * 3 + second[0] * 3 - 3, first[1] * 3 + second[1] * 3 + 4, first[2] + second[2]) < 1e-9 && first[0] > second[0], 'two bones reach their goal, bent towards the pole');
        assert.ok(Math.abs(Math.hypot(...reachOf([0, 0, 0], [0, -99, 0], 3, 3, [1, 0, 0])[0]) - 1) < 1e-9, 'and reach for what is too far with a straight limb');
        // A round of a move ends where it began; half a round of a walk later the other leg is in front.
        assert.deepEqual(movedOf(build, 'walk', 0.25), movedOf(build, 'walk', 1.25));
        const front = (at) => movedOf(build, 'walk', at).aims.legNear[0] - movedOf(build, 'walk', at).aims.legFar[0];
        assert.ok([0, 0.1, 0.2, 0.3, 0.4].some((at) => front(at) * front(at + 0.5) < 0), `${id} walks on two legs`);
        const shut = Array.from({ length: 600 }, (_, n) => blinks(n * 0.05, 0.37)).filter(Boolean).length;
        assert.ok(shut > 10 && shut < 90, `eyes are shut now and then: ${shut} of 600`);
        const far = roundOf(build, 'walk', 0.0149 * build.tall);
        assert.ok(far > 0.3 && far < 1.6 && roundOf(build, 'walk', 0.0149 * build.tall, GOWNED) < far, `${id} gets ${far} m in a round`);
    }
});
