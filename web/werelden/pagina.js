// werelden: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.WERELDEN;
const app = document.getElementById('app');
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } } };
const esc = window.W2Spel.esc;
const S = Object.assign({ sound: true, vibrate: true, snel: false, local: null, vrijWereld: 'regenboog', vrijCpu: ['normal'] }, store.get('lw-settings', {}));
const saveS = () => store.set('lw-settings', S);
const voortgang = store.get('lw-voortgang', {});     // {wereld: sterren}
const beste = store.get('lw-best', {});              // {wereld: hoogste score}
const LEVELS = { easy: 'makkelijk', normal: 'normaal', strong: 'sterk' };
const GKEY = m => 'lw-game-' + m;
const CPU_NAMEN = [['🧭', 'Dr. Dobbel'], ['🔦', 'Lotje Lantaarn'], ['🗺️', 'Opa Kompas'], ['🎒', 'Juf Jungle'], ['🪢', 'Max Moeras']];
const mijnNaam = () => { try { return (localStorage.getItem('w2-name') || '').trim(); } catch (e) { return ''; } };

let M = null, view = 'home';
const ui = { sheet: null, sel: { ks: null, gs: null }, bekijk: null, anim: null, busy: false, log: [], wereld: null, token: 0 };

// ------------------------------------------------------------------ geluid
const tone = window.W2Spel.toon({ aan: () => S.sound, vol: 0.1, aanzet: 0.008 });
const sRoll = () => { for (let i = 0; i < 9; i++) tone(170 + Math.random() * 280, 0.035, 'square', 0.045, i * 0.05); };
const sTik = () => tone(700, 0.05, 'triangle', 0.07);
const sSchrijf = () => { tone(520, 0.08, 'triangle', 0.08); tone(780, 0.12, 'triangle', 0.08, 0.06); };
const sBrug = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.11, i * 0.08)); };
const sSchat = () => { tone(1180, 0.12, 'sine', 0.08); tone(1580, 0.2, 'sine', 0.07, 0.07); };
const sNee = () => tone(180, 0.18, 'sawtooth', 0.05);
const buzz = window.W2Spel.tril(() => S.vibrate);
function toast(t, ms) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), ms || 1900); }

