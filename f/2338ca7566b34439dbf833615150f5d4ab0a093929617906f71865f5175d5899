// artis: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const A = window.ARTIS;
const app = document.getElementById('app');
const esc = window.W2Spel.esc;
const KEY = 'artis-speurtocht';
const S = A.norm((() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2000); }
const DAG = () => A.vandaag();
const SOORT = { jong: '👶 Jong dier', zwanger: '🤰 Zwanger', seizoen: '❄️ Alleen nu' };
const mooi = d => { const [j, m, dd] = d.split('-').map(Number); return dd + ' ' + ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][m - 1] + ' ' + j; };

// Weergave: kaart, gebied (met eventueel zaal) of boek. Met history, zodat de terugknop van de telefoon werkt.
let V = { v: 'kaart' };
let sheet = null, boekTab = 'stickers';

/* ---------- Plattegrond ---------- */
const ROUTE = A.GEBIEDEN.map(g => [g.r[0] + g.r[2] / 2, g.r[1] + g.r[3] / 2]);
function kaartSvg() {
  const st = A.stand(S, DAG());
  const route = 'M4 160 L' + ROUTE.map(p => p.join(' ')).join(' L');
  return `<svg id="plan" viewBox="0 0 360 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plattegrond van ARTIS-Park">
    <defs><pattern id="gras" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#dfe8c4"/><circle cx="2" cy="2" r=".8" fill="#c6d6a2"/><circle cx="6" cy="6" r=".8" fill="#c6d6a2"/></pattern></defs>
    <rect width="360" height="260" fill="url(#gras)"/>
    <rect x="0" y="0" width="360" height="18" fill="#9fd3ea"/><text x="180" y="12.5" text-anchor="middle" font-size="8" font-weight="700" fill="#2c6a86" font-family="Figtree">Entrepotdok (gracht)</text>
    <rect x="0" y="248" width="360" height="12" fill="#d9d2bc"/><text x="180" y="256.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="#6f6a55" font-family="Figtree">Plantage Middenlaan · Groote Museum · Planetarium</text>
    <rect x="0" y="18" width="6" height="230" fill="#d9d2bc"/>
    <path d="${route}" fill="none" stroke="#e9d9a6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${route}" fill="none" stroke="#b89c55" stroke-width="1.6" stroke-dasharray="2 4" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(2 150)"><rect x="0" y="-9" width="34" height="18" rx="5" fill="#2b2a1f"/><text x="17" y="3.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" font-family="Figtree">Ingang</text></g>
    ${A.GEBIEDEN.map((g, i) => gebiedVlak(g, i, st.perGebied[g.id])).join('')}
  </svg>`;
}
function gebiedVlak(g, i, p) {
  const [x, y, w, h] = g.r, cx = x + w / 2, cy = y + h / 2;
  const klaar = p.totaal && p.gezien >= p.totaal;
  const groot = Math.min(w, h) >= 44;
  return `<g class="gb" data-a="gebied" data-g="${g.id}" role="button" aria-label="${esc(g.lang)}: ${p.gezien} van ${p.totaal}">
    <rect class="vlak" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${g.kleur}" fill-opacity="${g.gebouw ? .9 : .55}" stroke="${g.kleur}" stroke-width="1.5" ${g.gebouw ? '' : 'stroke-dasharray="4 2"'}/>
    <text x="${cx}" y="${cy + 3}" text-anchor="middle" font-size="${groot ? 19 : 16}">${g.emoji}</text>
    <text x="${cx}" y="${y + h - 5}" text-anchor="middle" font-size="${w < 56 ? 6.8 : 7.6}" font-weight="800" fill="#1f1d14" font-family="Figtree">${esc(g.naam)}</text>
    <g transform="translate(${x + w - 4} ${y + 4})"><rect x="-21" y="-1" width="23" height="11" rx="5.5" fill="${klaar ? '#2f9e4f' : '#fffdf6'}" stroke="#1f1d14" stroke-opacity=".25"/>
      <text x="-9.5" y="7.4" text-anchor="middle" font-size="7" font-weight="800" fill="${klaar ? '#fff' : '#1f1d14'}" font-family="Figtree">${klaar ? '✓' : p.gezien + '/' + p.totaal}</text></g>
    <circle cx="${x + 8}" cy="${y + 8.5}" r="5.5" fill="#2b2a1f"/><text x="${x + 8}" y="${y + 10.9}" text-anchor="middle" font-size="6.5" font-weight="800" fill="#fff" font-family="Figtree">${i + 1}</text>
    ${gebiedTekens(g.r, p)}
  </g>`;
}
/** Ster (nu iets bijzonders te zien) en groene stip (vandaag iets gezien) op een gebied. */
function gebiedTekens([x, y, w, h], p) {
  return `${p.bijzonderNu ? `<g class="glans"><circle cx="${x + w - 9}" cy="${y + 22}" r="6.5" fill="#ffcf4d" stroke="#8a6a1c" stroke-width=".8"/><text x="${x + w - 9}" y="${y + 24.6}" text-anchor="middle" font-size="7.5" font-weight="900" fill="#5a4210" font-family="Figtree">★</text></g>` : ''}
    ${p.vandaag ? `<circle cx="${x + w - 7}" cy="${y + h - 7}" r="4" fill="#2f9e4f" stroke="#fff" stroke-width="1"/>` : ''}`;
}

