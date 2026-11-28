/* Jourish Home – service worker
   يخزّن ملفات التطبيق (الكود والأيقونات فقط) عشان ينفتح بسرعة وبدون إنترنت.
   البيانات ما تنخزّن هنا أبداً: تنقرأ من Dropbox مشفّرة وتنفك داخل التطبيق. */
const CACHE = 'jourish-v58';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'p.html', 'p.webmanifest', 'life-192.png', 'life-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Dropbox والخطوط تمرّ مباشرة
  if (e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/')) {
    // الشبكة أولاً عشان توصلك آخر نسخة من التطبيق، والمخزّن احتياطي بدون إنترنت
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
