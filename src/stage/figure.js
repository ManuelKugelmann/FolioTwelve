// A figure as a solid thing on the stage: parts on joints, each in flat colour with the shade of a woodcut and an ink
// line around it (the part once more, turned inside out and a few pixels larger). It knows nothing of who it shows:
// a part is { on: a joint, shape, ..., color, bare, tile(ctx, size), texture(ctx, wide, high) } (shapes: src/form/body.js).
import { BackSide, CanvasTexture, DoubleSide, ExtrudeGeometry, FrontSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, Quaternion, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace, Vector2, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0), ROUND = Math.PI * 2, TILE = 64, TILE_UNITS = 9, FACE = [512, 256];
const quarter = (radius, from, lift) => Array.from({ length: 5 }, (_, n) => { const a = from + n / 4 * Math.PI / 2; return new Vector2(Math.max(0, radius * Math.cos(a)), lift + radius * Math.sin(a)); });

const SHAPES = {
    ball({ at, r, hood }) {
        const shape = hood ? new SphereGeometry(1, 28, 18, 0, ROUND, 0, hood[0]) : new SphereGeometry(1, 28, 18);
        if (hood) shape.rotateZ(hood[1]);
        shape.scale(...r);
        // The normals of a ball that was pressed flat: they lean towards where it was pressed.
        const spots = shape.attributes.position, normals = shape.attributes.normal, out = new Vector3();
        for (let n = 0; n < spots.count; n++) {
            out.set(spots.getX(n) / r[0] ** 2, spots.getY(n) / r[1] ** 2, spots.getZ(n) / r[2] ** 2).normalize();
            normals.setXYZ(n, out.x, out.y, out.z);
        }
        return shape.translate(...at);
    },
    limb({ from, to, r }) {
        const way = new Vector3(...to).sub(new Vector3(...from)), long = way.length();
        const shape = new LatheGeometry([...quarter(r[0], -Math.PI / 2, 0), ...quarter(r[1], 0, long)], 14);
        shape.applyQuaternion(new Quaternion().setFromUnitVectors(UP, way.normalize()));
        return shape.translate(...from);
    },
    turned({ at, profile, arc = [0, ROUND] }) {
        return new LatheGeometry(profile.map(([radius, y]) => new Vector2(radius, y)), 32, arc[0], arc[1]).translate(...at);
    },
    flat({ at, points, thick }) {
        return new ExtrudeGeometry(new Shape(points.map(([x, y]) => new Vector2(x, y))), { depth: thick, bevelEnabled: false }).translate(at[0], at[1], at[2] - thick / 2);
    }
};

/** Flat colour, and in shade one darker, cooler tone with a breath of a woodcut's hatching. light: { sun, grain } as uniforms. */
function coloured(light, options) {
    const material = new MeshBasicMaterial({ ...options, transparent: true });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, light);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFacing;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFacing = normalize(mat3(modelMatrix) * normal);');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFacing;\nuniform vec3 sun;\nuniform float grain;')
            .replace('#include <map_fragment>', `#include <map_fragment>
                vec3 facing = normalize(vFacing) * (gl_FrontFacing ? 1. : -1.);
                float lit = smoothstep(.36, .54, dot(facing, sun) * .5 + .5);
                float stroke = smoothstep(.3, .42, abs(fract((gl_FragCoord.x + gl_FragCoord.y) / grain) - .5));
                diffuseColor.rgb *= mix(vec3(.74, .75, .85) * mix(.9, 1., stroke), vec3(1.), lit);`);
    };
    return material;
}

/** The ink line: the back of a part, pushed outwards by `line` pixels on the screen. pen: { line, size } as uniforms. */
function inked(pen, color) {
    const material = new MeshBasicMaterial({ color, side: BackSide, transparent: true });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, pen);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float line;\nuniform vec2 size;')
            .replace('#include <project_vertex>', `#include <project_vertex>
                vec2 away = (projectionMatrix * vec4(normalize(normalMatrix * normal), 0.)).xy;
                gl_Position.xy += normalize(away + 1e-6) * line * 2. / size * gl_Position.w;
                gl_Position.z += 0.0006 * gl_Position.w;`);
    };
    return material;
}

/** joints: { name: { in: a joint or null, at: [x, y, z] } } in the figure's own units; scale: metres a unit; ink: the colour of the line;
 *  light, pen: uniforms of the stage. Its parts come with dress(). */
export function createFigure({ joints, scale, touch = null }, { light, pen }) {
    const root = new Group(), at = {}, rest = {}, made = [], tiles = new Map();
    root.scale.setScalar(scale);
    for (const [name, joint] of Object.entries(joints)) {
        at[name] = new Group();
        at[name].position.set(...joint.at);
        rest[name] = joint.at;
        (joint.in ? at[joint.in] : root).add(at[name]);
    }

    function drawn(draw, wide, high, repeat) {
        const picture = Object.assign(document.createElement('canvas'), { width: wide, height: high });
        draw(picture.getContext('2d'), wide, high);
        const texture = new CanvasTexture(picture);
        texture.colorSpace = SRGBColorSpace;
        if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
        return texture;
    }
    function undress() {
        for (const mesh of made) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.map?.dispose(); mesh.material.dispose(); }
        made.length = 0;
        tiles.clear();
    }

    return {
        root, touch,
        /** What it is made of from now on: parts, and the colour of the line around them. */
        dress(parts, line) {
            undress();
            for (const part of parts) {
                const shape = SHAPES[part.shape](part), open = Boolean(part.hood || part.arc);
                let map = null;
                if (part.texture) map = drawn(part.texture, ...FACE, false);
                else if (part.tile) {
                    if (!tiles.has(part.tile)) tiles.set(part.tile, drawn((ctx) => part.tile(ctx, TILE), TILE, TILE, true));
                    map = tiles.get(part.tile).clone();
                    map.needsUpdate = true;
                    shape.computeBoundingBox();
                    const box = shape.boundingBox.getSize(new Vector3());
                    map.repeat.set(Math.max(1, Math.round(Math.max(box.x, box.z) * Math.PI / TILE_UNITS)), Math.max(1, Math.round(box.y / TILE_UNITS)));
                }
                const mesh = new Mesh(shape, coloured(light, { color: map && part.texture ? 0xffffff : part.color, map, side: open ? DoubleSide : FrontSide }));
                const all = part.bare ? [mesh] : [new Mesh(shape, inked(pen, line)), mesh];
                for (const one of all) { one.userData.foot = root; at[part.on].add(one); made.push(one); }
            }
        },
        /** Puts it on a spot of the ground; lift: metres over it. */
        put([x, z], lift = 0) { root.position.set(x, lift, z); },
        /** Turns it: at 0 it looks along x, a quarter turn more and it looks at the eye behind z. */
        turn(yaw) { root.rotation.y = -yaw; },
        /** lift: units the body stands lower; turns: { joint: [x, y, z] in radians }; joints that are not named stay as they are. */
        pose({ lift = 0, turns }) {
            at.body.position.y = rest.body[1] - lift;
            for (const [name, turn] of Object.entries(turns)) at[name].rotation.set(...turn);
        },
        close: undress
    };
}