// ------------------------------------------------------------------ werelden tekenen (eigen, simpele plaatjes)
function art(id) {
  const A = {
    regenboog: `<rect width="160" height="100" fill="#0b0820"/><g fill="#fff">${[[12, 14], [40, 30], [70, 10], [130, 20], [150, 44], [100, 36], [22, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>
      ${['#e5484d', '#ff8a2b', '#f2c94c', '#3fbf6a', '#3f8cff', '#a56bff'].map((c, i) => `<path d="M-10 ${96 - i * 4}C40 ${60 - i * 4} 90 ${110 - i * 4} 170 ${48 - i * 4}" stroke="${c}" stroke-width="4.5" fill="none"/>`).join('')}
      <circle cx="124" cy="22" r="9" fill="#ffd24a"/><path d="M124 13l2.6 6 6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2-4.8-4.2 6.4-.6z" fill="#fff6b0"/>`,
    grot: `<rect width="160" height="100" fill="#07090d"/><path d="M0 0h160v28c-12 10-20-4-32 6s-18 2-26 12-22-6-34 4-24-2-36 6S8 48 0 40z" fill="#1a2230"/>
      <path d="M0 100V78c20-8 40 2 60-4s40-10 60-2 30 2 40-2v30z" fill="#141a24"/><path d="M10 86h140" stroke="#3f8cff" stroke-width="3" opacity=".5"/>
      <g fill="#05070a">${[[40, 44], [70, 36], [100, 50], [122, 38]].map(([x, y]) => `<path d="M${x} ${y}q-6-6-12-2 4 0 5 4-4-1-6 2 6-2 13 4 7-6 13-4-2-3-6-2 1-4 5-4-6-4-12 2z"/>`).join('')}</g>
      <rect x="62" y="60" width="36" height="16" rx="3" fill="#0d1a2a" stroke="#f2c94c" stroke-width="1.5"/><path d="M66 70h8M78 66h14M78 72h10" stroke="#f2c94c" stroke-width="1.5"/>`,
    zwartland: `<rect width="160" height="100" fill="#1a0b07"/><circle cx="118" cy="24" r="16" fill="#ff6a3d" opacity=".35"/>
      <path d="M70 100L104 34l8 6 8-6 30 66z" fill="#2a120b"/><path d="M104 34l8 6 8-6-4-8h-8z" fill="#ff6a3d"/><path d="M108 40q4 30-8 60" stroke="#ff6a3d" stroke-width="3" fill="none"/>
      <path d="M20 100V40l6-10 6 10v60z" fill="#120806"/><path d="M26 22l-4-6h8z" fill="#120806"/><ellipse cx="26" cy="24" rx="7" ry="3.4" fill="#ffb347"/><ellipse cx="26" cy="24" rx="1.4" ry="3" fill="#120806"/>
      <path d="M0 100V86c30-6 60 4 90-2s50 0 70-4v20z" fill="#0d0504"/>`,
    toverkasteel: `<rect width="160" height="100" fill="#0c0b1c"/><g fill="#fff">${[[14, 12], [36, 26], [64, 8], [140, 16], [152, 40], [110, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')}</g>
      <circle cx="132" cy="26" r="11" fill="#f5efd0"/><circle cx="137" cy="22" r="10" fill="#0c0b1c"/>
      <g fill="#2a2550"><rect x="40" y="46" width="80" height="40"/><rect x="34" y="30" width="16" height="56"/><rect x="72" y="22" width="16" height="64"/><rect x="108" y="36" width="14" height="50"/></g>
      <g fill="#c9a2ff"><path d="M34 30l8-16 8 16zM72 22l8-18 8 18zM108 36l7-14 7 14z"/></g><g fill="#ffd24a"><rect x="40" y="40" width="4" height="6"/><rect x="78" y="34" width="4" height="6"/><rect x="60" y="56" width="4" height="7"/><rect x="96" y="56" width="4" height="7"/></g>
      <path d="M0 100V84c40-8 80 6 160-4v20z" fill="#14112b"/>`,
    woestijn: `<rect width="160" height="100" fill="#2a1a0b"/><rect width="160" height="60" fill="#d98c3a"/><circle cx="56" cy="30" r="12" fill="#fff2c4"/><circle cx="88" cy="40" r="8" fill="#ffd27a"/>
      <path d="M0 64c30-12 50 4 80-4s50-12 80-2v42H0z" fill="#c57a2c"/><path d="M0 80c40-10 70 8 100 0s40-6 60-2v22H0z" fill="#a8621f"/>
      <path d="M120 62c4-6 10-6 14 0" stroke="#5a3410" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="20" cy="66" r="4" fill="#ffd27a" opacity=".7"/>`,
    dino: `<rect width="160" height="100" fill="#0f2617"/><circle cx="130" cy="22" r="12" fill="#ffd27a" opacity=".6"/>
      <path d="M0 100V60c20-14 40-6 60-14s30-20 50-10 30 10 50 4v60z" fill="#163a22"/>
      <path d="M60 78c2-14 14-22 30-20l12-10 8 2-4 6h6l-2 4-10 2c-2 10-6 18-14 22l-2 10h-6l1-8h-8l-2 8h-6l2-10c-4-2-6-4-5-6z" fill="#06130b"/>
      <g stroke="#8fe36b" stroke-width="3" fill="none" stroke-linecap="round">${[10, 26, 140, 152].map(x => `<path d="M${x} 100q-6-20 4-36M${x} 86q-10-6-14-2M${x} 78q10-6 14-2"/>`).join('')}</g>
      <path d="M0 92h160" stroke="#f2c94c" stroke-width="2" stroke-dasharray="6 4"/>`,
    chocolade: `<rect width="160" height="100" fill="#2f1a10"/><path d="M0 70c30-10 50 10 80 0s50-10 80 0v30H0z" fill="#6b3a1c"/><path d="M0 80c30-8 50 8 80 0s50-8 80 0" stroke="#8a4d26" stroke-width="3" fill="none"/>
      <rect x="20" y="20" width="44" height="30" rx="4" fill="#5a2f14" stroke="#ffcf5a" stroke-width="2"/><path d="M34 20v30M50 20v30M20 35h44" stroke="#3a1d0b" stroke-width="2"/>
      ${[[96, 30, '#e5484d'], [116, 22, '#3fbf6a'], [136, 34, '#3f8cff']].map(([x, y, c]) => `<g><circle cx="${x}" cy="${y}" r="8" fill="${c}"/><path d="M${x - 8} ${y}l-6-5v10zM${x + 8} ${y}l6-5v10z" fill="${c}"/></g>`).join('')}
      <rect x="118" y="50" width="22" height="12" rx="2" fill="#ffcf5a"/>`,
    ondersteboven: `<rect width="160" height="100" fill="#22080e"/><path d="M0 50h160" stroke="#ff4d5e" stroke-width="1" opacity=".6"/>
      <g fill="#3a0f18">${[20, 60, 100, 140].map(x => `<path d="M${x} 50v-20l-8 8m8-12l8 8M${x} 50v20l-8-8m8 12l8-8" stroke="#3a0f18" stroke-width="3"/>`).join('')}</g>
      <g>${['#e5484d', '#f2c94c', '#3f8cff', '#3fbf6a', '#ff8a2b', '#a56bff', '#e5484d', '#f2c94c'].map((c, i) => `<circle cx="${12 + i * 19}" cy="${14 + (i % 2) * 4}" r="3" fill="${c}"/>`).join('')}<path d="M0 12q20 10 40 2t40 2 40-2 40 4" stroke="#222" fill="none"/></g>
      <g fill="#ffffff22">${[[30, 80], [80, 66], [130, 86], [50, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g>`,
    piraten: `<rect width="160" height="100" fill="#0b2533"/><path d="M0 72c20-6 40 6 60 0s40-6 60 0 30 4 40 0v28H0z" fill="#06506a"/><path d="M0 84c20-4 40 4 60 0s40-4 60 0 30 3 40 0" stroke="#3fd2c7" stroke-width="2" fill="none" opacity=".6"/>
      <path d="M50 70h56l-8 12H58z" fill="#3a2414"/><path d="M78 70V20" stroke="#3a2414" stroke-width="3"/><path d="M80 24h28l-6 18 6 18H80z" fill="#e9e1cc"/><path d="M76 26H52l5 16-5 16h24z" fill="#e9e1cc"/>
      <path d="M78 20h12v7H78z" fill="#111"/><circle cx="83" cy="23.5" r="1.6" fill="#fff"/><circle cx="130" cy="26" r="9" fill="#f5efd0" opacity=".8"/>`,
    smaragd: `<rect width="160" height="100" fill="#0b2a1a"/><g fill="#3ee07f">${[[60, 20, 14], [80, 8, 16], [100, 24, 12], [70, 30, 10], [92, 32, 10]].map(([x, y, w]) => `<path d="M${x} ${y}l${w / 2} -10 ${w / 2} 10v${60 - y}h-${w}z"/>`).join('')}</g>
      <g fill="#1f9a52">${[[48, 40, 12], [112, 38, 12]].map(([x, y, w]) => `<path d="M${x} ${y}l${w / 2} -8 ${w / 2} 8v${30}h-${w}z"/>`).join('')}</g>
      <path d="M0 100L70 70h20l70 30z" fill="#f2c94c"/><path d="M20 92h30M60 80h40M110 92h30" stroke="#c9a02a" stroke-width="2"/><path d="M130 12c8 0 10 8 4 12s-2 10 4 12" stroke="#9ab" stroke-width="3" fill="none"/>`,
    blokken: `<rect width="160" height="100" fill="#7cc7ff"/><rect y="50" width="160" height="50" fill="#5e3a1e"/><g fill="#7ccf3a">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 16}" y="${46 + (i % 3) * 4}" width="16" height="8"/>`).join('')}</g>
      <g fill="#3d2a17">${[[16, 70], [48, 86], [96, 70], [128, 86], [64, 62]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="16"/>`).join('')}</g>
      <g fill="#5ef2e6"><rect x="112" y="70" width="8" height="8"/><rect x="36" y="84" width="8" height="8"/></g>
      <rect x="26" y="18" width="12" height="28" fill="#6b4a2a"/><rect x="16" y="6" width="32" height="16" fill="#2f8a2a"/><rect x="128" y="10" width="14" height="14" fill="#fff6b0"/>`,
    atlantis: `<rect width="160" height="100" fill="#06203a"/><g fill="#4fc3ff" opacity=".18">${[0, 1, 2, 3].map(i => `<path d="M${i * 44} 0l24 0-30 100h-24z"/>`).join('')}</g>
      <g fill="#bfe6ff"><rect x="40" y="40" width="80" height="6"/><path d="M36 40l44-16 44 16z"/>${[46, 62, 78, 94, 108].map(x => `<rect x="${x}" y="46" width="7" height="34"/>`).join('')}<rect x="36" y="80" width="88" height="6"/></g>
      <g fill="none" stroke="#bfe6ff" opacity=".6">${[[20, 60], [26, 46], [140, 70], [134, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g><path d="M0 100V90c30-6 60 2 90-2s50-2 70 0v12z" fill="#04172a"/>`
  };
  return `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${A[id] || ''}</svg>`;
}
function zetKleuren(w) {
  const r = document.documentElement.style;
  r.setProperty('--bg', w ? w.kleur.bg : '#0b0820'); r.setProperty('--bg2', w ? w.kleur.bg2 : '#16123a');
  r.setProperty('--acc', w ? w.kleur.acc : '#ff7ad9'); r.setProperty('--ink', w ? w.kleur.ink : '#2a0420');
}

