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
