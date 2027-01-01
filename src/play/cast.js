// A few figures standing side by side in a small window of their own: the wardrobe's pictures, the title page.
import { UNIT } from '../data/looks.js';
import { jointsOf, movedOf } from '../form/pose.js';
import { solidOf } from '../ink/face.js';
import { createStage } from '../stage/stage.js';

const OPENING = 24, GAP = 1.15, ROOM = 1.16, TURNED = 1.1; // degrees from top to bottom; metres between two; how much more than the tallest is seen; how far they turn to the eye

/** builds: the bodies, from left to right. -> { dress(n, parts, inks), close } */
export function createCast(canvas, builds) {
    const stage = createStage(canvas, { across: OPENING, least: OPENING, most: OPENING });
    const figures = builds.map((build, n) => {
        const one = stage.figure({ joints: jointsOf(build), scale: UNIT * build.tall });
        one.pose(movedOf(build, 'idle', n * 0.37));
        one.turn(TURNED);
        one.put([(n - (builds.length - 1) / 2) * GAP, 0]);
        return one;
    });
    const high = Math.max(...builds.map((build) => (build.head[3] - build.head[1] + 14) * UNIT * build.tall)) * ROOM, half = Math.tan(OPENING * Math.PI / 360);
    stage.run(() => {
        // Far enough to see the tallest from head to foot, and all of them from left to right.
        const box = canvas.getBoundingClientRect(), far = Math.max(high / 2 / half, (builds.length * GAP) / 2 / (half * (box.width / box.height || 1)));
        stage.look([0, high * 0.5, far], [0, high * 0.46, 0]);
    });
    return {
        /** What the n-th has on from now on. parts: as src/form/body.js makes them. */
        dress(n, parts, inks) { figures[n].dress(solidOf(parts, inks)); },
        close: stage.close
    };
}
