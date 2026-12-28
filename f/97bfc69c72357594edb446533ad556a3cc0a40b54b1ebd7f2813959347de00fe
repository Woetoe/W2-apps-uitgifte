// weerwolven: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const W = window.WEERW, R = W.ROLLEN;
const app = document.getElementById('app');
const GAME = 'weerwolven';
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const esc = window.W2Spel.esc;
const S = Object.assign({ verteller: 'app', extra: W.BIJZONDER.slice(), kroon: true, praat: 180, spraak: true, sound: true, vibrate: true }, store.get('ww-settings', {}));
const saveS = () => store.set('ww-settings', S);
const buzz = window.W2Spel.tril(() => S.vibrate);
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2000); }
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.1, aanzet: 0.02 });
const sNacht = () => { tone(220, 1.2, 'sine', 0.08); tone(165, 1.6, 'sine', 0.06, 0.3); };
const sDag = () => { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.35, 'triangle', 0.08, i * 0.12)); };
const sGong = () => { tone(110, 1.8, 'sine', 0.14); tone(220, 1.2, 'triangle', 0.05); };

// voorlezen (alleen op de telefoon die het spel maakte, als de app vertelt)
let stem = null;
const TV = !!window.W2TV;
function zeg(tekst) {
  if (S.spraak && tekst && TV && window.W2TVApp && W2TVApp.zeg) { W2TVApp.zeg(tekst); return; }   // de tv heeft een eigen stem
  if (!S.spraak || !window.speechSynthesis || !tekst) return;
  try {
    if (!stem) { const vs = speechSynthesis.getVoices(); stem = vs.find(v => /^nl/i.test(v.lang)) || null; }
    const u = new SpeechSynthesisUtterance(tekst); u.lang = 'nl-NL'; if (stem) u.voice = stem; u.rate = 0.95; u.pitch = 0.9;
    speechSynthesis.speak(u);
  } catch (e) { /* spraak kan niet op dit toestel: niet erg */ }
}
try { speechSynthesis.onvoiceschanged = () => { stem = null; }; } catch (e) { /* spraak kan niet op dit toestel: niet erg */ }

// ------------------------------------------------------------------ host: de echte stand
let M = null;        // { s: enginestand, gid, seq, leider: bool, namen }
let K = null;        // mijn kijk op de stand
let view = 'home';
const ui = { sheet: null, open: false, keuze: null, keuze2: null, gif: null, leven: false, tot: 0 };
const uid = window.W2Spel.uid;

