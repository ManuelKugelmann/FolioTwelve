// How a figure stands and walks, as numbers, for a build (data/looks.js) and a place in its step. Pure.
// poseOf: its joints seen from the side, where the step is worked out. jointsOf and turnsOf: the same stance for the
// figure in space (stage/figure.js): where its joints sit in each other, and how far each is turned.
// movedOf: the stance of a move that was taken from people moving (data/moves.js): where every bone points.

import { MOVES } from '../data/moves.js';

const STEP = 0.38, ARMS = 0.42, LIFT = 6, KNEE = 2.4, BEND = 8, FOREARM = 0.35, SAG = 6, SHOULDER = 0.25;
const along = ([x, y], angle, far) => [x + Math.sin(angle) * far, y + Math.cos(angle) * far];
const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** phase: where the legs are in their step, in radians; 0 stands still. Feet at 0, up is minus, the figure looks to the right.
 *  -> { head: [x, y, half wide, half high], neck, hip, far, near: { arm: [shoulder, elbow, hand], leg: [hip, knee, foot] }, swing, walks } */
export function poseOf(build, phase = 0) {
    const walks = phase !== 0, swing = Math.sin(phase), spread = Math.asin(build.stance / build.leg);
    const sides = [['far', -1], ['near', 1]].map(([name, side]) => {
        const forth = walks ? Math.max(0, side * Math.cos(phase)) : 0; // this leg is in the air on its way forward
        const foot = along([0, build.hip], side * (walks ? swing * STEP : spread), build.leg);
        foot[1] -= forth * LIFT;
        return { name, side, forth, foot };
    });
    // The body sinks as far as the lower foot hangs in the air: one foot is always on the ground.
    const drop = -Math.max(...sides.map(({ foot }) => foot[1])), hip = [0, build.hip + drop];
    const pose = { head: [build.head[0], build.head[1] + drop, build.head[2], build.head[3]], neck: build.neck + drop, hip, swing, walks };
    for (const { name, side, forth, foot } of sides) {
        foot[1] += drop;
        // Seen a little from the side: the near shoulder lies behind the middle, the far one before it.
        const knee = middle(hip, foot), held = build.holds[name], shoulder = [-side * build.chest * SHOULDER, build.shoulder + drop];
        knee[0] += KNEE + forth * BEND;
        let elbow, hand;
        if (held) {
            hand = [held.hand[0] + swing * held.sway[0], shoulder[1] + held.hand[1] + swing * held.sway[1]];
            elbow = middle(shoulder, hand);
            elbow[1] += SAG;
        } else {
            const angle = side * (build.reach - swing * ARMS); // against the leg of the same side
            elbow = along(shoulder, angle, build.arm / 2);
            hand = along(elbow, angle + FOREARM, build.arm / 2);
        }
        pose[name] = { arm: [shoulder, elbow, hand], leg: [hip, knee, foot] };
    }
    return pose;
}

/** The joints of a body in space, in the units of its build: x is where it looks, y is up, z is its near side.
 *  -> { name: { in: the joint it sits in (null: the ground under it), at: [x, y, z] } } */
export function jointsOf(build) {
    const up = (y) => build.hip - y, joints = { body: { in: null, at: [0, -build.hip, 0] }, head: { in: 'body', at: [build.head[0], up(build.head[1]), 0] }, back: { in: 'body', at: [0, up(build.neck), 0] } };
    for (const [side, z] of [['Far', -1], ['Near', 1]]) {
        joints[`arm${side}`] = { in: 'body', at: [0, up(build.shoulder), z * (build.chest + build.limb * 0.45)] };
        joints[`fore${side}`] = { in: `arm${side}`, at: [0, -build.arm / 2, 0] };
        joints[`hand${side}`] = { in: `fore${side}`, at: [0, -build.arm / 2, 0] };
        joints[`leg${side}`] = { in: 'body', at: [0, 0, z * Math.max(build.waist * 0.55, build.limb * 0.6)] };
        joints[`shin${side}`] = { in: `leg${side}`, at: [0, -build.leg / 2, 0] };
    }
    return joints;
}

