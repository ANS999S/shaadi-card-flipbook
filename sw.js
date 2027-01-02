const CACHE_NAME = "shaadi-card-studio-v14";
const APP_SHELL = [
  "./",
  "./index.html",
  "./lib/floral-art.mjs",
  "./assets/floral-covers/peony-crest-premium-cover.webp",
  "./host.html",
  "./guest.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./privacy.html",
  "./terms.html",
  "./help.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      }).catch(async () => {
        const exactPage = await caches.match(request);
        if (exactPage) return exactPage;
        const isAppRoot = url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
        if (isAppRoot) {
          const home = await caches.match("./index.html");
          if (home) return home;
        }
        return new Response("This page is not available offline.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      });
    })
  );
});
