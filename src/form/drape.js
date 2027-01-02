// What hangs over a figure (a cape), and what of the figure is solid under it. Pure.
// A cape is a sheet that hangs in an arc around the upright of its joint (sheetOf). Every part of the body and of what is worn
// on it is a solid that says how far any spot is from its skin (solidsOf: rods, balls, turned things: a signed distance to
// the figure). The sheet is laid over them (drape): each of its points goes straight out from the upright, past all that is
// solid on its way, and the cloth below, beside and above such a point comes with it, as cloth does that hangs from a
// shoulder or lies over an elbow. Nothing is remembered from one moment to the next: the same stance gives the same cape,
// no cape has to settle, and it does not jump where a limb comes to it from the side: there it rises over the limb as that
// comes under it.
import { BOW, hangs, radiusOf, scallopsOf, soft } from './shape.js';
import { both, turnedBy, undone } from './pose.js';

// cloth: units the cloth stays clear of what is solid, beyond the depth of its folds (as much again as a straight piece of the sheet between two
// of its points cuts off a round limb); held: so many of its uppermost rows are held at the throat
// and stay; reach: units a point goes out at the most, looked at every `each`; over what lies further out it is pushed less and less (from
// `fades` of its reach on); ease: units something that comes to a point's way from the side must be in it before the cloth lies wholly over it;
// gap: and how far before the cloth something that left it still holds it out;
// hangs: how much of what a point is pushed out is lost with each unit below it (cloth hangs nearly straight down from there, and where the
// sheet gets wider by itself it needs less of the push), lifts: above it, beside: to its sides;
// pieces: rods a bendy limb is taken for; shoulders: does the cloth lie over the pieces of an armour that sit on the shoulders (else they lie on it).
export const DRAPE = { cloth: 1.4, held: 2, reach: 24, each: 1.5, fades: 0.65, ease: 3, gap: 3, hangs: 0.1, lifts: 0.8, beside: 0.6, pieces: 4, shoulders: false };

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], times = (a, by) => [a[0] * by, a[1] * by, a[2] * by];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A sheet that hangs in an arc around the upright through `at` (a cape), as numbers. profile: [[radius, height] from below to above], its
 *  outline (a soft curve through these); arc: [from, how far] in radians at its hem; hang: [the height from which it falls in folds, the height
 *  of its hem]; hem: its scallops (given, or as many as suit its arc).
 *  -> its points in rows from its upper end (row 0) to the hem, `across + 1` in a row: sin, cos: which way out from the upright each lies;
 *     plain: how far out, without its folds; fold: how much further in a fold; lean: how the folds turn its face; y, slack: for each row its
 *     height and how far its plain must stay from what is solid; step: and how far its points are from each other;
 *     uv: its picture runs once along it, from its upper end (above) to its hem (below); wide, high: units its picture is. */
export function sheetOf({ at = [0, 0, 0], profile: given, arc, hang = null, hem: scallops = null }) {
    const profile = given.length > 2 ? soft(given) : given, hem = scallops ?? scallopsOf(arc), across = hem * 2, rows = profile.length - 1, far = [0];
    for (let n = 1; n <= rows; n++) far.push(far[n - 1] + Math.hypot(profile[n][0] - profile[n - 1][0], profile[n][1] - profile[n - 1][1]));
    const long = far[rows] || 1, most = Math.max(...profile.map(([radius]) => radius)), count = (rows + 1) * (across + 1);
    const [above, below] = hang ?? [Math.max(...profile.map(([, y]) => y)), Math.min(...profile.map(([, y]) => y))];
    const sheet = { at, across, rows, hem, count, wide: arc[1] * most, high: Math.max(2, long), y: new Float32Array(rows + 1), slack: new Float32Array(rows + 1), step: new Float32Array(rows + 1),
        sin: new Float32Array(count), cos: new Float32Array(count), plain: new Float32Array(count), fold: new Float32Array(count), lean: new Float32Array(count), uv: new Float32Array(count * 2), mid: new Float32Array(count * 3) };
    for (let j = 0; j <= rows; j++) {
        const [radius, y] = profile[rows - j], down = Math.min(1, Math.max(0, (above - y) / (above - below || 1)));
        sheet.y[j] = y;
        for (let i = 0; i <= across; i++) {
            const along = i / across, hung = hangs(arc, hem, down, along), turn = arc[0] + arc[1] / 2 + hung.around * (along - 0.5), n = j * (across + 1) + i;
            sheet.sin[n] = Math.sin(turn); sheet.cos[n] = Math.cos(turn);
            sheet.plain[n] = radius * hung.plain; sheet.fold[n] = radius * (hung.out - hung.plain); sheet.lean[n] = hung.lean;
            sheet.uv[n * 2] = along; sheet.uv[n * 2 + 1] = far[rows - j] / long;
            if (i === hem) { sheet.slack[j] = radius * hung.deep + DRAPE.cloth; sheet.step[j] = radius * hung.around / across; }
        }
    }
    return sheet;
}

