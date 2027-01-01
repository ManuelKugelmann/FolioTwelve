// How a doodle stands and walks, as numbers: where its joints are for a build (data/looks.js) and a place in its step. Pure.

const STEP = 0.38, ARMS = 0.42, LIFT = 4, KNEE = 1.5, BEND = 5, FOREARM = 0.35, SAG = 4, SHOULDER = 0.25;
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
