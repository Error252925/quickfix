const CACHE_NAME = "pwa-cache-v3";
const FILES_TO_CACHE = [
  "/quickfix/",                // root path
  "/quickfix/index.html",       // main page
  "/quickfix/offline.html",    // offline fallback
  "/quickfix/assets/css/main.css",
  "/quickfix/assets/img/logo.png"
];

// Install event - cache files
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE);
    }).catch(err => console.log("Cache add error:", err))
  );
});

// Activate event - clear old caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      );
    })
  );
});

// Fetch event - serve from cache or network
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // serve cached response if available
      if (response) {
        return response;
      }

      // handle root URL "/quickfix/"
      if (event.request.mode === "navigate") {
        return caches.match("/quickfix/index.html");
      }

      // otherwise fetch from network
      return fetch(event.request).catch(() => {
        // fallback to offline page if navigation
        if (event.request.mode === "navigate") {
          return caches.match("/quickfix/offline.html");
        }
      });
    })
  );
});
