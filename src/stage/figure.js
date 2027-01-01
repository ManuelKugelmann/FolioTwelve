// A figure on the stage: a skeleton of joints in space, and on it nothing but flat drawn cards that turn to the eye, so
// what is seen is a drawing and never a solid. Every part of the figure (shapes: src/form/body.js) becomes one card:
//   limb    a card along the limb, turned about it to face the eye
//   ball    a card that faces the eye; as wide as the ball is seen from there; a shell (hood) sits behind and above its middle
//   turned  a card about the upright of its joint, showing the part's outline; a part that is only an arc of the round
//           (a cape, long hair) becomes fins: narrow cards side by side along the arc, each about its own line from top to hem
//   flat    a card about the upright that narrows as the sheet is seen from its edge, and is mirrored from the other side
//   a face  one more card before a head, that slides to the side and narrows as the head turns away, and is gone behind it
// What covers what: a card is flat, but every spot of it knows how far the round thing it shows stands out there (bulgeOf),
// and is that much nearer to the eye in the depth of the picture. So a sleeve lies before a gown and a leg inside it, as
// with bodies, from wherever the figure is seen. What is on a head is laid over each other as a drawing is (pushed to its front). It knows nothing of who it shows: a part brings paint(ctx, what), which draws it
// in the part's own units (y up, the middle of the card at 0), `line`, the colour of the line around it (none: no line, no
// shadow), and paintFace(ctx, wide, high) for a head.
//
// Light: a card is flat, but it knows how the thing it shows is rounded (lieOf: which way each spot of it faces), so the
// sun lights it in two tones as it would a body, with a warm seam where light turns to shade, the sky on what faces up and
// the ground on what faces down. Shadow: every card falls on the ground along the sun, and where several fall on one
// spot the ground is darkened once (a stencil), as one shadow.
import { radiusOf, thickest } from '../form/shape.js';
import { CanvasTexture, Color, DataTexture, DoubleSide, Euler, Group, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, NotEqualStencilFunc, PlaneGeometry, Quaternion, ReplaceStencilOp, ShaderMaterial, SRGBColorSpace, Vector3, ZeroFactor, SrcColorFactor, CustomBlending } from 'three';

