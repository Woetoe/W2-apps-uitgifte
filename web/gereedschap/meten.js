// gereedschap: hulpjes met de sensoren, camera, microfoon en zaklamp van de telefoon, plus QR-codes.
'use strict';
const isIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/** iPhone wil toestemming voor de bewegingssensor, en alleen na een tik. */
async function sensorMag(E) {
  if (!E || typeof E.requestPermission !== 'function') return !!E;
  try { return (await E.requestPermission()) === 'granted'; } catch (e) { return false; }
}
/** Sensorhulpje starten: op de iPhone eerst een knop. Geen gegevens binnen 2,5 s = geen sensor. start() geeft stop() terug en roept leeft() aan. */
function metSensor(host, E, start, wat) {
  let stop = null, id = 0, leeft = false;
  const geen = () => { host.innerHTML = `<div class="empty"><b>Geen ${wat} gevonden</b>Dit apparaat geeft daar geen gegevens over. Op een laptop is dat gewoon.</div>`; };
  const gaan = () => { host.innerHTML = '<div class="empty">Even kijken…</div>'; stop = start(() => { if (!leeft) { leeft = true; clearTimeout(id); } }); id = setTimeout(() => { if (!leeft) { if (stop) stop(); stop = null; geen(); } }, 2500); };
  // Nieuwe Chrome kent requestPermission ook, maar geeft de sensor gewoon; alleen de iPhone wil eerst een tik.
  if (isIphone && E && typeof E.requestPermission === 'function') {
    host.innerHTML = '<button class="btn wide" type="button" data-mag>Aanzetten</button><p class="muted small mid" style="margin:0">Je iPhone vraagt daarna om toestemming.</p>';
    $('[data-mag]', host).onclick = async () => ((await sensorMag(E)) ? gaan() : toast('Zonder toestemming werkt dit niet.'));
  } else if (E) gaan(); else geen();
  return () => { clearTimeout(id); if (stop) stop(); };
}
/** Camera achterop in een video-element. Geeft { track, stop, licht(aan) }. */
async function camera(video) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('geen');
  const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  video.setAttribute('playsinline', ''); video.muted = true; video.srcObject = s; await video.play().catch(() => {});
  const track = s.getVideoTracks()[0];
  return { track, stop: () => s.getTracks().forEach(t => t.stop()), licht: async aan => { try { await track.applyConstraints({ advanced: [{ torch: aan }] }); return !!(track.getSettings && track.getSettings().torch === aan); } catch (e) { return false; } } };
}

