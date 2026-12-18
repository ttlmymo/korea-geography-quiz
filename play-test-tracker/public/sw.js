// 서비스 워커: 화면 파일만 저장해 빨리 열리게 한다. /api 와 구글 주소는 건드리지 않는다(팀 데이터는 기기에 남기지 않음).
// 푸시 알림도 여기서 띄운다(서버가 보낸 제목·내용·열 주소).
const CACHE = 'ptt-shell-v2';
const SHELL = ['/', '/index.html', '/styles.css', '/js/app.js', '/js/progress.js', '/js/theme.js', '/js/orientation.js', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/lockup-light.svg', '/icons/lockup-dark.svg', '/icons/lockup-header.svg', '/icons/brand-icon.svg', '/icons/wordmark-light.svg', '/icons/wordmark-dark.svg', '/img/login-moto.webp', '/img/header-bg.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// 먼저 네트워크에서 받고, 안 되면 저장해 둔 화면을 쓴다
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('/index.html'))),
  );
});

// 푸시 알림 띄우기: { title, body, url }
self.addEventListener('push', (e) => {
  let m = {};
  try {
    m = e.data ? e.data.json() : {};
  } catch {
    m = { body: e.data ? e.data.text() : '' };
  }
  e.waitUntil(
    self.registration.showNotification(m.title || '테스트 현황판', {
      body: m.body || '',
      icon: '/icons/icon-192.png',
      lang: 'ko',
      data: { url: m.url || '/' },
    }),
  );
});

// 알림을 누르면 열려 있는 현황판으로 가서 그 화면을 보여 주고, 없으면 새로 연다
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil(
    (async () => {
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const win = list.find((c) => new URL(c.url).origin === self.location.origin);
      if (win) {
        await win.focus();
        try {
          await win.navigate(url.href);
          return;
        } catch {}
      }
      await self.clients.openWindow(url.href);
    })(),
  );
});
