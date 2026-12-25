// Speichert die App auf dem Gerät, damit sie ohne Internet läuft
const CACHE = "dart-v1";
const DATEIEN = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", ereignis => {
  ereignis.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", ereignis => {
  ereignis.waitUntil(self.clients.claim());
});

// Mit Internet immer die neueste Version laden, ohne Internet die gespeicherte
self.addEventListener("fetch", ereignis => {
  if (ereignis.request.method !== "GET") return;
  ereignis.respondWith(
    fetch(ereignis.request)
      .then(antwort => {
        if (antwort.ok) {
          const kopie = antwort.clone();
          caches.open(CACHE).then(c => c.put(ereignis.request, kopie));
        }
        return antwort;
      })
      .catch(() => caches.match(ereignis.request, { ignoreSearch: true }))
  );
});
