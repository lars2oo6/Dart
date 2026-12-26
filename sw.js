// Speichert die App auf dem Gerät, damit sie ohne Internet läuft
const CACHE = "dart-v1";
const DATEIEN = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", ereignis => {
  ereignis.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", ereignis => {
  ereignis.waitUntil(self.clients.claim());
});

// Mit Internet die neueste Version laden. Ohne Internet, oder wenn der Server
// einen Fehler meldet (z. B. 404), die gespeicherte Version nehmen.
self.addEventListener("fetch", ereignis => {
  if (ereignis.request.method !== "GET") return;
  const gespeichert = () => caches.match(ereignis.request, { ignoreSearch: true });
  ereignis.respondWith(
    fetch(ereignis.request)
      .then(antwort => {
        if (!antwort.ok) return gespeichert().then(alt => alt || antwort);
        const kopie = antwort.clone();
        caches.open(CACHE).then(c => c.put(ereignis.request, kopie));
        return antwort;
      })
      .catch(gespeichert)
  );
});
