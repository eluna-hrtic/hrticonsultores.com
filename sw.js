/* HRTIC · service worker 75d028dc2c · generado por construir.py */
const CACHE = "hrtic-75d028dc2c";
const PREVIAS = ["/", "/main.js?v=4ffb838fbc", "/calculadora.js?v=28dcde673d", "/calculadora-multa.js?v=86c75ff0e4", "/instrument-sans-latin-var.woff2", "/instrument-serif-latin-italic.woff2", "/isotipo-hrtic.svg", "/404.html", "/calculadora-beneficios-sociales.html", "/calculadora-boleta-semanal.html", "/calculadora-construccion-civil.html", "/calculadora-costo-laboral.html", "/calculadora-cts.html", "/calculadora-gratificacion.html", "/calculadora-indemnizacion.html", "/calculadora-multa-sunafil.html", "/calculadora-vacaciones.html", "/calendario-laboral.html", "/guia-despido-arbitrario.html", "/guia-inspeccion-sunafil.html", "/guia-liquidacion-beneficios-sociales.html", "/guia-regimen-mype.html"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PREVIAS.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("hrtic-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range") || /\.(mp4|webm)$/.test(u.pathname)) return;
  if (r.mode === "navigate" || /\.html$/.test(u.pathname) || u.pathname === "/") {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match("/404.html"))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); }
    return res;
  })));
});
