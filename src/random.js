// Luck without Math.random: the same seed always gives the same world, and every rule has its own luck,
// named by what it is about (seed, hour, rule, subject), so one rule never disturbs the luck of another.

/** A number 0..1 that depends on its parts alone. */
export function chance(...parts) {
    let h = 2166136261;
    for (const c of parts.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** One of a list. */
export const pick = (list, ...parts) => list[Math.floor(chance(...parts) * list.length)];

/** A die of a hundred sides, 1..100. */
export const d100 = (...parts) => 1 + Math.floor(chance(...parts) * 100);

/** A row of numbers 0..1, for a hand that draws: the same seed draws the same line. */
export function seeded(seed) {
    let n = 0;
    return () => chance(seed, n++);
}