/** Two bones of the same length from a joint to a goal, seen from the side: how far the first is turned forward from
 *  hanging straight down, and the second against the first. way 1: the bend points forward (a knee), -1: backward (an elbow). */
function bent([x, y], [toX, toY], long, way) {
    const far = Math.min(long, Math.hypot(toX - x, toY - y)), at = Math.atan2(toX - x, toY - y), fold = Math.acos(far / long);
    return [at + way * fold, -2 * way * fold];
}

/** The stance of poseOf for the body in space. -> { lift: units the body stands lower than at rest, turns: { joint: [x, y, z] in radians } }
 *  A limb hangs straight down at 0; turned about z it swings forward, about x away from the body. */
export function turnsOf(build, phase = 0) {
    const pose = poseOf(build, phase), turns = {};
    for (const [side, z] of [['Far', -1], ['Near', 1]]) {
        const { leg, arm } = pose[side.toLowerCase()], held = build.holds[side.toLowerCase()];
        // At rest it stands on straight legs, side by side: the stride of the drawn figure is only for the side view.
        const [thigh, shin] = pose.walks ? bent(pose.hip, leg[2], build.leg, 1) : [0, 0];
        turns[`leg${side}`] = [0, 0, thigh];
        turns[`shin${side}`] = [0, 0, shin];
        // A hand that holds something goes where it is held; a free arm swings against the leg of its side.
        const [upper, fore] = held ? bent([0, arm[0][1]], arm[2], build.arm, -1) : [(pose.walks ? -z * pose.swing * ARMS : 0) + 0.06, FOREARM];
        turns[`arm${side}`] = [held ? 0 : -z * build.reach * 0.6, 0, upper];
        turns[`fore${side}`] = [0, 0, fore];
        turns[`hand${side}`] = [held ? 0 : z * build.reach * 0.6, 0, -upper - fore]; // what it holds stays upright
    }
    return { lift: pose.walks ? pose.hip[1] - build.hip : 0, turns };
}

const LEGS = /^(leg|shin)/, UP = [0, 1, 0];
// NEAR: units over the ground under which a foot is set down on it; SLIP: units a foot that stands may be held away from where its move has it;
// FORTH, ELBOW: towards where a knee and an elbow bend (an elbow also away from the body); BLINK: seconds an eye is shut.
const NEAR = 2.2, SLIP = 7, FORTH = [0.45, 0, 0], ELBOW = [-0.7, -0.45, 0.45], BLINK = 0.13;

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], times = (a, by) => [a[0] * by, a[1] * by, a[2] * by];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const long = Math.hypot(...a); return long > 1e-9 ? times(a, 1 / long) : [0, -1, 0]; };
/** v, turned as the shortest turn from a to b turns it (a, b: units, not opposite). */
function swung(a, b, v) {
    const axis = cross(a, b), cos = dot(a, b);
    return add(add(times(v, cos), cross(axis, v)), times(axis, dot(axis, v) / (1 + cos)));
}

// A turn as four numbers [x, y, z, w] (a quaternion), as the stage counts them.
const ONE = [0, 0, 0, 1], UPRIGHT = /^(body|head)$/, DOWN = [0, -1, 0];
/** A turn undone. */
export const undone = ([x, y, z, w]) => [-x, -y, -z, w];
/** Two turns as one: first b, then a. */
export const both = ([ax, ay, az, aw], [bx, by, bz, bw]) => [ax * bw + aw * bx + ay * bz - az * by, ay * bw + aw * by + az * bx - ax * bz, az * bw + aw * bz + ax * by - ay * bx, aw * bw - ax * bx - ay * by - az * bz];
/** v, turned. */
export function turnedBy([x, y, z, w], v) {
    const t = times(cross([x, y, z], v), 2);
    return add(add(v, times(t, w)), cross([x, y, z], t));
}
/** The shortest turn that brings a to b (units). */
function shortest(a, b) {
    const r = dot(a, b) + 1, q = r < 1e-8 ? (Math.abs(a[0]) > Math.abs(a[2]) ? [-a[1], a[0], 0, 0] : [0, -a[2], a[1], 0]) : [...cross(a, b), r], long = Math.hypot(...q);
    return q.map((part) => part / long);
}
/** Turns about x, then y, then z, in radians. */
function twisted([x, y, z]) {
    const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
    return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
}

