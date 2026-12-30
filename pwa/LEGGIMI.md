# App installabili (PWA) per le web app Apps Script

Un'app Apps Script non si può installare da sola (gira dentro una pagina di Google). Qui c'è un "guscio" su GitHub Pages che si installa e dentro apre la web app a tutto schermo.

## Nuova app
1. Copia `pwa/modello/` in una cartella nuova, es. `nomeapp/` (link: `https://milkbarandcoffe-web.github.io/nomeapp/`).
2. In `index.html`: `id` (corto, unico), `nome`, `url` (/exec della web app), `colore`. Se la web app vuole un codice personale nel link, aggiungi `param: 'k'` (mai `c` o `sid`: riservati da Apps Script). Colore chiaro (es. giallo): aggiungi `su` (testo sopra il colore) e `scritta` (testo colorato su bianco), presi dal tema della SUITE (`--on`, `--ct`).
3. In `manifest.json`: `name`, `short_name`, colori. In `sw.js`: cambia il nome della cache.
4. Icone `icona-192.png` e `icona-512.png` (quadrate, il contenuto nel 80% centrale): sigla di 3 lettere + ZAVAN sul colore dell'app (bianco, o `--on` se il colore e chiaro).
5. La web app deve permettere l'iframe: `setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)`.

## Cosa vede l'utente
- Nel browser: guida per installare. Android/computer: tasto INSTALLA (se Chrome lo offre) oppure i passi col menu ⋮. iPhone/iPad: Safari → Condividi → Aggiungi alla schermata Home.
- Dopo l'installazione: "App installata ✓, per completare riaprila dall'icona" + OK (chiude la scheda, se il browser lo permette).
- Dall'icona: apre subito l'app. Con `?diretto=1` apre l'app anche nel browser. "Apri senza installare" salta la guida (ricordato sul telefono).

