const CACHE_NAME = "ht-mignon-v15";
const AUDIO_CACHE_NAME = "ht-mignon-audio-v4";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./content.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Les fichiers indispensables déterminent l'installation du service worker.
    await cache.addAll(APP_SHELL);
    // Les images de galerie sont facultatives : leur absence ne doit jamais
    // empêcher l'activation du service worker et l'installation PWA.
    await Promise.allSettled([
      cache.add("./assets/music/images/dance-ya-mapuka.jpg"),
      cache.add("./assets/music/images/nao-boulez-ba-lar.jpg")
    ]);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("ht-mignon-") &&
        key !== CACHE_NAME && key !== AUDIO_CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function answerAudioRequest(request, url) {
  const cache = await caches.open(AUDIO_CACHE_NAME);
  const cached = await cache.match(url.href);
  if (cached) {
    const range = request.headers.get("range");
    if (range) return makeRangeResponse(cached.clone(), range);
    return cached;
  }
  return fetch(request);
}

async function makeRangeResponse(response, rangeHeader) {
  const buffer = await response.arrayBuffer();
  const size = buffer.byteLength;
  const match = /^bytes=(\\d*)-(\\d*)$/i.exec(rangeHeader || "");
  if (!match || !size) return new Response(buffer, { status: 200, headers: response.headers });
  let start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  let end = match[2] && match[1] ? Number(match[2]) : size - 1;
  start = Math.max(0, Math.min(start, size - 1));
  end = Math.max(start, Math.min(end, size - 1));
  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
  headers.set("Content-Length", String(end - start + 1));
  if (!headers.has("Content-Type")) headers.set("Content-Type", "audio/mpeg");
  return new Response(buffer.slice(start, end + 1), { status: 206, statusText: "Partial Content", headers });
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/\\.mp3$/i.test(url.pathname)) {
    event.respondWith(answerAudioRequest(request, url));
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (request.mode === "navigate") {
      try {
        const response = await fetch(request);
        if (response && response.ok) cache.put("./index.html", response.clone());
        return response;
      } catch (_) {
        return (await cache.match("./index.html")) || Response.error();
      }
    }
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === "basic") cache.put(request, response.clone());
      return response;
    } catch (_) {
      return (await cache.match("./index.html")) || Response.error();
    }
  })());
});