// Inzoomen: de kaart vliegt naar het gebied, daarna ga je naar binnen.
function zoomNaar(svg, doel, klaar) {
  if (!svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return klaar();
  const van = svg.viewBox.baseVal, start = [van.x, van.y, van.width, van.height];
  const asp = start[2] / start[3];
  let [x, y, w, h] = doel; const m = 10; x -= m; y -= m; w += 2 * m; h += 2 * m;
  if (w / h > asp) { const nh = w / asp; y -= (nh - h) / 2; h = nh; } else { const nw = h * asp; x -= (nw - w) / 2; w = nw; }
  const eind = [x, y, w, h], t0 = performance.now(), dur = 420;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  (function stap(nu) {
    const t = Math.min(1, (nu - t0) / dur), e = ease(t);
    svg.setAttribute('viewBox', start.map((s, i) => s + (eind[i] - s) * e).join(' '));
    if (t < 1) requestAnimationFrame(stap); else klaar();
  })(t0);
}

/* ---------- Tekening binnen een gebied (dieren als stickers) ---------- */
function achtergrond(thema, kleur) {
  const B = {
    water: `<rect width="360" height="210" fill="#bfe6f2"/><path d="M0 150 Q45 140 90 150 T180 150 T270 150 T360 150 V210 H0z" fill="#8fd0e6"/><path d="M0 175 Q45 165 90 175 T180 175 T270 175 T360 175 V210 H0z" fill="#6cbcd9"/>`,
    diepzee: `<defs><linearGradient id="dz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a7fb8"/><stop offset="1" stop-color="#0c2f55"/></linearGradient></defs><rect width="360" height="210" fill="url(#dz)"/>
      <g fill="#ffffff" opacity=".25"><circle cx="30" cy="40" r="3"/><circle cx="36" cy="28" r="2"/><circle cx="330" cy="70" r="3"/><circle cx="322" cy="56" r="2"/><circle cx="190" cy="20" r="2.5"/></g>
      <path d="M0 196 Q30 180 60 196 T120 196 T180 196 T240 196 T300 196 T360 196 V210 H0z" fill="#e8d6a0" opacity=".85"/>
      <g fill="#ff8a7a" opacity=".8"><path d="M20 196 q-4 -18 4 -26 q-2 10 4 14 q2 -10 8 -12 q-4 12 -2 24z"/><path d="M320 196 q-4 -22 6 -30 q-1 12 5 16 q3 -8 9 -9 q-6 12 -4 23z"/></g>`,
    binnen: `<rect width="360" height="210" fill="#f3e3c3"/><rect y="150" width="360" height="60" fill="#d8bf8f"/><g stroke="#c9ab74" stroke-width="2"><path d="M0 150H360"/></g>
      <g fill="#6fa765"><path d="M8 150 q10 -50 30 -60 q-12 30 -4 60z"/><path d="M352 150 q-10 -46 -30 -56 q12 28 4 56z"/></g><g fill="#fff" opacity=".45"><rect x="60" y="20" width="60" height="44" rx="6"/><rect x="240" y="20" width="60" height="44" rx="6"/></g>`,
    jungle: `<rect width="360" height="210" fill="#cfe7b8"/><rect y="160" width="360" height="50" fill="#9cc77a"/><g fill="#5f9b4c" opacity=".85"><circle cx="20" cy="20" r="34"/><circle cx="340" cy="16" r="36"/><circle cx="190" cy="-10" r="30"/></g>
      <g stroke="#7a5a2e" stroke-width="3" fill="none"><path d="M70 0 q10 60 -6 110"/><path d="M290 0 q-12 50 8 100"/></g>`,
    gras: `<rect width="360" height="210" fill="#d9ecbf"/><rect y="168" width="360" height="42" fill="#b4d68c"/><g fill="#7fb25c"><circle cx="26" cy="150" r="22"/><circle cx="338" cy="140" r="26"/></g><g fill="#7a5a2e"><rect x="23" y="160" width="6" height="18"/><rect x="335" y="155" width="6" height="22"/></g>`,
    zand: `<rect width="360" height="210" fill="#f6e2a8"/><rect y="165" width="360" height="45" fill="#e6c57a"/><circle cx="320" cy="34" r="16" fill="#ffcf4d" opacity=".8"/>
      <g fill="#8aa04c"><path d="M18 120 q30 -14 60 0 q-30 -4 -60 0z"/><path d="M262 132 q34 -16 70 0 q-34 -5 -70 0z"/></g><g stroke="#7a5a2e" stroke-width="3"><path d="M48 120v48"/><path d="M297 132v38"/></g>`,
    rots: `<rect width="360" height="210" fill="#dfe3e6"/><g fill="#b0b6ba"><path d="M0 210 L0 130 L40 100 L80 140 L120 120 L120 210z"/><path d="M360 210 L360 110 L320 90 L280 130 L250 120 L240 210z"/></g><rect y="180" width="360" height="30" fill="#c7cbb0"/>`
  };
  return (B[thema] || B.gras) + `<rect width="360" height="210" fill="${kleur}" opacity=".06"/>`;
}
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
/** Het rondje van een dier: vol als hij gezien is, gestippeld met een vraagteken als nog niet. */
function bubRondje(d, x, y, ok) {
  if (ok) {
    return `<circle cx="${x}" cy="${y}" r="29" fill="#fffdf6" fill-opacity="1" stroke="#2f9e4f" stroke-width="3" />
      <text x="${x}" y="${y + 10}" text-anchor="middle" font-size="30" opacity="1">${d.emoji}</text>
      `;
  }
  return `<circle cx="${x}" cy="${y}" r="29" fill="#ffffff" fill-opacity="0.55" stroke="${d.bijzonder ? '#d9a514' : '#ffffff'}" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="${x}" y="${y + 10}" text-anchor="middle" font-size="30" opacity="0.55">${d.emoji}</text>
      <text x="${x + 19}" y="${y - 16}" text-anchor="middle" font-size="11" font-weight="900" fill="#1f1d14" font-family="Figtree">?</text>`;
}
function sceneSvg(lijst, thema, kleur) {
  const n = lijst.length || 1;
  const cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(n * 1.8))));
  const rows = Math.ceil(n / cols);
  const H = Math.max(220, 34 + rows * 82);
  const sx = 360 / cols;
  const bubs = lijst.map((d, i) => {
    const c = i % cols, r = Math.floor(i / cols), j = hash(d.id);
    const top = (H - rows * 82) / 2 + 8;
    const x = sx * (c + .5) + ((j % 13) - 6), y = top + 30 + r * 82 + ((j >> 4) % 9) - 4;
    const ok = A.isGezien(S, d.id), nu = A.vandaagGezien(S, d.id, DAG());
    const naam = d.naam.length > 15 ? d.naam.slice(0, 14) + '…' : d.naam;
    return `<g class="bub" data-a="dier" data-id="${esc(d.id)}" role="button" aria-label="${esc(d.naam)}${ok ? ', gezien' : ''}">
      ${d.bijzonder ? `<circle class="glans" cx="${x}" cy="${y}" r="34" fill="#ffcf4d"/>` : ''}
      ${bubRondje(d, x, y, ok)}
      ${nu ? `<g transform="translate(${x + 21} ${y - 21})"><circle r="8" fill="#2f9e4f" stroke="#fff" stroke-width="1.5"/><path d="M-3.5 0 l2.5 2.6 l4.5 -5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>` : ''}
      <rect x="${x - 35}" y="${y + 31}" width="70" height="14" rx="6.5" fill="#fffdf6" fill-opacity=".9"/>
      <text x="${x}" y="${y + 41.2}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#1f1d14" font-family="Figtree">${esc(naam)}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 360 ${H}" xmlns="http://www.w3.org/2000/svg"><g transform="scale(1 ${H / 210})">${achtergrond(thema, kleur)}</g>${bubs}</svg>`;
}
// Plattegrond van het Aquarium: zalen in looprichting, kronkelend door het gebouw.
function zalenSvg(g) {
  const lijst = A.dieren(S, DAG()).filter(d => d.gebied === g.id);
  const pos = [[14, 30], [130, 30], [246, 30], [246, 120], [130, 120], [14, 120], [130, 206]];
  const W = 100, H = 70;
  const pijl = (a, b) => { const [x1, y1] = a, [x2, y2] = b; return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#bfe3f5" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>`; };
  const mid = i => [pos[i][0] + W / 2, pos[i][1] + H / 2];
  return `<svg id="plan" viewBox="0 0 360 290" xmlns="http://www.w3.org/2000/svg"><g transform="scale(1 ${290 / 210})">${achtergrond('diepzee', g.kleur)}</g>
    <text x="180" y="18" text-anchor="middle" font-size="9" font-weight="800" fill="#d8f0ff" font-family="Figtree">Ingang · monumentale trap ↓</text>
    ${[0, 1, 2, 3, 4].map(i => pijl(mid(i), mid(i + 1))).join('')}
    ${g.zalen.map((z, i) => {
      const [x, y] = pos[i], v = lijst.filter(d => d.zaal === z.id), gz = v.filter(d => A.isGezien(S, d.id)).length;
      const klaar = v.length && gz >= v.length;
      return `<g class="gb" data-a="zaal" data-z="${z.id}" role="button" aria-label="${esc(z.naam)}: ${gz} van ${v.length}">
        <rect x="${x}" y="${y}" width="${W}" height="${H}" rx="12" fill="#0f3d63" fill-opacity=".85" stroke="${klaar ? '#7ee08a' : '#7cc8ef'}" stroke-width="2" ${z.id === 'overal' ? 'stroke-dasharray="5 3"' : ''}/>
        <text x="${x + W / 2}" y="${y + 30}" text-anchor="middle" font-size="22">${z.emoji}</text>
        <text x="${x + W / 2}" y="${y + 48}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#fff" font-family="Figtree">${esc(z.naam)}</text>
        <text x="${x + W / 2}" y="${y + 61}" text-anchor="middle" font-size="8" font-weight="700" fill="${klaar ? '#7ee08a' : '#bfe3f5'}" font-family="Figtree">${klaar ? '✓ alles gezien' : gz + ' van ' + v.length}</text>
        ${z.id === 'overal' ? '' : `<circle cx="${x + 12}" cy="${y + 12}" r="7" fill="#fff"/><text x="${x + 12}" y="${y + 15}" text-anchor="middle" font-size="8" font-weight="900" fill="#0f3d63" font-family="Figtree">${i + 1}</text>`}
      </g>`;
    }).join('')}
  </svg>`;
}

/* ---------- Schermen ---------- */
const IC_BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
function bijzBanner(b) {
  const ok = A.isGezien(S, b.id), dagen = A.dagenTot(b, DAG()), g = A.gebied(b.gebied);
  return `<button class="bijz${ok ? ' gevonden' : ''}" data-a="dier" data-id="${b.id}"><span class="e">${b.emoji}</span>
    <span><b>${ok ? '✓ ' : ''}${esc(b.naam)}</b><span>${esc(SOORT[b.soort] || 'Bijzonder')} · ${esc(g.naam)} · ${dagen <= 0 ? 'laatste dag!' : 'nog ' + dagen + ' dagen'}</span></span>
    <span class="pt">+${b.p}<br>punten</span></button>`;
}
function vKaart() {
  const st = A.stand(S, DAG());
  const bijz = A.bijzonderNu(S, DAG());
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC_BACK} Spellen</button><button class="iconbtn" data-a="boek" aria-label="Verzamelboek">📖</button></div>
    <div class="head"><h1>ARTIS-speurtocht</h1><p>Streep af welke dieren jullie zien. Alles komt in jullie verzamelboek.</p></div>
    <div class="stats"><div class="stat"><b>${st.gezien}<small style="font-size:14px;color:var(--muted)">/${st.totaal}</small></b><span>dieren</span></div>
      <div class="stat"><b>⭐ ${st.punten}</b><span>punten</span></div><div class="stat"><b>${st.vandaag.dieren}</b><span>vandaag</span></div></div>
    <div class="bar" aria-hidden="true"><i style="width:${Math.round(100 * st.gezien / st.totaal)}%"></i></div>
    ${bijz.length ? `<div class="sec"><h3>⭐ Nu bijzonder</h3><span>Maar even te vinden, extra punten</span></div>${bijz.map(bijzBanner).join('')}` : ''}
    <div class="kaart">${kaartSvg()}</div>
    <p class="hint">Tik op een gebied om naar binnen te gaan. De nummers volgen ongeveer de route door het park; de kaart is getekend, niet op schaal.</p>
    <button class="btn quiet" data-a="nieuw">＋ Ander dier gezien</button>
  </div>`;
}
function rijTag(d) {
  if (d.bijzonder) return `<span class="tag b">${d.eigen ? '✨ eigen' : '⭐ bijzonder'}</span>`;
  return d.eigen ? '<span class="tag o">✨ eigen</span>' : d.lastig ? '<span class="tag l">🔍 lastig</span>' : '';
}
function rij(d) {
  const ok = A.isGezien(S, d.id), nu = A.vandaagGezien(S, d.id, DAG());
  const tag = rijTag(d);
  return `<div class="dier${ok ? ' gezien' : ''}${d.bijzonder ? ' bijzonder' : ''}">
    <button class="info" data-a="dier" data-id="${esc(d.id)}"><span class="e">${d.emoji}</span>
    <span class="t"><b>${esc(d.naam)}${tag}</b><span>${esc(d.feit)}</span></span></button>
    <button class="vink${nu ? ' aan' : ok ? ' eerder' : ''}" data-a="vink" data-id="${esc(d.id)}" aria-label="${esc(d.naam)} ${nu ? 'gezien vandaag' : 'afstrepen'}">${nu ? '✓' : ok ? '✓' : ''}</button>
  </div>`;
}
/** De dieren in een gebied (of één zaal ervan), bijzondere eerst. */
function gebiedDieren(g, z) {
  let lijst = A.dieren(S, DAG()).filter(d => d.gebied === g.id);
  if (z) lijst = lijst.filter(d => (d.zaal || 'overal') === z.id);
  return lijst.sort((a, b) => (!!b.bijzonder) - (!!a.bijzonder));
}
function gebiedKop(g, z, gz, n, plan) {
  return `<div class="top"><button class="back" data-a="terug">${IC_BACK} ${z ? esc(g.naam) : 'Kaart'}</button><button class="iconbtn" data-a="boek" aria-label="Verzamelboek">📖</button></div>
    <div class="head"><h1>${z ? z.emoji + ' ' + esc(z.naam) : g.emoji + ' ' + esc(g.lang)}</h1><p>${z && z.lang ? esc(z.lang) + ' · ' : ''}${gz} van ${n} gevonden${plan ? ' · tik op een zaal om naar binnen te gaan' : ' · tik op een dier voor het feitje'}</p></div>`;
}
function vGebied() {
  const g = A.gebied(V.g), z = V.z && g.zalen ? g.zalen.find(x => x.id === V.z) : null;
  const lijst = gebiedDieren(g, z);
  const gz = lijst.filter(d => A.isGezien(S, d.id)).length;
  const plan = g.zalen && !z;
  return `<div class="wrap">
    ${gebiedKop(g, z, gz, lijst.length, plan)}
    <div class="scene">${plan ? zalenSvg(g) : sceneSvg(lijst, z ? z.thema : g.thema, g.kleur)}</div>
    <div class="sec"><h3>${plan ? 'Alle waterdieren' : 'Afstrepen'}</h3><span>✓ groen = vandaag gezien</span></div>
    <div class="lijst">${lijst.map(rij).join('')}</div>
    <button class="btn quiet" data-a="nieuw">＋ Ander dier gezien${z ? ' in ' + esc(z.naam) : ' hier'}</button>
    ${g.id === 'aquarium' ? '<p class="note">Er wonen zo’n 250 soorten in het Aquarium. Hier staan de soorten die ARTIS zelf noemt; zien jullie er meer, voeg ze dan toe.</p>' : ''}
  </div>`;
}
function vBoek() {
  const st = A.stand(S, DAG()), c = A.cijfers(S, DAG());
  const alle = A.dieren(S, DAG());
  const stickers = A.GEBIEDEN.map(g => {
    const v = alle.filter(d => d.gebied === g.id);
    return `<div class="sec"><h3>${g.emoji} ${esc(g.naam)}</h3><span>${v.filter(d => A.isGezien(S, d.id)).length}/${v.length}</span></div>
      <div class="boek">${v.map(d => { const ok = A.isGezien(S, d.id); return `<button class="sticker${ok ? (d.bijzonder ? ' goud' : '') : ' niet'}" data-a="dier" data-id="${esc(d.id)}"><span class="e">${d.emoji}</span><small>${ok ? esc(d.naam) : '???'}</small>${ok ? `<span class="x">${(S.gezien[d.id] || []).length}×</span>` : ''}</button>`; }).join('')}</div>`;
  }).join('');
  const badges = A.BADGES.map(b => { const op = S.badges[b.id]; return `<div class="badge ${op ? 'op' : 'dicht'}"><div class="e">${b.emoji}</div><b>${esc(b.naam)}</b><span>${op ? 'Gehaald ' + mooi(op) : esc(b.uitleg)}</span></div>`; }).join('');
  const bez = A.bezoeken(S).reverse().map(d => {
    const v = alle.filter(x => (S.gezien[x.id] || []).includes(d));
    return `<div class="bezoek"><div><b>${mooi(d)}</b><br><span>${v.slice(0, 8).map(x => x.emoji).join(' ')}${v.length > 8 ? ' …' : ''}</span></div><span>${v.length} dieren · ⭐ ${v.reduce((s, x) => s + x.p, 0)}</span></div>`;
  }).join('') || '<p class="note">Nog geen bezoek. Vink in het park een dier af, dan begint je eerste bezoek vanzelf.</p>';
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="terug">${IC_BACK} Terug</button></div>
    <div class="head"><h1>📖 Verzamelboek</h1><p>${st.verzameld} dieren verzameld · ⭐ ${st.punten} punten · ${st.bezoeken} ${st.bezoeken === 1 ? 'bezoek' : 'bezoeken'} · ${Object.keys(S.badges).length} ${Object.keys(S.badges).length === 1 ? 'badge' : 'badges'}</p></div>
    <div class="tabs2"><button data-a="btab" data-t="stickers" aria-pressed="${boekTab === 'stickers'}">Stickers</button><button data-a="btab" data-t="badges" aria-pressed="${boekTab === 'badges'}">Badges</button><button data-a="btab" data-t="bezoeken" aria-pressed="${boekTab === 'bezoeken'}">Bezoeken</button></div>
    ${boekTab === 'stickers' ? stickers : boekTab === 'badges' ? `<p class="note">Elke badge is ${A.BADGE_P} extra punten waard.</p><div class="badges">${badges}</div>` : `<div class="lijst">${bez}</div>`}
    ${boekTab === 'stickers' ? `<p class="note">Per diergroep: ${Object.keys(A.KLASSEN).map(k => A.KLASSEN[k] + ' ' + c.klasse[k].g + '/' + c.klasse[k].t).join(' · ')}</p>` : ''}
  </div>`;
}

/* ---------- Onderbladen ---------- */
function shDier(id) {
  const d = A.dier(S, id, DAG());
  if (!d) return '';
  const g = A.gebied(d.gebied), z = d.zaal && g.zalen ? g.zalen.find(x => x.id === d.zaal) : null;
  const ok = A.isGezien(S, d.id), nu = A.vandaagGezien(S, d.id, DAG()), keer = (S.gezien[d.id] || []);
  const dagen = d.bijzonder && !d.eigen ? A.dagenTot(d, DAG()) : null;
  return `<div class="sheet">
    ${dierKaartje(d, g, z, dagen)}
    ${gezienOp(keer)}
    ${vinkKnop(d, nu, ok, dagen)}
    ${d.eigen ? `<button class="btn quiet sm" data-a="wegeigen" data-id="${esc(d.id)}">Eigen dier weghalen</button>` : ''}
    <button class="btn quiet sm" data-a="dicht">Sluiten</button>
  </div>`;
}
/** Het kaartje bovenin: plaatje, naam, waar, punten, het feitje en een tip. */
function dierKaartje(d, g, z, dagen) {
  return `<div class="kaartje"><div class="groot">${d.emoji}</div><h2>${esc(d.naam)}</h2>
      <div class="waar">${g.emoji} ${esc(g.lang)}${z ? ' · ' + esc(z.naam) : ''} · ⭐ ${d.p} punten${d.lastig ? ' · 🔍 lastig te vinden' : ''}</div>
      ${d.bijzonder && !d.eigen ? `<div class="tip">${esc(SOORT[d.soort] || 'Bijzonder')} · ${nogTeVinden(dagen)}</div>` : ''}
      <div class="feit"><b>Vertel de kinderen</b>${esc(d.feit)}</div>
      ${d.tip ? `<div class="tip">💡 ${esc(d.tip)}</div>` : ''}
    </div>`;
}
const nogTeVinden = dagen => (dagen < 0 ? 'niet meer te vinden' : dagen === 0 ? 'vandaag de laatste dag' : 'nog ' + dagen + ' dagen te vinden');
const gezienOp = keer => (keer.length ? `<p class="note">Gezien op ${keer.slice(-4).map(mooi).join(', ')}${keer.length > 4 ? ' en nog ' + (keer.length - 4) + ' keer' : ''}.</p>` : '');
/** Afstrepen, of terugdraaien als hij vandaag al gezien is; niets als hij niet meer te vinden is. */
function vinkKnop(d, nu, ok, dagen) {
  if (nu) return `<button class="btn quiet" data-a="ontvink" data-id="${esc(d.id)}">Toch niet gezien vandaag</button>`;
  if (dagen !== null && dagen < 0) return '';
  return `<button class="btn" data-a="vink" data-id="${esc(d.id)}">✓ Gezien!${ok ? ' (weer)' : ' +' + d.p + ' punten'}</button>`;
}
const EMOJI = ['🐟', '🐠', '🐡', '🦈', '🦐', '🦀', '🐙', '🐌', '🦎', '🐸', '🐍', '🐢', '🐦', '🦜', '🦆', '🦉', '🐒', '🐾', '🦌', '🐭', '🦋', '🐛', '🐞', '🕷️', '✨'];
let nieuw = null;
function shNieuw() {
  const g = A.gebied(nieuw.gebied);
  return `<div class="sheet">
    <h2>Ander dier gezien</h2>
    <p class="note">Een dier dat niet in de lijst staat? Zet het erbij: het komt in jullie verzamelboek (+5 punten).</p>
    <label class="f">Naam<input type="text" id="n-naam" maxlength="40" placeholder="bv. Clownvis" value="${esc(nieuw.naam)}" autocomplete="off"></label>
    <div class="f"><b style="font-size:14px">Plaatje</b><div class="emojis">${EMOJI.map(e => `<button data-a="nemoji" data-e="${e}" aria-pressed="${nieuw.emoji === e}">${e}</button>`).join('')}</div></div>
    <label class="f">Waar<select id="n-gebied">${A.GEBIEDEN.map(x => `<option value="${x.id}" ${x.id === nieuw.gebied ? 'selected' : ''}>${x.emoji} ${esc(x.lang)}</option>`).join('')}</select></label>
    ${g.zalen ? `<label class="f">Welke zaal<select id="n-zaal">${g.zalen.map(z => `<option value="${z.id}" ${z.id === nieuw.zaal ? 'selected' : ''}>${z.emoji} ${esc(z.naam)}</option>`).join('')}</select></label>` : ''}
    <button class="check" data-a="nbijz" aria-pressed="${nieuw.bijzonder}"><span class="box">${nieuw.bijzonder ? '✓' : ''}</span><span><b>Jong of zwanger dier</b><span>Een bijzondere vondst: +25 punten in plaats van 5</span></span></button>
    <button class="btn" data-a="nbewaar">Toevoegen en afstrepen</button>
    <button class="btn quiet sm" data-a="dicht">Annuleren</button>
  </div>`;
}

/* ---------- Tekenen en tikken ---------- */
function render() {
  app.innerHTML = V.v === 'gebied' ? vGebied() : V.v === 'boek' ? vBoek() : vKaart();
  document.querySelector('.scrim') && document.querySelector('.scrim').remove();
  if (sheet) {
    const s = document.createElement('div'); s.className = 'scrim';
    s.innerHTML = sheet.t === 'dier' ? shDier(sheet.id) : shNieuw();
    s.addEventListener('click', e => { if (e.target === s) { sheet = null; render(); } });
    document.body.appendChild(s);
  }
}
function ga(nv) { V = nv; history.pushState(nv, ''); sheet = null; render(); scrollTo(0, 0); }
addEventListener('popstate', e => { V = (e.state && e.state.v) ? e.state : { v: 'kaart' }; sheet = null; render(); });

function feest(badges) {
  if (!badges.length) return;
  const kleuren = ['#ffcf4d', '#7ee08a', '#5c9ded', '#ff8fab', '#ba68c8'];
  const c = document.createElement('div'); c.className = 'confetti';
  c.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${kleuren[i % 5]};animation-delay:${Math.random() * .6}s"></i>`).join('');
  const f = document.createElement('div'); f.className = 'feest';
  const b = badges[0];
  f.innerHTML = `<div class="in"><div class="e">${b.emoji}</div><h2>${esc(b.naam)}${/!$/.test(b.naam) ? "" : "!"}</h2><p>${esc(b.uitleg)}. +${A.BADGE_P} punten${badges.length > 1 ? ` (en nog ${badges.length - 1} badge${badges.length > 2 ? 's' : ''})` : ''}</p><button class="btn" style="margin-top:14px;width:100%">Hoera!</button></div>`;
  f.addEventListener('click', () => { f.remove(); c.remove(); });
  document.body.append(f, c);
  buzz([60, 40, 120]);
}
function vinkAf(id) {
  const d = A.dier(S, id, DAG());
  if (!d) return;
  const eerste = !A.isGezien(S, id);
  A.vink(S, id, DAG());
  const nieuwB = A.checkBadges(S, DAG());
  save(); buzz(30);
  sheet = null; render();
  if (nieuwB.length) feest(nieuwB); else toast(eerste ? `${d.emoji} ${d.naam}: +${d.p} punten!` : `${d.emoji} weer gezien`);
}

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { location.href = '../index.html#spellen'; return []; },
  gebied({ t }) { const g = A.gebied(t.dataset.g); zoomNaar(document.getElementById('plan'), g.r, () => ga({ v: 'gebied', g: g.id })); return []; },
  zaal({ t }) {
    const i = A.gebied(V.g).zalen.findIndex(z => z.id === t.dataset.z);
    const pos = [[14, 30], [130, 30], [246, 30], [246, 120], [130, 120], [14, 120], [130, 206]][i];
    zoomNaar(document.getElementById('plan'), [pos[0], pos[1], 100, 70], () => ga({ v: 'gebied', g: V.g, z: t.dataset.z }));
    return [];
  },
  terug() { if (history.state && history.state.v) history.back(); else ga({ v: 'kaart' }); return []; },
  boek() { ga({ v: 'boek' }); return []; },
  btab({ t }) { boekTab = t.dataset.t; render(); return []; },
  dier({ t }) { sheet = { t: 'dier', id: t.dataset.id }; render(); return []; },
  dicht() { sheet = null; render(); return []; },
  vink({ t }) { if (A.vandaagGezien(S, t.dataset.id, DAG())) { A.ontvink(S, t.dataset.id, DAG()); save(); render(); } else vinkAf(t.dataset.id); return []; },
  ontvink({ t }) { A.ontvink(S, t.dataset.id, DAG()); save(); sheet = null; render(); return []; },
  wegeigen({ t }) { A.verwijderEigen(S, t.dataset.id); save(); sheet = null; render(); toast('Weggehaald'); return []; },
  nieuw() {
    nieuw = { naam: '', emoji: V.g === 'aquarium' ? '🐠' : '✨', gebied: V.v === 'gebied' ? V.g : 'aquarium', zaal: V.z || 'overal', bijzonder: false };
    sheet = { t: 'nieuw' };
    render();
    setTimeout(() => { const i = document.getElementById('n-naam'); i && i.focus(); }, 60);
    return [];
  },
  nemoji({ t }) { leesNieuw(); nieuw.emoji = t.dataset.e; render(); return []; },
  nbijz() { leesNieuw(); nieuw.bijzonder = !nieuw.bijzonder; render(); return []; },
  nbewaar() {
    leesNieuw();
    if (!nieuw.naam.trim()) { toast('Vul eerst een naam in'); return []; }
    const id = A.voegToe(S, nieuw, DAG());
    if (!id) return [];
    const nb = A.checkBadges(S, DAG());
    save();
    sheet = null;
    buzz(30);
    render();
    if (nb.length) feest(nb); else toast(`${nieuw.emoji} ${nieuw.naam} toegevoegd: +${nieuw.bijzonder ? 25 : 5} punten`);
    return [];
  }
};

document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]');
  if (!t) return;
  const a = t.dataset.a;
  const knopUit = window.W2Spel.knop(KNOP, a, { t });
  if (knopUit) return knopUit[0];
});
document.addEventListener('change', e => { if (e.target.id === 'n-gebied') { leesNieuw(); nieuw.zaal = 'overal'; render(); } });
function leesNieuw() {
  const n = document.getElementById('n-naam'), g = document.getElementById('n-gebied'), z = document.getElementById('n-zaal');
  if (n) nieuw.naam = n.value; if (g) nieuw.gebied = g.value; if (z) nieuw.zaal = z.value;
}

history.replaceState({ v: 'kaart' }, '');
render();
})();
