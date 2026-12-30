// 서비스 워커: 화면 파일을 휴대폰에 저장해 둠
// 저장 방식을 바꾸면 이 이름의 숫자를 올리기
const CACHE = 'furry-v1';

const SHELL = [
  './', 'index.html', 'fur.html', 'fur.js', 'css/fur.css', 'fur_pattern.svg',
  'vendor/p5.min.js', 'fonts/HEEJOY-Regular.woff2', 'manifest.webmanifest',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    // 빌드할 때마다 이름이 바뀌는 파일은 index.html에서 찾아서 저장
    const html = await (await cache.match('index.html')).text();
    await cache.addAll([...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map(m => m[1]));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  // Supabase 같은 다른 주소와 저장, 삭제 요청은 건드리지 않음
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  // 내용이 안 바뀌는 파일은 저장본 먼저, 나머지는 인터넷 먼저
  const fixed = /\/(assets|fonts|vendor)\//.test(url.pathname);
  event.respondWith(fixed ? cacheFirst(request) : networkFirst(request));
});

async function cacheFirst(request) {
  return await caches.match(request) ?? fetchAndSave(request);
}

async function networkFirst(request) {
  try {
    return await fetchAndSave(request);
  } catch (error) {
    // fur.html?id=3 은 저장해 둔 fur.html로
    const saved = await caches.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (saved) return saved;
    throw error;
  }
}

async function fetchAndSave(request) {
  const response = await fetch(request);
  if (response.status === 200) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}
