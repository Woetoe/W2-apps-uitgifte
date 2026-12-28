/* W2 Apps — Tv-avond: Samen Kraken. Twee (of meer) kunstdieven die de werken teruggeven aan het volk. De tv toont de zaal; ieders telefoon toont
   maar de helft van wat je moet weten. Er is altijd precies één oplossing, en die vind je alleen door te praten.
   Rol 0 en rol 1 worden om en om verdeeld. Is er nog maar één over, dan krijgt die beide helften (rol 2). */
(function (root) {
  'use strict';
  const T = root.TVK || require('./kern.js');
  const WERK = [['melkmeisje', 'Het melkmeisje', 'Vermeer', 1658], ['vissersjongen', 'Vissersjongen', 'Hals', 1630], ['drinker', 'De vrolijke drinker', 'Leyster', 1629], ['winter', 'Winterlandschap', 'Van de Velde', 1629], ['liefdesbrief', 'De liefdesbrief', 'Vermeer', 1670], ['dansend', 'Het dansende paar', 'Steen', 1663], ['alkmaar', 'Gezicht op Alkmaar', 'Van Ruisdael', 1670], ['geograaf', 'De geograaf', 'Vermeer', 1669], ['flora', 'Flora', 'Rembrandt', 1654], ['weegschaal', 'Vrouw met weegschaal', 'Vermeer', 1664], ['cavalier', 'De lachende cavalier', 'Hals', 1624], ['astronoom', 'De astronoom', 'Vermeer', 1668], ['jansix', 'Portret van Jan Six', 'Rembrandt', 1654], ['nachtwacht', 'De Nachtwacht', 'Rembrandt', 1642], ['tulp', 'Tulp', 'Leyster', 1643], ['glaswijn', 'Het glas wijn', 'Vermeer', 1660]];
  const TEKEN = ['👑', '🗝️', '⚜️', '🛡️', '🏰', '🐉', '🦢', '🕯️', '🗡️', '🌹', '🌙', '🍷', '🎭', '🦉', '⚓'], WOORD = ['KROON', 'TOREN', 'SPOOK', 'DRAAK', 'RIDDER', 'KASTEEL', 'SCHAT', 'BEKER', 'ZOLDER', 'VLUCHT', 'KELDER', 'SPIEGEL', 'LAKEI', 'KOETS'];
  const NIVEAU = { 1: { zalen: ['schakel', 'laser', 'kluis', 'echt'], min: 8, laser: 9, lampen: 4 }, 2: { zalen: ['laser', 'schrift', 'schakel', 'echt', 'kluis'], min: 8, laser: 12, lampen: 5 }, 3: { zalen: ['schrift', 'laser', 'kluis', 'schakel', 'echt', 'laser'], min: 8, laser: 14, lampen: 6 } };
  const ZAAL = { laser: ['🔦', 'De laserzaal', 'Loop naar de kluisdeur. Eén van jullie stuurt links en rechts, de ander omhoog en omlaag. Jullie zien elk maar de helft van de lasers.'], kluis: ['🔐', 'De kluis', 'Vier tekens, vier cijfers. Jullie hebben elk een deel van de aanwijzingen.'], echt: ['🖼️', 'De vervalsingen', 'Eén van deze zes is echt. Leg jullie aanwijzingen naast elkaar en kies allebei dezelfde.'], schakel: ['💡', 'De schakelkast', 'Alle lampen moeten aan. De een heeft de schakelaars, de ander weet wat ze doen.'], schrift: ['📜', 'Het geheimschrift', 'De code op de tv is een woord. Jullie kennen elk een deel van de letters.'] };
  const B = 7, H = 5;

  // ---------------------------------------------------------------- zalen maken
  function laser(r, n) {
    for (;;) {   // lasers strooien tot er een weg is
      const cel = T.schud(Array.from({ length: B * H }, (_, i) => i).filter(i => i !== B * (H - 1) && i !== B - 1), r).slice(0, n);
      if (weg(cel)) return { k: 'laser', cel: cel.map((c, i) => [c, i % 2]), x: 0, y: H - 1 };
    }
  }
  function weg(cel) { const z = new Set(cel), rij = [B * (H - 1)], had = new Set(rij); while (rij.length) { const c = rij.shift(), x = c % B, y = (c - x) / B; if (c === B - 1) return true; for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const d = b * B + a; if (a >= 0 && a < B && b >= 0 && b < H && !z.has(d) && !had.has(d)) { had.add(d); rij.push(d); } } } return false; }
  function kluis(r) {
    const t = T.schud(TEKEN, r).slice(0, 4), c = T.schud([1, 2, 3, 4, 5, 6, 7, 8, 9], r).slice(0, 4), v = (a, b) => `${t[a]} is ${Math.abs(c[a] - c[b])} ${c[a] > c[b] ? 'meer' : 'minder'} dan ${t[b]}`;
    const o = T.schud([0, 1, 2, 3], r);   // ketting o0 → o1 → o2 → o3, om en om verdeeld
    return { k: 'kluis', t, code: c.join(''), tip: [[`${t[o[0]]} is een ${c[o[0]]}`, v(o[2], o[1])], [v(o[1], o[0]), v(o[3], o[2])]] };
  }
  function echt(r) {
    for (;;) {
      const l = T.schud(WERK, r).slice(0, 6), goed = Math.floor(r() * 6), regels = [];
      new Set(l.map(w => w[2])).forEach(m => regels.push([`De echte is niet van ${m}.`, w => w[2] !== m]));
      [1635, 1645, 1656, 1662, 1667].forEach(j => regels.push([`De echte is van vóór ${j}.`, w => w[3] < j], [`De echte is van na ${j}.`, w => w[3] > j]));
      regels.push(['De echte hangt op de bovenste rij.', (w, i) => i < 3], ['De echte hangt op de onderste rij.', (w, i) => i > 2], ['De echte hangt niet in het midden.', (w, i) => i % 3 !== 1], ['De echte hangt niet helemaal links.', (w, i) => i % 3 !== 0], ['De echte hangt niet helemaal rechts.', (w, i) => i % 3 !== 2]);
      const nuttig = T.schud(regels.filter(x => x[1](l[goed], goed) && !l.every((w, i) => x[1](w, i))), r).slice(0, 4), over = f => l.filter((w, i) => f.every(x => x[1](w, i))).length;
      if (nuttig.length === 4 && over(nuttig) === 1 && over([nuttig[0], nuttig[2]]) > 1 && over([nuttig[1], nuttig[3]]) > 1) return { k: 'echt', l: l.map(w => w.slice()), goed, tip: [[nuttig[0][0], nuttig[2][0]], [nuttig[1][0], nuttig[3][0]]], keus: {} };
    }
  }
  function schakel(r, n) {
    for (;;) {
      const t = T.schud(TEKEN, r).slice(0, n), doet = t.map(() => T.schud(Array.from({ length: n }, (_, i) => i), r).slice(0, 2 + Math.floor(r() * 2))), aan = Array(n).fill(true);
      const knop = T.schud(t.map((_, i) => i), r).slice(0, 2 + Math.floor(r() * (n - 2))); knop.forEach(i => doet[i].forEach(j => { aan[j] = !aan[j]; }));
      if (aan.filter(x => !x).length >= 2) return { k: 'schakel', t, doet, aan };
    }
  }
  function schrift(r) { const w = T.kies(WOORD, r), l = T.schud([...new Set(w)], r), t = T.schud(TEKEN, r), extra = T.schud([...'ABDEGIMNPUVW'].filter(x => !w.includes(x)), r).slice(0, 4), alle = l.concat(extra), taal = Object.fromEntries(alle.map((c, i) => [c, t[i]])); return { k: 'schrift', woord: w, code: [...w].map(c => taal[c]), taal: [0, 1].map(rol => T.schud(alle.filter((_, i) => i % 2 === rol), r).map(c => [taal[c], c])) }; }
  const maak = (k, r, nv) => ({ laser: () => laser(r, nv.laser), kluis: () => kluis(r), echt: () => echt(r), schakel: () => schakel(r, nv.lampen), schrift: () => schrift(r) }[k]());

  function nieuw(spelers, keuze, rnd, nu) {
    const S = T.basis('kraken', spelers, rnd), nv = NIVEAU[keuze.niveau] || NIVEAU[1];
    Object.assign(S, { niveau: NIVEAU[keuze.niveau] ? keuze.niveau : 1, zalen: nv.zalen.map(k => maak(k, S.rnd, nv)), i: 0, rest: nv.min * 60, totaal: nv.min * 60, mis: 0, buit: T.schud(WERK, S.rnd).slice(0, nv.zalen.length).map(w => w.slice(0, 2)), flits: null }); T.naar(S, 'intro', 0, nu); return S;
  }
  const zaal = S => S.zalen[S.i];
  function rol(S, p) { const l = S.sp.map((_, i) => i).filter(i => !S.weg.includes(i)); return l.length < 2 ? 2 : l.indexOf(p) % 2; }
  const mag = (S, p, r) => { const x = rol(S, p); return x === 2 || x === r; };
  function straf(S, sec, wat) { S.mis++; S.tot -= sec * 1000; S.flits = { n: S.mis, t: wat + ` −${sec} seconden` }; return true; }
  function open(S, nu) { S.rest = Math.max(0, (S.tot - nu) / 1000); S.flits = null; T.naar(S, 'buit', 0, nu); return true; }
  function act(S, p, a, nu) {
    if (S.fase !== 'zaal' || !T.plek(S, p) || !a) return false; const z = zaal(S);
    if (z.k === 'laser') {
      const d = { L: [-1, 0, 0], R: [1, 0, 0], U: [0, -1, 1], D: [0, 1, 1] }[a.m]; if (!d || !mag(S, p, d[2])) return false; const x = z.x + d[0], y = z.y + d[1]; if (x < 0 || y < 0 || x >= B || y >= H) return false;
      if (z.cel.some(([c]) => c === y * B + x)) { z.x = 0; z.y = H - 1; return straf(S, 10, 'Alarm!'); } z.x = x; z.y = y; S.flits = null; return x === B - 1 && y === 0 ? open(S, nu) : true;
    }
    if (z.k === 'schakel') { if (!mag(S, p, 0) || !z.doet[a.s]) return false; z.doet[a.s].forEach(j => { z.aan[j] = !z.aan[j]; }); return z.aan.every(Boolean) ? open(S, nu) : true; }
    if (z.k === 'echt') { if (!Number.isInteger(a.x) || a.x < 0 || a.x > 5) return false; z.keus[p] = a.x; const l = S.sp.map((_, i) => i).filter(i => !S.weg.includes(i)); if (l.some(i => z.keus[i] == null) || new Set(l.map(i => z.keus[i])).size > 1) return true; if (a.x === z.goed) return open(S, nu); z.keus = {}; return straf(S, 20, 'Dat is een vervalsing!'); }
    const t = String(a.t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!t) return false; return t === (z.k === 'kluis' ? z.code : z.woord) ? open(S, nu) : straf(S, 15, 'Mis!');
  }
  function door(S, nu) {
    if (S.fase === 'intro' || (S.fase === 'buit' && S.i + 1 < S.zalen.length)) { if (S.fase === 'buit') S.i++; T.naar(S, 'zaal', S.rest, nu); S.duur = S.totaal; return true; }
    if (S.fase === 'buit') { S.klaar = true; S.gelukt = true; return T.naar(S, 'klaar', 0, nu); } return false;
  }
  function tijd(S, nu) { S.klaar = true; S.gelukt = false; S.rest = 0; return T.naar(S, 'klaar', 0, nu); }
  const sterren = S => (!S.gelukt ? 0 : S.rest > S.totaal * 0.45 ? 3 : S.rest > S.totaal * 0.2 ? 2 : 1);
  function kijk(S, p) {
    const z = zaal(S), k = { fase: S.fase, i: S.i, van: S.zalen.length, z: z.k, flits: S.flits, sp: S.sp, buit: S.buit.slice(0, S.i + (S.fase === 'buit' || S.gelukt ? 1 : 0)), rest: Math.round(S.rest), gelukt: S.gelukt, mis: S.mis, sterren: sterren(S), niveau: S.niveau };
    if (S.fase === 'zaal') {
      if (z.k === 'laser') { k.pos = [z.x, z.y]; } if (z.k === 'kluis') k.t = z.t; if (z.k === 'schakel') k.aan = z.aan; if (z.k === 'schrift') k.code = z.code; if (z.k === 'echt') { k.l = z.l; k.keus = z.keus; }
      if (p != null) { const r = rol(S, p), help = l => (r === 2 ? l[0].concat(l[1]) : l[r]); k.rol = r;
        if (z.k === 'laser') k.cel = z.cel.filter(c => r === 2 || c[1] === r).map(c => c[0]); if (z.k === 'kluis' || z.k === 'echt') k.tip = help(z.tip); if (z.k === 'schrift') k.taal = help(z.taal);
        if (z.k === 'schakel') { if (r !== 1) k.knop = z.t; if (r !== 0) k.kaart = z.t.map((t, i) => [t, z.doet[i].map(x => x + 1).sort()]).sort((a, b) => (a[0] < b[0] ? -1 : 1)); } }
    }
    if (p != null) k.ik = p; return k;
  }
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const lampen = (k) => `<div class="lampen">${k.aan.map((a, i) => `<div class="${a ? 'aan' : ''}"><span></span><b>${i + 1}</b></div>`).join('')}</div>`;
  function raster(k, cel) { let h = ''; for (let i = 0; i < B * H; i++) { const x = i % B, y = (i - x) / B, ik = k.pos[0] === x && k.pos[1] === y; h += `<div class="${cel && cel.includes(i) ? 'laser' : ''}">${ik ? '🦹' : i === B - 1 ? '🚪' : ''}</div>`; } return `<div class="raster">${h}</div>`; }
  function tv(k, X) {
    if (k.fase === 'intro') return `<div class="midden kaart"><div class="reus">🦹</div><h1>Samen Kraken</h1><p class="lead">Rijke verzamelaars houden de mooiste schilderijen voor zichzelf. Jullie halen ze terug voor iedereen. ${k.van} zalen, één klok. Jullie weten elk maar de helft, dus praat!</p><p class="muted">Niet op elkaars telefoon kijken.</p></div>${X.door('Naar binnen')}`;
    if (k.fase === 'buit') { const w = k.buit[k.buit.length - 1]; return `<div class="zoomvak"><div class="lijst"><img src="../kunstkamer/werken/${w[0]}.jpg" alt=""></div><div class="g"><p class="oog">Zaal ${k.i + 1} gekraakt</p><h1>${X.esc(w[1])} is terug!</h1><p class="lead">Nog ${mmss(k.rest)} op de klok, die nu even stilstaat.</p></div></div>${X.door(k.i + 1 < k.van ? 'Volgende zaal' : 'Naar buiten!')}`; }
    if (k.fase === 'klaar') return `<div class="midden kaart"><div class="reus">${k.gelukt ? '⭐'.repeat(k.sterren) : '🚨'}</div><h1>${k.gelukt ? 'Jullie zijn ontsnapt!' : 'De bewaking was er eerder'}</h1><p class="lead">${k.gelukt ? `Alle ${k.van} werken terug, met nog ${mmss(k.rest)} over.` : `Jullie haalden ${k.buit.length} van de ${k.van} werken terug.`}</p><div class="buit">${k.buit.map(w => `<img src="../kunstkamer/werken/${w[0]}.jpg" alt="${X.esc(w[1])}">`).join('')}</div></div>${X.einde()}`;
    const Z = ZAAL[k.z], kop = `<div class="tvkop"><b>${Z[0]} ${Z[1]}</b><span>zaal ${k.i + 1} van ${k.van}</span><span class="klok" data-klok></span></div>${X.balk}`;
    const wat = { laser: () => raster(k), kluis: () => `<div class="wielen">${k.t.map(t => `<div><span>${t}</span><b>?</b></div>`).join('')}</div>`, schakel: () => lampen(k), schrift: () => `<div class="wielen">${k.code.map(t => `<div><span>${t}</span></div>`).join('')}</div>`, echt: () => `<div class="galerij">${k.l.map((w, i) => `<figure><img src="../kunstkamer/werken/${w[0]}.jpg" alt=""><figcaption><b>${i + 1}</b> ${w[2]}, ${w[3]}</figcaption></figure>`).join('')}</div>` }[k.z]();
    return `${kop}<div class="midden zaal">${wat}<p class="lead">${Z[2]}</p>${k.flits ? `<p class="alarm">${k.flits.t}</p>` : ''}</div>`;
  }
  function tel(k, X) {
    if (k.fase !== 'zaal') return k.fase === 'klaar' ? `<div class="uitslag ${k.gelukt ? 'goed' : 'fout'}"><b>${k.gelukt ? '⭐'.repeat(k.sterren) : '🚨'}</b><span>${k.gelukt ? 'Gelukt!' : 'Net niet'}</span></div>` : '<p class="midden muted groot">Kijk naar de tv.</p>';
    const Z = ZAAL[k.z], kop = `<h2>${Z[0]} ${Z[1]}</h2>`, alarm = k.flits ? `<p class="alarm">${k.flits.t}</p>` : '', tip = l => `<div class="tip"><small>Alleen jij ziet dit</small>${l.map(t => `<p>${X.esc(t)}</p>`).join('')}</div>`;
    const typ = (naam, extra) => `<input class="in groot" data-inv="t" autocomplete="off" autocapitalize="characters" ${extra} placeholder="${naam}" value="${X.esc(X.inv('t'))}"><button class="btn" data-z='{"t":"$t"}'>Proberen</button>`;
    if (k.z === 'laser') { const p = (m, t, l, aan) => (aan ? `<button class="kn ${m}" data-z='{"m":"${m}"}' aria-label="${l}">${t}</button>` : ''); return `${kop}${alarm}${raster(k, k.cel)}<p class="muted midden">Rood zijn jouw lasers. De ander ziet andere.</p><div class="kruis">${p('U', '▲', 'Omhoog', k.rol > 0)}${p('L', '◀', 'Links', k.rol !== 1)}${p('R', '▶', 'Rechts', k.rol !== 1)}${p('D', '▼', 'Omlaag', k.rol > 0)}</div>`; }
    if (k.z === 'kluis') return kop + alarm + tip(k.tip) + `<p>Vul de cijfers in de volgorde van de tv in.</p>` + typ('0000', 'inputmode="numeric" maxlength="4"');
    if (k.z === 'schrift') return kop + alarm + `<div class="tip"><small>Alleen jij kent deze letters</small><div class="taal">${k.taal.map(([t, c]) => `<span>${t}<b>${c}</b></span>`).join('')}</div></div>` + typ('Het woord', 'maxlength="9"');
    if (k.z === 'echt') return kop + alarm + tip(k.tip) + `<p>Welke is echt? Kies allebei dezelfde.</p><div class="rooster drie">${k.l.map((w, i) => `<button class="btn ${k.keus[k.ik] === i ? '' : 'quiet'}" data-z='{"x":${i}}'>${i + 1}</button>`).join('')}</div>`;
    return kop + (k.knop ? `<p>Jouw schakelaars. Vraag de ander wat ze doen.</p><div class="rooster drie">${k.knop.map((t, i) => `<button class="btn quiet hoog" data-z='{"s":${i}}'>${t}</button>`).join('')}</div>` : '') + (k.kaart ? `<div class="tip"><small>Alleen jij hebt het schema: welke lampen gaan om?</small>${k.kaart.map(([t, l]) => `<p><b>${t}</b> lamp ${T.enLijst(l.map(String))}</p>`).join('')}</div>` : '');
  }
  function zeg(k) { return k.fase === 'zaal' ? ZAAL[k.z][1] + '.' : k.fase === 'buit' ? k.buit[k.buit.length - 1][1] + ' is terug!' : k.fase === 'klaar' ? (k.gelukt ? 'Jullie zijn ontsnapt!' : 'Alarm! De bewaking heeft jullie.') : 'Jullie weten elk maar de helft. Praat met elkaar.'; }
  root.TVM.kraken = { id: 'kraken', naam: 'Samen Kraken', em: '🦹', kleur: '#24506b', kort: 'Haal samen schilderijen terug. Jullie weten elk maar de helft', min: 2, max: 6, opties: [{ k: 'niveau', naam: 'Hoe moeilijk?', w: [[1, 'Makkelijk, 4 zalen'], [2, 'Normaal, 5 zalen'], [3, 'Moeilijk, 6 zalen']], std: 1 }], nieuw, act, tijd, door, check: () => false, kijk, tv, tel, zeg, maak, weg, NIVEAU, WERK, B, H };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TVM.kraken;
})(typeof window !== 'undefined' ? window : globalThis);
