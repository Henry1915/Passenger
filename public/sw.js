// Caches the app shell only. API calls are never cached, so trip data is always live.
var C = "br-passenger-v1", SHELL = ["./", "app.css", "app.js", "api.js", "map.js", "icon.svg"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(SHELL) })); self.skipWaiting() });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C }).map(function (x) { return caches.delete(x) })) })) });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/api/") === 0) return;
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(C).then(function (c) { c.put(e.request, cp) }); return r }).catch(function () { return caches.match(e.request) }));
});
