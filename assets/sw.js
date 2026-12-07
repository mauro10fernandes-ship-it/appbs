/* Brazilian Security — service worker
   Caminhos relativos ao escopo (pasta onde este arquivo está, ao lado do index.html).
   Cache básico: abre rápido e funciona offline depois da primeira visita. */
var CACHE_NAME = "brazilian-security-v3";

var CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/logo.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/img/copia-simples-yale.jpg",
  "./assets/img/copia-simples-yale-quebrada.jpg",
  "./assets/img/copia-tetra.jpg",
  "./assets/img/copia-tetra-quebrada.jpg",
  "./assets/img/copia-gorja.jpg",
  "./assets/img/copia-pinatel.jpg",
  "./assets/img/copia-arquivo.jpg",
  "./assets/img/copia-arquivo-plastica.jpg",
  "./assets/img/copia-tag.jpg",
  "./assets/img/abertura-tetra.jpg",
  "./assets/img/abertura-yale.jpg",
  "./assets/img/abertura-gorja.jpg",
  "./assets/img/abertura-multiponto.jpg",
  "./assets/img/abertura-tubular.jpg",
  "./assets/img/abertura-cofre.jpg",
  "./assets/img/confeccao-chave-miolo.jpg",
  "./assets/img/instalacao-olho-magico.jpg",
  "./assets/img/troca-segredo-miolo.jpg",
  "./assets/img/instalacao-fechaduras.jpg",
  "./assets/img/instalacao-fechadura-digital.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        CORE_ASSETS.map(function (url) {
          return cache.add(url).catch(function () { /* arquivo opcional ausente: ignora */ });
        })
      );
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put("./index.html", copy); });
        return response;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true });
      })
    );
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then(function (cached) {
        var network = fetch(request).then(function (response) {
          if (response && response.status === 200) {
            var copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        }).catch(function () { return cached; });
        return cached || network;
      })
    );
  }
});
