// Eenhoorn kleurboek: het scherm. De leerlijn en de regels staan in engine.js, de tekeningen in platen.js.
'use strict';
const B = window.Kleurboek, { K, INK, PLATEN, ster } = window.KleurPlaten;
const $ = id => document.getElementById(id);
const KEY = 'w2-kleurboek', KLEUREN = Object.keys(K);
const sv = { af: {}, vul: {}, stap: 0, geluid: true };
try { Object.assign(sv, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { W2.stil(e, 'kleurboek lezen'); }
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) { W2.stil(e, 'opslaan'); } };
const plaatId = (s, p) => s + '-' + p;
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
let G = null, gid = '', ac = null;

// ------------------------------------------------------------------ geluid en stem
function toon(f, na = 0, duur = .18, hard = .12, soort = 'sine') {
  if (!sv.geluid) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + na;
    o.type = soort; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.25, t + duur);
    g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + duur);
  } catch (e) { W2.stil(e, 'geluid'); }
}
function zwijg() {
  try {
    if (window.W2Native && W2Native.spreekStop) W2Native.spreekStop();
    else if (window.speechSynthesis) speechSynthesis.cancel();
  } catch (e) { W2.stil(e, 'stem'); }
}
/** Tekst in beeld en hardop: in de app met de stem van Android, anders met die van de browser. */
function zeg(t) {
  $('say').textContent = t;
  if (!sv.geluid) return;
  try {
    if (window.W2Native && W2Native.spreek) { W2Native.spreek(t); return; }
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t), nl = speechSynthesis.getVoices().find(v => /^nl/i.test(v.lang));
    u.lang = 'nl-NL'; u.rate = .9; u.pitch = 1.15;
    if (nl) u.voice = nl;
    speechSynthesis.speak(u);
  } catch (e) { W2.stil(e, 'stem'); }
}

// ------------------------------------------------------------------ tekenen
const RIJEN = { 4: [2, 2], 5: [2, 1, 2] };
function stippen(n, x, y) {
  const rijen = RIJEN[n] || (n < 4 ? [n] : [3, n - 3]);
  return rijen.map((c, j) => Array.from({ length: c }, (_, i) =>
    `<circle cx="${x + (i - (c - 1) / 2) * 11}" cy="${y + (j - (rijen.length - 1) / 2) * (rijen.length > 2 ? 9 : 11)}" r="4.3" fill="${INK}"/>`).join('')).join('');
}
function label(m, x, y, groot) {
  const binnen = m.stip ? `<circle cx="${x}" cy="${y}" r="10" fill="${m.stip}" stroke="${INK}" stroke-width="2.5"/>`
    : m.n ? stippen(m.n, x, y) : `<text x="${x}" y="${y}" font-size="${groot || (m.t.length > 2 ? 17 : 24)}" fill="${INK}">${m.t}</text>`;
  return `<g class="lab">${binnen}</g>`;
}
/** Het teken op elke plek van het vlak ("x,y;x,y"). */
const labels = (r, m) => r[1].split(';').map(s => s.split(',').map(Number)).map(([x, y]) => label(m, x, y)).join('');

/** Een vlak: eerst alle randen, dan alle vulling, zodat losse vormen één geheel worden. spel = om te kleuren (met id en verf). */
function vlak(r, i, g, spel) {
  const [k, , ...d] = r, pad = `<path d="${d.join('"/><path d="')}"/>`, kleur = g ? B.toon(g, i) && K[g.vul[i] || k] : K[k];
  const teken = g && k && !kleur && !g.vrij ? labels(r, B.teken(g, i)) : '';
  const verf = spel && k ? `<clipPath id="cp${i}">${pad}</clipPath><g clip-path="url(#cp${i})" pointer-events="none"><circle class="sp" r="0"/></g>` : '';
  return `<g ${k ? `data-i="${i}"` : 'pointer-events="none"'}${spel ? ` id="r${i}"` : ''}><g stroke="${INK}" stroke-width="8" stroke-linejoin="round">${pad}</g><g class="f" fill="${kleur || '#fff'}">${pad}</g>${verf}<g class="ls">${teken}</g></g>`;
}
const plaat = (p, g, spel) => `<svg viewBox="0 0 400 400" role="img" aria-label="Kleurplaat ${PLATEN[p].n}"><rect x="2" y="2" width="396" height="396" rx="30" fill="#fff"/>${
  PLATEN[p].r.map((r, i) => (typeof r === 'string' ? `<g pointer-events="none">${r}</g>` : vlak(r, i, g, spel))).join('')}</svg>`;
