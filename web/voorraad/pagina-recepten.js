// voorraad: gerechten en recepten (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, B, D, G, V, WEEKMENU, bevestig, cache: writable, emojiVan, esc, gtab: writable, huidig: writable, lijstNu: writable, metId, opDeLijst,
   pool: writable, poolLaden: writable, render, renderCocktails, rsheet: writable, sheet, sig, tab: writable, toast, today -- namen uit de andere scripts van deze pagina */
/* exported renderGerechten -- gebruikt door de andere scripts van deze pagina */
/** Recepten: de lijst van het Weekmenu (alleen in de app) en je eigen recepten (ook in de webversie). Ids zoals in het Weekmenu. */
function laadPool() {
  if (pool) return Promise.resolve(pool);
  if (poolLaden) return poolLaden;
  const laadCat = () => window.WMCatalogus || !W2.inApp ? Promise.resolve() : new Promise(res => { const s = document.createElement('script'); s.src = '../weekmenu/catalogus.js'; s.onload = s.onerror = () => res(); document.head.appendChild(s); });
  poolLaden = laadCat().then(() => D.idb('w2-recepten').all().catch(() => [])).then(rec => {
    rec = rec || [];
    const perBron = {};
    rec.forEach(r => { if (r.bron) perBron[String(r.bron).replace(/[?#].*$/, '').replace(/\/$/, '')] = r; });
    const cat = (window.WMCatalogus ? WMCatalogus.lijst : []).map(c => { const r = perBron[c.url.replace(/\/$/, '')]; return Object.assign({}, c, { ingr: r && r.ingr && r.ingr.length ? r.ingr : c.ingr, rid: r ? r.id : '', hoofd: !r }); });
    const gekoppeld = new Set(cat.filter(c => c.rid).map(c => c.rid));
    const eigen = rec.filter(r => !gekoppeld.has(r.id) && (r.ingr || []).length).map(r => ({ id: 'r-' + r.id, rid: r.id, titel: r.titel, ingr: r.ingr, tijd: r.tijd || null, bron: 'eigen', bronNaam: r.boek || 'Eigen recepten', url: r.bron || '', fav: !!r.fav, eigen: true }));
    pool = eigen.concat(cat);
    return pool;
  });
  return poolLaden;
}
function renderGerechten() {
  const tabs = [['voorstel', '✨ Voorstellen'], ['op', '🍲 Wat moet er op?'], ['maak', '🔎 Wat kan ik maken?'], ['cocktail', '🍸 Cocktails']];
  let h = `<div class="tab2">${tabs.map(([k, l]) => `<button class="chip${gtab === k ? ' on' : ''}" type="button" data-g="${k}">${l}</button>`).join('')}</div><div id="gbody"><div class="wacht"><div class="spin"></div></div></div>`;
  $('#v-gerechten').innerHTML = h;
  if (gtab === 'cocktail') return renderCocktails();
  if (gtab === 'maak') return renderMaak();
  laadPool().then(() => { if (tab !== 'gerechten') return; if (gtab === 'voorstel') renderVoorstel(); else if (gtab === 'op') renderOp(); });
}
function receptKaart(v, i) {
  const r = v.r;
  return `<div class="rk" data-rk="${i}"><span class="pill2 ${esc(v.c.kleur)}">${esc(v.c.label)}</span><b>${esc(r.titel)}</b>
    <div class="meta">${[r.tijd ? r.tijd + ' minuten' : '', r.soort && r.soort[0] ? ({ vis: '🐟 Vis', kip: '🍗 Kip', rood: '🥩 Vlees', peul: '🫘 Peulvruchten', ei: '🥚 Ei', vega: '🌱 Vega' })[r.soort[0]] || '' : '', r.bronNaam || ''].filter(Boolean).map(esc).join(' · ')}</div>
    ${v.waarom ? `<div class="why">${esc(v.waarom)}</div>` : ''}</div>`;
}
function renderVoorstel() {
  if (cache.sig !== sig()) cache = { sig: sig(), voorstel: null, op: null };
  if (!cache.voorstel) cache.voorstel = G.voorstellen(pool, V.items, today(), { met: metId || undefined, n: 30 });
  lijstNu = cache.voorstel;
  const met = metId && V.items.find(x => x.id === metId);
  let h = met ? `<div class="chips"><button class="chip on" type="button" data-met>Met ${esc(met.naam)} ✕</button></div>` : '';
  if (!pool.length) h += `<div class="empty"><b>Nog geen recepten</b>Zet recepten in Recepten (Word-bestanden of van een website), of zoek bij “Wat kan ik maken?” op een gerecht.</div>`;
  else if (!lijstNu.length) h += `<div class="empty"><b>Niets gevonden${met ? ' met ' + esc(met.naam) : ''}</b>Er is te weinig in huis voor de recepten die de app kent. Zoek bij “Wat kan ik maken?” op een gerecht: Claude weet de ingrediënten.</div>`;
  else h += `<div class="muted small">${pool.some(r => r.hoofd) ? 'Van recepten van het Voedingscentrum, de Vomar en Allerhande kent de app alleen de belangrijkste ingrediënten. ' : ''}Wat bijna over de datum is, gaat voor.</div>` + lijstNu.map(receptKaart).join('');
  $('#gbody').innerHTML = h;
}
function renderOp() {
  if (cache.sig !== sig()) cache = { sig: sig(), voorstel: null, op: null };
  const n = D.get('voorraad-op-dagen', 3);
  if (!cache.op) cache.op = G.watMoetErOp(pool, V.items, today(), { dagen: n });
  const w = cache.op;
  lijstNu = w.plan.map(p => ({ r: p.r, c: p.c }));
  if (!w.op.length) { $('#gbody').innerHTML = `<div class="empty"><b>Er hoeft niets op</b>Niets gaat binnenkort over de datum en er ligt niets te lang. Lekker bezig!</div>`; return; }
  const dagNaam = i => { const d = V.plusDagen(today(), i); return i === 0 ? 'Vandaag' : i === 1 ? 'Morgen' : D.date.nice(d, { weekday: 'long' }); };
  let h = `<div class="card"><b>Wat moet er op?</b><table class="t" style="margin-top:6px">${w.op.map(x => `<tr><td>${emojiVan(x.item)} ${esc(x.item.naam)}</td><td class="${w.over.includes(x) ? '' : 'ok'}">${esc(x.t.tekst)}${w.over.includes(x) ? '' : ' ✓'}</td></tr>`).join('')}</table></div>`;
  h += `<div class="chips"><span class="muted small" style="align-self:center">Plan voor</span>${[2, 3, 4, 5].map(d => `<button class="chip${d === n ? ' on' : ''}" type="button" data-dagen="${d}">${d} dagen</button>`).join('')}</div>`;
  if (!w.plan.length) h += `<div class="empty"><b>Geen passend recept</b>De app kent geen recepten met deze producten. Zoek bij “Wat kan ik maken?” op een gerecht.</div>`;
  else {
    h += w.plan.map((p, i) => `<div class="dag" data-rk="${i}"><span class="dk">${esc(dagNaam(i))}</span><b>${esc(p.r.titel)}</b>
      <div class="muted small">Maakt op: ${esc(p.opgemaakt.map(x => x.item.naam).join(', '))}</div>
      ${p.extra.length ? `<div class="muted small">Nog nodig: ${esc(p.extra.join(', '))}</div>` : '<div class="muted small" style="color:var(--groen)">Alles in huis</div>'}</div>`).join('');
    h += `<div class="som"><div><b>${w.gered}</b><span>van de ${w.op.length} producten gered van verspilling</span></div><div><b>${w.over.length}</b><span>${w.over.length ? 'blijft over: ' + esc(w.over.map(x => x.item.naam).join(', ')) : 'blijft over'}</span></div>
      <div><b>${w.extra.length}</b><span>extra ingrediënten nodig</span></div><div><b>${w.plan.length}</b><span>${w.plan.length === 1 ? 'dag' : 'dagen'} gepland</span></div></div>`;
    h += `<div class="acties">${WEEKMENU ? `<button class="btn" type="button" data-plan>📅 Op het weekmenu</button>` : ''}${w.extra.length ? `<button class="btn q" type="button" data-extra>🛒 Extra op de lijst (${w.extra.length})</button>` : ''}</div>`;
  }
  $('#gbody').innerHTML = h;
}
function renderMaak() {
  const laatst = D.get('voorraad-maak', '');
  $('#gbody').innerHTML = `<div class="card"><b>Wat wil je maken?</b><div class="muted small" style="margin:4px 0 10px">Typ de naam van een gerecht of plak een link naar een recept. De app vergelijkt de ingrediënten met jullie voorraad.</div>
    <div class="zoekbalk" style="position:static;padding:0"><input class="in" id="maak-q" placeholder="bv. pasta carbonara of https://…" value="${esc(laatst)}" style="padding-left:14px;background:var(--bg)" enterkeyhint="search"><button class="btn" type="button" id="maak-go" style="flex:none">Controleren</button></div></div>
    <div id="maak-uit"></div>`;
  $('#maak-q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); maakGerecht($('#maak-q').value); } });
  $('#maak-go').onclick = () => maakGerecht($('#maak-q').value);
}
/** Gerecht (naam of link) → ingrediënten → controle. */
async function maakGerecht(invoer) {
  invoer = String(invoer || '').trim();
  if (!invoer) return toast('Typ eerst een gerecht of plak een link.');
  naarMaak(invoer);
  const uit = () => $('#maak-uit');
  uit().innerHTML = `<div class="wacht"><div class="spin"></div><b>Ingrediënten zoeken…</b></div>`;
  const url = window.WebRecept ? WebRecept.findUrl(invoer) : '';
  try {
    if (url) return toonRecept(await receptVanWebsite(url));
    await laadPool();
    const gevonden = G.zoekRecept(pool, invoer);
    if (gevonden.length) return toonRecept(gevonden[0], gevonden.slice(1, 5));
    if (!V.ai.klaar()) return claudeUit(uit, invoer);
    return toonRecept(Object.assign({ id: '', bronNaam: 'Claude', claude: true }, await gerechtVanClaude(invoer)));
  } catch (e) {
    if (uit()) uit().innerHTML = `<div class="notice">${esc(e.message || String(e))}</div>`;
  }
}
/** Naar Gerechten › Zelf een gerecht, met wat je zocht in het veld. */
function naarMaak(invoer) {
  D.set('voorraad-maak', invoer);
  if (gtab !== 'maak' || tab !== 'gerechten') { gtab = 'maak'; tab = 'gerechten'; render(); }
  if ($('#maak-q')) $('#maak-q').value = invoer;
}
const ophalenMislukt = res => !res.status || res.status >= 400 || res.body == null;
/** Een recept van een website (alleen in de app). */
async function receptVanWebsite(url) {
  if (!W2.page.available()) throw new Error(W2.inApp ? 'Hiervoor is de nieuwe app-versie nodig: Instellingen › Updates.' : 'Een recept van een website ophalen kan alleen in de app op je telefoon. Typ de naam van het gerecht, dan zoekt Claude de ingrediënten.');
  const res = await W2.page.get(url);
  if (ophalenMislukt(res)) throw new Error('Ophalen lukte niet: ' + (res.fout || 'fout ' + res.status));
  const r = WebRecept.parse(res.body, res.url || url);
  return { id: '', titel: r.titel || 'Recept', ingr: r.ingr || [], tijd: r.tijd, bronNaam: WebRecept.host(url), url, stappen: r.stappen, personen: r.personen, web: r };
}
/** Niet in de recepten en Claude staat uit: uitleggen, met een knop om Claude aan te zetten. */
function claudeUit(uit, invoer) {
  uit().innerHTML = `<div class="empty"><b>Dit gerecht staat niet in je recepten</b>Zet Claude aan (tandwiel), dan zoekt Claude de ingrediënten erbij. Of plak een link naar het recept.</div><button class="btn wide" type="button" id="ai-aan">Claude aanzetten</button>`;
  $('#ai-aan').onclick = async () => { await V.ai.instellen(); if (V.ai.klaar()) maakGerecht(invoer); };
}
/** Claude vragen welke ingrediënten erbij horen (de laatste 40 antwoorden blijven bewaard). */
async function gerechtVanClaude(invoer) {
  const cachek = 'g:' + V.N(invoer), kc = D.get('voorraad-gerechten', {}) || {};
  if (kc[cachek]) return kc[cachek];
  const a = await W2AI.post(G.verzoekGerecht(invoer, { model: V.ai.get().model, personen: (D.get('weekmenu', null) || {}).porties || 2 }));
  if (a.status !== 200) { let j = null; try { j = JSON.parse(a.txt); } catch (e) { /* antwoord is geen JSON: foutmelding zonder details */ } throw new Error(W2AI.foutTekst(a.status, j, a.viaCode)); }
  const r = G.antwoordGerecht(a.status, a.txt);
  kc[cachek] = r; const ks = Object.keys(kc); if (ks.length > 40) delete kc[ks[0]];
  D.set('voorraad-gerechten', kc);
  return r;
}
function toonRecept(r, meer) {
  const c = G.controleer(r.ingr, V.items, { vandaag: today() });
  huidig = { r, c, keuze: {} };
  c.regels.forEach((x, i) => { if (x.status === 'vervanger') huidig.keuze[i] = x.gelijk; });   // gelijkwaardig: standaard aan; aanpassing: zelf kiezen
  tekenRecept(meer);
}
/** Recept naast de voorraad: wat er ontbreekt, in een paar woorden. */
function receptLabel(ontbreekt, c) {
  return !ontbreekt.length ? (c.vervangers ? 'Alles aanwezig (met vervanger)' : 'Alle ingrediënten aanwezig') : ontbreekt.length === 1 ? 'Bijna compleet · 1 ingrediënt ontbreekt' : `${ontbreekt.length} ingrediënten ontbreken`;
}
const receptKleur = ontbreekt => (!ontbreekt.length ? 'groen' : ontbreekt.length <= 2 ? 'oranje' : 'rood');
const RECEPT_ST = { aanwezig: 'Aanwezig', synoniem: 'Aanwezig', vervanger: 'Vervanger', ontbreekt: 'Niet aanwezig', basis: 'Basis' };
const receptMeta = r => [r.tijd ? r.tijd + ' minuten' : '', r.personen ? r.personen + ' personen' : '', r.bronNaam ? 'Recept: ' + r.bronNaam : '', r.hoofd ? 'alleen de belangrijkste ingrediënten' : ''].filter(Boolean).map(esc).join(' · ');
/** Uitleg onder een ingrediënt: wat er in huis is, of welke vervanger (zelf kiezen). */
function ingrUitleg(x, i, keuze) {
  let d = '';
  if (x.status === 'synoniem') d = `In huis: ${esc(x.item.naam)} (zelfde product)`;
  else if (x.status === 'aanwezig' && x.item && V.N(x.item.naam) !== V.N(x.naam)) d = `In huis: ${esc(x.item.naam)}`;
  else if (x.status === 'vervanger') d = `Gevraagd: ${esc(x.naam)} · in huis: <b>${esc(x.item.naam)}</b> · ${x.gelijk ? 'gelijkwaardig alternatief' : 'het recept verandert een beetje'}. ${esc(x.tip)}
        <div class="chips"><button class="chip${keuze[i] !== false ? ' on' : ''}" type="button" data-kz="${i}" data-v="1">${esc(x.item.naam)} gebruiken</button><button class="chip${keuze[i] === false ? ' on' : ''}" type="button" data-kz="${i}" data-v="0">Liever ${esc(x.naam)} kopen</button></div>`;
  else if (x.status === 'basis') d = 'Heb je meestal in huis';
  return d;
}
function ingrRij(x, i, keuze) {
  const d = ingrUitleg(x, i, keuze);
  const st = x.status === 'vervanger' && keuze[i] === false ? 'ontbreekt' : x.status;
  return `<div class="ir"><b>${esc(x.naam)}</b><span class="s ${st}">${RECEPT_ST[st]}</span>${d ? `<div class="d">${d}</div>` : ''}</div>`;
}
/** De knoppen onder een recept: op de lijst, weekmenu, recept of website, bewaren. */
function receptKnoppen(r, ontbreekt) {
  return `${ontbreekt.length ? `<button class="btn" type="button" data-rx="lijst">🛒 Ontbrekende op de lijst</button>` : ''}
      ${WEEKMENU ? `<button class="btn q" type="button" data-rx="wm">📅 Op het weekmenu</button>` : ''}
      ${r.rid ? `<a class="btn q" href="../recepten/index.html#${esc(r.rid)}">📖 Recept</a>` : r.url ? `<button class="btn q" type="button" data-rx="web">🌐 Website</button>` : ''}
      ${(r.claude || r.web) && !r.rid ? `<button class="btn q" type="button" data-rx="bewaar">💾 In Recepten</button>` : ''}`;
}
const meerTekst = meer => (meer && meer.length ? `<div class="muted small">Bedoelde je: ${meer.map((m, i) => `<button class="lnk" type="button" data-meer="${i}">${esc(m.titel)}</button>`).join(' · ')}</div>` : '');
function zetReceptHtml(h) {
  if (tab === 'gerechten' && gtab === 'maak' && $('#maak-uit') && !rsheet) $('#maak-uit').innerHTML = h;
  else if (rsheet) $('.body', rsheet.el).innerHTML = h;
  else receptSheet(h);
}
function tekenRecept(meer) {
  const { r, c, keuze } = huidig;
  const ontbreekt = c.regels.filter((x, i) => x.status === 'ontbreekt' || (x.status === 'vervanger' && keuze[i] === false));
  const label = receptLabel(ontbreekt, c);
  const kleur = receptKleur(ontbreekt);
  const h = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><span class="pill2 ${kleur}">${esc(label)}</span><b style="font:800 20px var(--f-display)">${esc(r.titel)}</b>
    <div class="muted small">${receptMeta(r)}</div>
    <div class="ing">${c.regels.map((x, i) => ingrRij(x, i, keuze)).join('')}</div>
    ${ontbreekt.length ? `<div class="muted small">${ontbreekt.length === 1 ? 'Er ontbreekt nog één ingrediënt.' : `Er ontbreken nog ${ontbreekt.length} ingrediënten.`} Op de boodschappenlijst zetten gebeurt pas als je dat zelf kiest.</div>` : ''}
    <div class="acties">${receptKnoppen(r, ontbreekt)}</div></div>
    ${meerTekst(meer)}`;
  huidig.meer = meer;
  zetReceptHtml(h);
}
function receptSheet(h) {
  if (rsheet) rsheet.close(null);
  rsheet = sheet(null, h, [{ label: 'Sluiten', value: null, kind: 'q' }]);
  rsheet.el.addEventListener('click', receptKlik);
  rsheet.done.then(() => { rsheet = null; });
}
async function receptKlik(e) {
  if (!huidig) return;
  const kz = e.target.closest('[data-kz]');
  if (kz) { huidig.keuze[+kz.dataset.kz] = kz.dataset.v === '1'; tekenRecept(huidig.meer); return; }
  const m = e.target.closest('[data-meer]'); if (m) return toonRecept(huidig.meer[+m.dataset.meer]);
  const x = e.target.closest('[data-rx]'); if (!x) return;
  const doe = RECEPT_KNOPPEN.get(x.dataset.rx);
  if (doe) await doe(huidig);
}
/** Wat de knoppen onder een recept doen. */
const RECEPT_KNOPPEN = new Map([
  ['lijst', ontbrekendeOpLijst],
  ['wm', receptOpWeekmenu],
  ['web', ({ r }) => { if (!W2.openLink(r.url)) toast('Openen lukte niet'); }],
  ['bewaar', receptBewaren]
]);
async function ontbrekendeOpLijst({ r, c, keuze }) {
  const ontbreekt = c.regels.filter((y, i) => y.status === 'ontbreekt' || (y.status === 'vervanger' && keuze[i] === false));
  const regels = ontbreekt.map(y => B.fromRecipe(y.regel) || y.naam);
  const ok = await bevestig(`Deze op de boodschappenlijst zetten?<div class="muted small" style="margin-top:8px">${regels.map(esc).join('<br>')}</div>`, 'Op de lijst');
  if (ok) opDeLijst(regels, r.titel);
}
function receptOpWeekmenu({ r }) {
  const plan = (r.id && !r.claude && !r.web ? r.id : 't:' + r.titel) + '@' + today();
  location.href = `${WEEKMENU}#plan=${encodeURIComponent(plan)}`;
}
/** Een recept van Claude of een website bewaren in Recepten. */
async function receptBewaren({ r }) {
  const id = D.uid();
  const w = r.web || {};
  await D.idb('w2-recepten').put(id, Object.assign({}, w, { id, titel: r.titel, boek: r.claude ? 'Van Claude' : 'Van internet', bron: r.url || '', personen: r.personen || w.personen || null, tijd: r.tijd || null, ingr: r.ingr, stappen: r.stappen || w.stappen || [], tips: w.tips || [], added: Date.now(), heeftFoto: false }));
  r.rid = id; pool = null; poolLaden = null;
  toast('Bewaard in Recepten.');
  tekenRecept(huidig.meer);
}
