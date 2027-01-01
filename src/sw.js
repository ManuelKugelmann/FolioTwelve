// The service worker: keeps the whole game on the device, so that it runs without a network.
// Registered by update.js, which also decides when the page reloads. The list of files comes from the build (vite.config.js).
import { clientsClaim } from 'workbox-core';
import { precacheAndRoute } from 'workbox-precaching';

// A new worker takes over at once, so no open page can hold an update back.
self.skipWaiting();
clientsClaim();
// No cleanupOutdatedCaches(): it takes every store whose name contains the address of this worker, and a release at /<repo>/
// is contained in a branch preview at /<repo>/<branch>/. What is outdated in our own store Workbox clears by itself.
// No answer for other addresses on purpose: the release worker would otherwise answer a branch preview with the release page.
precacheAndRoute(self.__WB_MANIFEST, { ignoreURLParametersMatching: [/^seed$/, /^figures$/, /^pale$/, /^turn$/, /^show$/, /^utm_/, /^fbclid$/] });
