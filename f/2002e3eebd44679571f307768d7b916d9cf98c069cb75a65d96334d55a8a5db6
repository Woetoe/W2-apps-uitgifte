// slangen: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.SLANGEN;
const app = document.getElementById('app');
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const S = Object.assign({ sound: true, vibrate: true }, store.get('sk-settings', {}));
const saveS = () => store.set('sk-settings', S);
const V = Object.assign({ max: 1, sterren: {} }, store.get('sk-voortgang', {}));
const saveV = () => store.set('sk-voortgang', V);
const C = 10;   // celgrootte in het plaatje

let view = 'home', L = null, P = null, sheet = null, hintId = -1, tip = '';
let gid = '';   // id van deze poging (voor de kasteelpunten: hetzelfde potje telt één keer)
/** Vanaf dit level telt een gehaald level dubbel voor de kasteelpunten. */
const MOEILIJK_VANAF = 30;
const anims = new Map();   // slang-id → lopende animatie

// ------------------------------------------------------------------ geluid
let ac = null;
function tone(f, d, type, vol, delay, slide) {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) { /* geluid kan niet: niet erg */ }
}
function sSis() {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const n = ac.sampleRate * 0.28, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'highpass'; f.frequency.value = 3500; g.gain.value = 0.09;
    src.buffer = buf; src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
  } catch (e) { /* geluid kan niet: niet erg */ }
}
const sHap = () => { tone(420, 0.07, 'triangle', 0.09, 0, 820); };
const sBots = () => { tone(150, 0.2, 'sawtooth', 0.07, 0, 90); };
const sWin = () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, i * 0.09)); };
function buzz(p) { if (S.vibrate && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } }
function toast(t, ms) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), ms || 1800); }

// ------------------------------------------------------------------ uiterlijk van de slangen
const VELLEN = {
  muis: { lijf: '#e98a2a', streep: '#ffd04a', kop: '#d1741c', naam: 'muizenslang' },
  kikker: { lijf: '#3fae4f', streep: '#1f6e2c', kop: '#2f9a40', naam: 'kikkerslang' },
  ei: [{ lijf: '#e84a8a', streep: '#ffb3d0', kop: '#cf3576' }, { lijf: '#4a8fe8', streep: '#b3d4ff', kop: '#3576cf' }, { lijf: '#a35ae8', streep: '#dcb8ff', kop: '#8a43cf' }, { lijf: '#e8c84a', streep: '#fff1b0', kop: '#cfae35' }]
};
const vel = s => s.eet === 'ei' ? VELLEN.ei[s.kleur % 4] : VELLEN[s.eet];
const xy = j => [(j % L.w) * C + C / 2, Math.floor(j / L.w) * C + C / 2];