const tube = (kleur, m) => `<svg viewBox="0 0 84 112"><path d="M30,4h24v16h-24z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M26,20h32q16,8 16,24l4,62H6l4-62q0-16 16-24z" fill="${kleur}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M20,42q0-10 9-13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M6,98h72" stroke="${INK}" stroke-width="4"/>${m ? `<circle cx="42" cy="66" r="23" fill="#fff" stroke="${INK}" stroke-width="3"/>${label(m, 42, 67, 31)}` : ''}</svg>`;

// ------------------------------------------------------------------ beginscherm
const bolletjes = l => `<svg width="60" height="31" viewBox="0 0 60 31">${l.map((k, j) => `<circle cx="${30 + (j - (l.length - 1) / 2) * 14}" cy="16" r="7" fill="${K[k]}" stroke="${INK}" stroke-width="2.5"/>`).join('')}</svg>`;
const MERK = [bolletjes(['rood', 'geel', 'blauw']), '•••', '1 2 3', 'A a', '1+2', bolletjes(['roze', 'geel', 'blauw', 'groen'])];
function naarPlaten() {
  G = null; zwijg();
  $('play').hidden = true; $('home').hidden = false;
  $('hero').innerHTML = plaat(1);
  $('steps').innerHTML = B.STAPPEN.map((s, i) => `<button id="st${i}" data-s="${i}" aria-pressed="${i === sv.stap}"><b>${MERK[i]}</b>${s.naam} ${s.leeftijd}</button>`).join('');
  $('info').textContent = B.STAPPEN[sv.stap].uitleg;
  $('cards').innerHTML = PLATEN.map((P, p) => {
    const id = plaatId(sv.stap, p), af = sv.af[id];
    return `<button data-p="${p}" id="kp${p}" aria-label="${P.n}${af ? ', klaar' : ''}">${plaat(p, B.maak(sv.stap, p, sv.vul[id]))}${P.n}${af ? `<svg class="ok" viewBox="0 0 42 42"><path d="${ster(21, 21, 19)}" fill="${K.geel}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>` : ''}</button>`;
  }).join('');
}

// ------------------------------------------------------------------ kleuren
function begin(s, p, opnieuw) {
  const id = plaatId(s, p);
  if (opnieuw) delete sv.vul[id];
  G = B.maak(s, p, sv.vul[id]);
  if (!G.vrij && !B.open(G).length) { delete sv.vul[id]; G = B.maak(s, p); }     // al af: gewoon nog een keer
  gid = 'kb' + Date.now().toString(36);
  sv.stap = s; bewaar();
  $('home').hidden = true; $('play').hidden = false; $('done').hidden = true; $('tubes').hidden = false; $('paper').className = '';
  scrollTo(0, 0);
  $('paper').innerHTML = plaat(p, G, true);
  const l = G.vrij ? G.mee : [...G.mee].sort((a, b) => G.code[a] - G.code[b]);
  $('tubes').innerHTML = l.map(k => `<button id="t-${k}" data-k="${k}" aria-label="${G.vrij || !s ? k : k + ', ' + B.naam(G, k)}">${tube(K[k], B.opTube(G, k))}</button>`).join('');
  $('tubes').className = l.length > 5 ? 'many' : '';
  if (s === 0) B.kies(G, G.mee.find(k => B.open(G, k).length));                  // de kleinsten beginnen met een tube in de hand
  bij(); knopGeluid();
  zeg(B.opdracht(G));
}
/** Tubes en hulp bijwerken: gekozen tube omhoog, lege tube licht, en bij stap 1 en 2 bewegen de vlakken die erbij horen. */
function bij() {
  for (const b of $('tubes').children) {
    b.classList.toggle('on', b.dataset.k === G.kies);
    b.classList.toggle('gone', !G.vrij && !B.open(G, b.dataset.k).length);
  }
  const hulp = G.s < 2 && G.kies ? B.open(G, G.kies) : [];
  for (const i of B.vlakken(G.p)) $('r' + i).classList.toggle('hint', hulp.includes(i));
}
function kiesTube(k) {
  if (!B.kies(G, k)) return;
  bij(); toon(420 + KLEUREN.indexOf(k) * 50);
  zeg(G.vrij || !G.s ? k : `${B.naam(G, k)}, ${k}`);
}
function wiebel(k) {
  const l = k ? [$('t-' + k)] : [...$('tubes').children].filter(b => !b.classList.contains('gone'));
  for (const b of l) { b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); }
}