// ---------------------------------------------------------------- kompas
GS.kompas = { naam: 'Kompas', groep: 'Meten', pad: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', open(host) {
  const E = window.DeviceOrientationEvent, soort = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  /** Richting waar de bovenkant van de telefoon heen wijst, ook als je hem een beetje schuin houdt. */
  function richting(e) {
    if (typeof e.webkitCompassHeading === 'number') return e.webkitCompassHeading;
    if (e.alpha == null || (soort === 'deviceorientation' && !e.absolute)) return null;
    const r = Math.PI / 180, a = e.alpha * r, b = (e.beta || 0) * r, g = (e.gamma || 0) * r;
    if (Math.abs(e.beta || 0) < 45) return (360 - e.alpha) % 360;
    const x = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g), y = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
    return (Math.atan2(x, y) / r + 360) % 360;
  }
  const streep = i => { const g = i * 6, l = i % 15 ? (i % 5 ? 5 : 9) : 14; return `<path d="M0-${92}V-${92 - l}" stroke="currentColor" stroke-width="${i % 5 ? 1 : 2}" transform="rotate(${g})"/>`; };
  return metSensor(host, E, leeft => {
    let nu = null, stand = 0, getekend = false;
    const hoor = e => { const r = richting(e); if (r == null) return; leeft(); if (nu == null) { nu = r; stand = -r; } nu = (nu + R.draai(nu, r) * .25 + 360) % 360; };
    window.addEventListener(soort, hoor);
    const stop = elkeTik(() => {
      if (nu == null) return;
      if (!getekend) {
        getekend = true;
        host.innerHTML = `<div><div class="mega" id="gr"></div><div class="mid" id="st" style="font:800 24px var(--f-display)"></div></div>
          <svg class="roos" viewBox="-100 -104 200 206" aria-hidden="true"><path d="M0-103l6 9h-12z" fill="var(--acc)"/><g id="rs">${Array.from({ length: 60 }, (_, i) => streep(i)).join('')}<path d="M0-64L9 0h-18z" fill="#ff6b5b"/><path d="M0 64L9 0h-18z" fill="var(--muted)"/>${['N', 'O', 'Z', 'W'].map((l, i) => `<text transform="rotate(${i * 90}) translate(0 -68)" text-anchor="middle" font-size="${i ? 13 : 16}" font-weight="800" fill="${i ? 'currentColor' : '#ff6b5b'}" dy="${i ? 2 : -1}">${l}</text>`).join('')}</g><circle r="5" fill="var(--text)"/></svg>
          <p class="muted small mid" style="margin:0">Dit is het magnetische noorden. Klopt het niet? Beweeg je telefoon een paar keer in een acht, uit de buurt van metaal en magneethoesjes.</p>`;
      }
      stand += R.draai(((stand % 360) + 360) % 360, (360 - nu) % 360);
      $('#rs', host).setAttribute('transform', `rotate(${stand.toFixed(1)})`); $('#gr', host).textContent = Math.round(nu) % 360 + '°'; $('#st', host).textContent = R.streek(nu);
    });
    return () => { stop(); window.removeEventListener(soort, hoor); };
  }, 'kompas');
} };

// ---------------------------------------------------------------- waterpas
GS.waterpas = { naam: 'Waterpas', groep: 'Meten', pad: '<rect x="2" y="8" width="20" height="8" rx="4"/><path d="M9.5 8v8M14.5 8v8"/><circle cx="12" cy="12" r="1.4"/>', open(host) {
  const O = opslag('waterpas', { x: 0, y: 0, kant: 0 }); let ijk = O.lees(), w = null, soort = '';
  const stopS = metSensor(host, window.DeviceMotionEvent, leeft => {
    let z = null;
    const hoor = e => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; leeft(); const t = isIphone ? -1 : 1, v = [a.x * t, a.y * t, a.z * t]; z = z ? z.map((q, i) => q + (v[i] - q) * .15) : v; };
    window.addEventListener('devicemotion', hoor);
    const stop = elkeTik(() => {
      if (!z) return;
      w = R.helling(...z); const s = w.plat ? 'plat' : 'kant';
      if (s !== soort) {
        soort = s;
        host.innerHTML = `<div class="mega" id="g"></div><div class="${w.plat ? 'libel' : 'buis'}" id="l"><i></i></div><p class="muted mid" style="margin:0">${w.plat ? 'Leg de telefoon plat neer, of zet hem op zijn kant.' : 'Zet de zijkant van je telefoon tegen wat je wilt meten.'}</p><button class="btn q wide" type="button" data-ijk>Dit is waterpas</button><p class="muted small mid" style="margin:0">Handig als je camera uitsteekt en de telefoon daardoor scheef ligt.</p>`;
      }
      const x = w.x - ijk.x, y = w.y - ijk.y, k = w.kant - ijk.kant, g = w.plat ? Math.hypot(x, y) : Math.abs(k), i = $('#l i', host);
      $('#g', host).textContent = R.nl(Math.round(g * 10) / 10, 1) + '°'; $('#l', host).classList.toggle('goed', g < .4);
      if (w.plat) { const m = Math.min(1, 9 / Math.max(g, .01)); i.style.left = 50 + x * m * 4 + '%'; i.style.top = 50 - y * m * 4 + '%'; } else i.style.left = 50 + R.klem(k * 4, -36, 36) + '%';
    });
    return () => { stop(); window.removeEventListener('devicemotion', hoor); };
  }, 'waterpas');
  host.onclick = e => { if (!e.target.closest('[data-ijk]') || !w) return; ijk = w.plat ? Object.assign({}, ijk, { x: w.x, y: w.y }) : Object.assign({}, ijk, { kant: w.kant }); O.zet(ijk); tril(20); toast('Geijkt'); };
  return stopS;
} };

