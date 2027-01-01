// How thick a limb is along its length. Pure; the painter (src/ink/parts.js) and the stage (src/stage/figure.js) both ask.

/** what: { r0: at its start, r1: at its end, mid: half-way (none: half-way between the two),
 *          swell: [how much thicker it gets between them, where that is most (0 .. 1)] or none };
 *  t: how far along it, 0 .. 1 -> its radius there. A limb has a little flesh: it swells where the muscle lies. */
export function radiusOf({ r0, r1, mid, swell }, t) {
    const along = Math.min(1, Math.max(0, t));
    const plain = mid === undefined ? r0 + (r1 - r0) * along : along < 0.5 ? r0 + (mid - r0) * along * 2 : mid + (r1 - mid) * (along * 2 - 1);
    if (!swell) return plain;
    const [much, where] = swell, part = mid === undefined ? along : along * 2 % 1 || (along === 1 ? 1 : 0); // a limb of two bones swells in each
    return plain + much * Math.sin(Math.PI * part ** (Math.log(0.5) / Math.log(where))) ** 1.5;
}

/** The most it gets anywhere. */
export const thickest = (what) => Math.max(...Array.from({ length: 11 }, (_, n) => radiusOf(what, n / 10)));

/** How what hangs in an arc (a cape) differs from the plain round. fold: how deep its folds are at the hem, in shares of how far out it
 *  hangs there; turn: [the share of the arc at each open edge that turns in to the body, by how much]; clasp: radians it goes around at
 *  its upper end, where it is held together; rise: how soon below that it has opened to its arc. */
export const HANG = { fold: 0.05, turn: [0.08, 0.16], clasp: Math.PI * 2 * 0.86, rise: 2.5 };

/** What hangs, at one spot. arc: [from, how far] at the hem; hem: its scallops (two to a fold); down: 0 at its upper end to 1 at the hem;
 *  along: 0 to 1 along it. -> { around: radians it goes around at that height; out: how far out it is there, in shares of the plain round;
 *  least: the least it is out at that height and place, in the depth of a fold; lean: how its folds turn its face } */
export function hangs(arc, hem, down, along) {
    const deep = HANG.fold * down ** 1.4, around = arc[1] + Math.max(0, HANG.clasp - arc[1]) * (1 - down) ** HANG.rise;
    const edge = Math.max(0, 1 - Math.min(along, 1 - along) / HANG.turn[0]), inward = 1 - HANG.turn[1] * edge * edge * (0.4 + 0.6 * down ** 1.4);
    const wave = along * Math.PI * hem;
    return { around, out: (1 + deep * Math.sin(wave)) * inward, least: (1 - deep) * inward, lean: deep * Math.cos(wave) * Math.PI * hem / arc[1] * 0.5 };
}

/** As many scallops as suit an arc. */
export const scallopsOf = (arc) => Math.round(arc[1] * 5);
