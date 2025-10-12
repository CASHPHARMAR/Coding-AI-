self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  event.respondWith(
    caches.open('cv-cache-v1').then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request).catch(() => undefined);
      if (response && response.status === 200 && request.url.startsWith(self.location.origin)) {
        cache.put(request, response.clone());
      }
      return response || new Response('', { status: 504, statusText: 'offline' });
    })
  );
});
