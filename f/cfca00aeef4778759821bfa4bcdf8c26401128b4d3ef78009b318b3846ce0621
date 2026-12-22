// wereldprik: dagstand, je naam en uitdagingen (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global E, LINK, S, ST, bol: writable, esc, laad50, landen, landenGroot, save, sheet, standBezig: writable, standData: writable,
   standTab, start, thuis, toast, uitslag -- namen uit de andere scripts van deze pagina */
/* exported daagUit, laadStand, nieuweUitdaging, plakSheet, sluitSpel, tekenHs, uitdagingLijst -- gebruikt door de andere scripts van deze pagina */
'use strict';
// Uitslagen van de laatste 7 dagen die nog niet naar je groepen zijn gegaan (offline gespeeld, net gekoppeld …)
const magDelen = () => S.delen && ST && ST.aan() && navigator.onLine !== false;
/** De laatste zeven gespeelde dagen waarvan de uitslag (zo) nog niet gedeeld is: [[datum, dag]]. */
function nogTeDelen() {
  const vd = E.vandaag(), uit = [];
  for (let i = 0; i < 7; i++) {
    const d = E.plusDagen(vd, -i), r = S.dagen[d];
    if (r && r.klaar && S.gepost[d] !== r.totaal) uit.push([d, r]);
  }
  return uit;
}
async function plaatsOpen() {
  if (!magDelen()) return false;
  let iets = false;
  for (const [d, r] of nogTeDelen()) {
    const n = await ST.plaats({ datum: d, nr: E.nummer(d), totaal: r.totaal, p: r.uit.map(u => (u ? u.p : 0)) });
    if (n) { S.gepost[d] = r.totaal; iets = true; }
  }
  if (iets) save();
  return iets;
}
// ------------------------------------------------------------------ highscorelijst (voor iedereen, met je speler)
// Alleen een puzzel die je op de dag zelf speelde telt; ingehaalde dagen niet.
function meldHs() {
  const H = window.W2Scores; if (!H) return Promise.resolve();
  const vd = E.vandaag(), klus = [];
  for (let i = 0; i < 7; i++) {
    const d = E.plusDagen(vd, -i), r = S.dagen[d];
    if (r && r.klaar && !r.laat && !H.mijn('wereldprik', d)) klus.push(H.meld('wereldprik', d, r.totaal, r.uit.map(u => E.kleur(u ? u.p : 0)).join('')));
  }
  return Promise.all(klus).then(() => H.inhalen()).catch(() => {});
}
/** Eén zin over de highscores van vandaag: waar jij staat en wie er leidt. */
function hsTekst(L) {
  if (!L) return navigator.onLine === false ? 'Geen internet: de highscores komen zodra je weer online bent.' : 'Highscores ophalen lukte niet.';
  if (!L.length) return 'Nog niemand heeft vandaag gespeeld. Wie gaat eerst?';
  const mij = L.find(m => m.ik), top = L[0];
  if (mij) return `Jij staat ${mij.plek === 1 ? 'bovenaan! 👑' : 'op plek ' + mij.plek + ' van ' + L.length} · ${top.ik ? '' : esc(top.naam) + ' leidt met ' + top.s}`;
  return `${esc(top.naam)} leidt met ${top.s} · ${L.length} ${L.length === 1 ? 'speler' : 'spelers'}`;
}
async function haalHs(H) {
  try { return await H.haal('wereldprik', E.vandaag()); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'gegevens'); return null; }
}
async function tekenHs() {
  const el = document.getElementById('hsrij'), H = window.W2Scores, SPL = window.W2Speler, AV = window.W2AVATAR;
  if (!el || !H || !SPL) return;
  const ik = SPL.get();
  if (!ik) { el.innerHTML = `<a class="hsrij" href="../speler/index.html?terug=../wereldprik/index.html"><span class="ic">🏆</span><span><b>Doe mee met de highscores</b><span>Maak je speler (naam + gekke avatar) en zie elke dag wie de puzzel wint.</span></span></a>`; return; }
  await meldHs();
  const L = await haalHs(H);
  if (!document.body.contains(el)) return;
  const top = L && L[0];
  const tekst = hsTekst(L);
  el.innerHTML = `<a class="hsrij" href="../index.html#spellen">${top ? AV.svg(top.av, 44) : '<span class="ic">🏆</span>'}<span><b>Highscores van vandaag</b><span>${tekst}</span></span></a>`;
}
async function laadStand() {
  if (!ST || !ST.aan() || standBezig) return;
  standBezig = true;
  try { await plaatsOpen(); standData = E.stand(await ST.haal(E.plusDagen(E.vandaag(), -6)), E.vandaag()); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'gegevens'); }
  standBezig = false;
  tekenStand();
}
function standLeeg() {
  const vd = E.vandaag(), ikKlaar = S.dagen[vd] && S.dagen[vd].klaar;
  return `<p class="small">${standTab === 'week' ? 'Deze week heeft nog niemand gespeeld.' : ikKlaar ? 'Jij bent de eerste vandaag.' : 'Nog niemand heeft vandaag gespeeld. Wie gaat eerst?'}</p>`;
}
function standLijst() {
  if (!standData) return `<p class="small">${navigator.onLine === false ? 'Geen internet: de stand komt zodra je weer online bent.' : 'Stand ophalen…'}</p>`;
  const L = standTab === 'week' ? standData.week : standData.vandaag;
  if (!L.length) return standLeeg();
  return L.map((m, i) => `<div class="pl${m.ik ? ' ik' : ''}"><span class="nr">${i + 1}</span><i class="dot" style="background:${esc(m.kleur || '#97a3bf')}"></i><span class="nm">${esc(m.naam)}${m.ik ? ' (jij)' : ''}</span>${standTab === 'week' ? `<span class="small">${m.dagen}×</span>` : ''}<span class="sc">${m.score}</span></div>`).join('');
}
function tekenStand() {
  const el = document.getElementById('groepstand'); if (!el) return;
  if (!ST || !ST.aan()) { el.innerHTML = ''; return; }
  const gr = ST.groepen().map(g => (g.emoji && g.slot ? g.emoji + ' ' : '') + g.naam).join(', ');
  const lijst = standLijst();
  el.innerHTML = `<div class="board"><div class="bh"><b>Met je groepen</b><div class="seg2"><button data-a="tab" data-t="vandaag" aria-pressed="${standTab === 'vandaag'}">Vandaag</button><button data-a="tab" data-t="week" aria-pressed="${standTab === 'week'}">7 dagen</button></div></div>
    ${lijst}
    <p class="small">${S.delen ? 'Je uitslag gaat versleuteld naar: ' + esc(gr) + '.' : 'Je deelt je uitslag niet; je ziet wel die van de anderen.'} <button class="linkbtn" data-a="delen">${S.delen ? 'Niet meer delen' : 'Weer delen'}</button></p></div>`;
}
function mijnNaam() {
  if (S.naam) return S.naam;
  try { const g = ST && ST.groepen()[0]; if (g && g.cfg.me && g.cfg.me.naam) return g.cfg.me.naam; } catch (e) { /* geen groep: geen naam */ }
  return '';
}
function vraagNaam() {
  return new Promise(ok => {
    sheet(`<h2>Hoe heet je?</h2><p class="note">Die naam ziet de ander bij je uitdaging.</p>
      <input class="in" id="nm" maxlength="30" placeholder="Je naam" value="${esc(mijnNaam())}">
      <button class="btn" data-a="ok">Verder</button>`, (sc, dicht) => {
      const i = sc.querySelector('#nm'); setTimeout(() => i.focus(), 50);
      sc.querySelector('[data-a="ok"]').onclick = () => { const n = i.value.trim(); if (!n) return i.focus(); S.naam = n.slice(0, 30); save(); dicht(); ok(S.naam); };
    });
  });
}
function mijnUit(k) {
  if (k.startsWith('dag:')) { const r = S.dagen[k.slice(4)]; return r && r.klaar ? r.uit : null; }
  const u = S.uitdagingen[k]; return u && u.mijn ? u.mijn : null;
}
function titelVan(puz) {
  if (puz.soort === 'dag') return 'Puzzel #' + puz.nr;
  if (puz.soort === 'mix') return 'Uitdaging: 5 plekken';
  if (puz.soort === 'reis') return puz.naam;
  return puz.naam;
}
async function puzzelVanK(k) {
  if (k.startsWith('oefen:landen:')) { await laad50(); return E.puzzelVan(k, landen()); }
  if (k.startsWith('level:land-')) { await laad50(); return E.puzzelVan(k, landenGroot()); }
  return E.puzzelVan(k);
}
async function daagUit(puz, uit) {
  const naam = mijnNaam() || await vraagNaam();
  const k = E.sleutel(puz);
  const u = S.uitdagingen[k] = S.uitdagingen[k] || { tegen: [], t: Date.now() };
  if (!k.startsWith('dag:')) u.mijn = uit;
  u.t = Date.now(); save();
  const tot = E.totaal(puz.rondes, uit), blok = uit.map(x => E.kleur(x ? x.p : 0)).join('');
  const tegen = (u.tegen || []).slice().sort((a, b) => b.t - a.t)[0];
  const kop = tegen ? '🌍 ' + naam + ' speelde jouw uitdaging: ' + tot + ' tegen jouw ' + E.somMaal(puz, tegen.p) + '.'
    : '🌍 ' + naam + ' daagt je uit voor ' + uitdagingWat(puz) + '. Ik haalde ' + tot + '/' + puz.max + ', kun jij dat verslaan?';
  const tekst = kop + '\n' + blok + '\nSpeel hier: ' + LINK + E.maakCode(puz, uit, naam) + '\nHeb je W2 Apps op Android? Deel dit bericht naar W2 Apps.';
  await stuurTekst(tekst);
}
function uitdagingWat(puz) {
  if (puz.soort === 'dag') return 'de Wereldprik van ' + E.mooi(puz.datum) + ' (#' + puz.nr + ')';
  if (puz.soort === 'mix') return 'vijf plekken op de wereldbol';
  return puz.soort === 'reis' ? 'de reis "' + puz.naam + '"' : '"' + puz.naam + '"';
}
async function stuurTekst(tekst) {
  const how = window.W2 && W2.sendText ? await W2.sendText(tekst) : false;
  if (how === 'klembord') toast('Gekopieerd, plak het in WhatsApp');
  else if (!how) toast('Delen lukte niet');
}
// Uitdaging binnen (link, gedeeld bericht of geplakt): tegenstander onthouden en spelen of vergelijken.
async function openUitdaging(info) {
  let puz = null;
  try { puz = await puzzelVanK(info.k); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'puzzel laden'); }
  if (!puz) { toast('Deze uitdaging kent deze versie nog niet. Werk de app bij.'); return thuis(); }
  const u = S.uitdagingen[info.k] = S.uitdagingen[info.k] || { tegen: [], t: Date.now() };
  u.tegen = (u.tegen || []).filter(x => x.naam.toLowerCase() !== info.naam.toLowerCase()).concat([{ naam: info.naam, p: info.p.slice(0, puz.rondes.length), t: Date.now() }]);
  u.t = Date.now(); save();
  const mijn = mijnUit(info.k);
  if (mijn) return uitslag(puz, mijn);
  thuis();
  uitdagingBlad(puz, info);
}
/** Het blad met de uitdaging: wat het is, wat de ander haalde, en spelen. */
function uitdagingBlad(puz, info) {
  const r = puz.soort === 'dag' ? S.dagen[puz.datum] : null;
  const bezig = r && r.uit && r.uit.some(Boolean);
  sheet(`<h2>${esc(info.naam)} daagt je uit</h2>
    <p>${esc(titelVan(puz))}: ${puz.rondes.length} ${puz.soort === 'reis' ? 'stops' : 'plekken'}. ${esc(info.naam)} haalde <b>${E.somMaal(puz, info.p)}</b> van de ${puz.max}.</p>
    <p class="note">Na elke ronde zie je wat ${esc(info.naam)} daar had.${puz.soort === 'dag' && puz.datum === E.vandaag() ? ' Dit is meteen je puzzel van vandaag.' : ''}</p>
    <button class="btn" data-a="go">${bezig ? 'Verder spelen' : 'Spelen'}</button>`, (sc, dicht) => {
    sc.querySelector('[data-a="go"]').onclick = () => { dicht(); start(puz); };
  });
}
function plakSheet() {
  sheet(`<div class="sheet-head"><h2>Uitdaging openen</h2><button class="iconbtn" data-x aria-label="Sluiten">✕</button></div>
    <p class="note">Plak het hele bericht dat je kreeg (houd het in WhatsApp ingedrukt › Kopiëren).</p>
    <textarea class="in" id="pl" placeholder="Plak hier…"></textarea>
    <div class="btnrow"><button class="btn quiet" data-a="plak">Plakken</button><button class="btn" data-a="ok">Openen</button></div>`, (sc, dicht) => {
    const t = sc.querySelector('#pl');
    sc.querySelector('[data-a="plak"]').onclick = async () => { try { t.value = await navigator.clipboard.readText(); } catch (e) { t.focus(); toast('Houd het vak ingedrukt › Plakken'); } };
    sc.querySelector('[data-a="ok"]').onclick = () => { const i = E.leesCode(t.value); if (!i) return toast('Daar staat geen uitdaging in'); dicht(); openUitdaging(i); };
  });
}
async function nieuweUitdaging() {
  start(E.mixPuzzel((Math.random() * 4294967296) >>> 0));
}
/** De puzzel bij een uitdaging (landen-puzzels hebben de kaart nodig: die alleen met een algemene titel). */
function puzzelOfNiets(k) {
  if (k.startsWith('oefen:landen:') || k.startsWith('level:land-')) return null;
  try { return E.puzzelVan(k); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'puzzel laden'); return null; }
}
function mijnTotaal(puz, mijn) {
  if (!mijn) return null;
  return puz ? E.totaal(puz.rondes, mijn) : mijn.reduce((a, x) => a + (x ? x.p : 0), 0);
}
/** Eén uitdaging in de lijst: wie wat haalde, en of jij wint (🏆), verliest (⚔️) of nog moet spelen (🎯). */
function uitdagingKnop(k, u) {
  const puz = puzzelOfNiets(k);
  const mijn = mijnUit(k), tg = u.tegen.slice().sort((a, b) => b.t - a.t);
  const titel = puz ? titelVan(puz) : 'Landen van de wereld';
  const somP = p => puz ? E.somMaal(puz, p) : p.reduce((a, b) => a + b, 0);
  const mijnTot = mijnTotaal(puz, mijn);
  const anderen = tg.map(x => x.naam + ' ' + somP(x.p)).join(' · ');
  const st = mijn ? 'Jij ' + mijnTot + ' · ' + anderen : anderen + ' · jij nog niet';
  const ic = !mijn ? '🎯' : tg.every(x => somP(x.p) <= mijnTot) ? '🏆' : '⚔️';
  return `<button class="choice" data-a="ud" data-k="${esc(k)}"><span class="ic">${ic}</span><span><b>${esc(titel)}</b><span>${esc(st)}</span></span></button>`;
}
function uitdagingLijst() {
  const L = Object.entries(S.uitdagingen).filter(([, u]) => u.tegen && u.tegen.length).sort((a, b) => b[1].t - a[1].t).slice(0, 8);
  if (!L.length) return '';
  return L.map(([k, u]) => uitdagingKnop(k, u)).join('');
}
// ------------------------------------------------------------------ schermen
function sluitSpel() { if (bol) { bol.weg(); bol = null; } }