// ---------------------------------------------------------------- geluidsmeter
GS.geluid = { naam: 'Geluidsmeter', groep: 'Meten', pad: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3"/>', open(host) {
  const O = opslag('geluid', { ijk: 0 }); let s = O.lees(), stream = null, stop = null, weg = false, ac = null, max = 0, som = 0, n = 0;
  const WAT = [[35, 'Stil, zoals een bibliotheek'], [50, 'Rustig, zoals een huiskamer'], [65, 'Gewoon praten'], [80, 'Druk, zoals een vol restaurant'], [95, 'Hard: lang blijven is slecht voor je oren'], [999, 'Heel hard: doe oordoppen in']];
  async function begin() {
    try {
      if (!navigator.mediaDevices) throw new Error('geen');
      const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (weg) { st.getTracks().forEach(t => t.stop()); return; }
      stream = st;
    } catch (e) { if (!weg) { host.innerHTML = `<div class="empty"><b>Geen geluid</b>${esc(foutTekst(e, 'microfoon'))}</div>`; } return; }
    ac = geluid.klaar(); const an = ac.createAnalyser(); an.fftSize = 2048; const bron = ac.createMediaStreamSource(stream), buf = new Float32Array(an.fftSize); bron.connect(an);
    host.innerHTML = `<div><div class="mega" id="db">–</div><div class="muted mid">decibel, ongeveer</div></div><div class="meter"><i id="m"></i></div><div class="mid" id="w" style="min-height:24px"></div><div class="grid2"><div class="card mid">Gemiddeld<div id="gem" style="font:800 30px var(--f-display)">–</div></div><div class="card mid">Hoogste<div id="max" style="font:800 30px var(--f-display)">–</div></div></div>
      <button class="btn q wide" type="button" data-op>Opnieuw meten</button><label class="f">Bijstellen <input type="range" id="ijk" min="-25" max="25" value="${s.ijk}"></label><p class="muted small" style="margin:0">Elke telefoon hoort anders. Heb je een echte meter, schuif dan tot de getallen gelijk zijn. Er wordt niets opgenomen.</p>`;
    let glad = 0, laatst = 0; W2.awake(true);
    const lus = elkeTik(nu => {
      an.getFloatTimeDomainData(buf); let q = 0; for (const v of buf) q += v * v;
      const db = R.decibel(Math.sqrt(q / buf.length), s.ijk); glad = glad ? glad + (db - glad) * .18 : db; max = Math.max(max, glad); som += glad; n++;
      if (nu - laatst < 120) return; laatst = nu;
      $('#db', host).textContent = Math.round(glad); $('#m', host).style.width = (glad - 20) / 1.1 + '%'; $('#gem', host).textContent = Math.round(som / n); $('#max', host).textContent = Math.round(max); $('#w', host).textContent = WAT.find(x => glad < x[0])[1];
    });
    stop = () => { lus(); bron.disconnect(); stream.getTracks().forEach(t => t.stop()); W2.awake(false); };
  }
  host.innerHTML = '<div class="empty">Even luisteren…</div>'; begin();
  const nul = () => { max = som = n = 0; };
  host.oninput = e => { if (e.target.id === 'ijk') { s.ijk = +e.target.value; O.zet(s); nul(); } };
  host.onclick = e => { if (e.target.closest('[data-op]')) nul(); };
  return () => { weg = true; if (stop) stop(); };
} };

