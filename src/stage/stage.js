// A small stage in real depth: drawn sheets that stand upright on their spots or lie on the ground, and figures whose
// joints are in space and whose parts are drawn cards (figure.js), seen by one eye, so nearer things pass farther ones when the eye moves. This folder is the
// only one that talks to three.js; a scene uses the stage through what createStage returns, so another renderer can take
// its place without a scene noticing.
//
// What covers what: sheets are drawn from far to near by the spot they stand on, without asking the depth of a pixel.
// A figure takes its turn in that row by the spot under its feet, as if it were one sheet, and only its own parts (and
// other figures) cover each other pixel by pixel.
import { CanvasTexture, Color, DoubleSide, Frustum, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, Plane, PlaneGeometry, Raycaster, Scene, Sphere, SRGBColorSpace, Vector2, Vector3, WebGLRenderer } from 'three';
import { createFigure, fallen } from './figure.js';

const GROUND = new Plane(new Vector3(0, 1, 0), 0), MOST_PIXELS = 2, SEEN = 40, SHADE = -5; // SEEN: how solid a spot of a sheet must be to be touched, of 255; SHADE: when shadows are drawn: after the ground (less), before all that stands (0)
// Where the sun stands (towards it), what the sky gives to what faces up and the ground to what faces down, and the tone of a shadow on the ground.
const LIGHT = { sun: [-0.5, 0.74, 0.45], above: '#dcdcec', below: '#c9b3b6', tint: '#b9bcd8' }; // above: the tone of what is turned from the sun (not far from white: the shading is slight)

const ROOM = 2.6; // metres around a figure within which all of it and its shadow lie