App esistenti (02/12/2026, richiesta utente: le app della suite si aprono solo da MAGICSUITE-X): `msx/` (MAGICSUITE-X, marrone scuro #4e342e, `param: 'k'`, guscio della suite `pwa/guscio-suite.js`: dentro si aprono tutte le app e la bolla di Claudio), `ipx/` (IPRATICO-X, `param: 'k'` + `opzionale: true`), `mio/` (Il mio listino dei camerieri, `param: 'k'`), `mpx/` (PRINT-X, `param: 'k'`, resta da sola per il PC). Tolti il 02/12/2026: `ox/`, `pnx/`, `mfx/`, `lbx/`, `clx/` (ora una pagina che rimanda a `msx/` e un service worker che si cancella da solo).

Regola della suite: ogni app nuova ha il suo guscio qui dal giorno in cui nasce (elenco in `gas-codice/SUITE/gusci.json`).

## Chiave sbagliata dentro il guscio (25/11/2026)
Se la pagina dell app chiede la chiave e si preme ENTRA, la pagina manda la chiave al guscio (`postMessage {appx:'chiave', k}` verso questo sito). Il guscio la accetta solo da pagine Google (googleusercontent.com / script.google.com), la salva (`appx_ID_tok`) e riapre l app nell iframe: non si esce dalla cornice. Lo fanno ORDINI-X 0.5 e MAGICPRINT-X 4.14 (`goto`). La chiave del link scartata si ricorda (`appx_ID_scarta`): se l icona la ripete a ogni apertura vale quella salvata.

## Guscio della suite MAGICSUITE-X (26/11/2026)
`msx/` usa `pwa/guscio-suite.js` (copia di `guscio.js` con il cambio app; `guscio.js` resta per le app singole e non e cambiato).
- La home di MAGICSUITE-X manda `{appx:'apri', url, colore, su, nome}`: la cornice apre quell app (solo link `script.google.com/macros/s/.../exec?...`), la barra del telefono prende il suo colore, il guscio risponde `{appx:'ok'}` (senza risposta la pagina apre il link fuori dal guscio).
- La X in alto a destra delle app (SUITE 1.2, solo con `suite=1` nel link) manda `{appx:'casa'}`: si torna a MAGICSUITE-X.
- `{appx:'chiave'}` con un app aperta: riapre quell app con la chiave nuova (la chiave della suite resta).
- Senza chiave (iPhone/iPad: l app aperta dall icona della Home non vede quello che Safari ha salvato e parte senza ?k=): chiede il PIN, lo salva nell app e riparte con ?k= (27/11).

## Microfono per le app (27/11/2026)
Nella cornice dell'app il microfono non e permesso (iframe senza `allow=microphone`, e le cornici di Google sotto): su Android il riconoscimento vocale parte ma non sente. In `guscio.js` e `guscio-suite.js` il guscio ascolta al posto dell'app: l'app manda `{appx:'detta'}` (o `'detta-stop'`), il guscio usa SpeechRecognition (it-IT) e risponde a quella pagina con `{appx:'dettato', via | t (testo finora) | err | fine}`. Solo da pagine Google. Lo usa PIENISSIMO-X 0.7 (chat Claudio); se il guscio non risponde l'app prova da sola. La prima volta il telefono chiede il permesso del microfono per questo sito. iPhone/iPad da provare.

## Ricarica e ritorno in suite (27/11/2026)
- `{appx:'ricarica'}` (tasto ricarica delle app, da pagine Google): il guscio ricarica la cornice. Ricaricare dall'interno della cornice di Google (`location.reload`) lasciava la pagina bianca.
- `guscio-suite.js`: MAGICSUITE-X resta caricata nella cornice `fc`; ogni app si apre in una cornice nuova sopra (`fa`). Con `{appx:'casa'}` la cornice dell'app si toglie e la suite riceve `{appx:'tornato'}` (alla pagina che aveva mandato 'apri'): mostra le app di prima con il cerchio che gira e si aggiorna.
- 15/12/2026 (richiesta Daniel): le app aperte restano caricate (cornici nascoste) finche la suite e aperta; rientrando si ritrovano come erano, senza ricaricare. Massimo 4 (`MAXAPP`): oltre si chiude la meno usata. Link diverso (chiave nuova) = cornice nuova. X o chiave da un'app nascosta: ignorate; ricarica: ricarica la cornice che l'ha chiesta.
- 15/12/2026 sera: tasto indietro del telefono = chiude Claudio, poi torna alla home della suite (history.pushState {appx:'app'|'cx'}; X o tocco fuori tolgono il passo). Ricarica con location.replace (nessun passo in cronologia).
- 16/12/2026 (Daniel: suite piu veloce): schermata colorata col nome dell'app finche la pagina Google non e carica (load della cornice, riserva 20 s); preconnect a script.google.com/googleusercontent/gstatic; app nascosta da piu di 30 min si ricarica al rientro; ultima app usata (appx_msx_ultima) precaricata nascosta 4 s dopo l'avvio della suite; scorciatoie dell'icona (manifest shortcuts ./?apri=NOME -> {appx:'avvia',nome} alla suite, in risposta a 'immagine?'); barra rossa senza internet.
- 16/12/2026 (SUITE 1.9): {appx:'ciao'} dall'app = il guscio ricorda la sua pagina; al rientro (app tenuta caricata, non ricaricata) le manda {appx:'rientro'}.

## REGOLA per tutte le app, presenti e future (01/12/2026)
La chiave/PIN/codice del dispositivo di ogni app lo tiene SEMPRE il guscio (github.io), mai solo la pagina di Google: su iPhone/iPad la memoria delle pagine Google incorporate non resta e l'app chiederebbe il PIN a ogni apertura (successo a IPRATICO-X fino alla 1.22).
- Guscio: `param: 'k'` in `index.html`. Se l'app si apre anche senza chiave (chiede lei il PIN) aggiungi `opzionale: true`.
- App: la pagina legge la chiave da `?k=` (doGet) e, appena la persona la scrive/ottiene (PIN, ENTRA), manda `window.top.postMessage({appx:'chiave', k:CHIAVE}, 'https://milkbarandcoffe-web.github.io')`. Il guscio la salva e riapre l'app con `?k=CHIAVE`.
- Nella suite (`guscio-suite.js`) vale lo stesso: se il link dell'app non ha `?k=` il guscio ricorda la chiave per quell'app (`appx_msx_ak_<link>`) e la rimette nelle aperture successive.
- Se l'app ha gia un `k` con altro significato (IPRATICO-X: `k` dei camerieri) il codice del proprietario si distingue dal prefisso (`o...`).
- Chiave scaduta o PIN cambiato: la pagina chiede il PIN e rimanda la chiave nuova.

- Dopo ogni modifica al guscio cambia il numero ?v= nel tag script di msx/index.html (e delle altre app): GitHub Pages fa tenere il file al telefono fino a 10 minuti, anche dopo disinstalla/reinstalla (01/12/2026, bolla vecchia ancora visibile).

## evx/ (04/12/2026): lettore QR dei voucher di EVENTI-X
Non e un guscio: e una pagina a se. Il QR del voucher apre `evx/?b=CODICE`. Senza PIN mostra solo il testo per il cliente (nessuna chiamata al server).
Con il PIN (salvato qui come `appx_evx_pin`, oppure quello della suite `appx_msx_tok` se MAGICSUITE-X e installata sullo stesso telefono) chiede a EVENTI-X (POST text/plain al /exec, comandi `voucher` e `voucher_usa`) e mostra VALIDO / NON ANCORA ATTIVO / GIA USATO / SCADUTO con il tasto ANNULLA (doppio tocco). Fotocamera con BarcodeDetector (Chrome Android).
- 16/12/2026 19:55 (Daniel): guscio suite ?v=20261216c: barre del telefono (theme-color) = colore dell app aperta (da scheda APP), in home colore della suite (#4e342e, anche meta in msx/index.html); niente "trascina giu per aggiornare" (html,body overscroll-behavior:none, stile #nopull). Provato solo con pagine finte; barra in basso Android e iPad non verificati.

## Cornice senza account Google (29/12/2026, Daniel: aprire la suite con qualsiasi account)
- `pwa/cornice.js` (caricato prima del guscio): `CORNICE.crea()` crea la cornice `credentialless`, cosi Google non vede gli account del telefono e non da piu "Impossibile aprire il file". Dove non e supportata (Safari iPhone/iPad) crea la cornice normale, come prima.
- In quella cornice la memoria della pagina si azzera a ogni chiusura: la tiene il guscio (`{appx:'mem?'}`, `{appx:'mem'}`, `{appx:'mem+'}`), separata per ogni app. Serve `suite.html` 2.3 o piu nuova nell'app (vedi SUITE/LEGGIMI.md in gas-codice).
- REGOLA: ogni guscio nuovo carica `../pwa/cornice.js` prima di `guscio.js` (il modello lo fa gia); mai `createElement('iframe')` diretto. L'app deve essere ANYONE_ANONYMOUS + PIN.
- Dopo una modifica a cornice.js alzare anche il suo `?v=`.
- Memoria di prima del 29/12/2026 (bozza MagicPad, tocchi CONSEGNE/DISPONIBILI non inviati): non e cancellata, sta nella cornice vecchia dello stesso browser. Si ritrova con `msx/?diretto=1&memoria=vecchia` e l'account giusto attivo.

## q/ (30/12/2026): QUESTIONARI
Non e un guscio installabile: e la pagina che apre QUESTIONARI in `CORNICE.crea()`, con qualsiasi account Google attivo o nessuno. `q/` = pannello di Daniel (PIN, ricordato con `mem+`), `q/#CODICE` = questionario di una persona (il codice sta dopo #, non arriva a GitHub). Codice dell'app: gas-codice/QUESTIONARI.
Dalla 0.6 QUESTIONARI controlla se q/ risponde: finche' non e' online manda i link diretti /exec, che con piu' account Google danno errore (visto da Daniel il 30/12/2026).
