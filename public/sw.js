/**
 * MathKart Service Worker
 * Estrategia: Network-first para JS/CSS (para que los cambios de código siempre lleguen),
 * Cache-first solo para imágenes y fuentes que raramente cambian.
 */

const CACHE_NAME = 'mathkart-v7';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
];

// ── INSTALL: precachear el shell de la app ──────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// ── ACTIVATE: limpiar caches antiguas ──────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ── Helper: solo cachear respuestas completas y exitosas ───────────────────
function isCacheable(response) {
  return response && response.status === 200 && response.type !== 'opaque';
}

// ── FETCH: estrategia diferenciada por tipo de recurso ─────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // No interceptar requests a extensiones de Chrome ni protocolos raros
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // No interceptar requests a Firebase, Google APIs, ni requests no-GET
  if (
    request.method !== 'GET' ||
    url.pathname.startsWith('/__/') ||
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('firebase.googleapis.com') ||
    url.hostname.includes('identitytoolkit.googleapis.com') ||
    url.hostname.includes('securetoken.googleapis.com') ||
    url.hostname.includes('cdn.jsdelivr.net')
  ) {
    return; // dejar pasar sin interceptar
  }

  // JS y CSS: Network-first (siempre obtener la versión más nueva del servidor)
  // Esto es CRÍTICO para que los cambios de código lleguen al usuario.
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css')
  ) {
    event.respondWith(
      fetch(request).then((response) => {
        if (isCacheable(response)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      }).catch(() => {
        return caches.match(request).then((res) => {
          return res || new Response('', { status: 404, statusText: 'Not Found' });
        });
      }) // solo usar caché si no hay red
    );
    return;
  }

  // Imágenes, fuentes, SVG: Cache-first (raramente cambian)
  if (
    url.pathname.endsWith('.woff2') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg')
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (isCacheable(response)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        }).catch(() => {
          return cached || new Response('', { status: 404, statusText: 'Not Found' });
        });
      })
    );
    return;
  }

  // HTML (navegación): Siempre pedir /index.html por ser una SPA
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch('/index.html').then((response) => {
        if (isCacheable(response)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('/index.html', clone));
        }
        return response;
      }).catch(() => {
        return caches.match('/index.html').then((response) => {
          if (response) return response;
          return new Response('Sin conexión a Internet. Por favor, revisa tu red.', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({ 'Content-Type': 'text/plain; charset=utf-8' })
          });
        });
      })
    );
    return;
  }

  // Todo lo demás: Network-first (sin cachear)
  event.respondWith(
    fetch(request).catch(() => {
      return caches.match(request).then((res) => {
        return res || new Response('', { status: 404, statusText: 'Not Found' });
      });
    })
  );
});