/** Where every joint is in a stance. joints: jointsOf(build); lift: units the body stands lower; aims: { joint: where its bone points, in the
 *  figure's own space }: a joint is turned so that its bone (up from the hip and the neck, down along a limb) points there, whatever the
 *  joints it sits in do, and a hand stays upright, so that what it holds does; turns: { joint: [x, y, z] in radians }, on top of that.
 *  -> { joint: { at: [x, y, z] in the figure's units, over the ground under it; turn: how it is turned in the joint it sits in; whole: and in the figure } } */
export function placedOf(joints, { lift = 0, aims = null, turns = {} }) {
    const placed = {};
    for (const [name, { in: inside, at }] of Object.entries(joints)) {
        const within = placed[inside], whole = within?.whole ?? ONE, aim = aims?.[name], twist = turns[name];
        let turn = ONE;
        if (aim) turn = shortest(UPRIGHT.test(name) ? UP : DOWN, turnedBy(undone(whole), aim));
        else if (aims && !twist && name.startsWith('hand')) turn = undone(whole);
        if (twist) turn = both(turn, twisted(twist));
        placed[name] = { at: within ? add(within.at, turnedBy(whole, at)) : [at[0], at[1] - lift, at[2]], turn, whole: both(whole, turn) };
    }
    return placed;
}

/** The gait (see movedOf) of somebody in a long gown. */
export const GOWNED = 0.6;

/** Is it a walk: a move that gets somewhere. */
export const walks = (name) => MOVES[name].stride !== undefined;

/** Metres a figure of this build gets in one round of a walk. unit: metres one unit of the build is. gait: see movedOf. */
export const roundOf = (build, name, unit, gait = 1) => MOVES[name].stride * build.leg * unit * gait;

/** Two bones from a joint to a goal (inverse kinematics): from, to: spots; first, second: how long the bones are; pole: towards
 *  where the joint between them bends. -> [where the first bone points, where the second] (units). A goal out of reach is
 *  reached for with a straight limb. */
