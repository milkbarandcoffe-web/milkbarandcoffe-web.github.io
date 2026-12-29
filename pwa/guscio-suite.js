/* Guscio della suite MAGICSUITE-X (copia di guscio.js con in piu il cambio app; guscio.js resta per le app singole).
   Come guscio.js, piu: la pagina di MAGICSUITE-X manda {appx:'apri', url, colore, su, nome} -> la cornice apre quell'app
   (solo link script.google.com/.../exec) e la barra prende il suo colore; l'app manda {appx:'casa'} (X in alto a destra, SUITE 1.2)
   -> si torna a MAGICSUITE-X. Messaggi accettati solo da pagine Google (googleusercontent.com / script.google.com).
   ---
   Guscio app installabile (PWA) per le app Apps Script di Daniel Zavan.
   Uso in index.html:  window.APPX = {id:'ipx', nome:'IPRATICO-X', url:'https://script.google.com/.../exec', colore:'#e65100', param:'k'(facoltativo), su:'#3e2c00' (testo sopra il colore, facoltativo, se il colore e chiaro), scritta:'#c25e00' (testo colorato su bianco, facoltativo)};
   poi <script src="../pwa/guscio.js"></script>. Accanto servono manifest.json, sw.js, icona-192.png, icona-512.png (copia da pwa/modello/).
   Flusso: aperta nel browser -> guida per installare (Android: INSTALLA o menu ⋮; iPhone: Condividi -> Aggiungi a Home).
   Installata -> "riaprila dall'icona" -> OK chiude. Aperta dall'icona -> apre l'app (iframe a tutto schermo). */