/** Where the points of a sheet are, and which way they face. out: how far each is pushed out from where it hangs by itself (drape), or nothing.
 *  Written into spots and normals (three numbers a point, row by row). Its face is that of the cloth without its folds, turned by them. */
export function laid(sheet, out = null, spots = new Float32Array(sheet.count * 3), normals = new Float32Array(sheet.count * 3)) {
    const { at, across, rows, count, sin, cos, plain, fold, lean, y, mid } = sheet, wide = across + 1;
    for (let n = 0; n < count; n++) {
        const k = n * 3, r = plain[n] + (out ? out[n] : 0);
        mid[k] = at[0] + sin[n] * r; mid[k + 1] = at[1] + y[Math.floor(n / wide)]; mid[k + 2] = at[2] + cos[n] * r;
        spots[k] = mid[k] + sin[n] * fold[n]; spots[k + 1] = mid[k + 1]; spots[k + 2] = mid[k + 2] + cos[n] * fold[n];
    }
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= across; i++) {
        const n = j * wide + i, left = (n - (i > 0 ? 1 : 0)) * 3, right = (n + (i < across ? 1 : 0)) * 3, over = (n - (j > 0 ? wide : 0)) * 3, under = (n + (j < rows ? wide : 0)) * 3;
        // Along its row, and up it: what stands on both is its face.
        let ax = mid[right] - mid[left], ay = mid[right + 1] - mid[left + 1], az = mid[right + 2] - mid[left + 2];
        const bx = mid[over] - mid[under], by = mid[over + 1] - mid[under + 1], bz = mid[over + 2] - mid[under + 2], long = Math.hypot(ax, ay, az) || 1;
        ax /= long; ay /= long; az /= long;
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const size = Math.hypot(nx, ny, nz) || 1;
        nx = nx / size - lean[n] * ax; ny = ny / size - lean[n] * ay; nz = nz / size - lean[n] * az;
        normals[n * 3] = nx; normals[n * 3 + 1] = ny; normals[n * 3 + 2] = nz;
    }
    return { spots, normals };
}

/** What of a figure is solid for what hangs on the joint `within`: its parts (body.js), but not its head, not what it carries in a hand, not
 *  what hangs itself and not what lies over that (`over`: a collar, a clasp). placed: where its joints are (pose.js, placedOf).
 *  -> [{ kind: 'rod' | 'ball' | 'turned', ..., on: its joint, line: [from, along, within]: it lies within so far of that line }] in the space of that joint */
