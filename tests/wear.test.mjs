import test from 'node:test';
import assert from 'node:assert/strict';
import { FOLK } from '../src/data/abbey.js';
import { BUILDS } from '../src/data/looks.js';
import { PARTY, SKILLS } from '../src/data/party.js';
import { OUTFITS, REGARD, SLOTS, STEALTH, WEARABLES } from '../src/data/wearables.js';
import { GARB } from '../src/ink/garb.js';
import { poseOf } from '../src/ink/pose.js';
import { dressOf, traitsOf } from '../src/sim/check.js';
import { act, marksLeft, replay, start } from '../src/sim/game.js';

const bare = Object.fromEntries(SLOTS.map((slot) => [slot, null]));
const dressed = (who, outfit) => ({ ...OUTFITS, [who]: { ...bare, ...outfit } });

test('the wardrobe is sound: every thing has a slot, a picture and known traits, every doodle an outfit that fits', () => {
    const known = [...Object.keys(REGARD.speaks), ...STEALTH.helps, ...STEALTH.hinders];
    for (const [key, item] of Object.entries(WEARABLES)) {
        assert.ok(SLOTS.includes(item.slot), `${key} has a slot`);
        assert.ok(GARB[item.draw], `${key} can be drawn`);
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

test('putting something on costs no time, is kept in the chronicle, and can be done at Vespers', () => {
    const game = start('wardrobe'), { game: next, events } = act(game, { type: 'wear', who: 'blot', slot: 'back', item: 'cloak' });
    assert.equal(next.outfits.blot.back, 'cloak');
    assert.equal(game.outfits.blot.back, null);
    assert.equal(marksLeft(next), marksLeft(game));
    assert.deepEqual(events, [{ type: 'worn', who: 'blot', slot: 'back', item: 'cloak' }]);
    assert.equal(act(next, { type: 'wear', who: 'blot', slot: 'back', item: null }).game.outfits.blot.back, null);
    const actions = [{ type: 'wear', who: 'nib', slot: 'armour', item: 'mail' }, ...Array.from({ length: 9 }, () => ({ type: 'search', where: 'garden' })), { type: 'wear', who: 'gloss', slot: 'head', item: 'hood' }];
    const late = replay('wardrobe', actions);
    assert.equal(marksLeft(late), 0);
    assert.equal(late.outfits.nib.armour, 'mail');
    assert.equal(late.outfits.gloss.head, 'hood');
    assert.deepEqual(replay('wardrobe', actions), late);
});

test('what cannot be worn is refused loudly', () => {
    const game = start('refused');
    assert.throws(() => act(game, { type: 'wear', who: 'nib', slot: 'head', item: 'cloak' }), /nothing to wear/);
    assert.throws(() => act(game, { type: 'wear', who: 'nib', slot: 'head', item: 'crown' }), /nothing to wear/);
    assert.throws(() => act(game, { type: 'wear', who: 'nib', slot: 'tail', item: null }), /Nobody/);
    assert.throws(() => act(game, { type: 'wear', who: 'anselm', slot: 'head', item: null }), /Nobody/);
});

test('folk judge a doodle by its dress, by their drives', () => {
    assert.deepEqual(traitsOf({ ...bare, head: 'pot', armour: 'mail' }).sort(), ['loud', 'martial']);
    // Anselm lives for knowledge and has no love of force; Odo is the other way round.
    assert.deepEqual(dressOf('persuasion', dressed('nib', { body: 'gown' }), 'anselm'), { much: 1, liked: 'learned', scorned: null });
    assert.deepEqual(dressOf('persuasion', dressed('nib', { armour: 'mail' }), 'anselm'), { much: -1, liked: null, scorned: 'martial' });
    assert.equal(dressOf('persuasion', dressed('nib', { armour: 'mail', body: 'gown' }), 'anselm').much, 0);
    assert.equal(dressOf('persuasion', dressed('nib', { armour: 'mail' }), 'odo').much, 1);
    assert.equal(dressOf('persuasion', dressed('nib', {}), 'odo').much, 0);
    // It is the dress of whoever does the thing: Gloss cross-examines, Nib's mail does not matter then.
    assert.equal(dressOf('intrigue', { ...dressed('nib', { armour: 'mail' }), gloss: bare }, 'anselm').much, 0);
    for (const [skill, { dress }] of Object.entries(SKILLS)) for (const who of Object.keys(FOLK)) {
        const { much } = dressOf(skill, OUTFITS, who);
        assert.ok(much >= -1 && much <= 1);
        if (!dress) assert.equal(much, 0);
    }
});

test('where a doodle wants to go unseen, soft cloth helps and iron clinks', () => {
    assert.equal(dressOf('observation', dressed('blot', { back: 'cloak' }), 'goose').much, 1);
    assert.equal(dressOf('observation', dressed('blot', { armour: 'plate' }), 'goose').much, -1);
    assert.equal(dressOf('observation', dressed('blot', { back: 'cloak', armour: 'plate' }), 'goose').much, 0);
    assert.equal(dressOf('search', dressed('blot', { back: 'cloak' }), null).much, 0);
});

test('the dress goes into the throw', () => {
    const plain = act(start('thrown'), { type: 'watch', who: 'hilde' }).events[0];
    const soft = replay('thrown', [{ type: 'wear', who: 'blot', slot: 'head', item: 'hood' }]);
    const thrown = act(soft, { type: 'watch', who: 'hilde' }).events[0];
    assert.deepEqual(thrown.dice, plain.dice);
    assert.equal(thrown.total, plain.total + 1);
    assert.equal(thrown.dress.liked, 'quiet');
});

test('a doodle stands on the ground, whatever its step', () => {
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
