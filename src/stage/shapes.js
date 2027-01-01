// Real shapes for what sits on a head, in the units of its joint: a shell (a cap of hair, a hood: a part of a round
// with the face left free), the face (its drawing wrapped on the front of the head) and a lock of hair (a card that is
// rooted on the skull and stays where it grows, bent along its length). Unlike the cards of figure.js these do not turn
// to the eye: they have their place and depth as things have. x is where the head looks, y up, z its right.
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

function shapeOf(spots, normals, uvs, index) {
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(new Float32Array(spots), 3));
    shape.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
    shape.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    shape.setIndex(index);
    return shape;
}
/** The faces of a grid of (across + 1) x (down + 1) points, row by row. */
function grid(across, down) {
    const index = [];
    for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) {
        const a = j * (across + 1) + i;
        index.push(a, a + across + 1, a + 1, a + 1, a + across + 1, a + across + 2);
    }
    return index;
}

/** A shell: the part of a round within `reach` radians of its crown, which is tipped back by `tip` radians (a head: all
 *  of it, upright, and narrower towards the chin by `chin`).
 *  Its picture runs once around it from left to right, and from the crown (above) to its rim (below).
 *  -> { shape, wide, high: units its picture is } */
export function shellShape({ at, r: [rx, ry, rz], hood: [reach, tip] = [Math.PI, 0], chin = 0 }) {
    const AROUND = 24, DOWN = 10, crown = new Vector3(-Math.sin(tip), Math.cos(tip), 0), side = new Vector3(0, 0, 1), fore = new Vector3().crossVectors(crown, side);
    const spots = [], normals = [], uvs = [];
    for (let j = 0; j <= DOWN; j++) for (let i = 0; i <= AROUND; i++) {
        const angle = reach * j / DOWN, turn = (i / AROUND + 0.5) * Math.PI * 2; // the ends of its picture meet at the back
        const out = crown.clone().multiplyScalar(Math.cos(angle)).addScaledVector(fore, Math.sin(angle) * Math.cos(turn)).addScaledVector(side, Math.sin(angle) * Math.sin(turn));
        const taper = 1 - chin * Math.max(0, -out.y) ** 1.5;
        spots.push(at[0] + out.x * rx * taper, at[1] + out.y * ry, at[2] + out.z * rz * taper);
        normals.push(out.x, out.y, out.z);
        uvs.push(i / AROUND, 1 - j / DOWN);
    }
    return { shape: shapeOf(spots, normals, uvs, grid(AROUND, DOWN)), wide: Math.PI * (rx + rz) * 0.6, high: reach * ry };
}

/** A soft curve through the points of an outline (Catmull-Rom), `each` steps a span. */
function soft(profile, each = 3) {
    const at = (n) => profile[Math.min(profile.length - 1, Math.max(0, n))], points = [profile[0]];
    for (let n = 0; n < profile.length - 1; n++) for (let step = 1; step <= each; step++) {
        const t = step / each, [a, b, c, d] = [at(n - 1), at(n), at(n + 1), at(n + 2)];
        points.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
    }
    return points;
}

const TURN_IN = [0.16, 0.16]; // the share of an arc at each of its open edges that turns in to the body, and by how much of how far out it hangs
const CLASP = Math.PI * 2 * 0.86; // how far around what hangs is at its upper end, where it is held together
const FOLD = 0.05; // how deep the folds of what hangs are at its hem, in shares of how far out it hangs there

/** Something turned on a lathe around the upright through `at` (a hat): profile: [[radius, height] from below to above];
 *  arc: [from, how far] in radians: only that part of the round (a cape; 0 is the figure's right, its back at three quarters of a turn).
 *  What is an arc hangs: its outline is a soft curve through the profile, and it falls in folds that deepen from `hang[0]`
 *  (a height) down to `hang[1]`, half as many as `hem`, the scallops of its lower edge (given, or as many as suit its arc).
 *  At its upper end it is nearly closed around, and opens to its arc towards the hem.
 *  Its picture runs once around it (or along its arc), and from its upper end (above) to its lower (below).
 *  -> { shape, wide, high: units its picture is; hem } */
