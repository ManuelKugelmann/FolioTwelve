// A figure on the stage: a skeleton of joints in space, and on it nothing but flat drawn cards that turn to the eye, so
// what is seen is a drawing and never a solid. Every part of the figure (shapes: src/form/body.js) becomes one card:
//   limb    a card along the limb, turned about it to face the eye
//   hose    one bendy card for an arm or a leg: a strip in a soft bow from its joint past the next to its end
//   ball    a card that faces the eye; as wide as the ball is seen from there
//   turned  a card about the upright of its joint, showing the part's outline
//   flat    a card about the upright that narrows as the sheet is seen from its edge, and is mirrored from the other side
// What sits on a head has its own place and depth there and does not turn to the eye (shapes.js): a cap of hair or a hood
// is a shell, a hat is turned on a lathe, a lock of hair a card rooted on the skull, and the face is its drawing wrapped on
// the front of the head. A cape is a real sheet too: it hangs in an arc around the back, and is laid over the figure as that
// stands at the moment (form/drape.js): out of all that is solid of it, so no arm and no armour comes through the cloth.
// What covers what: a card is flat, but every spot of it knows how far the round thing it shows stands out there (bulgeOf),
// and is that much nearer to the eye in the depth of the picture. So a sleeve lies before a gown and a leg inside it, as
// with bodies, from wherever the figure is seen. It knows nothing of who it shows: a part brings paint(ctx, what), which draws it
// in the part's own units (y up, the middle of the card at 0), `line`, the colour of the line around it (none: no line, no
// shadow), and paintFace(ctx, wide, high, shut) for a head (shut: with its eyes closed, for a blink).
//
// Light: a card is flat, but it knows how the thing it shows is rounded (lieOf: which way each spot of it faces), so the
// sun lights it as it would a body, but as a cel is painted: two tones that are not far apart, with a crisp edge, and a
// small glint on hair and metal. Shadow: every card falls on the ground along the sun, and where several fall on one
// spot the ground is darkened once (a stencil), as one shadow.
import { drape, follows, sheetOf, solidsOf } from '../form/drape.js';
import { placedOf } from '../form/pose.js';
import { BOW, radiusOf, thickest } from '../form/shape.js';
import { faceShape, hungShape, latheShape, lay, locksShape, shellShape } from './shapes.js';
import { CanvasTexture, Color, DataTexture, DoubleSide, Group, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, NotEqualStencilFunc, PlaneGeometry, ReplaceStencilOp, Sphere, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, ZeroFactor, SrcColorFactor, CustomBlending } from 'three';

const PX = 6, MOST = 640, ROOM = 1.2, STEP = 0.03; // pixels a unit; the most a card's picture gets; units around a part for its line; units a later part stands before an earlier one
const EDGE = 0.16, FACE = { wide: 0.8 }; // FIN: radians of an arc a fin stands for; LAP: how far fins lie over each other; EDGE: how narrow a sheet gets, seen from its edge
const AT_EYE = [0.25, 0.55]; // how much of a limb's length is seen when it leans wholly across the line of sight, and when not at all
const LINE = 0.62, BACK = 3; // units the line around a part is broad, and stands behind the part
const INSIDE = 0.2; // how much darker the inside of a cape is than its outside
const SWIFT = [150, 70], LULL = 0.25; // units a second the cloth of a cape goes out, and falls back; seconds unseen after which it is where it belongs at once
const LIE_PX = 2, LIFT = 0.012; // pixels a unit for how a card is rounded; metres a shadow lies over the ground
const SHEET = new PlaneGeometry(1, 1);
const ROWS = 10; // rows of a hose along its length
const GLINT = { metal: 0.55 }; // how bright the glint is on what a part is made of

/** Which way each spot of a card faces: (x, y) in the card's units -> [to the right, upwards], each -1 .. 1; what is left of 1 faces the eye. */
function lieOf(what) {
    if (what.kind === 'round') return (x, y) => [x / what.rx, y / what.ry];
    if (what.kind === 'tube') {
        // Round across only, also at its ends: so two limbs that meet in a joint are lit as one.
        return (x, y) => [x / radiusOf(what, y / what.long + 0.5), 0];
    }
    if (what.kind === 'turned') {
        const { profile } = what, most = Math.max(...profile.map(([radius]) => radius));
        return (x, y) => {
            let r = 0;
            for (let n = 1; n < profile.length; n++) {
                const [r0, y0] = profile[n - 1], [r1, y1] = profile[n];
                if (y >= Math.min(y0, y1) && y <= Math.max(y0, y1)) r = Math.max(r, y1 === y0 ? Math.max(r0, r1) : r0 + (r1 - r0) * (y - y0) / (y1 - y0));
            }
            return [x / (r || most), 0];
        };
    }
    return () => [0, 0];
}
/** A part's picture as a limb is drawn has its start below; a lock has its root above: its picture is turned over. */
const turnedOver = (draw) => (ctx) => { ctx.scale(1, -1); draw(ctx); };

