/* Jourish Home – service worker
   يخزّن ملفات التطبيق (الكود والأيقونات فقط) عشان ينفتح بسرعة وبدون إنترنت.
   البيانات ما تنخزّن هنا أبداً: تنقرأ من Dropbox مشفّرة وتنفك داخل التطبيق. */
const CACHE = 'jourish-v239';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'p.html', 'p.webmanifest', 'life-192.png', 'life-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('jourish-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Dropbox والخطوط تمرّ مباشرة
  if (e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/')) {
    // الشبكة أولاً عشان توصلك آخر نسخة من التطبيق، والمخزّن احتياطي بدون إنترنت
    const key = u.origin + u.pathname; // بدون ?… عشان ما تتكرر النسخ ولا ينحفظ رمز الدخول
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok && !u.searchParams.has('ck')) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); } return r; })
      .catch(() => caches.match(key).then(r => r || caches.match(u.pathname.endsWith('p.html') ? 'p.html' : 'index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