// ---------------------------------------------------------------- zaklamp met SOS
GS.zaklamp = { naam: 'Zaklamp', groep: 'Meten', pad: '<path d="M8 3h8l-1.5 6v11a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V9zM8.3 6h7.4M12 12v2"/>', open(host) {
  let stand = 'uit', id = 0, cam = null, vol = null;
  /** Lampje van de telefoon: via de app, of via de camera in de browser. false = geen lampje. */
  async function lamp(aan) {
    if (W2.toestel.kan()) return W2.toestel.lamp(aan);
    if (!cam) { if (!aan) return true; try { cam = await camera(document.createElement('video')); } catch (e) { return false; } }
    return cam.licht(aan);
  }
  const scherm = () => { host.innerHTML = `<button class="btn wide" type="button" data-a="aan" style="min-height:170px;font-size:24px;${stand === 'aan' ? 'background:#fff;color:#14161f' : ''}">${stand === 'aan' ? 'Lamp uit' : 'Lamp aan'}</button><button class="btn ${stand === 'sos' ? '' : 'q'} wide" type="button" data-a="sos">${stand === 'sos' ? 'SOS stoppen' : 'SOS seinen'}</button><button class="btn q wide" type="button" data-a="wit">Wit scherm</button><p class="muted small mid" style="margin:0">SOS knippert drie keer kort, drie keer lang, drie keer kort. In nood bel je 112.</p>`; };
  async function uit() { clearTimeout(id); id = 0; stand = 'uit'; await lamp(false); }
  async function sos() {
    const l = R.sos(220); let i = 0; stand = 'sos';
    if (!(await lamp(true))) { stand = 'uit'; witAan(true); return; }
    const stap = () => { if (stand !== 'sos') return; const [aan, ms] = l[i++ % l.length]; lamp(aan); id = setTimeout(stap, ms); };
    stap();
  }
  function witAan(knipper) {
    vol = document.createElement('div'); vol.className = 'vol licht'; vol.innerHTML = '<button class="btn q" type="button">Sluiten</button>'; document.body.appendChild(vol); W2.helder(true); W2.awake(true);
    const l = R.sos(220); let i = 0; const stap = () => { const [aan, ms] = l[i++ % l.length]; vol.classList.toggle('uit', !aan); id = setTimeout(stap, ms); };
    if (knipper) { toast('Geen lampje gevonden: het scherm seint.'); stap(); }
    vol.querySelector('button').onclick = witUit;
  }
  function witUit() { clearTimeout(id); if (vol) vol.remove(); vol = null; W2.helder(false); W2.awake(false); }
  host.onclick = async e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    const w = a.dataset.a, was = stand; await uit();
    if (w === 'wit') witAan(false);
    else if (w === 'sos' && was !== 'sos') await sos();
    else if (w === 'aan' && was !== 'aan') { if (await lamp(true)) stand = 'aan'; else { toast('Geen lampje gevonden: het scherm geeft licht.'); witAan(false); } }
    scherm();
  };
  scherm();
  return Object.assign(() => { uit().then(() => { if (cam) cam.stop(); cam = null; }); witUit(); }, { terug: () => { if (!vol) return false; witUit(); return true; } });
} };