/** How far each spot of a card stands out towards the eye from the card, as the thing it shows is round: (x, y) -> 0 .. 1 of
 *  deepOf. So parts cover each other spot by spot as bodies do (a sleeve before a gown, a leg inside it), though each is a flat card. */
function bulgeOf(what) {
    if (what.kind === 'round') return (x, y) => Math.sqrt(Math.max(0, 1 - (x / what.rx) ** 2 - (y / what.ry) ** 2));
    if (what.kind === 'tube') {
        const most = thickest(what), half = what.long / 2;
        return (x, y) => {
            const over = Math.max(0, Math.abs(y) - half), r = radiusOf(what, y / what.long + 0.5);
            return Math.sqrt(Math.max(0, r * r - over * over - x * x)) / most;
        };
    }
    if (what.kind === 'turned') {
        const girth = lieOf(what), most = Math.max(...what.profile.map(([radius]) => radius));
        // (Not asked in its very middle: there it leans nowhere, which says nothing of how thick it is, and a line of what is under it would show.)
        return (x, y) => { const beside = Math.abs(x) < 0.05 ? 0.05 : x, [lean] = girth(beside, y), r = lean ? beside / lean : 0; return Math.sqrt(Math.max(0, r * r - x * x)) / most; };
    }
    return () => 0;
}
/** Units the thing a card shows stands out towards the eye where it is thickest; a ball: that is asked for as it turns. */
const deepOf = (what) => (what.kind === 'tube' ? thickest(what) : what.kind === 'turned' ? Math.max(...what.profile.map(([radius]) => radius)) : 0);

/** The picture of how a card is rounded: red to the right, green upwards, blue how far it stands out (bulge: none, it is flat). */
function lying(lie, bulge, wide, high) {
    const across = Math.max(2, Math.ceil(wide * LIE_PX)), up = Math.max(2, Math.ceil(high * LIE_PX)), data = new Uint8Array(across * up * 4);
    for (let row = 0; row < up; row++) for (let column = 0; column < across; column++) {
        const at = [((column + 0.5) / across - 0.5) * wide, ((row + 0.5) / up - 0.5) * high];
        let [x, y] = lie(...at);
        const long = Math.hypot(x, y);
        if (long > 0.97) { x *= 0.97 / long; y *= 0.97 / long; }
        data.set([Math.round(x * 127 + 128), Math.round(y * 127 + 128), bulge ? Math.round(bulge(...at) * 255) : 0, 255], (row * across + column) * 4);
    }
    const texture = new DataTexture(data, across, up);
    texture.magFilter = texture.minFilter = LinearFilter;
    texture.needsUpdate = true;
    return texture;
}

