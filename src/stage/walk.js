// Walking on the ground of a scene, as numbers: points are [x, z] in metres. Pure.

/** One step of `reach` metres from a point towards another. -> [x, z, arrived] */
export function toward([x, z], [toX, toZ], reach) {
    const far = Math.hypot(toX - x, toZ - z);
    if (far <= reach || far === 0) return [toX, toZ, true];
    return [x + (toX - x) * reach / far, z + (toZ - z) * reach / far, false];
}

/** Where the n-th who follows wants to stand: in a row behind the back of the one in front (side: 1 looks right, -1 left), each a little nearer to the eye, so nobody covers anybody. */
export const inRow = ([frontX, frontZ], side, n, gap) => [frontX - side * gap * n, frontZ + gap * 0.3 * n];

/** A point kept inside { x: [from, to], z: [from, to] }. */
export const within = ([x, z], bounds) => [Math.min(bounds.x[1], Math.max(bounds.x[0], x)), Math.min(bounds.z[1], Math.max(bounds.z[0], z))];

/** Where the n-th of those who stand at one spot stands, so nobody covers anybody. */
export function beside([x, z], n) {
    const side = n === 0 ? 0 : (n % 2 ? 1 : -1) * Math.ceil(n / 2);
    return [x + side * 1.25, z + (n % 2 ? 0.3 : n ? 0.45 : 0)];
}