const PX = 6, MOST = 640, ROOM = 1.2, STEP = 0.03; // pixels a unit; the most a card's picture gets; units around a part for its line; units a later part stands before an earlier one
const BEHIND = 0.42, HAIR = 1 + Math.cos(1.78), FIN = 0.62, LAP = 1.25, EDGE = 0.16, FACE = { wide: 0.8, out: 0.5, gone: -0.15, least: 0.3 }; // FIN: radians of an arc a fin stands for; LAP: how far fins lie over each other; EDGE: how narrow a sheet gets, seen from its edge
const UP = new Vector3(0, 1, 0), DOWN = new Vector3(0, -1, 0), UPRIGHT = /^(body|head)$/; // where a bone points when its joint is not turned
const AT_EYE = [0.25, 0.55]; // how much of a limb's length is seen when it leans wholly across the line of sight, and when not at all
const LINE = 0.62, BACK = 3; // units the line around a part is broad, and stands behind the part
const LIE_PX = 2, LIFT = 0.012; // pixels a unit for how a card is rounded; metres a shadow lies over the ground
const SHEET = new PlaneGeometry(1, 1);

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
        return (x, y) => { const [lean] = girth(x, y), r = lean ? x / lean : 0; return Math.sqrt(Math.max(0, r * r - x * x)) / most; };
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
function lit(light, map, lie, deep) {
    const material = new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, alphaToCoverage: true, side: DoubleSide });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, light, { lie: { value: lie }, deep });
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRight;\nvarying vec3 vUp;\nvarying vec3 vNear;\nvarying float vViewZ;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvViewZ = mvPosition.z;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRight = normalize(modelMatrix[0].xyz);\nvUp = normalize(modelMatrix[1].xyz);\nvNear = normalize(modelMatrix[2].xyz);');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
                varying vec3 vRight;
                varying vec3 vUp;
                varying vec3 vNear;
                varying float vViewZ;
                uniform sampler2D lie;
                uniform float deep;
                uniform vec2 range;
                const float ROUND = .6; // how round a flat card is taken to be: the light is a wash over a drawing, not the light on a solid
                uniform vec3 sun;
                uniform vec3 above;
                uniform vec3 below;`)
            .replace('#include <map_fragment>', `#include <map_fragment>
                vec3 lies = texture2D(lie, vMapUv).rgb;
                vec2 lean = (lies.rg * 2. - 1.) * ROUND;
                float viewZ = min(-range.x, vViewZ + lies.b * deep);
                gl_FragDepth = (range.x + viewZ) * range.y / ((range.y - range.x) * viewZ);
                vec3 facing = normalize(lean.x * vRight + lean.y * vUp + sqrt(max(.05, 1. - dot(lean, lean))) * vNear);
                float sunny = smoothstep(.44, .6, dot(facing, sun) * .5 + .5);
                diffuseColor.rgb *= mix(mix(below, above, smoothstep(-.4, .4, facing.y)), vec3(1.04, 1., .94), sunny);
                diffuseColor.rgb *= 1. + 4. * sunny * (1. - sunny) * vec3(.1, .01, -.05);
                diffuseColor.a = clamp((diffuseColor.a - .5) / max(fwidth(diffuseColor.a), .0001) + .5, 0., 1.);`);
    };
    return material;
}

/** deep, back: { value: metres } the line stands out as its part does, and behind that.
 *  The line around a part: the part's own picture in one colour, a little larger and a little behind it. So where two parts of
 *  a figure meet (a limb in its joint, a sleeve on a shoulder) there is no line between them, only around them. */
function edged(map, colour, lie, deep, back, range) {
    return new ShaderMaterial({
        uniforms: { map: { value: map }, tint: { value: new Color(colour) }, lie: { value: lie }, deep, back, range },
        vertexShader: 'varying vec2 vAt; varying float vViewZ; void main() { vAt = uv; vec4 seen = modelViewMatrix * vec4(position, 1.); vViewZ = seen.z; gl_Position = projectionMatrix * seen; }',
        fragmentShader: `uniform sampler2D map; uniform sampler2D lie; uniform vec3 tint; uniform float deep; uniform float back; uniform vec2 range; varying vec2 vAt; varying float vViewZ;
            void main() {
                float solid = texture2D(map, vAt).a;
                float viewZ = min(-range.x, vViewZ + texture2D(lie, vAt).b * deep - back);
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
        fragmentShader: 'uniform sampler2D map; uniform vec3 tint; varying vec2 vAt; void main() { if (texture2D(map, vAt).a < .5) discard; gl_FragColor = vec4(tint, 1.); }',
        transparent: true, depthTest: false, depthWrite: false, side: DoubleSide,
        blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcColorFactor,
        stencilWrite: true, stencilFunc: NotEqualStencilFunc, stencilRef: 1, stencilZPass: ReplaceStencilOp
    });
}