export function latheShape({ at, profile: given, arc = null, hang = null, hem: scallops = null }) {
    const profile = arc && given.length > 2 ? soft(given) : given, hem = arc ? scallops ?? Math.round(arc[1] * 5) : 0, AROUND = arc ? hem * 2 : 22, spots = [], normals = [], uvs = [], far = [0];
    for (let n = 1; n < profile.length; n++) far.push(far[n - 1] + Math.hypot(profile[n][0] - profile[n - 1][0], profile[n][1] - profile[n - 1][1]));
    const long = far.at(-1) || 1, rows = profile.length - 1, most = Math.max(...profile.map(([radius]) => radius));
    const [above, below] = hang ?? [Math.max(...profile.map(([, y]) => y)), Math.min(...profile.map(([, y]) => y))];
    for (let j = 0; j <= rows; j++) {
        const [radius, y] = profile[rows - j], before = profile[Math.min(rows, rows - j + 1)], after = profile[Math.max(0, rows - j - 1)];
        // It faces away from the upright, and up or down as its outline runs there.
        const run = [before[0] - after[0], before[1] - after[1]], slope = Math.hypot(...run) || 1, out = run[1] / slope, up = -run[0] / slope;
        const down = Math.min(1, Math.max(0, (above - y) / (above - below || 1))), deep = arc ? FOLD * down ** 1.4 : 0;
        // It is held together at the throat and falls open from there: further around above than at its hem.
        const around = arc ? arc[1] + Math.max(0, CLASP - arc[1]) * (1 - down) ** 2.5 : 0;
        for (let i = 0; i <= AROUND; i++) {
            const turn = arc ? arc[0] + arc[1] / 2 + around * (i / AROUND - 0.5) : (i / AROUND + 0.75) * Math.PI * 2, x = Math.sin(turn), z = Math.cos(turn);
            // Towards its open edges it turns in to the body, more so further down: a sheet hangs, it does not stand off like a board.
            const edge = arc ? Math.max(0, 1 - Math.min(i, AROUND - i) / (AROUND * TURN_IN[0])) : 0, inward = 1 - TURN_IN[1] * edge * edge * (0.4 + 0.6 * deep / FOLD);
            const wave = i / AROUND * Math.PI * hem, fold = (1 + deep * Math.sin(wave)) * inward, lean = arc ? deep * Math.cos(wave) * Math.PI * hem / arc[1] * 0.5 : 0;
            spots.push(at[0] + x * radius * fold, at[1] + y, at[2] + z * radius * fold);
            normals.push((x - lean * z) * out, up, (z + lean * x) * out);
            uvs.push(i / AROUND, far[rows - j] / long);
        }
    }
    return { shape: shapeOf(spots, normals, uvs, grid(AROUND, rows)), wide: arc ? arc[1] * most : Math.PI * most * 1.2, high: Math.max(2, long), hem };
}

/** The front of a head, for the drawing of its face: as wide and as high as `share` of the head, a little before its skin.
 *  Seen from the front it is the drawing as it was drawn; from the side it goes around the head with it. */
export function faceShape({ at, r: [rx, ry, rz], chin = 0 }, share) {
    const ACROSS = 10, UPS = 8, spots = [], normals = [], uvs = [];
    for (let j = 0; j <= UPS; j++) for (let i = 0; i <= ACROSS; i++) {
        const u = i / ACROSS, v = 1 - j / UPS, z = (0.5 - u) * 2 * share * rx, y = (v - 0.5) * 2 * share * ry, taper = 1 - chin * Math.max(0, -y / ry) ** 1.5;
        const x = rx * taper * Math.sqrt(Math.max(0.04, 1 - (z / rz / taper) ** 2 - (y / ry) ** 2)) * 1.04 + 0.3, long = Math.hypot(x / rx, y / ry, z / rz);
        spots.push(at[0] + x, at[1] + y, at[2] + z);
        normals.push(x / rx / long, y / ry / long, z / rz / long);
        uvs.push(u, v);
    }
    return shapeOf(spots, normals, uvs, grid(ACROSS, UPS));
}

/** Locks of hair as one shape with one picture: each a strip from its root along `grows`, `long` units and `wide`, that
 *  bends by `bend` radians towards the head on its way and is turned by `turn` radians about the way it grows (so not
 *  every lock is seen from its edge at once). edge: [how much broader, how much longer at each end (as a share of its
 *  length)] the picture is than the lock in it. Lit as the skull is where it is rooted. */
export function locksShape(locks, [broader, longer]) {
    const ROWS = 5, spots = [], normals = [], uvs = [], index = [];
    for (const { root, grows, long, wide, bend = 0, turn = 0 } of locks) {
        const first = spots.length / 3, way = new Vector3(...grows).normalize(), out = new Vector3(root[0], root[1] * 0.6, root[2]).normalize(), across = new Vector3().crossVectors(way, out);
        if (across.lengthSq() < 1e-4) across.set(0, 0, 1);
        across.normalize();
        const lift = new Vector3().crossVectors(across, way).normalize(), room = long * longer, whole = long + 2 * room, half = wide / 2 * broader;
        const broad = across.clone().applyAxisAngle(way, turn), spot = new Vector3(...root).addScaledVector(way, -room), going = way.clone();
        // Before its root it goes straight on into the head, after it it bends.
        for (let j = 0; j <= ROWS; j++) {
            if (j) {
                going.copy(way).applyAxisAngle(across, -bend * Math.min(1, Math.max(0, (j / ROWS * whole - room) / long)));
                spot.addScaledVector(going, whole / ROWS);
            }
            for (const [u, sign] of [[0, -1], [1, 1]]) {
                spots.push(spot.x + broad.x * sign * half, spot.y + broad.y * sign * half, spot.z + broad.z * sign * half);
                normals.push(lift.x * 0.5 + out.x, lift.y * 0.5 + out.y, lift.z * 0.5 + out.z);
                uvs.push(u, 1 - j / ROWS); // the root above in its picture
            }
        }
        index.push(...grid(1, ROWS).map((n) => n + first));
    }
    return shapeOf(spots, normals, uvs, index);
}