/** A card's colours in the light. light: { sun, above, below } as uniforms, shared by all figures of a stage. */
function lit(light, map, lie, deep, { real = false, glint = 0, inside = 0 } = {}) {
    const material = new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, alphaToCoverage: true, side: DoubleSide });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, light, { lie: { value: lie }, deep, glint: { value: glint }, inside: { value: inside } });
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRight;\nvarying vec3 vUp;\nvarying vec3 vNear;\nvarying vec3 vOut;\nvarying vec3 vAt;\nvarying float vViewZ;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvViewZ = mvPosition.z;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOut = normalize(mat3(modelMatrix) * normal);\nvAt = (modelMatrix * vec4(transformed, 1.)).xyz;\nvRight = normalize(modelMatrix[0].xyz);\nvUp = normalize(modelMatrix[1].xyz);\nvNear = normalize(modelMatrix[2].xyz);');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
                varying vec3 vRight;
                varying vec3 vUp;
                varying vec3 vNear;
                varying float vViewZ;
                varying vec3 vOut;
                varying vec3 vAt;
                uniform sampler2D lie;
                uniform float deep;
                uniform float glint;
                uniform float inside;
                uniform vec2 range;
                const float ROUND = .6; // how round a flat card is taken to be: the light is a wash over a drawing, not the light on a solid
                uniform vec3 sun;
                uniform vec3 above;`)
            .replace('#include <map_fragment>', `#include <map_fragment>
                vec3 lies = texture2D(lie, vMapUv).rgb;
                vec2 lean = lies.rg * 2. - 1.;
                float viewZ = min(-range.x, vViewZ + lies.b * deep);
                gl_FragDepth = (range.x + viewZ) * range.y / ((range.y - range.x) * viewZ);
                ${real ? 'vec3 round = normalize(vOut); float inner = 0.; if (dot(round, cameraPosition - vAt) < 0.) { round = -round; inner = inside; } diffuseColor.rgb *= 1. - inner; vec3 facing = normalize(mix(normalize(cameraPosition - vAt), round, ROUND));'
        : 'vec3 round = normalize(lean.x * vRight + lean.y * vUp + sqrt(max(.05, 1. - dot(lean, lean))) * vNear); vec3 facing = normalize(lean.x * ROUND * vRight + lean.y * ROUND * vUp + sqrt(max(.05, 1. - ROUND * ROUND * dot(lean, lean))) * vNear);'}
                // Two tones with a crisp edge between them, as in a cel, and not far apart; and a glint where the sun mirrors to the eye.
                float sunny = smoothstep(.485, .515, dot(facing, sun) * .5 + .5);
                diffuseColor.rgb *= mix(above, vec3(1.), sunny);
                float mirror = dot(normalize(sun + normalize(cameraPosition - vAt)), round);
                diffuseColor.rgb += glint * smoothstep(.955, .965, mirror) * vec3(1., .98, .92);
                diffuseColor.a = clamp((diffuseColor.a - .5) / max(fwidth(diffuseColor.a), .0001) + .5, 0., 1.);`);
    };
    material.customProgramCacheKey = () => (real ? 'shape' : 'card'); // two programs: one would be taken for both
    return material;
}

/** deep, back: { value: metres } the line stands out as its part does, and behind that.
 *  The line around a part: the part's own picture in one colour, a little larger and a little behind it. So where two parts of
 *  a figure meet (a limb in its joint, a sleeve on a shoulder) there is no line between them, only around them. */
function edged(map, colour, lie, deep, back, range, grow = [1, 1]) {
    return new ShaderMaterial({
        uniforms: { map: { value: map }, tint: { value: new Color(colour) }, lie: { value: lie }, deep, back, range, grow: { value: new Vector2(...grow) } },
        vertexShader: 'varying vec2 vAt; varying float vViewZ; void main() { vAt = uv; vec4 seen = modelViewMatrix * vec4(position, 1.); vViewZ = seen.z; gl_Position = projectionMatrix * seen; }',
        fragmentShader: `uniform sampler2D map; uniform sampler2D lie; uniform vec3 tint; uniform float deep; uniform float back; uniform vec2 range; uniform vec2 grow; varying vec2 vAt; varying float vViewZ;
            void main() {
                // grow: the picture is looked up a little larger than the shape it lies on (a shape that cannot be made larger itself).
                vec2 at = (vAt - .5) / grow + .5;
                float solid = at == clamp(at, 0., 1.) ? texture2D(map, at).a : 0.;
                float viewZ = min(-range.x, vViewZ + texture2D(lie, at).b * deep - back);
                gl_FragDepth = (range.x + viewZ) * range.y / ((range.y - range.x) * viewZ);
                solid = clamp((solid - .5) / max(fwidth(solid), .0001) + .5, 0., 1.);
                if (solid < .02) discard;
                gl_FragColor = vec4(tint, solid);
                #include <colorspace_fragment>
            }`,
        transparent: true, alphaToCoverage: true, side: DoubleSide
    });
}

/** What falls on the ground from a picture: its outline in one tone, laid on the ground once where several lie over each other. tint: { value: a Color } */
export function fallen(map, tint) {
    return new ShaderMaterial({
        uniforms: { map: { value: map }, tint },
        vertexShader: 'varying vec2 vAt; void main() { vAt = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'uniform sampler2D map; uniform vec3 tint; varying vec2 vAt; void main() { if (texture2D(map, vAt).a < .5) discard; gl_FragColor = vec4(tint, 1.);\n#include <colorspace_fragment>\n}', // the tone as it was named, not a darker one
        transparent: true, depthTest: false, depthWrite: false, side: DoubleSide,
        blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcColorFactor,
        stencilWrite: true, stencilFunc: NotEqualStencilFunc, stencilRef: 1, stencilZPass: ReplaceStencilOp
    });
}

/** Where a part's cards are and how large, in the units of its joint. */
function cardOf(part, rest) {
    const solid = true;
    if (part.shape === 'hose') {
        // One bendy card from a joint over the next to an end: as long as the two bones, or the share of them it covers.
        const [from, to] = part.span ?? [0, 1], [r0, mid, r1] = part.r, end = new Vector3(...part.end), long = (new Vector3(...rest[part.via]).length() + end.length()) * (to - from);
        const what = { kind: 'tube', r0, r1, mid, long, swell: part.swell }, r = thickest(what);
        return [{ hose: { via: part.via, end, span: [from, to] }, centre: new Vector3(), axis: new Vector3(0, 1, 0), wide: 2 * (r + ROOM), high: long + 2 * (r + ROOM), push: 0, solid, what }];
    }
    if (part.shape === 'locks') {
        // Locks of hair: real cards on the skull, all of one head in one shape with one picture of a lock (its root below, as a limb is drawn).
        const wide = Math.max(...part.locks.map((lock) => lock.wide)), long = Math.max(...part.locks.map((lock) => lock.long)), what = { kind: 'tube', r0: wide * 0.3, r1: 0.4, long, swell: [wide * 0.2, 0.3] }, r = thickest(what);
        return [{ shape: locksShape(part.locks, [(r + ROOM) / (wide / 2), (r + ROOM) / long]), grows: true, flip: true, centre: new Vector3(), axis: new Vector3(0, 1, 0), wide: 2 * (r + ROOM), high: long + 2 * (r + ROOM), push: 0, what }];
    }
    if (part.shape === 'ball' && (part.hood || part.face !== undefined)) {
        // A head, and a shell around it with the face left free: real ones.
        const { shape, wide, high } = shellShape(part), [x, y, z] = part.at, more = 1 + LINE / Math.max(...part.r);
        const hull = new Matrix4().makeTranslation(x, y, z).scale(new Vector3(more, more, more)).multiply(new Matrix4().makeTranslation(-x, -y, -z));
        return [{ shape, hull, centre: new Vector3(), axis: new Vector3(0, 1, 0), wide, high, push: 0, what: { kind: 'shell', wide, high, jags: part.stuff === 'hair' ? Math.round(wide / 5) : 0 } }];
    }
    if (part.shape === 'turned' && part.arc) {
        // A cape: a sheet that hangs in an arc around the upright of its joint, a real one. Its line: the same sheet a little further
        // around at both ends, so its open edges have one too (and a little larger: hull).
        const sheet = sheetOf(part), [x, y, z] = part.at, most = Math.max(...part.profile.map(([radius]) => radius)), more = 1 + LINE / most;
        const edged = sheetOf({ ...part, arc: [part.arc[0] - LINE / most, part.arc[1] + 2 * LINE / most], hem: sheet.hem });
        const hull = new Matrix4().makeTranslation(x, y, z).scale(new Vector3(more, 1 + LINE / Math.max(1, sheet.high), more)).multiply(new Matrix4().makeTranslation(-x, -y, -z));
        return [{ shape: hungShape(sheet), hung: sheet, hull, centre: new Vector3(), axis: new Vector3(0, 1, 0), wide: sheet.wide, high: sheet.high, push: 0, edge: hungShape(edged), edged, inside: INSIDE, what: { kind: 'shell', wide: sheet.wide, high: sheet.high, jags: 0, hem: sheet.hem } }];
    }
    if (part.shape === 'turned' && part.on === 'head') {
        // A hat: turned on a lathe around the upright of its joint, a real one.
        const { shape, wide, high } = latheShape(part), [x, y, z] = part.at, most = Math.max(...part.profile.map(([radius]) => radius)), more = 1 + LINE / most;
        const hull = new Matrix4().makeTranslation(x, y, z).scale(new Vector3(more, 1 + LINE / Math.max(1, high), more)).multiply(new Matrix4().makeTranslation(-x, -y, -z));
        return [{ shape, hull, centre: new Vector3(), axis: new Vector3(0, 1, 0), wide, high, push: 0, what: { kind: 'shell', wide, high, jags: 0, hem: 0 } }];
    }
    if (part.shape === 'limb') {
        const from = new Vector3(...part.from), to = new Vector3(...part.to), long = from.distanceTo(to), [r0, r1] = part.r, what = { kind: 'tube', r0, r1, long, swell: part.swell }, r = thickest(what);
        return [{ centre: from.clone().add(to).multiplyScalar(0.5), axis: to.clone().sub(from).normalize(), wide: 2 * (r + ROOM), high: long + 2 * (r + ROOM), push: solid ? 0 : r, solid, least: 2 * (r + ROOM), what }];
    }
    if (part.shape === 'ball') {
        const [rx, ry, rz] = part.r, centre = new Vector3(...part.at), r = Math.max(rx, rz);
        return [{ centre, axis: new Vector3(0, 1, 0), wide: 2 * (r + ROOM), high: 2 * (ry + ROOM), push: 0, solid, round: [rx, rz, r], what: { kind: 'round', rx: r, ry, chin: part.chin } }];
    }
    if (part.shape === 'turned') {
        const ys = part.profile.map(([, y]) => y), low = Math.min(...ys), top = Math.max(...ys), r = Math.max(...part.profile.map(([radius]) => radius)), middle = (low + top) / 2;
        return [{ centre: new Vector3(part.at[0], part.at[1] + middle, part.at[2]), axis: new Vector3(0, 1, 0), wide: 2 * (r + ROOM), high: top - low + 2 * ROOM, push: solid ? 0 : r, solid, what: { kind: 'turned', profile: part.profile.map(([radius, y]) => [radius, y - middle]) } }];
    }
    const xs = part.points.map(([x]) => x), ys = part.points.map(([, y]) => y), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
    return [{ centre: new Vector3(part.at[0] + x, part.at[1] + y, part.at[2]), axis: new Vector3(0, 1, 0), wide: Math.max(...xs) - Math.min(...xs) + 2 * ROOM, high: Math.max(...ys) - Math.min(...ys) + 2 * ROOM, push: part.thick,
        sheet: true, what: { kind: 'cut', points: part.points.map(([px, py]) => [px - x, py - y]) } }];
}

/** joints: { name: { in: a joint or null, at: [x, y, z] } } in the figure's own units; scale: metres a unit. Its parts come with dress().
 *  light: { sun, above, below, tint } as uniforms; order: when its shadow is drawn. */
export function createFigure({ joints, scale, touch = null }, light, order) {
    const root = new Group(), cards = new Group(), shades = new Group(), at = {}, rest = {}, made = [];
    let worn = [], seated = null, moved = false, laidAt = -Infinity; // its parts; where its joints are; it has moved since what hangs on it was laid; when that was
    root.scale.setScalar(scale);
    cards.userData.foot = root;
    for (const [name, joint] of Object.entries(joints)) {
        at[name] = new Group();
        at[name].position.set(...joint.at);
        rest[name] = joint.at;
        (joint.in ? at[joint.in] : root).add(at[name]);
    }

    function card(on, where, draw, rank, line) {
        const wide = Math.min(MOST, Math.ceil(where.wide * PX)), high = Math.min(MOST, Math.ceil(where.high * PX)), picture = Object.assign(document.createElement('canvas'), { width: wide, height: high });
        const ctx = picture.getContext('2d');
        ctx.setTransform(wide / where.wide, 0, 0, -high / where.high, wide / 2, high / 2);
        draw(ctx);
        let lids = null;
        if (where.shut) {
            // The same picture with the eyes shut: shown for the blink of an eye.
            const other = Object.assign(document.createElement('canvas'), { width: wide, height: high }), pen = other.getContext('2d');
            pen.setTransform(wide / where.wide, 0, 0, -high / where.high, wide / 2, high / 2);
            where.shut(pen);
            lids = new CanvasTexture(other);
            lids.colorSpace = SRGBColorSpace;
        }
        // (What hangs is a little nearer all over: as much as the last card of the figure is set before the first, so none of them shows through it.)
        const texture = new CanvasTexture(picture), lean = lying(lieOf(where.lie ?? where.what), where.hung ? () => 1 : where.solid ? bulgeOf(where.what) : null, where.wide, where.high);
        const deep = { value: 0 }, back = { value: 0 }, own = where.hose ? new PlaneGeometry(1, 1, 1, ROWS) : null, shape = where.shape ?? own ?? SHEET;
        texture.colorSpace = SRGBColorSpace;
        // A shape that is not the plain card cannot be made larger for its line: the line's picture is looked up larger (grow), or, around a
        // shell, it is the shell once more, a little larger (hull); and behind the part, as every line is.
        const grow = shape === SHEET || where.hull ? [1, 1] : [1 + LINE / Math.max(0.3, where.wide / 2 - ROOM), 1 + LINE / Math.max(0.3, where.high / 2 - ROOM)];
        const mesh = new Mesh(shape, lit(light, texture, lean, deep, { real: Boolean(where.shape), glint: GLINT[where.stuff] ?? 0, inside: where.inside ?? 0 }));
        const rim = line ? new Mesh(where.edge ?? shape, edged(texture, line, lean, deep, back, light.range, grow)) : null;
        const shade = line || where.grows ? new Mesh(own ? own.clone() : shape, fallen(texture, light.tint)) : null;
        mesh.matrixAutoUpdate = false;
        mesh.userData.foot = root;
        if (own) { mesh.frustumCulled = false; own.boundingSphere = new Sphere(new Vector3(), Infinity); }
        // A card is touched only where something is drawn on it.
        mesh.userData.solidAt = ({ x, y }) => ctx.getImageData(Math.min(wide - 1, Math.floor(x * wide)), Math.min(high - 1, Math.floor((1 - y) * high)), 1, 1).data[3] > 60;
        cards.add(mesh);
        if (rim) { rim.matrixAutoUpdate = false; rim.frustumCulled = !own; rim.userData.foot = root; rim.raycast = () => {}; cards.add(rim); }
        if (shade) { shade.matrixAutoUpdate = false; shade.frustumCulled = false; shade.renderOrder = order; shades.add(shade); }
        made.push({ ...where, on, mesh, shade, rim, lean, rank, deep, back, own, open: texture, lids, stands: where.solid ? deepOf(where.what) : 0 });
    }
    function undress() {
        for (const { mesh, shade, rim, lean, open, lids } of made) {
            mesh.removeFromParent(); open.dispose(); lids?.dispose(); mesh.material.dispose(); lean.dispose();
            if (mesh.geometry !== SHEET) mesh.geometry.dispose();
            if (shade) { shade.removeFromParent(); shade.material.dispose(); if (shade.geometry !== SHEET && shade.geometry !== mesh.geometry) shade.geometry.dispose(); }
            if (rim) { rim.removeFromParent(); rim.material.dispose(); if (rim.geometry !== mesh.geometry) rim.geometry.dispose(); }
        }
        made.length = 0;
    }

    const centre = new Vector3(), up = new Vector3(), forward = new Vector3(), view = new Vector3(), right = new Vector3(), near = new Vector3(), placed = new Matrix4(), ground = new Vector3(0, 1, 0);
    const ahead = new Vector3(), start = new Vector3(), knee = new Vector3(), end = new Vector3(), bow = new Vector3(), spot = new Vector3(), way = new Vector3(), across = new Vector3(), corner = new Vector3();
    // What lies flat on the ground of anything, along the sun.
    const { x: sunX, y: sunY, z: sunZ } = light.sun.value, flat = new Matrix4().set(1, -sunX / sunY, 0, sunX / sunY * LIFT, 0, 0, 0, LIFT, 0, -sunZ / sunY, 1, sunZ / sunY * LIFT, 0, 0, 0, 1);
    /** Where something falls on the ground along the sun: a spot if it is one, else a length. */
    const fall = (it, spot) => it.addScaledVector(light.sun.value, -(it.y - (spot ? LIFT : 0)) / light.sun.value.y);

    /** What hangs on it is laid over it as it stands now: the first sheet on a joint over all that is solid, what else hangs there (the band at
     *  its hem) with it. The cloth does not get there at once but as fast as cloth moves (by the clock of the wall, not the game's): at once
     *  only when it was not seen a moment ago. */
    function hang() {
        const first = {}, now = performance.now() / 1000, passed = now - laidAt, rise = passed > LULL ? Infinity : SWIFT[0] * passed, fall = passed > LULL ? Infinity : SWIFT[1] * passed;
        laidAt = now;
        for (const one of made) {
            if (!one.hung) continue;
            const led = first[one.on];
            one.out ??= new Float32Array(one.hung.count);
            if (led) follows(led.hung, led.out, one.hung, one.out);
            else {
                first[one.on] = one;
                const goal = drape(one.hung, solidsOf(worn, seated, one.on), one.goal ??= new Float32Array(one.hung.count));
                for (let n = 0; n < goal.length; n++) one.out[n] += Math.min(rise, Math.max(-fall, goal[n] - one.out[n]));
            }
            lay(one.mesh.geometry, one.hung, one.out);
            if (one.rim) lay(one.rim.geometry, one.edged, one.out);
        }
    }

    return {
        root, cards, shades, touch,
        /** What it is made of from now on: parts, the body first, then what lies over it. */
        dress(parts) {
            undress();
            worn = parts; moved = true; laidAt = -Infinity;
            parts.forEach((part, n) => {
                for (const where of cardOf(part, rest)) card(part.on, { ...where, stuff: part.stuff }, where.flip ? turnedOver((ctx) => part.paint(ctx, where.what)) : (ctx) => part.paint(ctx, where.what), n, part.line);
                if (!part.face) return;
                // Its face: the drawing, wrapped on the front of the head.
                const [rx, ry] = part.r;
                card(part.on, { shape: faceShape(part, FACE.wide), shut: (ctx) => part.paintFace(ctx, rx, ry, true), centre: new Vector3(), axis: new Vector3(0, 1, 0), wide: 2 * FACE.wide * rx, high: 2 * FACE.wide * ry, push: 0, lie: { kind: 'cut' } }, (ctx) => part.paintFace(ctx, rx, ry, false), n, null);
            });
        },
        /** Turns every card to the eye. Asked for before each picture, when the joints are where they are. */
        face(eye) {
            const size = root.scale.x;
            eye.getWorldDirection(ahead);
            if (moved && seated) hang();
            moved = false;
            for (const one of made) {
                const joint = at[one.on].matrixWorld;
                one.back.value = BACK * size;
                if (one.shape) {
                    // A real shape has its place on its joint, and does not turn to the eye.
                    one.mesh.matrix.copy(joint); one.mesh.matrixWorld.copy(joint);
                    if (one.hung) one.deep.value = (worn.length + 1) * STEP * size;
                    if (one.rim) {
                        if (one.hull) placed.multiplyMatrices(joint, one.hull); else placed.copy(joint);
                        one.rim.matrix.copy(placed); one.rim.matrixWorld.copy(placed);
                    }
                    if (one.shade) { placed.multiplyMatrices(flat, joint); one.shade.matrix.copy(placed); one.shade.matrixWorld.copy(placed); }
                    continue;
                }
                if (one.hose) {
                    // A hose: from its joint in a soft bow past the next joint to its end, as a strip whose every row faces the eye.
                    const { via, end: last, span } = one.hose, margin = (one.high - one.what.long) / 2, half = one.wide / 2 * size, spots = one.own.attributes.position, fallen = one.shade?.geometry.attributes.position;
                    start.setFromMatrixPosition(joint); knee.setFromMatrixPosition(at[via].matrixWorld); end.copy(last).applyMatrix4(at[via].matrixWorld);
                    bow.copy(start).add(end).multiplyScalar(-0.5).add(knee).multiplyScalar(BOW).add(knee);
                    view.copy(eye.position).sub(knee).normalize();
                    up.copy(end).sub(start).normalize();
                    right.crossVectors(up, view);
                    if (right.lengthSq() < 1e-4) right.set(1, 0, 0).applyQuaternion(eye.quaternion);
                    right.normalize();
                    near.crossVectors(right, up);
                    placed.makeBasis(right, up, near);
                    one.mesh.matrix.copy(placed); one.mesh.matrixWorld.copy(placed);
                    if (one.rim) { one.rim.matrix.copy(placed); one.rim.matrixWorld.copy(placed); }
                    if (one.shade) { one.shade.matrix.identity(); one.shade.matrixWorld.identity(); }
                    one.deep.value = one.stands * size * Math.abs(near.dot(ahead));
                    for (let row = 0; row <= ROWS; row++) {
                        const along = (1 - row / ROWS) * one.high - margin, share = Math.min(1, Math.max(0, along / one.what.long)), t = span[0] + (span[1] - span[0]) * share;
                        spot.set(0, 0, 0).addScaledVector(start, (1 - t) * (1 - t)).addScaledVector(bow, 2 * t * (1 - t)).addScaledVector(end, t * t);
                        way.copy(bow).sub(start).multiplyScalar(1 - t).addScaledVector(corner.copy(end).sub(bow), t).normalize();
                        spot.addScaledVector(way, (along - share * one.what.long) * size);
                        across.crossVectors(way, view);
                        if (across.lengthSq() < 1e-4) across.copy(right);
                        across.normalize();
                        for (const [column, side] of [[0, -1], [1, 1]]) {
                            corner.copy(spot).addScaledVector(across, side * half);
                            spots.setXYZ(row * 2 + column, corner.dot(right), corner.dot(up), corner.dot(near));
                            if (fallen) { fall(corner, true); fallen.setXYZ(row * 2 + column, corner.x, corner.y, corner.z); }
                        }
                    }
                    spots.needsUpdate = true;
                    if (fallen) fallen.needsUpdate = true;
                    continue;
                }
                centre.copy(one.centre).applyMatrix4(joint);
                view.copy(eye.position).sub(centre).normalize();
                up.copy(one.axis).transformDirection(joint);
                // A card keeps its line and turns about it (so it stands as the sheets of the scenery do, and what is pushed nearer is
                // nearer from top to bottom). Only a limb that points at the eye leans across the line of sight, and is never shorter
                // than it is broad: so its round end is seen.
                const along = up.dot(view), seen = Math.sqrt(Math.max(0, 1 - along * along));
                let long = one.high;
                if (one.least) {
                    const lean = Math.min(1, Math.max(0, (AT_EYE[1] - seen) / (AT_EYE[1] - AT_EYE[0])));
                    up.addScaledVector(view, -along * lean);
                    if (up.lengthSq() < 1e-6) up.set(0, 1, 0).applyQuaternion(eye.quaternion);
                    up.normalize();
                    long = Math.max(one.high * seen, one.least) / Math.sqrt(Math.max(0.01, 1 - up.dot(view) ** 2));
                }
                right.crossVectors(up, view).normalize();
                near.crossVectors(right, up);
                forward.set(1, 0, 0).transformDirection(joint);
                const turned = forward.dot(near);
                let wide = one.wide;
                const high = long, push = one.push;
                let stands = one.stands;
                if (one.round) {
                    const [rx, rz, r] = one.round;
                    wide *= (Math.sqrt(rz * rz * turned * turned + rx * rx * (1 - turned * turned)) + ROOM) / (r + ROOM);
                    if (one.solid) stands = Math.sqrt(rx * rx * turned * turned + rz * rz * (1 - turned * turned));
                }
                one.deep.value = stands * size * Math.abs(near.dot(ahead)); // the depth of the picture is counted along where the eye looks
                if (one.sheet) { const along = forward.dot(right); wide *= Math.max(EDGE, Math.abs(along)) * (along < 0 ? -1 : 1); }
                centre.addScaledVector(near, (push + one.rank * STEP) * size);
                placed.makeBasis(right.multiplyScalar(wide * size), up.multiplyScalar(high * size), near).setPosition(centre);
                one.mesh.matrix.copy(placed);
                one.mesh.matrixWorld.copy(placed);
                if (!one.rim) continue;
                const span = right.length() / size, rise = up.length() / size;
                placed.makeBasis(view.copy(right).multiplyScalar(1 + LINE / Math.max(0.3, span / 2 - ROOM)), forward.copy(up).multiplyScalar(1 + LINE / Math.max(0.3, rise / 2 - ROOM)), near).setPosition(centre);
                one.rim.matrix.copy(placed);
                one.rim.matrixWorld.copy(placed);
                // Its shadow: the same card, fallen along the sun (from where the part is, not from where its card was pushed to).
                centre.addScaledVector(near, -(push + one.rank * STEP) * size);
                placed.makeBasis(fall(right, false), fall(up, false), ground).setPosition(fall(centre, true));
                one.shade.matrix.copy(placed);
                one.shade.matrixWorld.copy(placed);
            }
        },
        /** Puts it on a spot of the ground; lift: metres over it. */
        put([x, z], lift = 0) { root.position.set(x, lift, z); },
        /** Turns it: at 0 it looks along x, a quarter turn more and it looks at the eye behind z. */
        turn(yaw) { root.rotation.y = -yaw; },
        /** Its stance (form/pose.js, placedOf): { lift: units the body stands lower, aims: { joint: where its bone points }, turns: { joint: [x, y, z] in radians } }. */
        pose(stance) {
            seated = placedOf(joints, stance);
            at.body.position.y = seated.body.at[1];
            for (const name of Object.keys(at)) at[name].quaternion.fromArray(seated[name].turn);
            moved = true;
        },
        /** Its eyes are shut, or open again. */
        blink(shut) { for (const one of made) if (one.lids) one.mesh.material.map = shut ? one.lids : one.open; },
        close: undress
    };
}
