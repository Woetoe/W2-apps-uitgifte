/* W2 Apps — Radio in de webversie. Een pagina die weggaat neemt zijn geluid mee; daarom wordt de pagina waar je de radio
   start een vaste schil: de speler en de balk blijven staan en alles wat je daarna opent komt in een venster erbinnen.
   Welk liedje er speelt komt van de openbare lijst van de zender (bron en nuSpeelt in zenders.js). */
(function () {
  'use strict';
  const SLEUTEL = 'w2-radio-tijd';
  const boven = () => { try { return window.parent !== window ? window.parent.__w2radio : window.__w2radio; } catch (e) { return null; } };
  const dag = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const tijd = () => { try { const t = JSON.parse(localStorage.getItem(SLEUTEL)); if (t && t.dag === dag()) return t; } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); } return { dag: dag(), sec: 0 }; };
  const mobiel = () => { const c = navigator.connection; return !!(c && c.type === 'cellular'); };

  /** Een pagina in dezelfde map, eventueel met een ander #-deel. */
  const adres = hash => location.pathname + location.search + (hash == null ? location.hash : hash);

  function maakSchil() {
    const geluid = new Audio(); geluid.preload = 'none';
    let plan = null, i = 0, s = 'uit', reden = '', laatst = 0, venster = null, balk = null, titel = '';
    const z = () => (plan ? plan.zenders[i] : { id: '', naam: '' });
    function meld() {
      if (balk) { balk.hidden = s === 'uit' || s === 'fout'; balk.querySelector('b').textContent = '📻 ' + z().naam + (s === 'laadt' ? ' …' : s === 'pauze' ? ' · pauze' : ''); const p = balk.querySelector('[data-r=pauze],[data-r=verder]'); p.dataset.r = s === 'pauze' ? 'verder' : 'pauze'; p.textContent = s === 'pauze' ? '▶' : '❚❚'; p.setAttribute('aria-label', s === 'pauze' ? 'Radio verder' : 'Radio pauzeren'); }
      const ev = JSON.stringify({ type: 'radio', json: JSON.stringify(api.stand()) });
      try { if (venster && venster.contentWindow && venster.contentWindow.__w2native) venster.contentWindow.__w2native(ev); } catch (e) { /* het venster wisselt net van pagina */ }
      if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new window.MediaMetadata({ title: z().naam, artist: 'W2 Radio' }); navigator.mediaSession.playbackState = s === 'speelt' ? 'playing' : 'paused'; } catch (e) { /* oudere browser */ } }
    }
    const zet = (n, r) => { s = n; reden = r || ''; meld(); };
    /** Elke paar tellen vragen welk liedje er speelt. */
    async function kijk() {
      const nu = z(), Z = window.W2Zenders, b = Z && (Z.ZENDERS[Z.plek(nu.id)] || {}).bron;
      if (!b || s !== 'speelt') return;
      try {
        const r = await fetch(b, { cache: 'no-store' }), t = Z.nuSpeelt(await r.text(), Date.now());
        if (z() === nu && t !== titel) { titel = t; meld(); }
      } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'wat speelt er'); }   // lijst even niet bereikbaar: volgende keer weer
    }
    setInterval(kijk, 5000);
    function speel() { titel = ''; zet('laadt'); geluid.src = z().url; const p = geluid.play(); if (p) p.catch(e => { if (e && e.name !== 'AbortError') zet('fout', 'zender'); }); }
    geluid.addEventListener('playing', () => { laatst = Date.now(); zet('speelt'); kijk(); });
    geluid.addEventListener('waiting', () => { if (s === 'speelt') zet('laadt'); });
    geluid.addEventListener('pause', () => { if (s === 'speelt') zet('pauze'); });
    geluid.addEventListener('error', () => { if (s !== 'uit' && geluid.getAttribute('src')) zet('fout', 'zender'); });
    setInterval(() => {
      if (s !== 'speelt') return;
      const nu = Date.now(), t = tijd(); t.sec += Math.min(30, (nu - laatst) / 1000); laatst = nu;
      try { localStorage.setItem(SLEUTEL, JSON.stringify(t)); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); }   // opslag vol: dan tellen we even niet
      if (mobiel()) api.doe('stop', 'wifi');
    }, 15000);
    const api = {
      stand: () => ({ s, reden, id: z().id, naam: z().naam, titel, kort: false, vandaag: Math.round(tijd().sec), dag: dag() }),
      start(p) { plan = p; i = p.i | 0; speel(); return 'ok'; },
      doe(c, waarom) {
        if (!plan) return;
        if (c === 'pauze') { s = 'pauze'; geluid.pause(); zet('pauze'); } else if (c === 'verder') speel();
        else if (c === 'volgende') { i = (i + 1) % plan.zenders.length; speel(); } else if (c === 'stop') { s = 'uit'; geluid.pause(); geluid.removeAttribute('src'); geluid.load(); zet('uit', waarom); }
      }
    };
    if ('mediaSession' in navigator) [['play', 'verder'], ['pause', 'pauze'], ['nexttrack', 'volgende'], ['stop', 'stop']].forEach(([a, c]) => { try { navigator.mediaSession.setActionHandler(a, () => api.doe(c)); } catch (e) { /* kent deze knop niet */ } });
    /** Deze pagina leegmaken en er een venster met balk van maken. */
    api.schil = hash => {
      document.body.innerHTML = '<iframe title="W2 Apps" allow="camera; microphone; geolocation; accelerometer; gyroscope; magnetometer; clipboard-write; fullscreen; screen-wake-lock"></iframe><div class="wr" hidden><b></b><button data-r="pauze"></button><button data-r="volgende" aria-label="Volgende zender">▶❙</button><button data-r="stop" aria-label="Radio uit">✕</button></div>';
      document.body.removeAttribute('class');
      const st = document.createElement('style');
      st.textContent = 'html,body{height:100%!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#14161f!important}body{display:flex!important;flex-direction:column!important;max-width:none!important;height:100dvh!important}iframe{flex:1;width:100%;border:0;min-height:0}.wr{display:flex;align-items:center;background:#2b1650;color:#f7dc8a;padding-bottom:env(safe-area-inset-bottom,0px)}.wr[hidden]{display:none}.wr b{flex:1;min-width:0;padding:0 8px 0 16px;font:700 15px/52px Figtree,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wr button{width:52px;height:52px;border:0;background:none;color:#fff;font-size:17px;letter-spacing:-2px}';
      document.head.appendChild(st);
      balk = document.querySelector('.wr'); venster = document.querySelector('iframe');
      balk.onclick = e => { const b = e.target.closest('[data-r]'); if (b) api.doe(b.dataset.r); };
      venster.onload = () => { try { const l = venster.contentWindow.location; document.title = venster.contentDocument.title; history.replaceState(null, '', l.pathname + l.search + l.hash); } catch (e) { /* venster wisselt net */ } meld(); };
      venster.src = adres(hash);
      meld();
    };
    return api;
  }

  window.W2RadioWeb = {
    schil: () => !!boven(),
    /** hash: welk scherm er in de schil opengaat (bv. '#speel' voor Raad de hit). */
    start(plan, hash) {
      if (mobiel()) return 'wifi';
      const b = boven(); if (b) return b.start(plan);
      const r = window.__w2radio = maakSchil(), uit = r.start(plan);   // eerst starten: dat mag alleen meteen na een tik
      r.schil(hash);
      return uit;
    }
  };
})();
