/* Network first, so updates show up right away; the saved copy is used only when offline. */
const C = "hos-v37";
const CORE = ["./", "index.html", "config.js", "abroad.js", "pregame.js", "manifest.webmanifest", "vendor/firebase-app-compat.js", "vendor/firebase-auth-compat.js", "vendor/firebase-firestore-compat.js", "vendor/firebase-messaging-compat.js", "icons/icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.searchParams.has("t")) return;  // ?t= checks (version, changes) always go to the network
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("index.html"))));
});

/* Push notifications: "your next card is ready" and bonus cards. */
self.addEventListener("push", e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (x) {}
  const n = p.notification || {}, d = p.data || {};
  e.waitUntil(self.registration.showNotification(n.title || d.title || "The Game of Ho's", {
    body: n.body || d.body || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png",
    tag: d.tag || undefined, data: {url: d.url || "./"}
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: "window", includeUncontrolled: true}).then(ws => {
    for (const w of ws) if ("focus" in w) return w.focus();
    return clients.openWindow((e.notification.data && e.notification.data.url) || "./");
  }));
});
