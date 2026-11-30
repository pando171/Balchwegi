// 발췌기 · 서비스 워커 (앱 설치·오프라인용). 고칠 때마다 VERSION을 올리면 새 파일로 바뀜
const VERSION = 'v1';
const CACHE = 'balchwegi-' + VERSION;
const SHELL = ['./', './index.html', './app.css', './app.js', './lib/render.js', './lib/export.js', './lib/guide.js', './manifest.webmanifest', './icons/icon192.png', './icons/icon512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// 같은 주소의 파일: 네트워크 먼저, 안 되면 저장본 (공유로 열린 ?text= 주소도 index로)
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request.mode === 'navigate' ? './' : e.request, copy));
      return res;
    }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))
  );
});