// ---------------------------------------------------------------- snelheidsmeter
GS.snelheid = { naam: 'Snelheidsmeter', groep: 'Meten', pad: '<path d="M4 18a9 9 0 1 1 16 0M12 14l4-5"/><circle cx="12" cy="14" r="1.3"/>', open(host) {
  const O = opslag('snelheid', { e: 'kmh' }), s = O.lees(), EH = { kmh: ['km/u', 3.6], kn: ['knopen', 3600 / 1852], ms: ['m/s', 1] }; let max = 0, v = null, vorig = null, fout = '', nauw = 0;
  function scherm() {
    const f = EH[s.e][1];
    host.innerHTML = fout ? `<div class="empty"><b>Geen snelheid</b>${esc(fout)}</div>` : `<div><div class="mega" style="padding-top:20px">${v == null ? '–' : R.nl(v * f, v * f < 10 ? 1 : 0)}</div><div class="muted mid">${EH[s.e][0]}</div></div>${kiesChips('e', [['kmh', 'km/u'], ['kn', 'Knopen'], ['ms', 'm/s']], s.e)}<div class="card mid">Hoogste: <b>${R.nl(max * f, 1)} ${EH[s.e][0]}</b></div><p class="muted small mid" style="margin:0">${v == null ? 'Wachten op gps. Buiten of bij een raam gaat het sneller.' : `Je plek is bekend op ${Math.round(nauw)} meter.`}</p><button class="btn q wide" type="button" data-nul>Hoogste op nul</button>`;
  }
  const meters = (a, b) => { const r = Math.PI / 180, x = (b.longitude - a.longitude) * r * Math.cos((a.latitude + b.latitude) / 2 * r), y = (b.latitude - a.latitude) * r; return Math.hypot(x, y) * 6371000; };
  let id = null; scherm(); W2.awake(true);
  if (navigator.geolocation) id = navigator.geolocation.watchPosition(p => {
    const c = p.coords; nauw = c.accuracy; fout = '';
    if (typeof c.speed === 'number' && c.speed >= 0) v = c.speed;
    else if (vorig && p.timestamp - vorig.t > 900) v = c.accuracy < 40 ? meters(vorig.c, c) / ((p.timestamp - vorig.t) / 1000) : v;
    if (v == null || v < .4) v = 0;
    if (v != null && c.accuracy < 40) max = Math.max(max, v);
    vorig = { c, t: p.timestamp }; scherm();
  }, e => { if (e.code === 1) { fout = foutTekst(e, 'locatie'); scherm(); } }, { enableHighAccuracy: true, maximumAge: 0, timeout: 60000 });
  else { fout = 'Dit apparaat kent zijn plek niet.'; scherm(); }
  host.onclick = e => { const k = e.target.closest('[data-e]'); if (k) { s.e = k.dataset.e; O.zet(s); } else if (e.target.closest('[data-nul]')) max = 0; else return; scherm(); };
  return () => { if (id != null) navigator.geolocation.clearWatch(id); W2.awake(false); };
} };

// ---------------------------------------------------------------- vergrootglas
GS.loep = { naam: 'Vergrootglas', groep: 'Meten', pad: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M8 10.5h5M10.5 8v5"/>', open(host, sluit) {
  let cam = null, weg = false, licht = false, stil = false;
  const vol = document.createElement('div'); vol.className = 'vol'; vol.innerHTML = `<div class="zoek"><video></video></div><div class="onder"><input type="range" min="1" max="8" step=".1" value="2" aria-label="Vergroten"><div class="btns"><button class="btn q" type="button" data-licht>Licht</button><button class="btn q" type="button" data-stil>Stilzetten</button><button class="btn" type="button" data-dicht>Sluiten</button></div></div>`;
  document.body.appendChild(vol); W2.awake(true);
  const video = vol.querySelector('video'), zoom = z => { video.style.transform = `scale(${z})`; };
  camera(video).then(c => { if (weg) return c.stop(); cam = c; zoom(2); }).catch(e => { if (weg) return; toast(foutTekst(e, 'camera'), 6000); sluit(); });
  vol.querySelector('input').oninput = e => zoom(+e.target.value);
  vol.onclick = async e => {
    if (e.target.closest('[data-dicht]')) sluit();
    else if (e.target.closest('[data-licht]') && cam) { if (await cam.licht(!licht)) licht = !licht; else toast('Het lampje kan hier niet aan.'); }
    else if (e.target.closest('[data-stil]') && cam) { stil = !stil; stil ? video.pause() : video.play(); e.target.textContent = stil ? 'Verder kijken' : 'Stilzetten'; }
  };
  host.innerHTML = '';
  return () => { weg = true; if (cam) cam.stop(); vol.remove(); W2.awake(false); };
} };

