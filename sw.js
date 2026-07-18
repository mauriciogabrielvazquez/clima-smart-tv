// sw.js
const CACHE_STATIC = 'clima-tv-static-v1';
const CACHE_DYNAMIC = 'clima-tv-dynamic-v1';

// Recursos estáticos (Asegúrate de que TODOS existan físicamente en tus carpetas)
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/js/env.js',
  '/js/app.js',
  '/js/weather.js',
  '/js/navigation.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/assets/posters/clear.jpg',
  '/assets/posters/cloudy.jpg',
  '/assets/posters/rain.jpg',
  '/assets/posters/thunder.jpg'
];

// Instalación: cachear estáticos
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_STATIC)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activación: limpiar cachés viejos
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_STATIC && k !== CACHE_DYNAMIC)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: estrategia según tipo de recurso
self.addEventListener('fetch', e => {
  const request = e.request;
  const url = new URL(request.url);

  // API de clima: Network First
  if (url.hostname === 'api.openweathermap.org') {
    e.respondWith(networkFirst(request));
    return;
  }

  // Videos: Cache First
  if (request.url.includes('/assets/videos/')) {
    e.respondWith(cacheFirst(request));
    return;
  }

  // Todo lo demás: Cache First
  e.respondWith(cacheFirst(request));
});

// Helper: Cache First (Con protección para videos 206)
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  
  try {
    const response = await fetch(request);
    
    // Solo guardamos si está completo (200 OK)
    if (response.status === 200) {
      const cache = await caches.open(CACHE_DYNAMIC);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    return new Response('', { status: 404, statusText: 'Not Found' });
  }
}

// Helper: Network First
async function networkFirst(request) {
  try {
    const response = await fetch(request, { signal: AbortSignal.timeout(5000) });
    const cache = await caches.open(CACHE_DYNAMIC);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    return cached ?? new Response(JSON.stringify({ error: 'Sin conexion' }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}