(function () {
  var A = window.APPX || {}, C = A.colore || '#e65100', SU = A.su || '#fff', CT = A.scritta || C, D = document, LS = window.localStorage;
  var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in D);
  var android = /Android/.test(ua), safari = ios && !/CriOS|FxiOS|EdgiOS/.test(ua);
  var solo = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var q = new URLSearchParams(location.search), url = A.url, dP = null, casa = '', aperta = null, fa = null, casaWin = null;
  // 04/12/2026 (MAGICSUITE-X 0.9.8, IMMAGINI): foto arrivata con Condividi (sw.js -> ?immagine=1) o dal Comando rapido dell'iPhone (?arrivo=ID).
  var IMGQ = q.get('immagine') === '1', ARR = (q.get('arrivo') || '').replace(/[^\w-]/g, '');
  // 16/12/2026 (Daniel, suite piu veloce): scorciatoia dell'icona (manifest shortcuts, ?apri=NOME) = la suite apre subito quell'app.
  var AVVIA = /^[A-Za-z0-9-]{2,40}$/.test(q.get('apri') || '') ? q.get('apri').toUpperCase() : '';
  // collegamento anticipato ai server di Google (le app sono pagine Apps Script)
  ['https://script.google.com', 'https://script.googleusercontent.com', 'https://ssl.gstatic.com'].forEach(function (h) {
    var l = D.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = ''; D.head.appendChild(l);
  });
  function get(k) { try { return LS.getItem('appx_' + A.id + '_' + k); } catch (e) { return null; } }
  // 29/12/2026: cornici senza gli account del telefono (pwa/cornice.js); se quel file manca, cornice normale.
  function cornice() { return window.CORNICE ? CORNICE.crea() : D.createElement('iframe'); }
  function set(k, v) { try { LS.setItem('appx_' + A.id + '_' + k, v); } catch (e) {} }
  if (A.param) {
    var t = (q.get(A.param) || q.get('c') || '').replace(/[^A-Za-z0-9]/g, '');
    // chiave del link scartata dall'app (corretta con ENTRA): l'icona la ripete a ogni apertura, vale quella salvata
    if (t && t === get('scarta')) t = '';
    if (t) set('tok', t); else t = get('tok') || '';
    // iPhone/iPad: l'app aperta dall'icona della Home non vede cio che Safari ha salvato e riparte senza ?k= -> si chiede il PIN (27/11).
    var chiedi = !t;
    if (t) url += (url.indexOf('?') < 0 ? '?' : '&') + A.param + '=' + t;
  }
  casa = url;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  var css = D.createElement('style');
  css.textContent = 'html,body{margin:0;height:100%;background:#fff}body{font:17px system-ui,-apple-system,sans-serif;color:#222}' +
    'iframe{position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff}' +
    '#g{min-height:100%;background:#fff;box-sizing:border-box;padding:20px 18px 40px;max-width:560px;margin:0 auto}' +
    '#g .top{display:flex;align-items:center;gap:14px;margin-bottom:10px}#g .top img{width:64px;height:64px;border-radius:16px}' +
    '#g h1{font-size:24px;margin:0;color:' + CT + '}#g h2{color:' + CT + '}#g ol{padding-left:22px;line-height:1.5}#g li{margin:10px 0}' +
    '#g .b{display:block;width:100%;box-sizing:border-box;text-align:center;font-size:19px;font-weight:700;border-radius:14px;padding:16px;margin:12px 0;border:2px solid ' + C + ';cursor:pointer;text-decoration:none}' +
    '#g .p{background:' + C + ';color:' + SU + '}#g .s{background:#fff;color:' + CT + '}#g .k{display:inline-block;border:1px solid #bbb;border-radius:8px;padding:0 8px;font-weight:700;background:#f5f5f5}' +
    '#g .box{background:#fff3e0;border-radius:12px;padding:12px;margin:12px 0}#g small{color:#777}';
  D.head.appendChild(css);
  if (chiedi) {
    scrivi(testa() + '<h2>Scrivi il PIN</h2><p>Lo stesso delle app della suite. Su questo dispositivo te lo chiede una volta sola.</p>' +
      '<input id="pk" type="password" autocomplete="off" style="width:100%;box-sizing:border-box;font-size:20px;padding:14px;border:2px solid ' + C + ';border-radius:14px">' +
      '<a class="b p" id="pok">ENTRA</a>');
    var vaiPin = function () { var k = (D.getElementById('pk').value || '').replace(/[^A-Za-z0-9]/g, ''); if (!k) return; set('tok', k); location.replace(location.pathname + '?' + A.param + '=' + k + (IMGQ ? '&immagine=1' : '') + (ARR ? '&arrivo=' + ARR : '')); };
    D.getElementById('pok').onclick = vaiPin;
    D.getElementById('pk').onkeydown = function (e) { if (e.key === 'Enter') vaiPin(); };
    return;
  }
  function scrivi(h) { D.body.innerHTML = '<div id="g">' + h + '</div>'; }
  // fc = cornice di MAGICSUITE-X (resta aperta sotto), fa = cornice dell'app aperta sopra (27/11: al ritorno la suite c'e gia, niente "Carico le app").
  function apri() { D.body.innerHTML = ''; fa = null; apps = []; setTimeout(rete, 0); var f = cornice(); f.id = 'fc'; f.src = url; f.allow = 'clipboard-write; camera'; D.body.appendChild(f); }
  // Colore della barra del telefono e dello sfondo: quello dell'app aperta (Android lo segue; iPhone da provare).
  // 27/11 scelta utente: barre sempre bianche. 16/12/2026 (Daniel): barre del telefono = colore dell'app aperta (home = colore della suite).
  // Insieme: niente "trascina giu per aggiornare" del browser (overscroll-behavior), per ricaricare c'e il tasto della pagina.
  function colore(c) {
    c = /^#[0-9a-fA-F]{6}$/.test(String(c || '')) ? c : C;
    if (!D.getElementById('nopull')) { var sp = D.createElement('style'); sp.id = 'nopull'; sp.textContent = 'html,body{overscroll-behavior:none}'; D.head.appendChild(sp); }
    var m = D.querySelector('meta[name=theme-color]');
    if (!m) { m = D.createElement('meta'); m.name = 'theme-color'; D.head.appendChild(m); }
    m.content = c; D.documentElement.style.background = c; D.body.style.background = c;
  }
  // App aperta in una cornice sopra la suite (che resta caricata sotto). Contenitore tutto bianco: il colore non cambia piu (27/11).
  // 15/12/2026 (richiesta Daniel): ogni app aperta resta caricata (nascosta) finche la suite e aperta: rientrando si ritrova com'era,
  // senza ricaricare. Al massimo MAXAPP app tenute; oltre si chiude quella usata meno di recente. Link diverso (es. chiave nuova) = si ricarica.
  var MAXAPP = 4, apps = []; // apps: [{nome, u, f}] dal meno al piu recente
  function cambia(u, c, app) {
    url = u; aperta = app;
    if (!D.getElementById('fc')) { colore(c); apri(); return; }
    if (fa) { fa.style.display = 'none'; apps.forEach(function (y) { if (y.f === fa) { y.via = Date.now(); if (y.ov) y.ov.style.display = 'none'; } }); }
    var i, x = null;
    for (i = 0; i < apps.length; i++) if (apps[i].nome === app) { x = apps.splice(i, 1)[0]; break; }
    if (x && x.u !== u) { pronta(x); x.f.remove(); x = null; }
    if (x && !x.ok) attesa(x, c); // precaricata ma non ancora pronta
    // Nascosta da piu di 30 min: dati vecchi, si ricarica. 18/12/2026 (Daniel, pagine lente): un'app che si e presentata ({appx:'ciao'},
    // SUITE 1.9+) al rientro aggiorna da sola dati (alRientro) e codice (svControlla): si ricarica tutta solo dopo 4 ore.
    if (x && x.via && Date.now() - x.via > (x.win ? 240 : 30) * 60000) { attesa(x, c); rifai(x.f, u); }
    if (!x) {
      x = nuova(app, u, c, false);
      while (apps.length > MAXAPP) { var y0 = apps.shift(); pronta(y0); y0.f.remove(); }
    } else apps.push(x);
    var rientro = !!(x.via && x.ok && !x.ov);
    fa = x.f; fa.style.display = ''; x.via = 0; if (x.ov) x.ov.style.display = '';
    if (rientro && x.win) { try { x.win.w.postMessage({appx: 'rientro'}, x.win.o); } catch (y) {} }
    set('ultima', JSON.stringify({nome: app, u: u, c: c}));
    try { var us = JSON.parse(get('uso') || '{}'); var p0 = us[app] || {n: 0}; us[app] = {u: u, c: c, n: (p0.n || 0) + 1}; set('uso', JSON.stringify(us)); } catch (y) {} // 18/12: app piu usate
    colore(c); cxChiudi(true); cxDimmi(); cxMostra(); stPush('app');
  }
  // 15/12/2026 (Daniel): tasto indietro del telefono. App aperta o Claudio aperto = un passo nella cronologia del guscio:
  // indietro chiude Claudio, poi riporta alla home della suite. Chiusi in altro modo (X, tocco fuori) il passo si toglie da solo.
  var SALTA = false, DAPOP = false;
  function stPush(t) { try { if (!(history.state && history.state.appx === t)) history.pushState({appx: t}, ''); } catch (x) {} }
  function stPop(t) { if (DAPOP) return; try { if (history.state && history.state.appx === t) { SALTA = true; history.back(); } } catch (x) {} }
  window.addEventListener('popstate', function () {
    if (SALTA) { SALTA = false; return; }
    DAPOP = true;
    try { if (cx.aperto) cxChiudi(); else if (aperta) aCasa(); } finally { DAPOP = false; }
  });
  // Ricarica senza aggiungere un passo alla cronologia (con src= il tasto indietro tornerebbe prima alla pagina ricaricata).
  // 16/12: qualche secondo dopo la home, l'ultima app usata si carica nascosta: quando la tocchi e gia pronta.
  var PRE = false;
  function precarica() {
    if (PRE) return; PRE = true;
    var l = null; try { l = JSON.parse(get('ultima') || 'null'); } catch (x) {}
    // 18/12/2026 (Daniel, pagine lente): oltre all'ultima si precaricano le 2 app piu usate (es. ORDINI-X e PRINT-X), una alla volta,
    // cosi al primo tocco sono gia pronte. Al massimo 3 cornici nascoste (memoria dell'iPad).
    var ok = function (v) { return v && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?[\w=&%.-]*$/.test(String(v.u)); };
    var lista = [];
    if (ok(l)) lista.push({nome: String(l.nome), u: l.u, c: l.c});
    try { var us = JSON.parse(get('uso') || '{}');
      Object.keys(us).filter(function (k) { return ok(us[k]) && (!l || k !== l.nome); }).sort(function (a, b) { return (us[b].n || 0) - (us[a].n || 0); })
        .slice(0, 2).forEach(function (k) { lista.push({nome: k, u: us[k].u, c: us[k].c}); });
    } catch (x) {}
    lista.forEach(function (v, i) {
      setTimeout(function () { if (!apps.some(function (x) { return x.nome === v.nome; }) && apps.length < MAXAPP) nuova(v.nome, v.u, v.c, true); }, 4000 + i * 8000);
    });
  }
  function rifai(f, u) { try { f.contentWindow.location.replace(u); } catch (x) { f.src = u; } }
  // Cornice nuova per un'app (nascosta = precaricata). Con 'attesa': colore e nome dell'app finche la pagina di Google non e carica.
  function nuova(app, u, c, nascosta) {
    var f = cornice(); f.src = u; f.allow = 'clipboard-write; camera'; f.style.zIndex = '2';
    if (nascosta) f.style.display = 'none';
    D.body.appendChild(f);
    var x = {nome: app, u: u, f: f, via: nascosta ? Date.now() : 0};
    apps.push(x);
    if (!nascosta) attesa(x, c);
    f.addEventListener('load', function () { x.ok = true; pronta(x); });
    return x;
  }
  function attesa(x, c) {
    if (x.ov) return;
    var s2 = D.getElementById('ats');
    if (!s2) { s2 = D.createElement('style'); s2.id = 'ats'; s2.textContent = '.att{position:fixed;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;font:700 24px system-ui,-apple-system,sans-serif;letter-spacing:.5px}' +
      '.att i{width:46px;height:46px;border-radius:50%;border:5px solid currentColor;border-right-color:transparent;animation:atg .8s linear infinite}@keyframes atg{to{transform:rotate(360deg)}}'; D.head.appendChild(s2); }
    var o = D.createElement('div'); o.className = 'att'; o.style.background = /^#[0-9a-fA-F]{6}$/.test(String(c)) && String(c).toLowerCase() !== '#ffffff' ? c : C; o.style.color = cx.as || '#fff';
    o.innerHTML = '<span></span><i></i>'; o.firstChild.textContent = x.nome; D.body.appendChild(o); x.ov = o;
    clearTimeout(x.T); x.T = setTimeout(function () { pronta(x); }, 20000); // riserva
  }
  function pronta(x) { clearTimeout(x.T); if (x.ov) { x.ov.remove(); x.ov = null; } }
  // Cornice di app (anche nascosta) che contiene la pagina che ha mandato il messaggio (le pagine Google stanno una o due cornici sotto).
  function diApp(src) {
    for (var k = 0, w = src; w && k < 6; k++) {
      for (var i = 0; i < apps.length; i++) if (apps[i].f.contentWindow === w) return apps[i];
      try { if (w === w.parent) break; w = w.parent; } catch (x) { break; }
    }
    return null;
  }
  // 17/12 (revisione): cornice del guscio (suite, Claudio o app) che contiene src, o null se il messaggio viene da fuori (es. una pagina che ha aperto il guscio).
  function nostra(src) {
    var l = [D.getElementById('fc'), cx.fr].concat(apps.map(function (x) { return x.f; }));
    for (var k = 0, w = src; w && k < 6; k++) {
      for (var i = 0; i < l.length; i++) if (l[i] && l[i].contentWindow === w) return l[i];
      try { if (w === w.parent) break; w = w.parent; } catch (x) { break; }
    }
    return null;
  }
  // Ritorno alla suite: la cornice dell'app si nasconde (resta caricata); la suite e gia li e si aggiorna da sola ({appx:'tornato'}).
  function aCasa() {
    if (fa) { fa.style.display = 'none'; apps.forEach(function (x) { if (x.f === fa) { x.via = Date.now(); if (x.ov) x.ov.style.display = 'none'; } }); fa = null; }
    if (aperta) stPop('app');
    aperta = null; url = casa; cx.ac = ''; cx.as = ''; colore(C);
    if (!D.getElementById('fc')) { apri(); return; }
    if (casaWin) { try { casaWin.w.postMessage({appx: 'tornato'}, casaWin.o); } catch (x) {} }
    cxDimmi(); cxMostra();
  }
  window.APPX_apri = function () { set('salta', '1'); apri(); };
  function fatto() {
    set('inst', '1');
    scrivi(testa() + '<h2>App installata ✓</h2><div class="box">Per completare l\'installazione <b>riaprila dall\'icona ' + A.nome + '</b> sulla schermata Home.</div>' +
      '<a class="b p" onclick="window.close();setTimeout(function(){document.getElementById(\'chiudi\').style.display=\'block\'},400)">OK</a>' +
      '<p id="chiudi" style="display:none">Ora chiudi questa scheda del browser e apri l\'app dall\'icona.</p>');
  }
  function testa() { return '<div class="top"><img src="icona-192.png" alt=""><div><h1>' + A.nome + '</h1><small>Pasticceria Zavan</small></div></div>'; }
  function guida() {
    var h = testa();
    if (get('inst') === '1') h += '<div class="box" id="gi">L\'app è già installata: aprila dall\'<b>icona ' + A.nome + '</b> sulla schermata Home.</div>';
    else h += '<p><b>Installa l\'app</b> sul telefono: la trovi sempre sulla schermata Home, a tutto schermo.</p>';
    if (ios) h += '<ol>' + (safari ? '' : '<li>Apri questo link con <b>Safari</b> (su iPhone si installa solo da Safari).</li>') +
      '<li>Tocca il tasto <b>Condividi</b> <span class="k">⬆︎</span> in basso.</li><li>Scorri e tocca <b>Aggiungi alla schermata Home</b>.</li><li>Tocca <b>Aggiungi</b> in alto a destra.</li><li>Apri l\'app dall\'icona <b>' + A.nome + '</b>.</li></ol>';
    else h += '<a class="b p" id="bi" style="display:none" onclick="APPX_ins()">INSTALLA</a><ol id="pm">' +
      '<li>In alto a destra tocca i <b>tre puntini</b> <span class="k">⋮</span>.</li><li>Scorri e tocca <b>Installa app</b> (o <b>Aggiungi a schermata Home</b> → <b>Installa</b>).</li>' +
      '<li>Conferma con <b>Installa</b>.</li><li>Riapri l\'app dall\'icona <b>' + A.nome + '</b>.</li></ol>' + (android ? '' : '<small>Su computer: icona di installazione nella barra dell\'indirizzo, oppure menu ⋮ → Installa.</small>');
    h += '<a class="b s" onclick="APPX_apri()">Apri senza installare</a>';
    scrivi(h);
    if (dP) mostraBottone();
  }
  // Chrome offre INSTALLA solo se l'app non è installata (es. disinstallata): tolgo l'avviso "già installata".
  function mostraBottone() { var gi = D.getElementById('gi'); if (gi) { gi.remove(); set('inst', '0'); } var b = D.getElementById('bi'); if (b) { b.style.display = 'block'; var pm = D.getElementById('pm'); if (pm) pm.style.display = 'none'; } }
  window.APPX_ins = function () { if (!dP) return; dP.prompt(); dP.userChoice.then(function (r) { if (r.outcome === 'accepted') fatto(); dP = null; }); };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dP = e; mostraBottone(); });
  window.addEventListener('appinstalled', fatto);
  // Chiave nuova dalla pagina dell'app (ENTRA dopo una chiave sbagliata): solo dalle pagine Google (iframe dell'app);
  // si salva e si riapre l'app dentro il guscio, cosi non si esce dalla cornice.
  window.addEventListener('message', function (e) {
    var d = e.data || {}, t;
    if (!/^https:\/\/([a-z0-9-]+\.)*(googleusercontent\.com|script\.google\.com)$/.test(String(e.origin || ''))) return;
    if (!nostra(e.source)) return; // solo dalle cornici del guscio
    // Bolla di Claudio (CLAUDIO-X 0.3, passo 2): la suite manda il link di Claudio, Claudio manda "pronto" quando la pagina e caricata.
    if (d.appx === 'claudio') { cxLink(String(d.url || '')); return; }
    if (d.appx === 'immagine?') {
      imgManda(e.source, e.origin);
      if (AVVIA) { var av = AVVIA; AVVIA = ''; try { e.source.postMessage({appx: 'avvia', nome: av}, e.origin); } catch (x) {} }
      else precarica();
      return;
    }
    // 25/12 (CLAUDIO-X 0.9): ha finito un lavoro mentre la chat era chiusa -> pallino rosso sulla bolla fino a quando la si apre.
    if (d.appx === 'claudio-finito') { if (e.source === (cx.win && cx.win.w) && !cx.aperto) { cx.finito = true; cxMostra(); } return; }
    if (d.appx === 'claudio-pronto') { cx.win = {w: e.source, o: e.origin}; cxPronto(); return; }
    // 02/12/2026: un'app chiede di aprire Claudio con una domanda pronta (es. PIENISSIMO-X, STUDIAMOLA INSIEME). Solo nella suite (c'e il link di Claudio).
    if (d.appx === 'claudio-chiedi') {
      if (!cx.url || typeof d.testo !== 'string') return;
      try { e.source.postMessage({appx: 'claudio-ok'}, e.origin); } catch (x) {}
      cx.coda = d.testo.slice(0, 2000); cxApri(); cxManda(); return;
    }
    if (d.appx === 'apri') {
      var u = String(d.url || ''), c = /^#[0-9a-fA-F]{6}$/.test(String(d.colore || '')) ? d.colore : C;
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?[\w=&%.-]*$/.test(u)) return;
      try { e.source.postMessage({appx: 'ok'}, e.origin); } catch (x) {}
      casaWin = {w: e.source, o: e.origin}; // la pagina della suite: le si dice quando si torna
      cx.ac = c; cx.as = /^#[0-9a-fA-F]{6}$/.test(String(d.su || '')) ? d.su : '#ffffff'; // la bolla prende il colore dell'app aperta
      // app con la sua chiave propria (es. IPRATICO-X, link senza ?k=): se il guscio la ricorda gia, si riapre con quella
      var sk = get('ak_' + u.split('?')[0]);
      if (sk && !/[?&]k=/.test(u)) u += '&k=' + sk;
      cambia(u, c, String(d.nome || 'app'));
      return;
    }
    // 16/12 (SUITE 1.9): l'app si presenta ({appx:'ciao'}); al rientro dalla suite le si dice {appx:'rientro'} e si aggiorna in silenzio.
    if (d.appx === 'ciao') { var ah = diApp(e.source); if (ah) ah.win = {w: e.source, o: e.origin}; return; }
    if (d.appx === 'casa') { if (cx.aperto) { cxChiudi(); return; } var ac = diApp(e.source); if (ac && ac.f !== fa) return; if (aperta) aCasa(); return; } // X da un'app nascosta: niente
    // Tasto ricarica delle app (27/11): ricaricare dall'interno della cornice di Google lascia la pagina bianca, quindi ricarica il guscio.
    // 17/12 (revisione): chi chiede di ricaricare ricarica SE STESSO. Prima la suite o Claudio (non sono in apps) facevano ricaricare l'app aperta davanti.
    if (d.appx === 'ricarica') { try { e.source.postMessage({appx: 'ricarico'}, e.origin); } catch (x) {} var ar = diApp(e.source), dv = nostra(e.source), fc = D.getElementById('fc'); if (ar) rifai(ar.f, ar.u); else if (dv && dv === cx.fr) rifai(cx.fr, cx.fr.src); else if (fc) rifai(fc, casa); return; }
    // Chiave nuova scritta dentro un'app aperta dalla suite: si riapre quell'app con la chiave nuova (la chiave della suite non cambia).
    if (d.appx === 'chiave' && aperta) {
      var ak = diApp(e.source); if (ak && ak.f !== fa) return; // chiave da un'app nascosta: vale quando la si riapre
      t = String(d.k || '').replace(/[^A-Za-z0-9]/g, '');
      if (t) {
        var nuovo;
        if (/[?&]k=/.test(url)) nuovo = url.replace(/([?&]k=)[^&]*/, '$1' + t);
        else { nuovo = url + '&k=' + t; set('ak_' + url.split('?')[0], t); } // app con chiave propria: il guscio la ricorda
        cambia(nuovo, D.querySelector('meta[name=theme-color]').content, aperta);
      }
      return;
    }
    if (!A.param || d.appx !== 'chiave') return;
    t = String(d.k || '').replace(/[^A-Za-z0-9]/g, '');
    if (!t) return;
    var v = (q.get(A.param) || q.get('c') || '').replace(/[^A-Za-z0-9]/g, '');
    if (v && v !== t) set('scarta', v);
    set('tok', t);
    url = A.url + (A.url.indexOf('?') < 0 ? '?' : '&') + A.param + '=' + t;
    casa = url;
    apri();
  });
  // Microfono per le app (27/11, PIENISSIMO-X 0.7): nella cornice dell'app il microfono non e permesso (provato su Android: parte ma non sente),
  // quindi ascolta il guscio, che e la pagina principale. L'app manda {appx:'detta'} (o 'detta-stop'); il guscio risponde all'app con
  // {appx:'dettato', via|t|err|fine}. Solo dalle pagine Google, come la chiave.
  var ric = null;
  window.addEventListener('message', function (e) {
    var d = e.data || {}, src = e.source, org = String(e.origin || '');
    if ((d.appx !== 'detta' && d.appx !== 'detta-stop') || !/^https:\/\/([a-z0-9-]+\.)*(googleusercontent\.com|script\.google\.com)$/.test(org) || !nostra(src)) return;
    if (d.appx === 'detta-stop' || ric) { if (ric) { try { ric.stop(); } catch (x) {} } return; }
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    var manda = function (o) { o.appx = 'dettato'; try { src.postMessage(o, org); } catch (x) {} };
    if (!R) { manda({ err: 'non-supportato', fine: true }); return; }
    var r = new R(); r.lang = 'it-IT'; r.interimResults = true; r.continuous = false; ric = r;
    r.onresult = function (ev) { var t = ''; for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; manda({ t: t }); };
    r.onerror = function (ev) { manda({ err: String(ev.error || 'errore') }); };
    r.onend = function () { if (ric === r) ric = null; manda({ fine: true }); };
    try { r.start(); manda({ via: true }); } catch (x) { ric = null; manda({ err: 'avvio', fine: true }); }
  });

  // ---------- Bolla di Claudio (30/11 passo 1 = CLAUDIO-X 0.3; 01/12 passo 2 = questa) ----------
  // Un solo Claudio per tutta la suite: bolla trascinabile sopra qualunque app (e sopra la home della suite). Al tocco si apre CLAUDIO-X
  // in un foglio sopra l'app (cornice tenuta viva: stessa chat, stessa pagina). A ogni cambio app il guscio dice a Claudio {appx:'inapp', nome}.
  // Il link di Claudio (col PIN) lo manda la pagina di MAGICSUITE-X dalla scheda APP: nessun link scritto qui. Solo nel guscio della suite.
  var cx = {url: '', ac: '', as: '', win: null, ov: null, fr: null, bt: null, aperto: false, T: null};
  function cxNome() { return aperta || 'MAGICSUITE-X'; }
  // Colore dell'app aperta (bolla e pagina di Claudio) e colore del testo sopra: dalla scheda APP via messaggio 'apri'; sulla home della suite quelli del guscio.
  function cxColori() {
    var ok = function (x) { return /^#[0-9a-fA-F]{6}$/.test(String(x)); };
    return {hx: ok(cx.ac) ? cx.ac : (ok(C) ? C : '#4e342e'), su: ok(cx.as) ? cx.as : (cx.ac ? '#ffffff' : (ok(SU) ? SU : '#ffffff'))};
  }
  function cxDimmi() { if (cx.win) { var k = cxColori(); try { cx.win.w.postMessage({appx: 'inapp', nome: cxNome(), colore: k.hx, su: k.su, aperto: cx.aperto}, cx.win.o); } catch (x) {} } }
  function cxLink(u) {
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?[\w=&%.-]*$/.test(u)) return;
    if (u.indexOf('bolla=1') < 0) u += '&bolla=1';
    if (u !== cx.url) { cx.url = u; if (cx.ov) { cx.ov.remove(); cx.ov = null; cx.fr = null; cx.win = null; cx.aperto = false; } }
    cxMostra();
    if (!cx.ov) cxCrea(); // caricamento in anticipo
  }
  function cxStile() {
    if (D.getElementById('cxs')) return;
    var st = D.createElement('style'); st.id = 'cxs';
    st.textContent = '@keyframes cxgira{to{transform:rotate(360deg)}}' +
      '#cxb{position:fixed;z-index:20;width:60px;height:60px;border-radius:50%;border:0;padding:0;background:none;display:none;touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s}' +
      '#cxb:active{transform:scale(.9)}' +
      // Claudio (immagine dell'utente, pwa/claudio.png) e la bolla: galleggia piano, bordo bianco sottile e alone nel colore dell'app sotto
      '#cxb .bb{position:absolute;left:-4px;top:-4px;width:68px;height:68px;object-fit:contain;pointer-events:none;-webkit-user-drag:none;user-select:none;animation:cxgalla 5s ease-in-out infinite;' +
        'filter:drop-shadow(0 0 1.5px rgba(255,255,255,.95)) drop-shadow(0 0 1.5px rgba(255,255,255,.8)) drop-shadow(0 3px 7px rgba(var(--cxc),.85))}' +
      '#cxb .pt{position:absolute;right:0;top:0;width:18px;height:18px;border-radius:50%;background:#d50000;border:2px solid #fff;pointer-events:none}#cxb .pt[hidden]{display:none}' +
      '@keyframes cxgalla{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-3px) rotate(3deg)}}' +
      '@media (prefers-reduced-motion:reduce){#cxb .bb{animation:none}}' +
      '#cxo{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.28)}' +
      // foglio a bolla: piu piccolo, bordo chiaro, riflesso e alone del colore dell'app; sfoca quello che c'e sotto
      '#cxo .fg{position:absolute;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));top:6vh;border-radius:30px;overflow:hidden;' +
        'background:linear-gradient(160deg,rgba(255,255,255,.55),rgba(var(--cxc),.28));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);' +
        'box-shadow:0 0 0 2px rgba(255,255,255,.7),inset 0 0 36px rgba(var(--cxc),.30),0 10px 38px rgba(var(--cxc),.40);animation:cxpop .28s ease-out}' +
      '@keyframes cxpop{from{transform:scale(.55);opacity:0}to{transform:scale(1);opacity:1}}' +
      '#cxo .fg:before{content:"";position:absolute;left:7%;top:2.5%;width:34%;height:7%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,0));pointer-events:none;z-index:0}' +
      '#cxo iframe{z-index:1;position:absolute;inset:3px;width:calc(100% - 6px);height:calc(100% - 6px);border:0;border-radius:27px;background:transparent;color-scheme:normal}' +
      '#cxo .at{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:1}' +
      '#cxo .at i{width:48px;height:48px;border-radius:50%;border:5px solid #e3e3e3;border-top-color:#7a9a00;animation:cxgira 2.4s linear infinite}';
    D.head.appendChild(st);
  }
  function cxMostra() {
    if (!cx.url || !D.getElementById('fc')) { if (cx.bt) cx.bt.style.display = 'none'; return; }
    cxStile();
    if (!cx.bt) {
      var b = D.createElement('button'); b.id = 'cxb'; b.setAttribute('aria-label', 'CLAUDIO-X'); b.title = 'CLAUDIO-X';
      b.innerHTML = '<img class="bb" src="/pwa/claudio.png" alt="" draggable="false"><i class="pt" hidden></i>';
      var pos = null; try { pos = JSON.parse(get('cxpos') || 'null'); } catch (x) {}
      b.style.right = '12px'; b.style.bottom = 'calc(env(safe-area-inset-bottom,0px) + 96px)';
      var metti = function (l, t) {
        l = Math.max(0, Math.min(innerWidth - 60, l)); t = Math.max(0, Math.min(innerHeight - 60, t));
        b.style.left = l + 'px'; b.style.top = t + 'px'; b.style.right = 'auto'; b.style.bottom = 'auto'; return [l, t];
      };
      if (pos && pos.length === 2) metti(pos[0], pos[1]);
      var dr = null;
      b.addEventListener('pointerdown', function (ev) { dr = {x: ev.clientX, y: ev.clientY, l: b.offsetLeft, t: b.offsetTop, m: false}; try { b.setPointerCapture(ev.pointerId); } catch (x) {} });
      b.addEventListener('pointermove', function (ev) {
        if (!dr) return; var dx = ev.clientX - dr.x, dy = ev.clientY - dr.y;
        if (!dr.m && Math.abs(dx) + Math.abs(dy) < 10) return; dr.m = true; metti(dr.l + dx, dr.t + dy);
      });
      b.addEventListener('pointerup', function () {
        if (!dr) return; var m = dr.m; dr = null;
        if (m) set('cxpos', JSON.stringify([b.offsetLeft, b.offsetTop])); else cxApri();
      });
      b.addEventListener('pointercancel', function () { dr = null; });
      window.addEventListener('resize', function () { if (b.style.left) metti(b.offsetLeft, b.offsetTop); });
      D.body.appendChild(b); cx.bt = b;
    }
    var kk = cxColori(), hx = kk.hx;
    cx.bt.style.setProperty('--cxc', parseInt(hx.slice(1, 3), 16) + ',' + parseInt(hx.slice(3, 5), 16) + ',' + parseInt(hx.slice(5, 7), 16));
    cx.bt.style.setProperty('--cxs', kk.su);
    cx.bt.lastChild.hidden = !cx.finito;
    cx.bt.style.display = (cx.aperto || aperta === 'CLAUDIO-X') ? 'none' : 'flex';
  }
  // 02/12/2026: Claudio si carica in anticipo (foglio nascosto) appena il guscio riceve il suo link: al primo tocco, di solito sulla home
  // appena aperta, il foglio e gia pronto invece di caricare da zero (Apps Script a freddo ci mette qualche secondo).
  function cxCrea() {
    var o = D.createElement('div'); o.id = 'cxo'; o.style.display = 'none';
    var fg = D.createElement('div'); fg.className = 'fg';
    var at = D.createElement('div'); at.className = 'at'; at.innerHTML = '<i></i>';
    var f = cornice(); f.allow = 'clipboard-write; camera; microphone';
    f.src = cx.url + '&app=' + encodeURIComponent(cxNome());
    fg.appendChild(f); fg.appendChild(at); o.appendChild(fg);
    o.addEventListener('click', function (ev) { if (ev.target === o) cxChiudi(); });
    D.body.appendChild(o); cx.ov = o; cx.fr = f; cx.at = at;
    clearTimeout(cx.T); cx.T = setTimeout(cxPronto, 15000); // riserva: se Claudio non risponde, il cerchio sparisce comunque
  }
  function cxApri() {
    if (!cx.url) return;
    cxStile();
    if (!cx.ov) cxCrea();
    cx.ov.style.display = 'block'; cx.aperto = true; cx.finito = false; cxDimmi();
    var kc = cxColori(); cx.ov.style.setProperty('--cxc', parseInt(kc.hx.slice(1, 3), 16) + ',' + parseInt(kc.hx.slice(3, 5), 16) + ',' + parseInt(kc.hx.slice(5, 7), 16));
    try { // il foglio si apre dalla bolla
      var fgE = cx.ov.firstChild, rb = cx.bt.getBoundingClientRect(), rf = fgE.getBoundingClientRect();
      fgE.style.transformOrigin = (rb.left + rb.width / 2 - rf.left) + 'px ' + (rb.top + rb.height / 2 - rf.top) + 'px';
    } catch (x) {}
    cxMostra(); stPush('cx');
  }
  function cxPronto() { clearTimeout(cx.T); if (cx.at) { cx.at.remove(); cx.at = null; } cxDimmi(); cxManda(); }
  // Domanda in attesa per Claudio: parte quando la sua pagina e pronta (chat nuova con la domanda gia scritta).
  function cxManda() { if (!cx.coda || !cx.win) return; var t = cx.coda; cx.coda = ''; try { cx.win.w.postMessage({appx: 'chiedi', testo: t}, cx.win.o); } catch (x) {} }
  // senza argomento chiude il foglio; con true (cambio app) lo chiude senza ridisegnare la bolla (lo fa il chiamante)
  function cxChiudi(muto) { if (cx.aperto) stPop('cx'); if (cx.ov) cx.ov.style.display = 'none'; cx.aperto = false; cxDimmi(); if (!muto) cxMostra(); }

  // Finestra su PC (facoltativa, APPX.finestra = {w, h}): app installata aperta sul computer -> finestra di quella misura, al centro.
  function finestra() {
    var F = A.finestra, s = window.screen;
    if (!F || !solo || ios || android || !s || s.availWidth < 1000) return;
    var w = Math.min(F.w, s.availWidth), h = Math.min(F.h, s.availHeight);
    try { window.resizeTo(w, h); window.moveTo((s.availLeft || 0) + Math.round((s.availWidth - w) / 2), (s.availTop || 0) + Math.round((s.availHeight - h) / 2)); } catch (e) {}
  }
  // IMMAGINI: la suite chiede {appx:'immagine?'} quando si apre; se c'e una foto in attesa gliela si passa (una volta sola).
  function imgManda(w, o) {
    var tolto = function () { try { history.replaceState(null, '', location.pathname); } catch (x) {} };
    if (ARR) { var a = ARR; ARR = ''; tolto(); try { w.postMessage({appx: 'immagine', arrivo: a}, o); } catch (x) {} return; }
    if (!IMGQ || !window.caches) return;
    IMGQ = false; tolto();
    caches.open('msx-condivisa').then(function (c) {
      return c.match('./condivisa').then(function (r) {
        if (!r) return;
        return r.blob().then(function (b) {
          c.delete('./condivisa');
          var u = URL.createObjectURL(b), im = new Image();
          im.onload = function () {
            var k = Math.min(1, 2400 / Math.max(im.width, im.height)), cv = D.createElement('canvas');
            cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            URL.revokeObjectURL(u);
            try { w.postMessage({appx: 'immagine', foto: cv.toDataURL('image/jpeg', 0.9)}, o); } catch (x) {}
          };
          im.src = u;
        });
      });
    }).catch(function () {});
  }
  // 16/12: avviso senza rete sopra tutte le app.
  function rete() {
    var b = D.getElementById('nonet');
    if (navigator.onLine) { if (b) b.remove(); return; }
    if (b) return;
    b = D.createElement('div'); b.id = 'nonet'; b.textContent = 'Senza internet: le app non possono salvare né caricare';
    b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:50;background:#c62828;color:#fff;font:700 14px system-ui,sans-serif;text-align:center;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px';
    D.body.appendChild(b);
  }
  window.addEventListener('online', rete); window.addEventListener('offline', rete);
  // 17/12/2026 (Daniel: su iPad MagicPad e PRINT-X si inchiodano, ruotando ripartono). Scrivendo in un'app, iOS sposta in su la pagina del guscio
  // per mostrare il campo e a tastiera chiusa non sempre la rimette: i tocchi finiscono nel posto sbagliato. L'app non puo rimetterla (sta in una
  // cornice di Google), quindi lo fa il guscio: la sua pagina non scorre mai, se e spostata e la tastiera e chiusa torna a 0,0.
  var VV = window.visualViewport, rmT = 0;
  function rimetti() {
    if (!window.scrollX && !window.scrollY && !(D.scrollingElement && D.scrollingElement.scrollTop)) return;
    if (VV && VV.height < window.innerHeight - 80) return; // tastiera ancora aperta: iOS ha bisogno dello spostamento
    window.scrollTo(0, 0); if (D.scrollingElement) D.scrollingElement.scrollTop = 0; D.body.scrollTop = 0;
  }
  function rimettiPoi() { clearTimeout(rmT); rmT = setTimeout(rimetti, 120); setTimeout(rimetti, 500); }
  // 17/12 sera (Daniel, foto: MagicPad spostata, tocco su NOTE = + ALTRO PRODOTTO, ruotando riparte): solo iPhone/iPad. Quando la tastiera
  // si chiude, la cornice visibile cambia altezza di 1 px e poi torna: la pagina dell'app viene ricalcolata come quando si ruota lo schermo.
  var KB = false;
  function ricalcola() {
    var f = fa || D.getElementById('fc'); if (!f) return;
    f.style.height = 'calc(100% - 1px)';
    setTimeout(function () { f.style.height = ''; }, 60);
  }
  if (VV && ios) VV.addEventListener('resize', function () {
    var tast = VV.height < window.innerHeight - 80;
    if (KB && !tast) setTimeout(ricalcola, 150);
    KB = tast;
  });
  if (VV) { VV.addEventListener('resize', rimettiPoi); VV.addEventListener('scroll', rimettiPoi); }
  window.addEventListener('scroll', rimettiPoi);
  window.addEventListener('focus', rimettiPoi);
  finestra();
  colore(C);   // 16/12: barre col colore della suite e niente ricarica col dito da subito
  if (solo || q.get('diretto') === '1' || get('salta') === '1' || ARR || IMGQ) apri(); else guida();
})();