// ------------------------------------------------------------------ spel
const W = () => E.wereld(M.wereld);
const isMens = p => M && M.spelers[p] && M.spelers[p].type === 'human';
const mensen = () => M.spelers.map((s, i) => i).filter(isMens);
function bewaar() { if (M) store.set(GKEY(M.mode), M); }
/** Welk blad laten we zien? Gekozen, of wie nu aan zet is (als dat een mens is), of de (laatste) mens. */
function blad() {
  if (ui.bekijk != null && M.spelers[ui.bekijk]) return ui.bekijk;
  const p = E.aanZet(M);
  if (p >= 0 && isMens(p)) return p;
  const m = mensen();
  return m.length ? m[0] : 0;
}
function padNaam(c) { const w = W(); return w.paden[c][0] + ' ' + w.paden[c][1]; }
function verwerk(p, gebeurd) {
  if (!gebeurd) return;
  const naam = M.spelers[p].name, mens = isMens(p);
  for (const g of gebeurd) {
    if (Object.prototype.hasOwnProperty.call(GEBEURD, g.k)) GEBEURD[g.k](g, naam, mens);
  }
  ui.log = ui.log.slice(-4);
}
function gekozenRegel(g, naam) {
  const w = W(), pad = w.paden[g.c][0];
  if (g.doel === 'inzet') return `${naam}: inzet op ${pad}`;
  if (g.doel === 'top') return `${naam}: schat bovenaan ${pad}`;
  return `${naam}: ${pad} ${E.waarde(g.n)}`;
}
/** Wat er na een zet gebeurd is: regel in het logboek, geluid, trilling of melding. */
const GEBEURD = {
  gekozen(g, naam) { ui.log.push(gekozenRegel(g, naam)); sSchrijf(); },
  weiger(g, naam, mens) { ui.log.push(`${naam}: weigert`); if (mens) sNee(); },
  versneld(g, naam) { ui.log.push(`${naam}: ⏩ ${W().paden[g.c][0]} ${g.v}`); sTik(); },
  schat() { sSchat(); },
  brug(g, naam) { if (g.ja) { sBrug(); buzz([30, 40, 60]); toast(`🌉 ${naam}: brug! +${E.instellingen(M.wereld).brug}`); } },
  versnel(g, naam, mens) { if (mens) buzz([20, 30, 20]); },
  uitgeput(g, naam, mens) { if (mens) { toast('💀 Uitgeput: je weigerkolom telt niet meer mee', 2600); buzz(80); } },
  einde() { ui.sheet = 'result'; eind(); },
};
function doe(p, a) {
  const g = E.doe(M, p, a);
  if (!g) return false;
  ui.sel = { ks: null, gs: null };
  verwerk(p, g);
  bewaar(); render(); schedule();
  return true;
}
function rol() {
  if (!E.rol(M)) return;
  ui.log = []; ui.sel = { ks: null, gs: null }; ui.anim = M.seq;
  sRoll(); buzz(15);
  bewaar(); render(); schedule();
}
function eind() {
  const m = mensen();
  if (!m.length) return;
  if (M.mode === 'avontuur') {
    const p = m[0], st = E.sterren(M, p), sc = E.score(M, p).totaal;
    M.uitslagSterren = st;
    if (st > (voortgang[M.wereld] || 0)) { voortgang[M.wereld] = st; store.set('lw-voortgang', voortgang); }
    if (sc > (beste[M.wereld] || -9999)) { beste[M.wereld] = sc; store.set('lw-best', beste); }
  } else {
    m.forEach(p => { const sc = E.score(M, p).totaal; if (sc > (beste[M.wereld] || -9999)) { beste[M.wereld] = sc; store.set('lw-best', beste); } });
  }
  bewaar();
}

// ------------------------------------------------------------------ de computer
let cpuTimer = null;
/** Mag speler p nu opnieuw gooien (hij gooide zelf en er is nog niets gekozen)? */
const magHerwerpen = p => p === M.actief && M.rij[0] === p && !M.versnel && !M.keuzeActief;
const cpuNog = (gid, seq) => M && M.gid === gid && M.seq === seq && view === 'game';
function schedule() {
  clearTimeout(cpuTimer);
  if (!M || view !== 'game' || M.over) return;
  const p = E.aanZet(M);
  if (p < 0 || isMens(p)) return;
  const gid = M.gid, seq = M.seq, lvl = M.spelers[p].level || 'normal';
  const wacht = (S.snel ? 0.45 : 1) * (M.fase === 'gooien' ? 700 : M.versnel ? 650 : 1000);
  cpuTimer = setTimeout(() => {
    if (!cpuNog(gid, seq)) return;
    if (M.fase === 'gooien') return rol();
    if (magHerwerpen(p) && E.computerHerworp(M, p, lvl) && E.herworp(M, p)) {
      ui.log.push(M.spelers[p].name + ': gooit opnieuw'); ui.anim = M.seq; sRoll(); bewaar(); render(); schedule(); return;
    }
    const a = E.computer(M, p, lvl);
    if (!a || !doe(p, a)) doe(p, { k: 'weiger' });
  }, wacht);
}

// ------------------------------------------------------------------ tekenen
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'
};
const sterHTML = (n, max) => '★'.repeat(n) + `<i>${'★'.repeat((max || 3) - n)}</i>`;
const ontgrendeld = i => i === 0 || (voortgang[E.WERELDEN[i - 1].id] || 0) >= 1;

