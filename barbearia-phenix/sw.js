/* Barbearia Phênix — abertura rápida e instalação no celular */
var CACHE = "barbearia-phenix-v5";
var ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./logo-phenix.png",
  "./pix-qr.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ARQUIVOS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(nomes.map(function (nome) {
        return nome === CACHE ? null : caches.delete(nome);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var pedido = event.request;
  if (pedido.method !== "GET") return;

  var url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;

  if (pedido.mode === "navigate") {
    event.respondWith(
      fetch(pedido).then(function (resposta) {
        var copia = resposta.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put("./index.html", copia);
        });
        return resposta;
      }).catch(function () {
        return caches.match("./index.html");
      })
    );
    return;
  }

  event.respondWith(
    caches.match(pedido).then(function (guardado) {
      var rede = fetch(pedido).then(function (resposta) {
        if (resposta && resposta.status === 200) {
          var copia = resposta.clone();
          caches.open(CACHE).then(function (cache) {
            cache.put(pedido, copia);
          });
        }
        return resposta;
      }).catch(function () {
        return guardado;
      });
      return guardado || rede;
    })
  );
});
