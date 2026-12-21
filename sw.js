// ============================================================
// sw.js — hace que el sitio funcione como app en el teléfono.
// Páginas, datos, estilos y scripts: primero la red (así un cambio
// del sitio se ve en la primera apertura) y, sin señal, lo último
// que se vio. Imágenes e íconos: se sirven del teléfono y se
// actualizan por detrás.
// Al cambiar estilos o scripts, subir VERSION y el ?v= de los HTML
// (los teléfonos con un service worker viejo solo ven la versión
// nueva si cambia la dirección del archivo).
// ============================================================
const VERSION = 'v11';
const CACHE = 'papifutbol-' + VERSION;

const BASE = [
  './',
  'index.html',
  'fixture.html',
  'estadisticas.html',
  'equipos.html',
  'equipo.html',
  'jugador.html',
  'ficha.html',
  'bracket.html',
  'palmares.html',
  'perfil.html',
  'styles.css?v=11',
  'js/apariencia.js?v=11',
  'js/site.js?v=11',
  'js/bracket-logic.js?v=11',
  'data/torneo.js',
  'data/penales.js',
  'data/torneo-meta.json',
  'logo.png',
  'icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // De a uno: si falta un archivo no se cae toda la instalación.
      .then((c) => Promise.all(BASE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('papifutbol-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function esDato(url) {
  return url.pathname.includes('/data/');
}

const esCodigo = (url) => /\.(css|js)$/.test(url.pathname);

async function primeroRed(req) {
  const c = await caches.open(CACHE);
  try {
    const r = await fetch(req, { cache: 'no-cache' });
    if (r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    const guardada = (await c.match(req, { ignoreSearch: req.mode === 'navigate' || esCodigo(new URL(req.url)) })) ||
      (req.mode === 'navigate' ? await c.match('index.html') : undefined);
    if (guardada) return guardada;
    throw err;
  }
}

async function primeroGuardado(req, ev) {
  const c = await caches.open(CACHE);
  const guardada = await c.match(req);
  const nueva = fetch(req).then((r) => {
    if (r.ok) c.put(req, r.clone());
    return r;
  });
  if (guardada) {
    ev.waitUntil(nueva.catch(() => {}));
    return guardada;
  }
  return nueva;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' || esDato(url) || esCodigo(url)) {
    e.respondWith(primeroRed(req));
  } else {
    e.respondWith(primeroGuardado(req, e));
  }
});
