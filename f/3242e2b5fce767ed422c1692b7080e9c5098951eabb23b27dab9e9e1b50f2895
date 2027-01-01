/* W2 Apps — gedeelde hulp voor alle pagina's.
   - Trillen via de app (de WebView zelf kan niet trillen).
   - W2.net: verbinding met andere telefoons. Twee manieren, voor de spellen precies hetzelfde:
       · dichtbij: Bluetooth/wifi zonder internet (Google Nearby, alleen in de Android-app);
       · via internet met een spelcode (inet.js; ook in de webversie, dus ook op een iPhone).
     Op spelpagina's staat inet.js vóór dit bestand; zonder inet.js blijft alleen dichtbij over.
   - W2.update: updates zoeken en installeren. */
(function () {
  const native = window.W2Native || null;
  const versOp = {};   // W2.vers: wanneer elke widget voor het laatst als bijgewerkt is gemeld

  // Een fout die we bewust opvangen (opslag vol, geen netwerk, oude app) maar wel willen kunnen terugzien:
  // één regel in het logboek van de app. Hooguit 30 per pagina en elke melding één keer, zodat een lus het logboek niet vult.
  const stilGezien = new Set();
  function stil(e, waar) {
    try {
      const pagina = location.pathname.split('/').filter(Boolean).slice(-2, -1)[0] || 'start';
      const tekst = 'fout in ' + pagina + ' (' + waar + '): ' + String((e && e.name ? e.name + ': ' + e.message : e)).slice(0, 160);
      if (stilGezien.has(tekst) || stilGezien.size >= 30) return;
      stilGezien.add(tekst);
      native && native.logNote && native.logNote(tekst);
    } catch (x) { /* logboek zelf niet bereikbaar */ }
  }

  // navigator.vibrate laten werken binnen de app
  if (native) {
    try {
      Object.defineProperty(navigator, 'vibrate', {
        configurable: true,
        value: function (p) { try { native.vibrate(JSON.stringify(p)); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } return true; }
      });
    } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
  }

  const listeners = new Set();
  // Praten met elkaar (praten.js) komt erbij zodra er via internet iemand verbonden is. De berichten ervan gaan niet naar het spel.
  const MAP = (document.currentScript && document.currentScript.src || '').replace(/w2\.js(\?.*)?$/, '');
  let praatRij = null;
  function praten(ev) {
    const eigen = ev.type === 'message' && typeof ev.data === 'string' && ev.data.startsWith('{"w2p":1');
    if (via !== 'inet' && !(ev.type === 'stopped' && window.W2Praten)) return eigen;
    if (!eigen && ev.type !== 'connected' && ev.type !== 'disconnected' && ev.type !== 'stopped' && ev.type !== 'hosting') return false;
    if (window.W2Praten) { window.W2Praten.ev(ev); return eigen; }
    if (!praatRij) {
      if (!eigen && ev.type !== 'connected' || !MAP) return eigen;
      praatRij = [];
      const s = document.createElement('script');
      s.src = MAP + 'praten.js';
      s.onload = () => { const rij = praatRij; praatRij = []; if (window.W2Praten) rij.forEach(window.W2Praten.ev); };
      s.onerror = () => { praatRij = null; };
      document.head.appendChild(s);
    }
    praatRij.push(ev);
    return eigen;
  }
  const deliver = ev => { if (praten(ev)) return; listeners.forEach(fn => { try { fn(ev); } catch (e) { console.error(e); } }); };
  // Gebeurtenissen van de verbinding dichtbij. Loopt het spel via internet, dan horen die er niet doorheen te komen.
  const NET_EVENTS = new Set(['hosting', 'searching', 'found', 'lost', 'connecting', 'connected', 'disconnected', 'stopped', 'error', 'message']);
  window.__w2native = function (json) {
    let ev; try { ev = JSON.parse(json); } catch (e) { return; }
    if (via === 'inet' && NET_EVENTS.has(ev.type)) return;
    deliver(ev);
    if (NET_EVENTS.has(ev.type)) drawBadges();
  };

  // ------------------------------------------------------------------ database-regels
  // De regels voor Wouters eigen Firebase-database (zelfde als tools/firebase/regels.json; een test bewaakt dat).
  // Te kopiëren vanuit Instellingen, Ontwikkeling, Samen en het blad dat een spel laat zien als ze nog ontbreken.
const REGELS = "{\n  \"rules\": {\n    \".read\": false,\n    \".write\": false,\n    \"r\": {\n      \"$ruimte\": {\n        \".read\": \"$ruimte.length == 32\",\n        \".write\": \"$ruimte.length == 32\",\n        \"$soort\": {\n          \".validate\": \"$soort.matches(/^[a-z]{3,16}$/)\",\n          \"$id\": {\n            \".validate\": \"newData.child('v').isString() && newData.child('v').val().length < 1000000 && newData.child('t').isNumber()\"\n          }\n        }\n      }\n    },\n    \"g\": {\n      \"$kamer\": {\n        \".read\": \"$kamer.length == 32\",\n        \".write\": \"$kamer.length == 32\",\n        \"$soort\": {\n          \".validate\": \"$soort == 'p' || $soort == 'm'\",\n          \"$id\": {\n            \".validate\": \"newData.child('v').isString() && newData.child('v').val().length < 200000 && newData.child('t').isNumber()\"\n          }\n        }\n      }\n    },\n    \"s\": {\n      \"$ruimte\": {\n        \".read\": \"$ruimte.length == 32\",\n        \".write\": \"$ruimte.length == 32\",\n        \"$bestand\": {\n          \"$deel\": {\n            \".validate\": \"newData.child('v').isString() && newData.child('v').val().length < 3000000\"\n          }\n        }\n      }\n    },\n    \"b\": {\n      \".read\": true,\n      \"g\": {\n        \"$gerecht\": {\n          \"$apparaat\": {\n            \".write\": \"$gerecht.matches(/^[a-z0-9-]{1,80}$/) && $apparaat.matches(/^[a-z0-9]{16}$/)\",\n            \".validate\": \"newData.hasChildren(['d', 't']) && newData.child('t').val() == now\",\n            \"basis\": { \".validate\": \"newData.isString() && newData.val().length < 60\" },\n            \"d\": {\n              \"$veld\": { \".validate\": \"$veld.matches(/^(i|zoet|zuur|zout|pikant|vet|bitter)$/) && newData.isNumber() && newData.val() >= -5 && newData.val() <= 5\" }\n            },\n            \"kp\": { \"$n\": { \".validate\": \"newData.isString() && newData.val().length < 30\" } },\n            \"km\": { \"$n\": { \".validate\": \"newData.isString() && newData.val().length < 30\" } },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"e\": {\n        \"$paar\": {\n          \"$apparaat\": {\n            \".write\": \"$paar.matches(/^[a-z0-9-]{1,170}$/) && $apparaat.matches(/^[a-z0-9]{16}$/)\",\n            \".validate\": \"newData.hasChildren(['bier', 'o', 't']) && newData.child('t').val() == now && (newData.child('o').val() == 1 || newData.child('o').val() == -1)\",\n            \"bier\": { \".validate\": \"newData.isString() && newData.val().length < 60\" },\n            \"stijl\": { \".validate\": \"newData.isString() && newData.val().length < 40\" },\n            \"gerecht\": { \".validate\": \"newData.isString() && newData.val().length < 90\" },\n            \"gnaam\": { \".validate\": \"newData.isString() && newData.val().length < 80\" },\n            \"basis\": { \".validate\": \"newData.isString() && newData.val().length < 60\" },\n            \"n\": { \".validate\": \"newData.isString() && newData.val().length < 310\" },\n            \"o\": { \".validate\": true },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"p\": {\n        \"$bier\": {\n          \"$apparaat\": {\n            \".write\": \"$bier.matches(/^[bn]-[a-z0-9-]{1,80}$/) && $apparaat.matches(/^[a-z0-9]{16}$/)\",\n            \".validate\": \"newData.hasChildren(['naam', 'p', 't']) && newData.child('t').val() == now\",\n            \"naam\": { \".validate\": \"newData.isString() && newData.val().length < 60\" },\n            \"stijl\": { \".validate\": \"newData.isString() && newData.val().length < 32\" },\n            \"id\": { \".validate\": \"newData.isString() && newData.val().length < 32\" },\n            \"nieuw\": { \".validate\": \"newData.isNumber()\" },\n            \"p\": {\n              \"aroma\": { \"$a\": { \".validate\": \"$a.matches(/^[a-z]{2,16}$/) && newData.isNumber() && newData.val() >= 1 && newData.val() <= 3\" } },\n              \"$veld\": { \".validate\": \"$veld.matches(/^(abv|body|koolzuur|zoet|zuur|zout|pikant|vet|bitter)$/) && newData.isNumber() && newData.val() >= 0 && newData.val() <= 20\" }\n            },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"s\": {\n        \"$apparaat\": {\n          \".write\": \"$apparaat.matches(/^[a-z0-9]{16}$/)\",\n          \".validate\": \"newData.hasChildren(['inst', 't']) && newData.child('inst').isString() && newData.child('inst').val().length < 6100 && newData.child('t').val() == now\",\n          \"$veld\": { \".validate\": \"$veld == 'inst' || $veld == 't'\" }\n        }\n      },\n      \"n\": {\n        \"$apparaat\": {\n          \"$id\": {\n            \".write\": \"$apparaat.matches(/^[a-z0-9]{16}$/) && $id.matches(/^[a-z0-9]{6,40}$/)\",\n            \".validate\": \"newData.hasChildren(['tekst', 't']) && newData.child('t').val() == now\",\n            \"tekst\": { \".validate\": \"newData.isString() && newData.val().length < 500\" },\n            \"bier\": { \".validate\": \"newData.isString() && newData.val().length < 60\" },\n            \"gerecht\": { \".validate\": \"newData.isString() && newData.val().length < 80\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"k\": {\n        \"$id\": {\n          \".write\": \"$id.matches(/^k[a-z0-9]{8,30}$/) && !data.exists() && newData.exists()\",\n          \".validate\": \"newData.hasChildren(['d', 's', 't']) && newData.child('d').isString() && newData.child('d').val().length < 20000 && newData.child('s').isString() && newData.child('s').val().length < 200 && newData.child('t').val() == now\",\n          \"$veld\": { \".validate\": \"$veld == 'd' || $veld == 's' || $veld == 't'\" }\n        }\n      }\n    },\n    \"f\": {\n      \".read\": true,\n      \"$id\": {\n        \".write\": \"$id.matches(/^[a-z0-9]{8,40}$/) && !data.exists() && newData.exists()\",\n        \".validate\": \"newData.hasChildren(['v', 't']) && newData.child('v').isString() && newData.child('v').val().length < 20000 && newData.child('t').val() == now\",\n        \"$veld\": {\n          \".validate\": \"$veld == 'v' || $veld == 't'\"\n        }\n      }\n    },\n    \"h\": {\n      \".read\": true,\n      \"$spel\": {\n        \"$datum\": {\n          \"$speler\": {\n            \".write\": \"$spel.matches(/^[a-z]{3,16}$/) && $datum.matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) && $speler.matches(/^[a-z0-9]{16}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $speler + '/s').exists() || (auth != null && root.child('eig/' + $speler + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['naam', 'av', 's', 't']) && newData.child('t').val() == now\",\n            \"naam\": { \".validate\": \"newData.isString() && newData.val().length >= 1 && newData.val().length <= 20\" },\n            \"av\": { \".validate\": \"newData.isString() && newData.val().length < 64\" },\n            \"s\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 100000\" },\n            \"x\": { \".validate\": \"newData.isString() && newData.val().length <= 100\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      }\n    },\n    \"p\": {\n      \"$ruimte\": {\n        \".read\": \"$ruimte.length == 32\",\n        \"$soort\": {\n          \"$id\": {\n            \".write\": \"$ruimte.length == 32 && $soort.matches(/^[a-z]{3,16}$/) && $id.length <= 64 && !data.exists() && newData.exists()\",\n            \".validate\": \"newData.hasChildren(['v', 't']) && newData.child('v').isString() && newData.child('v').val().length < 1000000 && newData.child('t').val() == now\",\n            \"$veld\": {\n              \".validate\": \"$veld == 'v' || $veld == 't'\"\n            }\n          }\n        }\n      }\n    },\n    \"kas\": {\n      \".read\": true,\n      \"on\": {\n        \"$p\": {\n          \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n          \".validate\": \"newData.hasChildren(['n', 'r', 't']) && newData.child('t').isNumber() && newData.child('t').val() <= now\",\n          \"n\": { \".validate\": \"newData.isString() && newData.val().length >= 1 && newData.val().length <= 20\" },\n          \"a\": { \".validate\": \"newData.isString() && newData.val().length < 64\" },\n          \"z\": { \".validate\": \"newData.isString() && newData.val().length <= 80\" },\n          \"r\": { \".validate\": \"newData.isString() && newData.val().matches(/^(hal|troon|tuin|taverne|kerker|arcade|speelzaal|toren|vleugel|d-[1-9]|d-[1-9][0-9]|d-[1-9][0-9][0-9]|weg|k-[a-z0-9]{16})$/)\" },\n          \"e\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z]{0,8}$/)\" },\n          \"ti\": { \".validate\": \"newData.isString() && newData.val().length <= 24\" },\n          \"j\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 20\" },\n          \"sp\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z]{0,12}$/)\" },\n          \"sc\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 99999999\" },\n          \"x\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() < 40\" },\n          \"y\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() < 40\" },\n          \"t\": { \".validate\": true },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"chat\": {\n        \"$zaal\": {\n          \"$datum\": {\n            \"$id\": {\n              \".write\": \"$zaal.matches(/^(hal|troon|tuin|taverne|kerker|arcade|speelzaal|toren|vleugel|d-[1-9]|d-[1-9][0-9]|d-[1-9][0-9][0-9]|k-[a-z0-9]{16})$/) && $datum.matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) && $id.matches(/^[a-z0-9]{10,20}$/) && !data.exists() && newData.exists()\",\n              \".validate\": \"newData.hasChildren(['p', 'n', 'm', 't']) && newData.child('t').val() == now\",\n              \"p\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/) && (!root.child('eig/' + newData.val() + '/s').exists() || (auth != null && root.child('eig/' + newData.val() + '/u/' + auth.uid).exists()))\" },\n              \"n\": { \".validate\": \"newData.isString() && newData.val().length >= 1 && newData.val().length <= 20\" },\n              \"m\": { \".validate\": \"newData.isString() && newData.val().length >= 1 && newData.val().length <= 120\" },\n              \"v\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n              \"t\": { \".validate\": true },\n              \"$anders\": { \".validate\": false }\n            }\n          }\n        }\n      },\n      \"kamer\": {\n        \"$p\": {\n          \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n          \"n\": { \".validate\": \"newData.isString() && newData.val().length <= 30\" },\n          \"v\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() < 20\" },\n          \"mu\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() < 20\" },\n          \"j\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() < 20\" },\n          \"m\": {\n            \"$slot\": { \".validate\": \"$slot.matches(/^[a-z0-9]{1,8}$/) && newData.isString() && newData.val().length <= 40\" }\n          },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"huisnr\": {\n        \"$nr\": {\n          \".write\": \"$nr.matches(/^n[1-9][0-9]?[0-9]?$/) && newData.exists() && (!data.exists() || data.val() == newData.val())\",\n          \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/) && (root.child('kas/on/' + newData.val()).exists() || root.child('kas/kamer/' + newData.val()).exists())\"\n        }\n      },\n      \"straat\": {\n        \"$s\": {\n          \".write\": \"$s.matches(/^d-[1-9][0-9]?[0-9]?$/) && newData.exists() && (!root.child('eig/' + newData.child('p').val() + '/s').exists() || (auth != null && root.child('eig/' + newData.child('p').val() + '/u/' + auth.uid).exists()))\",\n          \".validate\": \"newData.hasChildren(['n', 'p', 'h', 's', 't']) && $s == 'd-' + newData.child('s').val() && newData.child('h').val() > (newData.child('s').val() - 1) * 6 && newData.child('h').val() <= newData.child('s').val() * 6 && root.child('kas/huisnr/n' + newData.child('h').val()).val() == newData.child('p').val()\",\n          \"n\": { \".validate\": \"newData.isString() && newData.val().length >= 2 && newData.val().length <= 24\" },\n          \"p\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n          \"h\": { \".validate\": \"newData.isNumber()\" },\n          \"s\": { \".validate\": \"newData.isNumber()\" },\n          \"t\": { \".validate\": \"newData.val() == now\" },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"huis\": {\n        \"$p\": {\n          \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n          \".validate\": \"newData.hasChildren(['g', 't'])\",\n          \"g\": { \".validate\": \"newData.isString() && newData.val().matches(/^[0-9a-z]{8}$/)\" },\n          \"t\": { \".validate\": \"newData.val() == now\" },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"koop\": {\n        \"$p\": {\n          \"$id\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $id.matches(/^[a-z0-9]{8,24}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['i', 't']) && newData.child('t').val() == now\",\n            \"i\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z]{2,24}$/)\" },\n            \"w\": { \".validate\": \"newData.isString() && newData.val().matches(/^20[0-9][0-9]-w[0-9][0-9]$/)\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"zeld\": {\n        \"$week\": {\n          \"$item\": {\n            \"$p\": {\n              \".write\": \"$week.matches(/^20[0-9][0-9]-w[0-9][0-9]$/) && $item.matches(/^[a-z]{2,24}$/) && $p.matches(/^[a-z0-9]{16}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n              \".validate\": \"newData.val() == now\"\n            }\n          }\n        }\n      },\n      \"ruil\": {\n        \"$id\": {\n          \".write\": \"$id.matches(/^[a-z0-9]{10,24}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + newData.child('v').val() + '/s').exists() || (auth != null && root.child('eig/' + newData.child('v').val() + '/u/' + auth.uid).exists()))\",\n          \".validate\": \"newData.hasChildren(['v', 'n', 't'])\",\n          \"v\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n          \"n\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n          \"vn\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"nn\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"gi\": { \".validate\": \"newData.isString() && newData.val().length <= 200\" },\n          \"wi\": { \".validate\": \"newData.isString() && newData.val().length <= 200\" },\n          \"gp\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 100000\" },\n          \"wp\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 100000\" },\n          \"a\": {\n            \".write\": \"!data.exists() && newData.exists() && ((!root.child('eig/' + root.child('kas/ruil/' + $id + '/v').val() + '/s').exists() || (auth != null && root.child('eig/' + root.child('kas/ruil/' + $id + '/v').val() + '/u/' + auth.uid).exists())) || (!root.child('eig/' + root.child('kas/ruil/' + $id + '/n').val() + '/s').exists() || (auth != null && root.child('eig/' + root.child('kas/ruil/' + $id + '/n').val() + '/u/' + auth.uid).exists())))\",\n            \".validate\": \"newData.hasChildren(['s', 't']) && newData.child('t').val() == now\",\n            \"s\": { \".validate\": \"newData.isString() && (newData.val() == 'j' || newData.val() == 'n' || newData.val() == 'w')\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          },\n          \"t\": { \".validate\": \"(!data.exists() && newData.val() == now) || newData.val() == data.val()\" },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"bez\": {\n        \"$k\": {\n          \"$b\": {\n            \".write\": \"$k.matches(/^[a-z0-9]{16}$/) && $b.matches(/^[a-z0-9]{16}$/) && $k != $b && (!root.child('eig/' + $b + '/s').exists() || (auth != null && root.child('eig/' + $b + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.val() == now\"\n          }\n        }\n      },\n      \"schat\": {\n        \"$p\": {\n          \"$d\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $d.matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['s', 't']) && newData.child('t').val() == now\",\n            \"s\": { \".validate\": \"newData.isNumber()\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"rad\": {\n        \"$p\": {\n          \"$d\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $d.matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['s', 't']) && newData.child('t').val() == now\",\n            \"s\": { \".validate\": \"newData.isNumber()\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"potje\": {\n        \"$p\": {\n          \"$id\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $id.matches(/^[a-z0-9]{8,24}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['d', 's', 't']) && newData.child('t').val() == now\",\n            \"d\": { \".validate\": \"newData.isString() && newData.val().matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/)\" },\n            \"s\": { \".validate\": \"newData.isString() && (newData.val() == 'bke' || newData.val() == 'vier')\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"dier\": {\n        \"$p\": {\n          \"$d\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $d.matches(/^[a-z]{2,24}$/) && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \"e\": { \".validate\": \"newData.isNumber() && newData.val() <= now\", \".write\": \"root.child('kas/dier/' + $p + '/' + $d).exists() && newData.exists()\" },\n            \"s\": { \".validate\": \"newData.isNumber() && newData.val() <= now\", \".write\": \"root.child('kas/dier/' + $p + '/' + $d).exists() && newData.exists()\" },\n            \"w\": { \".validate\": \"newData.isNumber() && newData.val() <= now\", \".write\": \"root.child('kas/dier/' + $p + '/' + $d).exists() && newData.exists()\" },\n            \"n\": { \".validate\": \"newData.isString() && newData.val().length <= 16\" },\n            \"x\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 100000\", \".write\": \"root.child('kas/dier/' + $p + '/' + $d).exists() && newData.exists()\" },\n            \"l\": { \".validate\": \"newData.isString() && newData.val().length <= 10\", \".write\": \"root.child('kas/dier/' + $p + '/' + $d).exists() && newData.exists()\" },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"zorg\": {\n        \"$p\": {\n          \"$datum\": {\n            \"$w\": {\n              \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $w.matches(/^[a-z0-9]{16}$/) && $datum.matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $w + '/s').exists() || (auth != null && root.child('eig/' + $w + '/u/' + auth.uid).exists()))\",\n              \".validate\": \"newData.hasChildren(['d', 't']) && newData.child('t').val() == now\",\n              \"d\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z]{2,24}$/)\" },\n              \"t\": { \".validate\": true },\n              \"$anders\": { \".validate\": false }\n            }\n          }\n        }\n      },\n      \"oppas\": {\n        \"$id\": {\n          \".write\": \"$id.matches(/^[a-z0-9]{10,24}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + newData.child('v').val() + '/s').exists() || (auth != null && root.child('eig/' + newData.child('v').val() + '/u/' + auth.uid).exists()))\",\n          \".validate\": \"newData.hasChildren(['v', 'n', 'd', 'p', 'van', 'tot', 't'])\",\n          \"v\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n          \"n\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n          \"vn\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"nn\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"d\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z]{2,24}$/)\" },\n          \"p\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 100\" },\n          \"van\": { \".validate\": \"newData.isString() && newData.val().matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/)\" },\n          \"tot\": { \".validate\": \"newData.isString() && newData.val().matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/)\" },\n          \"a\": {\n            \".write\": \"!data.exists() && newData.exists() && ((!root.child('eig/' + root.child('kas/oppas/' + $id + '/v').val() + '/s').exists() || (auth != null && root.child('eig/' + root.child('kas/oppas/' + $id + '/v').val() + '/u/' + auth.uid).exists())) || (!root.child('eig/' + root.child('kas/oppas/' + $id + '/n').val() + '/s').exists() || (auth != null && root.child('eig/' + root.child('kas/oppas/' + $id + '/n').val() + '/u/' + auth.uid).exists())))\",\n            \".validate\": \"newData.hasChildren(['s', 't']) && newData.child('t').val() == now\",\n            \"s\": { \".validate\": \"newData.isString() && (newData.val() == 'j' || newData.val() == 'n' || newData.val() == 'w')\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          },\n          \"t\": { \".validate\": \"(!data.exists() && newData.val() == now) || newData.val() == data.val()\" },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"asiel\": {\n        \"$p\": {\n          \"$id\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $id.matches(/^[a-z0-9]{8,24}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['d', 't']) && newData.child('t').val() == now\",\n            \"d\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z]{2,24}$/)\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"arc\": {\n        \"$spel\": {\n          \"$p\": {\n            \".write\": \"($spel.matches(/^(python|blokken|ruimtevloot|tonnen|kaas|muur|eend|rotsen)$/) && $p.matches(/^[a-z0-9]{16}$/) && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))) || (auth != null && root.child('beheer/' + auth.uid).exists() && !newData.exists())\",\n            \".validate\": \"newData.hasChildren(['s', 'n', 't']) && newData.child('t').val() == now && (!data.exists() || newData.child('s').val() > data.child('s').val())\",\n            \"s\": { \".validate\": \"newData.isNumber() && newData.val() >= 1 && newData.val() <= 99999999\" },\n            \"n\": { \".validate\": \"newData.isString() && newData.val().length >= 1 && newData.val().length <= 20\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"pc\": {\n        \"$p\": {\n          \"$id\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $id.matches(/^[a-z0-9]{8,24}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['s', 'd', 'u', 't']) && newData.child('t').val() == now\",\n            \"s\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z]{3,16}$/)\" },\n            \"d\": { \".validate\": \"newData.isString() && newData.val().matches(/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/)\" },\n            \"u\": { \".validate\": \"newData.isString() && newData.val().matches(/^[wvgo]$/)\" },\n            \"m\": { \".validate\": \"newData.val() == 1\" },\n            \"n\": { \".validate\": \"newData.isString() && newData.val().length >= 1 && newData.val().length <= 20\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"doe\": {\n        \"$p\": {\n          \"$id\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $id.matches(/^([a-z]{3,10}|p[0-9]{1,2})-[a-z0-9]{6,40}$/) && !data.exists() && newData.exists() && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['a', 't']) && newData.child('t').val() == now && (!newData.child('m').exists() || newData.child('a').val() == 'medaille')\",\n            \"a\": { \".validate\": \"newData.isString() && newData.val().matches(/^(film|boek|vereffen|kosten|weekmenu|voorraad|bier|training|run|taak|recept|wijn|drank|kroon|medaille|arcade|arcadetop|p1|p2|p3|p5|p10|p15)$/)\" },\n            \"t\": { \".validate\": true },\n            \"m\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{2,20}$/)\" },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"cc\": {\n        \"$p\": {\n          \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n          \".validate\": \"newData.hasChildren(['u', 't']) && newData.child('t').val() == now\",\n          \"u\": { \".validate\": \"newData.isString() && newData.val().matches(/^[A-Za-z0-9_-]{3,25}$/)\" },\n          \"t\": { \".validate\": true },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"media\": {\n        \"$p\": {\n          \"$s\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $s.matches(/^(tv|kast|bank|tap|reis|klok|wijn|dart)$/) && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.hasChildren(['l', 't']) && newData.child('t').val() == now\",\n            \"l\": { \".validate\": \"newData.isString() && newData.val().length <= 6000\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      },\n      \"tafel\": {\n        \"$tafel\": {\n          \".write\": \"$tafel.matches(/^[a-z]{3,10}-(bke|vier)$/)\",\n          \".validate\": \"newData.hasChildren(['s', 'z', 't']) && newData.child('t').val() == now\",\n          \"s\": { \".validate\": \"newData.isString() && (newData.val() == 'bke' || newData.val() == 'vier')\" },\n          \"a\": { \".validate\": \"newData.isString() && newData.val().length <= 16\" },\n          \"b\": { \".validate\": \"newData.isString() && newData.val().length <= 16\" },\n          \"an\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"bn\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"z\": { \".validate\": \"newData.isString() && newData.val().length <= 42\" },\n          \"t\": { \".validate\": true },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"judo\": {\n        \"$p\": {\n          \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n          \".validate\": \"newData.hasChildren(['b', 't']) && newData.child('t').val() == now\",\n          \"b\": { \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 20\" },\n          \"c\": { \".validate\": \"newData.isString() && newData.val().length <= 40\" },\n          \"f\": { \".validate\": \"newData.isString() && newData.val().length <= 40\" },\n          \"x\": { \".validate\": \"newData.isString() && newData.val().length <= 300\" },\n          \"t\": { \".validate\": true },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"vriend\": {\n        \"$p\": {\n          \"$q\": {\n            \".write\": \"$p.matches(/^[a-z0-9]{16}$/) && $q.matches(/^[a-z0-9]{16}$/) && $p != $q && (!root.child('eig/' + $p + '/s').exists() || (auth != null && root.child('eig/' + $p + '/u/' + auth.uid).exists()))\",\n            \".validate\": \"newData.val() == now\"\n          }\n        }\n      },\n      \"lob\": {\n        \"$spel\": {\n          \".write\": \"$spel.matches(/^[a-z]{3,12}$/)\",\n          \".validate\": \"newData.hasChildren(['s', 'a', 't']) && newData.child('t').val() == now\",\n          \"s\": { \".validate\": \"newData.isString() && newData.val() == $spel\" },\n          \"a\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n          \"b\": { \".validate\": \"newData.isString() && newData.val().length <= 16\" },\n          \"an\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"bn\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n          \"c\": { \".validate\": \"newData.isString() && newData.val().matches(/^[A-Z0-9]{6}$/)\" },\n          \"g\": { \".validate\": \"newData.isNumber() && newData.val() <= now\" },\n          \"t\": { \".validate\": true },\n          \"$anders\": { \".validate\": false }\n        }\n      },\n      \"klob\": {\n        \"$kamer\": {\n          \".validate\": \"$kamer.matches(/^[a-z0-9]{16}$/)\",\n          \"$spel\": {\n            \".write\": \"$spel.matches(/^[a-z]{3,12}$/)\",\n            \".validate\": \"newData.hasChildren(['s', 'a', 't']) && newData.child('t').val() == now\",\n            \"s\": { \".validate\": \"newData.isString() && newData.val() == $spel\" },\n            \"a\": { \".validate\": \"newData.isString() && newData.val().matches(/^[a-z0-9]{16}$/)\" },\n            \"an\": { \".validate\": \"newData.isString() && newData.val().length <= 20\" },\n            \"m\": {\n              \"$p\": { \".validate\": \"$p.matches(/^[a-z0-9]{16}$/) && newData.isString() && newData.val().length <= 20\" }\n            },\n            \"c\": { \".validate\": \"newData.isString() && newData.val().matches(/^[A-Z0-9]{6}$/)\" },\n            \"n\": { \".validate\": \"newData.isNumber() && newData.val() >= 2 && newData.val() <= 8\" },\n            \"g\": { \".validate\": \"newData.isNumber() && newData.val() <= now\" },\n            \"t\": { \".validate\": true },\n            \"$anders\": { \".validate\": false }\n          }\n        }\n      }\n    },\n    \"eig\": {\n      \"$p\": {\n        \".write\": \"auth != null && root.child('beheer/' + auth.uid).exists() && !newData.exists()\",\n        \".validate\": \"$p.matches(/^[a-z0-9]{16}$/)\",\n        \"s\": { \".write\": \"auth != null && !data.exists() && newData.exists()\", \".validate\": \"newData.isString() && newData.val().length >= 24 && newData.val().length <= 64\" },\n        \"u\": {\n          \"$uid\": { \".write\": \"auth != null && auth.uid == $uid && !data.exists() && newData.val() == root.child('eig/' + $p + '/s').val()\", \".validate\": \"newData.isString()\" }\n        },\n        \"$anders\": { \".validate\": false }\n      }\n    }\n  }\n}\n";
  /** Tekst naar het klembord; geeft een Promise met true als het lukte. */
  function copy(text) {
    const old = () => {
      let ok = false;
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove();
      } catch (e) { /* oude WebView: niet erg */ }
      return ok;
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(() => true, () => old());
    } catch (e) { /* kopieren kan niet: niet erg */ }
    return Promise.resolve(old());
  }

  // ------------------------------------------------------------------ dichtbij of via internet
  const GAME_NAMES = { mokum: 'Mokum bij Nacht', tvavond: 'Tv-avond', huisscherm: 'Huisscherm', duel: 'Arcadeduel', barricade: 'Barricade', pesten: 'Pesten', dampoe: 'Dampoe Wars', pressure: 'High Pressure', schaken: 'Schaken', halma: 'Chinees dammen', backgammon: 'Backgammon', woordbord: 'Woordbord', kronkel: 'Kronkel', tegelrummy: 'Tegelrummy', dammen: 'Dammen', zeeslag: 'Zeeslag', klaverjassen: 'Klaverjassen', slagveld: 'Slagveld', biljart: 'Biljart', ontsnap: 'Ontsnap uit het kasteel', pubquiz: 'Pubquiz', kroonrijk: 'Kroonrijk', vijfworp: 'Vijfworp', kudde: 'Eenhoornkudde', tekenen: 'Teken & Raad', weerwolven: 'Weerwolven der Royalen', verbinding: 'Verbinding testen' };
  const pageDir = (function () { const p = location.pathname.split('/').filter(Boolean); if (p.length && !/\.html?$/.test(p[p.length - 1])) return p[p.length - 1]; return p.length > 1 ? p[p.length - 2] : ''; })();
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { stil(e, 'opslag lezen'); return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { stil(e, 'opslaan'); } };

  let via = null;        // welke verbinding nu loopt: 'near' | 'inet' | null
  let multi = false;     // groepsspel?
  let last = null;       // laatste aanroep {fn, multi, name}, om van soort te kunnen wisselen
  const INET = window.W2Inet ? window.W2Inet.create({ url: window.W2_INET_URL, emit: inetEvent, onChange: () => drawBadges() }) : null;
  const inetOK = () => !!(INET && INET.available());
  const nearOK = m => !!(native && (!m || native.hostMulti));
  /** Voorkeur: wat je de laatste keer koos. In de webversie kan alleen internet. */
  function pref(m) {
    if (!nearOK(m)) return 'inet';
    if (!inetOK()) return 'near';
    return lsGet('w2-net-via') === 'inet' ? 'inet' : 'near';
  }

  function inetEvent(ev) {
    if (via !== 'inet') return;
    if (ev.type === 'error' && (ev.where === 'host' || ev.where === 'join')) {
      via = null;
      if (ev.code === 'inet-rules') showRulesSheet();
      else if (ev.where === 'join' && sheet.kind === 'code') showCodeError(explain(ev)); else closeSheet();
    }
    if (ev.type === 'connecting' || ev.type === 'connected') { if (sheet.kind === 'code') closeSheet(); }
    if (ev.type === 'connected' && !multi && sheet.kind === 'host') closeSheet();
    if (ev.type === 'stopped') { via = null; closeSheet(); }
    if (ev.type === 'disconnected' && INET && !INET.info().active) via = null;   // eruit gezet: de sessie is voorbij
    deliver(ev);
    drawBadges();
  }

  /** Kaartje uit de speelzaal van het kasteel (Royal Lounge Castle): beide spelers kregen dezelfde spelcode, dus het spel
      verbindt meteen via internet, zonder code overtypen. Geldt alleen voor dit spel en twee minuten lang. */
  /** Een kaartje voor dit spel, met een goede rol en code, van de laatste twee minuten. */
  function geldigTicket(t) {
    return !!t && t.spel === pageDir && (t.rol === 'host' || t.rol === 'join') && /^[A-Z0-9]{6}$/.test(t.code || '') && Date.now() - (+t.at || 0) < 120000;
  }
  function lobbyTicket() {
    try {
      const t = JSON.parse(lsGet('w2-lobby') || 'null');
      if (geldigTicket(t)) return t;
    } catch (e) { stil(e, 'opslag lezen'); }
    return null;
  }
  /** Spel maken of meedoen, op de gekozen manier. */
  /** Internet of dichtbij: wat gevraagd is, of wat er wel kan. */
  function kiesManier(mode, m) {
    if (mode === 'inet' && !inetOK()) mode = 'near';
    if (mode === 'near' && !nearOK(m)) mode = inetOK() ? 'inet' : 'near';
    return mode;
  }
  function start(fn, m, name, mode) {
    name = name || 'Speler';
    stopTok++;
    // Kaartje uit het kasteel: speelzaal (twee telefoons) of een speltafel in een kamer (ook groepsspellen, multi).
    const ticket = lobbyTicket();
    if (ticket && ticket.rol === fn && !!ticket.multi === !!m && inetOK()) { startTicket(fn, m, name, ticket); return; }
    last = { fn, multi: m, name };
    multi = m;
    if (kiesManier(mode, m) === 'inet') startInet(fn, m, name);
    else startNear(fn, m, name);
    drawBadges();
  }
  // dichtbij stoppen als we via internet verder gaan (de "gestopt" van dichtbij komt er niet meer doorheen)
  function stopNear() {
    if (via === 'near' && native) { try { native.stop(); } catch (e) { stil(e, 'app-koppeling'); } }
  }
  /** Met het kaartje uit het kasteel meteen via internet, met de code van het kaartje. */
  function startTicket(fn, m, name, ticket) {
    try { localStorage.removeItem('w2-lobby'); } catch (e) { stil(e, 'opslaan'); }
    last = { fn, multi: !!m, name };
    multi = !!m;
    stopNear();
    via = 'inet';
    if (fn === 'host') INET.host(name, { multi: !!m, game: pageDir, code: ticket.code });
    else { deliver({ type: 'searching' }); INET.join(name, ticket.code, { multi: !!m, game: pageDir }); }
    drawBadges();
  }
  /** Via internet: maken (en de code laten zien) of meedoen (code intypen). */
  function startInet(fn, m, name) {
    stopNear();
    via = 'inet';
    if (fn === 'host') {
      const was = INET.info();
      INET.host(name, { multi: m, game: pageDir });
      // Bij twee spelers is de code het volgende wat je nodig hebt: meteen laten zien. Bij een groepsspel staat hij in het balkje.
      if (!m && !(was.active && was.role === 'host')) showHostSheet();
    } else {
      deliver({ type: 'searching' });
      showCodeSheet();
    }
  }
  /** Dichtbij (Nearby, alleen in de app). */
  function startNear(fn, m, name) {
    if (via === 'inet' && INET) INET.stop(true);
    closeSheet();
    via = 'near';
    if (native) {
      if (fn === 'host') (m ? native.hostMulti : native.host).call(native, name);
      else (m ? native.joinMulti : native.join).call(native, name);
    }
  }
  function switchTo(mode) {
    lsSet('w2-net-via', mode);
    closeSheet();
    if (last && via) start(last.fn, last.multi, last.name, mode);
    drawBadges();
  }

  // ---- knopje in de lobby + blad (eigen opmaak, los van die van het spel)
  const sheet = { kind: null, el: null };
  let styled = false, stopTok = 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const prettyCode = c => String(c || '').replace(/^(.{3})(.{3})$/, '$1 $2');
  function style() {
    if (styled) return;
    styled = true;
    const st = document.createElement('style');
    st.id = 'w2n-css';
    st.textContent = `
.w2n-chip{display:inline-flex;align-items:center;gap:8px;max-width:100%;min-height:44px;padding:8px 14px;border-radius:999px;cursor:pointer;font:600 15px/1.2 system-ui,sans-serif;color:inherit;
  background:rgba(128,128,128,.14);border:1px solid rgba(128,128,128,.5);-webkit-tap-highlight-color:transparent;align-self:flex-start;text-align:left}
.w2n-chip b{font-weight:800;letter-spacing:.1em;font-variant-numeric:tabular-nums}
.w2n-chip i{font-style:normal;opacity:.7;font-weight:600}
.w2n-chip svg{width:18px;height:18px;flex:none}
.w2n-back{position:fixed;inset:0;z-index:9100;background:rgba(8,9,14,.62);display:flex;align-items:flex-end;justify-content:center}
.w2n-sheet{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#1d202c;color:#f2efe8;border-radius:22px 22px 0 0;border:1px solid #30344a;border-bottom:0;
  padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 20px);font:16px/1.45 system-ui,sans-serif;display:flex;flex-direction:column;gap:14px;-webkit-user-select:none;user-select:none}
.w2n-sheet h2{margin:0;font:800 22px/1.2 var(--f-display,system-ui),system-ui,sans-serif;color:#f2efe8}
.w2n-sheet p{margin:0;color:#c9cbd8}
.w2n-code{font:800 44px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-align:center;color:#ffc83d;background:#14161f;border-radius:16px;padding:20px 8px;-webkit-user-select:text;user-select:text}
.w2n-in{width:100%;box-sizing:border-box;font:800 30px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;text-align:center;text-transform:uppercase;color:#f2efe8;background:#14161f;border:2px solid #454a66;border-radius:16px;padding:16px 8px;-webkit-user-select:text;user-select:text}
.w2n-in:focus{outline:none;border-color:#ffc83d}
.w2n-in::placeholder{color:#5d627c;letter-spacing:.14em}
.w2n-btn{border:0;border-radius:14px;min-height:52px;padding:14px 16px;font:700 17px/1.2 system-ui,sans-serif;background:#ffc83d;color:#211a05;cursor:pointer;width:100%}
.w2n-btn.alt{background:#262a3b;color:#f2efe8;border:1px solid #454a66}
.w2n-btn.txt{background:none;color:#a3a6b9;min-height:44px;font-weight:600}
.w2n-btn:disabled{opacity:.5}
.w2n-opt{display:flex;gap:14px;align-items:center;text-align:left;border:1px solid #454a66;background:#262a3b;color:#f2efe8;border-radius:16px;padding:14px;min-height:64px;font:inherit;cursor:pointer;width:100%}
.w2n-opt.on{border-color:#ffc83d;background:#2f2a1c}
.w2n-opt svg{width:30px;height:30px;flex:none;color:#ffc83d}
.w2n-opt b{display:block;font-weight:800}
.w2n-opt span span{display:block;font-size:14px;color:#c9cbd8}
.w2n-sheet .w2n-err{color:#ff9d85;font-weight:600}
.w2n-note{font-size:14px;color:#a3a6b9}
@media (prefers-reduced-motion:no-preference){.w2n-sheet{animation:w2nup .18s ease-out}@keyframes w2nup{from{transform:translateY(24px);opacity:.4}to{transform:none;opacity:1}}}`;
    document.head.appendChild(st);
  }
  const IC = {
    near: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7l10 10-5 5V2l5 5L7 17"/></svg>',
    inet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>'
  };

  /** Knopje voor in de lobby van een spel: laat zien hoe er verbonden wordt (of de spelcode) en opent bij tikken het blad. */
  function badge() {
    if (!inetOK()) return '';
    let html = '', what = 'mode', label = '';
    if (via === 'inet') {
      const i = INET.info();
      if (!i.active || i.role !== 'host') return '';
      what = 'code';
      html = IC.inet + (i.live ? `<span>Spelcode <b>${esc(prettyCode(i.code))}</b></span><i>· delen</i>` : '<span>Spel klaarzetten…</span>');
      label = 'Spelcode tonen en delen';
    } else if (native) {
      const m = via || pref(multi);
      html = IC[m] + `<span>${m === 'inet' ? 'Via internet' : 'Dichtbij'}</span><i>· wijzig</i>`;
      label = 'Kiezen: dichtbij via Bluetooth en wifi, of via internet';
    } else return '';
    style();
    return `<button type="button" class="w2n-chip" data-w2net="${what}" aria-label="${label}">${html}</button>`;
  }
  /** Knopjes die al op het scherm staan bijwerken (het spel tekent niet bij elke verandering opnieuw). */
  function drawBadges() {
    try {
      document.querySelectorAll('[data-w2net]').forEach(el => {
        const html = badge();
        if (!html) { el.remove(); return; }
        if (el.outerHTML !== html) { const t = document.createElement('template'); t.innerHTML = html; el.replaceWith(t.content.firstChild); }
      });
    } catch (e) { stil(e, 'knopje bijwerken'); }
  }
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('[data-w2net]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.w2net === 'code') showHostSheet(); else showModeSheet();
  }, true);

  function closeSheet() {
    if (sheet.el) sheet.el.remove();
    sheet.el = null; sheet.kind = null;
  }
  function openSheet(kind, html, onCancel) {
    closeSheet();
    style();
    const back = document.createElement('div');
    back.className = 'w2n-back';
    back.innerHTML = `<div class="w2n-sheet" role="dialog" aria-modal="true" aria-labelledby="w2n-title">${html}</div>`;
    back.addEventListener('click', e => { if (e.target === back) (onCancel || closeSheet)(); });
    back.addEventListener('keydown', e => { if (e.key === 'Escape') (onCancel || closeSheet)(); });
    (document.body || document.documentElement).appendChild(back);
    sheet.el = back; sheet.kind = kind; sheet.cancel = onCancel || closeSheet;
    return back;
  }
  const otherWay = () => (nearOK(multi) && inetOK() ? '<button type="button" class="w2n-btn txt" data-w="near">Liever dichtbij, zonder internet</button>' : '');

  function showHostSheet() {
    const i = INET ? INET.info() : {};
    if (!i.active) return;
    const game = GAME_NAMES[pageDir] || 'het spel';
    const el = openSheet('host', `
      <h2 id="w2n-title">Jouw spelcode</h2>
      <div class="w2n-code" aria-label="Spelcode ${esc(i.code.split('').join(' '))}">${esc(prettyCode(i.code))}</div>
      <p>De ander opent ${esc(game)}, kiest <b>${multi ? 'meedoen' : 'Meedoen'}</b> en typt deze code. Jullie hebben allebei internet nodig.</p>
      <button type="button" class="w2n-btn" data-w="share">Code delen</button>
      <button type="button" class="w2n-btn alt" data-w="ok">Verder</button>
      ${otherWay()}
      <p class="w2n-note" id="w2n-msg" aria-live="polite"></p>`);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-w]');
      if (!b) return;
      if (b.dataset.w === 'ok') closeSheet();
      else if (b.dataset.w === 'near') switchTo('near');
      else if (b.dataset.w === 'share') {
        const text = `Speel mee met ${game} in W2 Apps. Spelcode: ${prettyCode(i.code)}\nGeen app? Het kan ook in je browser: https://woetoe.github.io/W2-apps-uitgifte/web/`;
        const msg = el.querySelector('#w2n-msg');
        const copied = () => { msg.textContent = 'Gekopieerd. Plak het in een bericht aan de ander.'; };
        if (navigator.share && !native) navigator.share({ text }).catch(() => {});
        else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(copied, () => { msg.textContent = 'Kopiëren lukte niet. Lees de code voor of typ hem over.'; });
        else msg.textContent = 'Lees de code voor of typ hem over.';
      }
    });
    const ok = el.querySelector('[data-w=ok]'); if (ok) ok.focus();
  }

  /** De database kent spelen via internet nog niet: uitleggen wat er moet gebeuren, met de regels meteen te kopiëren. */
  function showRulesSheet() {
    const link = native ? '<b>console.firebase.google.com</b>' : '<a href="https://console.firebase.google.com/project/w2-samen/database/w2-samen-default-rtdb/rules" target="_blank" rel="noopener" style="color:#ffc83d">console.firebase.google.com</a>';
    const el = openSheet('rules', `
      <h2 id="w2n-title">Spelen via internet staat nog niet aan</h2>
      <p>De database van W2 (Firebase) moet de nieuwe regels nog krijgen. Dat hoeft maar één keer${native ? '' : ', en alleen door wie de database beheert'}.</p>
      <ol style="margin:0;padding-left:22px;color:#c9cbd8">
        <li>Tik hieronder op <b>Regels kopiëren</b>.</li>
        <li>Open ${link} › project <b>w2-samen</b> › <b>Realtime Database</b> › tabblad <b>Regels</b>.</li>
        <li>Vervang alles door wat je gekopieerd hebt en kies <b>Publiceren</b>.</li>
        <li>Kom terug en probeer het opnieuw.</li>
      </ol>
      <button type="button" class="w2n-btn" data-w="copy">Regels kopiëren</button>
      <p class="w2n-note" id="w2n-msg" aria-live="polite"></p>
      ${nearOK(multi) ? '<button type="button" class="w2n-btn alt" data-w="near">Nu dichtbij spelen (Bluetooth en wifi)</button>' : ''}
      <button type="button" class="w2n-btn txt" data-w="x">Sluiten</button>`);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-w]');
      if (!b) return;
      if (b.dataset.w === 'x') closeSheet();
      else if (b.dataset.w === 'near') { lsSet('w2-net-via', 'near'); closeSheet(); if (last) start(last.fn, last.multi, last.name, 'near'); }
      else if (b.dataset.w === 'copy') copy(REGELS).then(ok => {
        el.querySelector('#w2n-msg').textContent = ok ? 'Gekopieerd. Plak ze nu in Firebase en kies Publiceren.' : 'Kopiëren lukte niet. Kopieer ze in de app via Instellingen › Samen.';
      });
    });
  }

  function cancelJoin() {
    if (INET) INET.stop(true);
    via = null;
    closeSheet();
    deliver({ type: 'stopped' });
    drawBadges();
  }
  function showCodeSheet() {
    const el = openSheet('code', `
      <h2 id="w2n-title">Spelcode invullen</h2>
      <p>Vraag de code aan wie het spel heeft gemaakt. Jullie hebben allebei internet nodig.</p>
      <input class="w2n-in" id="w2n-code" inputmode="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40" placeholder="ABC 234" aria-label="Spelcode" value="${esc(prettyCode(INET.lastJoinCode()))}">
      <p class="w2n-err" id="w2n-err" role="alert" hidden></p>
      <button type="button" class="w2n-btn" data-w="go">Verbinden</button>
      <button type="button" class="w2n-btn alt" data-w="cancel">Annuleren</button>
      ${otherWay()}`, cancelJoin);
    const input = el.querySelector('#w2n-code'), go = el.querySelector('[data-w=go]'), err = el.querySelector('#w2n-err');
    const submit = () => {
      const code = window.W2Inet.cleanCode(input.value);
      if (!code) { err.hidden = false; err.textContent = 'Die code klopt niet. Een spelcode heeft 6 letters en cijfers.'; input.focus(); return; }
      err.hidden = true;
      go.disabled = true; go.textContent = 'Verbinden…'; input.disabled = true;
      if (via !== 'inet') { via = 'inet'; deliver({ type: 'searching' }); }
      INET.join(last ? last.name : 'Speler', code, { multi, game: pageDir });
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-w]');
      if (!b) return;
      if (b.dataset.w === 'go') submit();
      else if (b.dataset.w === 'cancel') cancelJoin();
      else if (b.dataset.w === 'near') switchTo('near');
    });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
    try { input.focus(); input.select(); } catch (e) { /* oude WebView: niet erg */ }
  }
  function showCodeError(text) {
    if (sheet.kind !== 'code' || !sheet.el) return;
    const input = sheet.el.querySelector('#w2n-code'), go = sheet.el.querySelector('[data-w=go]'), err = sheet.el.querySelector('#w2n-err');
    err.hidden = false; err.textContent = text;
    go.disabled = false; go.textContent = 'Opnieuw proberen'; input.disabled = false;
    try { input.focus(); } catch (e) { /* oude WebView: niet erg */ }
  }
  function showModeSheet() {
    const cur = via || pref(multi);
    const opt = (mode, title, sub) => `<button type="button" class="w2n-opt${cur === mode ? ' on' : ''}" data-w="${mode}" aria-pressed="${cur === mode}">${IC[mode]}<span><b>${title}</b><span>${sub}</span></span></button>`;
    const el = openSheet('mode', `
      <h2 id="w2n-title">Hoe wil je verbinden?</h2>
      ${opt('near', 'Dichtbij', 'Bluetooth en wifi, zonder internet. Voor als je bij elkaar zit, ook in het vliegtuig.')}
      ${opt('inet', 'Via internet', 'Met een spelcode. Voor als je niet bij elkaar bent, of als de ander een iPhone of laptop heeft.')}
      <button type="button" class="w2n-btn txt" data-w="x">Sluiten</button>`);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-w]');
      if (!b) return;
      if (b.dataset.w === 'x' || b.dataset.w === cur) closeSheet();
      else switchTo(b.dataset.w);
    });
  }

  // ------------------------------------------------------------------ terug = naar de vorige pagina
  // Elke terugknop gaat naar waar je vandaan kwam. adres = waarheen als er geen vorige pagina is (bv. geopend vanuit een widget).
  // stap = true: ook een stap binnen dezelfde pagina telt (een lijst in Samen, een hulpje in Gereedschap).
  const lengteBegin = typeof history === 'undefined' ? 0 : history.length;
  const blad = u => { try { const x = new URL(u, location.href); return x.origin === location.origin ? x.pathname + x.search : ''; } catch (e) { return ''; } };
  /** Hoeveel stappen terug tot de vorige pagina van de app? 0 = die is er niet. */
  function stappenTerug(stap) {
    const hier = blad(location.href), nav = window.navigation;
    if (nav && nav.entries && nav.currentEntry) {
      const l = nav.entries(), nu = nav.currentEntry.index;
      for (let i = nu - 1; i >= 0; i--) { const b = blad(l[i].url); if (b && (stap || b !== hier)) return nu - i; }
      return 0;
    }
    // Oudere browsers: hoeveel stappen er op deze pagina bij kwamen, en van welke pagina je kwam.
    const erbij = Math.max(0, history.length - lengteBegin), van = document.referrer && blad(document.referrer);
    if (stap && erbij) return 1;
    return van && van !== hier && history.length > erbij + 1 ? erbij + 1 : 0;
  }
  function terug(adres, stap) {
    const n = stappenTerug(stap);
    if (n) history.go(-n); else location.replace(adres);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a#back, a#terug, a[data-terug]');
    if (!a || e.defaultPrevented || !/\.html/.test(a.getAttribute('href') || '')) return;
    e.preventDefault(); terug(a.getAttribute('href'));
  });
  // Terug op het startscherm: op dezelfde hoogte als waar je was.
  if (document.querySelector('nav.tabs')) {
    const HOOGTE = 'w2-hoogte';
    addEventListener('pagehide', () => { try { sessionStorage.setItem(HOOGTE, location.hash + '|' + Math.round(scrollY)); } catch (e) { stil(e, 'opslaan'); } });
    addEventListener('load', () => {
      const n = (performance.getEntriesByType('navigation') || [])[0], [h, y] = (sessionStorage.getItem(HOOGTE) || '|0').split('|');
      if (n && n.type === 'back_forward' && h === location.hash && +y) setTimeout(() => scrollTo(0, +y), 60);
    });
  }

  // Android-terugknop: eerst het blad dicht, dan pas wat de pagina zelf doet.
  (function () {
    let pageBack;
    try {
      Object.defineProperty(window, '__w2back', {
        configurable: true,
        get() { return function () { if (sheet.kind) { sheet.cancel(); return true; } return pageBack ? pageBack() : false; }; },
        set(fn) { pageBack = fn; }
      });
    } catch (e) { /* terugknop kan hier niet worden ingesteld: niet erg */ }
  })();

  // Uitleg bij foutcodes van Nearby, in gewone taal
  // Uitleg bij foutcodes van Nearby en internet, in gewone taal (vaste teksten; de rest staat in explain)
  const UITLEG = {
    'bt-off': 'Bluetooth staat uit. Zet Bluetooth aan (in vliegtuigmodus mag dat) en probeer opnieuw.',
    'location-off': 'Locatie staat uit. Zonder locatie vindt Android geen telefoons in de buurt. Zet Locatie aan en probeer opnieuw.',
    'gms': 'Google Play-services ontbreekt of moet worden bijgewerkt. Werk het bij via de Play Store; zonder Play-services werkt spelen met meer telefoons niet.',
    'permission-blocked': 'De app mag geen telefoons in de buurt zoeken. Zet bij Rechten "Apparaten in de buurt" en "Locatie" aan (ongeveer is genoeg); het scherm daarvoor is net geopend.',
    'nearby-timeout': 'De verbinding in de buurt reageert niet. Probeer het nog eens; helpt dat niet, zet Bluetooth even uit en aan of herstart de telefoon.',
    'too-big': 'Er ging iets mis bij het versturen (bericht te groot). Meld dit even.',
    'inet-rules': 'Spelen via internet staat nog niet aan: de database-regels in Firebase moeten eerst worden bijgewerkt (in de app: Instellingen › Samen › Database-regels kopiëren).',
    'inet-nohost': 'Geen spel gevonden met deze code. Klopt de code, en staat het spel bij de ander nog open?',
    'inet-busy': 'Dat spel is al begonnen of zit vol.',
    'inet-code': 'Die code klopt niet. Een spelcode heeft 6 letters en cijfers.',
    'inet-crypto': 'Deze browser kan niet via internet spelen (te oud, of de pagina is niet beveiligd geopend).',
    'permission': 'Zonder toestemming voor Apparaten in de buurt en Locatie (ongeveer is genoeg) kan de app geen andere telefoon vinden. Zet die aan via Instellingen › Apps › W2 Apps › Rechten.',
    '8007': 'Bluetooth of wifi lijkt uit te staan. Zet Bluetooth aan (in vliegtuigmodus mag dat) en probeer opnieuw.',
    '8008': 'De verbinding was nog bezig. Ga terug, open het spel opnieuw en probeer nog een keer.',
    '8050': 'Een andere app gebruikt de verbinding in de buurt al. Sluit die app en probeer opnieuw.',
    '8011': 'Kon geen verbinding maken. Houd de telefoons dicht bij elkaar en probeer opnieuw.',
    '8012': 'De andere telefoon is net buiten bereik of gestopt. Probeer opnieuw.',
    '13': 'Er ging iets mis met Google Play-services. Herstart de app en probeer opnieuw.',
  };
  // codes met dezelfde uitleg
  [['17', '8007'], ['8001', '8008'], ['8002', '8008'], ['8', '13']].forEach(([n, z]) => { UITLEG[n] = UITLEG[z]; });
  function explain(ev) {
    const c = String(ev.code || '');
    if (c === 'inet-offline') return 'Geen internet, dus via internet spelen kan nu niet.' + (native ? ' Zit je bij elkaar? Kies dan Dichtbij (Bluetooth en wifi).' : ' Samen op één telefoon of tegen de computer kan wel.');
    if (c === 'inet-other') return 'Deze code is van een ander spel' + (GAME_NAMES[ev.game] ? ' (' + GAME_NAMES[ev.game] + ')' : '') + '. Open hetzelfde spel als de ander en probeer het daar.';
    if (Object.prototype.hasOwnProperty.call(UITLEG, c)) return UITLEG[c];
    if (/^80(29|3\d)$/.test(c)) return 'De app mist toestemming (' + c + '). Geef W2 Apps toestemming voor Apparaten in de buurt én Locatie (ongeveer is genoeg) via Instellingen › Apps › W2 Apps › Rechten, en probeer opnieuw.';
    return 'Er ging iets mis (' + (ev.where || '') + ' ' + c + '). Check of Bluetooth, wifi en locatie aanstaan en probeer opnieuw.';
  }

  window.W2 = {
    /** Bewust opgevangen fout in het logboek zetten: W2.stil(e, 'opslaan'). */
    stil,
    /** Naar de vorige pagina: W2.terug('../index.html#spellen'). Zie hierboven. */
    terug,
    inApp: !!native,
    net: {
      available: () => !!native || inetOK(),
      /** Kaartje uit het kasteel voor dit spel: { spel, rol: 'host'|'join', code, naam, multi (groepsspel), n (aantal spelers) } of null. */
      lobbyTicket,
      on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      host(name, how) { start('host', false, name, how || (via && last && !last.multi ? via : pref(false))); },
      join(name, how) { start('join', false, name, how || pref(false)); },
      connect(id) { if (via !== 'inet' && native) native.connect(id); },
      send(obj) { if (via === 'inet') INET.send(JSON.stringify(obj)); else if (native) native.send(JSON.stringify(obj)); },
      stop() {
        if (via === 'inet') {
          INET.stop(true); via = null; closeSheet(); drawBadges();
          // "gestopt" komt net als bij dichtbij even later; begint het spel intussen alweer iets nieuws, dan niet meer
          const tok = ++stopTok;
          setTimeout(() => { if (tok === stopTok && !via) deliver({ type: 'stopped' }); }, 0);
          return;
        }
        via = null; closeSheet(); drawBadges();
        native && native.stop();
      },
      stopSearching() {
        if (via === 'inet') {
          const i = INET.info();
          if (i.role === 'join' && !i.up) { INET.stop(true); via = null; } else INET.close();
          closeSheet(); drawBadges();
          return;
        }
        native && native.stopSearching();
      },
      isConnected() { if (via === 'inet') return INET.isConnected(); try { return !!(native && native.isConnected()); } catch (e) { return false; } },
      // Groepsspellen: één host, meerdere telefoons (dichtbij vanaf app-versie met native 3; via internet altijd)
      multiAvailable: () => !!(native && native.hostMulti) || inetOK(),
      hostMulti(name, how) { start('host', true, name, how || (via && last && last.multi ? via : pref(true))); },
      joinMulti(name, how) { start('join', true, name, how || pref(true)); },
      sendTo(id, obj) { if (via === 'inet') INET.sendTo(id, JSON.stringify(obj)); else native && native.sendTo && native.sendTo(id, JSON.stringify(obj)); },
      disconnect(id) { if (via === 'inet') INET.disconnect(id); else native && native.disconnect && native.disconnect(id); },
      peers() { if (via === 'inet') return INET.peers(); try { return JSON.parse(native.peers()); } catch (e) { return []; } },
      /** Hoe loopt de verbinding nu ('near' | 'inet' | null), en wat kan er op dit apparaat. */
      via: () => via,
      /** Welke manier gekozen is, ook als er nu niets loopt (bv. na een fout): 'near' | 'inet'. */
      mode: () => via || pref(multi),
      /** De spelcode van het spel dat dit apparaat via internet heeft klaargezet, of ''. */
      code() { const i = via === 'inet' ? INET.info() : null; return i && i.role === 'host' && i.live ? i.code : ''; },
      /** 'host' (ik maakte het spel), 'join' of '' als er via internet niets loopt. */
      rol() { const i = via === 'inet' ? INET.info() : null; return i && i.active ? i.role : ''; },
      /** Hoort daar een groep bij (meer dan twee apparaten)? */
      groep: () => !!multi,
      /** Uitleg tonen als de database-regels nog ontbreken. */
      showRules: showRulesSheet,
      can: () => ({ near: !!native, inet: inetOK() }),
      /** Knopje voor in de lobby: laat de manier van verbinden of de spelcode zien; tikken opent de keuze. '' als er niets te kiezen valt. */
      badge,
      /** Korte uitleg voor de keuze "met meer telefoons" in een spel. */
      how: () => (native ? (inetOK() ? 'Dichtbij zonder internet, of via internet met een code' : 'Via Bluetooth en wifi, internet niet nodig') : 'Via internet, met een spelcode'),
      /** Tip onder de lobby. */
      tip: () => (native
        ? '<b>In het vliegtuig?</b> Zet vliegtuigmodus aan en daarna Bluetooth en wifi weer aan. Internet is niet nodig.' + (inetOK() ? ' <b>Niet bij elkaar?</b> Tik hierboven op Dichtbij en kies Via internet; dat werkt ook met een iPhone of laptop.' : '')
        : '<b>Via internet:</b> wie het spel maakt krijgt een spelcode, de ander typt die in. Zonder internet kun je samen op één telefoon spelen of tegen de computer.'),
      // Controle voor het scherm Verbinding testen (vanaf native 5)
      diag() { try { return native && native.diag ? JSON.parse(native.diag()) : null; } catch (e) { return null; } },
      fix(kind) { native && native.openSettings && native.openSettings(kind); },
      askPerms() { native && native.requestPerms && native.requestPerms(); },
      note(t) { try { native && native.logNote && native.logNote(String(t)); } catch (e) { /* logboek zelf niet bereikbaar */ } },
      explain
    },
    /** Database-regels (voor Firebase) en ze kopiëren. */
    regels: REGELS,
    copy,
    copyRules: () => copy(REGELS),
    // Updates: nieuwe spelbestanden ophalen zonder nieuwe APK (zie Updater.java)
    update: {
      available: () => !!(native && native.checkUpdate),
      info() { try { return JSON.parse(native.updateInfo()); } catch (e) { return {}; } },
      on(fn) { const f = ev => { if (ev.type === 'update') fn(ev); }; listeners.add(f); return () => listeners.delete(f); },
      check() { native && native.checkUpdate && native.checkUpdate(); },
      apply() { native && native.applyUpdate && native.applyUpdate(); },
      installApk() { native && native.installApk && native.installApk(); },
      openReleases() { native && native.openReleases && native.openReleases(); },
      reload() { if (native && native.reloadApp) native.reloadApp(); else location.reload(); }
    },
    // Gegevens doorgeven aan de app zelf (widgets op het startscherm, herinneringen). Vanaf native 9; daarvoor doet het niets.
    publish(key, obj) {
      if (native && native.publish) { try { native.publish(String(key), JSON.stringify(obj)); } catch (e) { stil(e, 'app-koppeling'); } }
    },
    // De widget van dit onderdeel is weer bij (ook als er niets veranderde): groen statusbolletje. Vanaf native 17;
    // hooguit eens per minuut per widget.
    vers(key) {
      if (!(native && native.widgetVers)) return;
      const nu = Date.now(), k = String(key);
      if (nu - (versOp[k] || 0) < 60000) return;
      versOp[k] = nu;
      try { native.widgetVers(k); } catch (e) { stil(e, 'app-koppeling'); }
    },
    // Scherm aan houden zolang deze pagina het nodig heeft (hardlooptrainer, kookmodus). Vanaf native 8;
    // in de browser via de Wake Lock-API. Spellen houden het scherm vanzelf aan.
    awake(on) {
      if (native && native.keepAwake) { try { native.keepAwake(!!on); } catch (e) { stil(e, 'app-koppeling'); } return; }
      awakeWant = !!on;
      try {
        if (on && navigator.wakeLock && !awakeLock) navigator.wakeLock.request('screen').then(l => { awakeLock = l; if (!awakeWant) { l.release(); awakeLock = null; } }).catch(() => {});
        else if (!on && awakeLock) { awakeLock.release(); awakeLock = null; }
      } catch (e) { /* scherm aan houden lukt niet: niet erg */ }
    },
    // Meldingen (vanaf native 8): toestemming vragen. Geeft 'ok', 'blocked', 'off', 'ask' of 'n/a'.
    notify: {
      available: () => !!(native && native.notifyStatus),
      status() { try { return native.notifyStatus(); } catch (e) { return 'n/a'; } },
      ask() {
        if (!native || !native.notifyAsk) return Promise.resolve('n/a');
        const now = W2.notify.status();
        if (now === 'ok') return Promise.resolve('ok');
        return new Promise(res => {
          let done = false;
          const finish = st => { if (done) return; done = true; listeners.delete(f); document.removeEventListener('visibilitychange', vis); res(st); };
          const f = ev => { if (ev.type === 'notify' && ev.state !== 'blocked' && ev.state !== 'off') finish(ev.state); };
          // naar de instellingen gestuurd: bij terugkomen opnieuw kijken
          const vis = () => { if (!document.hidden) setTimeout(() => finish(W2.notify.status()), 300); };
          listeners.add(f);
          document.addEventListener('visibilitychange', vis);
          setTimeout(() => finish(W2.notify.status()), 120000);
          native.notifyAsk();
        });
      }
    },
    // Onderdelen van de telefoon voor Gereedschap (vanaf native 27); zonder de app doen ze niets.
    // Radio (app vanaf native 28; webversie via radio/web.js). stand(): { s: 'uit'|'laadt'|'speelt'|'pauze'|'fout', reden, id,
    // naam, titel, kort, vandaag (seconden geluisterd), dag }. Verandert er iets, dan komt gebeurtenis 'radio' met json langs.
    radio: {
      app: () => !!(native && native.radioStart),
      stand() {
        try {
          if (native && native.radioStand) return JSON.parse(native.radioStand());
          const w = window.__w2radio || (window.parent !== window && window.parent.__w2radio);
          if (w) return w.stand();
        } catch (e) { stil(e, 'radio'); }
        return { s: 'uit' };
      },
      /** Klinkt de radio (of gaat hij zo klinken)? Dan zwijgt de muziek van spellen en kasteel. */
      aan() { const s = this.stand().s; return s === 'speelt' || s === 'laadt'; },
      /** plan = { zenders: [{id, naam, url}], i, kort } → 'ok', 'wifi', 'fout' of 'n/a' */
      start(plan) {
        try {
          if (native) return native.radioStart ? native.radioStart(JSON.stringify(plan)) : 'n/a';
          return window.W2RadioWeb ? window.W2RadioWeb.start(plan) : 'n/a';
        } catch (e) { stil(e, 'radio'); return 'fout'; }
      },
      /** cmd = pauze, verder, volgende of stop */
      doe(cmd) {
        try {
          if (native) { if (native.radioCmd) native.radioCmd(cmd); return; }
          const w = window.__w2radio || (window.parent !== window && window.parent.__w2radio);
          if (w) w.doe(cmd);
        } catch (e) { stil(e, 'radio'); }
      }
    },
    /** Deze pagina mag met de telefoon meedraaien (vanaf native 29). Een andere pagina is vanzelf weer staand. */
    draaien(aan) { try { if (native && native.draaien) native.draaien(!!aan); } catch (e) { stil(e, 'draaien'); } },
    toestel: {
      kan: () => !!(native && native.timerZet),
      lamp(aan) { try { return !!(native && native.lamp && native.lamp(!!aan)); } catch (e) { return false; } },
      /** Naam van je wifi: 'ok:<naam>', 'uit' (locatie staat uit), 'geen' of 'n/a'. vragen = eerst toestemming vragen als dat nodig is. */
      wifi(vragen) {
        if (!native || !native.wifiNaam) return Promise.resolve('n/a');
        const nu = native.wifiNaam();
        if (nu !== 'vraag' || !vragen) return Promise.resolve(nu);
        return new Promise(res => {
          const f = ev => { if (ev.type !== 'wifi') return; listeners.delete(f); res(ev.naam); };
          listeners.add(f);
          native.wifiVraag();
        });
      },
      timerZet(id, op, naam) { try { return native && native.timerZet ? native.timerZet(id, op, naam || '') : 'n/a'; } catch (e) { return 'n/a'; } },
      timerWeg(id) { try { if (native && native.timerWeg) native.timerWeg(id); } catch (e) { stil(e, 'timer'); } }
    },
    // Agenda van de telefoon (vanaf native 25, Planten). status/vraag: 'ok', 'ask', 'blocked' of 'n/a'.
    // zet(id, [{k, titel, tekst, datum, tijd}]) zet precies deze afspraken neer en haalt eigen oude komende afspraken weg.
    agenda: {
      available: () => !!(native && native.agendaZet),
      status() { try { return native.agendaStatus(); } catch (e) { return 'n/a'; } },
      vraag() {
        if (!W2.agenda.available()) return Promise.resolve('n/a');
        if (W2.agenda.status() === 'ok') return Promise.resolve('ok');
        return new Promise(res => {
          let done = false;
          const finish = st => { if (done) return; done = true; listeners.delete(f); document.removeEventListener('visibilitychange', vis); res(st); };
          const f = ev => { if (ev.type === 'agenda' && ev.state !== 'settings') finish(ev.state); };
          const vis = () => { if (!document.hidden) setTimeout(() => finish(W2.agenda.status()), 300); };
          listeners.add(f);
          document.addEventListener('visibilitychange', vis);
          native.agendaVraag();
        });
      },
      lijst() { try { return JSON.parse(native.agendaLijst()); } catch (e) { return []; } },
      zet(id, afspraken) { try { return native.agendaZet(String(id || ''), JSON.stringify(afspraken || [])); } catch (e) { return 'n/a'; } },
      widget(naam) { try { return native.widgetErbij(naam); } catch (e) { return 'n/a'; } }
    },
    // Runs van een Garmin of Fitbit via Health Connect (vanaf native 21, alleen op de pagina Hardlopen).
    // status: 'ok', 'vraag' (nog geen toestemming) of 'kan-niet' (geen app, te oude app of Android ouder dan 14).
    horloge: {
      status() { try { return native && native.horlogeStatus ? native.horlogeStatus() : 'kan-niet'; } catch (e) { return 'kan-niet'; } },
      /** Toestemming vragen; geeft de status daarna. */
      vraag() {
        if (W2.horloge.status() !== 'vraag') return Promise.resolve(W2.horloge.status());
        return new Promise(res => {
          const f = ev => { if (ev.type !== 'horlogerecht') return; listeners.delete(f); res(ev.state); };
          listeners.add(f);
          native.horlogeVraag();
        });
      },
      /** Hoe de app de afstand telt (2 = vanaf native 34, met het blok dat al liep toen de run begon). */
      versie() { return native && native.horlogeVersie ? native.horlogeVersie() : 1; },
      /** De route van één run (vanaf native 34): {ok, punten:[[ms, breedte, lengte], …]} of {ok: false, fout}. vragen = het routescherm van Android mag open. */
      route(sessie, vragen) {
        if (!native || !native.horlogeRoute) return Promise.resolve({ ok: false, fout: 'kan-niet' });
        return ask('horloge', vragen ? 300000 : 40000, id => native.horlogeRoute(id, sessie, !!vragen)).then(r => r || { ok: false, fout: 'geen antwoord' });
      },
      beheer() { if (native && native.horlogeBeheer) native.horlogeBeheer(); },
      /** {ok, aantal, runs} of null; merk = 'Garmin' of 'Fitbit', bekend = ids die we al helemaal hebben. */
      runs(merk, bekend) {
        if (!native || !native.horlogeRuns) return Promise.resolve(null);
        return ask('horloge', 90000, id => native.horlogeRuns(id, merk, JSON.stringify(bekend || [])));
      }
    },
    // Foto herkennen op de telefoon (vanaf native 10): tekstregels met plek en streepjescodes.
    // wat = 'tekst' | 'code' | 'alles'. Geeft {ok, w, h, lines:[{t,x,y,w,h}], codes:[…]} of null (kan niet).
    herken: {
      available: () => !!(native && native.scanImage),
      // Komt de tekstlezer ooit van Play-services (branch app-kleiner), dan geeft foto() tekstWacht terug zolang hij er nog niet is.
      WACHT: 'Je telefoon haalt de tekstlezer nog op. Dat gebeurt één keer en heeft internet nodig. Probeer het over een paar minuten nog eens.',
      foto(dataUrl, wat) {
        if (!native || !native.scanImage) return Promise.resolve(null);
        return ask('scan', 60000, id => native.scanImage(id, dataUrl, wat || 'alles'));
      },
      // Tickets (vanaf native 12): scanbare codes in een pdf of afbeelding (base64). Geeft {ok, pas:[{f, v, b64, crop, page}]} of null.
      kanTicket: () => !!(native && native.scanTicket),
      ticket(b64, pdf) {
        if (!native || !native.scanTicket) return Promise.resolve(null);
        return ask('scan', 120000, id => native.scanTicket(id, b64, !!pdf));
      }
    },
    // Inspreken (vanaf native 16): het venster "Spreek nu" van Android (Google of Samsung, Nederlands).
    // In de webversie (iPhone, laptop) de spraakherkenning van de browser als die er is; anders de 🎤 van het toetsenbord.
    // luister(prompt) geeft {ok, tekst} of {ok:false, fout}.
    spraak: {
      inApp: () => { try { return !!(native && native.spraakKan && native.spraakKan()); } catch (e) { return false; } },
      web: () => !native && !!(window.SpeechRecognition || window.webkitSpeechRecognition),
      kan() { return this.inApp() || this.web(); },
      luister(prompt) {
        if (this.inApp()) return ask('spraak', 120000, id => native.spraak(id, prompt || '')).then(r => r || { ok: false, fout: 'Er kwam niets terug.' });
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) return Promise.resolve({ ok: false, fout: 'Inspreken kan hier niet. Tik op de 🎤 van je toetsenbord.' });
        // Safari (iPhone) start soms niet echt en meldt dan nooit "klaar" of "fout". Daarom altijd een uitweg:
        // niet begonnen na START_MS = stoppen met een tip, na MAX_MS = sowieso stoppen, en stop() wacht nooit langer dan STOP_MS.
        const T = W2.spraak.tijden;
        W2.spraak.stop(true);   // een vorige poging die nog hangt eerst opruimen
        return new Promise(res => {
          let klaar = false, gestart = false, tekst = '';
          const timers = [];
          const sr = new SR();
          sr.lang = 'nl-NL'; sr.interimResults = false; sr.maxAlternatives = 1; sr.continuous = false;
          const opruimen = () => { try { sr.abort(); } catch (e) { /* was al gesloten: niet erg */ } };
          const af = r => {
            if (klaar) return; klaar = true;
            timers.forEach(clearTimeout);
            if (W2.spraak._web && W2.spraak._web.sr === sr) W2.spraak._web = null;
            res(r);
          };
          const metTekst = fout => tekst ? { ok: true, tekst } : { ok: false, fout };
          sr.onstart = sr.onaudiostart = () => { gestart = true; };
          sr.onresult = e => { gestart = true; tekst = Array.from(e.results).map(r => r[0].transcript).join(' ').trim(); };
          sr.onerror = e => af(e.error === 'aborted' ? metTekst('geannuleerd') : { ok: false, fout: e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'De microfoon mag niet gebruikt worden. Sta het toe in de instellingen van je browser, of tik op de 🎤 van je toetsenbord.' : e.error === 'no-speech' ? 'Niets gehoord.' : 'Inspreken lukte niet (' + e.error + '). Tik op de 🎤 van je toetsenbord.' });
          sr.onend = () => af(metTekst('Niets verstaan.'));
          let startTimer = null;
          const stopNu = stil => {
            clearTimeout(startTimer);   // zelf gestopt: dan geen melding dat het niet startte
            try { sr.stop(); } catch (e) { /* was al gesloten: niet erg */ }
            if (stil) { opruimen(); af(metTekst('geannuleerd')); return; }
            timers.push(setTimeout(() => { opruimen(); af(metTekst('geannuleerd')); }, T.STOP_MS));
          };
          W2.spraak._web = { sr, stop: stopNu };
          timers.push(startTimer = setTimeout(() => { if (!gestart) { opruimen(); af({ ok: false, fout: 'Inspreken start niet in deze browser. Tik op de 🎤 van je toetsenbord.' }); } }, T.START_MS));
          timers.push(setTimeout(() => stopNu(false), T.MAX_MS));
          try { sr.start(); } catch (e) { af({ ok: false, fout: 'Inspreken lukte niet. Tik op de 🎤 van je toetsenbord.' }); }
        });
      },
      tijden: { START_MS: 5000, MAX_MS: 20000, STOP_MS: 1500 },
      /** Stoppen met luisteren. Komt er geen "klaar" van de browser, dan is de belofte toch binnen STOP_MS klaar (stil = meteen). */
      stop(stil) { const w = W2.spraak._web; if (w) w.stop(!!stil); }
    },
    // Scherm op volle helderheid (ticket laten scannen). Vanaf native 12; in de browser kan het niet.
    helder(on) {
      if (native && native.brightness) { try { native.brightness(!!on); } catch (e) { stil(e, 'app-koppeling'); } }
    },
    // Iets ophalen bij een van de vaste diensten van de Verzameling (TCGdex, MusicBrainz, Discogs…).
    // In de app via de app zelf (native 10), anders gewoon fetch. Geeft {status, body} of {status, b64, type}; status 0 = mislukt.
    async get(url, binary) {
      if (native && native.httpGet) {
        const r = await ask('http', 45000, id => native.httpGet(id, url, !!binary));
        return r || { status: 0, fout: 'geen antwoord' };
      }
      try {
        const r = await fetch(url, { headers: { Accept: binary ? 'image/*' : 'application/json' } });
        if (!binary) return { status: r.status, body: await r.text() };
        const b = await r.blob();
        const b64 = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.readAsDataURL(b); });
        return { status: r.status, b64, type: b.type };
      } catch (e) { return { status: 0, fout: navigator.onLine === false ? 'geen internet' : String(e.message || e) }; }
    },
    // Een openbare webpagina of plaatje ophalen (recept van een website). Alleen in de app (native 11):
    // een gewone webpagina mag andere sites niet lezen. Geeft {status, body, url} of {status, b64, type}; status 0 = mislukt.
    page: {
      available: () => !!(native && native.pageGet),
      async get(url, binary) {
        if (!native || !native.pageGet) return { status: 0, fout: 'kan alleen in de app', code: 'geen-app' };
        const r = await ask('page', 45000, id => native.pageGet(id, url, !!binary));
        return r || { status: 0, fout: 'geen antwoord' };
      }
    },
    // Melding bij elke nieuwe schaatsuitslag (native 33, alleen op Sport live). zet() geeft 'ok', 'off' of een foutcode.
    schaats: {
      available: () => !!(native && native.schaatsMeld),
      zet(aan) { try { return native.schaatsMeld(!!aan); } catch (e) { return 'n/a'; } },
      status() { try { return JSON.parse(native.schaatsStatus()); } catch (e) { return {}; } }
    },
    // Een gewone website openen in de browser van de telefoon (of een nieuw tabblad).
    openLink(url) {
      if (!/^https:\/\//i.test(String(url || ''))) return false;
      if (native && native.openLink) { try { return !!native.openLink(url); } catch (e) { return false; } }
      try { window.open(url, '_blank', 'noopener'); return true; } catch (e) { return false; }
    },
    // Tekst sturen (bv. naar WhatsApp). Geeft een Promise: 'menu' (Delen-menu van Android, native 14),
    // 'deel' (Delen van de browser, iPhone/laptop), 'whatsapp' (WhatsApp geopend met de tekst), 'klembord' of false.
    async sendText(text) {
      text = String(text || '');
      if (!text) return false;
      if (native && native.shareText) { try { if (native.shareText(text)) return 'menu'; } catch (e) { stil(e, 'app-koppeling'); } }
      if (!native && navigator.share) {
        try { await navigator.share({ text }); return 'deel'; } catch (e) { if (e && e.name === 'AbortError') return false; }
      }
      if (native && native.openLink) { try { if (native.openLink('https://wa.me/?text=' + encodeURIComponent(text))) return 'whatsapp'; } catch (e) { stil(e, 'app-koppeling'); } }
      return (await copy(text)) ? 'klembord' : false;
    },
    // Delen naar W2 (native 11): wat je in een andere app via Delen naar W2 Apps stuurde.
    shared: {
      available: () => !!(native && native.shareInfo),
      /** {busy, text, subject, files:[{i, naam, mime, grootte, fout?}]} of null. */
      info() { try { const s = native && native.shareInfo ? native.shareInfo() : ''; return s ? JSON.parse(s) : null; } catch (e) { return null; } },
      /** Wacht tot de bestanden gekopieerd zijn (hooguit ~60 s). */
      async ready() {
        for (let i = 0; i < 300; i++) { const s = W2.shared.info(); if (!s || !s.busy) return s; await new Promise(r => setTimeout(r, 200)); }
        return W2.shared.info();
      },
      /** Bestand i als File (of null). */
      file(i) {
        try {
          const s = W2.shared.info(), f = s && (s.files || []).find(x => x.i === i);
          if (!f || f.fout) return null;
          const b64 = native.shareFile(i);
          if (!b64) return null;
          const bin = atob(b64), a = new Uint8Array(bin.length);
          for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k);
          return new File([a], f.naam || 'bestand', { type: f.mime || 'application/octet-stream' });
        } catch (e) { return null; }
      },
      files() { const s = W2.shared.info(); return ((s && s.files) || []).filter(f => !f.fout).map(f => W2.shared.file(f.i)).filter(Boolean); },
      clear() { try { native && native.shareClear && native.shareClear(); } catch (e) { stil(e, 'app-koppeling'); } }
    }
  };
  let awakeLock = null, awakeWant = false, seq = 0;
  // Schermvergrendeling in de browser: de Wake Lock vervalt als de pagina even weg is; bij terugkomen opnieuw vragen.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && awakeWant && !native) { awakeLock = null; W2.awake(true); }
  });
  // In een spel blijft het scherm aan (de app deed dat zelf al voor de oudste spellen; zo geldt het overal).
  const GAME_DIRS = ['backgammon', 'halma', 'schaken', 'woordbord', 'kronkel', 'tegelrummy', 'legtuit', 'vingerspel', 'verbinding', 'klaverjassen', 'dammen', 'zeeslag', 'pressure', 'explosie', 'infiltrant'];
  if (GAME_DIRS.includes(pageDir)) { try { W2.awake(true); } catch (e) { /* scherm aan houden lukt niet: niet erg */ } }
  // Liep er een spel via internet op de vorige pagina (ander spel geopend), dan gaat dat hier verder.
  if (INET) { try { if (INET.resume()) { via = 'inet'; const i = INET.info(); multi = !!i.multi; last = { fn: i.role, multi, name: '' }; } } catch (e) { stil(e, 'verbinding'); } }
  if (!via) { try { if (native && native.isConnected()) via = 'near'; } catch (e) { stil(e, 'app-koppeling'); } }
  // Native vraag met antwoord via een gebeurtenis {type, id, json}
  function ask(type, timeout, start) {
    return new Promise(res => {
      const id = type + (++seq) + '-' + Date.now().toString(36);
      let t = null;
      const f = ev => {
        if (ev.type !== type || ev.id !== id) return;
        listeners.delete(f); clearTimeout(t);
        try { res(JSON.parse(ev.json)); } catch (e) { res(null); }
      };
      listeners.add(f);
      t = setTimeout(() => { listeners.delete(f); res(null); }, timeout);
      try { start(id); } catch (e) { listeners.delete(f); clearTimeout(t); res(null); }
    });
  }
})();
