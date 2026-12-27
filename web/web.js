/* W2 Apps — alleen in de webversie (iPhone, laptop). tools/uitgifte.py zet dit bestand vóór w2.js op elke pagina.
   - meldt de service worker aan (sw.js), die alles op het apparaat bewaart zodat het ook zonder internet werkt;
   - maakt de pagina's op een iPhone prettiger: geen zoomen bij dubbeltikken, geen meeveren, geen menu bij lang drukken;
   - geluid: Safari laat een spel pas geluid maken na een tik. Elk spel maakt zijn eigen geluidskanaal; hier
     worden die bij de eerstvolgende tik aangezet. */
(function () {
  window.W2WEB = 1;
  var here = document.currentScript && document.currentScript.src;
  // Geopend vanaf tv.html (de tv-app): bediening met de afstandsbediening erbij, nog vóór het spel zelf begint.
  try { if (here && sessionStorage.getItem('w2-tv') === '1') document.write('<script src="' + new URL('tv.js', here).href + '"><\/script>'); } catch (e) { /* geen opslag: gewone webversie */ }
  if ('serviceWorker' in navigator && here) {
    try {
      // Was er al een versie actief? Dan is een nieuwe service worker een update (geen eerste keer).
      var hadVersie = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register(new URL('sw.js', here).href, { scope: new URL('./', here).href }).then(function (reg) {
        // Een webapp op het beginscherm van een iPhone blijft dagen open staan: kijk bij terugkomen en elk half uur of er een nieuwe versie is.
        var kijk = function () { try { reg.update().catch(function () {}); } catch (e) { /* oude browser: niet erg */ } };
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') kijk(); });
        setInterval(kijk, 30 * 60000);
      }).catch(function () {});
      // Nieuwe versie binnen: op de startpagina meteen herladen, elders een balk om te vernieuwen (niet midden in een spel of formulier).
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadVersie) { hadVersie = true; return; }
        var start = /\/web\/(index\.html|tv\.html)?$/.test(location.pathname);
        if (start && document.visibilityState === 'visible' && !document.querySelector('.sheet')) { location.reload(); return; }
        if (document.getElementById('w2-update')) return;
        var b = document.createElement('button');
        b.id = 'w2-update'; b.type = 'button';
        b.textContent = '✨ Nieuwe versie klaar · tik om te vernieuwen';
        b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483002;border:0;border-radius:16px;padding:12px 18px;font:700 15px system-ui;background:#7fd1ff;color:#062233;box-shadow:0 6px 24px rgba(0,0,0,.45)';
        b.onclick = function () { location.reload(); };
        (document.body || document.documentElement).appendChild(b);
      });
    } catch (e) { /* geen service worker: de webversie werkt dan alleen met internet */ }
  }
  try {
    var st = document.createElement('style');
    st.textContent = 'html{touch-action:manipulation;-webkit-touch-callout:none;overscroll-behavior:none}';
    document.head.appendChild(st);
  } catch (e) { /* oude browser: niet erg */ }
  try {
    var A = window.AudioContext || window.webkitAudioContext;
    if (A) {
      var all = [];
      var W = function () { var c = new A(); all.push(c); return c; };
      W.prototype = A.prototype;
      window.AudioContext = W; window.webkitAudioContext = W;
      var kick = function () { all.forEach(function (c) { try { if (c.state !== 'running' && c.state !== 'closed') c.resume().catch(function () {}); } catch (e) { /* geluid kan niet: niet erg */ } }); };
      ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (t) { document.addEventListener(t, kick, true); });
    }
  } catch (e) { /* geluid kan niet: niet erg */ }
})();