/** Where a part's cards are and how large, in the units of its joint. */
function cardOf(part) {
    // What is on a head stays flat and is pushed to the front of what it shows: a face, hair and a hat are laid over each other
    // as a drawing is. Everything else stands out spot by spot as it is round (bulgeOf).
    const solid = part.on !== 'head';
    if (part.shape === 'limb') {
        const from = new Vector3(...part.from), to = new Vector3(...part.to), long = from.distanceTo(to), [r0, r1] = part.r, what = { kind: 'tube', r0, r1, long, swell: part.swell }, r = thickest(what);
        return [{ centre: from.clone().add(to).multiplyScalar(0.5), axis: to.clone().sub(from).normalize(), wide: 2 * (r + ROOM), high: long + 2 * (r + ROOM), push: solid ? 0 : r, solid, least: 2 * (r + ROOM), what }];
    }
    if (part.shape === 'ball') {
        const [rx, ry, rz] = part.r, centre = new Vector3(...part.at), r = Math.max(rx, rz);
        // A shell around a head leaves the face free: its card sits towards where the shell is, behind (so far that it stands behind the
        // head when that looks at the eye, as a rim around it, and before it from the back) and above (less, the farther down it reaches).
        if (part.hood) centre.add(new Vector3(-Math.sin(part.hood[1]), Math.cos(part.hood[1]) * (1 + Math.cos(part.hood[0])) / HAIR, 0).multiplyScalar(r * BEHIND));
        return [{ centre, axis: new Vector3(0, 1, 0), wide: 2 * (r + ROOM), high: 2 * (ry + ROOM), push: solid && !part.hood ? 0 : (rx + rz) / 2, solid: solid && !part.hood, round: [rx, rz, r], what: { kind: 'round', rx: r, ry, chin: part.chin } }];
    }
    if (part.shape === 'turned') {
        const ys = part.profile.map(([, y]) => y), low = Math.min(...ys), top = Math.max(...ys), r = Math.max(...part.profile.map(([radius]) => radius)), middle = (low + top) / 2;
        if (!part.arc) return [{ centre: new Vector3(part.at[0], part.at[1] + middle, part.at[2]), axis: new Vector3(0, 1, 0), wide: 2 * (r + ROOM), high: top - low + 2 * ROOM, push: solid ? 0 : r, solid, what: { kind: 'turned', profile: part.profile.map(([radius, y]) => [radius, y - middle]) } }];
        // Fins: each stands where the middle of its share of the arc is, leans as the part widens, and is as broad as that share.
        const [from, far] = part.arc, count = Math.max(2, Math.ceil(far / FIN)), share = far / count, broad = Math.sin(share / 2) * LAP, out = Math.cos(share / 2);
        return Array.from({ length: count }, (_, n) => {
            const angle = from + (n + 0.5) * share, to = new Vector3(Math.sin(angle), 0, Math.cos(angle)), spots = part.profile.map(([radius, y]) => new Vector3(...part.at).addScaledVector(to, radius * out).add(new Vector3(0, y, 0)));
            const foot = spots[0], head = spots.at(-1), axis = head.clone().sub(foot).normalize(), centre = foot.clone().add(head).multiplyScalar(0.5);
            const profile = part.profile.map(([radius], at) => [Math.max(0.3, radius * broad), spots[at].clone().sub(centre).dot(axis)]);
            return { centre, axis, wide: 2 * (r * broad + ROOM), high: foot.distanceTo(head) + 2 * ROOM, push: 0.6, what: { kind: 'turned', profile } };
        });
    }
    const xs = part.points.map(([x]) => x), ys = part.points.map(([, y]) => y), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
    return [{ centre: new Vector3(part.at[0] + x, part.at[1] + y, part.at[2]), axis: new Vector3(0, 1, 0), wide: Math.max(...xs) - Math.min(...xs) + 2 * ROOM, high: Math.max(...ys) - Math.min(...ys) + 2 * ROOM, push: part.thick,
        sheet: true, what: { kind: 'cut', points: part.points.map(([px, py]) => [px - x, py - y]) } }];
}

/** joints: { name: { in: a joint or null, at: [x, y, z] } } in the figure's own units; scale: metres a unit. Its parts come with dress().
 *  light: { sun, above, below, tint } as uniforms; order: when its shadow is drawn. */