// ---------------------------------------------------------------- liniaal
GS.liniaal = { naam: 'Liniaal', groep: 'Meten', pad: '<path d="M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2"/>', open(host) {
  const O = opslag('liniaal', { mm: 5.8, ijk: false }), s = O.lees(); let y = 260, ijken = !s.ijk;
  function scherm() {
    if (ijken) {
      host.innerHTML = `<p style="margin:0">Leg een bankpas of ov-chipkaart rechtop op het scherm en schuif tot het vlak <b>precies even breed</b> is.</p><div class="mid" style="height:340px;overflow:hidden"><div id="pas" style="display:inline-block;height:330px;border-radius:14px;background:var(--acc)"></div></div><input type="range" id="mm" min="3.5" max="9" step=".01" value="${s.mm}" aria-label="Breedte"><button class="btn wide" type="button" data-klaar>Even breed</button>`;
      $('#pas', host).style.width = s.mm * 53.98 + 'px'; return;
    }
    const h = Math.max(300, innerHeight - host.getBoundingClientRect().top - 110), n = Math.floor(h / s.mm); let str = '';
    for (let i = 0; i <= n; i++) str += `<path d="M0 ${(i * s.mm).toFixed(2)}h${i % 10 ? (i % 5 ? 14 : 22) : 32}" stroke="#14161f" stroke-width="${i % 10 ? .8 : 1.4}"/>${i % 10 || !i ? '' : `<text x="38" y="${(i * s.mm + 5).toFixed(1)}" font-size="15" font-weight="700">${i / 10}</text>`}`;
    host.innerHTML = `<div class="lin" id="ln" style="height:${h}px"><svg width="100%" height="${h}" aria-hidden="true">${str}<g id="wijs"><path d="M0 0h2000" stroke="#c2261a" stroke-width="2"/></g></svg><div id="mt" style="position:absolute;right:16px;top:14px;font:800 40px var(--f-display)"></div></div><div class="btns"><button class="btn q" type="button" data-ijk>Opnieuw ijken</button></div>`;
    zet(Math.min(y, h - 20));
  }
  function zet(v) { y = v; $('#wijs', host).setAttribute('transform', `translate(0 ${v})`); $('#mt', host).textContent = R.nl(v / s.mm / 10, 1) + ' cm'; }
  const sleep = e => { const l = e.target.closest && e.target.closest('#ln'); if (!l || (e.type === 'pointermove' && !e.buttons)) return; const r = l.getBoundingClientRect(); zet(R.klem(e.clientY - r.top, 0, r.height)); };
  host.onpointerdown = sleep; host.onpointermove = sleep;
  host.oninput = e => { if (e.target.id === 'mm') { s.mm = +e.target.value; $('#pas', host).style.width = s.mm * 53.98 + 'px'; } };
  host.onclick = e => { if (e.target.closest('[data-klaar]')) { s.ijk = true; O.zet(s); ijken = false; scherm(); } else if (e.target.closest('[data-ijk]')) { ijken = true; scherm(); } };
  scherm();
  return () => { host.onpointerdown = host.onpointermove = null; };
} };

