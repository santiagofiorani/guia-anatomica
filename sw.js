/* Service worker: guarda la app para usarla sin conexión.
   Solo almacena los archivos de la propia app y las tipografías; las fotos nunca pasan por aquí
   (se procesan en memoria en el dispositivo).
   IMPORTANTE: al cambiar cualquier archivo de la lista, sube VERSION para que los móviles descarguen la nueva. */
const VERSION = 'v2';
const CACHE = 'mapa-anatomico-' + VERSION;
const FUENTES = 'mapa-anatomico-fuentes';
const ARCHIVOS = [
  './',
  'index.html',
  'css/estilos.css',
  'js/motor.js',
  'js/camara.js',
  'js/modulos/antebrazo-medial.js',
  'js/modulos/abdomen-ventral.js',
  'manifest.webmanifest',
  'iconos/icono.svg',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
  'iconos/icono-maskable-512.png',
  'iconos/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('mapa-anatomico-') && k !== CACHE && k !== FUENTES).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* Tipografías de Google: primero la caché, si no la red (y se guarda para la próxima vez sin conexión) */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FUENTES).then(c => c.match(req).then(r => r || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }))));
    return;
  }

  if (url.origin !== self.location.origin) return;

  /* Navegación: la página guardada (ignorando ?m=…), y la red si no está */
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then(r => r || fetch(req)));
    return;
  }

  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