export function solidsOf(parts, placed, within) {
    const home = placed[within], undo = undone(home.whole), solids = [], seats = {};
    const seat = (on) => {
        if (!seats[on]) { const turn = both(undo, placed[on].whole), from = turnedBy(undo, sub(placed[on].at, home.at)); seats[on] = { spot: (p) => add(from, turnedBy(turn, p)), way: (v) => turnedBy(turn, v) }; }
        return seats[on];
    };
    const rod = (a, b, ra, rb) => { const ab = sub(b, a), long = dot(ab, ab); solids.push({ kind: 'rod', a, ab, per: long > 1e-9 ? 1 / long : 0, ra, rb, line: [a, ab, Math.max(ra, rb)] }); };
    for (const part of parts) {
        if (part.on === within || part.on === 'head' || part.carried || part.arc || part.over || (part.shoulder && !DRAPE.shoulders)) continue;
        const { spot, way } = seat(part.on), before = solids.length;
        if (part.shape === 'limb') { const more = part.swell?.[0] ?? 0; rod(spot(part.from), spot(part.to), part.r[0] + more, part.r[1] + more); }
        if (part.shape === 'hose') {
            // As the stage bends it: in a bow from its joint past the next to its end.
            const [from, to] = part.span ?? [0, 1], start = spot([0, 0, 0]), via = seat(part.via), knee = via.spot([0, 0, 0]), end = via.spot(part.end), what = { r0: part.r[0], mid: part.r[1], r1: part.r[2], swell: part.swell };
            const bow = add(knee, times(sub(knee, times(add(start, end), 0.5)), BOW)), at = (k) => { const t = from + (to - from) * k; return add(add(times(start, (1 - t) ** 2), times(bow, 2 * t * (1 - t))), times(end, t * t)); };
            for (let n = 0; n < DRAPE.pieces; n++) rod(at(n / DRAPE.pieces), at((n + 1) / DRAPE.pieces), radiusOf(what, n / DRAPE.pieces), radiusOf(what, (n + 1) / DRAPE.pieces));
        }
        if (part.shape === 'ball') { const at = spot(part.at); solids.push({ kind: 'ball', at, r: part.r, axes: [way([1, 0, 0]), way([0, 1, 0]), way([0, 0, 1])], line: [at, [0, 0, 0], Math.max(...part.r)] }); }
        if (part.shape === 'turned') {
            const ys = part.profile.map(([, y]) => y), low = Math.min(...ys), top = Math.max(...ys), most = Math.max(...part.profile.map(([radius]) => radius));
            const up = way([0, 1, 0]), at = spot(part.at);
            solids.push({ kind: 'turned', at, up, profile: part.profile, low, top, line: [add(at, times(up, low)), times(up, top - low), most] });
        }
        for (let n = before; n < solids.length; n++) solids[n].on = part.on;
    }
    return solids;
}

