self.addEventListener("install", (event) => {
  console.log("[Service Worker] Installed", event); [cite: 120]
});

self.skipWaiting(); [cite: 124]

self.addEventListener("activate", (event) => {
  console.log("[Service Worker] Activated", event); [cite: 127]
});

self.addEventListener("fetch", (event) => {
  console.log("[Service Worker] Fetching:", event.request.url); [cite: 133]
});