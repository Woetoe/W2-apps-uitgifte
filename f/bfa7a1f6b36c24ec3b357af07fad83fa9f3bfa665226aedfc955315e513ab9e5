/* W2 Apps — praten met elkaar terwijl je samen via internet speelt.
   w2.js laadt dit bestand vanzelf zodra er via internet iemand verbonden is; een spel hoeft niets te doen.

   - Het geluid gaat rechtstreeks van telefoon naar telefoon (WebRTC, altijd versleuteld) en wordt nergens bewaard.
   - De afspraken daarvoor (wie doet er mee, hoe bereik ik je) gaan als berichten { w2p: 1, … } over de gewone, versleutelde
     verbinding van het spel. w2.js houdt ze bij het spel weg. Wie het spel maakte geeft ze door aan de anderen.
   - Kunnen twee telefoons elkaar niet rechtstreeks bereiken, dan helpt de doorgeefserver van Cloudflare, als Wouter die
     heeft aangezet (tools/claude-proxy/worker.js, /praten).
   - De microfoon gaat nooit vanzelf aan, staat stil zolang de app op de achtergrond is, en op een toestel van een kind
     is praten er niet.
   maak(env) is los te testen in node (tests/praten.test.js). */
(function (root) {
  'use strict';
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const STUN = [{ urls: ['stun:stun.cloudflare.com:3478'] }], MAX = 8, POGINGEN = 4, ID = /^[a-z0-9]{12}$/;
  const naamVan = n => String(n == null ? '' : n).replace(/\s+/g, ' ').trim().slice(0, 16) || 'Speler';

  /** env: { ik, naam(), host(), links() → [id], stuur(obj), stuurNaar(id, obj), pc(ice) → RTCPeerConnection, ice() → Promise, wacht(f, ms), geluid(van, stream), anders() } */
  function maak(env) {
    const ik = env.ik, mensen = new Map(), lijnen = new Map();   // mensen: van → { naam, dicht, via }; lijnen: van → { pc, s, n }
    let stroom = null, aan = false, dicht = false;
    const anders = () => env.anders && env.anders();
    const zend = m => { m = Object.assign({ w2p: 1, van: ik }, m); if (env.host() && m.naar) { const p = mensen.get(m.naar); if (p && p.via) env.stuurNaar(p.via, m); } else env.stuur(m); };
    const hallo = (t, naar) => zend(Object.assign({ t, n: naamVan(env.naam()), d: dicht ? 1 : 0 }, naar ? { naar } : {}));

    function sluit(van) { const l = lijnen.get(van); if (!l) return; lijnen.delete(van); l.klaar = true; try { l.pc.close(); } catch (e) { stil(e, 'praten'); } env.geluid(van, null); }
    function opnieuw(van, l) { if (lijnen.get(van) !== l) return; const n = l.n + 1; sluit(van); anders(); if (n >= POGINGEN) { const p = mensen.get(van); if (p) { p.mis = true; anders(); } return; } if (ik < van) env.wacht(() => { if (aan && mensen.has(van) && !lijnen.has(van)) bel(van, n); }, 1500 * n); }
    async function lijn(van, s, n) {
      sluit(van); const l = { s, n, pc: null, stand: 'bezig', klaar: false, sdp: false }; lijnen.set(van, l); const ice = await env.ice(); if (lijnen.get(van) !== l || !aan) return null;
      const pc = l.pc = env.pc(ice); if (stroom) for (const t of stroom.getTracks()) pc.addTrack(t, stroom); else pc.addTransceiver('audio', { direction: 'recvonly' });
      pc.ontrack = e => { if (lijnen.get(van) === l) env.geluid(van, e.streams[0]); };
      pc.onicecandidate = e => { if (e.candidate && l.sdp && !l.klaar) zend({ t: 'ijs', naar: van, s, k: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };   // wat te laat komt voor het eerste bericht
      pc.onconnectionstatechange = () => { if (lijnen.get(van) !== l) return; l.stand = pc.connectionState; if (l.stand === 'connected') { l.n = 0; const p = mensen.get(van); if (p) p.mis = false; } anders(); if (l.stand === 'failed') opnieuw(van, l); };
      env.wacht(() => { if (lijnen.get(van) === l && l.stand !== 'connected') opnieuw(van, l); }, 20000); return l;
    }
    /** Even wachten tot de telefoon zijn eigen adressen kent, zodat alles in één bericht past. */
    const adressen = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') { ok(); return; } const k = () => { if (pc.iceGatheringState === 'complete') ok(); }; pc.addEventListener('icegatheringstatechange', k); env.wacht(ok, 1200); });
    async function bel(van, n) { try { const l = await lijn(van, Math.random().toString(36).slice(2, 10), n || 0); if (!l) return; await l.pc.setLocalDescription(await l.pc.createOffer()); await adressen(l.pc); if (l.klaar) return; zend({ t: 'bel', naar: van, s: l.s, sdp: l.pc.localDescription.sdp }); l.sdp = true; } catch (e) { stil(e, 'praten bellen'); } }
    async function neemOp(van, m) {
      try { const l = await lijn(van, m.s, 0); if (!l) return; await l.pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await wachtrij(l); await l.pc.setLocalDescription(await l.pc.createAnswer()); await adressen(l.pc); if (l.klaar) return; zend({ t: 'op', naar: van, s: l.s, sdp: l.pc.localDescription.sdp }); l.sdp = true; } catch (e) { stil(e, 'praten opnemen'); }
    }
    async function wachtrij(l) { l.over = true; for (const k of l.rij || []) await l.pc.addIceCandidate(k); l.rij = []; }
    const maakLijn = van => { const l = lijnen.get(van); if (aan && ik < van && (!l || l.stand === 'disconnected' || l.stand === 'failed' || l.stand === 'closed')) bel(van, 0); };

    const DOE = {
      hoi(m) { DOE.er(m); if (aan) hallo('er', m.van); }, er(m) { const p = mensen.get(m.van); p.naam = naamVan(m.n); p.dicht = !!m.d; p.mis = false; maakLijn(m.van); }, dicht(m) { mensen.get(m.van).dicht = !!m.d; },
      weg(m) { sluit(m.van); mensen.delete(m.van); }, bel(m) { if (aan && m.van < ik && typeof m.sdp === 'string') neemOp(m.van, m); },
      async op(m) { const l = lijnen.get(m.van); if (!l || l.s !== m.s || typeof m.sdp !== 'string') return; try { await l.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); await wachtrij(l); } catch (e) { stil(e, 'praten'); } },
      async ijs(m) { const l = lijnen.get(m.van); if (!l || l.s !== m.s || !m.k) return; if (!l.over) { (l.rij = l.rij || []).push(m.k); return; } try { await l.pc.addIceCandidate(m.k); } catch (e) { stil(e, 'praten'); } }
    };
    /** Een bericht dat over de verbinding van het spel binnenkwam; id = de telefoon waar het vandaan kwam. */
    function bericht(id, m) {
      if (!m || m.w2p !== 1 || !ID.test(m.van) || m.van === ik || !Object.prototype.hasOwnProperty.call(DOE, m.t)) return;
      const host = env.host(), p = mensen.get(m.van); if (host && p && p.via !== id) return;   // niemand kan zich voordoen als een ander
      if (!p) { if (m.t !== 'hoi' && m.t !== 'er' || mensen.size >= MAX - 1) return; mensen.set(m.van, { naam: naamVan(m.n), dicht: !!m.d, mis: false, via: host ? id : null }); }
      if (m.naar && m.naar !== ik) { const q = host && mensen.get(m.naar); if (q) env.stuurNaar(q.via, m); return; }
      if (host && !m.naar) for (const l of env.links()) if (l !== id) env.stuurNaar(l, m);
      DOE[m.t](m); anders();
    }
    /** Er is een telefoon bij gekomen: vertel wie er al praat. */
    function erbij(id) { if (aan) { if (env.host()) env.stuurNaar(id, { w2p: 1, van: ik, t: 'hoi', n: naamVan(env.naam()), d: dicht ? 1 : 0 }); else hallo('hoi'); } if (env.host()) for (const [van, p] of mensen) if (p.via !== id) env.stuurNaar(id, { w2p: 1, van, t: 'hoi', n: p.naam, d: p.dicht ? 1 : 0 }); }
    /** Een telefoon is weg. Valt wie het spel maakte even weg, dan praat je gewoon door: het geluid loopt rechtstreeks. */
    function eraf(id) { if (!env.host()) return; for (const [van, p] of [...mensen]) if (p.via === id) { sluit(van); mensen.delete(van); for (const l of env.links()) if (l !== id) env.stuurNaar(l, { w2p: 1, van, t: 'weg' }); } anders(); }
    function begin(s) { stroom = s; aan = true; dicht = !s; hallo('hoi'); for (const van of mensen.keys()) maakLijn(van); anders(); }
    function stop(zacht) { if (aan && !zacht) { try { zend({ t: 'weg' }); } catch (e) { stil(e, 'praten'); } } aan = false; dicht = false; for (const van of [...lijnen.keys()]) sluit(van); if (stroom) for (const t of stroom.getTracks()) t.stop(); stroom = null; anders(); }
    function zetDicht(d) { dicht = !!d || !stroom; zachter(); if (aan) zend({ t: 'dicht', d: dicht ? 1 : 0 }); anders(); }
    let achter = false; const zachter = () => { if (stroom) for (const t of stroom.getAudioTracks()) t.enabled = !dicht && !achter; };
    return { bericht, erbij, eraf, begin, stop, zetDicht, achtergrond(a) { achter = a; zachter(); }, wis() { stop(true); mensen.clear(); anders(); }, get aan() { return aan; }, get dicht() { return dicht; }, get luistert() { return aan && !stroom; },
      mensen: () => [...mensen].map(([van, p]) => ({ van, naam: p.naam, dicht: p.dicht, mis: !!p.mis, stand: lijnen.has(van) ? lijnen.get(van).stand : '' })), lijnen };
  }
  if (typeof module === 'object' && module.exports) { module.exports = { maak }; return; }

  // ------------------------------------------------------------------ in de pagina: de knop en het geluid
  const NET = root.W2.net, lees = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, schrijf = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { stil(e, 'opslaan'); } };
  const toegang = () => lees('w2-toegang') || {}, kind = () => !!toegang().kind || toegang().soort === 'kind';
  const kan = () => !!(root.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia), oudeApp = () => !!root.W2Native && !root.W2Native.magPraten;
  const ik = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''), stemmen = new Map(); let AC = null, ijs = null, bezig = false, was = false;
  const naam = () => { let n = ''; try { n = localStorage.getItem('w2-name') || ''; } catch (e) { stil(e, 'naam'); } const s = lees('w2-speler'); return n || (s && s.naam) || 'Speler'; };
  async function servers() {
    if (ijs && Date.now() - ijs.t < 3 * 3600e3) return ijs.l; const g = toegang().g; let l = STUN;
    if (g) { const af = new AbortController(), t = setTimeout(() => af.abort(), 3000); try { const r = await fetch(root.W2_PRATEN_URL || 'https://w2-claude.boschwouter92.workers.dev/praten', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ g }), signal: af.signal }); const j = r.ok ? await r.json() : null; if (j && Array.isArray(j.iceServers) && j.iceServers.length) l = j.iceServers; } catch (e) { stil(e, 'doorgeefserver'); } clearTimeout(t); }
    ijs = { l, t: Date.now() }; return l;
  }
  function geluid(van, stream) {
    const oud = stemmen.get(van); if (oud) { oud.el.srcObject = null; oud.el.remove(); if (oud.bron) oud.bron.disconnect(); stemmen.delete(van); } if (!stream) return;
    const el = document.createElement('audio'); el.autoplay = true; el.setAttribute('playsinline', ''); el.style.display = 'none'; el.srcObject = stream; document.body.append(el); el.play().catch(e => stil(e, 'stem afspelen')); const o = { el, tot: 0 };
    if (AC) { try { o.bron = AC.createMediaStreamSource(stream); o.an = AC.createAnalyser(); o.an.fftSize = 512; o.bron.connect(o.an); o.data = new Uint8Array(512); } catch (e) { stil(e, 'stem meten'); } } stemmen.set(van, o);
  }
  const P = maak({ ik, naam, host: () => NET.rol() === 'host', links: () => NET.peers().map(p => p.id), stuur: m => NET.send(m), stuurNaar: (id, m) => NET.sendTo(id, m), pc: ice => new RTCPeerConnection({ iceServers: ice }), ice: servers, wacht: (f, ms) => setTimeout(f, ms), geluid, anders: () => teken() });

  const css = document.createElement('style'); css.textContent = `#w2p{position:fixed;z-index:8500;display:flex;align-items:center;gap:6px;touch-action:none;user-select:none;-webkit-user-select:none;font:700 13px/1.2 system-ui,sans-serif;color:#fff}#w2p[hidden]{display:none}#w2p.rechts{flex-direction:row-reverse}
#w2p button{display:grid;place-items:center;width:46px;height:46px;min-height:0;padding:0;margin:0;border:2px solid #ffffff66;border-radius:50%;background:#20222fe6;color:#fff;cursor:pointer;touch-action:none;box-shadow:0 2px 8px #0006}#w2p svg{width:24px;height:24px}#w2p .aan{background:#12784a;border-color:#8ff0bb}#w2p .dicht{background:#a3262e;border-color:#ffb3b3}#w2p .roept{border-color:#8ff0bb}
#w2p button.w2p-uit{width:36px;height:36px;font:700 18px system-ui}#w2p span{max-width:150px;padding:6px 10px;border-radius:12px;background:#20222fe6;pointer-events:none}#w2p span:empty{display:none}#w2p button:focus-visible{outline:3px solid #ffc83d;outline-offset:2px}`; document.head.append(css);
  const MIC = s => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>${s ? '<path d="M4 4l16 16"/>' : ''}</svg>`;
  const vak = document.createElement('div'); vak.id = 'w2p'; vak.hidden = true; vak.innerHTML = '<button type="button" class="w2p-mic"></button><button type="button" class="w2p-uit" aria-label="Stoppen met praten">×</button><span role="status"></span>'; document.body.append(vak);
  const [mic, uit, tekst] = vak.children; let melding = '', meldT = null; const zeg = (t, ms) => { melding = t; clearTimeout(meldT); meldT = setTimeout(() => { melding = ''; teken(); }, ms || 5000); teken(); };
  const plaats = () => { const p = lees('w2-praat-plek') || [0, .42], x = p[0] > .5; vak.classList.toggle('rechts', x); vak.style.left = x ? 'auto' : 'calc(8px + env(safe-area-inset-left,0px))'; vak.style.right = x ? 'calc(8px + env(safe-area-inset-right,0px))' : 'auto'; vak.style.top = Math.max(0, Math.min(.9, p[1])) * 100 + '%'; }; plaats();
  const samen = () => NET.via() === 'inet' && NET.isConnected();
  function teken() {
    const l = P.mensen(), nu = Date.now(), toon = !kind() && !root.W2TV && (kan() || oudeApp()) && (samen() || P.aan); if (vak.hidden === toon) vak.hidden = !toon; if (!toon) return; const klas = P.aan ? (P.dicht ? 'dicht' : 'aan') : l.length ? 'roept' : '', k = 'w2p-mic ' + klas;
    if (mic.className !== k) { mic.className = k; mic.innerHTML = MIC(P.dicht || !P.aan && !l.length); mic.setAttribute('aria-label', !P.aan ? 'Praten met de anderen' : P.dicht ? 'Microfoon aanzetten' : 'Microfoon uitzetten'); } uit.hidden = !P.aan; uit.style.display = P.aan ? '' : 'none';
    const praat = l.filter(p => { const s = stemmen.get(p.van); return s && s.tot > nu; }).map(p => p.naam), mis = l.filter(p => p.mis), komt = l.filter(p => p.stand !== 'connected' && !p.mis), namen = a => a.length > 2 ? `${a[0]} en ${a.length - 1} anderen` : a.join(' en ');
    const t = melding || (bezig ? 'Microfoon…' : !P.aan ? (l.length ? `${namen(l.map(p => p.naam))} praat. Tik om mee te praten` : '') : praat.length ? `🔊 ${namen(praat)}` : mis.length ? `Geen geluid met ${namen(mis.map(p => p.naam))}` : !l.length ? 'Wacht op de ander' : komt.length ? `Verbinden met ${namen(komt.map(p => p.naam))}…` : ''); if (tekst.textContent !== t) tekst.textContent = t;
  }
  async function begin() {
    if (bezig || P.aan) return; if (oudeApp()) { zeg('Installeer eerst de nieuwe app-versie: Instellingen › Updates', 9000); return; } bezig = true; teken(); let s = null;
    try { const A = root.AudioContext || root.webkitAudioContext; if (A) { AC = AC || new A(); AC.resume().catch(e => stil(e, 'geluid')); } s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { stil(e, 'microfoon'); zeg(e && e.name === 'NotAllowedError' ? 'Geen toestemming voor de microfoon. Je hoort de anderen wel' : 'Geen microfoon gevonden. Je hoort de anderen wel', 7000); }
    bezig = false; if (!samen()) { if (s) for (const t of s.getTracks()) t.stop(); teken(); return; } P.begin(s); if (s && !lees('w2-praat-gezien')) { schrijf('w2-praat-gezien', 1); zeg('Iedereen in dit spel kan je nu horen. Oortjes in geeft minder echo', 8000); }
  }
  const stop = () => { P.stop(); stemmen.clear(); };
  // tikken of verslepen; een spel eronder merkt er niets van
  let sleep = null; vak.addEventListener('pointerdown', e => { e.stopPropagation(); sleep = { x: e.clientX, y: e.clientY, op: false }; try { vak.setPointerCapture(e.pointerId); } catch (f) { /* aanwijzer is al weg */ } const b = e.target.closest('button'); sleep.b = b; });
  vak.addEventListener('pointermove', e => { if (!sleep) return; e.stopPropagation(); if (!sleep.op && Math.hypot(e.clientX - sleep.x, e.clientY - sleep.y) < 9) return; sleep.op = true; schrijf('w2-praat-plek', [e.clientX > innerWidth / 2 ? 1 : 0, (e.clientY - 23) / innerHeight]); plaats(); });
  vak.addEventListener('pointerup', e => { e.stopPropagation(); const s = sleep; sleep = null; if (s && !s.op && s.b) tik(s.b); }); vak.addEventListener('pointercancel', () => { sleep = null; }); for (const t of ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup']) vak.addEventListener(t, e => e.stopPropagation(), { passive: true });
  vak.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) tik(e.target.closest('button')); });   // toetsenbord
  function tik(b) { if (b === uit) stop(); else if (!P.aan) begin(); else if (P.luistert) { stop(); begin(); } else P.zetDicht(!P.dicht); }

  setInterval(() => { if (P.aan) { const nu = Date.now(); for (const s of stemmen.values()) if (s.an) { s.an.getByteTimeDomainData(s.data); let m = 0; for (const v of s.data) m = Math.max(m, Math.abs(v - 128)); if (m > 10) s.tot = nu + 500; } } teken(); }, 250);
  document.addEventListener('visibilitychange', () => P.achtergrond(document.hidden)); addEventListener('pagehide', stop);
  const api = { praat: P, begin, stop, ev(e) { if (kind()) return; if (e.type === 'connected') { was = true; P.erbij(e.id); } else if (e.type === 'disconnected') P.eraf(e.id); else if (e.type === 'stopped' || e.type === 'hosting' && was && !NET.isConnected()) { was = false; P.wis(); } else if (e.type === 'message') { let m; try { m = JSON.parse(e.data); } catch (f) { return; } P.bericht(e.id, m); } teken(); } };
  root.W2Praten = api; teken();
})(typeof window !== 'undefined' ? window : globalThis);
