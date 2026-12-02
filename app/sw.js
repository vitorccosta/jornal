// Guarda o app e a última edição no celular, pra abrir mesmo sem internet.
const VERSAO = 'jornal-v4';
const CASCA = ['./', 'index.html', 'estilo.css', 'app.js', 'manifest.json', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // imagens de fora: deixa o navegador cuidar
  if (url.pathname.includes('/dados/')) {
    // notícias: tenta a internet primeiro; sem internet, usa a última guardada
    e.respondWith(fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  // app: usa o guardado e atualiza por trás
  e.respondWith(caches.match(e.request).then((guardado) => {
    const daRede = fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); }
      return r;
    }).catch(() => guardado);
    return guardado || daRede;
  }));
});
