const CACHE_NAME = "ht-mignon-v14";
const AUDIO_CACHE_NAME = "ht-mignon-audio-v4";
const APP_SHELL = [
  "./", "./index.html", "./style.css", "./app.js", "./content.js",
  "./manifest.webmanifest", "./manifest.webmanifest?v=14", "./icon.svg", "./icon-192.png?v=14", "./icon-512.png?v=14", "./apple-touch-icon.png?v=14",
  "./content.js?v=11", "./app.js?v=11",
  "./assets/music/images/dance-ya-mapuka.jpg",
  "./assets/music/images/nao-boulez-ba-lar.jpg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith("ht-mignon-") &&
          key !== CACHE_NAME && key !== AUDIO_CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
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
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader || "");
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
  return new Response(buffer.slice(start, end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers
  });
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (/\.mp3$/i.test(url.pathname)) {
    event.respondWith(answerAudioRequest(request, url));
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