const OUT = [0, 0, 0]; // which way is out of the solid that was asked last
const FAR = {
    /** A rod with round ends, thicker at one: from the nearest spot of its middle line. */
    rod({ a, ab, per, ra, rb }, x, y, z) {
        const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(1, Math.max(0, (px * ab[0] + py * ab[1] + pz * ab[2]) * per));
        const vx = px - ab[0] * t, vy = py - ab[1] * t, vz = pz - ab[2] * t, far = Math.sqrt(vx * vx + vy * vy + vz * vz);
        if (far > 1e-9) { OUT[0] = vx / far; OUT[1] = vy / far; OUT[2] = vz / far; } else { OUT[0] = 0; OUT[1] = 0; OUT[2] = 1; }
        return far - ra - (rb - ra) * t;
    },
    /** A ball that is not as thick each way, turned as its joint is. */
    ball({ at, r, axes: [ax, ay, az] }, x, y, z) {
        const vx = x - at[0], vy = y - at[1], vz = z - at[2];
        const qx = (vx * ax[0] + vy * ax[1] + vz * ax[2]) / r[0], qy = (vx * ay[0] + vy * ay[1] + vz * ay[2]) / r[1], qz = (vx * az[0] + vy * az[1] + vz * az[2]) / r[2], k0 = Math.sqrt(qx * qx + qy * qy + qz * qz);
        if (k0 < 1e-6) { OUT[0] = ax[0]; OUT[1] = ax[1]; OUT[2] = ax[2]; return -Math.min(r[0], r[1], r[2]); }
        const gx = qx / r[0], gy = qy / r[1], gz = qz / r[2], k1 = Math.sqrt(gx * gx + gy * gy + gz * gz);
        OUT[0] = (gx * ax[0] + gy * ay[0] + gz * az[0]) / k1; OUT[1] = (gx * ax[1] + gy * ay[1] + gz * az[1]) / k1; OUT[2] = (gx * ax[2] + gy * ay[2] + gz * az[2]) / k1;
        return k0 * (k0 - 1) / k1;
    },
    /** Something turned on a lathe: from its side at that height, or from its end. */
    turned({ at, up, profile, low, top }, x, y, z) {
        const vx = x - at[0], vy = y - at[1], vz = z - at[2], high = vx * up[0] + vy * up[1] + vz * up[2], rx = vx - up[0] * high, ry = vy - up[1] * high, rz = vz - up[2] * high, out = Math.sqrt(rx * rx + ry * ry + rz * rz);
        const where = Math.min(top, Math.max(low, high));
        let girth = 0;
        for (let n = 1; n < profile.length; n++) {
            const [r0, y0] = profile[n - 1], [r1, y1] = profile[n];
            if (where >= Math.min(y0, y1) && where <= Math.max(y0, y1)) girth = Math.max(girth, y1 === y0 ? Math.max(r0, r1) : r0 + (r1 - r0) * (where - y0) / (y1 - y0));
        }
        const side = out - girth, end = high > where ? high - top : high < where ? low - high : Math.max(low - high, high - top), sign = high - (low + top) / 2 > 0 ? 1 : -1;
        const sx = out > 1e-9 ? rx / out : 0, sy = out > 1e-9 ? ry / out : 0, sz = out > 1e-9 ? rz / out : 1;
        if (side > 0 && end > 0) { const far = Math.hypot(side, end); OUT[0] = (sx * side + up[0] * sign * end) / far; OUT[1] = (sy * side + up[1] * sign * end) / far; OUT[2] = (sz * side + up[2] * sign * end) / far; return far; }
        if (side > end) { OUT[0] = sx; OUT[1] = sy; OUT[2] = sz; return side; }
        OUT[0] = up[0] * sign; OUT[1] = up[1] * sign; OUT[2] = up[2] * sign;
        return end;
    }
};

/** How far a spot is from the skin of what is solid (less than 0: inside it). */
export function farFrom(solids, x, y, z) {
    let least = Infinity;
    for (const solid of solids) { const far = FAR[solid.kind](solid, x, y, z); if (far < least) least = far; }
    return least;
}

const NEAR = []; // what is solid near the way of the point that is asked
const between = (low, high, value) => Math.min(high, Math.max(low, value));

/** Lays a sheet over what is solid. -> out: how far each of its points is out from where it hangs by itself (written into `out`, if given).
 *  sheet.eased says for each point whether it is pushed less than all the way (something is only coming under it, or is too far out). */
