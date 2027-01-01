// How a figure stands and walks, as numbers, for a build (data/looks.js) and a place in its step. Pure.
// poseOf: its joints seen from the side, where the step is worked out. jointsOf and turnsOf: the same stance for the
// figure in space (stage/figure.js): where its joints sit in each other, and how far each is turned.
// movedOf: the stance of a move that was taken from people moving (data/moves.js): where every bone points.

import { MOVES } from '../data/moves.js';

const STEP = 0.38, ARMS = 0.42, LIFT = 6, KNEE = 2.4, BEND = 8, FOREARM = 0.35, SAG = 6, SHOULDER = 0.25;
const along = ([x, y], angle, far) => [x + Math.sin(angle) * far, y + Math.cos(angle) * far];
const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** phase: where the legs are in their step, in radians; 0 stands still. Feet at 0, up is minus, the doodle looks to the right.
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

const HELD = ['arm', 'fore', 'hand'], LEGS = /^(leg|shin)/;

/** The gait (see movedOf) of somebody in a long gown. */
export const GOWNED = 0.6;

/** Is it a walk: a move that gets somewhere. */
export const walks = (name) => MOVES[name].stride !== undefined;

/** Metres a figure of this build gets in one round of a walk. unit: metres one unit of the build is. gait: see movedOf. */
export const roundOf = (build, name, unit, gait = 1) => MOVES[name].stride * build.leg * unit * gait;

/** The stance of a move (data/moves.js) for the body in space. name: the move; at: how many rounds of it have gone by (any number);
 *  gait: how much of the move the legs make (less than 1 under a long gown: short steps).
 *  -> { lift: units the body stands lower than on straight legs, aims: { joint: [x, y, z]: where its bone points, as jointsOf counts },
 *       turns: { joint: [x, y, z] in radians } for an arm whose hand holds something: that goes where it is held }
 *  One foot is always on the ground: the body stands as high as its longer leg reaches down. */
export function movedOf(build, name, at, gait = 1) {
    const move = MOVES[name], spot = (at % 1 + 1) % 1 * move.frames, n = Math.floor(spot) % move.frames, next = (n + 1) % move.frames, share = spot - Math.floor(spot), aims = {}, turns = {};
    for (const [bone, dirs] of Object.entries(move.bones)) {
        const aim = [0, 1, 2].map((k) => dirs[n * 3 + k] + (dirs[next * 3 + k] - dirs[n * 3 + k]) * share);
        if (LEGS.test(bone) || bone === 'body') { aim[0] *= gait; aim[2] *= gait; } // and the gown hangs straight
        const long = Math.hypot(...aim);
        aims[bone] = aim.map((v) => v / long);
    }
    const reach = (side) => -(aims[`leg${side}`][1] + aims[`shin${side}`][1]) * build.leg / 2;
    const held = turnsOf(build, walks(name) ? at * Math.PI * 2 : 0).turns;
    for (const side of ['Far', 'Near']) if (build.holds[side.toLowerCase()]) for (const joint of HELD) {
        turns[joint + side] = held[joint + side];
        delete aims[joint + side];
    }
    return { lift: build.leg - Math.max(reach('Far'), reach('Near')), aims, turns };
}
