// How thick a limb is along its length. Pure; the painter (src/ink/parts.js) and the stage (src/stage/figure.js) both ask.

/** what: { r0: at its start, r1: at its end, swell: [how much thicker it gets between them, where that is most (0 .. 1)] or none };
 *  t: how far along it, 0 .. 1 -> its radius there. A limb has flesh: it swells where the muscle lies and is lean at the joint. */
export function radiusOf({ r0, r1, swell }, t) {
    const along = Math.min(1, Math.max(0, t)), plain = r0 + (r1 - r0) * along;
    if (!swell) return plain;
    const [much, where] = swell;
    return plain + much * Math.sin(Math.PI * along ** (Math.log(0.5) / Math.log(where))) ** 1.5;
}

/** The most it gets anywhere. */
export const thickest = (what) => Math.max(...Array.from({ length: 11 }, (_, n) => radiusOf(what, n / 10)));
