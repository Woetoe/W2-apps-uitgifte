// bolwerk: het script van de pagina (stond eerder in index.html).
'use strict';
/* global cam, camZet, camZoom, golfBanner, inzoom, scherpStraks, keuze: writable, koppelCanvas, maatVeld, ox, oy, PADKL, staand, sw, teken, veldLeeg, vonken, wolk -- namen uit tekenen.js */
/* exported bereikOp, bouwStand, blad, effecten, gekozen, kies, pauze, plek, richtToren, schaal, sleepBeeld, snel, verplaatsToren */
const B = window.Bolwerk, SYM = window.BolwerkSymbolen, ADVIES = window.BolwerkAdvies.ADVIES, app = document.getElementById('app');
// oudere telefoons (iOS 15) kennen roundRect nog niet
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this; };
const KEY = 'w2-bolwerk';
const opslag = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
opslag.medailles = opslag.medailles || {}; opslag.smidse = opslag.smidse || {}; opslag.beste = opslag.beste || {}; opslag.kills = opslag.kills || {};
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const IC = { back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DOEL = { eerste: 'Eerste', laatste: 'Laatste', sterkste: 'Sterkste', dichtbij: 'Dichtstbij' };

let bouwStand = false, richtToren = null;   // richtToren: Raketwerper of Repeteerboog die op een tik wacht   // pas na 🔨 Bouwen kun je op het veld een plek kiezen (19 dec avond)
let view = 'menu', S = null, blad = null, gekozen = null, plek = null, kies = null, snel = opslag.snel || 1, pauze = false, gid = '', gemeld = false;
let schaal = 1, raf = 0, laatst = 0, effecten = [], hudOud = '', paneelOud = '', meldT = 0;
let laOpen = null, geldOud = -1, drukStart = null;
// Slepen (22 dec): een toren uit de balk op het veld slepen, het voorbeeld in de bouwpop-up verschuiven, of een toren verplaatsen.
// sleep = { soort, toren?, uitBalk?, x0, y0, aan } terwijl je vasthoudt; sleepBeeld = wat tekenen.js als voorbeeld laat zien.
// Knijpen en schuiven (26 dec): vingers op het veld, knijp = met twee vingers zoomen, schuif = ingezoomd met één vinger het veld verschuiven.
const vingers = new Map(); let knijp = null, schuif = null, verkoopZeker = null;
let sleep = null, sleepBeeld = null, verplaatsToren = null, klikNegeren = false;

const vrijeSterren = () => B.sterren(opslag.medailles) - B.uitgegeven(opslag.smidse);

// ------------------------------------------------------------------ menu
function miniKaart(i) {
  const K = B.KAARTEN[i], T = B.THEMA[K.thema], P = B.paden(i);
  const lijnen = P.map(p => p.pt.map(q => q.join(',')).join(' '));
  const zee = z => { const pt = []; for (let t = 0; t <= 1; t += 1 / 24) { const a = (z.kant === 'onder' || z.kant === 'boven' ? 960 : 540) * t, k = B.kust(z, a); pt.push(z.kant === 'onder' ? [a, 540 - k] : z.kant === 'boven' ? [a, k] : z.kant === 'links' ? [k, a] : [960 - k, a]); }
    const hoek = z.kant === 'onder' ? '960,540 0,540' : z.kant === 'boven' ? '960,0 0,0' : z.kant === 'links' ? '0,540 0,0' : '960,540 960,0';
    return `<polygon points="${pt.map(q => q.join(',')).join(' ')} ${hoek}" fill="#4a8ed0"/>`; };
  const d = B.deco(i).map(x => x.s === 'zee' ? zee(x) : x.s === 'vijver' ? `<ellipse cx="${x.x}" cy="${x.y}" rx="${x.r}" ry="${x.r * 0.8}" fill="${K.thema === 'ijs' ? '#a8d4ee' : '#4a8ed0'}"/>` : x.s === 'lava' ? `<ellipse cx="${x.x}" cy="${x.y}" rx="${x.r}" ry="${x.r * 0.8}" fill="#e2552a"/>` : x.s === 'muur' ? `<rect x="${x.x - x.r}" y="${x.y - x.r * 0.5}" width="${x.r * 2}" height="${x.r}" fill="#9a958a"/>` : `<circle cx="${x.x}" cy="${x.y}" r="${x.r * 0.8}" fill="${x.s === 'rots' ? '#8a8a8a' : '#2f6a2a'}" opacity=".55"/>`).join('');
  const e = P[0].pt[P[0].pt.length - 1];
  return `<svg viewBox="0 0 960 540" aria-hidden="true"><rect width="960" height="540" fill="${T.grond[0]}"/>${d}${lijnen.map(l => `<polyline points="${l}" fill="none" stroke="${T.rand}" stroke-width="46" stroke-linejoin="round"/>`).join('')}${lijnen.map(l => `<polyline points="${l}" fill="none" stroke="${T.pad}" stroke-width="34" stroke-linejoin="round"/>`).join('')}<rect x="${e[0] - 30}" y="${e[1] - 34}" width="60" height="56" rx="6" fill="#8d8d96"/><rect x="${e[0] - 10}" y="${e[1] - 4}" width="20" height="26" fill="#3a2a1a"/></svg>`;
}
function vMenu() {
  const ster = B.sterren(opslag.medailles), vrij = vrijeSterren();
  const sp = opslag.spel && B.laadStaat(opslag.spel);
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button></div>
    <h1 style="font-size:34px">🏰 Bolwerk</h1>
    <p class="muted">Het leger van slijm, goblins en draken trekt over de weg naar je kasteel. Bouw torens langs de weg, maak ze sterker en houd ze tegen, golf na golf.</p>
    ${sp ? `<button class="choice" data-a="verder"><b>▶ Verder spelen</b><span>${esc(B.KAARTEN[sp.kaart].naam)} · ${B.MOEILIJK[sp.moeilijk].naam} · golf ${sp.golf + 1} van ${sp.laatste}${sp.vrij ? '+' : ''} · ❤️ ${sp.levens}</span></button>` : ''}
    <div class="blok sterren"><div><b>⭐ ${ster} ${ster === 1 ? 'ster' : 'sterren'}</b><div class="klein">${vrij} om te besteden in de smidse</div></div><button class="btn" data-a="smidse">🔨 Smidse</button></div>
    <div class="blok sterren"><div><b>🎖️ Meesters</b><div class="klein">${Object.keys(B.meesterVrij(opslag.kills)).length} van ${B.VOLGORDE.filter(k => B.TORENS[k].meester).length} vrijgespeeld</div></div><button class="btn" data-a="meesters">Bekijk</button></div>
    <h3>Kaarten</h3>
    <div class="kaarten">${B.VOLG.map(i => {
      const K = B.KAARTEN[i], open = B.kaartOpen(i, opslag.medailles);
      return `<button class="kaart" data-a="kaart" data-k="${i}" ${open ? '' : 'disabled'}>${miniKaart(i)}${open ? '' : '<span class="slot">🔒</span>'}${K.twist ? `<span class="twist" title="${esc(K.twist)}">${K.twist.split(' ')[0]}${K.beperk ? '🔒' : ''}</span>` : K.beperk ? `<span class="twist" title="${esc(K.beperk)}">🔒</span>` : ''}
        <b>${B.kaartNr(i)}. ${esc(K.naam)}</b><small><span>${K.niveau}${K.paden.length > 1 ? ' · ' + K.paden.length + ' wegen' : ''}</span><span class="med">${Object.entries(B.MOEILIJK).map(([m, M]) => opslag.medailles[i + '-' + m] ? M.e : `<i>${M.e}</i>`).join('')}</span></small></button>`;
    }).join('')}</div>
    <div class="btnrow"><button class="btn quiet" data-a="gids-t">🏹 Torens</button><button class="btn quiet" data-a="gids-v">👺 Vijanden</button></div>
    <div class="blok uitleg"><b style="color:var(--text)">Zo werkt het</b><ul style="padding-left:18px;margin:6px 0 0">
      <li>Je begint elk spel met acht torens: Boogschutter, Kanon, IJskristal, Vuurpot, Ballista, het Griffioennest (vliegt, en mag ook op rotsen en tussen de bomen), de Woudloper en de Torenwacht. Op kaarten met water bouw je een Kraken óp het water (hij maakt vijanden nat, en dan raken je andere torens harder), op kaarten met lava een Vulkaan óp de lava.</li>
      <li>Op hoogte en in het bos: de Woudloper verstopt zich in een bosje, de Torenwacht staat op een rots, muur of dak. In de smidse speel je nog meer torens vrij: Raketwerper (jij kiest waar de raketten neerkomen), Repeteerboog (jij kiest de richting), Valstrikbouwer (klemmen op de weg), Magiër, Luchtschip en Tovenaar.</li>
      <li>Vijanden met iets bijzonders dragen een symbool. Zie je hetzelfde symbool bij een toren, dan kan die toren er iets tegen:<div class="legenda" style="margin:6px 0">${legenda()}</div></li>
      <li>🔍 Weet je niet wat je tegen een vijand moet doen? Tik erop: in de lijst <b>👺 Vijanden</b>, bij de golf die eraan komt, of op het veld. Je ziet welke torens en welke paden werken.</li>
      <li>👻 Verborgen vijanden (vanaf golf 21): daar mikken alleen torens op die ze zien (Woudloper, Boogschutter met Valkenoog, Torenwacht met Wachtvuur …). Een Vaandeldrager met Uitkijkpost laat alle torens om zich heen ze zien. Ontploffingen, klemmen, ijs en vuur raken ze wel.</li>
      <li>🔒 Op een paar latere kaarten mag je maar een deel van de torens gebruiken.</li>
      <li>Elke kaart heeft een eigen landschap, en de nieuwere kaarten hebben elk hun eigen draai: luchtaanvallen, mist, glad ijs, vijanden van drie kanten …</li>
      <li>Tik op <b>🔨 Bouwen</b> (rechts, of staand onderin): dan zie je waar je mag bouwen (groen) en waar niet (rood). Kies een toren en een groene plek, of tik meteen op een groene plek. In de pop-up zie je hem eerst als voorbeeld met zijn bereik, en met <b>Bouwen</b> zet je hem neer. Daarna zie je weer het hele veld.</li>
      <li>🔍 Zoom in met twee vingers of met het vergrootglas, en schuif daarna met één vinger over het veld.</li>
      <li>🌊 Bij de golfknop zie je wat eraan komt. Heb je er nog geen toren tegen, dan waarschuwt hij je. Tik erop voor uitleg.</li>
      <li>✋ Slepen gaat ook: houd een toren in de torenbalk even vast en sleep hem naar een groene plek, schuif het voorbeeld in de pop-up naar een betere plek, of houd een toren op het veld vast en sleep hem ergens anders heen (verplaatsen is gratis). Bij de Repeteerboog en de Raketwerper kies je meteen na het bouwen waar ze heen schieten.</li>
      <li>Tik op een toren om hem sterker te maken. Elke toren heeft 3 paden: één pad kan helemaal tot stap 5, een tweede tot stap 2.</li>
      <li>🎖️ Meesters: versla genoeg vijanden met een toren (over al je potjes samen) en je speelt zijn meester-upgrade vrij, een zesde en extra dure stap bovenop een pad dat af is.</li>
      <li>Goudmijnen: de beste mijn levert alles op, elke volgende mijn minder (80%, 60%, 45% …), ook de levens uit de Herberg. Meer levens dan je begon krijg je nooit.</li>
      <li>Druk op ▶ om de volgende golf te laten komen. Met ⏩ gaat het sneller. Na elke golf krijg je goud.</li>
      <li>Komt een vijand bij je kasteel, dan verlies je levens. Een baas (trol of draak) die doorkomt, is het einde. Op kaarten met meer wegen neemt een baas altijd de langste weg.</li>
      <li>Haal je alle golven, dan win je een medaille: 🥉 makkelijk (40 golven), 🥈 normaal (60), 🥇 moeilijk (80) of 💎 legende (100; open als je de kaart op moeilijk hebt gewonnen). Ze komen ook in je kamer in Royal Lounge Castle.</li>
      <li>Medailles geven sterren (1, 2, 3 of 4). In de smidse koop je daarmee de Goudmijn, de Vaandeldrager, de Bliksemtoren en blijvende voordelen. Een medaille op een kaart opent de volgende kaart.</li>
      <li>Je spel wordt na elke golf bewaard. Stop je midden in een golf, dan begint die golf opnieuw.</li>
      <li>Kasteelpunten: elk gespeeld potje telt mee, winnen levert meer op (op moeilijk dubbel). Elke medaille geeft ook 1 kasteelpunt.</li></ul></div>
  </div>`;
}
function bladKaart(i) {
  const K = B.KAARTEN[i];
  const extra = B.kaartTorens(i).filter(k => B.TORENS[k].terrein === 'water' || B.TORENS[k].terrein === 'lava').map(k => B.TORENS[k].e + ' ' + B.TORENS[k].naam + (B.TORENS[k].terrein === 'water' ? ' op het water' : ' op de lava'));
  return `<div class="scrim" data-a="dicht"><div class="blad" data-stop><h2>${B.kaartNr(i)}. ${esc(K.naam)}</h2>
    <p class="klein">${K.niveau}${K.paden.length > 1 ? ' · de vijanden komen over ' + K.paden.length + ' wegen' : ''}</p>
    ${K.twist ? `<div class="blok" style="margin:8px 0;padding:10px 12px"><b>${esc(K.twist)}</b></div>` : ''}
    ${K.beperk ? `<div class="blok" style="margin:8px 0;padding:10px 12px"><b>${esc(K.beperk)}</b><br><span class="klein">Je kunt hier bouwen: ${B.kaartTorens(i).map(k => B.TORENS[k].e).join(' ')}</span></div>` : ''}
    ${extra.length ? `<p class="klein">Hier kun je ook bouwen: ${extra.join(' en ')}.</p>` : ''}
    ${Object.entries(B.MOEILIJK).map(([m, M]) => {
      const heb = opslag.medailles[i + '-' + m], best = opslag.beste[i + '-' + m], open = B.standOpen(i, m, opslag.medailles);
      if (!open) return `<button class="choice" disabled><b>🔒 ${M.naam}</b><span>Win deze kaart eerst op ${B.MOEILIJK[M.na].naam.toLowerCase()} ${B.MOEILIJK[M.na].e}</span></button>`;
      return `<button class="choice" data-a="start" data-k="${i}" data-m="${m}"><b>${M.e} ${M.naam}${heb ? ' ✅' : ''}</b><span>${M.golven} golven · ${M.levens} levens${m === 'm' ? ' · alles 15% goedkoper' : m === 'z' ? ' · sterkere vijanden, alles duurder' : m === 'l' ? ' · nog sterkere vijanden, alles nog duurder' : ''}${best && !heb ? ' · je kwam tot golf ' + best : ''} · ${M.sterren} ${M.sterren === 1 ? 'ster' : 'sterren'}</span></button>`;
    }).join('')}
    <button class="btn quiet" data-a="dicht">Terug</button></div></div>`;
}
function bladMeesters() {
  const fmt = n => Math.round(n).toLocaleString('nl-NL');
  return `<div class="scrim" data-a="dicht"><div class="blad" data-stop><h2>🎖️ Meesters</h2>
    <p class="klein">Elke toren heeft een meester-upgrade: een zesde, extra dure stap bovenop een pad dat helemaal af is. Je speelt hem vrij door met die toren vijanden te verslaan, over al je potjes samen.</p>
    <div class="lijst">${B.VOLGORDE.filter(k => B.TORENS[k].meester).map(k => {
      const T = B.TORENS[k], M = T.meester, n = opslag.kills[k] || 0, vrij = n >= M.drempel, pct = Math.min(100, n / M.drempel * 100);
      return `<div class="item"><span class="e">${T.e}</span><div><b>${esc(M.n)}</b> <span class="klein">(${esc(T.naam)})</span><br>${esc(M.t)}
        <div class="balk"><i style="width:${pct.toFixed(1)}%"></i></div><span class="klein">${vrij ? '✅ Vrijgespeeld · kost 🪙 ' + fmt(M.p) + ' in een potje' : fmt(n) + ' van ' + fmt(M.drempel) + ' vijanden verslagen'}</span></div></div>`;
    }).join('')}</div>
    <button class="btn quiet" data-a="dicht">Klaar</button></div></div>`;
}
function bladSmidse() {
  const vrij = vrijeSterren();
  return `<div class="scrim" data-a="dicht"><div class="blad" data-stop><h2>🔨 Smidse</h2>
    <p class="klein">Je hebt <b style="color:var(--goud)">⭐ ${vrij}</b> te besteden. Sterren verdien je met medailles: 🥉 1, 🥈 2, 🥇 3 per kaart. Wat je hier koopt, blijft voor altijd.</p>
    <div class="lijst">${B.SMIDSE.map(x => {
      const heb = opslag.smidse[x.id], kan = !heb && vrij >= x.p && (!x.na || opslag.smidse[x.na]);
      return `<div class="item"><span class="e">${x.e}</span><div><b>${esc(x.n)}</b>${esc(x.t)}${x.na && !opslag.smidse[x.na] ? ' (eerst: ' + esc(B.SMIDSE.find(y => y.id === x.na).n) + ')' : ''}</div>${heb ? '<span style="font-weight:800;color:var(--good)">✓</span>' : `<button class="btn" style="min-height:42px;padding:8px 12px" data-koop="${x.id}" ${kan ? '' : 'disabled'}>⭐ ${x.p}</button>`}</div>`;
    }).join('')}</div>
    <button class="btn quiet" data-a="dicht">Klaar</button></div></div>`;
}
/** Wat de vier symbolen betekenen. */
const legenda = () => SYM.LIJST.map(k => `<span>${SYM.svg(k)}<span><b>${SYM.SOORTEN[k].kort}</b>: de toren ${SYM.SOORTEN[k].doet}</span></span>`).join('');
/** Wat een toren met een upgrade nog leert, met de naam van die upgrade erbij. */
const lerenTekst = k => { const l = SYM.teLeren(k); return l.length ? `<span class="leren">Met upgrade: ${l.map(x => SYM.svg(x.k) + ' ' + esc(x.n)).join(' · ')}</span>` : ''; };
const torenSym = k => SYM.vanToren(k, B.eigen({ soort: k, up: [0, 0, 0] }));
/** Tegen welke vijanden deze toren heel goed is (gemeten, zie advies.js). */
const goedTegen = k => { const l = Object.keys(B.VIJANDEN).filter(v => ADVIES[v].some(a => a[0] === k && a[4] === 3)); return l.length ? `<span class="leren">Heel goed tegen: ${l.map(v => vijandTeken(v) + ' ' + esc(B.VIJANDEN[v].naam)).join(' · ')}</span>` : ''; };
const TERREIN_GIDS = { water: 'alleen op kaarten met water', lava: 'alleen op kaarten met lava', bos: 'alleen in een bosje', hoog: 'alleen op een rots, muur of dak' };
function gidsToren(k) {
  const T = B.TORENS[k];
  return `<div class="item"><span class="e">${T.e}</span><div><b>${esc(T.naam)} · 🪙 ${T.prijs} ${SYM.rij(torenSym(k))}</b>${esc(T.uitleg)}${B.torenOpen(k, opslag.smidse) ? '' : ' <i>(vrijspelen in de smidse)</i>'}${TERREIN_GIDS[T.terrein] ? ` <i>(${TERREIN_GIDS[T.terrein]})</i>` : ''}<br><span style="font-size:12px">Paden: ${T.paden.map(p => esc(p.n)).join(' · ')}${lerenTekst(k)}${goedTegen(k)}</span></div></div>`;
}
/** Knop voor een vijand: een tik laat zien wat ertegen werkt. */
const vijandKnop = (v, n) => `<button type="button" data-a="vijand" data-v="${v}"><span>${vijandTeken(v)}</span>${SYM.rij(SYM.vanVijand(v))}${esc(B.VIJANDEN[v].naam)}${n ? `<em>${n}×</em>` : ''}</button>`;
function bladGids(soort) {
  const inhoud = soort === 't' ? `<div class="lijst">${B.VOLGORDE.map(gidsToren).join('')}</div>`
    : `<p class="klein">Tik op een vijand en zie welke torens en welke paden ertegen werken.</p><div class="winkel vijanden">${['draak', 'trol'].concat(Object.keys(B.VIJANDEN).filter(v => !B.VIJANDEN[v].baas)).map(v => vijandKnop(v)).join('')}</div>`;
  return `<div class="scrim" data-a="dicht"><div class="blad" data-stop><h2>${soort === 't' ? '🏹 Torens' : '👺 Vijanden'}</h2>${inhoud}<div class="blok legenda">${legenda()}</div><button class="btn quiet" data-a="dicht">Sluiten</button></div></div>`;
}

// ------------------------------------------------------------------ wat werkt tegen deze vijand
const vanafGolf = v => (v === 'draak' ? 'Komt op golf 20, 40, 60 enzovoort' : v === 'trol' ? 'Komt op golf 10, 30, 50 enzovoort' : 'Vanaf golf ' + (B.VANAF[v] || 1));
const HOEGOED = { 3: 'heel goed', 2: 'goed', 1: 'redelijk' };
/** De torens die hier echt iets doen, de beste eerst: wat je al kunt bouwen voorop, tijdens een spel alleen wat op deze kaart mag. */
function goedeTorens(v) {
  const l = ADVIES[v].filter(a => a[4] > 0 && (!S || B.kaartTorens(S.kaart).includes(a[0]))).slice(0, 8), open = a => B.torenOpen(a[0], S ? S.smidse : opslag.smidse);
  return l.filter(open).slice(0, 5).concat(l.filter(a => !open(a)).slice(0, 3));
}
/** Eén toren met de paden die je volgt, de stap die je zeker nodig hebt en wat het samen kost. */
function adviesRegel(v, a) {
  const [k, p, s, q, r] = a, T = B.TORENS[k], pad = (i, n) => `<b class="pad${i}">${esc(T.paden[i].n)}</b> tot stap ${n} (${esc(T.paden[i].u[n - 1].n)})`;
  const mist = SYM.vanVijand(v).filter(x => x !== 'baas' && !torenSym(k).includes(x)), nodig = SYM.teLeren(k).filter(x => mist.includes(x.k));
  const kosten = T.prijs + [[p, s], [q, 2]].reduce((som, [i, n]) => som + (i < 0 ? 0 : T.paden[i].u.slice(0, n).reduce((x, u) => x + u.p, 0)), 0);
  const heb = S ? S.torens.filter(t => t.soort === k).length : 0, dicht = !B.torenOpen(k, S ? S.smidse : opslag.smidse);
  return `<div class="item advies"><span class="e">${T.e}</span><div><b>${esc(T.naam)} <i class="r${r}">${HOEGOED[r]}</i></b>
      Pad ${pad(p, s)}${q >= 0 ? '<br>en ' + pad(q, 2) : ''}${nodig.length ? `<br>Nodig: ${nodig.map(x => SYM.svg(x.k) + ' ' + esc(x.n)).join(' en ')}` : ''}
      <br><span class="klein">± 🪙 ${kosten.toLocaleString('nl-NL')} samen${TERREIN_GIDS[T.terrein] ? ' · ' + TERREIN_GIDS[T.terrein] : ''}${dicht ? ' · 🔒 vrijspelen in de smidse' : ''}${heb ? ` · ✅ je hebt er ${heb}` : ''}</span></div></div>`;
}
/** Tips die niet over schade gaan: afremmen, splitsen, genezen, en hulptorens die het ontbrekende symbool geven. */
function adviesTips(v) {
  const V = B.VIJANDEN[v], uit = [], mag = k => !S || B.kaartTorens(S.kaart).includes(k);
  if (mag('ijs')) uit.push(V.ijsvast ? '❄️ IJs remt hem pas af met IJskristal › IJsmuur › Mammoetijs.' : V.baas ? '❄️ Een IJskristal remt hem een beetje af. Met IJsmuur › Mammoetijs veel meer.' : V.snel >= 60 || V.hp >= 40 ? '❄️ Zet er een IJskristal bij: dan loopt hij langzamer en schieten je torens langer.' : '');
  if (V.splits) uit.push('🟢 Hij valt uit elkaar. Torens die een groepje raken, pakken ook de kleintjes.');
  if (V.heelt) uit.push('🎯 Hij geneest de rest. Zet een sterke toren op Sterkste, dan gaat hij er eerder aan.');
  if (V.baas) uit.push('🎯 Zet je sterkste torens op Sterkste: dan schieten ze op de baas en niet op de rest.');
  if (!V.vliegt && mag('kraken')) uit.push('🐙 Een Kraken maakt hem nat: dan raken al je andere torens hem harder.');
  for (const x of SYM.vanVijand(v)) for (const k of B.VOLGORDE.filter(t => B.TORENS[t].geenAanval && mag(t))) {
    const l = SYM.teLeren(k).find(y => y.k === x); if (l) uit.push(`${B.TORENS[k].e} ${esc(B.TORENS[k].naam)} met ${esc(l.n)}: torens in de buurt krijgen ${SYM.svg(x)}.`);
  }
  return uit.filter(Boolean);
}
function bladVijand(v) {
  const V = B.VIJANDEN[v], sym = SYM.vanVijand(v), goed = goedeTorens(v), tips = adviesTips(v);
  const niets = B.VOLGORDE.filter(k => !B.TORENS[k].geenAanval && !ADVIES[v].some(a => a[0] === k) && (!S || B.kaartTorens(S.kaart).includes(k)));
  return `<div class="scrim" data-a="vijand-dicht"><div class="blad" data-stop><h2>${vijandTeken(v)} ${esc(V.naam)} ${SYM.rij(sym)}</h2>
    <p class="klein" style="font-size:14px">${esc(V.uitleg)} ${vanafGolf(v)}.</p>
    ${sym.length ? `<div class="blok legenda">${sym.map(k => `<span>${SYM.svg(k)}<span>${NODIG[k]}</span></span>`).join('')}</div>` : ''}
    <h3>✅ Dit werkt</h3><div class="lijst">${goed.map(a => adviesRegel(v, a)).join('')}</div>
    ${tips.length ? `<h3>💡 Tips</h3><div class="blok uitleg"><ul style="padding-left:18px;margin:0">${tips.map(t => `<li>${t}</li>`).join('')}</ul></div>` : ''}
    ${niets.length ? `<h3>❌ Raakt hem niet</h3><div class="blok klein" style="font-size:14px">${niets.map(k => B.TORENS[k].e + ' ' + esc(B.TORENS[k].naam)).join(' · ')}</div>` : ''}
    <button class="btn quiet" data-a="vijand-dicht">Terug</button></div></div>`;
}
/** Wat je tegen een vijand met dit symbool nodig hebt. */
const NODIG = { vliegt: 'Hij vliegt: alleen torens met dit symbool raken hem.', verborgen: 'Hij is verborgen: alleen torens met dit symbool mikken op hem.', baas: 'Elke toren die aanvalt kan een baas raken, maar met dit symbool doet hij veel meer schade.', pantser: 'Hij heeft pantser: zonder dit symbool ketsen pijlen af.' };
/** Een vijand opzoeken; Terug gaat naar waar je vandaan kwam (de lijst, de golf of het veld). */
let vijandVan = null, vijandOpen = false;
function toonVijand(v) { vijandVan = blad; vijandOpen = true; blad = () => bladVijand(v); render(); const el = document.querySelector('.blad'); if (el) el.scrollTop = 0; }
function vijandDicht() { blad = vijandVan; vijandVan = null; vijandOpen = false; render(); }

// ------------------------------------------------------------------ spel starten en stoppen
function opgeven() {
  if (opslag.spel && !gemeld && window.W2Potje && opslag.spel.golf >= 1 && opslag.spel.gid && !opslag.spel.vrij) W2Potje.klaar('bolwerk', 'o', { id: opslag.spel.gid, moeilijk: opslag.spel.moeilijk === 'z' || opslag.spel.moeilijk === 'l' });
}
function start(kaart, moeilijk) {
  opgeven();
  S = B.nieuw({ kaart, moeilijk, smidse: opslag.smidse, meester: B.meesterVrij(opslag.kills) });
  gid = 'b' + Date.now().toString(36); gemeld = false;
  naarSpel();
  bewaarSpel();
  const K0 = B.KAARTEN[kaart];
  if (K0.twist || K0.beperk) setTimeout(() => melding([K0.twist, K0.beperk].filter(Boolean).join(' · '), 5200), 400);
}
function verder() {
  S = B.laadStaat(opslag.spel); if (!S) { opslag.spel = null; bewaar(); render(); return; }
  Object.assign(S.meester, B.meesterVrij(opslag.kills));
  gid = opslag.spel.gid || 'b' + Date.now().toString(36); gemeld = !!opslag.spel.gemeld;
  naarSpel();
}
function naarSpel() {
  vingers.clear(); knijp = schuif = verkoopZeker = null;
  view = 'spel'; blad = null; gekozen = null; plek = null; kies = null; keuze = null; bouwStand = false; laOpen = false; pauze = false; effecten = []; veldLeeg(); hudOud = ''; paneelOud = ''; geldOud = -1;
  render();
  cancelAnimationFrame(raf); laatst = performance.now(); raf = requestAnimationFrame(lus);
}
function bewaarSpel() {
  const b = S && B.bewaarStaat(S);
  if (b) { b.gid = gid; b.gemeld = gemeld; opslag.spel = b; bewaar(); }
}
function naarMenu() {
  if (S && S.fase === 'golf') { /* de golf telt niet: na terugkomen begint hij opnieuw */ }
  cancelAnimationFrame(raf); view = 'menu'; blad = null; S = null; render();
}
function melding(t, ms) {
  const el = document.getElementById('melding'); if (!el) return;
  el.textContent = t; el.hidden = false; clearTimeout(meldT); meldT = setTimeout(() => { el.hidden = true; }, ms || 2200);
}

// ------------------------------------------------------------------ de lus
function lus(nu) {
  if (view !== 'spel' || !S) return;
  raf = requestAnimationFrame(lus);   // eerst de volgende beurt vastleggen: een fout bij het tekenen mag het spel nooit laten vastlopen
  const echt = Math.min(0.1, (nu - laatst) / 1000); laatst = nu;
  const voor = S.fase, voorGolf = S.golf;
  if (!pauze && !blad) B.stap(S, echt * snel);
  neemEffecten();
  if (voor === 'golf' && S.fase !== 'golf') golfOver(voorGolf);
  teken(echt);
  hud();
}
/** Nieuwe effecten uit het spel overnemen (hooguit 260 tegelijk, maar levens en goud altijd). */
function neemEffecten() {
  for (const f of S.fx.splice(0)) { if (effecten.length < 260 || f.s === 'lek' || f.s === 'geld') { f.t = 0; effecten.push(f); } }
}
/** Kills van dit potje bij de totalen tellen (na elke golf), en melden als er een meester-upgrade vrijkomt. */
function telKills() {
  if (!S || !S.kills) return;
  for (const [k, v] of Object.entries(S.kills)) opslag.kills[k] = (opslag.kills[k] || 0) + v;
  S.kills = {};
  const vrij = B.meesterVrij(opslag.kills);
  for (const k of Object.keys(vrij)) if (!S.meester[k]) {
    S.meester[k] = true;
    setTimeout(() => melding('🎖️ Meester vrijgespeeld: ' + B.TORENS[k].meester.n + '! Tik op een ' + B.TORENS[k].naam + ' met één pad op 5.', 5000), 2800);
  }
  bewaar();
}
function golfOver(n) {
  telKills();
  const na = NA_GOLF[S.fase];
  if (na) na(n);
}
/** Wat er gebeurt als een golf voorbij is, per fase waarin het spel dan staat. */
const NA_GOLF = {
  bouw(n) {
    const b = S.laatsteBonus || {};
    melding(`Golf ${n} klaar: +${b.bonus || 0} goud${b.inkomen ? ', +' + b.inkomen + ' uit de mijnen' : ''}${b.levens ? ', +' + b.levens + ' levens' : ''}`, 2600);
    const k = S.kaart + '-' + S.moeilijk;
    if (!S.vrij || n > (opslag.beste[k] || 0)) opslag.beste[k] = Math.max(opslag.beste[k] || 0, n);
    bewaarSpel();
    if (opslag.auto) setTimeout(volgendeGolfVanzelf, 700);
  },
  gewonnen(n) {
    const k = S.kaart + '-' + S.moeilijk, nieuwMed = !opslag.medailles[k];
    opslag.medailles[k] = Date.now();
    opslag.beste[k] = Math.max(opslag.beste[k] || 0, n);
    if (nieuwMed && window.W2Doe) { const code = B.medailleCode(S.kaart, S.moeilijk); W2Doe.verdien('medaille', 'bolwerk|' + code, { m: code }).catch(() => {}); }
    potjeKlaar('w', () => bladEinde(true, nieuwMed));
  },
  verloren(n) {
    const k = S.kaart + '-' + S.moeilijk;
    opslag.beste[k] = Math.max(opslag.beste[k] || 0, n - 1);
    potjeKlaar('v', () => bladEinde(false));
  }
};
/** Met 'Volgende golf vanzelf' aan: de volgende golf starten (als je nog gewoon aan het bouwen bent). */
function volgendeGolfVanzelf() {
  if (S && S.fase === 'bouw' && view === 'spel' && !blad) { B.startGolf(S); paneelOud = ''; golfBanner(); }
}
/** Potje voorbij (w = gewonnen, v = verloren): één keer melden, het bewaarde spel weg, en de uitslag tonen. */
function potjeKlaar(uitslag, toon) {
  if (!gemeld && window.W2Potje) W2Potje.klaar('bolwerk', uitslag, { id: gid, moeilijk: S.moeilijk === 'z' || S.moeilijk === 'l' });
  gemeld = true; opslag.spel = null; bewaar();
  blad = toon;
  render();
}
function bladEinde(w, nieuwMed) {
  return `<div class="scrim"><div class="blad uitslag"><h2>${w ? (S.vrij ? '🎉 Nog sterker!' : '🏆 Het kasteel houdt stand!') : '💀 Het kasteel is gevallen'}</h2>
    <p class="muted">${w ? gewonnenTekst(nieuwMed)
      : `Je haalde golf ${S.golf - 1} van ${S.laatste}${S.vrij ? '+' : ''}. ${S.vrij ? '' : 'Probeer andere torens of een andere upgrade.'}`}</p>
    <p class="klein">${S.gedood} vijanden verslagen · ${S.gelekt >= 1000 ? 'een baas kwam erdoor' : S.gelekt + ' levens verloren'}</p>
    ${w ? `<button class="btn quiet" data-a="vrijspel">♾️ Doorspelen (steeds sterkere golven)</button>` : ''}
    <div class="btnrow"><button class="btn quiet" data-a="menu">Menu</button><button class="btn" data-a="opnieuw">Nog een keer</button></div></div></div>`;
}

/** Uitslag bij winst: de kaart, de medaille (de eerste keer) en of de volgende kaart open is. */
function gewonnenTekst(nieuwMed) {
  const M = B.MOEILIJK[S.moeilijk], K = B.KAARTEN[S.kaart];
  const vk = B.volgendeKaart(S.kaart), volgendeOpen = nieuwMed && vk != null && B.kaartOpen(vk, opslag.medailles);
  return `${esc(K.naam)} op ${M.naam}: alle ${S.laatste} golven gehaald.${nieuwMed ? ` Je wint de ${M.e} medaille en ${M.sterren} ${M.sterren === 1 ? 'ster' : 'sterren'}.` : ''}${volgendeOpen ? ' De volgende kaart is open: ' + esc(B.KAARTEN[vk].naam) + '.' : ''}`;
}

// ------------------------------------------------------------------ scherm, torenbalk en pop-up
function vSpel() {
  if (laOpen == null) laOpen = false;
  return `<div class="spel" id="spel"><canvas id="cv"></canvas>
    <div class="hud links"><button class="pil terug" data-a="menu" aria-label="Naar het menu">${IC.back}</button><span class="pil" id="h-lev"></span><span class="pil goud" id="h-geld"></span><span class="pil" id="h-golf"></span></div>
    <div class="hud rechts"><button class="pil knop ${opslag.auto ? 'aan' : ''}" data-a="auto" title="Volgende golf vanzelf" aria-label="Volgende golf vanzelf">⏭</button><button class="pil knop" data-a="snel" id="h-snel">${snel}×</button><button class="pil knop" data-a="pauze" id="h-pauze">${pauze ? '▶' : '⏸'}</button></div>
    <button class="golfknop" id="golfknop" data-a="golf"></button>
    <button class="la-tab la-open" data-a="la" id="la-open" ${laOpen ? 'hidden' : ''}>${bouwStand ? '🏹 Torens' : '🔨 Bouwen'}</button>
    <div class="la ${laOpen ? '' : 'dicht'}" id="la"></div>
    <div class="pop" id="pop" hidden></div>
    <button class="loep" id="loep" data-a="loep" aria-label="In- of uitzoomen">🔍</button>
    <button class="golfinfo" id="golfinfo" data-a="golfuitleg" hidden></button>
    <div class="pauzebord" id="pauzebord" hidden><span>⏸ <b>Pauze</b> · bouwen mag gewoon</span><button data-a="pauze">▶ Verder</button></div>
    <div class="melding" id="melding" hidden></div>
  </div>${blad ? blad() : ''}`;
}
function hud() {
  if (!S) return;
  const h = S.levens + '|' + Math.floor(S.geld) + '|' + S.golf + '|' + S.fase + '|' + snel + '|' + pauze;
  if (h === hudOud) return;
  hudOud = h;
  const z = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  z('h-lev', '❤️ ' + S.levens); z('h-geld', '🪙 ' + B.geldTekst(S.geld));
  z('h-golf', '🌊 ' + Math.max(1, S.fase === 'golf' ? S.golf : S.golf + (S.fase === 'bouw' ? 1 : 0)) + '/' + (S.vrij ? '∞' : S.laatste));
  z('h-snel', snel + '×'); z('h-pauze', pauze ? '▶' : '⏸');
  const pb = document.getElementById('pauzebord'); if (pb) pb.hidden = !pauze;
  geldTik();
  golfKnop();
  paneel();
}
/** Het goud springt even op als er flink wat bij komt. */
function geldTik() {
  const g = Math.floor(S.geld), el = document.getElementById('h-geld');
  if (el && geldOud >= 0 && g >= geldOud + 25) { el.classList.remove('tik'); void el.offsetWidth; el.classList.add('tik'); }
  geldOud = g;
}
/** De knop voor de volgende golf (met een kroontje als er een baas komt). */
function golfKnop() {
  const gk = document.getElementById('golfknop');
  if (gk) { gk.hidden = S.fase !== 'bouw'; gk.textContent = '▶ Golf ' + (S.golf + 1) + (B.BAASGOLF(S.golf + 1) ? ' 👑' : ''); gk.classList.toggle('puls', S.fase === 'bouw' && !plek && !gekozen); }
  golfInfo();
}
/** Wat er in golf n komt, per soort opgeteld (een baas voorop): [{ v, n }]. */
function golfSoorten(n) {
  const tel = new Map();
  for (const g of B.golf(n, B.KAARTEN[S.kaart])) tel.set(g.v, (tel.get(g.v) || 0) + g.n);
  return [...tel].map(([v, aantal]) => ({ v, n: aantal })).sort((a, b) => (B.VIJANDEN[b.v].baas ? 1 : 0) - (B.VIJANDEN[a.v].baas ? 1 : 0));
}
/** Komt er iets waar je nog geen enkele toren tegen hebt? */
function golfWaarschuwing(soorten) {
  const heeft = k => S.torens.some(t => (t.st.schade > 0 || t.st.brandDps > 0) && SYM.vanToren(t.soort, t.st).includes(k)), is = k => soorten.some(x => B.VIJANDEN[x.v][k]);
  if (is('vliegt') && !heeft('vliegt')) return SYM.svg('vliegt') + ' Vliegers! Je hebt nog geen toren met dit symbool';
  if (is('verborgen') && !heeft('verborgen')) return SYM.svg('verborgen') + ' Verborgen! Neem een toren met dit symbool, zoals de Woudloper';
  return '';
}
const vijandTeken = v => B.VIJANDEN[v].e || '🟢';
/** Bij de golfknop: wat eraan komt. Tik erop voor uitleg. */
function golfInfo() {
  const el = document.getElementById('golfinfo'); if (!el) return;
  el.hidden = S.fase !== 'bouw' || !!plek || !!gekozen || bouwStand;
  if (el.hidden) return;
  const l = golfSoorten(S.golf + 1), w = golfWaarschuwing(l);
  el.classList.toggle('let-op', !!w);
  el.innerHTML = `<span>${l.map(x => `${vijandTeken(x.v)} ${x.n}${SYM.rij(SYM.vanVijand(x.v))}`).join('<i></i>')}</span>${w ? `<b>${w}</b>` : ''}`;
}
function bladGolf() {
  const n = S.golf + 1, l = golfSoorten(n), w = golfWaarschuwing(l);
  return `<div class="scrim" data-a="dicht"><div class="blad" data-stop><h2>🌊 Golf ${n}</h2>${w ? `<div class="blok" style="padding:10px 12px"><b>${w}.</b></div>` : ''}
    <p class="klein">Tik op een vijand en zie welke torens en welke paden ertegen werken.</p>
    <div class="winkel vijanden">${l.map(x => vijandKnop(x.v, x.n)).join('')}</div>
    <button class="btn quiet" data-a="dicht">Terug naar het veld</button></div></div>`;
}
/** Waarom torensoort k niet op deze plek kan ('' = kan wel). */
function nietHier(k, ter) {
  if (!ter || B.past(k, ter)) return '';
  const w = B.TORENS[k].terrein;
  return w === 'water' ? 'op water' : w === 'lava' ? 'op lava' : w === 'bos' ? 'in een bosje' : w === 'hoog' ? 'op hoogte' : ter === 'water' || ter === 'lava' ? 'op land' : 'niet hier';
}
/** De winkel in groepen, zodat je niet door achttien torens hoeft te zoeken. */
const GROEPEN = [['Schutters', ['boog', 'ballista', 'griffioen', 'woud', 'wacht', 'repeteer', 'schip']], ['Knallers', ['kanon', 'vulkaan', 'raket', 'valstrik']],
  ['IJs, vuur en magie', ['ijs', 'vuur', 'kraken', 'magier', 'bliksem']], ['Hulp en goud', ['goudmijn', 'vaandel', 'tovenaar']]];
/** De torens die je het laatst bouwde (en hier kunt bouwen), hooguit vier. */
const laatsteTorens = kan => { const l = (Array.isArray(opslag.recent) ? opslag.recent : []).filter(k => kan.includes(k)).slice(0, 4); return l.length > 1 ? l : []; };
function winkelKnoppen(data, gekozenSoort, ter) {
  const alle = B.kaartTorens(S.kaart), open = alle.filter(k => B.torenOpen(k, S.smidse)), kan = open.filter(k => !nietHier(k, ter)), nee = open.filter(k => nietHier(k, ter));
  const blok = (kop, l) => (l.length ? `<div class="groep">${kop}</div>` + winkelRij(l, data, gekozenSoort, ter) : '');
  return blok('Laatst gebouwd', laatsteTorens(kan)) + GROEPEN.map(([kop, l]) => blok(kop, l.filter(k => kan.includes(k)))).join('')
    + blok('Niet op deze plek', nee) + blok('Vrijspelen in de smidse', alle.filter(k => !open.includes(k)));
}
function winkelRij(l, data, gekozenSoort, ter) {
  return l.map(k => {
    const T = B.TORENS[k], open = B.torenOpen(k, S.smidse), p = B.torenPrijs(S, k), nee = nietHier(k, ter);
    return `<button type="button" ${data}="${k}" class="${open ? '' : 'dicht'} ${S.geld < p ? 'duur' : ''} ${nee ? 'nee' : ''} ${gekozenSoort === k ? 'gekozen' : ''}"><span>${open ? T.e : '🔒'}</span>${SYM.rij(torenSym(k))}${esc(T.naam)}<em>${!open ? 'smidse' : nee || '🪙 ' + p}</em></button>`;
  }).join('');
}
/** Beste keuze voor een plek: wat je al had als het past, anders wat bij het terrein hoort. */
function keuzeVoor(ter, voorkeur) {
  if (voorkeur && B.past(voorkeur, ter) && B.torenOpen(voorkeur, S.smidse)) return voorkeur;
  const kan = k => k && B.kaartTorens(S.kaart).includes(k) && B.torenOpen(k, S.smidse) && B.past(k, ter);
  const bij = { water: 'kraken', lava: 'vulkaan', bos: 'woud', hoog: 'wacht', deco: 'griffioen' }[ter];
  return kan(bij) ? bij : kan('griffioen') && ter !== 'land' ? 'griffioen' : (ter === 'land' ? voorkeur || null : null);
}
/** Bereik zoals het op deze kaart is (mist maakt het kleiner). */
function bereikOp(st) { const m = B.KAARTEN[S.kaart].regel && B.KAARTEN[S.kaart].regel.mist; return st.bereik < 1000 && m ? Math.round(st.bereik * m) : st.bereik; }
/** Torenbalk en pop-up bijwerken (alleen als er echt iets verandert). */
/** De torenbalk: kop (bouwen, inklappen), de winkel en een tip. */
function balkHtml() {
  return (staand && !bouwStand
      ? `<div class="la-kop"><button class="la-tab bouwen" data-a="la">🔨 Bouwen</button></div>`
      : `<div class="la-kop"><span>${kies ? 'Tik op een groene plek' : '🔨 Kies een toren'}</span><button class="kn2" data-a="${staand ? 'stopbouw' : 'la'}" aria-label="${staand ? 'Stoppen met bouwen' : 'Torenbalk inklappen'}">${staand ? '✕' : '▸'}</button></div>`)
    + `<div class="winkel">${winkelKnoppen('data-la', kies)}</div>
    <div class="la-tip">${kies ? esc(B.TORENS[kies].naam) + ': tik op een groene plek op het veld.' + (TERREIN_TIP[B.TORENS[kies].terrein] || '') : 'Kies een toren, of tik meteen op een groene plek. Ook óp water of lava.'}</div>`;
}
/** Extra uitleg in de torenbalk voor torens die niet op gewone grond staan. */
const TERREIN_TIP = { water: ' Hij kan alleen op het water.', lava: ' Hij kan alleen op de lava.', lucht: ' Het nest mag ook op rotsen, tussen de bomen en op het water.' };
/** Eén regel over wat de gekozen toren doet (schade, tempo, bereik) of opbrengt (mijn). */
function torenInfo(t) {
  const T = B.TORENS[t.soort], st = t.st;
  return T.geenAanval ? mijnInfo(t) + hulpInfo(st) : aanvalInfo(st);
}
/** Wat een mijn opbrengt (goud, levens; minder bij elke volgende mijn). */
function mijnInfo(t) {
  const st = t.st;
  if (!st.inkomen && !st.levensGolf) return '';
  const o = B.mijnOpbrengst(S).get(t) || { goud: 0, levens: 0, f: 1 };
  return (st.inkomen ? `🪙 ${o.goud} per golf` : '') + (st.levensGolf ? ` · ❤️ +${o.levens} per golf (tot je beginlevens)` : '') + (o.f < 1 ? ` · ${Math.round(o.f * 100)}%: elke volgende mijn levert minder` : '');
}
/** Wat een hulptoren (smidse, vaandel) de torens in de buurt geeft. */
function hulpInfo(st) {
  return (st.korting ? ` · ${Math.round(st.korting * 100)}% korting in de buurt` : '') + (st.buffTempo > 1 ? ` · torens ${Math.round((st.buffTempo - 1) * 100)}% sneller` : '') + (st.buffBereik ? ` · +${Math.round(st.buffBereik * 100)}% bereik` : '') + (st.buffSchade ? ` · +${st.buffSchade} schade` : '');
}
function aanvalInfo(st) {
  return `💥 ${+st.schade.toFixed(1)} · ⏱ ${(+st.tempo).toFixed(1)}/s · 📏 ${st.bereik > 1000 ? 'overal' : Math.round(st.bereik)}${st.door > 1 && !st.golf ? ' · ↣ ' + st.door : ''}`;
}
/** Pop-up van een gekozen toren: info, drie upgradepaden, meester, richten, doel en verkopen. */
function torenPop(t) {
  const T = B.TORENS[t.soort], st = t.st;
  const info = torenInfo(t);
  return `<h3><span>${T.e} ${esc(T.naam)}</span><button class="kn2" data-a="los" aria-label="Sluiten">✕</button></h3>
      <div class="klein">${info}${T.geenAanval ? '' : `<br>Schade gedaan: ${Math.round(t.schade || 0)}`}</div>
      ${kanBlok(t)}
      ${T.paden.map((p, i) => padBlok(t, p, i)).join('')}
      ${T.meester ? meesterBlok(t) : ''}
      ${richtKnop(st)}
      <div class="rij">${heeftDoel(t) ? `<button class="kn2" data-a="doel">🎯 ${DOEL[t.doel]}</button>` : ''}<button class="kn2" data-a="verplaats">✋ Verplaatsen</button></div>
      <div class="rij"><button class="kn2 rood" data-a="verkoop">${verkoopZeker === t ? 'Zeker weten? Tik nog eens' : 'Verkoop'} 🪙 ${B.verkoopWaarde(S, t)}</button></div>
      <div class="klein" style="text-align:center">Tip: houd de toren op het veld vast en sleep hem naar een andere plek.</div>`;
}
/** De vier symbolen van een gebouwde toren: helder = kan hij (ook dankzij een hulptoren), grijs = kan hij niet. Eronder wat hij de buren geeft. */
function kanBlok(t) {
  const kan = SYM.vanToren(t.soort, t.st), geeft = SYM.geeft(t.st);
  return (B.TORENS[t.soort].geenAanval ? '' : `<div class="kan">${SYM.LIJST.map(k => `<span class="${kan.includes(k) ? '' : 'niet'}">${SYM.svg(k)}${SYM.SOORTEN[k].kort}</span>`).join('')}</div>`)
    + (geeft.length ? `<div class="klein">Geeft torens in de buurt: ${SYM.rij(geeft)}</div>` : '');
}
/** Eén upgradepad in de pop-up: naam, stapjes en de knop voor de volgende stap. */
function padBlok(t, p, i) {
  const v = B.volgende(S, t, i);
  return `<div class="pad"><div class="kop"><span style="color:${PADKL[i]}">${esc(p.n)}</span><span class="pips">${[0, 1, 2, 3, 4].map(j => `<i class="${j < t.up[i] ? 'ja' : ''}"></i>`).join('')}</span></div>
          ${v.u ? padKnop(t, v, i) : '<button disabled>Helemaal klaar ✓</button>'}</div>`;
}
function padKnop(t, v, i) {
  if (v.reden === 'Pad dicht') return `<button disabled>Pad dicht<small>Je koos al twee andere paden${t.up[i] >= 2 ? ' (dit pad mag tot 2)' : ''}</small></button>`;
  return `<button data-up="${i}" ${v.ok ? '' : 'disabled'}>${esc(v.u.n)} · 🪙 ${v.prijs} ${SYM.rij(SYM.erbij(t, i))}<small>${esc(v.u.t)}</small></button>`;
}
/** De meesterupgrade: dicht tot je genoeg vijanden met deze soort hebt verslagen (over al je potjes). */
function meesterBlok(t) {
  const T = B.TORENS[t.soort], v = B.meesterVolgende(S, t), M = T.meester, n = (opslag.kills[t.soort] || 0) + ((S.kills || {})[t.soort] || 0);
  const knop = t.meester ? '<button disabled>Meester ✓</button>'
    : v.dicht ? `<button disabled>🔒 Nog ${Math.max(0, M.drempel - n).toLocaleString('nl-NL')} vijanden verslaan<small>met ${esc(T.naam)} (${n.toLocaleString('nl-NL')} van ${M.drempel.toLocaleString('nl-NL')}, over al je potjes)</small></button>`
    : v.reden === 'Eerst één pad helemaal af' ? `<button disabled>${esc(M.n)}<small>Eerst één pad helemaal af (stap 5)</small></button>`
    : `<button data-meester="1" ${v.ok ? '' : 'disabled'}>${esc(M.n)} · 🪙 ${v.prijs} ${SYM.rij(SYM.erbij(t, -1))}<small>${esc(M.t)}</small></button>`;
  return `<div class="pad meester"><div class="kop"><span>🎖️ Meester</span></div>${knop}</div>`;
}
function richtKnop(st) {
  if (st.mik && !st.volgt) return `<div class="rij"><button class="kn2" data-a="richt">🎯 Doelplek kiezen</button></div>`;
  return st.richting ? `<div class="rij"><button class="kn2" data-a="richt">🧭 Richting kiezen</button></div>` : '';
}
/** Kun je bij deze toren kiezen op wie hij mikt (eerste, laatste …)? Niet bij ringen, richttorens en valstrikken. */
function heeftDoel(t) {
  const T = B.TORENS[t.soort], st = t.st;
  return !T.geenAanval && t.soort !== 'ijs' && t.soort !== 'vuur' && !st.richting && !st.valstrik && !(st.mik && !st.volgt);
}
/** Pop-up voor een lege bouwplek: winkel, de gekozen toren als voorbeeld en de bouwknop. */
function bouwPop() {
  const k = keuze && B.TORENS[keuze] ? keuze : null, ter = B.terrein(S.kaart, plek.x, plek.y);
  return `<h3><span>🔨 Bouwen${ter === 'water' ? ' op het water' : ter === 'lava' ? ' op de lava' : ''}</span><button class="kn2" data-a="los" aria-label="Niet bouwen">✕</button></h3>
      <div class="winkel">${winkelKnoppen('data-kies', k, ter)}</div>
      ${k ? bouwKeuze(k, ter)
      : `<div class="klein" style="text-align:center;padding:6px 0">Kies een toren. Je ziet hem eerst als voorbeeld op de plek, met zijn bereik. Pas als je op <b>Bouwen</b> tikt, wordt hij gebouwd.</div>`}
      <div class="klein hint" style="text-align:center">Andere plek? Tik op een groene plek op het veld.</div>`;
}
/** De gekozen toren als voorbeeld (met bereik) en de bouwknop. */
function bouwKeuze(k, ter) {
  const T = B.TORENS[k], open = B.torenOpen(k, S.smidse), p = B.torenPrijs(S, k), st = B.eigen({ soort: k, up: [0, 0, 0] });
  return `<div class="keuze"><span class="e">${open ? T.e : '🔒'}</span><div><b>${esc(T.naam)} ${SYM.rij(torenSym(k))}</b>${esc(T.uitleg)}${lerenTekst(k)}${st && !T.geenAanval ? `📏 bereik ${st.bereik > 1000 ? 'overal' : bereikOp(st)}` : ''}</div></div>
        ${bouwKnop(k, open, nietHier(k, ter), p)}`;
}
/** De bouwknop: dicht (nog niet vrijgespeeld, verkeerde grond, te weinig goud) of Bouwen. */
function bouwKnop(k, open, nee, p) {
  const T = B.TORENS[k];
  if (!open) return `<button class="bouwknop" disabled>🔒 Vrijspelen in de smidse</button>`;
  if (nee) return `<button class="bouwknop" disabled>${nee === 'niet hier' ? 'Kan hier niet staan' : esc(T.naam) + ' hoort ' + nee}</button>`;
  return S.geld < p ? `<button class="bouwknop" disabled>Nog 🪙 ${Math.ceil(p - S.geld)} nodig</button>` : `<button class="bouwknop" data-a="bouw">Bouwen · 🪙 ${p}</button>`;
}
/** Alleen bijwerken wat veranderd is: zo blijft de lijst staan waar je hem scrolde en valt er geen tik weg als er goud bijkomt. */
function zetHtml(el, html) { if (window.W2Patch) window.W2Patch(el, html); else el.innerHTML = html; }
function paneel(forceer) {
  if (!S) return;
  const la = document.getElementById('la'), pop = document.getElementById('pop');
  if (!la || !pop) return;
  const laHtml = balkHtml();
  const { popHtml, kant } = popInhoud();
  const sleutel = laHtml + '#' + popHtml + kant + laOpen + bouwStand;
  if (sleutel === paneelOud && !forceer) return;
  paneelOud = sleutel;
  zetHtml(la, laHtml); la.classList.toggle('dicht', !laOpen);
  laOpenKnop(popHtml);
  const nieuw = !!pop.hidden, kl = 'pop ' + kant;
  pop.hidden = !popHtml; if (pop.className !== kl) pop.className = kl;
  zetHtml(pop, popHtml); if (nieuw) pop.scrollTop = 0;
  // liggend: als de pop-up open is, de torenbalk wegschuiven
  if (!staand && popHtml) la.classList.add('dicht');
  golfInfo();
}
/** Wat er in de pop-up komt (gekozen toren of lege bouwplek) en aan welke kant van het scherm. */
function popInhoud() {
  const t = gekozen && S.torens.includes(gekozen) ? gekozen : null;
  const kantVan = x => (ox + x * schaal < sw / 2 ? 'r' : 'l');
  if (t) return { popHtml: torenPop(t), kant: kantVan(t.x) };
  if (plek) return { popHtml: bouwPop(), kant: kantVan(plek.x) };
  return { popHtml: '', kant: '' };
}
/** Het knopje om de torenbalk weer open te klappen. */
function laOpenKnop(popHtml) {
  const lo = document.getElementById('la-open');
  if (lo) { lo.hidden = !!laOpen || !!popHtml; lo.textContent = bouwStand ? '🏹 Torens' : '🔨 Bouwen'; }
}
function render() {
  if (view !== 'spel' || !S) { koppelCanvas(null); app.innerHTML = vMenu() + (blad ? blad() : ''); return; }
  app.innerHTML = vSpel();
  koppelCanvas(document.getElementById('cv'));
  hudOud = ''; paneelOud = '';
  paneel(true); maatVeld(); hud(); paneel(true); teken(0);
}
function sluitPop() { const bouwPop = !!plek; gekozen = null; plek = null; kies = null; keuze = null; if (bouwPop) stopBouw(); paneel(); }

// ------------------------------------------------------------------ bediening
function naarWereld(e) { return { x: (e.clientX - ox) / schaal, y: (e.clientY - oy) / schaal }; }
// Pas bij loslaten (en zonder te schuiven) telt een tik: zo bouw of kies je niet per ongeluk iets.
app.addEventListener('pointerdown', e => {
  if (!S || view !== 'spel') return;
  const lb = e.target.closest('[data-la],[data-kies]');
  if (lb && (lb.dataset.la || lb.dataset.kies)) { sleepStart(e, { soort: lb.dataset.la || lb.dataset.kies, uitBalk: true }); return; }
  if (e.target.id !== 'cv') return;
  vingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (vingers.size === 2) { knijpBegin(); return; }
  if (vingers.size > 2) return;
  drukStart = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  const p = naarWereld(e), bij = (q, r) => q && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < r * r;
  schuif = null;
  if (verplaatsToren) sleepStart(e, { soort: verplaatsToren.soort, toren: verplaatsToren, aan: true });
  else if (richtToren) sleepStart(e, { richt: richtToren, aan: true });
  else if (plek && bij(plek, 34)) sleepStart(e, { soort: keuze, plek: true });
  else {
    const t = S.torens.find(q => bij(q, 22));
    if (t && !B.TORENS[t.soort].st.schip) sleepStart(e, { soort: t.soort, toren: t });
    else if (inzoom()) schuif = { id: e.pointerId, x: e.clientX, y: e.clientY, aan: false };
  }
});
document.addEventListener('pointermove', veldBeweeg);
document.addEventListener('pointerup', veldLos);
document.addEventListener('pointercancel', veldLos);
document.addEventListener('pointermove', e => { if (sleep && sleep.id === e.pointerId) sleepBeweeg(e); });
document.addEventListener('pointerup', e => { if (sleep && sleep.id === e.pointerId) sleepLos(e); });
app.addEventListener('pointerup', e => {
  if (!S || e.target.id !== 'cv' || !drukStart || drukStart.id !== e.pointerId) { drukStart = null; return; }
  const d = drukStart; drukStart = null;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || performance.now() - d.t > 900) return;
  tikVeld(naarWereld(e));
});
// pointercancel = de telefoon neemt het over (bv. om te scrollen): alles loslaten, ook 'negeer de volgende tik'
document.addEventListener('pointercancel', e => { if (drukStart && drukStart.id === e.pointerId) drukStart = null; if (sleep && sleep.id === e.pointerId) sleepStop(); });
// na even vasthouden is het slepen: dan mag de lijst niet meer meescrollen
document.addEventListener('touchmove', e => { if (sleep && sleep.uitBalk && (sleep.klaar || sleep.aan) && e.cancelable) e.preventDefault(); }, { passive: false });

// ------------------------------------------------------------------ in- en uitzoomen
/** Twee vingers op het veld: stoppen met slepen of tikken, en gaan zoomen. */
function knijpBegin() {
  const [a, b] = [...vingers.values()];
  sleepStop(); drukStart = null; schuif = null; camLoop = 0;
  knijp = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: cam.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
}
const camSchuif = (dx, dy) => camZet(cam.z, cam.x - dx / schaal, cam.y - dy / schaal);
function veldBeweeg(e) {
  const v = vingers.get(e.pointerId); if (!v || !S || view !== 'spel') return;
  v.x = e.clientX; v.y = e.clientY;
  if (knijp && vingers.size === 2) {
    const [a, b] = [...vingers.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (inzoom()) camSchuif(mx - knijp.mx, my - knijp.my);
    knijp.mx = mx; knijp.my = my;
    camZoom(knijp.z * Math.hypot(a.x - b.x, a.y - b.y) / knijp.d, mx, my); scherpStraks();
  } else if (schuif && schuif.id === e.pointerId) {
    if (!schuif.aan && Math.hypot(e.clientX - schuif.x, e.clientY - schuif.y) < 10) return;
    schuif.aan = true; drukStart = null;
    camSchuif(e.clientX - schuif.x, e.clientY - schuif.y); schuif.x = e.clientX; schuif.y = e.clientY; scherpStraks();
  }
}
function veldLos(e) {
  if (!vingers.delete(e.pointerId)) return;
  if (vingers.size < 2) knijp = null;
  if (schuif && schuif.id === e.pointerId) schuif = null;
}
/** Vloeiend naar een andere zoom (de loepknop). */
let camLoop = 0;
function camNaar(z, x, y) {
  const van = Object.assign({}, cam), t0 = performance.now(), mijn = camLoop = t0 || 1;
  const stap = () => {
    if (camLoop !== mijn || view !== 'spel') return;
    const t = Math.min(1, (performance.now() - t0) / 260), f = 1 - (1 - t) ** 3;
    camZet(z === 1 && t === 1 ? 1 : van.z * (z / van.z) ** f, van.x + (x - van.x) * f, van.y + (y - van.y) * f);
    if (t < 1) requestAnimationFrame(stap); else scherpStraks();
  };
  stap();
}
app.addEventListener('wheel', e => { if (!S || e.target.id !== 'cv') return; e.preventDefault(); camZoom(cam.z * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); scherpStraks(); }, { passive: false });

// ------------------------------------------------------------------ slepen
const VASTHOUDEN = 260;   // zo lang (ms) houd je een toren in de balk vast voordat slepen slepen is, en geen scrollen
function sleepStart(e, o) {
  if (sleep) clearTimeout(sleep.wacht);
  const mij = sleep = Object.assign({ id: e.pointerId, x0: e.clientX, y0: e.clientY }, o);
  klikNegeren = false;
  if (o.uitBalk) { if (e.pointerType === 'mouse') mij.klaar = true; else mij.wacht = setTimeout(() => { mij.klaar = true; }, VASTHOUDEN); }
  if (o.aan) sleepBeweeg(e);
}
/** Slepen afbreken: niets blijft hangen. */
function sleepStop() { if (sleep) clearTimeout(sleep.wacht); sleep = null; sleepBeeld = null; klikNegeren = false; }
/** Vinger op een toren in de balk schuift: slepen (vastgehouden, muis, of liggend duidelijk opzij) of scrollen? */
function balkSleept(e) {
  if (sleep.klaar) return true;
  const dx = Math.abs(e.clientX - sleep.x0), dy = Math.abs(e.clientY - sleep.y0);
  if (!staand && dx > dy * 1.5) return true;
  sleepStop(); return false;
}
/** Mag toren t op (x, y) staan (zijn eigen plek telt niet mee)? */
function magVerplaatsen(t, x, y) { const i = S.torens.indexOf(t); if (i < 0) return false; S.torens.splice(i, 1); const ok = B.magHier(S, x, y, t.soort); S.torens.splice(i, 0, t); return ok; }
function opVeld(e) { const cv = document.getElementById('cv'), r = cv && cv.getBoundingClientRect(), p = naarWereld(e); return r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && p.x >= 0 && p.x <= B.W && p.y >= 0 && p.y <= B.H ? p : null; }
function sleepBeweeg(e) {
  if (!sleep.aan && Math.hypot(e.clientX - sleep.x0, e.clientY - sleep.y0) < 12) return;
  if (!sleep.aan && sleep.uitBalk && !balkSleept(e)) return;
  if (!sleep.aan) { sleep.aan = true; drukStart = null; if (sleep.uitBalk) { klikNegeren = true; if (!staand) { laOpen = false; paneel(true); } } }
  const p = opVeld(e);
  if (sleep.richt) { if (p) B.richt(S, sleep.richt, p.x, p.y); return; }
  if (!p) { sleepBeeld = null; return; }
  const x = Math.round(p.x), y = Math.round(p.y);
  if (sleep.plek) { plek = { x, y }; return; }
  const ok = sleep.toren ? magVerplaatsen(sleep.toren, x, y) : B.magHier(S, x, y, sleep.soort);
  sleepBeeld = { soort: sleep.soort, x, y, ok, toren: sleep.toren || null };
}
function sleepLos(e) {
  const o = sleep; clearTimeout(o.wacht); sleep = null; const beeld = sleepBeeld; sleepBeeld = null;
  if (!o.aan) return;
  setTimeout(() => { klikNegeren = false; }, 50);
  if (o.richt) { const p = opVeld(e); if (p) tikVeld(p); return; }
  if (o.plek) { if (plek && !B.magHier(S, plek.x, plek.y, keuze || undefined)) melding('Hier kan hij niet staan. Sleep hem naar een groene plek.'); paneel(true); return; }
  if (!beeld) { if (o.toren) melding('Niet verplaatst'); return; }
  if (o.toren) { verplaatsKlaar(o.toren, beeld); return; }
  sleepBouw(o.soort, beeld);
}
/** Losgelaten na slepen uit de torenbalk: meteen bouwen als het kan. */
function sleepBouw(s, beeld) {
  if (!B.torenOpen(s, S.smidse)) { melding('Speel ' + B.TORENS[s].naam + ' vrij in de smidse (in het menu) met sterren.', 3000); return; }
  if (!beeld.ok) { melding(B.TORENS[s].naam + ' kan daar niet staan. Sleep hem naar een groene plek.', 2400); return; }
  if (S.geld < B.torenPrijs(S, s)) { melding('Te weinig goud voor ' + B.TORENS[s].naam); return; }
  plek = { x: beeld.x, y: beeld.y }; keuze = s; bouw();
}
function verplaatsKlaar(t, beeld) {
  if (!beeld.ok || !B.verplaats(S, t, beeld.x, beeld.y)) { melding('Daar kan hij niet staan. Kies een groene plek.', 2200); return; }
  wolk(t.x, t.y + 6, 8, 'rgba(210,200,180,1)', 40);
  verplaatsToren = null; gekozen = null; paneelOud = ''; paneel(true); bewaarSpel(); melding('✋ Verplaatst');
}
/** De vijand onder je vinger (op een klein scherm mag je er wat naast tikken). */
function vijandBij(p) {
  let raak = null, rd = Math.max(20, Math.min(40, 20 / schaal)) ** 2;
  for (const e of S.vijanden) { const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2 - (B.VIJANDEN[e.v].baas ? 600 : 0); if (d < rd) { rd = d; raak = e; } }
  return raak;
}
function tikVeld(p) {
  if (verplaatsToren) { const t = verplaatsToren, x = Math.round(p.x), y = Math.round(p.y); verplaatsKlaar(t, { x, y, ok: magVerplaatsen(t, x, y) }); return; }
  if (richtToren && S.torens.includes(richtToren)) {
    B.richt(S, richtToren, p.x, p.y); const T = B.TORENS[richtToren.soort];
    melding(T.st.mik ? '🎯 De raketten komen hier neer' : '🧭 Hij schiet nu deze kant op', 1800);
    gekozen = richtToren; richtToren = null; paneelOud = ''; paneel(true); bewaarSpel(); return;
  }
  richtToren = null;
  // van ver is een toren maar een paar beeldpunten groot: dan mag je er ook vlak naast tikken (niet tijdens het bouwen)
  let raak = null, rd = Math.max(22, bouwStand ? 0 : Math.min(46, 24 / schaal)) ** 2;
  for (const t of S.torens) { const d = (t.x - p.x) ** 2 + (t.y - p.y) ** 2; if (d < rd) { rd = d; raak = t; } }
  if (raak) { gekozen = raak; plek = null; kies = null; keuze = null; paneel(); return; }
  if (S.fase === 'gewonnen' || S.fase === 'verloren') return;
  const vijand = !bouwStand && vijandBij(p);
  if (vijand) { toonVijand(vijand.v); return; }   // tik op een vijand: het spel staat stil en je ziet wat ertegen werkt
  if (!bouwStand) { if (gekozen) { gekozen = null; paneel(); } return; }   // tik op het veld bouwt niets: eerst 🔨 Bouwen
  if (kies && !B.magHier(S, p.x, p.y, kies)) { const ter = B.terrein(S.kaart, p.x, p.y); melding(B.TORENS[kies].naam + ' kan hier niet staan' + (nietHier(kies, ter) && nietHier(kies, ter) !== 'niet hier' ? ': die hoort ' + nietHier(kies, ter) : '') + '. Kies een groene plek.', 2600); return; }
  if (B.magHier(S, p.x, p.y)) {
    plek = { x: Math.round(p.x), y: Math.round(p.y) };
    gekozen = null;
    keuze = keuzeVoor(B.terrein(S.kaart, plek.x, plek.y), kies || keuze || null);
    kies = null;
    paneel(); return;
  }
  if (plek || kies) { melding('Hier kan geen toren staan. Kies een groene plek.'); return; }
  gekozen = null; paneel();
}
function bouw() {
  if (!plek || !keuze) return;
  const s = keuze;
  if (!B.torenOpen(s, S.smidse)) { melding('Speel ' + B.TORENS[s].naam + ' vrij in de smidse (in het menu) met sterren.', 3000); return; }
  if (S.geld < B.torenPrijs(S, s)) { melding('Te weinig goud'); return; }
  if (!B.magHier(S, plek.x, plek.y, s)) { melding(B.TORENS[s].naam + ' kan hier niet staan. Kies een andere plek.'); return; }
  const t = B.plaats(S, s, plek.x, plek.y);
  if (!t) { melding('Daar kan hij niet staan'); return; }
  wolk(t.x, t.y + 6, 8, 'rgba(210,200,180,1)', 40); vonken(t.x, t.y, 6, '#ffd866', 80);
  opslag.recent = [s].concat((Array.isArray(opslag.recent) ? opslag.recent : []).filter(k => k !== s)).slice(0, 6);
  plek = null; kies = null; keuze = null; gekozen = null; stopBouw(); hudOud = ''; paneel(); bewaarSpel();
  if (t.st.richting || (t.st.mik && !t.st.volgt)) { richtToren = t; paneel(true); melding(t.st.mik ? '🎯 Tik of sleep: waar moeten de raketten neerkomen?' : '🧭 Tik of sleep: welke kant moet hij op schieten?', 4000); }
}
/** Bouwstand aan (na 🔨 Bouwen) of uit (na het bouwen, ✕ of een nieuwe golf). */
function startBouw() { bouwStand = true; laOpen = true; gekozen = null; paneel(true); if (staand) setTimeout(() => { maatVeld(); teken(0); }, 30); }
function stopBouw() { const was = bouwStand || laOpen; bouwStand = false; laOpen = false; kies = null; if (was) { paneel(true); if (staand) setTimeout(() => { maatVeld(); teken(0); }, 30); } }
/** Wat elke knop (data-a) doet; a is de knop. */
const KNOP = {
  exit() { W2.terug('../index.html#spellen'); },
  kaart(a) { blad = () => bladKaart(+a.dataset.k); render(); },
  start(a) { blad = null; start(+a.dataset.k, a.dataset.m); },
  verder() { verder(); },
  smidse() { blad = bladSmidse; render(); },
  meesters() { blad = bladMeesters; render(); },
  'gids-t'() { blad = () => bladGids('t'); render(); },
  'gids-v'() { blad = () => bladGids('v'); render(); },
  dicht() { blad = null; render(); },
  vijand(a) { toonVijand(a.dataset.v); },
  'vijand-dicht'() { vijandDicht(); },
  menu() { naarMenu(); },
  opnieuw() { const k2 = S.kaart, m2 = S.moeilijk; blad = null; start(k2, m2); },
  vrijspel() { S.vrij = true; S.fase = 'bouw'; gemeld = true; blad = null; bewaarSpel(); render(); laatst = performance.now(); raf = requestAnimationFrame(lus); },
  golfuitleg() { if (S && S.fase === 'bouw') { blad = bladGolf; render(); } },
  loep() { const o = gekozen || plek || S.torens[S.torens.length - 1] || { x: B.W / 2, y: B.H / 2 }; camNaar(inzoom() ? 1 : staand ? 2.1 : 1.7, o.x, o.y); },
  golf() { if (S && S.fase === 'bouw') { B.startGolf(S); plek = null; kies = null; keuze = null; stopBouw(); hudOud = ''; paneel(); golfBanner(); } },
  snel() { snel = snel >= 3 ? 1 : snel + 1; opslag.snel = snel; bewaar(); hudOud = ''; },
  pauze() { pauze = !pauze; hudOud = ''; },
  auto(a) { opslag.auto = !opslag.auto; bewaar(); a.classList.toggle('aan', !!opslag.auto); melding(opslag.auto ? 'De volgende golf komt vanzelf' : 'Je start elke golf zelf'); if (opslag.auto && S && S.fase === 'bouw') { B.startGolf(S); hudOud = ''; golfBanner(); } },
  la() { if (!bouwStand) startBouw(); else if (laOpen && !staand) { laOpen = false; paneel(true); } else if (!laOpen) { laOpen = true; paneel(true); } else stopBouw(); },
  richt() { if (gekozen) { richtToren = gekozen; const st = gekozen.st; gekozen = null; plek = null; paneel(true); melding(st.mik ? 'Tik op het veld: daar komen de raketten neer' : 'Tik op het veld: die kant schiet hij op', 3000); } },
  stopbouw() { plek = null; keuze = null; stopBouw(); },
  bouw() { bouw(); },
  verplaats() { if (gekozen) { verplaatsToren = gekozen; gekozen = null; plek = null; paneel(true); melding('✋ Tik of sleep naar de nieuwe plek (gratis)', 3000); } },
  los() { sluitPop(); },
  doel() { if (gekozen) { const l = Object.keys(DOEL); gekozen.doel = l[(l.indexOf(gekozen.doel) + 1) % l.length]; paneel(); bewaarSpel(); } },
  verkoop() {
    if (gekozen && verkoopZeker !== gekozen) { const t = verkoopZeker = gekozen; paneel(); setTimeout(() => { if (verkoopZeker === t) { verkoopZeker = null; paneel(); } }, 3000); return; }
    verkoopZeker = null;
    if (gekozen) { const w = B.verkoop(S, gekozen); wolk(gekozen.x, gekozen.y, 8, 'rgba(200,190,170,1)', 40); melding('Verkocht voor ' + w + ' goud'); gekozen = null; hudOud = ''; paneel(); bewaarSpel(); } }
};
/** Een verbetering in de smidse kopen (als je genoeg sterren hebt en de vorige al hebt). */
function koopSmidse(k) { const x = B.SMIDSE.find(y => y.id === k.dataset.koop); if (x && !opslag.smidse[x.id] && vrijeSterren() >= x.p && (!x.na || opslag.smidse[x.na])) { opslag.smidse[x.id] = 1; bewaar(); render(); } }
/** Een toren in de torenbalk kiezen: voor de open bouwplek, of daarna een plek op het veld tikken. */
function kiesUitBalk(s) {
  if (!B.torenOpen(s, S.smidse)) { melding('Speel ' + B.TORENS[s].naam + ' vrij in de smidse (in het menu) met sterren.', 3000); return; }
  if (plek) { keuze = s; paneel(); return; }
  kies = kies === s ? null : s; gekozen = null;
  if (kies) { melding('Tik op een groene plek voor ' + B.TORENS[s].naam); if (!staand) { laOpen = false; } }
  paneel();
}
/** De meesterupgrade van de gekozen toren. */
function meesterKlik() { if (B.meesterUpgrade(S, gekozen)) { vonken(gekozen.x, gekozen.y - 6, 24, '#ffd866', 130); wolk(gekozen.x, gekozen.y, 10, 'rgba(255,220,120,1)', 50); melding('🎖️ ' + B.TORENS[gekozen.soort].meester.n + '!', 2600); hudOud = ''; paneel(); bewaarSpel(); } }
/** Een stap op het upgradepad van deze knop (data-up) voor de gekozen toren. */
function upKlik(up) { if (B.upgrade(S, gekozen, +up.dataset.up)) { vonken(gekozen.x, gekozen.y - 6, 10, PADKL[+up.dataset.up], 90); hudOud = ''; paneel(); bewaarSpel(); } }
app.addEventListener('click', e => {
  if (klikNegeren && e.target.closest('[data-la],[data-kies]')) { klikNegeren = false; return; }
  const k = e.target.closest('[data-koop]');
  if (k) { koopSmidse(k); return; }
  const kz = e.target.closest('[data-kies]');
  if (kz && S) { keuze = kz.dataset.kies; paneel(); return; }
  const lb = e.target.closest('[data-la]');
  if (lb && S && lb.dataset.la) { kiesUitBalk(lb.dataset.la); return; }
  if (e.target.closest('[data-meester]') && gekozen) { meesterKlik(); return; }
  const up = e.target.closest('[data-up]');
  if (up && gekozen) { upKlik(up); return; }
  const a = e.target.closest('[data-a]');
  if (!a) return;
  if (/dicht$/.test(a.dataset.a) && e.target.closest('[data-stop]') && !e.target.closest('button')) return;
  const doe = KNOP[a.dataset.a]; if (doe) doe(a, e);
});
let rsT = 0;
window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (view === 'spel' && S) { paneelOud = ''; paneel(true); maatVeld(); paneel(true); teken(0); } }, 120); });
document.addEventListener('visibilitychange', () => { if (document.hidden && view === 'spel' && S && S.fase === 'golf') { pauze = true; hudOud = ''; } });
window.__w2back = function () {
  if (blad && vijandOpen) { vijandDicht(); return true; }
  if (blad && (view === 'menu' || blad === bladGolf)) { blad = null; render(); return true; }
  if (view === 'spel') { if (verplaatsToren) { gekozen = verplaatsToren; verplaatsToren = null; paneel(true); return true; } if (richtToren) { richtToren = null; return true; } if (gekozen || plek || kies) { sluitPop(); return true; } if (bouwStand) { stopBouw(); return true; } naarMenu(); return true; }
  return false;
};
window.__bolwerk = () => S;
window.__bolwerkScherm = (x, y) => [ox + x * schaal, oy + y * schaal];   // voor de browsertest   // voor de browsertest
render();