const G = window.W2Groep(GAME, {
  naam: 'Weerwolven der Royalen', max: 12,
  onChange: () => render(),
  view: (st, p) => kijkVoor(p),
  onAct(p, a) {
    if (!M) return;
    const sp = spelerVan(p); if (sp < 0) return;
    if (W.zet(M.s, sp, a)) { stap(); commit(); }
    else G.publish(M);
  },
  onAway(p) { const sp = spelerVan(p); if (M && sp >= 0) { M.s.spelers[sp].weg = true; commit(); } },
  onBack(p) { const sp = spelerVan(p); if (M && sp >= 0) { M.s.spelers[sp].weg = false; M.seq++; } },
  onState(st) { ontvang(st); }
});
/** Kijkt mee zonder te spelen (de tv): ziet alleen wat iedereen mag zien, nooit een rol van iemand die leeft. */
const KIJKER = -2;
/** Groep-plek → speler in de stand (de spelleider speelt niet mee). */
function spelerVan(plek) { if (!M) return -1; return M.plekken.indexOf(plek); }
function kijkVoor(plek) {
  const sp = spelerVan(plek);
  const k = W.kijk(M.s, sp < 0 ? KIJKER : sp);
  return { gid: M.gid, seq: M.seq, leider: M.leider, ik: sp < 0 ? KIJKER : sp, s: k, tot: M.tot ? M.tot - Date.now() : null };
}
function commit() {
  M.seq++;
  if (G.role === 'host') G.publish(M);
  ontvang(M.leider ? { gid: M.gid, seq: M.seq, leider: true, ik: -1, s: Object.assign(W.kijk(M.s, -1), { taak: null }), tot: M.tot ? M.tot - Date.now() : null, echt: true } : kijkVoor(G.hostPlek()));
}
// na elke verandering: timers zetten en voorlezen (alleen de host)
let vorigeFase = null;
function stap() {
  const s = M.s;
  if (s.fase !== vorigeFase) {
    const was = vorigeFase; vorigeFase = s.fase;
    M.tot = null;
    if (s.fase === 'nacht2' && !W.wachtOp(s).length) M.tot = Date.now() + 3500 + Math.random() * 4000;
    if (s.fase === 'discussie' && S.praat) M.tot = Date.now() + S.praat * 1000;
    if (!M.leider) vertel(s, was);
  }
}
/** Wat de app hardop voorleest bij elke fase. */
const VERTEL = {
  nacht: s => (s.nacht === 1 ? 'Welkom aan het hof. ' : '') + 'Het wordt nacht. Iedereen kijkt op zijn eigen telefoon en houdt het scherm verborgen.',
  ochtend: (s, nieuws) => 'De zon komt op boven het paleis. ' + nieuws,
  kroning: () => 'Het hof kiest een koning of koningin.',
  discussie: (s, nieuws, was) => (was === 'kroning' ? nieuws + ' ' : '') + 'Bespreek samen wie de weerwolven zijn.',
  stemmen: () => 'Tijd om te stemmen. Wie wordt er verbannen?',
  uitslag: (s, nieuws) => nieuws,
  wacht: (s, nieuws) => nieuws,
  einde: (s, nieuws) => nieuws + ' ' + winTekst(s.winnaar),
};
function vertel(s, was) {
  const nieuws = (s.nieuws || []).join(' ');
  if (Object.prototype.hasOwnProperty.call(VERTEL, s.fase)) zeg(VERTEL[s.fase](s, nieuws, was));
}
const winTekst = w => w === 'hof' ? 'Het hof heeft gewonnen! Alle weerwolven zijn verdreven.' : w === 'wolf' ? 'De weerwolven hebben gewonnen! Het hof is van hen.' : 'De geliefden winnen! Samen tegen de rest van de wereld.';
// klok van de host
/** Zonder verteller: is de tijd van deze fase om? */
const tijdOm = () => !M.leider && Boolean(M.tot) && Date.now() > M.tot;
setInterval(() => {
  if (!M || G.role !== 'host' || view !== 'game') return;
  const s = M.s;
  if (s.fase === 'nacht2' && tijdOm() && !W.wachtOp(s).length) { W.verder(s); stap(); commit(); }
  if (s.fase === 'discussie' && tijdOm()) { W.verder(s, null, false, true); stap(); commit(); }
  tik();
}, 500);
function hostStart() {
  if (TV) S.verteller = 'app';   // de tv vertelt en laat nooit rollen zien
  const zelfSpeelt = S.verteller === 'app';
  const plekken = G.seats.map((x, i) => i).filter(i => zelfSpeelt || !G.seats[i].host);
  if (plekken.length < W.MIN) { toast('Minstens ' + W.MIN + ' spelers nodig'); return; }
  const s = W.nieuw(plekken.map(i => G.seats[i].name), { extra: S.extra, kroon: S.kroon });
  s.leider = !zelfSpeelt;
  M = { gid: uid(), seq: 0, s, plekken, leider: !zelfSpeelt, tot: null };
  vorigeFase = null; view = 'game';
  G.start(M); stap(); commit();
  if (!zelfSpeelt) sGong();
}
// ------------------------------------------------------------------ elk toestel: wat ik zie
/** Nieuwe fase: keuzes leeg, en geluid bij nacht, ochtend en einde. */
function nieuweFase(f) {
  ui.keuze = null; ui.keuze2 = null; ui.gif = null; ui.leven = false; ui.open = false;
  if (f === 'nacht') { sNacht(); buzz(40); }
  if (f === 'ochtend') { sDag(); buzz([30, 30, 30]); }
  if (f === 'einde') sGong();
}
/** Heb je een andere taak gekregen dan net? */
const nieuweTaak = prev => Boolean(K.s.taak) && (!prev || !prev.s.taak || prev.s.taak.soort !== K.s.taak.soort);
function ontvang(k) {
  const prev = K;
  K = k; view = 'game';
  if (K.tot != null) ui.tot = Date.now() + K.tot; else ui.tot = 0;
  const f = K.s.fase, pf = prev && prev.gid === K.gid ? prev.s.fase : null;
  if (f !== pf || (prev && prev.s.nacht !== K.s.nacht)) nieuweFase(f);
  if (nieuweTaak(prev) && ['jager', 'opvolger', 'beslis', 'alchemist'].includes(K.s.taak.soort)) buzz([60, 40, 60]);
  if (f === 'einde') telPotje();
  document.body.classList.toggle('nacht', f === 'nacht' || f === 'nacht2');
  document.body.classList.toggle('dag', ['ochtend', 'kroning', 'discussie', 'stemmen', 'uitslag'].includes(f));
  render();
}
/** Potje uit: kasteelpunten voor deze telefoon. Een speler wint of verliest met zijn kant; de spelleider die niet
    meespeelt heeft gewoon gespeeld. Wie alleen meekijkt, krijgt niets. Hetzelfde potje (gid) telt één keer. */
function telPotje() {
  if (!window.W2Potje || !K || !/^[a-z0-9]{8,24}$/.test(K.gid || '')) return;
  const u = K.ik >= 0 ? W.uitslagVoor(K.s, K.ik) : K.leider ? 'g' : null;
  if (u) W2Potje.klaar('weerwolven', u, { id: K.gid });
}
function doe(a) {
  if (!K) return;
  G.act(a);
}

