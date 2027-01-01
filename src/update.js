// New versions of the game. A new service worker takes over at once; the page itself must be loaded anew to show it. It
// does that by itself on the title page; nobody is thrown out of an open book (the chronicle is saved after every action
// anyway, and the next visit to the title page loads the new version).
const TRY_AGAIN_MS = 2000;

/** idle(): may the page load itself anew right now? */
export function watchUpdates(idle) {
    if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
    let controlled = Boolean(navigator.serviceWorker.controller), waiting = false;
    const renew = () => { if (idle()) location.reload(); else setTimeout(renew, TRY_AGAIN_MS); };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        // the very first worker of a new player is no update
        if (controlled && !waiting) { waiting = true; renew(); }
        controlled = true;
    });
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).then((registration) => {
        // An installed app stays open for days: look whenever it comes to the front.
        document.addEventListener('visibilitychange', () => { if (!document.hidden) registration.update().catch(() => {}); });
    }).catch(() => {});
}
