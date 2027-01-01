import test from 'node:test';
import assert from 'node:assert/strict';
import { FOLK, HOURS, MORNING, PLACES, POT } from '../src/data/abbey.js';
import { createWorld, isReal, SUSPECTS, tick } from '../src/sim/world.js';

const SEEDS = Array.from({ length: 60 }, (_, n) => `test-${n}`);

test('the same seed gives the same morning', () => {
    for (const seed of SEEDS.slice(0, 10)) assert.deepEqual(createWorld(seed), createWorld(seed));
});

test('every morning loses its red ink to one suspect who was alone with it', () => {
    for (const seed of SEEDS) {
        const world = createWorld(seed), { by, hour } = world.theft;
        assert.ok(SUSPECTS.includes(by), `${seed}: ${by}`);
        assert.equal(world.hour, MORNING - 1);
        const there = Object.entries(world.log[hour]).filter(([, place]) => place === POT.home).map(([id]) => id);
        assert.deepEqual(there, [by]);
    }
});

test('different seeds give different thieves', () => {
    const thieves = new Set(SEEDS.map((seed) => createWorld(seed).theft.by));
    assert.ok(thieves.size >= 3, [...thieves].join(', '));
});

test('the pot is in one place only: under a habit or hidden somewhere', () => {
    for (const seed of SEEDS) {
        const world = createWorld(seed);
        while (world.hour < HOURS.length - 1) {
            const { pot } = world;
            assert.equal(Boolean(pot.heldBy) + Boolean(pot.at), 1, `${seed} at ${HOURS[world.hour]}`);
            if (pot.at) { assert.ok(pot.hidden); assert.notEqual(pot.at, POT.home); assert.ok(PLACES[pot.at]); }
            tick(world);
        }
        assert.equal(world.pot.heldBy, null, `${seed}: by Vespers the pot lies somewhere`);
    }
});

test('what was seen is true, the thief\'s story is not, and only speakers know things', () => {
    for (const seed of SEEDS) {
        const world = createWorld(seed);
        while (world.hour < HOURS.length - 1) tick(world);
        for (const [id, items] of Object.entries(world.knows)) {
            if (!FOLK[id].speaks) assert.equal(items.length, 0);
            for (const item of items) {
                assert.notEqual(item.who, id, 'nobody carries a tale about themselves');
                if (item.lie) { assert.equal(id, world.theft.by); assert.equal(isReal(world, item), false); }
                else if (!item.via.length) assert.ok(isReal(world, item), `${seed}: ${id} saw ${JSON.stringify(item)}`);
                else assert.ok(item.via.every((teller) => FOLK[teller].speaks));
            }
        }
    }
});

test('the owner finds the pot gone when he is back at his desk', () => {
    for (const seed of SEEDS) {
        const world = createWorld(seed);
        while (world.hour < HOURS.length - 1) tick(world);
        assert.ok(world.pot.lastSeen < world.theft.hour);
        assert.ok(world.pot.noticed > world.theft.hour, `${seed}: noticed at ${world.pot.noticed}`);
    }
});