/** across: degrees the eye sees from left to right in a tall window; in a wide one it sees at least `least` degrees from top to bottom, and more to the sides. */
export function createStage(canvas, { across = 50, least = 40, most = 64 } = {}) {
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOST_PIXELS));
    const scene = new Scene(), camera = new PerspectiveCamera(40, 1, 0.5, 200), ray = new Raycaster(), sheets = [], figures = [], turning = [];
    const seen = new Matrix4(), spot = new Vector3(), view = new Frustum(), room = new Sphere(new Vector3(), ROOM);
    const light = { sun: { value: new Vector3(...LIGHT.sun).normalize() }, above: { value: new Color(LIGHT.above) }, below: { value: new Color(LIGHT.below) }, tint: { value: new Color(LIGHT.tint) }, range: { value: new Vector2(camera.near, camera.far) } };
    let frame = 0, last = 0, each = () => {};

    // A part of a figure stands in the row where the figure's feet are.
    const depth = (item) => item.object.userData.foot?.userData.depth ?? item.z;
    renderer.setTransparentSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || depth(b) - depth(a) || a.id - b.id);
    scene.onBeforeRender = () => {
        seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        view.setFromProjectionMatrix(seen);
        for (const one of figures) {
            // A figure that is out of sight is not drawn or turned to the eye, and neither is its shadow (its many cards are not looked through one by one).
            room.center.setFromMatrixPosition(one.root.matrixWorld).y += ROOM / 2;
            one.cards.visible = one.shades.visible = view.intersectsSphere(room);
            if (!one.cards.visible) continue;
            one.root.userData.depth = spot.setFromMatrixPosition(one.root.matrixWorld).applyMatrix4(seen).z;
            one.face(camera);
        }
    };

    function fit() {
        const wide = canvas.clientWidth, high = canvas.clientHeight;
        if (!wide || !high) return;
        renderer.setSize(wide, high, false);
        camera.aspect = wide / high;
        camera.fov = Math.min(most, Math.max(least, 2 * Math.atan(Math.tan(across * Math.PI / 360) / camera.aspect) * 180 / Math.PI));
        camera.updateProjectionMatrix();
    }
    const watch = new ResizeObserver(fit);
    watch.observe(canvas);
    fit();

    /** A drawn sheet. draw(ctx, wide, high, ...what paint() is given), in pixels. lying: flat on the ground instead of upright on its lower edge.
     *  order: what is drawn before what, where depth does not say it (ground, marks on it). cast: it throws its shadow on the ground. touch: what a tap on it means.
     *  turns: it turns to the eye about its upright (a tree; its shadow stays). far: it has no spot, it stands so many metres before the eye wherever that looks (the far sea). */
    function sheet({ wide, high, px = 96, draw, lying = false, order = 0, cast = false, touch = null, turns = false, far = 0 }) {
        const picture = document.createElement('canvas');
        picture.width = Math.round(wide * px); picture.height = Math.round(high * px);
        const ctx = picture.getContext('2d', { willReadFrequently: Boolean(touch) }), texture = new CanvasTexture(picture);
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = lying ? renderer.capabilities.getMaxAnisotropy() : 1;
        const shape = new PlaneGeometry(wide, high);
        if (lying) shape.rotateX(-Math.PI / 2); else shape.translate(0, high / 2, 0);
        const mesh = new Mesh(shape, new MeshBasicMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide }));
        mesh.renderOrder = order;
        scene.add(mesh);
        // Its shadow: the same picture, laid down along the sun from its lower edge.
        const shade = cast ? new Mesh(shape, fallen(texture, light.tint)) : null;
        if (shade) {
            const { x, y, z } = light.sun.value;
            shade.matrixAutoUpdate = false; shade.frustumCulled = false; shade.renderOrder = SHADE;
            shade.userData.lay = (at, side) => { shade.matrix.makeBasis(new Vector3(side, 0, 0), new Vector3(-x / y, 0, -z / y), new Vector3(0, 1, 0)).setPosition(at.x, 0.012, at.z); shade.matrixWorld.copy(shade.matrix); };
            shade.userData.lay(mesh.position, 1);
            scene.add(shade);
        }
        if (turns || far) turning.push({ mesh, far });
        const one = {
            mesh, touch, wide, high,
            paint(...given) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, picture.width, picture.height); draw(ctx, picture.width, picture.height, ...given); texture.needsUpdate = true; },
            /** Puts it on a spot of the ground; lift: metres over it. */
            put([x, z], lift = 0) { mesh.position.set(x, lift, z); shade?.userData.lay(mesh.position, mesh.scale.x); },
            /** Mirrors it: -1 looks the other way. */
            face(side) { mesh.scale.x = side; shade?.userData.lay(mesh.position, side); },
            fade(much) { mesh.material.opacity = much; mesh.visible = much > 0; if (shade) shade.visible = much > 0.5; },
            solidAt({ x, y }) { return ctx.getImageData(Math.min(picture.width - 1, Math.floor(x * picture.width)), Math.min(picture.height - 1, Math.floor((1 - y) * picture.height)), 1, 1).data[3] > SEEN; }
        };
        sheets.push(one);
        return one;
    }

    /** A figure of cards on joints (figure.js): { joints, scale, touch } -> { dress(parts), put, turn, pose, touch, close } */
    function figure(spec) {
        const one = createFigure(spec, light, SHADE);
        scene.add(one.root, one.cards, one.shades);
        figures.push(one);
        return one;
    }

    /** What lies under a point of the window: { touch } of the nearest figure or sheet that is solid there, or { ground: [x, z] }, or null beside everything. */
    function under(clientX, clientY) {
        const box = canvas.getBoundingClientRect();
        ray.setFromCamera(new Vector2((clientX - box.left) / box.width * 2 - 1, 1 - (clientY - box.top) / box.height * 2), camera);
        const hit = ray.intersectObjects(sheets.filter((one) => one.touch && one.mesh.visible).map((one) => one.mesh), false)
            .find(({ object, uv }) => sheets.find((one) => one.mesh === object).solidAt(uv));
        const body = ray.intersectObjects(figures.filter((one) => one.touch && one.cards.visible).map((one) => one.cards), true).find(({ object, uv }) => object.userData.solidAt(uv));
        if (body && (!hit || body.distance < hit.distance)) return { touch: figures.find((one) => one.root === body.object.userData.foot).touch };
        if (hit) return { touch: sheets.find((one) => one.mesh === hit.object).touch };
        const point = ray.ray.intersectPlane(GROUND, new Vector3());
        return point ? { ground: [point.x, point.z] } : null;
    }

    function turn(now) {
        frame = requestAnimationFrame(turn);
        const passed = Math.min(0.1, (now - last) / 1000 || 0);
        last = now;
        each(passed, now / 1000);
        // What turns to the eye does so now that the eye is where it is.
        camera.getWorldDirection(spot);
        const long = Math.hypot(spot.x, spot.z) || 1, ahead = [spot.x / long, spot.z / long];
        for (const { mesh, far } of turning) {
            if (far) { mesh.position.x = camera.position.x + ahead[0] * far; mesh.position.z = camera.position.z + ahead[1] * far; mesh.rotation.y = Math.atan2(-ahead[0], -ahead[1]); }
            else mesh.rotation.y = Math.atan2(camera.position.x - mesh.position.x, camera.position.z - mesh.position.z);
        }
        renderer.render(scene, camera);
    }
    const rest = () => { cancelAnimationFrame(frame); frame = 0; if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(turn); } };
    document.addEventListener('visibilitychange', rest);

    return {
        sheet, figure, under,
        /** The eye stands at `from` and looks at `to`, both [x, y, z]. */
        look(from, to) { camera.position.set(...from); camera.lookAt(...to); },
        /** Degrees the eye sees from top to bottom: many in a tall window, few in a wide one. */
        opening: () => camera.fov,
        /** Starts the pictures; every(seconds since the last one, seconds since the start) before each. They sleep while the page is hidden. */
        run(every) { each = every; rest(); },
        close() {
            cancelAnimationFrame(frame);
            document.removeEventListener('visibilitychange', rest);
            watch.disconnect();
            for (const { mesh } of sheets) { mesh.material.map.dispose(); mesh.material.dispose(); mesh.geometry.dispose(); }
            scene.traverse((it) => { if (it.material?.isShaderMaterial) it.material.dispose(); });
            for (const one of figures) one.close();
            renderer.dispose();
            renderer.forceContextLoss(); // a browser gives a page only so many of these
        }
    };
}