// ------------------------------------------------------------------ tekenen
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  host: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 18h18l-2-10-4 4-3-6-3 6-4-4z"/></svg>',
  join: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M10.5 10.5c.8-.6 2.2-.6 3 0M10 13.5c1-.8 3-.8 4 0" stroke-linecap="round"/></svg>',
  boek: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>'
};
function rolIcoon(r) {
  const c = r ? R[r].kleur : '#8e9bb5';
  const v = {
    wolf: `<path d="M20 70l10-40 12 18h16l12-18 10 40-30 18z" fill="${c}"/><circle cx="40" cy="58" r="4" fill="#ffd94d"/><circle cx="60" cy="58" r="4" fill="#ffd94d"/>`,
    hoveling: `<circle cx="50" cy="38" r="14" fill="${c}"/><path d="M24 86c4-22 48-22 52 0z" fill="${c}"/>`,
    astroloog: `<circle cx="50" cy="50" r="26" fill="none" stroke="${c}" stroke-width="5"/><path d="M50 18l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#fff"/>`,
    alchemist: `<path d="M42 16h16v22l18 36a8 8 0 0 1-7 12H31a8 8 0 0 1-7-12l18-36z" fill="${c}"/><circle cx="46" cy="66" r="5" fill="#fff8"/><circle cx="58" cy="74" r="3" fill="#fff8"/>`,
    lijfwacht: `<path d="M50 14l30 12v22c0 20-14 32-30 38-16-6-30-18-30-38V26z" fill="${c}"/><path d="M50 30v40M36 46h28" stroke="#fff" stroke-width="5"/>`,
    jachtmeester: `<path d="M24 76L76 24" stroke="${c}" stroke-width="6"/><path d="M70 20l12-4-4 12z" fill="${c}"/><path d="M24 76l-6 8M30 70l-8 4" stroke="${c}" stroke-width="4"/><path d="M30 30q-10 20 0 40" fill="none" stroke="${c}" stroke-width="5"/>`,
    hofdichter: `<path d="M50 80C20 60 22 30 38 28c8-1 12 6 12 10 0-4 4-11 12-10 16 2 18 32-12 52z" fill="${c}"/>`,
    hofnar: `<path d="M22 50c6-20 18-26 28-26s22 6 28 26c-8-6-14-6-18 0-4-10-16-10-20 0-4-6-10-6-18 0z" fill="${c}"/><circle cx="22" cy="52" r="5" fill="#fff"/><circle cx="78" cy="52" r="5" fill="#fff"/><circle cx="50" cy="66" r="14" fill="#f3d9b5"/>`
  }[r] || `<text x="50" y="66" text-anchor="middle" font-size="48" fill="${c}">?</text>`;
  return `<svg viewBox="0 0 100 100">${v}</svg>`;
}
const KROON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="var(--gold)" style="vertical-align:-2px"><path d="M3 18h18l-2-10-4 4-3-6-3 6-4-4z"/></svg>';
/** Onder de naam: dood, telefoon weg, mag niet stemmen of jij. */
function spelerSub(x, i) {
  if (!x.leeft) return 'dood';
  if (x.weg) return 'telefoon weg';
  if (!x.stem) return 'mag niet stemmen';
  return i === K.ik ? 'jij' : '';
}
/** De labels bij een speler: kroon, rol, geliefde en wat die nu doet. */
function spelerTags(s, x, i, rol, opts) {
  const tags = [];
  if (s.koning === i) tags.push(`<span class="tag" style="background:#e8c26a33;color:var(--gold)">${KROON} Kroon</span>`);
  if (rol && (i !== K.ik || opts.toonRol)) tags.push(`<span class="tag${x.rol === 'wolf' ? ' w' : ''}">${rol.naam}</span>`);
  if (s.geliefden && s.geliefden.includes(i)) tags.push('<span class="tag" style="background:#e255a133">♥</span>');
  if (opts.status) tags.push(opts.status);
  return tags;
}
function speler(i, opts) {
  opts = opts || {};
  const s = K.s, x = s.spelers[i];
  const rol = x.rol ? R[x.rol] : null;
  const tags = spelerTags(s, x, i, rol, opts);
  const sub = spelerSub(x, i);
  return `<button class="pb${x.leeft ? '' : ' dood'}" ${opts.a ? `data-a="${opts.a}" data-i="${i}"` : 'tabindex="-1"'} aria-pressed="${!!opts.sel}"><span class="av" style="background:${G.kleur(i)}">${i + 1}</span><span class="nm">${esc(x.naam)}${sub ? `<small>${sub}</small>` : ''}</span>${tags.join('')}</button>`;
}
function vHome() {
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Weerwolven der Royalen</h1><p class="muted" style="margin-top:8px">Verraders aan het hof. Wie is de weerwolf?</p></div>
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="64" cy="30" r="20" fill="var(--moon)"/><circle cx="72" cy="24" r="18" fill="var(--room)"/>
        <path d="M14 92V58l10-8 10 8v-14l16-14 16 14v14l10-8 10 8v34z" fill="#3a1d40"/><path d="M40 50l10-18 10 18" fill="none" stroke="var(--gold)" stroke-width="3"/>
        <path d="M26 92l8-30 10 14h12l10-14 8 30-24 6z" fill="var(--blood)" opacity=".9"/><circle cx="43" cy="80" r="2.6" fill="#ffd94d"/><circle cx="57" cy="80" r="2.6" fill="#ffd94d"/></svg></div>
    <div class="choices">
      <button class="choice" data-a="host" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.host}</span><span><b>Hof openen</b><span>${G.available() ? (S.verteller === 'app' ? 'De app vertelt; jij speelt mee' : 'Jij bent de spelleider en speelt niet mee') : 'Werkt alleen in de app of met internet'}</span></span></button>
      <button class="choice" data-a="join" ${G.available() ? '' : 'disabled'}><span class="ic">${IC.join}</span><span><b>Aan het hof komen</b><span>Meedoen met iemand die het hof opende</span></span></button>
      <button class="choice" data-a="rollen"><span class="ic">${IC.boek}</span><span><b>Rollen en regels</b><span>Wie is wie aan het hof</span></span></button>
      <p class="note" style="text-align:center">Iedereen speelt op zijn eigen telefoon. Minstens ${W.MIN} spelers.</p>
    </div></div>`;
}
function segBtns(key, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button data-a="set" data-k="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${l}</button>`).join('')}</div>`; }
function tog(key, title, d) { return `<div class="row"><div><b>${title}</b>${d ? `<div class="d">${d}</div>` : ''}</div><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
function instellingenHTML() {
  return `${TV ? '' : `<div class="group"><span class="t">Wie vertelt?</span>${segBtns('verteller', [['app', 'De app'], ['speler', 'Ik (spelleider)']])}
      <p class="note">${S.verteller === 'app' ? 'De app leidt het spel en leest voor op de telefoon die het hof opent. Jij speelt zelf ook mee.' : 'Jouw telefoon wordt het draaiboek: je ziet alle rollen en leest zelf voor. Je speelt niet mee.'}</p></div>`}
    <div class="group"><span class="t">Bijzondere rollen</span>${W.BIJZONDER.map(r => `<div class="row"><div class="rolinfo"><i style="background:${R[r].kleur}"></i><div><b>${R[r].naam}</b><div class="d">${R[r].kort}</div></div></div><button class="toggle" data-a="rol" data-r="${r}" aria-pressed="${S.extra.includes(r)}" aria-label="${R[r].naam}"></button></div>`).join('')}</div>
    <div class="group">${tog('kroon', 'De Kroon', 'Op dag 1 kiest het hof een koning(in): dubbele stem en beslist bij gelijke stand')}</div>
    <div class="group"><span class="t">Tijd om te praten</span>${segBtns('praat', [[120, '2 min'], [180, '3 min'], [300, '5 min'], [0, 'Geen klok']])}</div>
    <div class="group">${tog('spraak', 'Voorlezen', 'De telefoon die het hof opent leest voor')}${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}</div>`;
}
function vHost() {
  if (TV) S.verteller = 'app';
  const n = G.seats.length - (S.verteller === 'app' ? 0 : 1);
  const w = W.wolvenVoor(Math.max(n, W.MIN));
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Weerwolven</button></div><h1 style="font-size:32px">Het hof gaat open</h1>
    ${G.hostHTML({ min: W.MIN + (S.verteller === 'app' ? 0 : 1), seatNote: (s) => s.host ? (S.verteller === 'app' ? 'jij, speelt mee' : 'jij, spelleider') : 'doet mee' })}
    <p class="note">${n >= W.MIN ? `${n} spelers: ${w} ${w === 1 ? 'weerwolf' : 'weerwolven'}${W.BIJZONDER.filter(r => S.extra.includes(r)).length ? ' en ' + W.verdeel(n, S.extra, () => 0.5).filter(r => r !== 'wolf' && r !== 'hoveling').map(r => R[r].naam).join(', ') : ''}.` : ''}</p>
    <button class="btn quiet" data-a="settings">Instellingen (${S.verteller === 'app' ? 'de app vertelt' : 'jij vertelt'})</button>
    <button class="btn" data-a="hoststart" ${n >= W.MIN ? '' : 'disabled'}>Beginnen</button></div>`;
}
function vJoin() {
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Weerwolven</button></div><h1 style="font-size:32px">Aan het hof komen</h1>${G.joinHTML()}</div>`;
}
function bar() {
  const s = K.s;
  const wat = { rollen: 'Rollen bekijken', nacht: 'Nacht ' + s.nacht, nacht2: 'Nacht ' + s.nacht, ochtend: 'Dag ' + s.dag, kroning: 'Dag ' + s.dag + ' · kroning', discussie: 'Dag ' + s.dag, stemmen: 'Dag ' + s.dag + ' · stemmen', uitslag: 'Dag ' + s.dag, wacht: 'Even wachten', einde: 'Einde' }[s.fase] || '';
  return `<div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>${wat}</b>${W.levend(s).length} van ${s.spelers.length} in leven</div><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>${G.lostHTML()}`;
}
function kiesLijst(t, a, sel) { return `<div class="pl">${t.keuzes.map(i => speler(i, { a, sel: sel === i })).join('')}</div>`; }
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function nieuwsHTML() { const n = K.s.nieuws || []; return n.length ? `<div class="news">${n.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''; }
const taakKnop = (label, ok) => `<button class="btn" data-a="bevestig" ${ok ? '' : 'disabled'}>${label}</button>`;
/** Wat je moet doen, per soort taak: je rol bekijken, iemand kiezen, drankjes, stemmen... */
const TAAK = {
  rol(s, t, me, ik) {
    const r = R[ik.rol];
    return `<div class="big"><h2>Jouw rol</h2><p class="note">Zorg dat niemand meekijkt. Houd de kaart ingedrukt.</p>
      <div class="rolkaart${ui.open ? '' : ' dicht'}" data-hold="1">${ui.open ? `${rolIcoon(ik.rol)}<h3 style="color:${r.kleur}">${r.naam}</h3><p>${r.kort}</p>${ik.rol === 'wolf' ? `<p><b>Je roedel:</b> ${s.spelers.map((x, i) => x.rol === 'wolf' && i !== me ? esc(x.naam) : null).filter(Boolean).join(', ') || 'je bent de enige weerwolf'}</p>` : ''}` : '<h3>Houd ingedrukt</h3><p>om je rol te zien</p>'}</div>
      <button class="btn" data-a="klaar">Ik heb het gezien</button></div>`;
  
  },
  wolf(s, t, me) {
    const roedel = s.spelers.map((x, i) => x.rol === 'wolf' && i !== me && x.leeft ? i : -1).filter(i => i >= 0);
    const kiest = roedel.map(i => s.acties[i] != null ? `${esc(s.spelers[i].naam)} kiest ${esc(s.spelers[s.acties[i]].naam)}` : `${esc(s.spelers[i].naam)} twijfelt nog`).join(' · ');
    return `<div class="card" style="border-color:var(--blood)"><h2 style="color:#ff8f80">Weerwolven, wie grijpen jullie?</h2>${roedel.length ? `<p class="note">${kiest}. Bij verschil wint de meerderheid, anders beslist het lot.</p>` : ''}
      ${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('Grijpen', ui.keuze != null)}</div>`;
  
  },
  astroloog: (s, t) => `<div class="card"><h2 style="color:${R.astroloog.kleur}">Van wie lees je de sterren?</h2>${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('In de sterren kijken', ui.keuze != null)}</div>`,
  lijfwacht: (s, t) => `<div class="card"><h2 style="color:${R.lijfwacht.kleur}">Wie bescherm je vannacht?</h2>${s.lijfwachtVorige != null ? `<p class="note">Niet weer ${esc(s.spelers[s.lijfwachtVorige].naam)}.</p>` : ''}${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('Beschermen', ui.keuze != null)}</div>`,
  dichter: (s, t) => `<div class="card"><h2 style="color:${R.hofdichter.kleur}">Wie worden de geliefden?</h2><p class="note">Kies twee spelers (jezelf mag ook).</p>
    <div class="pl">${t.keuzes.map(i => speler(i, { a: 'kies2', sel: ui.keuze === i || ui.keuze2 === i })).join('')}</div>${taakKnop('Verliefd maken', ui.keuze != null && ui.keuze2 != null)}</div>`,
  schijn: (s, t) => `<div class="card"><h2>Wie verdenk jij?</h2><p class="note">Iedereen tikt 's nachts iets aan, zodat niemand ziet wie een gave heeft. Morgen hoor je wie het meest verdacht is.</p>${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('Klaar', ui.keuze != null)}</div>`,
  alchemist: (s, t) => `<div class="card" style="border-color:${R.alchemist.kleur}"><h2 style="color:${R.alchemist.kleur}">Alchemist, je drankjes</h2>
    <p>${t.slachtoffer != null ? `De weerwolven grepen vannacht <b>${esc(s.spelers[t.slachtoffer].naam)}</b>.` : 'De weerwolven hebben vannacht niemand gegrepen.'}</p>
    ${t.leven ? `<div class="row"><div><b>Levensdrank</b><div class="d">${esc(s.spelers[t.slachtoffer].naam)} redden (kan maar één keer)</div></div><button class="toggle" data-a="leven" aria-pressed="${ui.leven}"></button></div>` : '<p class="note">Je levensdrank is op of niet nodig.</p>'}
    ${t.gif ? `<b>Gifdrank (kan maar één keer)</b><div class="pl">${t.keuzes.map(i => speler(i, { a: 'gif', sel: ui.gif === i })).join('')}</div>` : '<p class="note">Je gifdrank is op.</p>'}
    ${taakKnop(ui.leven || ui.gif != null ? 'Drankjes gebruiken' : 'Niets doen', true)}</div>`,
  jager: (s, t) => `<div class="card" style="border-color:${R.jachtmeester.kleur}"><h2>Jachtmeester, je laatste pijl</h2><p>Wie neem je mee?</p>${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('Schieten', ui.keuze != null)}</div>`,
  opvolger: (s, t) => `<div class="card"><h2>${KROON} Wie draagt de kroon na jou?</h2>${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('Kroon doorgeven', ui.keuze != null)}</div>`,
  beslis: (s, t) => `<div class="card"><h2>${KROON} De stemmen staken</h2><p>Jij bent de Kroon: wie wordt er verbannen?</p>${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('Verbannen', ui.keuze != null)}</div>`,
  kroning: (s, t) => `<div class="card"><h2>${KROON} Wie wordt koning(in)?</h2><p class="note">Diens stem telt dubbel en bij gelijke stand beslist de Kroon.</p>${kiesLijst(t, 'kies', ui.keuze)}${taakKnop('Stemmen', ui.keuze != null)}</div>`,
  stem: (s, t) => `<div class="card"><h2>Wie verban je van het hof?</h2>${kiesLijst(t, 'kies', ui.keuze)}<button class="btn quiet" data-a="blanco">Blanco stemmen</button>${taakKnop('Stemmen', ui.keuze != null)}</div>`,
  verder: () => `<button class="btn" data-a="klaar">Verder</button>`,
};
function vTaak() {
  const s = K.s, t = s.taak, me = K.ik, ik = s.spelers[me];
  if (!t) return null;
  return Object.prototype.hasOwnProperty.call(TAAK, t.soort) ? TAAK[t.soort](s, t, me, ik) : null;
}
function wachtTekst() {
  const s = K.s;
  if (s.fase === 'nacht' || s.fase === 'nacht2') return `<div class="big"><h2>Het is nacht</h2><p class="muted">Leg je telefoon met het scherm naar beneden en wacht tot de zon opkomt…</p>${(() => { const g = s.gezien && s.gezien[K.ik]; const l = g && g[g.length - 1]; return l && l.nacht === s.nacht ? `<div class="card" style="text-align:left"><p>De sterren zeggen: <b>${esc(s.spelers[l.doel].naam)}</b> is <b style="color:${R[l.rol].kleur}">${R[l.rol].naam}</b>.</p></div>` : ''; })()}</div>`;
  if (s.fase === 'wacht') { return `<div class="big"><h2>Even wachten…</h2>${nieuwsHTML()}<p class="muted">Er moet nog iemand een keuze maken.</p></div>`; }
  if (s.fase === 'rollen') return `<div class="big"><h2>Wachten op de anderen</h2><p class="muted">Nog ${s.wachtOp} ${s.wachtOp === 1 ? 'speler' : 'spelers'}…</p></div>`;
  return '';
}
function vSpeler() {
  const s = K.s, me = K.ik, ik = s.spelers[me];
  if (s.fase === 'einde') return hoofdEinde(s);
  const taak = vTaak();
  const dood = !ik.leeft ? `<div class="card" style="border-color:#555"><b>Je bent dood.</b> <span class="note">Je mag meekijken, maar niets verklappen!</span></div>` : '';
  const hoofd = hoofdFase(s, taak);
  const lijst = s.fase !== 'rollen' && !(s.fase === 'nacht' || s.fase === 'nacht2') || !taak ? `<details class="card"><summary style="font-weight:700">Het hof (${W.levend(s).length} in leven)</summary><div class="pl" style="margin-top:8px">${s.spelers.map((x, i) => speler(i)).join('')}</div></details>` : '';
  return `${dood}${hoofd}${jouwRol(s, me, ik)}${lijst}`;
}

