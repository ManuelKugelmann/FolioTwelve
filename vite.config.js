import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

// base './': all paths relative. The deploy sets --base per branch (main -> /<repo>/, others -> /<repo>/<branch>/),
// see .github/workflows/deploy.yml.
const BUILD = new Date().toISOString().slice(0, 16).replace('T', ' ');
// The commit this build was made from: its time (UTC) and short name, shown on the title page. Without git the build time stands in.
function commitStamp() {
    try {
        const [seconds, hash] = execSync('git log -1 --format=%ct,%h', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().split(',');
        return `${new Date(Number(seconds) * 1000).toISOString().slice(0, 16).replace('T', ' ')} · ${hash}`;
    } catch {
        return BUILD;
    }
}
const VERSION = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;

export default defineConfig(({ command }) => ({
    base: './',
    define: {
        __BUILD__: JSON.stringify(command === 'build' ? commitStamp() : 'dev'),
        __VERSION__: JSON.stringify(VERSION)
    },
    // The yard with its 3D library is one big chunk, loaded when the book is opened.
    build: { chunkSizeWarningLimit: 900 },
    plugins: [
        VitePWA({
            // The worker takes over at once; src/update.js registers it and decides when the page reloads.
            registerType: 'autoUpdate',
            injectRegister: false,
            manifest: false, // own public/manifest.json
            strategies: 'injectManifest',
            srcDir: 'src',
            filename: 'sw.js',
            injectManifest: { globPatterns: ['**/*.{js,css,html,ico,png,jpg,webp,svg,woff2,json}'] },
            devOptions: { enabled: false }
        })
    ]
}));
