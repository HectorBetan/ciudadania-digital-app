const CACHE = "ciudadania-instrument-shell-v1";
const PUBLIC = ["/instrument-offline.html", "/instrument-icon.svg"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PUBLIC))));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== "GET") return;
  // Never persist authenticated HTML, API traffic, answers or Firebase traffic.
  if (event.request.mode === "navigate") event.respondWith((async () => {
    const fallback = async () => (await (await caches.open(CACHE)).match("/instrument-offline.html")) || new Response("Necesitas conexión para abrir el instrumento.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    if (!self.navigator.onLine) return fallback();
    // Bypass the HTTP cache too: a cached admission page is not a working offline instrument.
    try { return await fetch(event.request, { cache: "no-store" }); } catch { return fallback(); }
  })());
});