/** De tv: groot het nieuws, de klok en wie er nog leeft. */
function vTv() {
  const s = K.s; if (s.fase === 'einde') return hoofdEinde(s);
  const nacht = s.fase === 'nacht' || s.fase === 'nacht2' ? '<div class="big"><h2>Het is nacht</h2><p class="muted">Kijk allemaal op je eigen telefoon en houd je scherm verborgen.</p></div>' : '';
  return `${nacht || hoofdFase(s, null)}${s.fase === 'rollen' ? '' : `<div class="pl">${s.spelers.map((x, i) => speler(i)).join('')}</div>`}`;
}

/** Einde van het potje: wie er won, iedereens rol en (voor de host) een nieuw potje. */
function hoofdEinde(s) {
  return `<div class="big"><h2>${winTekst(s.winnaar)}</h2>${nieuwsHTML()}</div><div class="pl">${s.spelers.map((x, i) => speler(i, { toonRol: true })).join('')}</div>
      ${G.role === 'host' ? '<button class="btn" data-a="opnieuw">Nog een potje</button>' : '<p class="note" style="text-align:center">Wie het hof opende, kan een nieuw potje beginnen.</p>'}`;
}

/** Het grote deel van het scherm, per fase van het spel. */
/** Overleg: de klok, het nieuws en (voor wie het spel maakte) naar de stemming. */
function overleg() {
  return `<div class="big"><h2>Overleg aan het hof</h2>${ui.tot ? `<div class="timer" id="klok">${mmss(ui.tot - Date.now())}</div>` : ''}<p class="muted">Wie gedraagt zich verdacht? Praat het uit.</p></div>${nieuwsHTML()}
    ${G.role === 'host' && !K.leider ? '<button class="btn" data-a="stemmen">Naar de stemming</button>' : ''}`;
}
function hoofdFase(s, taak) {
  if (s.fase === 'ochtend' || s.fase === 'uitslag') return hoofdOchtend(s, taak);
  if (s.fase === 'discussie') return overleg();
  if (s.fase === 'stemmen' || s.fase === 'kroning') {
    return taak || `<div class="big"><h2>Gestemd</h2><p class="muted">Wachten op ${s.wachtOp} ${s.wachtOp === 1 ? 'speler' : 'spelers'}…</p></div>`;
  }
  return taak || wachtTekst();
}

