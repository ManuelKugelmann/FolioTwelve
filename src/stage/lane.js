// Lanes: the strips of ground one can walk on, as in a side-scroller with depth. A lane is a way from one junction to
// another, as broad as it is, and may run any course over the ground (seen from above: a curve, a ring around a castle);
// lanes meet in junctions. A place on them is { lane, far: metres along it from its start, off: metres to the right of its
// middle, looking along it }. Pure: no three.js, no DOM; the ground is [x, z] in metres.

const EACH = 0.4; // metres between the points a lane's curve is worked out at
const add = (a, b, much = 1) => [a[0] + b[0] * much, a[1] + b[1] * much];
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** A soft curve through points (Catmull-Rom), as points about EACH metres apart. */
function curveOf(through) {
    const at = (n) => through[Math.min(through.length - 1, Math.max(0, n))], points = [through[0]];
    for (let n = 0; n < through.length - 1; n++) {
        const [a, b, c, d] = [at(n - 1), at(n), at(n + 1), at(n + 2)], count = Math.max(2, Math.ceil(gap(b, c) / EACH));
        for (let step = 1; step <= count; step++) {
            const t = step / count, tt = t * t, ttt = tt * t;
            points.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * tt + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * ttt)));
        }
    }
    return points;
}

/** data: { nodes: { id: [x, z] }, lanes: { id: { from: a node, to: a node, via: [[x, z]] it passes on its way, wide: metres } } }
 *  -> { lanes, frame, spot, nearest, route, along } */
export function createLanes({ nodes, lanes: given }) {
    const lanes = Object.fromEntries(Object.entries(given).map(([id, { from, to, via = [], wide }]) => {
        const points = curveOf([nodes[from], ...via, nodes[to]]), fars = [0];
        for (let n = 1; n < points.length; n++) fars.push(fars[n - 1] + gap(points[n - 1], points[n]));
        return [id, { id, from, to, wide, points, fars, long: fars.at(-1) }];
    }));

    /** Where a lane is at `far` metres: { at: its middle there, along: which way it runs, across: to its right }, the two as lengths of 1. */
    function frame(id, far) {
        const { points, fars, long } = lanes[id], there = Math.min(long, Math.max(0, far));
        let n = 1;
        while (n < points.length - 1 && fars[n] < there) n++;
        const share = (there - fars[n - 1]) / (fars[n] - fars[n - 1] || 1), step = gap(points[n - 1], points[n]) || 1;
        const along = [(points[n][0] - points[n - 1][0]) / step, (points[n][1] - points[n - 1][1]) / step];
        return { at: add(points[n - 1], add(points[n], points[n - 1], -1), share), along, across: [-along[1], along[0]] };
    }

    /** The spot on the ground of a place on a lane. */
    const spot = ({ lane, far, off = 0 }) => { const { at, across } = frame(lane, far); return add(at, across, off); };

    /** The place on the lanes nearest to a spot on the ground: within the strip if the spot is, else on its edge. gap: metres the spot lies beside the strip. */
    function nearest(ground) {
        let best = null;
        for (const { id, points, fars, wide } of Object.values(lanes)) for (let n = 1; n < points.length; n++) {
            const a = points[n - 1], b = points[n], step = fars[n] - fars[n - 1] || 1, along = [(b[0] - a[0]) / step, (b[1] - a[1]) / step];
            const on = Math.min(step, Math.max(0, (ground[0] - a[0]) * along[0] + (ground[1] - a[1]) * along[1])), foot = add(a, along, on);
            const side = (ground[0] - foot[0]) * -along[1] + (ground[1] - foot[1]) * along[0], off = Math.min(wide / 2, Math.max(-wide / 2, side));
            const beside = gap(ground, add(foot, [-along[1], along[0]], off));
            if (!best || beside < best.gap - 1e-9) best = { lane: id, far: fars[n - 1] + on, off, gap: beside };
        }
        return best;
    }

    /** The shortest way over the lanes from one place to another, through junctions: { legs: [{ lane, from, to }] (metres along each), long, off: [at its start, at its end] } */
    function route(from, to) {
        const offs = [from.off ?? 0, to.off ?? 0];
        if (from.lane === to.lane) return { legs: [{ lane: from.lane, from: from.far, to: to.far }], long: Math.abs(to.far - from.far), off: offs };
        const start = lanes[from.lane], goal = lanes[to.lane];
        // Dijkstra over the junctions, from the two ends of the lane it starts on.
        const cost = { [start.from]: from.far, [start.to]: start.long - from.far }, came = {}, done = new Set();
        if (start.from === start.to) cost[start.from] = Math.min(from.far, start.long - from.far);
        for (;;) {
            const node = Object.keys(cost).filter((id) => !done.has(id)).sort((a, b) => cost[a] - cost[b])[0];
            if (node === undefined) break;
            done.add(node);
            for (const lane of Object.values(lanes)) for (const [a, b] of [[lane.from, lane.to], [lane.to, lane.from]]) {
                if (a !== node || lane.id === from.lane || lane.id === to.lane) continue;
                if (cost[b] === undefined || cost[node] + lane.long < cost[b]) { cost[b] = cost[node] + lane.long; came[b] = { lane: lane.id, node }; }
            }
        }
        const ends = [[goal.from, to.far, 0], [goal.to, goal.long - to.far, goal.long]].filter(([node]) => cost[node] !== undefined).sort((a, b) => cost[a[0]] + a[1] - cost[b[0]] - b[1]);
        if (!ends.length) return null;
        const [[last, , enters]] = ends, legs = [{ lane: to.lane, from: enters, to: to.far }];
        let node = last;
        while (came[node]) {
            const lane = lanes[came[node].lane], forth = lane.to === node && lane.from === came[node].node;
            legs.unshift({ lane: lane.id, from: forth ? 0 : lane.long, to: forth ? lane.long : 0 });
            node = came[node].node;
        }
        legs.unshift({ lane: from.lane, from: from.far, to: node === start.from && !(start.from === start.to && start.long - from.far < from.far) ? 0 : start.long });
        return { legs, long: legs.reduce((sum, leg) => sum + Math.abs(leg.to - leg.from), 0), off: offs };
    }

    /** Where one is after `gone` metres of a route: { lane, far, off, way: 1 along the lane, -1 against it, done } */
    function along(way, gone) {
        let left = Math.max(0, gone);
        const share = way.long ? Math.min(1, left / way.long) : 1, off = way.off[0] + (way.off[1] - way.off[0]) * share;
        for (const [n, leg] of way.legs.entries()) {
            const long = Math.abs(leg.to - leg.from), turn = Math.sign(leg.to - leg.from) || 1;
            if (left <= long || n === way.legs.length - 1) return { lane: leg.lane, far: leg.from + turn * Math.min(long, left), off, way: turn, done: left >= long && n === way.legs.length - 1 };
            left -= long;
        }
        return null;
    }

    return { lanes, frame, spot, nearest, route, along };
}
