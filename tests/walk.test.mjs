import test from 'node:test';
import assert from 'node:assert/strict';
import { beside, inRow, toward, within } from '../src/stage/walk.js';

test('a step goes towards the goal and stops on it', () => {
    assert.deepEqual(toward([0, 0], [10, 0], 2), [2, 0, false]);
    assert.deepEqual(toward([0, 0], [3, 4], 5), [3, 4, true]);
    assert.deepEqual(toward([1, 1], [1, 1], 0.1), [1, 1, true]);
    const [x, z] = toward([0, 0], [3, 4], 1);
    assert.ok(Math.abs(Math.hypot(x, z) - 1) < 1e-9);
});

test('who follow stand in a row behind the back of the one in front', () => {
    assert.deepEqual(inRow([5, 2], 1, 1, 1), [4, 2.3]);
    assert.deepEqual(inRow([5, 2], -1, 2, 1), [7, 2.6]);
    assert.deepEqual(inRow([5, 2], 1, 0, 1), [5, 2]);
});

test('points stay inside the yard', () => {
    const yard = { x: [-5, 5], z: [-2, 3] };
    assert.deepEqual(within([9, -9], yard), [5, -2]);
    assert.deepEqual(within([1, 1], yard), [1, 1]);
});

test('those at one spot stand beside each other', () => {
    const spots = [0, 1, 2, 3, 4].map((n) => beside([0, 0], n));
    assert.deepEqual(spots[0], [0, 0]);
    assert.equal(new Set(spots.map(([x]) => x)).size, 5);
});
