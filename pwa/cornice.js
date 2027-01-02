/* Cornice "senza account" (29/12/2026, Daniel): va caricata PRIMA di guscio.js / guscio-suite.js.
   CORNICE.crea() = iframe che non manda a Google gli account del telefono (credentialless): con piu account Google rispondeva
   "Impossibile aprire il file". Funziona su Chrome (Android, PC) e simili; Safari (iPhone, iPad) non lo ha: li la cornice resta normale.
   In queste cornici il browser dimentica la memoria (localStorage) delle app a ogni apertura: la tiene il guscio.
   App (SUITE 2.3, suite.html): {appx:'mem?'} -> {appx:'mem', d:{chiave: valore}}; a ogni modifica {appx:'mem+', k, v} (v null = cancella).
   ?memoria=vecchia nel link del guscio = cornice di prima, con l'account giusto: ritrova la memoria di prima del 29/12/2026 (bozze, tocchi non inviati).
   Ogni app ha la sua memoria, riconosciuta dalla cornice che scrive (indirizzo /s/ID/), non da quello che dichiara. */
window.CORNICE = (function () {
  var D = document, PUO = 'credentialless' in HTMLIFrameElement.prototype && !/[?&]memoria=vecchia(&|$)/.test(location.search), l = [], LS = window.localStorage;
  function crea() {
    var f = D.createElement('iframe');
    if (PUO) f.credentialless = true;
    l = l.filter(function (x) { return x.isConnected; }); l.push(f);
    return f;
  }
  function appDi(src) {
    for (var k = 0, w = src; w && k < 6; k++) {
      for (var i = 0; i < l.length; i++) if (l[i].contentWindow && l[i].contentWindow === w) { var m = /\/macros\/s\/([\w-]+)\/exec/.exec(l[i].src); return m ? m[1] : ''; }
      try { if (w === w.parent) break; w = w.parent; } catch (e) { break; }
    }
    return '';
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {}, a, p;
    if ((d.appx !== 'mem?' && d.appx !== 'mem+') || !/^https:\/\/([a-z0-9-]+\.)*(googleusercontent\.com|script\.google\.com)$/.test(String(e.origin || ''))) return;
    a = appDi(e.source); if (!a) return;
    p = 'mem|' + a + '|';
    try {
      if (d.appx === 'mem+') {
        if (typeof d.k !== 'string' || d.k.length > 100) return;
        if (typeof d.v === 'string' && d.v.length <= 200000) LS.setItem(p + d.k, d.v); else LS.removeItem(p + d.k);
        return;
      }
      var o = {};
      for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k.indexOf(p) === 0) o[k.slice(p.length)] = LS.getItem(k); }
      e.source.postMessage({appx: 'mem', d: o}, e.origin);
    } catch (x) {}
  });
  return {crea: crea, senza: PUO};
})();
