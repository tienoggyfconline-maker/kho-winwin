/* Service worker của app Kho Win Win: lưu sẵn trang vỏ + icon để app mở ngay (kể cả khi mạng chập chờn).
   Dữ liệu kho luôn lấy trực tiếp từ Google (không lưu tạm), nên không bao giờ hiện số liệu cũ. */
const CACHE = 'kho-winwin-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // Google: không can thiệp
  // Trang vỏ: lấy bản mới khi có mạng, mất mạng thì dùng bản đã lưu
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
