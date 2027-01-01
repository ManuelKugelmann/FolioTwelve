import assert from 'node:assert/strict';
import test from 'node:test';
import { LANES } from '../src/data/yard.js';
import { createLanes } from '../src/stage/lane.js';

const near = (a, b, by = 1e-6) => Math.abs(a - b) < by;
// A cross of four lanes and a ring that leaves the cross's east end and comes back to it.
const CROSS = {
    nodes: { west: [-10, 0], mid: [0, 0], east: [10, 0], north: [0, -8], south: [0, 6] },
    lanes: {
        w: { from: 'west', to: 'mid', wide: 2 }, e: { from: 'mid', to: 'east', wide: 2 }, n: { from: 'mid', to: 'north', wide: 2 }, s: { from: 'mid', to: 'south', via: [[2, 3]], wide: 3 },
        ring: { from: 'east', to: 'east', via: [[14, -4], [18, 0], [14, 4]], wide: 2 }
    }
};

test('a lane is as long as its way, and a place on it is a spot on the ground', () => {
    const net = createLanes(CROSS);
    assert.ok(near(net.lanes.w.long, 10) && near(net.lanes.n.long, 8));
    assert.ok(net.lanes.s.long > Math.hypot(0, 6), 'a lane that bends is longer than the straight way');
    assert.deepEqual(net.spot({ lane: 'w', far: 4, off: 0 }).map((v) => Math.round(v * 1e6) / 1e6), [-6, 0]);
    // off is to the right, looking along the lane: going east that is south (+z), going north it is east (+x).
    assert.ok(near(net.spot({ lane: 'w', far: 4, off: 1 })[1], 1) && near(net.spot({ lane: 'n', far: 4, off: 1 })[0], 1));
    const { along, across } = net.frame('s', 2);
    assert.ok(near(Math.hypot(...along), 1) && near(along[0] * across[0] + along[1] * across[1], 0));
});

test('the nearest place to a spot: inside the strip it is the spot itself, beside it the edge', () => {
    const net = createLanes(CROSS);
    const inside = net.nearest([-6, 0.7]);
    assert.ok(inside.lane === 'w' && near(inside.far, 4) && near(inside.off, 0.7) && near(inside.gap, 0));
    const beside = net.nearest([-6, 5]);
    assert.ok(beside.lane === 'w' && near(beside.off, 1) && near(beside.gap, 4));
    for (const [id, lane] of Object.entries(net.lanes)) for (let far = 0.3; far < lane.long; far += 0.7) for (const off of [-0.6, 0, 0.6]) {
        const back = net.nearest(net.spot({ lane: id, far, off }));
        assert.ok(back.gap < 1e-6, `${id} at ${far}: a spot on a lane is on the lanes`);
    }
});

test('a route leads over junctions, the shortest way, and walking it gets there', () => {
    const net = createLanes(CROSS);
    const same = net.route({ lane: 'w', far: 2 }, { lane: 'w', far: 9, off: 0.5 });
    assert.deepEqual(same.legs, [{ lane: 'w', from: 2, to: 9 }]);
    const over = net.route({ lane: 'w', far: 2, off: -0.5 }, { lane: 'n', far: 5, off: 0.5 });
    assert.deepEqual(over.legs.map((leg) => [leg.lane, Math.round(leg.from * 1e6) / 1e6, Math.round(leg.to * 1e6) / 1e6]), [['w', 2, 10], ['n', 0, 5]]);
    assert.ok(near(over.long, 13));
    const far = net.route({ lane: 'n', far: 5 }, { lane: 'ring', far: 3 });
    assert.deepEqual(far.legs.map((leg) => leg.lane), ['n', 'e', 'ring']);
    assert.ok(far.legs[0].from === 5 && far.legs[0].to === 0);
    // The ring is entered at its nearer end.
    const round = net.route({ lane: 'e', far: 5 }, { lane: 'ring', far: net.lanes.ring.long - 2 });
    assert.ok(near(round.legs.at(-1).from, net.lanes.ring.long) && near(round.legs.at(-1).to, net.lanes.ring.long - 2));
    // Walking: every step is as long as it says, it never leaves the lanes, and it ends at the goal with the goal's off.
    let before = net.spot(net.along(over, 0));
    for (let gone = 0.25; gone <= over.long + 0.25; gone += 0.25) {
        const here = net.along(over, gone), at = net.spot(here);
        assert.ok(Math.hypot(at[0] - before[0], at[1] - before[1]) < 0.25 + 0.2, `a step at ${gone} is no jump`);
        assert.ok(net.nearest(at).gap < 1e-6);
        before = at;
    }
    const end = net.along(over, 99);
    assert.ok(end.done && end.lane === 'n' && near(end.far, 5) && near(end.off, 0.5) && end.way === 1);
    assert.equal(net.along(far, 1).way, -1);
    assert.equal(createLanes({ nodes: { a: [0, 0], b: [1, 0], c: [5, 5], d: [6, 5] }, lanes: { x: { from: 'a', to: 'b', wide: 1 }, y: { from: 'c', to: 'd', wide: 1 } } }).route({ lane: 'x', far: 0 }, { lane: 'y', far: 0 }), null);
});

test('the lanes of the yard hang together: every lane can be reached from every other', () => {
    const net = createLanes(LANES), ids = Object.keys(net.lanes);
    assert.ok(ids.length >= 3);
    for (const a of ids) for (const b of ids) assert.ok(net.route({ lane: a, far: net.lanes[a].long / 2 }, { lane: b, far: net.lanes[b].long / 2 }), `${a} to ${b}`);
    for (const lane of Object.values(net.lanes)) assert.ok(lane.wide >= 1.5 && lane.long > 3);
});
