/**
 * Prayam Mathematics Classes — PWA Service Worker
 * Enables installable Desktop & Mobile App experience + offline shell fallback.
 */
const CACHE_NAME = "prayam-app-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./admin.css",
  "./firebase-config.js",
  "./google-drive-config.js",
  "./js/default-data.js",
  "./js/google-drive.js",
  "./js/backend.js",
  "./js/components/SharedUI.js",
  "./js/components/AdmissionAndStatus.js",
  "./js/components/PublicPages.js",
  "./js/components/StudentPortal.js",
  "./js/components/TeacherPanel.js",
  "./js/components/AdminDashboard.js",
  "./js/components/AdvancedAdminPanel.js",
  "./js/components/PortalShell.js",
  "./js/app.js",
  "./Prayam Classes Archer Emblem.png",
  "./sirs photo.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so code updates and live data always win, with cache fallback offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
  );
});