export function drape(sheet, solids, out = new Float32Array(sheet.count)) {
    const { at, across, rows, sin, cos, plain, y, slack, step } = sheet, wide = across + 1, first = DRAPE.held, { reach, each } = DRAPE, steps = Math.round(reach / each);
    const eased = sheet.eased ??= new Uint8Array(sheet.count);
    out.fill(0); eased.fill(0);
    if (!solids.length) return out;
    for (let j = first; j <= rows; j++) {
        // Only what is solid at the height of a row can be in the way of its points (they go out, not up or down): seen from above, each such
        // thing lies within a round there.
        const high = at[1] + y[j], room = slack[j], rounds = [];
        for (const solid of solids) {
            const [[ax, ay, az], [bx, by, bz], within] = solid.line, near = within + room;
            let t0 = 0, t1 = 1;
            if (Math.abs(by) > 1e-9) { const a = (high - near - ay) / by, b = (high + near - ay) / by; t0 = Math.max(0, Math.min(a, b)); t1 = Math.min(1, Math.max(a, b)); } else if (Math.abs(ay - high) > near) continue;
            if (t0 > t1) continue;
            rounds.push(solid, ax + bx * (t0 + t1) / 2, az + bz * (t0 + t1) / 2, Math.hypot(bx, bz) * (t1 - t0) / 2 + near);
        }
        if (rounds.length) for (let i = 0; i <= across; i++) push(j * wide + i, rounds, high, room);
    }
    /** One point goes out of what is in its way. */
    function push(n, rounds, oy, room) {
        const ox = at[0] + sin[n] * plain[n], oz = at[2] + cos[n] * plain[n];
        NEAR.length = 0;
        for (let k = 0; k < rounds.length; k += 4) {
            const mx = rounds[k + 1] - ox, mz = rounds[k + 2] - oz, along = between(0, reach, mx * sin[n] + mz * cos[n]), dx = mx - sin[n] * along, dz = mz - cos[n] * along;
            if (dx * dx + dz * dz < rounds[k + 3] ** 2) NEAR.push(rounds[k]);
        }
        if (!NEAR.length) return;
        // On its way out: every stretch where something solid is nearer than the cloth may come (a run of steps), from the innermost out.
        const clear = (far) => farFrom(NEAR, ox + sin[n] * far, oy, oz + cos[n] * far) - room;
        const edge = (inside, outside) => { for (let k = 0; k < 6; k++) { const half = (inside + outside) / 2; if (clear(half) < 0) inside = half; else outside = half; } return outside; };
        let from = -1, deep = 0;
        for (let k = 0; k <= steps + 1; k++) {
            const free = k > steps ? 0 : clear(k * each);
            if (free < 0 && k <= steps) { if (from < 0) { from = k; deep = 0; } deep = Math.max(deep, -free); continue; }
            if (from < 0) continue;
            // It ends here: the cloth goes out to its end, if it began at the cloth or is deep in its way; less if it only grazes its way, or lies far out.
            const start = from === 0 ? 0 : edge(from * each, (from - 1) * each), end = k > steps ? reach : edge((k - 1) * each, k * each);
            const much = Math.max(between(0, 1, deep / DRAPE.ease), between(0, 1, 1 - start / DRAPE.gap)) * between(0, 1, (reach - end) / (reach * (1 - DRAPE.fades)));
            if (much < 1) eased[n] = 1;
            if (end * much > out[n]) out[n] = end * much;
            from = -1;
        }
    }
    // And the cloth around such a point comes with it: beside it, then below it (where it hangs straight down from it), then above it.
    for (let j = first; j <= rows; j++) {
        const lost = DRAPE.beside * step[j];
        for (let i = 1; i <= across; i++) { const n = j * wide + i; if (out[n - 1] - lost > out[n]) out[n] = out[n - 1] - lost; }
        for (let i = across - 1; i >= 0; i--) { const n = j * wide + i; if (out[n + 1] - lost > out[n]) out[n] = out[n + 1] - lost; }
    }
    for (let j = first + 1; j <= rows; j++) { const lost = DRAPE.hangs * (y[j - 1] - y[j]); for (let i = 0; i <= across; i++) { const n = j * wide + i, with_ = out[n - wide] - lost - Math.max(0, plain[n] - plain[n - wide]); if (with_ > out[n]) out[n] = with_; } }
    for (let j = rows - 1; j >= first; j--) { const lost = DRAPE.lifts * (y[j] - y[j + 1]); for (let i = 0; i <= across; i++) { const n = j * wide + i; if (out[n + wide] - lost > out[n]) out[n] = out[n + wide] - lost; } }
    return out;
}

/** What a second sheet on the same upright, as many points across (the band at a cape's hem), is pushed out: as the first is at its heights. */
export function follows(sheet, out, other, into = new Float32Array(other.count)) {
    const wide = sheet.across + 1;
    for (let j = 0; j <= other.rows; j++) {
        let under = 1;
        while (under < sheet.rows && sheet.y[under] > other.y[j]) under++;
        const share = between(0, 1, (sheet.y[under - 1] - other.y[j]) / (sheet.y[under - 1] - sheet.y[under] || 1));
        for (let i = 0; i <= other.across; i++) into[j * wide + i] = out[(under - 1) * wide + i] + (out[under * wide + i] - out[(under - 1) * wide + i]) * share;
    }
    return into;
}