/** Ochtend en uitslag: het nieuws, wie het meest verdacht werd en hoe er gestemd is. */
function hoofdOchtend(s, taak) {
  const stemmen = s.fase === 'uitslag' && s.stemUitslag ? `<div class="card"><b>Stemmen</b>${Object.entries(s.stemUitslag.acties).map(([v, d]) => `<p class="note" style="margin:0">${esc(s.spelers[v].naam)} → ${d < 0 ? 'blanco' : esc(s.spelers[d].naam)}${s.koning === +v ? ' (×2)' : ''}</p>`).join('')}</div>` : '';
  const verdacht = s.fase === 'ochtend' && s.meestVerdacht != null ? `<p class="note">Vannacht werd ${esc(s.spelers[s.meestVerdacht].naam)} het meest verdacht.</p>` : '';
  return `<div class="big"><h2>${s.fase === 'ochtend' ? 'De zon komt op' : 'Het hof heeft gesproken'}</h2></div>${nieuwsHTML()}${verdacht}${stemmen}${taak || `<p class="note" style="text-align:center">Wachten op ${s.wachtOp} ${s.wachtOp === 1 ? 'speler' : 'spelers'}…</p>`}`;
}

/** Regel met je eigen rol (en op wie je verliefd bent). */
function jouwRol(s, me, ik) {
  return s.fase !== 'rollen' && ik.rol ? `<p class="note" style="text-align:center">Jij bent <b style="color:${R[ik.rol].kleur}">${R[ik.rol].naam}</b>${s.geliefden && s.geliefden.includes(me) ? ` en verliefd op <b>${esc(s.spelers[s.geliefden[0] === me ? s.geliefden[1] : s.geliefden[0]].naam)}</b>` : ''}.</p>` : '';
}
// het draaiboek voor de spelleider
/** Wat de verteller zegt in elke fase. */
const SCRIPT = {
  rollen: () => 'Iedereen bekijkt zijn rol op zijn eigen telefoon. <b>Zeg:</b> "Welkom aan het hof van onze koning. Maar pas op: er zijn weerwolven onder ons."',
  nacht: s => `<b>Zeg:</b> "Het wordt nacht. Iedereen kijkt op zijn eigen scherm, en houdt het verborgen." ${s.nacht === 1 && W.levend(s).some(i => s.spelers[i].rol === 'hofdichter') ? 'De Hofdichter maakt vannacht twee geliefden. ' : ''}De weerwolven kiezen een slachtoffer, de Astroloog kijkt, de Lijfwacht beschermt. De rest tikt een verdachte aan.`,
  nacht2: (s, n) => `De Alchemist ziet wie de weerwolven grepen (${s.slachtoffer != null ? n(s.slachtoffer) : 'niemand'}) en mag drankjes gebruiken. Wacht tot die klaar is.`,
  ochtend: () => `<b>Zeg:</b> "De zon komt op boven het paleis." Lees daarna het nieuws hieronder voor.`,
  kroning: () => '<b>Zeg:</b> "Het hof kiest een koning of koningin." Iedereen stemt op zijn telefoon.',
  discussie: () => '<b>Zeg:</b> "Bespreek samen wie de weerwolven zijn." Tik op Volgende als het tijd is om te stemmen.',
  stemmen: () => '<b>Zeg:</b> "Tijd om te stemmen. Wie wordt er verbannen?"',
  uitslag: () => 'Lees de uitslag voor. Daarna wordt het weer nacht.',
  wacht: () => 'Iemand moet nog kiezen (Jachtmeester, opvolger van de Kroon of de Kroon bij gelijke stand). Lees het nieuws voor.',
  einde: s => `<b>Zeg:</b> "${winTekst(s.winnaar)}"`,
};
function script(s) {
  const n = i => esc(s.spelers[i].naam);
  return Object.prototype.hasOwnProperty.call(SCRIPT, s.fase) ? SCRIPT[s.fase](s, n) : '';
}
const KIES_FASE = ['nacht', 'nacht2', 'stemmen', 'kroning'];
const bezigTag = (wacht, i) => (wacht.includes(i) ? '<span class="tag">bezig…</span>' : '');
/** Voor de verteller: wat elke speler deed of nog doet. */
function leiderStatus(s, wacht, i) {
  const x = s.spelers[i]; if (!x.leeft) return '';
  if (!KIES_FASE.includes(s.fase)) return bezigTag(wacht, i);
  const a = s.acties[i];
  if (a == null) return bezigTag(wacht, i);
  if (Array.isArray(a)) return `<span class="tag">♥ ${esc(s.spelers[a[0]].naam)} + ${esc(s.spelers[a[1]].naam)}</span>`;
  if (typeof a === 'object') return drankTag(s, a);
  return `<span class="tag">→ ${a < 0 ? 'blanco' : esc(s.spelers[a].naam)}</span>`;
}
/** Wat de Alchemist deed: redden, gif, of niets. */
function drankTag(s, a) {
  return `<span class="tag">${a.leven ? 'redt' : ''}${a.leven && a.gif != null ? ', ' : ''}${a.gif != null ? 'gif → ' + esc(s.spelers[a.gif].naam) : ''}${!a.leven && a.gif == null ? 'niets' : ''}</span>`;
}
function vLeider() {
  const s = K.s;
  const wacht = W.wachtOp(s);   // s is hier de volle stand (kijk met -1)
  const status = i => leiderStatus(s, wacht, i);
  return `<div class="script">${script(s)}</div>${nieuwsHTML()}
    ${s.fase === 'discussie' && ui.tot ? `<div class="timer" id="klok">${mmss(ui.tot - Date.now())}</div>` : ''}
    <div class="pl">${s.spelers.map((x, i) => speler(i, { status: status(i), toonRol: true })).join('')}</div>
    ${s.fase === 'einde' ? '<button class="btn" data-a="opnieuw">Nog een potje</button>' : `<button class="btn" data-a="volgende" ${wacht.length ? 'disabled' : ''}>Volgende</button>${wacht.length ? `<button class="btn quiet" data-a="forceer">Niet wachten op ${wacht.map(i => esc(s.spelers[i].naam)).join(', ')}</button>` : ''}`}`;
}
function vGame() {
  return `<div class="wrap">${bar()}${K.leider && K.ik === -1 ? vLeider() : K.ik === KIJKER ? vTv() : vSpeler()}</div>`;
}
const close = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;
function sheetSettings() { return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>${instellingenHTML()}`; }
function sheetRollen() {
  return `<div class="sheet-head"><h2>Rollen en regels</h2>${close('Sluiten')}</div>
    <p>Aan het koninklijk hof verschuilen zich weerwolven. 's Nachts grijpen ze iemand; overdag kiest het hof wie er verbannen wordt. Het hof wint als alle weerwolven weg zijn. De weerwolven winnen als ze minstens zo talrijk zijn als de rest.</p>
    ${Object.keys(R).map(r => `<div class="rolinfo"><i style="background:${R[r].kleur}"></i><div><b>${R[r].naam}</b><div class="note">${R[r].kort}</div></div></div>`).join('')}
    <div class="rolinfo"><i style="background:var(--gold)"></i><div><b>De Kroon</b><div class="note">Op de eerste dag kiest het hof een koning(in). Diens stem telt dubbel en bij gelijke stand beslist de Kroon. Sterft die, dan wijst die een opvolger aan.</div></div></div>
    <p class="note">Wie 's nachts niets te doen heeft, tikt toch iemand aan die hij verdenkt. Zo kan niemand aan het tikken zien wie een gave heeft.</p>
    ${window.W2Potje ? `<p class="note">Kasteelpunten: elk uitgespeeld potje telt als gespeeld, en wint jouw kant (ook als je al dood bent), dan telt het als winst. De spelleider die niet meespeelt krijgt het gespeelde potje.</p>` : ''}`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list">
    <button class="btn quiet" data-a="rollen">Rollen en regels</button>
    ${G.role === 'host' && K && K.s.fase !== 'einde' && !K.leider && W.wachtOp(M.s).length ? '<button class="btn quiet" data-a="forceer">Niet wachten op wie er niet is</button>' : ''}
    <button class="btn quiet" data-a="leave">Het hof verlaten</button></div>`;
}
function render() {
  const html = scherm() + bladHTML();
  const fi = invoerPlek();
  const det = app.querySelector('details'), open = det && det.open;
  app.innerHTML = html;
  if (fi != null) focusTerug(fi);
  if (open) { const d = app.querySelector('details'); if (d) d.open = true; }
}
function invoerPlek() {
  const f = document.activeElement;
  return f && f.dataset && f.dataset.gpIn ? f.selectionStart : null;
}
function focusTerug(fi) {
  const el = app.querySelector('[data-gp-in]');
  if (!el) return;
  el.focus(); try { el.setSelectionRange(fi, fi); } catch (e) { /* oude WebView: niet erg */ }
}
const SCHERMEN = { host: () => vHost(), join: () => vJoin() };
function scherm() {
  if (view === 'game' && K) return vGame();
  return Object.prototype.hasOwnProperty.call(SCHERMEN, view) ? SCHERMEN[view]() : vHome();
}
const BLADEN = { settings: () => sheetSettings(), rollen: () => sheetRollen(), menu: () => sheetMenu() };
function bladHTML() {
  if (!ui.sheet || !Object.prototype.hasOwnProperty.call(BLADEN, ui.sheet)) return '';
  return `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${BLADEN[ui.sheet]()}</div></div>`;
}
function tik() { const el = document.getElementById('klok'); if (el && ui.tot) el.textContent = mmss(ui.tot - Date.now()); }
setInterval(tik, 500);
function goHome() { if (G.role) G.leave(); view = 'home'; ui.sheet = null; M = null; K = null; document.body.classList.remove('nacht', 'dag'); try { speechSynthesis.cancel(); } catch (e) { /* spraak kan niet op dit toestel: niet erg */ } }

