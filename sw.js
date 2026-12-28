javascript
// =====================================================
// Service Worker - حسابیار
// =====================================================
const CACHE_NAME = 'hesabyar-v1';

const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './chart.min.js',
  './icon-192.png',
  './icon-512.png'
];

// نصب: کش کردن فایل‌ها
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching files');
        return cache.addAll(FILES_TO_CACHE);
      })
      .catch((err) => {
        console.warn('[SW] Cache addAll failed:', err);
      })
  );
  self.skipWaiting();
});

// فعال‌سازی: پاک کردن کش‌های قدیمی
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[SW] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Fetch: از کش پاسخ بده، اگه نبود از شبکه
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request)
          .then((response) => {
            // فایل‌های جدید رو هم کش کن
            if (event.request.method === 'GET' && response.status === 200) {
              const responseClone = response.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, responseClone);
              });
            }
            return response;
          })
          .catch(() => {
            // آفلاین هستیم و فایل کش نشده
            return new Response('آفلاین - فایل در دسترس نیست', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});