/**
 * Sub-path shim (fire-monitoring vendored addition — не upstream).
 *
 * Feedboard хардкодить root-абсолютні рантайм-шляхи ('/auth/me', '/config.json',
 * '/{path}/whep', '/{path}/index.m3u8', '/thumbs'). Коли додаток reverse-проксю-
 * ється під префіксом (напр. https://host/Feedboard/), браузер має слати їх під
 * тим самим префіксом, інакше вони йдуть у корінь сайту (SPA/404). Базу беремо з
 * URL документа (vite base + nginx-серв'янг під /Feedboard/), тож no-op при
 * serving з кореня (:8095 / standalone).
 *
 * Завантажується НЕ як module і ПЕРШИМ у <head> — щоб запатчити fetch/XHR/WS
 * до перших викликів застосунку. Зовнішній файл (не inline) — без 'unsafe-inline'.
 * Патчить fetch + XMLHttpRequest + WebSocket. НЕ ловить <img src> / location.href
 * (для них є base-aware правки у джерелі).
 */
(function () {
  var base = new URL('.', document.baseURI).pathname.replace(/\/+$/, '');
  if (!base) return;

  function fix(u) {
    return (typeof u === 'string' && u.charAt(0) === '/' && u.charAt(1) !== '/'
      && u.indexOf(base + '/') !== 0 && u !== base)
      ? base + u : u;
  }

  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      if (typeof input === 'string') {
        input = fix(input);
      } else if (typeof Request !== 'undefined' && input instanceof Request && input.url) {
        input = new Request(fix(input.url), input);
      }
      return origFetch.call(this, input, init);
    };
  }

  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    arguments[1] = fix(url);
    return origOpen.apply(this, arguments);
  };

  // WebSocket — на випадок ws-сигналізації (fix лише для same-origin root-шляхів;
  // абсолютні ws(s):// URL не чіпаємо).
  var OrigWS = window.WebSocket;
  if (OrigWS) {
    window.WebSocket = function (url, protocols) {
      if (typeof url === 'string' && url.charAt(0) === '/' && url.charAt(1) !== '/') {
        url = fix(url);
      }
      return protocols === undefined ? new OrigWS(url) : new OrigWS(url, protocols);
    };
    window.WebSocket.prototype = OrigWS.prototype;
    window.WebSocket.CONNECTING = OrigWS.CONNECTING;
    window.WebSocket.OPEN = OrigWS.OPEN;
    window.WebSocket.CLOSING = OrigWS.CLOSING;
    window.WebSocket.CLOSED = OrigWS.CLOSED;
  }

  // Експонуємо базу для base-aware джерельних правок (thumbs img-src, redirects).
  window.__FEEDBOARD_BASE__ = base;
})();