/** Punten van staart naar kop, plus de weg naar buiten (tot de staart ook buiten is). */
function route(s) {
  const lijf = s.c.slice().reverse().map(xy);
  const d = E.RICHTING[E.richting(L, s)], kop = lijf[lijf.length - 1];
  const uit = [];
  const n = E.uitweg(L, s).length + s.c.length + 2;
  for (let k = 1; k <= n; k++) uit.push([kop[0] + d[0] * C * k, kop[1] + d[1] * C * k]);
  return { lijf, uit, d, alle: lijf.concat(uit) };
}
/** Stuk van de route vanaf positie t (in cellen) met lengte n cellen. */
function stuk(alle, t, n) {
  const pt = u => { const i = Math.max(0, Math.min(alle.length - 1, Math.floor(u))), f = Math.max(0, Math.min(1, u - i)), a = alle[i], b = alle[Math.min(alle.length - 1, i + 1)]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const uit = [pt(t)];
  for (let i = Math.floor(t) + 1; i < t + n - 1; i++) uit.push(alle[i]);
  uit.push(pt(t + n - 1));
  return uit;
}
const pad = pts => 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L');
function kopSVG(p, d, v, au) {
  const [x, y] = p, [dx, dy] = d, px = -dy, py = dx;
  const ex = (s) => [x + dx * 1.3 + px * 1.6 * s, y + dy * 1.3 + py * 1.6 * s];
  const [e1x, e1y] = ex(1), [e2x, e2y] = ex(-1);
  const tx = x + dx * 4.6, ty = y + dy * 4.6;
  return `<path d="M${tx} ${ty}l${dx * 1.6 + px * 0.8} ${dy * 1.6 + py * 0.8}M${tx} ${ty}l${dx * 1.6 - px * 0.8} ${dy * 1.6 - py * 0.8}M${x + dx * 3.4} ${y + dy * 3.4}L${tx} ${ty}" stroke="#ff3355" stroke-width=".55" stroke-linecap="round" fill="none"/>
    <ellipse cx="${x + dx * 0.9}" cy="${y + dy * 0.9}" rx="${dx ? 4.1 : 3.6}" ry="${dy ? 4.1 : 3.6}" fill="${au ? '#ff5a4a' : v.kop}"/>
    <circle cx="${e1x}" cy="${e1y}" r="1.25" fill="#fff"/><circle cx="${e2x}" cy="${e2y}" r="1.25" fill="#fff"/>
    <circle cx="${e1x + dx * 0.35}" cy="${e1y + dy * 0.35}" r=".65" fill="#111"/><circle cx="${e2x + dx * 0.35}" cy="${e2y + dy * 0.35}" r=".65" fill="#111"/>`;
}
function slangSVG(s, pts, d, extraCls) {
  const v = vel(s), dpad = pad(pts), au = extraCls && extraCls.includes('au');
  const patroon = s.eet === 'kikker' ? `<path d="${dpad}" stroke="${v.streep}" stroke-width="2.4" stroke-dasharray="1.6 2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".9"/>`
    : `<path d="${dpad}" stroke="${v.streep}" stroke-width="6.2" stroke-dasharray="1.3 3.2" stroke-linejoin="round" fill="none" opacity=".85"/>`;
  return `<g class="slang ${extraCls || ''}" data-s="${s.id}">
    <path class="lijf" d="${dpad}" stroke="${v.lijf}" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    ${patroon}
    ${kopSVG(pts[pts.length - 1], d, v, au)}
    <path class="hit" d="${dpad}"/></g>`;
}
function etenSVG(e, k) {
  const [x, y] = xy(e.i);
  return `<text class="eten${e.op ? ' op' : ''}" data-e="${k}" x="${x}" y="${y + 2.6}" font-size="7.4" text-anchor="middle">${E.ETEN[e.t]}</text>`;
}
function bordSVG() {
  const th = E.THEMAS.find(t => t.id === L.thema) || E.THEMAS[0];
  let cellen = '';
  for (let j = 0; j < L.m.length; j++) if (L.m[j]) { const [x, y] = xy(j); cellen += `<rect class="cel" x="${x - C / 2 + 0.4}" y="${y - C / 2 + 0.4}" width="${C - 0.8}" height="${C - 0.8}" rx="2"/>`; }
  const eten = P.eten.map((e, k) => e.op ? '' : etenSVG(e, k)).join('');
  const slangen = L.slangen.map(s => P.weg[s.id] || anims.has(s.id) ? '' : slangSVG(s, route(s).lijf, E.RICHTING[E.richting(L, s)], s.id === hintId ? 'hint' : '')).join('');
  return `<svg viewBox="0 0 ${L.w * C} ${L.h * C}" aria-label="Snakemunch" data-th="${th.id}">
    <defs><clipPath id="kuilclip"><rect x="-4" y="-4" width="${L.w * C + 8}" height="${L.h * C + 8}" rx="6"/></clipPath></defs>
    <g>${cellen}</g><g id="eten">${eten}</g><g id="slangen" clip-path="url(#kuilclip)">${slangen}</g><g id="anim" clip-path="url(#kuilclip)"></g></svg>`;
}

// ------------------------------------------------------------------ spel
function bewaar() {
  if (!L || !P) return;
  store.set('sk-spel', { n: L.n, gid, weg: P.weg, op: P.eten.map(e => e.op), fouten: P.fouten, hints: P.hints, gegeten: P.gegeten, klaar: P.klaar, dood: P.dood });
}
function laad(n, verder) {
  L = E.maak(n); P = E.start(L); hintId = -1; tip = ''; anims.clear();
  const g = verder && store.get('sk-spel', null);
  gid = nieuwGid();
  if (g && g.n === n && g.weg && g.weg.length === L.slangen.length && !g.klaar && !g.dood) {
    if (/^[a-z0-9]{8,24}$/.test(g.gid || '')) gid = g.gid;
    P.weg = g.weg; g.op.forEach((o, k) => { if (P.eten[k]) P.eten[k].op = o; }); P.fouten = g.fouten; P.hints = g.hints; P.gegeten = g.gegeten;
  }
  view = 'game'; sheet = null;
  bewaar(); render();
}
function nieuwGid() { return window.W2Potje ? W2Potje.nieuwId() : 's' + Date.now().toString(36); }
function themaKleuren() {
  const th = L ? (E.THEMAS.find(t => t.id === L.thema) || E.THEMAS[0]) : E.THEMAS[0];
  const r = document.documentElement.style;
  r.setProperty('--bg', th.bg); r.setProperty('--grond', th.grond); r.setProperty('--lijn', th.lijn);
}
function tik(id) {
  if (!P || P.klaar || P.dood || P.weg[id] || anims.has(id)) return;
  const s = L.slangen[id], res = E.kruip(P, id);
  if (res.ongeldig) return;
  if (hintId === id) hintId = -1;
  const g = document.querySelector(`.slang[data-s="${id}"]`); if (g) g.remove();
  if (res.ok) { sSis(); buzz(10); }
  else botsMelding(s, res);
  animeer(s, res);
  bewaar();
  updateStat();
  naKruip();
}
function botsMelding(s, res) {
  sBots(); buzz([30, 30, 60]);
  if (res.botst === 'eten') { const t = P.eten[res.met].t; toast(`Een ${vel(s).naam || 'slang'} lust geen ${t === 'muis' ? 'muizen 🐭' : 'kikkers 🐸'}!`, 2200); }
  tip = '';
}
/** Na het kruipen: alles weg (klaar) of vastgelopen (dood). */
function naKruip() {
  if (P.klaar) setTimeout(() => { klaar(); }, 650);
  else if (P.dood) setTimeout(() => { sheet = 'dood'; render(); }, 700);
}
/** Hoe ver de slang is na dt ms: vooruit tot het eind, of bij een botsing heen en dan weer terug. */
function kruipStand(ok, tot, snel, dt) {
  if (ok) return Math.min(tot, dt * snel);
  const heen = tot / (snel * 0.8);
  return dt < heen ? dt * snel * 0.8 : Math.max(0, tot - (dt - heen) * snel * 0.6);
}
/** Eten dat de slang onderweg al bereikt heeft, opeten. */
function hapOnderweg(etenOpWeg, t) {
  for (const x of etenOpWeg) if (!x.klaar && t >= x.k) { x.klaar = true; const el = document.querySelector(`.eten[data-e="${x.e}"]`); if (el) el.classList.add('op'); sHap(); }
}
function animeer(s, res) {
  const R = route(s), laag = document.getElementById('anim');
  if (!laag) return;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  laag.appendChild(g);
  const lijfLen = R.lijf.length;
  const uitweg = E.uitweg(L, s);
  const etenOpWeg = res.eet ? res.eet.map(e => ({ e, k: uitweg.indexOf(P.eten[e].i) + 1 })) : [];
  const snel = 0.024;   // cellen per ms
  const tot = res.ok ? R.uit.length : res.stap + 0.35;
  const t0 = performance.now();
  anims.set(s.id, true);
  const teken = (t, au) => { g.innerHTML = slangSVG(s, stuk(R.alle, t, lijfLen), R.d, au ? 'au' : ''); };
  function frame(now) {
    const dt = now - t0;
    const t = kruipStand(res.ok, tot, snel, dt);
    teken(t, !res.ok && dt > tot / (snel * 0.8) - 60);
    hapOnderweg(etenOpWeg, t);
    const klaarHeen = res.ok ? t >= tot : (dt > tot / (snel * 0.8) && t <= 0);
    if (!klaarHeen) requestAnimationFrame(frame);
    else { g.remove(); anims.delete(s.id); if (!res.ok) render(); }
  }
  teken(0);
  requestAnimationFrame(frame);
}
function klaar() {
  const st = E.sterren(P);
  if (st > (V.sterren[L.n] || 0)) V.sterren[L.n] = st;
  if (L.n + 1 > V.max) V.max = L.n + 1;
  saveV(); sWin(); buzz([40, 50, 40, 50, 120]);
  // kasteelpunten: alleen een gehaald level telt (vastlopen niet); elke poging één keer
  if (window.W2Potje) W2Potje.klaar('slangen', 'w', { id: gid, moeilijk: L.n >= MOEILIJK_VANAF });
  sheet = 'klaar'; render();
}
function updateStat() {
  const el = document.getElementById('stat'); if (el) el.innerHTML = statHTML();
}
function statHTML() {
  const harten = Array.from({ length: P.levens }, (_, i) => `<span class="${i < P.levens - P.fouten ? '' : 'uit'}">❤️</span>`).join('');
  const over = L.slangen.length - P.weg.filter(Boolean).length;
  return `<span class="hearts" aria-label="${P.levens - P.fouten} levens">${harten}</span><span class="eet"><span>🐍 ${over}</span>${P.gegeten.ei ? `<span>🥚 ${P.gegeten.ei}</span>` : ''}${P.gegeten.muis ? `<span>🐭 ${P.gegeten.muis}</span>` : ''}${P.gegeten.kikker ? `<span>🐸 ${P.gegeten.kikker}</span>` : ''}</span>`;
}

// ------------------------------------------------------------------ schermen
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>'
};
const sterHTML = n => '★'.repeat(n) + `<i>${'★'.repeat(3 - n)}</i>`;
function vHome() {
  L = null; themaKleuren();
  const totaal = Object.values(V.sterren).reduce((a, b) => a + b, 0);
  const tot = Math.max(V.max, 1), lijst = [];
  for (let n = Math.max(1, tot - 24); n <= tot + 4; n++) lijst.push(n);
  const g = store.get('sk-spel', null), bezig = g && g.n === V.max && !g.klaar && !g.dood && g.weg && g.weg.some(Boolean);
  const th = E.instelling(V.max).thema;
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Snake&shy;munch</h1><p class="muted" style="margin-top:8px">Tik een slang en hij kruipt de kuil uit. Als de weg vrij is…</p></div>
      <svg viewBox="0 0 110 110" aria-hidden="true"><rect width="110" height="110" rx="24" fill="#173d26"/>
        <path d="M18 88 L18 60 L46 60 L46 34 L76 34" stroke="#3fae4f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M18 88 L18 60 L46 60 L46 34 L76 34" stroke="#1f6e2c" stroke-width="5" stroke-dasharray="3 5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <ellipse cx="80" cy="34" rx="9" ry="8" fill="#2f9a40"/><circle cx="82" cy="30" r="2.6" fill="#fff"/><circle cx="82" cy="38" r="2.6" fill="#fff"/><circle cx="83" cy="30" r="1.3" fill="#111"/><circle cx="83" cy="38" r="1.3" fill="#111"/>
        <path d="M89 34h7l3-3M96 34l3 3" stroke="#ff3355" stroke-width="1.6" stroke-linecap="round" fill="none"/>
        <text x="88" y="84" font-size="18" text-anchor="middle">🐸</text><text x="62" y="96" font-size="14" text-anchor="middle">🥚</text></svg></div>
    <button class="big" data-a="speel" data-n="${V.max}"><span><b>${bezig ? 'Verder met level ' + V.max : 'Level ' + V.max}</b><span>${esc(th.naam)} · ★ ${totaal} verzameld</span></span><i>🐍</i></button>
    <div class="legend"><span><i style="background:#e98a2a"></i>muizenslang eet 🐭</span><span><i style="background:#3fae4f"></i>kikkerslang eet 🐸</span><span>🥚 lust iedereen</span></div>
    <h2 style="font-size:20px;margin-top:6px">Levels</h2>
    <div class="levels">${lijst.map(n => {
      const open = n <= V.max, st = V.sterren[n] || 0;
      return `<button class="lv${n === V.max ? ' nu' : ''}${open ? '' : ' dicht'}" data-a="${open ? 'speel' : 'dicht'}" data-n="${n}">${n}<small>${open && st ? sterHTML(st) : open ? '' : '🔒'}</small></button>`;
    }).join('')}</div>
    <button class="btn quiet" data-a="rules">Hoe werkt het?</button></div>`;
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function vGame() {
  themaKleuren();
  const th = E.THEMAS.find(t => t.id === L.thema) || E.THEMAS[0];
  const soorten = L.slangen.some(s => s.eet !== 'ei');
  return `<div class="wrap">
    <div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>Level ${L.n}</b><small>${esc(th.naam)}${V.sterren[L.n] ? ' · beste ' + '★'.repeat(V.sterren[L.n]) : ''}</small></div><button class="iconbtn" data-a="rules" aria-label="Uitleg">?</button></div>
    <div class="stat" id="stat">${statHTML()}</div>
    <div class="kuil" id="kuil">${bordSVG()}</div>
    ${soorten ? '<div class="legend"><span><i style="background:#e98a2a"></i>eet 🐭</span><span><i style="background:#3fae4f"></i>eet 🐸</span><span>🥚 iedereen</span></div>' : ''}
    <div class="tip" id="tip">${esc(tip || (L.n === 1 && !P.zetten ? 'Tik op een slang. Hij kruipt rechtdoor de kant op waar zijn kop wijst.' : ''))}</div>
    <div class="acts"><button class="btn quiet" data-a="hint">💡 Hint${P.hints ? '' : ' (max ★★)'}</button><button class="btn quiet" data-a="opnieuw">↻ Opnieuw</button></div>
  </div>`;
}
function sheetHTML() {
  if (sheet === 'klaar') {
    const st = E.sterren(P);
    return `<div class="result"><h2>Kuil leeg!</h2><div class="bigstars">${sterHTML(st)}</div>
      <p class="muted">${P.fouten ? P.fouten + (P.fouten === 1 ? ' keer' : ' keer') + ' gebotst' : 'Geen enkele botsing'}${P.hints ? ' · hint gebruikt' : ''}${P.gegeten.ei + P.gegeten.muis + P.gegeten.kikker ? ' · opgegeten: ' + ['ei', 'muis', 'kikker'].filter(t => P.gegeten[t]).map(t => E.ETEN[t] + ' ' + P.gegeten[t]).join(' ') : ''}</p></div>
      <div class="list"><button class="btn" data-a="speel" data-n="${L.n + 1}">Level ${L.n + 1} →</button><button class="btn quiet" data-a="opnieuw">Nog eens${st < 3 ? ' voor ★★★' : ''}</button><button class="btn quiet" data-a="home">Naar de levels</button></div>`;
  }
  if (sheet === 'dood') {
    return `<div class="result"><h2>Au!</h2><p class="muted">Drie keer gebotst. Kijk goed waar elke kop naartoe wijst, en wat er in de weg ligt.</p></div>
      <div class="list"><button class="btn" data-a="opnieuw">Opnieuw</button><button class="btn quiet" data-a="home">Naar de levels</button></div>`;
  }
  if (sheet === 'settings') {
    return `<div class="sheet-head"><h2>Instellingen</h2><button class="btn quiet sm" data-a="close">Klaar</button></div>
      <div class="row"><b>Geluid</b><button class="toggle" data-a="tog" data-k="sound" aria-pressed="${!!S.sound}" aria-label="Geluid"></button></div>
      <div class="row"><b>Trillen</b><button class="toggle" data-a="tog" data-k="vibrate" aria-pressed="${!!S.vibrate}" aria-label="Trillen"></button></div>`;
  }
  if (sheet === 'rules') {
    return `<div class="sheet-head"><h2>Hoe werkt het?</h2><button class="btn quiet sm" data-a="close">Sluiten</button></div><div class="rules">
      <p><b>Doel:</b> krijg alle slangen de kuil uit.</p>
      <p><b>Tik op een slang:</b> hij kruipt rechtdoor in de richting waar zijn kop naar wijst, en zijn lijf volgt. Ligt er niets in de weg, dan is hij weg.</p>
      <p><b>Botsen:</b> ligt er een andere slang in de weg, dan schiet hij terug en kost het een hartje ❤️. Drie keer botsen = opnieuw.</p>
      <p><b>Eten:</b> onderweg eet een slang op wat hij lust. 🥚 Eieren lust iedereen. De oranje gestreepte <b>muizenslang</b> eet 🐭 muizen, de groene <b>kikkerslang</b> eet 🐸 kikkers. Een muis voor een kikkerslang (of een kikker voor een muizenslang) blokkeert de weg, net als een slang. Laat dus eerst de juiste slang dat hapje opeten!</p>
      <p><b>Sterren:</b> ★★★ zonder botsen, elke botsing kost een ster. Met een hint haal je hoogstens ★★.</p>
      <p><b>Levels:</b> ze worden steeds groter, met andere vormen en terrariums. Er komen er eindeloos bij.</p>
      ${window.W2Potje ? `<p><b>Kasteelpunten:</b> elk gehaald level telt mee voor Royal Lounge Castle, vanaf level ${MOEILIJK_VANAF} dubbel. Vastlopen levert niets op.</p>` : ''}
      <p class="muted" style="font-size:13px">Een eigen versie van de pijltjespuzzels zoals Point Out, met slangen in plaats van pijlen.</p></div>`;
  }
  return '';
}
function render() {
  let html = view === 'game' && L ? vGame() : vHome();
  if (sheet) html += `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${sheetHTML()}</div></div>`;
  app.innerHTML = html;
}

app.addEventListener('pointerdown', e => {
  const g = e.target.closest('.slang');
  if (!g || view !== 'game' || sheet) return;
  e.preventDefault();
  tik(+g.dataset.s);
});
/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { view = 'home'; sheet = null; },
  speel({ el }) { const n = +el.dataset.n; if (n > V.max) return []; laad(n, n === V.max); return []; },
  dicht() { toast('Haal eerst level ' + V.max); return []; },
  opnieuw() { store.set('sk-spel', null); laad(L.n, false); return []; },
  hint() {
    if (!P || P.klaar || P.dood) return [];
    const h = E.hint(P);
    if (h < 0) return [];
    if (!P.hints) toast('Hint: deze slang kan er veilig uit (max ★★)');
    P.hints++;
    hintId = h;
    bewaar();
    render();
    return [];
  },
  settings() { sheet = 'settings'; },
  rules() { sheet = 'rules'; },
  close() { sheet = null; },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); }
};

app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const a = el.dataset.a;
  if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; if (sheet === 'klaar' || sheet === 'dood') return; sheet = null; render(); return; }
  const knopUit = window.W2Spel.knop(KNOP, a, { el });
  if (knopUit) return knopUit[0];
  render();
});
window.__w2back = function () {
  if (sheet) { sheet = null; render(); return true; }
  if (view !== 'home') { view = 'home'; render(); return true; }
  return false;
};
render();
})();
