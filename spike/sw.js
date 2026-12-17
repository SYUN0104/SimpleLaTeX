// Service worker of the L0 test page (scope /spike/ only). It only passes requests through to the network;
// its fetch handler is what makes Chrome offer to install the page.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => event.respondWith(fetch(event.request)));
