/* INVENTORY is injected from the final static artifact. Never cache external requests or APIs. */
const CACHE = `guardianes-demo-${INVENTORY.version}`;
const expected = new Map(INVENTORY.resources.map(r => [r.url, r]));
async function valid(response, entry) {
  if (!response || response.status !== 200) return false;
  const bytes = await response.clone().arrayBuffer();
  if (bytes.byteLength !== entry.size) return false;
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("") === entry.hash;
}
async function verify() {
  const cache = await caches.open(CACHE);
  for (const entry of INVENTORY.resources) if (!await valid(await cache.match(entry.url), entry)) return false;
  return true;
}
async function prepare() {
  const cache = await caches.open(CACHE);
  // Keep verified partial downloads for a retry; never delete the previous working version.
  let index = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (index < INVENTORY.resources.length) {
      const entry = INVENTORY.resources[index++];
      if (await valid(await cache.match(entry.url), entry)) continue;
      const response = await fetch(entry.url, { cache: "reload", credentials: "omit" });
      if (!await valid(response, entry)) throw new Error(`Incomplete offline resource: ${entry.url}`);
      await cache.put(entry.url, response);
    }
  }));
}
self.addEventListener("install", event => event.waitUntil(prepare()));
// No automatic skipWaiting: updates require an explicit user action after local writes finish.
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("message", event => {
  if (event.data?.type === "PREPARE") event.waitUntil(prepare().then(verify).then(ready => event.ports[0]?.postMessage({ ready })).catch(() => event.ports[0]?.postMessage({ ready: false })));
  if (event.data?.type === "VERIFY") event.waitUntil(verify().then(ready => event.ports[0]?.postMessage({ ready, version: INVENTORY.version, bytes: INVENTORY.bytes })).catch(() => event.ports[0]?.postMessage({ ready: false })));
  if (event.data?.type === "APPLY") event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const ready = windows.length === 1 && await verify();
    event.ports[0]?.postMessage({ ready });
    if (ready) await self.skipWaiting();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request; const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search || !expected.has(url.pathname)) return;
  event.respondWith((async () => {
    const cached = await (await caches.open(CACHE)).match(url.pathname);
    if (!cached) return fetch(request);
    const range = request.headers.get("Range");
    if (!range) return cached;
    const bytes = await cached.arrayBuffer(); const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = match?.[1] ? Number(match[1]) : match?.[2] ? Math.max(0, bytes.byteLength - Number(match[2])) : NaN;
    const end = match?.[1] && match[2] ? Math.min(Number(match[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
    if (!Number.isSafeInteger(start) || start > end || start >= bytes.byteLength) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${bytes.byteLength}` } });
    const headers = new Headers(cached.headers);
    headers.set("Content-Range", `bytes ${start}-${end}/${bytes.byteLength}`); headers.set("Content-Length", String(end - start + 1)); headers.set("Accept-Ranges", "bytes");
    return new Response(bytes.slice(start, end + 1), { status: 206, headers });
  })());
});