export function createFigure({ joints, scale, touch = null }, light, order) {
    const root = new Group(), cards = new Group(), shades = new Group(), at = {}, rest = {}, within = {}, stands = {}, made = [];
    const whole = new Quaternion(), twist = new Quaternion(), euler = new Euler(), bone = new Vector3();
    root.scale.setScalar(scale);
    cards.userData.foot = root;
    for (const [name, joint] of Object.entries(joints)) {
        at[name] = new Group();
        at[name].position.set(...joint.at);
        rest[name] = joint.at;
        within[name] = joint.in;
        stands[name] = new Quaternion();
        (joint.in ? at[joint.in] : root).add(at[name]);
    }

    function card(on, where, draw, rank, line) {
        const wide = Math.min(MOST, Math.ceil(where.wide * PX)), high = Math.min(MOST, Math.ceil(where.high * PX)), picture = Object.assign(document.createElement('canvas'), { width: wide, height: high });
        const ctx = picture.getContext('2d');
        ctx.setTransform(wide / where.wide, 0, 0, -high / where.high, wide / 2, high / 2);
        draw(ctx);
        const texture = new CanvasTexture(picture), lean = lying(lieOf(where.lie ?? where.what), where.solid ? bulgeOf(where.what) : null, where.wide, where.high);
        const deep = { value: 0 }, back = { value: 0 };
        texture.colorSpace = SRGBColorSpace;
        const mesh = new Mesh(SHEET, lit(light, texture, lean, deep)), shade = line ? new Mesh(SHEET, fallen(texture, light.tint)) : null, rim = line ? new Mesh(SHEET, edged(texture, line, lean, deep, back, light.range)) : null;
        mesh.matrixAutoUpdate = false;
        mesh.userData.foot = root;
        // A card is touched only where something is drawn on it.
        mesh.userData.solidAt = ({ x, y }) => ctx.getImageData(Math.min(wide - 1, Math.floor(x * wide)), Math.min(high - 1, Math.floor((1 - y) * high)), 1, 1).data[3] > 60;
        cards.add(mesh);
        if (rim) { rim.matrixAutoUpdate = false; rim.userData.foot = root; rim.raycast = () => {}; cards.add(rim); }
        if (shade) { shade.matrixAutoUpdate = false; shade.frustumCulled = false; shade.renderOrder = order; shades.add(shade); }
        made.push({ ...where, on, mesh, shade, rim, lean, rank, deep, back, stands: where.solid ? deepOf(where.what) : 0 });
    }
    function undress() {
        for (const { mesh, shade, rim, lean } of made) {
            mesh.removeFromParent(); mesh.material.map.dispose(); mesh.material.dispose(); lean.dispose();
            if (shade) { shade.removeFromParent(); shade.material.dispose(); }
            if (rim) { rim.removeFromParent(); rim.material.dispose(); }
        }
        made.length = 0;
    }

    const centre = new Vector3(), up = new Vector3(), forward = new Vector3(), view = new Vector3(), right = new Vector3(), near = new Vector3(), placed = new Matrix4(), ground = new Vector3(0, 1, 0);
    /** Where something falls on the ground along the sun: a spot if it is one, else a length. */
    const fall = (it, spot) => it.addScaledVector(light.sun.value, -(it.y - (spot ? LIFT : 0)) / light.sun.value.y);

    return {
        root, cards, shades, touch,
        /** What it is made of from now on: parts, the body first, then what lies over it. */
        dress(parts) {
            undress();
            parts.forEach((part, n) => {
                for (const where of cardOf(part)) card(part.on, where, (ctx) => part.paint(ctx, where.what), n, part.line);
                if (!part.face) return;
                const [rx, ry] = part.r;
                card(part.on, { centre: new Vector3(part.at[0] + rx * FACE.out, part.at[1], part.at[2]), axis: new Vector3(0, 1, 0), wide: 2 * FACE.wide * rx, high: 2 * FACE.wide * ry, push: rx + 3.5, face: true, lie: { kind: 'round', rx, ry } }, (ctx) => part.paintFace(ctx, rx, ry), n, null);
            });
        },
        /** Turns every card to the eye. Asked for before each picture, when the joints are where they are. */
        face(eye) {
            const size = root.scale.x;
            for (const one of made) {
                const joint = at[one.on].matrixWorld;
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
                one.deep.value = stands * size;
                one.back.value = BACK * size;
                one.mesh.visible = !one.face || turned > FACE.gone;
                if (one.face) wide *= Math.max(FACE.least, turned);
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
        /** lift: units the body stands lower; turns: { joint: [x, y, z] in radians }; joints that are not named stay as they are. */
        pose({ lift = 0, turns = {}, aims = null }) {
            at.body.position.y = rest.body[1] - lift;
            // aims: where bones point, in the figure's own space. A joint is turned so that its bone (up from the hip and the neck, down
            // along a limb) points there, whatever the joints it sits in do. A hand stays upright, so that what it holds does.
            if (aims) for (const name of Object.keys(at)) {
                const joint = at[name], inside = within[name], aim = aims[name];
                if (inside) whole.copy(stands[inside]).invert(); else whole.identity();
                if (aim) joint.quaternion.setFromUnitVectors(UPRIGHT.test(name) ? UP : DOWN, bone.set(...aim).applyQuaternion(whole));
                else if (name.startsWith('hand') && !turns[name]) joint.quaternion.copy(whole);
                else if (!turns[name]) joint.quaternion.identity();
                if (inside) stands[name].copy(stands[inside]).multiply(joint.quaternion); else stands[name].copy(joint.quaternion);
            }
            for (const [name, turn] of Object.entries(turns)) {
                if (aims?.[name]) at[name].quaternion.multiply(twist.setFromEuler(euler.set(...turn)));
                else at[name].rotation.set(...turn);
            }
        },
        close: undress
    };
}