function vHome() {
  zetKleuren(null);
  const av = store.get(GKEY('avontuur'), null), vr = store.get(GKEY('vrij'), null);
  const loopt = g => g && !g.over && g.gid;
  const totSter = E.WERELDEN.reduce((a, w) => a + (voortgang[w.id] || 0), 0);
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="settings" aria-label="Instellingen">${IC.gear}</button></div>
    <div class="hero"><div><h1>Verloren Werelden</h1><p class="muted" style="margin-top:8px">Dobbel je een weg door twaalf bekende werelden</p></div>
      <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="20" fill="#16123a"/>
        <g transform="rotate(-10 30 40)"><rect x="12" y="22" width="34" height="34" rx="8" fill="#3fbf6a"/><text x="29" y="46" font-size="20" text-anchor="middle">🗺️</text></g>
        <g transform="rotate(8 68 54)"><rect x="50" y="38" width="34" height="34" rx="8" fill="#fbf6ea"/><text x="67" y="64" font-size="24" font-weight="800" text-anchor="middle" fill="#1d1a16" font-family="Bricolage Grotesque">7</text></g>
        <path d="M14 86q20-12 36-2t36-4" stroke="#ff7ad9" stroke-width="3" fill="none" stroke-dasharray="4 4"/></svg></div>
    ${loopt(av) ? `<div class="resume"><button class="btn" data-a="resume" data-m="avontuur">Verder in ${esc(E.wereld(av.wereld).naam)} · beurt ${av.beurt}</button></div>` : ''}
    ${loopt(vr) ? `<div class="resume"><button class="btn quiet" data-a="resume" data-m="vrij">Verder met vrij spel (${esc(E.wereld(vr.wereld).naam)})</button></div>` : ''}
    <div class="top" style="margin-top:4px"><h2 style="font-size:22px">Avontuur</h2><span class="muted" style="font-size:14px">★ ${totSter} van ${E.WERELDEN.length * 3}</span></div>
    <div class="map">${E.WERELDEN.map((w, i) => {
      const open = ontgrendeld(i), st = voortgang[w.id] || 0;
      return `<button class="wcard${open ? '' : ' locked'}" style="--wbg2:${w.kleur.bg2}" data-a="wereld" data-w="${w.id}" ${open ? '' : 'aria-disabled="true"'}>
        <span class="art">${art(w.id)}</span><span class="nr">${i + 1}</span>
        <span class="txt"><b>${esc(w.naam)}</b><small>${esc(w.kort)}</small><span class="stars">${open ? sterHTML(st) : ''}${open && beste[w.id] != null ? ` <small style="letter-spacing:0;color:var(--muted)">· beste ${beste[w.id]}</small>` : ''}</span></span>
        ${open ? '' : '<span class="lock">🔒</span>'}</button>`;
    }).join('')}</div>
    <h2 style="font-size:22px;margin-top:6px">Samen spelen</h2>
    <div class="choices">
      ${window.W2Potje ? window.W2Potje.regel('werelden') : ''}
      <button class="choice" data-a="vrij"><span class="ic">🎲</span><span><b>Vrij spel</b><span>Elke wereld, 2 tot 5 spelers op één telefoon, met of zonder computer</span></span></button>
      <button class="btn quiet" data-a="rules">Spelregels</button>
    </div></div>`;
}
function vVrij() {
  zetKleuren(E.wereld(S.vrijWereld));
  const L = S.local || (S.local = [{ name: mijnNaam() || 'Speler 1', type: 'human' }, { name: 'Computer', type: 'cpu', level: 'normal' }]);
  return `<div class="wrap"><div class="top"><button class="back" data-a="home">${IC.back} Verloren Werelden</button></div>
    <h1 style="font-size:32px">Vrij spel</h1>
    <div class="group"><span class="t">Welke wereld?</span><div class="wpick">${E.WERELDEN.map(w => `<button data-a="vw" data-w="${w.id}" aria-pressed="${S.vrijWereld === w.id}">${art(w.id)}<span>${esc(w.naam)}</span></button>`).join('')}</div>
      <div class="twist"><b>${esc(E.wereld(S.vrijWereld).naam)}:</b> ${esc(E.wereld(S.vrijWereld).twist)}</div></div>
    <div class="group"><span class="t">Wie doen er mee?</span>
    <div class="list">${L.map((p, i) => `<div class="prow">${p.type === 'cpu' ? `<b style="flex:1">🤖 Computer · ${LEVELS[p.level || 'normal']}</b><button data-a="lvl" data-i="${i}">Niveau</button>` : `<input data-in="pname" data-i="${i}" value="${esc(p.name)}" maxlength="14" aria-label="Naam">`}${L.length > 2 ? `<button data-a="pdel" data-i="${i}" aria-label="Weghalen">✕</button>` : ''}</div>`).join('')}</div>
    <div class="btnrow"><button class="btn quiet" data-a="padd" ${L.length >= 5 ? 'disabled' : ''}>+ Speler</button><button class="btn quiet" data-a="pcpu" ${L.length >= 5 ? 'disabled' : ''}>+ Computer</button></div></div>
    <p class="note">Iedereen speelt op deze telefoon; het blad van wie aan de beurt is komt vanzelf in beeld. Er is niets geheim.</p>
    <button class="btn" data-a="startvrij">Beginnen</button></div>`;
}

function dieHTML(soort, i, waarde, st) {
  const cls = ['die', soort === 'k' ? 'k' : 'g'].concat(['sel', 'taken', 'fit', 'nofit', 'roll', 'ghost'].filter(s => st[s]));
  const w = W();
  const inner = soort === 'k'
    ? `<span aria-hidden="true">${w.paden[waarde][0]}</span>`
    : `${waarde}${waarde === 0 ? '<small>10 · inzet</small>' : ''}`;
  const lab = soort === 'k' ? 'Kleur ' + E.KLEURNAAM[waarde] + ' (' + w.paden[waarde][1] + ')' : 'Getal ' + waarde;
  return `<button class="${cls.join(' ')}" data-a="die" data-s="${soort}" data-i="${i}" style="${soort === 'k' ? `background:${E.KLEUREN[waarde]}` : ''}" aria-label="${esc(lab)}" ${st.taken ? 'aria-disabled="true"' : ''}>${inner}</button>`;
}
/** Huidige selectie → {c, n, doelen} of null */
function keuze(p) {
  const s = ui.sel;
  if (s.ks == null || s.gs == null || !M.stenen) return null;
  const c = M.stenen.kleur[s.ks], n = M.stenen.getal[s.gs];
  return { c, n, doelen: E.doelen(E.instellingen(M.wereld), M.bladen[p], c, n) };
}
function vTray() {
  const p = E.aanZet(M), mens = p >= 0 && isMens(p);
  if (M.fase === 'gooien') return trayGooien(mens);
  const opts = mens && !M.versnel ? E.opties(M, p) : [];
  const { kleur, getal } = trayStenen(p, mens, opts);
  const { status, acts } = trayStatus(p, mens, opts);
  return `<div class="tray"><div class="drow">${kleur}</div><div class="drow">${getal}</div>
    <div class="status">${status}</div>${acts ? `<div class="acts">${acts}</div>` : ''}
    ${ui.log.length ? `<div class="log">${ui.log.map(esc).join(' · ')}</div>` : ''}</div>`;
}

/** Bak voordat er gegooid is: lege stenen en de knop Gooien. */
function trayGooien(mens) {
  const g = M.spelers[M.actief];
  const ghost = [0, 1, 2].map(i => dieHTML('g', i, 0, { ghost: true })).join('');
  return `<div class="tray"><div class="drow">${ghost}</div>
      <div class="status">${mens ? (mensen().length > 1 ? esc(g.name) + ', gooi!' : 'Jij gooit!') : esc(g.name) + ' gooit…'}<small>${mens ? 'Jij kiest als eerste een kleur en een getal; de anderen kiezen uit wat overblijft' : ''}</small></div>
      ${mens ? '<button class="btn" data-a="roll">🎲 Gooien</button>' : ''}</div>`;
}

/** De gegooide kleur- en getalstenen, met wat past, wat niet past en wat al gepakt is. */
function trayStenen(p, mens, opts) {
  const rollNu = ui.animSeen !== ui.anim && ui.anim != null; if (rollNu) setTimeout(() => { ui.animSeen = ui.anim; }, 0);
  const actNaam = M.spelers[M.actief].name;
  const kSel = ui.sel.ks != null ? M.stenen.kleur[ui.sel.ks] : null, gSel = ui.sel.gs != null ? M.stenen.getal[ui.sel.gs] : null;
  const steen = (soort, i, waarde, ander, past) => {
    const sleutel = soort === 'k' ? 'ks' : 'gs';
    const taken = M.keuzeActief && M.keuzeActief[sleutel] === i && p !== M.actief;
    const kijk = mens && ander != null && !taken;
    const fit = kijk && opts.some(past);
    return dieHTML(soort, i, waarde, { sel: ui.sel[sleutel] === i, taken, fit: fit && ui.sel[sleutel] !== i, nofit: kijk && !fit, roll: rollNu, who: taken ? actNaam : '' });
  };
  const kleur = M.stenen.kleur.map((c, i) => steen('k', i, c, gSel, o => o.c === c && o.n === gSel)).join('');
  const getal = M.stenen.getal.map((n, i) => steen('g', i, n, kSel, o => o.c === kSel && o.n === n)).join('');
  return { kleur, getal };
}

/** Wat er onder de stenen staat (uitleg) en welke knoppen erbij horen. */
function trayStatus(p, mens, opts) {
  let status = '', acts = '';
  if (M.versnel) {
    if (mens) { status = `⏩ Versnellen${M.versnel.n > 1 ? ' (' + M.versnel.n + '×)' : ''}!<small>Tik op een pad: leeg pad begint met ${E.instellingen(M.wereld).omlaag ? '10' : '1'}, anders komt het laatste getal er nog een keer bij</small>`; acts = '<button class="btn quiet" data-a="stop">Niet versnellen</button>'; }
    else status = esc(M.spelers[p].name) + ' versnelt…';
  } else if (!mens) status = esc(M.spelers[p].name) + ' kiest…';
  else {
    ({ status, acts } = trayKies(p, opts));
    const b = M.bladen[p];
    const her = p === M.actief && !M.keuzeActief && M.herworp[p] > 0 ? `<button class="btn quiet sm" data-a="herworp">🔄 Opnieuw gooien (${M.herworp[p]})</button>` : '';
    acts += `<div class="btnrow"><button class="btn quiet sm" data-a="weiger">${b.weiger === 8 ? '⚠️ Weigeren (uitgeput!)' : 'Weigeren'}</button>${her}</div>`;
  }
  return { status, acts };
}

/** Een mens aan zet: wat er past bij de gekozen stenen, en de knoppen om het op te schrijven. */
function trayKies(p, opts) {
  const wie = mensen().length > 1 ? esc(M.spelers[p].name) + ', ' : '';
  const k = keuze(p);
  if (!opts.length) return { status: `${wie}er past niets<small>Weigeren is de enige keuze</small>`, acts: '' };
  if (!k) return { status: nogKiezen(p, wie), acts: '' };
  if (!k.doelen.length) return { status: `Past niet<small>${pastNiet(p, k)}</small>`, acts: '' };
  const v = E.waarde(k.n), nm = esc(padNaam(k.c));
  return { status: `${W().paden[k.c][0]} ${v}`, acts: k.doelen.map(d => doelKnop(d, k, v, nm)).join('') };
}
function nogKiezen(p, wie) {
  const actNaam = M.spelers[M.actief].name;
  return `${wie}${p === M.actief ? 'kies een kleur en een getal' : 'kies uit wat overblijft'}<small>${ui.sel.ks != null || ui.sel.gs != null ? 'Groen omrand = past' : 'Of tik op een pad met een groene stip'}${p !== M.actief && M.keuzeActief ? ' · grijs = gepakt door ' + esc(actNaam) : ''}</small>`;
}
/** Waarom de gekozen kleur en het getal niet passen: pad vol, of het getal gaat de verkeerde kant op. */
function pastNiet(p, k) {
  const b = M.bladen[p], L = b.pad[k.c].length;
  if (L >= E.VAKKEN) return 'Dit pad is vol' + (b.top[k.c] ? ' en de schat is al binnen' : '');
  return 'Op ' + esc(padNaam(k.c)) + ' staat al ' + b.pad[k.c][L - 1] + (E.instellingen(M.wereld).omlaag ? '; je mag alleen gelijk of lager' : '; je mag alleen gelijk of hoger');
}
function doelKnop(d, k, v, nm) {
  if (d === 'inzet') return `<button class="btn" data-a="kies" data-d="inzet">Inzet ×${E.instellingen(M.wereld).inzet} op ${nm}</button>`;
  if (d === 'top') return `<button class="btn" data-a="kies" data-d="top">🏺 Schat bovenaan ${nm}</button>`;
  return `<button class="btn${k.doelen.includes('inzet') ? ' quiet' : ''}" data-a="kies" data-d="pad">${v} schrijven op ${nm}</button>`;
}
function vBlad(p) {
  const I = E.instellingen(M.wereld), b = M.bladen[p], w = W(), sc = E.score(M, p, I);
  const aan = E.aanZet(M), mijnZet = aan === p && isMens(p) && M.fase === 'kiezen';
  const opts = mijnZet && !M.versnel ? E.opties(M, p) : [];
  const k = mijnZet && !M.versnel ? keuze(p) : null;
  const doelC = k && k.doelen.length ? k.c : -1;
  let h = '';
  // koppen
  h += bladKop({ b, doelC, k, mijnZet, opts, w });
  h += bladVakjes({ I, b, doelC, k, mijnZet });
  // inzet-cirkels
  h += bladInzet({ I, b, doelC, k, sc });
  const brugLabel = { schat: '🏺', weiger: '✋' };
  const bruggen = E.BRUGGEN.map(key => {
    const lab = brugLabel[key] || w.paden[+key[1]][0], st = b.brug[key];
    const cls = st === 'ja' ? 'ja' : st === 'nee' ? 'nee' : M.geclaimd[key] != null ? 'weg' : '';
    return `<i class="${cls}" title="Brug">${lab}${st === 'ja' ? ' +' + I.brug : ''}</i>`;
  }).join('');
  return `<div class="blad"><div class="wie">${esc(M.spelers[p].name)}<span>${M.spelers.length > 1 ? 'tik op een naam voor een ander blad' : ''}</span></div>
    <div class="grid">${h}</div>
    <div class="tot"><div><div style="font-size:11px;font-weight:700;margin-bottom:3px">BRUGGEN (7e vakje) · ${I.brug} punten voor wie er als eerste is</div><div class="bruggen">${bruggen}</div></div><div style="text-align:right">totaal<br><b>${sc.totaal}</b></div></div></div>`;
}
/** Blad: de koppen en de schatten bovenaan. */
/** Is pad c met doel d (pad, top of inzet) waar de gekozen stenen heen kunnen? */
const isDoel = (k, doelC, c, d) => Boolean(k && doelC === c && k.doelen.includes(d));
const padKop = (w, c, versnel, dot) => `<button class="hd${versnel ? ' pick' : ''}" style="background:${E.KLEUREN[c]}" data-a="col" data-c="${c}" aria-label="${esc(w.paden[c][1])}">${w.paden[c][0]}${dot ? '<span class="dot"></span>' : ''}</button>`;
const schatBoven = (b, c, doel) => `<button class="cel top${b.top[c] ? ' ok' : ''}${doel ? ' doel' : ''}" data-a="col" data-c="${c}" aria-label="Schat bovenaan">🏺</button>`;
function bladKop({ b, doelC, k, mijnZet, opts, w }) {
  let h = '';
  const versnellen = Boolean(mijnZet && M.versnel);
  for (let c = 0; c < E.PADEN; c++) {
    h += padKop(w, c, versnellen && E.kanVersnellen(b, c), opts.some(o => o.c === c));
  }
  h += '<div class="hd x" title="Schatten">🏺</div><div class="hd x" title="Weigeren">✋</div>';
  // schat bovenaan
  for (let c = 0; c < E.PADEN; c++) h += schatBoven(b, c, isDoel(k, doelC, c, 'top') || (versnellen && b.pad[c].length >= E.VAKKEN && !b.top[c]));
  h += `<div class="lbl">${E.SCHAT_PUNTEN[b.schat]}</div><div class="lbl">${b.weiger >= 9 ? '0' : E.WEIGER_PUNTEN[b.weiger]}</div>`;
  return h;
}
/** Blad: de vakjes van de paden met de schatten- en weigerkolom, van boven naar beneden. */
function bladVakjes({ I, b, doelC, k, mijnZet }) {
  let h = '';
  for (let r = E.VAKKEN - 1; r >= 0; r--) {
    for (let c = 0; c < E.PADEN; c++) h += padVak({ I, b, doelC, k, mijnZet }, r, c);
    h += schatWeigerVak(b, r);
  }
  return h;
}
const VAK_TEKEN = { A: '⏩', S: '🏺' };
/** Eén vakje van een pad op het blad. */
function padVak({ I, b, doelC, k, mijnZet }, r, c) {
  const v = b.pad[c][r], s = I.bord[c][r], L = b.pad[c].length;
  const doel = r === L && (isDoel(k, doelC, c, 'pad') || (mijnZet && M.versnel && E.kanVersnellen(b, c)));
  const ic = VAK_TEKEN[s] || '';
  const cls = ['cel']; if (r === E.BRUG_VAK) cls.push('brug'); if (v == null) cls.push('e'); if (doel) cls.push('doel');
  return `<button class="${cls.join(' ')}" style="${vakStijl(v, c)}" data-a="col" data-c="${c}" tabindex="-1">${vakInhoud(v, ic)}</button>`;
}
const vakStijl = (v, c) => (v != null ? `box-shadow:inset 0 -3px 0 ${E.KLEUREN[c]}` : '');
const vakInhoud = (v, ic) => (v != null ? v : '') + (ic ? `<span class="s">${ic}</span>` : '');
function weigerTeken(wg, r) {
  if (wg) return r === 8 ? '💀' : '✕';
  return r === 8 ? '<span class="s" style="position:static;opacity:.4">💀</span>' : '';
}
/** Rij r van de schattenkolom en de weigerkolom. */
function schatWeigerVak(b, r) {
  const brug = r === E.BRUG_VAK ? ' brug' : '', wg = r < b.weiger;
  const wgKlas = !wg ? '' : r === 8 ? ' dood' : ' wg';
  return `<div class="cel${r < b.schat ? ' shade' : ''}${brug}">${r < b.schat ? '🏺' : ''}</div>`
    + `<div class="cel${wgKlas}${brug}">${weigerTeken(wg, r)}</div>`;
}
/** Blad: de inzet-cirkels en de punten per pad, schatten en weigeren. */
const INZET_KLAS = { x: ' x', '-': ' l' };
function bladInzet({ I, b, doelC, k, sc }) {
  let h = '';
  for (let c = 0; c < E.PADEN; c++) {
    const z = b.inzet[c], doel = isDoel(k, doelC, c, 'inzet');
    h += `<div class="cel inz${INZET_KLAS[z] || ''}${doel ? ' doel' : ''}">${z === '-' ? '–' : '×' + I.inzet}</div>`;
  }
  h += '<div class="lbl">schat</div><div class="lbl">weiger</div>';
  for (let c = 0; c < E.PADEN; c++) h += `<div class="pts${sc.paden[c] < 0 ? ' neg' : ''}">${b.pad[c].length || b.inzet[c] === 'x' ? sc.paden[c] : ''}</div>`;
  h += `<div class="pts">${sc.schatten}</div><div class="pts">${sc.weiger}</div>`;
  return h;
}
function vGame() {
  const w = W(); zetKleuren(w);
  const aan = E.aanZet(M), toon = blad();
  const chips = M.spelers.map((s, i) => {
    const sc = E.score(M, i).totaal, cpu = s.type === 'cpu';
    return `<button class="pchip${i === aan ? ' on' : ''}${i === toon ? ' view' : ''}" data-a="bekijk" data-i="${i}"><span class="av">${cpu ? (s.emoji || '🤖') : '🙂'}</span>${esc(s.name)}${i === M.actief && !M.over ? ' <span class="tag">🎲</span>' : ''} <span class="sc">${sc}</span></button>`;
  }).join('');
  return `<div class="wrap">
    <div class="bar"><button class="iconbtn" data-a="home" aria-label="Terug">${IC.back}</button><div class="info"><b>${esc(w.naam)}</b>Beurt ${M.beurt}${M.mode === 'avontuur' ? ' · avontuur' : ''}</div><button class="iconbtn" data-a="menu" aria-label="Menu">${IC.menu}</button></div>
    <div class="players">${chips}</div>
    ${M.over ? `<button class="btn" data-a="showresult">Uitslag bekijken</button>` : vTray()}
    ${vBlad(toon)}
  </div>`;
}

// ------------------------------------------------------------------ onderbladen
function tog(key, title) { return `<div class="row"><b>${title}</b><button class="toggle" data-a="tog" data-k="${key}" aria-pressed="${!!S[key]}" aria-label="${title}"></button></div>`; }
const close = l => `<button class="btn quiet sm" data-a="close">${l}</button>`;
function sheetSettings() {
  return `<div class="sheet-head"><h2>Instellingen</h2>${close('Klaar')}</div>
    <div class="group">${tog('sound', 'Geluid')}${tog('vibrate', 'Trillen')}${tog('snel', 'Computer speelt snel')}</div>`;
}
function sheetMenu() {
  return `<div class="sheet-head"><h2>Menu</h2>${close('Sluiten')}</div><div class="list">
    <button class="btn quiet" data-a="rules">Spelregels</button><button class="btn quiet" data-a="intro">Over deze wereld</button><button class="btn quiet" data-a="settings">Instellingen</button>
    <button class="btn quiet" data-a="restart">Opnieuw beginnen</button></div>`;
}
function sheetRules() {
  return `<div class="sheet-head"><h2>Spelregels</h2>${close('Sluiten')}</div><div class="rules">
    <p><b>Doel:</b> zo veel mogelijk punten op je expeditieblad. Elke wereld heeft zes paden in zes kleuren, elk met 9 vakjes van onder naar boven.</p>
    <p><b>Een beurt:</b> om de beurt gooit iemand drie kleurstenen en drie getalstenen (0 telt als 10). Wie gooit kiest als eerste één kleur + één getal. Daarna kiest iedere andere speler een kleur + getal uit de stenen die over zijn (twee spelers mogen dezelfde kiezen). Je mag ook weigeren.</p>
    <p><b>Schrijven:</b> het getal komt in het eerstvolgende vakje van het pad met die kleur. Op een pad moet elk getal gelijk of hoger zijn dan het vorige. Begin dus laag! (In De Ondersteboven is het andersom.)</p>
    <p><b>Punten per pad</b> hangen af van het aantal vakjes: 1 vakje ${E.PAD_PUNTEN[1]}, 2 vakjes ${E.PAD_PUNTEN[2]}, 3 vakjes ${E.PAD_PUNTEN[3]}, 4 vakjes +${E.PAD_PUNTEN[4]} … 9 vakjes +${E.PAD_PUNTEN[9]}. Een pad waar je niet aan begint telt 0. Begin dus alleen aan een pad als je er minstens 4 vakjes op denkt te krijgen.</p>
    <p><b>Inzet ×2:</b> is een pad nog leeg, dan kun je een 0 van die kleur gebruiken om de cirkel onderaan te zetten. Dat pad telt dan dubbel, ook als het negatief is.</p>
    <p><b>⏩ Versnellen:</b> kom je op zo'n vakje, dan mag je meteen een pad één vakje verder zetten (een leeg pad begint met 1, anders komt het laatste getal er nog een keer bij).</p>
    <p><b>🏺 Schatten:</b> een vakje met 🏺 kleurt een schat in je schattenkolom (tot 100 punten). Is een pad vol, dan levert nog een passend getal op dat pad de schat bovenaan op.</p>
    <p><b>✋ Weigeren</b> kleurt een vakje in je weigerkolom; een paar keer weigeren levert zelfs punten op. Maar het 9e vakje 💀 = uitgeput: die kolom telt 0.</p>
    <p><b>Bruggen:</b> bij het 7e vakje van elk pad, de schatten en de weigerkolom. Wie er in een beurt als eerste overheen gaat krijgt de brugpunten; wie later komt niets.</p>
    <p><b>Einde:</b> na de beurt waarin alle 8 bruggen gehaald zijn, of als iedereen uitgeput is. Meeste punten wint.</p>
    <p><b>Avontuur:</b> win in een wereld om de volgende vrij te spelen. Met een hoge score haal je ★★ of ★★★. Elke wereld heeft een eigen draai aan de regels.</p>
    <p class="muted" style="font-size:13px">Werelden met een knipoog naar films, games en boeken, met eigen namen en eigen plaatjes. Idee van Robin.</p></div>`;
}
function sheetIntro() {
  const w = E.wereld(ui.wereld || (M && M.wereld)), i = E.WERELDEN.indexOf(w), st = voortgang[w.id] || 0;
  const av = store.get(GKEY('avontuur'), null), loopt = av && !av.over && av.wereld === w.id;
  const inSpel = view === 'game';
  return `<div class="sheet-head"><h2>${esc(w.naam)}</h2>${close('Sluiten')}</div>
    <div class="intro"><div class="art">${art(w.id)}</div></div>
    <p class="muted">Wereld ${i + 1} · een knipoog naar ${esc(w.knipoog)}</p>
    <div class="twist"><b>Draai aan de regels:</b> ${esc(w.twist)}</div>
    <div class="paden">${w.paden.map((x, c) => `<span><i style="background:${E.KLEUREN[c]}"></i>${x[0]} ${esc(x[1])}</span>`).join('')}</div>
    <div class="twist">Tegen: ${w.tegen.map(l => 'computer (' + LEVELS[l] + ')').join(', ')}<br>★ winnen · ★★ winnen met ${w.sterren[0]}+ · ★★★ winnen met ${w.sterren[1]}+<br>Jouw sterren: <span style="color:#ffd24a">${sterHTML(st)}</span>${beste[w.id] != null ? ' · beste score ' + beste[w.id] : ''}</div>
    ${inSpel ? '' : `<div class="list">${loopt ? '<button class="btn" data-a="resume" data-m="avontuur">Verder spelen</button><button class="btn quiet" data-a="startav">Opnieuw beginnen</button>' : '<button class="btn" data-a="startav">Op expeditie!</button>'}</div>`}`;
}
function uitslagKop(u, m) {
  if (!(M.mode === 'avontuur' && m.length)) return `<h2>${esc(M.spelers[u[0].i].name)} wint!</h2>`;
  const st = E.sterren(M, m[0]);
  return st ? `<h2>Gewonnen!</h2><div class="bigstars">${sterHTML(st)}</div>` : `<h2>Net niet…</h2><p class="muted">${esc(M.spelers[u[0].i].name)} won. Probeer het nog eens!</p>`;
}
function sheetResult() {
  if (!M || !M.over) return '';
  const u = E.uitslag(M), m = mensen();
  const I = E.instellingen(M.wereld);
  const kop = uitslagKop(u, m);
  const rij = x => { const s = E.score(M, x.i, I), sp = s.paden.reduce((a, b) => a + b, 0); return `<tr class="${x.totaal === u[0].totaal ? 'w' : ''}"><td>${esc(M.spelers[x.i].name)}</td><td>${sp}</td><td>${s.schatten}</td><td>${s.weiger}</td><td>${s.bruggen}</td><td><b>${x.totaal}</b></td></tr>`; };
  const idx = E.WERELDEN.findIndex(w => w.id === M.wereld), volgende = E.WERELDEN[idx + 1];
  const kanVerder = M.mode === 'avontuur' && volgende && ontgrendeld(idx + 1);
  return `<div class="result">${kop}
    <table class="rank"><tr><th>Speler</th><th>Paden</th><th>🏺</th><th>✋</th><th>🌉</th><th>Totaal</th></tr>${u.map(rij).join('')}</table>
    ${M.mode === 'avontuur' ? `<p class="muted" style="font-size:13px">★★ vanaf ${W().sterren[0]}, ★★★ vanaf ${W().sterren[1]} (en winnen)</p>` : ''}</div>
    <div class="list">${kanVerder ? `<button class="btn" data-a="volgende">Naar ${esc(volgende.naam)} →</button>` : ''}
      <button class="btn${kanVerder ? ' quiet' : ''}" data-a="again">Nog een keer</button><button class="btn quiet" data-a="close">Bladen bekijken</button><button class="btn quiet" data-a="home">Naar de kaart</button></div>`;
}

function meldPotje() {
  if (!window.W2Potje || !M || !M.over) return;
  const sp = M.spelers, m = mensen();
  if (m.length !== 1 || !sp.some(p => p.type === 'cpu')) return;   // alleen jij tegen de computer(s)
  const ik = m[0], l = E.uitslag(M), top = l[0].totaal;
  const gelijk = l.filter(x => x.totaal === top).map(x => x.i);
  const u = M.mode === 'avontuur' ? (E.sterren(M, ik) ? 'w' : 'v') : !gelijk.includes(ik) ? 'v' : gelijk.length > 1 ? 'g' : 'w';
  window.W2Potje.klaar('werelden', u, { moeilijk: sp.every(p => p.type !== 'cpu' || (p.level || 'normal') === 'strong'), id: M.gid });
}
/** Wie er aan de beurt is, voor de balk bovenaan (w2beurt.js). */
function beurtNu() {
  if (view !== 'game' || !M) return null;
  const p = E.aanZet(M); if (p < 0) return null;
  const wij = mensen();
  return { p, ik: wij.length > 1 ? null : wij[0], naam: M.spelers[p].name, cpu: !isMens(p), mensen: wij.length > 1, spel: M.gid || M.wereld };
}
function render() {
  window.W2Spel.veilig(meldPotje, 'scores bijwerken');
  const html = scherm() + bladHTML();
  const fi = invoerFocus();
  app.innerHTML = html;
  if (fi) focusTerug(fi);
  window.W2Beurt.toon(beurtNu());
}
function scherm() {
  if (view === 'game' && M) return vGame();
  return view === 'vrij' ? vVrij() : vHome();
}
const BLADEN = { settings: sheetSettings, menu: sheetMenu, rules: sheetRules, result: sheetResult, intro: sheetIntro };
function bladHTML() {
  const inner = ui.sheet && BLADEN[ui.sheet];
  return inner ? `<div class="scrim" data-a="scrim"><div class="sheet" data-stop>${inner()}</div></div>` : '';
}
/** Het invoervak dat de focus heeft (om na het opnieuw tekenen terug te zetten). */
function invoerFocus() {
  const f = document.activeElement;
  return f && f.dataset && f.dataset.in ? [f.dataset.in, f.dataset.i, f.selectionStart] : null;
}
function focusTerug(fi) {
  const el = app.querySelector(`[data-in="${fi[0]}"][data-i="${fi[1]}"]`);
  if (!el) return;
  el.focus(); try { el.setSelectionRange(fi[2], fi[2]); } catch (e) { /* oude WebView: niet erg */ }
}
function cpuSpelers(levels) { return levels.map((l, i) => ({ name: CPU_NAMEN[i % CPU_NAMEN.length][1], emoji: CPU_NAMEN[i % CPU_NAMEN.length][0], type: 'cpu', level: l })); }
function startAvontuur(wid) {
  const w = E.wereld(wid);
  const sp = [{ name: mijnNaam() || 'Jij', type: 'human' }].concat(cpuSpelers(w.tegen));
  M = E.nieuwSpel(sp, wid); M.mode = 'avontuur';
  // wie begint: om en om per wereld, eerlijk genoeg
  M.actief = Math.floor(Math.random() * sp.length);
  M.rij = [];
  view = 'game'; ui.sheet = null; ui.bekijk = null; ui.log = []; ui.sel = { ks: null, gs: null };
  bewaar(); render(); schedule();
}
function startVrij() {
  let n = 0;
  const sp = S.local.map((p, i) => p.type === 'cpu' ? Object.assign(cpuSpelers([p.level || 'normal'])[0], { name: CPU_NAMEN[n % CPU_NAMEN.length][1], emoji: CPU_NAMEN[n++ % CPU_NAMEN.length][0] }) : { name: (p.name || '').trim() || 'Speler ' + (i + 1), type: 'human' });
  M = E.nieuwSpel(sp, S.vrijWereld); M.mode = 'vrij';
  view = 'game'; ui.sheet = null; ui.bekijk = null; ui.log = []; ui.sel = { ks: null, gs: null };
  bewaar(); render(); schedule();
}
function goHome() { view = 'home'; ui.sheet = null; ui.bekijk = null; clearTimeout(cpuTimer); }
/** Tik op een pad: versnellen, of de best passende stenen voor dat pad kiezen. */
const magTikken = p => p >= 0 && isMens(p) && M.fase === 'kiezen' && blad() === p;
function versnelPad(p, c) {
  if (E.kanVersnellen(M.bladen[p], c)) doe(p, { k: 'versnel', c }); else { sNee(); toast('Dit pad kan niet verder'); }
}
/** Op dit pad past alleen een inzet (dan die kiezen), of helemaal niets. */
function alleenInzet(p, c) {
  const inz = E.opties(M, p).find(x => x.c === c);
  if (inz) { ui.sel = { ks: inz.ks, gs: inz.gs }; render(); return; }
  sNee(); toast('Met deze stenen past er niets op ' + W().paden[c][1]);
}
function tikPad(c) {
  const p = E.aanZet(M);
  if (!magTikken(p)) return;
  if (M.versnel) return versnelPad(p, c);
  const I = E.instellingen(M.wereld), b = M.bladen[p];
  const o = E.opties(M, p).filter(x => x.c === c && x.doel !== 'inzet');
  if (!o.length) return alleenInzet(p, c);
  // het dichtst bij het laatste getal (zo min mogelijk ruimte weggeven)
  const last = b.pad[c].length ? b.pad[c][b.pad[c].length - 1] : (I.omlaag ? 10 : 1);
  o.sort((x, y) => Math.abs(E.waarde(x.n) - last) - Math.abs(E.waarde(y.n) - last));
  const huidig = o.findIndex(x => x.ks === ui.sel.ks && x.gs === ui.sel.gs);
  const pick = o[(huidig + 1) % o.length];   // nog eens tikken = volgende mogelijkheid
  ui.sel = { ks: pick.ks, gs: pick.gs }; sTik(); render();
}

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { W2.terug('../index.html#spellen'); return []; },
  home() { goHome(); },
  settings() { ui.sheet = 'settings'; },
  rules() { ui.sheet = 'rules'; },
  menu() { ui.sheet = 'menu'; },
  intro() { ui.wereld = M ? M.wereld : ui.wereld; ui.sheet = 'intro'; },
  close() { ui.sheet = null; },
  showresult() { ui.sheet = 'result'; },
  set({ el }) { S[el.dataset.k] = el.dataset.v; saveS(); },
  tog({ el }) { S[el.dataset.k] = !S[el.dataset.k]; saveS(); },
  wereld({ el }) {
    const i = E.WERELDEN.findIndex(w => w.id === el.dataset.w);
    if (!ontgrendeld(i)) { toast('Win eerst in ' + E.WERELDEN[i - 1].naam); return []; }
    ui.wereld = el.dataset.w;
    ui.sheet = 'intro';
  },
  startav() { startAvontuur(ui.wereld); return []; },
  resume({ el }) {
    M = store.get(GKEY(el.dataset.m), null);
    if (!M) return;
    view = 'game';
    ui.sheet = M.over ? 'result' : null;
    ui.bekijk = null;
    ui.log = [];
    ui.sel = { ks: null, gs: null };
    render();
    schedule();
    return [];
  },
  vrij() { view = 'vrij'; },
  vw({ el }) { S.vrijWereld = el.dataset.w; saveS(); },
  padd() { S.local.push({ name: 'Speler ' + (S.local.length + 1), type: 'human' }); saveS(); },
  pcpu() { S.local.push({ name: 'Computer', type: 'cpu', level: 'normal' }); saveS(); },
  pdel({ el }) { S.local.splice(+el.dataset.i, 1); saveS(); },
  lvl({ el }) { const p = S.local[+el.dataset.i]; const ks = Object.keys(LEVELS); p.level = ks[(ks.indexOf(p.level || 'normal') + 1) % 3]; saveS(); },
  startvrij() { startVrij(); return []; },
  bekijk({ el }) { const i = +el.dataset.i; ui.bekijk = blad() === i && ui.bekijk === i ? null : i; },
  roll() { if (M && M.fase === 'gooien' && isMens(M.actief)) rol(); return []; },
  die({ el }) {
    const p = E.aanZet(M);
    if (p < 0 || !isMens(p) || M.fase !== 'kiezen' || M.versnel) return [];
    if (el.getAttribute('aria-disabled') === 'true') { toast(M.spelers[M.actief].name + ' heeft deze steen al gepakt'); return []; }
    const k = el.dataset.s === 'k' ? 'ks' : 'gs', i = +el.dataset.i;
    ui.sel[k] = ui.sel[k] === i ? null : i;
    ui.bekijk = null;
    sTik();
    buzz(6);
  },
  kies({ el }) {
    const p = E.aanZet(M);
    if (p < 0 || !isMens(p)) return [];
    doe(p, { k: 'kies', ks: ui.sel.ks, gs: ui.sel.gs, doel: el.dataset.d });
    return [];
  },
  weiger() {
    const p = E.aanZet(M);
    if (p < 0 || !isMens(p) || M.versnel) return [];
    if (M.bladen[p].weiger === 8 && ui.bevestig !== M.seq) { ui.bevestig = M.seq; toast('Nog een keer tikken: dan ben je uitgeput (weigerkolom telt 0)', 2600); return []; }
    doe(p, { k: 'weiger' });
    return [];
  },
  herworp() {
    const p = E.aanZet(M);
    if (p < 0 || !isMens(p)) return [];
    if (E.herworp(M, p)) { ui.sel = { ks: null, gs: null }; ui.anim = M.seq; sRoll(); ui.log.push(M.spelers[p].name + ': gooit opnieuw'); bewaar(); }
  },
  stop() { const p = E.aanZet(M); if (p < 0 || !isMens(p)) return []; doe(p, { k: 'stop' }); return []; },
  col(c) { const { el } = c; tikPad(+el.dataset.c); return []; },
  restart() { ui.sheet = null; if (M.mode === 'avontuur') startAvontuur(M.wereld); else startVrij(); return []; },
  again() { ui.sheet = null; if (M.mode === 'avontuur') startAvontuur(M.wereld); else startVrij(); return []; },
  volgende() { const i = E.WERELDEN.findIndex(w => w.id === M.wereld); ui.wereld = E.WERELDEN[i + 1].id; goHome(); ui.sheet = 'intro'; }
};

app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const a = el.dataset.a;
  if (a === 'scrim') { if (e.target.closest('[data-stop]')) return; ui.sheet = null; render(); return; }
  const knopUit = window.W2Spel.knop(KNOP, a, { el });
  if (knopUit) return knopUit[0];
  render();
});
app.addEventListener('input', e => {
  if (e.target.dataset.in === 'pname') { S.local[+e.target.dataset.i].name = e.target.value; saveS(); }
});
window.__w2back = function () {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (view !== 'home') { goHome(); render(); return true; }
  return false;
};
render();
})();
