// Valdoria: Powozy — service worker (PWA offline). Plik generowany przez build.mjs (narzedzia/sw-pwa.mjs) — nie edytować.
"use strict";
const CACHE = "powozy-cache-f914058d8bd5";
const PREFIKS = "powozy-cache-";
const PLIKI = [
  "./LICENCJE.txt",
  "./assets/app.css",
  "./assets/app.js",
  "./grafika/ekran-startowy.webp",
  "./icon.png",
  "./index.html",
  "./manifest.webmanifest",
  "./muzyka/motyw-instrument.mp3",
  "./muzyka/motyw-wokal.mp3",
  "./tekstury/fasady-dorbarak-n.webp",
  "./tekstury/fasady-dorbarak.webp",
  "./tekstury/fasady-eldarasun-n.webp",
  "./tekstury/fasady-eldarasun.webp",
  "./tekstury/fasady-insuria-n.webp",
  "./tekstury/fasady-insuria.webp",
  "./tekstury/fasady-karkanda-n.webp",
  "./tekstury/fasady-karkanda.webp",
  "./tekstury/fasady-latarnia-n.webp",
  "./tekstury/fasady-latarnia.webp",
  "./tekstury/t03-droga-lustro-n.webp",
  "./tekstury/t03-droga-lustro.webp",
  "./tekstury/t05-droga-lustro-n.webp",
  "./tekstury/t05-droga-lustro.webp",
  "./tekstury/t10-droga-lustro-n.webp",
  "./tekstury/t10-droga-lustro.webp",
  "./tekstury/t13-droga-lustro-n.webp",
  "./tekstury/t13-droga-lustro.webp",
  "./tekstury/t14-droga-lustro-n.webp",
  "./tekstury/t14-droga-lustro.webp",
  "./tekstury/t17-kraweznik-n.webp",
  "./tekstury/t17-kraweznik.webp",
  "./tekstury/t18-kraweznik-n.webp",
  "./tekstury/t18-kraweznik.webp",
  "./tekstury/t19-kraweznik-n.webp",
  "./tekstury/t19-kraweznik.webp",
  "./tekstury/t20-kraweznik-n.webp",
  "./tekstury/t20-kraweznik.webp",
  "./tekstury/t21-kraweznik-n.webp",
  "./tekstury/t21-kraweznik.webp",
  "./tekstury/t40-panorama.webp",
  "./tekstury/t41-panorama.webp",
  "./tekstury/t42-panorama.webp",
  "./tekstury/t43-panorama.webp",
  "./tekstury/t44-skala-n.webp",
  "./tekstury/t44-skala.webp",
  "./tekstury/t45-skala-n.webp",
  "./tekstury/t45-skala.webp",
  "./tekstury/t46-skala-n.webp",
  "./tekstury/t46-skala.webp",
  "./tekstury/t50-skala-n.webp",
  "./tekstury/t50-skala.webp",
  "./tekstury/t52-grunt.webp",
  "./tekstury/t54-grunt.webp",
  "./tekstury/t56-droga-n.webp",
  "./tekstury/t56-droga.webp",
  "./tekstury/t57-grunt.webp",
  "./tekstury/t60-droga-n.webp",
  "./tekstury/t60-droga.webp",
  "./tekstury/t61-grunt.webp",
  "./tekstury/t64-droga-n.webp",
  "./tekstury/t64-droga.webp",
  "./tekstury/t65-droga-n.webp",
  "./tekstury/t65-droga.webp",
  "./tekstury/t67-droga-n.webp",
  "./tekstury/t67-droga.webp"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(PLIKI.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((klucze) => Promise.all(klucze.filter((k) => k.startsWith(PREFIKS) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/** Żądanie z nagłówkiem Range (np. MP3 w Safari na iPhonie): wycinek pliku z pamięci jako 206 Partial Content. */
async function zakres(req, naglowek) {
  const cala = await caches.match(req, { cacheName: CACHE, ignoreSearch: true });
  if (!cala) return fetch(req);
  const dane = await cala.arrayBuffer();
  const n = dane.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec(naglowek.trim());
  let od, ddo;
  if (m && m[1] !== "") { od = Number(m[1]); ddo = m[2] !== "" ? Math.min(Number(m[2]), n - 1) : n - 1; }
  else if (m && m[2] !== "") { od = Math.max(0, n - Number(m[2])); ddo = n - 1; }   // „bytes=-500” = ostatnie 500 bajtów
  if (!m || !(od <= ddo) || od >= n) {
    return new Response(null, { status: 416, statusText: "Range Not Satisfiable", headers: { "Content-Range": "bytes */" + n } });
  }
  const typ = cala.headers.get("Content-Type") || "application/octet-stream";
  return new Response(dane.slice(od, ddo + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": typ,
      "Content-Range": "bytes " + od + "-" + ddo + "/" + n,
      "Accept-Ranges": "bytes",
      "Content-Length": String(ddo - od + 1),
    },
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    const indeks = new URL("./index.html", self.registration.scope).href;
    e.respondWith(caches.match(indeks, { cacheName: CACHE }).then((r) => r || fetch(req)));
    return;
  }
  const naglowek = req.headers.get("range");
  if (naglowek) { e.respondWith(zakres(req, naglowek)); return; }
  e.respondWith(caches.match(req, { cacheName: CACHE }).then((r) => r || fetch(req)));
});