export function reachOf(from, to, first, second, pole) {
    const way = sub(to, from), far = Math.min(first + second - 1e-6, Math.max(Math.abs(first - second) + 1e-6, Math.hypot(...way))), on = unit(way);
    const along = (first * first - second * second + far * far) / (2 * far), out = Math.sqrt(Math.max(0, first * first - along * along));
    let bend = sub(pole, times(on, dot(pole, on)));
    if (Math.hypot(...bend) < 1e-6) bend = cross(on, Math.abs(on[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]);
    const joint = add(times(on, along), times(unit(bend), out));
    return [unit(joint), unit(sub(times(on, far), joint))];
}

/** Is an eye shut at this time: a blink every few seconds, now and then two. luck: 0 .. 1, whose eye it is. Not a throw of the game's dice. */
export function blinks(time, luck) {
    const every = 2.6 + luck * 2.8, t = (time + luck * 19) % every;
    return t < BLINK || (Math.floor((time + luck * 19) / every) % 3 === 0 && t > BLINK * 2.2 && t < BLINK * 3.2);
}

/** The stance of a move (data/moves.js) for the body in space. name: the move; at: how many rounds of it have gone by (any number);
 *  gait: how much of the move the legs make (less than 1 under a long gown: short steps);
 *  feet: { Far, Near: [x, z] or nothing }: where a foot that stands is held on the ground, in the figure's units around where it stands.
 *  -> { lift: units the body stands lower than on straight legs, aims: { joint: [x, y, z]: where its bone points, as jointsOf counts },
 *       turns: {} (for whoever adds some), ankles: { Far, Near: [x, y over the ground, z] }, down: { Far, Near: does the foot stand },
 *       free: { Far, Near: [x, z] where the move alone has the foot } }
 *  The bones point as in the move, and then the ends are put where they belong (reachOf): a foot that comes near the ground
 *  stands on it, and where it is held; a hand that holds something is where that is held, whatever the body does. So one
 *  foot is always on the ground: the body stands as high as its longer leg reaches down. */
export function movedOf(build, name, at, gait = 1, { feet = {} } = {}) {
    const move = MOVES[name], spot = (at % 1 + 1) % 1 * move.frames, n = Math.floor(spot) % move.frames, next = (n + 1) % move.frames, share = spot - Math.floor(spot), aims = {};
    for (const [bone, dirs] of Object.entries(move.bones)) {
        const aim = [0, 1, 2].map((k) => dirs[n * 3 + k] + (dirs[next * 3 + k] - dirs[n * 3 + k]) * share);
        if (LEGS.test(bone) || bone === 'body') { aim[0] *= gait; aim[2] *= gait; } // and the gown hangs straight
        aims[bone] = unit(aim);
    }
    const joints = jointsOf(build), half = build.leg / 2, lean = (at) => swung(UP, aims.body, at), sides = [['Far', -1], ['Near', 1]];
    // Where the move has the ankles, from the hip; the body stands as high as the longer leg reaches down.
    const hips = {}, hang = {};
    for (const [side] of sides) {
        hips[side] = lean(joints[`leg${side}`].at);
        hang[side] = add(hips[side], times(add(aims[`leg${side}`], aims[`shin${side}`]), half));
    }
    const high = Math.max(-hang.Far[1], -hang.Near[1]), ankles = {}, down = {};
    for (const [side] of sides) {
        // A foot near the ground is set down on it (the nearer, the more), and held where it stands.
        const over = high + hang[side][1], set = over < NEAR ? over * (over / NEAR) ** 2 : over, held = feet[side];
        let [x, , z] = hang[side];
        down[side] = set < 0.35;
        if (down[side] && held) {
            const slip = Math.hypot(held[0] - x, held[1] - z), most = Math.min(1, SLIP / Math.max(slip, 1e-9));
            x += (held[0] - x) * most; z += (held[1] - z) * most;
        }
        ankles[side] = [x, set, z];
        if (set !== over || x !== hang[side][0] || z !== hang[side][2]) {
            [aims[`leg${side}`], aims[`shin${side}`]] = reachOf(hips[side], [x, set - high, z], half, half, add(aims[`leg${side}`], FORTH));
        }
    }
    // A hand that holds something: where that is held over the ground, before the shoulder, swaying a little in a walk.
    const swing = walks(name) ? Math.sin(at * Math.PI * 2) : 0;
    for (const [side, z] of sides) {
        const held = build.holds[side.toLowerCase()];
        if (!held) continue;
        const shoulder = lean(joints[`arm${side}`].at), rest = joints[`arm${side}`].at;
        const goal = [held.hand[0] + swing * held.sway[0], -build.shoulder - held.hand[1] - swing * held.sway[1] - high, rest[2]];
        [aims[`arm${side}`], aims[`fore${side}`]] = reachOf(shoulder, goal, build.arm / 2, build.arm / 2, [ELBOW[0], ELBOW[1], z * ELBOW[2]]);
        delete aims[`hand${side}`]; // it stays upright, and what it holds with it
    }
    return { lift: build.leg - high, aims, turns: {}, ankles, down, free: { Far: [hang.Far[0], hang.Far[2]], Near: [hang.Near[0], hang.Near[2]] } };
}