// ---------------------------------------------------------------- QR: wifi, maken, scannen
GS.qr = { naam: 'QR-code', groep: 'Meten', pad: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18v2M17 17h3v3h-3z"/>', open(host) {
  const O = opslag('qr', { tab: 'wifi' }), WF = opslag('wifi', { l: [] }), s = O.lees(), wf = WF.lees(); let tekst = '', hier = '', stop = null, weg = false, toon = '';
  function qrSvg(t) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M'); q.addData(t, 'Byte'); q.make(); const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return `<div class="qr"><svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR-code"><path d="${d}" fill="#000"/></svg></div>`;
  }
  const netwerk = n => wf.l.find(x => x.n === n);
  function scherm() {
    if (stop) { stop(); stop = null; }
    host.innerHTML = `<div class="seg">${[['wifi', 'Wifi'], ['maak', 'Maken'], ['scan', 'Scannen']].map(([k, t]) => `<button type="button" data-tab="${k}" class="${s.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div><div id="in" style="display:flex;flex-direction:column;gap:14px"></div>`;
    ({ wifi: wifi, maak: maak, scan: scan })[s.tab]();
  }
  // wifi: het netwerk waar je op zit staat vanzelf klaar; het wachtwoord typ je één keer (Android geeft dat niet aan apps)
  function wifi() {
    const n = toon || (netwerk(hier) ? hier : ''), x = netwerk(n), h = $('#in', host), rest = wf.l.filter(y => y.n !== n);
    h.innerHTML = `${x ? `<div class="mid"><h2 style="margin:0 0 4px">${esc(x.n)}</h2><span class="muted">${x.n === hier ? 'Hier zit je nu op. ' : ''}Laat je gast dit scannen met de camera.</span></div>${qrSvg(R.wifiTekst(x.n, x.w, x.open ? 'open' : ''))}<div class="btns"><button class="btn q" type="button" data-pas="${esc(x.n)}">Aanpassen</button></div>`
      : `<div class="card acc">${hier ? `Je zit op <b>${esc(hier)}</b>. Typ één keer het wachtwoord, daarna staat de code hier vanzelf klaar.` : 'Maak een code waarmee gasten zonder typen op je wifi komen.'}<button class="btn wide" type="button" data-nieuw style="margin-top:12px">${hier ? 'Wachtwoord invullen' : 'Wifi toevoegen'}</button></div>`}
      ${!hier && W2.toestel.kan() ? '<button class="btn q wide" type="button" data-zoek>Kijk op welke wifi ik zit</button>' : ''}
      ${rest.length ? `<h2>Andere netwerken</h2><div class="list">${rest.map(y => `<button class="row" type="button" data-net="${esc(y.n)}"><span class="grow"><b>${esc(y.n)}</b></span></button>`).join('')}</div>` : ''}${x ? '<button class="btn q wide" type="button" data-nieuw>Ander netwerk toevoegen</button>' : ''}
      <p class="muted small" style="margin:0">Wachtwoorden blijven op deze telefoon.</p>`;
  }
  async function zoekWifi(vragen) {
    const r = await W2.toestel.wifi(vragen); if (weg) return;
    if (r.startsWith('ok:')) { hier = r.slice(3); if (s.tab === 'wifi') scherm(); }
    else if (vragen) toast({ uit: 'Zet je locatie aan. Zonder locatie geeft Android de naam van je wifi niet.', vraag: 'Zonder toestemming voor je locatie geeft Android de naam niet.', geen: 'Je zit nu niet op wifi.' }[r] || 'Dat kan hier niet.', 5000);
  }
  async function wifiBlad(n) {
    const x = netwerk(n) || { n: n || '', w: '' };
    const r = await sheet(netwerk(n) ? 'Wifi aanpassen' : 'Wifi toevoegen', `<label class="f">Naam van het netwerk<input class="in" name="n" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(x.n)}"></label><label class="f">Wachtwoord<input class="in" name="w" maxlength="63" autocomplete="off" autocapitalize="off" spellcheck="false" data-geen-spraak value="${esc(x.w)}"></label><p class="muted small" style="margin:0">Geen wachtwoord? Laat het dan leeg.</p>`,
      [{ label: netwerk(n) ? 'Verwijderen' : 'Annuleren', value: netwerk(n) ? 'weg' : null, kind: netwerk(n) ? 'danger' : 'q' }, { label: 'Bewaren', value: 'ok', check: f => (!f.n.trim() ? 'Vul de naam in.' : f.w && f.w.length < 8 ? 'Een wifi-wachtwoord heeft minstens 8 tekens.' : '') }]).done;
    if (!r.value) return;
    wf.l = wf.l.filter(y => y.n !== n && y.n !== r.form.n.trim());
    if (r.value === 'ok') { toon = r.form.n.trim(); wf.l.unshift({ n: toon, w: r.form.w, open: !r.form.w }); } else toon = '';
    WF.zet(wf); scherm();
  }
  function maak() {
    $('#in', host).innerHTML = `<label class="f">Tekst of link<textarea class="in" id="qt" maxlength="900" placeholder="https://…">${esc(tekst)}</textarea></label><div id="qu"></div>`;
    const doe = () => { try { $('#qu', host).innerHTML = tekst ? qrSvg(tekst) : ''; } catch (e) { $('#qu', host).textContent = 'Deze tekst is te lang voor een QR-code.'; } };
    $('#qt', host).oninput = e => { tekst = e.target.value; doe(); }; doe();
  }
  function scan() {
    const h = $('#in', host); h.innerHTML = '<div class="zoek"><video></video></div><p class="muted mid" style="margin:0">Richt je camera op de code.</p>';
    const video = $('video', h), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let cam = null, uit = false, id = 0;
    stop = () => { uit = true; clearTimeout(id); if (cam) cam.stop(); };
    const kijk = () => {
      if (uit) return;
      const w = video.videoWidth, hh = video.videoHeight;
      if (w) {
        const f = Math.min(1, 720 / Math.max(w, hh)); cv.width = Math.round(w * f); cv.height = Math.round(hh * f); cx.drawImage(video, 0, 0, cv.width, cv.height);
        const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); if (r && r.data) return gevonden(r.data);
      }
      id = setTimeout(kijk, 160);
    };
    camera(video).then(c => { if (uit) return c.stop(); cam = c; kijk(); }).catch(e => { if (!uit) h.innerHTML = `<div class="empty"><b>Geen camera</b>${esc(foutTekst(e, 'camera'))}</div>`; });
  }
  function gevonden(t) {
    if (stop) { stop(); stop = null; } tril(40); geluid.piep(900, .08);
    const x = R.qrLees(t), regel = x.soort === 'wifi' ? `Wifi <b>${esc(x.naam)}</b><br>Wachtwoord: <b style="user-select:text;-webkit-user-select:text">${esc(x.ww || 'geen')}</b>` : `<span style="user-select:text;-webkit-user-select:text">${esc(t)}</span>`;
    $('#in', host).innerHTML = `<div class="card" style="overflow-wrap:anywhere">${x.soort === 'link' ? '<div class="muted small">Deze link staat in de code. Ken je hem niet, open hem dan niet.</div>' : ''}${regel}</div><div class="btns">${x.soort === 'link' ? '<button class="btn" type="button" data-open>Link openen</button>' : ''}<button class="btn q" type="button" data-kop>Kopiëren</button></div><button class="btn q wide" type="button" data-weer>Nog een code scannen</button>`;
    $('#in', host).onclick = async e => {
      if (e.target.closest('[data-open]')) { if (!W2.openLink(x.url)) toast('Openen lukte niet.'); }
      else if (e.target.closest('[data-kop]')) { try { await navigator.clipboard.writeText(x.soort === 'wifi' ? x.ww : t); toast('Gekopieerd'); } catch (f) { toast('Kopiëren lukte niet. Houd de tekst ingedrukt.'); } }
      else if (e.target.closest('[data-weer]')) scherm();
    };
  }
  host.onclick = e => {
    const q = x => e.target.closest(x), t = q('[data-tab]'), n = q('[data-net]'), p = q('[data-pas]');
    if (t) { s.tab = t.dataset.tab; O.zet(s); scherm(); } else if (n) { toon = n.dataset.net; scherm(); } else if (p) wifiBlad(p.dataset.pas);
    else if (q('[data-nieuw]')) wifiBlad(netwerk(hier) || toon ? '' : hier); else if (q('[data-zoek]')) zoekWifi(true);
  };
  scherm(); zoekWifi(false);
  return () => { weg = true; if (stop) stop(); };
} };
