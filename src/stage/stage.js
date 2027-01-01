// A small stage in real depth: drawn sheets that stand upright on their spots or lie on the ground, and figures that are
// solid things (figure.js), seen by one eye, so nearer things pass farther ones when the eye moves. This folder is the
// only one that talks to three.js; a scene uses the stage through what createStage returns, so another renderer can take
// its place without a scene noticing.
//
// What covers what: sheets are drawn from far to near by the spot they stand on, without asking the depth of a pixel.
// A figure takes its turn in that row by the spot under its feet, as if it were one sheet, and only its own parts (and
// other figures) cover each other pixel by pixel.
import { CanvasTexture, DoubleSide, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, Plane, PlaneGeometry, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer } from 'three';
import { createFigure } from './figure.js';

const GROUND = new Plane(new Vector3(0, 1, 0), 0), MOST_PIXELS = 2, LINE = 2, GRAIN = 4.5, SUN = [-0.45, 0.8, 0.55], SEEN = 40; // SEEN: how solid a spot of a sheet must be to be touched, of 255

/** across: degrees the eye sees from left to right in a tall window; in a wide one it sees at least `least` degrees from top to bottom, and more to the sides. */
export function createStage(canvas, { across = 50, least = 40, most = 64 } = {}) {
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOST_PIXELS));
    const scene = new Scene(), camera = new PerspectiveCamera(40, 1, 0.5, 200), ray = new Raycaster(), sheets = [], figures = [];
    const pixels = renderer.getPixelRatio(), seen = new Matrix4(), spot = new Vector3();
    // What all figures share: where the light comes from, how wide the strokes of the shade and the ink line are, in pixels of the picture.
    const light = { sun: { value: new Vector3(...SUN).normalize() }, grain: { value: GRAIN * pixels } }, pen = { line: { value: LINE * pixels }, size: { value: new Vector2(1, 1) } };
    let frame = 0, last = 0, each = () => {};

    // A part of a figure stands in the row where the figure's feet are.
    const depth = (item) => item.object.userData.foot?.userData.depth ?? item.z;
    renderer.setTransparentSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || depth(b) - depth(a) || a.id - b.id);
    scene.onBeforeRender = () => {
        seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        for (const { root } of figures) root.userData.depth = spot.setFromMatrixPosition(root.matrixWorld).applyMatrix4(seen).z;
    };

    function fit() {
        const wide = canvas.clientWidth, high = canvas.clientHeight;
        if (!wide || !high) return;
        renderer.setSize(wide, high, false);
        renderer.getDrawingBufferSize(pen.size.value);
        camera.aspect = wide / high;
        camera.fov = Math.min(most, Math.max(least, 2 * Math.atan(Math.tan(across * Math.PI / 360) / camera.aspect) * 180 / Math.PI));
        camera.updateProjectionMatrix();
    }
    const watch = new ResizeObserver(fit);
    watch.observe(canvas);
    fit();

    /** A drawn sheet. draw(ctx, wide, high, ...what paint() is given), in pixels. lying: flat on the ground instead of upright on its lower edge.
     *  order: what is drawn before what, where depth does not say it (ground, shadows). touch: what a tap on it means. */
    function sheet({ wide, high, px = 96, draw, lying = false, order = 0, touch = null }) {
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
        const one = {
            mesh, touch, wide, high,
            paint(...given) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, picture.width, picture.height); draw(ctx, picture.width, picture.height, ...given); texture.needsUpdate = true; },
            /** Puts it on a spot of the ground; lift: metres over it. */
            put([x, z], lift = 0) { mesh.position.set(x, lift, z); },
            /** Mirrors it: -1 looks the other way. */
            face(side) { mesh.scale.x = side; },
            fade(much) { mesh.material.opacity = much; mesh.visible = much > 0; },
            solidAt({ x, y }) { return ctx.getImageData(Math.min(picture.width - 1, Math.floor(x * picture.width)), Math.min(picture.height - 1, Math.floor((1 - y) * picture.height)), 1, 1).data[3] > SEEN; }
        };
        sheets.push(one);
        return one;
    }

    /** A solid figure (figure.js): { joints, scale, touch } -> { dress(parts, line), put, turn, pose, touch, close } */
    function figure(spec) {
        const one = createFigure(spec, { light, pen });
        scene.add(one.root);
        figures.push(one);
        return one;
    }

    /** What lies under a point of the window: { touch } of the nearest figure or sheet that is solid there, or { ground: [x, z] }, or null beside everything. */
    function under(clientX, clientY) {
        const box = canvas.getBoundingClientRect();
        ray.setFromCamera(new Vector2((clientX - box.left) / box.width * 2 - 1, 1 - (clientY - box.top) / box.height * 2), camera);
        const hit = ray.intersectObjects(sheets.filter((one) => one.touch && one.mesh.visible).map((one) => one.mesh), false)
            .find(({ object, uv }) => sheets.find((one) => one.mesh === object).solidAt(uv));
        const body = ray.intersectObjects(figures.filter((one) => one.touch).map((one) => one.root), true)[0];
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
            for (const one of figures) one.close();
            renderer.dispose();
            renderer.forceContextLoss(); // a browser gives a page only so many of these
        }
    };
}
