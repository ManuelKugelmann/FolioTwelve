// The chronicle on the device: nothing but the seed and the list of what the party did (the game is their replay).
import { replay } from './sim/game.js';

// Release and previews of other branches share one origin: each keeps its own chronicle, named by the folder it is served from.
// The number is that of the rules: a chronicle kept under other rules would replay into another tale.
const KEY = `folioTwelve.save.2:${location.pathname.replace(/[^/]*$/, '')}`;

export function clear() {
    try { localStorage.removeItem(KEY); } catch { /* no store, nothing to clear */ }
}

export function store({ seed, actions }) {
    try { localStorage.setItem(KEY, JSON.stringify({ seed, actions })); } catch { /* a full or closed store: the game goes on without a save */ }
}

/** The kept chronicle, or null. One that no longer replays (the rules have changed since) is thrown away. */
export function load() {
    try {
        const kept = JSON.parse(localStorage.getItem(KEY));
        if (!kept) return null;
        if (replay(kept.seed, kept.actions).over) throw new Error('closed');
        return kept;
    } catch {
        clear();
        return null;
    }
}