/** Een druppel van a naar b; daarna klaar(). */
function druppel(a, b, kleur, maat, ms, klaar) {
  if (rustig) { if (klaar) klaar(); return; }
  const d = document.createElement('i'), stand = (x, y, s) => ({ transform: `translate(${x - maat / 2}px,${y - maat / 2}px) scale(${s})` });
  d.className = 'drop'; d.style.cssText = `width:${maat}px;height:${maat}px;background:${kleur}`;
  document.body.append(d);
  d.animate([stand(...a, .5), Object.assign(stand((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 30, 1.1), { offset: .5 }), stand(...b, klaar ? 1 : .1)], { duration: ms, easing: 'ease-in' })
    .onfinish = () => { d.remove(); if (klaar) klaar(); };
}
/** De verf loopt vanaf de tik over het vlak uit. */
function loopUit(el, kleur, x, y) {
  const verf = el.querySelector('.sp'), klaar = () => { el.querySelector('.f').setAttribute('fill', kleur); verf.setAttribute('r', 0); };
  el.querySelector('.ls').innerHTML = '';
  if (rustig) { klaar(); return; }
  const q = new DOMPoint(x, y).matrixTransform(el.ownerSVGElement.getScreenCTM().inverse()), t0 = performance.now();
  verf.setAttribute('cx', q.x); verf.setAttribute('cy', q.y); verf.setAttribute('fill', kleur);
  const stap = t => {
    if (!el.isConnected) return;
    const u = Math.min(1, Math.max(0, (t - t0) / 480));
    verf.setAttribute('r', 560 * u * u);
    if (u < 1) requestAnimationFrame(stap); else klaar();
  };
  stap(t0);
}
function verf(i, x, y) {
  const g = G, k = g.kies, el = $('r' + i), knop = $('t-' + k), r = knop.getBoundingClientRect();
  sv.vul[plaatId(g.s, g.p)] = g.vul; bewaar(); bij();
  toon(520, 0, .12);
  if (!rustig) knop.animate([{ transform: 'translateY(-14px) scale(1.25,.8)' }, { transform: 'translateY(-14px) scale(1.1)' }], 220);
  druppel([r.x + r.width / 2, r.y], [x, y], K[k], 30, 260, () => {
    if (G !== g || !el.isConnected || g.vul[i] !== k) return;
    toon(300, 0, .25, .14, 'triangle');
    for (let j = 0; j < 9; j++) { const a = j * .7 + Math.random(); druppel([x, y], [x + Math.cos(a) * (50 + Math.random() * 50), y + Math.sin(a) * 60 + 20], K[k], 9 + Math.random() * 12, 420); }
    loopUit(el, K[k], x, y);
    if (g.klaar) setTimeout(() => { if (G === g) af(); }, 650);
    else if (!g.vrij && g.kies === k && !B.open(g, k).length) { g.kies = null; bij(); toon(660, .1); toon(880, .22); zeg('Goed zo! Kies nu een andere tube.'); wiebel(); }
  });
}
function af() {
  sv.af[plaatId(G.s, G.p)] = 1; bewaar();
  [523, 659, 784, 1047, 1319].forEach((f, i) => toon(f, i * .13, .3));
  $('paper').className = 'party'; $('tubes').hidden = true; $('done').hidden = false;
  $('next').textContent = B.volgende(G.s, G.p)[0] === B.VRIJ ? 'Vrij kleuren' : 'Volgende';
  zeg(['Wat mooi!', 'Knap gedaan!', 'Prachtig gekleurd!'][G.p % 3]);
  // een plaat die af is telt als gespeeld potje: +1 kasteelpunt, hooguit 5 per dag
  if (window.W2Potje) window.W2Potje.klaar('kleurboek', 'g', { id: gid });
  if (rustig) return;
  const w = innerWidth, h = innerHeight;
  for (let i = 0; i < 46; i++) setTimeout(() => druppel([w / 2, h * .55], [Math.random() * w, Math.random() * h], K[KLEUREN[i % 8]], 12 + Math.random() * 16, 900 + Math.random() * 700), i * 28);
}

// ------------------------------------------------------------------ tikken
function raak(x, y) {
  const e = document.elementFromPoint(x, y), v = e && e.closest('#paper [data-i]');
  return v ? +v.dataset.i : -1;
}
/** Kleine vingers: net naast het goede vlak telt ook. */
function dichtbij(x, y) {
  const i = raak(x, y), goed = B.open(G, G.kies);
  if (G.vrij || !G.kies || goed.includes(i)) return i;
  for (const r of [12, 24]) for (let a = 0; a < 8; a++) {
    const j = raak(x + r * Math.cos(a * .785), y + r * Math.sin(a * .785));
    if (goed.includes(j)) return j;
  }
  return i;
}
$('paper').addEventListener('click', e => {
  if (!G || G.klaar) return;
  const i = dichtbij(e.clientX, e.clientY), uit = B.tik(G, i);
  if (uit === 'verf') verf(i, e.clientX, e.clientY);
  else if (uit === 'geen') { zeg('Kies eerst een tube.'); wiebel(); }
  else if (uit === 'fout') {
    const el = $('r' + i);
    toon(200, 0, .2, .08);
    el.classList.remove('no'); el.getBoundingClientRect(); el.classList.add('no');
    zeg(B.uitleg(G, i));
    if (G.s < 2 || G.mis > 1) wiebel(B.kleurVan(G, i));
  }
});
const bijKnop = (id, doe) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) doe(b); });
bijKnop('tubes', b => kiesTube(b.dataset.k));
bijKnop('steps', b => { sv.stap = +b.dataset.s; bewaar(); naarPlaten(); $('st' + sv.stap).focus({ preventScroll: true }); });
bijKnop('cards', b => begin(sv.stap, +b.dataset.p));
$('uit').onclick = () => W2.terug('../index.html#spellen');
$('platen').onclick = naarPlaten;
$('undo').onclick = () => {
  if (!B.ongedaan(G)) return;
  sv.vul[plaatId(G.s, G.p)] = G.vul; bewaar();
  $('paper').innerHTML = plaat(G.p, G, true); bij(); toon(260);
};
$('again').onclick = () => begin(G.s, G.p, true);
$('next').onclick = () => begin(...B.volgende(G.s, G.p));
function knopGeluid() {
  $('snd').setAttribute('aria-pressed', sv.geluid);
  $('wave').setAttribute('d', sv.geluid ? 'M17 8q3 4 0 8M20 5q5 7 0 14' : 'M17 9l5 6M22 9l-5 6');
}
$('snd').onclick = () => { sv.geluid = !sv.geluid; bewaar(); knopGeluid(); if (!sv.geluid) zwijg(); };
/** Android-terugknop: van een plaat naar de platen, daarna pas het spel uit. */
window.__w2back = () => { if (!G) return false; naarPlaten(); return true; };
addEventListener('pagehide', zwijg);
naarPlaten();
