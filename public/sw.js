// Service worker de Mi Biblioteca.
// No usamos un precache con lista de archivos (Vite hashea los nombres en
// cada build), sino una estrategia "cachear a medida que se navega": todo lo
// que el usuario ya visitó (páginas, portadas, respuestas de Open Library)
// queda disponible offline la próxima vez.

const CACHE_SHELL = 'biblioteca-shell-v1';
const CACHE_RUNTIME = 'biblioteca-runtime-v1';
const CACHE_OPENLIBRARY = 'biblioteca-openlibrary-v1';
const CACHES_VIGENTES = [CACHE_SHELL, CACHE_RUNTIME, CACHE_OPENLIBRARY];

self.addEventListener('install', (evento) => {
  self.skipWaiting();
  evento.waitUntil(
    caches.open(CACHE_SHELL).then((cache) => cache.addAll(['/', '/manifest.webmanifest']))
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(claves.filter((c) => !CACHES_VIGENTES.includes(c)).map((c) => caches.delete(c)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Navegación (cambiar de ruta / recargar): red primero, y si no hay
  // conexión, servimos el shell cacheado (la SPA resuelve la ruta sola).
  if (request.mode === 'navigate') {
    evento.respondWith(
      fetch(request)
        .then((respuesta) => {
          caches.open(CACHE_SHELL).then((cache) => cache.put('/', respuesta.clone()));
          return respuesta;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // Open Library (búsquedas, fichas, portadas): mostramos lo cacheado al
  // instante si existe y, en paralelo, actualizamos el caché en segundo
  // plano (stale-while-revalidate). Si no hay nada cacheado, esperamos la red.
  if (url.hostname.endsWith('openlibrary.org')) {
    evento.respondWith(
      caches.open(CACHE_OPENLIBRARY).then(async (cache) => {
        const cacheado = await cache.match(request);
        const redPromesa = fetch(request)
          .then((respuesta) => {
            if (respuesta.ok) cache.put(request, respuesta.clone());
            return respuesta;
          })
          .catch(() => cacheado);
        return cacheado || redPromesa;
      })
    );
    return;
  }

  // Assets propios de la app (JS/CSS/fuentes/imagenes del build): cache-first.
  if (url.origin === self.location.origin) {
    evento.respondWith(
      caches.open(CACHE_RUNTIME).then(async (cache) => {
        const cacheado = await cache.match(request);
        if (cacheado) return cacheado;
        try {
          const respuesta = await fetch(request);
          if (respuesta.ok) cache.put(request, respuesta.clone());
          return respuesta;
        } catch {
          return cacheado;
        }
      })
    );
  }
});
