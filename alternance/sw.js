/* TissAlternance : fonctionne hors connexion pour l'interface (profil, CV, lettres, suivi).
   La scène 3D de l'accueil (quartier-3d.js, three.js) n'est pas dans SHELL : elle est facultative et se met en cache à la première visite.
   La recherche d'entreprises passe toujours par le réseau. Changer V à chaque mise à jour des fichiers. */
var V = "ta-v232";
var SHELL = ["/alternance/", "/alternance/app.css", "/alternance/app-2027.css", "/alternance/app.js", "/alternance/cv.js", "/alternance/vendor/jspdf.umd.min.js",
  "/alternance/icon-192.png", "/alternance/tissa-net.webp", "/alternance/fonts/onest-400.ttf", "/alternance/fonts/onest-600.ttf", "/alternance/fonts/onest-700.ttf", "/alternance/fonts/bricolage-700.ttf", "/alternance/fonts/bricolage-800.ttf", "/alternance/fonts/dmserif-400.ttf", "/alternance/fonts/archivoblack-400.ttf", "/fonts/fonts.css", "/fonts/onest-latin-wght-normal.woff2", "/fonts/bricolage-grotesque-latin-opsz-normal.woff2", "/fonts/schibsted-grotesk-latin-800-normal.woff2"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("ta-") === 0 && n !== V; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    var home = u.pathname === "/alternance/" || u.pathname === "/alternance/index.html";
    e.respondWith(fetch(e.request).then(function (r) { if (home && r.ok) { var c = r.clone(); caches.open(V).then(function (x) { x.put("/alternance/", c); }); } return r; })
      .catch(function () { return caches.match("/alternance/"); }));
    return;
  }
  // réseau d'abord (jamais d'ancien app.js avec une nouvelle page), cache seulement hors connexion
  e.respondWith(fetch(e.request).then(function (r) { if (r.status === 200) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); } return r; })
    .catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match(e.request, { ignoreSearch: true }); }); }));
});

/* notifications push (rappels programmés par l'appli, envoyés par tw-alt-push) */
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { t: "TissAlternance", b: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.t || "TissAlternance", { body: d.b || "", icon: "/alternance/icon-192.png", badge: "/alternance/icon-192.png", tag: d.tag || "ta", data: { u: d.u || "/alternance/" } }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var u = (e.notification.data && e.notification.data.u) || "/alternance/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) if (l[i].url.indexOf("/alternance/") >= 0 && "focus" in l[i]) { l[i].navigate(u).catch(function () {}); return l[i].focus(); }
    return self.clients.openWindow(u);
  }));
});