// rolkaart ingedrukt houden
app.addEventListener('pointerdown', e => { if (e.target.closest('[data-hold]')) { ui.open = true; render(); buzz(15); } });
const los = () => { if (ui.open && K && K.s.fase === 'rollen') { ui.open = false; render(); } };
app.addEventListener('pointerup', los); app.addEventListener('pointercancel', los);
app.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { goHome(); },
  settings() { ui.sheet = 'settings'; },
  rollen() { ui.sheet = 'rollen'; },
  menu() { ui.sheet = 'menu'; },
  close() { ui.sheet = null; },
  set({ el }) { S[el.dataset.k] = el.dataset.k === 'praat' ? +el.dataset.v : el.dataset.v; saveS(); if (G.role === 'host') G.lobbyChanged(); },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); },
  rol({ el }) { const r = el.dataset.r, i = S.extra.indexOf(r); if (i >= 0) S.extra.splice(i, 1); else S.extra.push(r); saveS(); },
  host() {
    view = 'host';
    G.openHost(TV ? null : { name: G.myName() || 'Jij' });
    try { speechSynthesis.getVoices(); } catch (err) { /* spraak kan niet op dit toestel: niet erg */ }
    return [];
  },
  join() { view = 'join'; G.openJoin(); return []; },
  hoststart() { hostStart(); return []; },
  kies({ el, t }) { if (!t) return []; ui.keuze = +el.dataset.i; buzz(8); },
  kies2({ el }) {
    const i = +el.dataset.i;
    if (ui.keuze === i) ui.keuze = null; else if (ui.keuze2 === i) ui.keuze2 = null; else if (ui.keuze == null) ui.keuze = i; else ui.keuze2 = i;
    buzz(8);
  },
  gif({ el }) { const i = +el.dataset.i; ui.gif = ui.gif === i ? null : i; },
  leven() { ui.leven = !ui.leven; },
  blanco() { doe({ k: 'kies', doel: -1 }); return []; },
  klaar() { ui.open = false; doe({ k: 'klaar' }); return []; },
  bevestig({ t }) {
    if (!t) return [];
    if (t.soort === 'dichter') doe({ k: 'dichter', a: ui.keuze, b: ui.keuze2 });
      else if (t.soort === 'alchemist') doe({ k: 'alchemist', leven: ui.leven, gif: ui.gif });
      else if (ui.keuze != null) doe({ k: 'kies', doel: ui.keuze });
    buzz(20);
    return [];
  },
  stemmen() { if (G.role === 'host' && M && M.s.fase === 'discussie') { W.verder(M.s, null, false, true); stap(); commit(); } return []; },
  volgende() { if (G.role === 'host' && M) { W.verder(M.s, null, false, false); stap(); commit(); } return []; },
  forceer() { ui.sheet = null; if (G.role === 'host' && M) { W.verder(M.s, null, false, true); stap(); commit(); } return []; },
  opnieuw() { if (G.role === 'host' && M) { G.started = false; hostStartOpnieuw(); } return []; },
  leave() { goHome(); }
};

window.W2Spel.groepKlik(app, { G, ui, render, KNOP, extra: () => ({ t: K && K.s.taak }) });
function hostStartOpnieuw() {
  const s = W.nieuw(M.plekken.map(i => G.seats[i].name), { extra: S.extra, kroon: S.kroon });
  s.leider = M.leider;
  M = { gid: uid(), seq: 0, s, plekken: M.plekken, leider: M.leider, tot: null };
  vorigeFase = null; G.start(M); stap(); commit();
}
app.addEventListener('input', e => { G.handleInput(e); });
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (view === 'game') { ui.sheet = 'menu'; render(); return true; }
  if (view !== 'home') { goHome(); render(); return true; }
  return false;
};
render();
})();
