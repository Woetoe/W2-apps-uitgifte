// drank: het script van de pagina (stond eerder in index.html).
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, Wn = window.Drank;
$('#back').innerHTML = icon('back');
$('#inst').innerHTML = icon('gear');
$('#fab').innerHTML = icon('plus');
D.recent('drank');

const KEY = 'drank';
const fotos = D.idb('w2-drank-foto');
let data = Object.assign({ dranken: [], beoord: [] }, D.get(KEY, null) || {});
let lijst = D.get('drank-lijst', 'alle'), sort = D.get('drank-sort', 'score'), soort = '', q = '', openId = null, deel = null;
const bezig = new Set();   // flessen die nu opgezocht worden
const app = $('#app');

// ---------------------------------------------------------------- wie ben ik (per persoon een eigen beoordeling)
const S = () => window.Samen && Samen.cfg ? Samen : null;
const { ik, mijnNaam, naamVan, verhuisIk } = window.W2Kelder.samen({ veld: 'drank', data: () => data });

// ---------------------------------------------------------------- opslaan en delen
function bewaar(zonderTekenen) {
  D.set(KEY, data);
  if (deel) deel.push();
  if (!zonderTekenen) render();
}
const drank = id => data.dranken.find(w => w.id === id);
const beoordVan = id => data.beoord.filter(b => b.drank === id).sort((a, b) => (a.wie === ik() ? -1 : 0) - (b.wie === ik() ? -1 : 0) || (b.t || 0) - (a.t || 0));
const mijnBeoord = id => data.beoord.find(b => b.drank === id && b.wie === ik());
const door = () => (S() && Samen.cfg.me ? Samen.cfg.me.id : '');

function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel(window.W2Kelder.deelConfig({
    kind: 'drank', lijst: 'dranken', veld: 'drank', fotoId: 'dr-', data: () => data, fotos, hydrate,
    na() { if (openId && !drank(openId)) openId = null; D.set(KEY, data); render(); }
  }));
  W2Deel.badge();
}

// ---------------------------------------------------------------- kleine stukjes html
function glas(st) {
  const c = (Wn.SOORT[st] || Wn.SOORT.anders).kl;
  return `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M10 11h20l-2 20a3 3 0 0 1-3 2.6H15A3 3 0 0 1 12 31z" fill="#ffffff14" stroke="#d8d8e0" stroke-width="1.6"/><path d="M11.4 19h17.2l-1.2 12a2 2 0 0 1-2 1.8H14.6a2 2 0 0 1-2-1.8z" fill="${c}"/><rect x="15" y="15" width="7" height="7" rx="1.4" fill="#ffffff55" transform="rotate(-12 18.5 18.5)"/></svg>`;
}
const fotoImg = (w, cls) => w.foto ? `<img class="${cls || ''}" data-ph="${esc(w.foto)}" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">` : '';
async function hydrate() {
  for (const img of $$('img[data-ph]')) { const v = await fotos.get(img.dataset.ph).catch(() => null); if (v) img.src = v; else if (img.classList.contains('foto')) img.remove(); }
}
const titel = w => esc(w.naam || 'Drank') + (w.leeftijd && !new RegExp('\\b' + w.leeftijd + '\\b').test(w.naam || '') ? ' ' + w.leeftijd + ' jaar' : '');
const waar = w => [w.regio, w.land].filter(Boolean).join(', ');
const sc = s => s == null ? '' : '★ ' + Wn.komma(s);
function beste(w) {
  const r = ((w.info || {}).ratings || []).slice().sort((a, b) => (/whiskybase|distiller/i.test(b.bron)) - (/whiskybase|distiller/i.test(a.bron)) || (Wn.naarVijf(b) || 0) - (Wn.naarVijf(a) || 0))[0];
  return r ? `${r.bron} ${r.score}${r.schaal === 5 ? '' : '/' + r.schaal}` : '';
}

// ---------------------------------------------------------------- tekenen: lijst
function render() {
  if (openId && drank(openId)) return renderDrank(drank(openId));
  openId = null;
  $('#titel').textContent = 'Drankkast';
  $('#fab').hidden = false;
  const st = Wn.stats(data.dranken, data.beoord, ik());
  const bijna = Wn.bijnaOp(data.dranken);
  const n = l => Wn.filter(data.dranken, { lijst: l }, data.beoord, ik()).length;
  const ok = Wn.ai.klaar();
  const items = Wn.filter(data.dranken, { lijst: lijst === 'alle' ? '' : lijst, soort, q, sort }, data.beoord, ik());
  const soortenAanwezig = Wn.SOORTEN.filter(k => data.dranken.some(w => w.soort === k.id));
  app.innerHTML = `
    ${toevoegKaart(ok)}
    ${data.dranken.length ? statHtml(st) : ''}
    ${bijna.length ? bijnaOpKaart(bijna) : ''}
    <div class="seg" id="lijsten">${[['alle', 'Alle'], ['geproefd', 'Geproefd'], ['kast', 'In de kast'], ['wil', 'Verlanglijst']].map(([id, t]) => lijstKnop(id, t, n)).join('')}</div>
    ${data.dranken.length ? zoekBalk() : ''}
    ${soortenAanwezig.length > 1 ? `<div class="chips" id="soorten">${soortenAanwezig.map(k => `<button type="button" class="chip${k.id === soort ? ' on' : ''}" data-k="${esc(k.id)}"><i style="background:${k.kl}"></i>${k.naam}</button>`).join('')}</div>` : ''}
    <section class="list" id="lijst">${lijstHtml(items)}</section>`;
  hydrate();
}
function toevoegKaart(ok) {
  return `<div class="card add"><div class="kop"><span class="big">🥃</span><div class="grow"><b>Fles toevoegen</b><span>${ok ? 'Whisky, rum, gin, likeur, aperitief… Maak een foto van het etiket of zoek op naam. Claude zoekt de beschrijving en de ratings van Whiskybase, Distiller en co erbij.' : 'Whisky, rum, gin, likeur, aperitief… Maak een foto van het etiket of vul hem zelf in. Zet Claude aan om ook de beschrijving en ratings op te zoeken.'}</span></div></div>
      <div class="btns"><button class="btn" type="button" data-a="foto">${icon('camera')}Etiket</button><button class="btn q" type="button" data-a="naam">${icon('search')}Op naam</button></div>
      ${ok ? '' : `<button class="lnk" type="button" data-a="claude">Claude aanzetten</button>`}</div>`;
}
/** Regel met cijfers: geproefd, gemiddeld, in de kast, favoriete soort en land. */
function statHtml(st) {
  return `<div class="stat">${st.geproefd ? `<span><b>${st.geproefd}</b> geproefd${st.gem != null ? ` · gemiddeld <b>${sc(st.gem)}</b>` : ''}</span>` : ''}${st.kast ? `<span><b>${st.kast}</b> ${st.kast === 1 ? 'fles' : 'flessen'} in de kast</span>` : ''}${st.soort ? `<span>favoriete soort <b>${esc(st.soort.naam)}</b> (${Wn.komma(st.soort.score)})</span>` : ''}${st.land ? `<span>favoriete land <b>${esc(st.land.naam)}</b> (${Wn.komma(st.land.score)})</span>` : ''}</div>`;
}
function bijnaOpKaart(bijna) {
  return `<div class="card acc"><h3>🫗 Bijna op</h3><div class="list">${bijna.map(w => `<div class="row" data-w="${esc(w.id)}"><div class="ico glas">${glas(w.soort)}</div><div class="grow"><b>${titel(w)}</b><span class="sub">laatste fles, ${esc(Wn.vullingTekst(w.kast.vulling))}</span></div></div>`).join('')}</div>${S() ? '<div class="muted small" style="margin-top:6px">Tik op een fles en dan op 🛒 Op de lijst: dan staat hij op de boodschappenlijst.</div>' : ''}</div>`;
}
const lijstKnop = (id, t, n) => `<button type="button" data-l="${id}" class="${id === lijst ? 'on' : ''}">${t}${id !== 'alle' && n(id) ? ` <span class="muted">${n(id)}</span>` : ''}</button>`;
const zoekBalk = () => `<div class="zoekbalk"><input class="in" id="q" type="search" placeholder="Zoeken op naam, merk, land…" autocomplete="off" value="${esc(q)}"><select class="in" id="sort">${[['score', 'Hoogste score'], ['mijn', 'Mijn score'], ['online', 'Beste online'], ['nieuw', 'Nieuwste'], ['naam', 'Naam'], ['oud', 'Oudste']].map(([v, t]) => `<option value="${v}"${v === sort ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
function lijstHtml(items) {
  if (!data.dranken.length) return `<div class="empty"><b>Nog niets in de kast</b>Alles wat geen wijn of bier is: whisky, rum, gin, cognac, tequila, jenever, likeur, aperitief, sake… Maak een foto van het etiket. Je geeft hem je eigen sterren (neus, smaak, afdronk) en ziet wat Whiskybase, Distiller en co ervan vinden.</div>`;
  if (!items.length) return `<div class="muted" style="text-align:center;padding:20px">Niets gevonden${q ? ` voor "${esc(q)}"` : ''}.</div>`;
  return items.map(rijHtml).join('');
}
const anderMerk = w => w.merk && w.merk !== w.naam;
/** Eén fles in de lijst: glas of foto, naam, merk, soort en herkomst, en rechts de score, online rating en flessen. */
function rijHtml(w) {
  const mijn = Wn.score(mijnBeoord(w.id)), s = mijn != null ? mijn : Wn.gemiddeld(beoordVan(w.id));
  const sub = [anderMerk(w) ? esc(w.merk) : '', esc((Wn.SOORT[w.soort] || {}).naam || ''), esc(waar(w))].filter(Boolean).join(' · ');
  return `<div class="row" data-w="${esc(w.id)}"><div class="ico glas">${w.foto ? fotoImg(w) : glas(w.soort)}</div><div class="grow"><b>${titel(w)}</b>${sub ? `<span class="sub">${sub}</span>` : ''}</div>
      <div class="end">${rijEind(w, s)}</div></div>`;
}
const deelsVol = k => k.vulling != null && k.vulling < 100;
function rijEind(w, s) {
  const on = beste(w), k = w.kast || {};
  return `${s != null ? `<span class="sc">${sc(s)}</span>` : `<span class="sc leeg">${w.wil ? '♡ wil ik' : 'nog niet geproefd'}</span>`}${on ? `<small>${esc(on)}</small>` : ''}${k.aantal ? `<small>🍾 ${k.aantal}${deelsVol(k) ? ' · ' + esc(Wn.vullingTekst(k.vulling)) : ''}</small>` : ''}`;
}

// ---------------------------------------------------------------- tekenen: één fles
function balk(label, v, max) { return `<div class="fbar"><span>${esc(label)}</span><span class="b"><i style="width:${Math.round((v || 0) / (max || 5) * 100)}%"></i></span><span>${v == null ? '–' : Wn.komma(v, v % 1 ? 1 : 0)}</span></div>`; }
/** Rook alleen tonen waar het past (whisky, mezcal, overig) of als er iets is ingevuld. */
const profielVelden = (st, p, ander) => Wn.PROFIEL.filter(x => !x.bij || x.bij.includes(st) || (p && p[x.id] != null) || (ander && ander[x.id] != null));
function profielHtml(p, ander, st) {
  return profielVelden(st, p, ander).filter(x => p[x.id] != null || (ander && ander[x.id] != null))
    .map(x => `<div class="prof"><span>${x.l}</span><span class="sl">${ander && ander[x.id] != null ? `<i class="ander" style="left:${(ander[x.id] - 1) * 25}%" title="online"></i>` : ''}${p[x.id] != null ? `<i style="left:${(p[x.id] - 1) * 25}%"></i>` : ''}</span><span class="r">${x.r}</span></div>`).join('');
}
const aromaPills = a => (a || []).length ? `<div class="meta">${a.map(x => `<span class="pill">${esc(Wn.AROMA[x] || x)}</span>`).join('')}</div>` : '';
const datumNl = d => d ? D.date.nice(d, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/** Bovenkaart van een drank: foto, naam, merk, soort, leeftijd, alcohol, prijs, herkomst en vat. */
/** Kleur van het etiketje: donkere kleuren worden lichter, anders zijn ze op de donkere achtergrond niet te lezen. */
const pilKleur = so => so.kl === '#8b4a1c' || so.kl === '#a8541f' ? '#e9a46a' : so.kl;
function heroPills(w, so) {
  return `<span class="pill" style="color:${pilKleur(so)}">● ${so.naam}</span>${w.leeftijd ? `<span class="pill">${w.leeftijd} jaar</span>` : ''}${w.alcohol ? `<span class="pill">${Wn.komma(w.alcohol, w.alcohol % 1 ? 1 : 0)}%</span>` : ''}${w.prijs ? `<span class="pill">€ ${esc(w.prijs)}</span>` : ''}${w.wil ? '<span class="pill acc">♡ verlanglijst</span>' : ''}`;
}
function drankHero(w, so) {
  return `<div class="card hero">${fotoImg(w, 'foto')}
      <div><h2>${titel(w)}</h2>${anderMerk(w) ? `<div class="prod">${esc(w.merk)}</div>` : ''}</div>
      <div class="meta">${heroPills(w, so)}</div>
      ${waar(w) ? `<div class="muted">📍 ${esc(waar(w))}</div>` : ''}
      ${w.vat ? `<div class="muted">🛢️ ${esc(w.vat)}</div>` : ''}
      ${w.winkel ? `<div class="muted small">Gekocht bij ${esc(w.winkel)}</div>` : ''}
    </div>`;
}
/** Kaart In de kast: aantal flessen, plek, hoe vol de open fles is en knoppen. */
function kastKaart(k, vul) {
  return `<div class="card"><h3>In de kast</h3>
      <div class="kel"><div class="grow"><b>${k.aantal || 0} ${k.aantal === 1 ? 'fles' : 'flessen'}</b><div class="muted small">${[k.plek, k.aantal ? 'open fles ' + Wn.vullingTekst(vul) : ''].filter(Boolean).map(esc).join(' · ') || 'Tik op Kast om de plek in te vullen'}</div></div>
        <div class="n"><button type="button" data-a="min" aria-label="Eén minder">−</button><b>${k.aantal || 0}</b><button type="button" data-a="plus" aria-label="Eén meer">+</button></div></div>
      ${k.aantal ? `<div class="sub2">Hoe vol is de open fles?</div><div class="pk" id="vulling">${Wn.VULLING.map(([v, t]) => `<button type="button" data-v="${v}" class="${Math.abs(vul - v) < 5 ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}
      <div class="btns" style="margin-top:10px">${kastKnoppen(k)}</div></div>`;
}
function kastKnoppen(k) {
  return `${k.aantal ? `<button class="btn" type="button" data-a="schenk">🥃 Inschenken</button>` : ''}<button class="btn q" type="button" data-a="kast">Kast</button>${S() && k.aantal <= 1 ? `<button class="btn q" type="button" data-a="lijst">🛒 Op de lijst</button>` : ''}`;
}
function renderDrank(w) {
  $('#titel').textContent = w.naam || 'Drank';
  $('#fab').hidden = true;
  const bs = beoordVan(w.id), mijn = mijnBeoord(w.id), k = w.kast || {};
  const so = Wn.SOORT[w.soort] || Wn.SOORT.anders;
  const beoHtml = bs.map(b => beoordelingHtml(b, w)).join('');
  const vul = k.vulling != null ? k.vulling : 100;
  app.innerHTML = `
    ${drankHero(w, so)}
    <div class="card"><h3>Beoordelingen</h3>${beoHtml || '<div class="muted small" style="margin-bottom:8px">Nog niemand heeft hem beoordeeld.</div>'}
      ${mijn ? '' : `<button class="btn wide" type="button" data-a="beoordeel">${icon('star')}Beoordelen</button>`}</div>
    <div class="card" id="online">${onlineHtml(w)}</div>
    ${kastKaart(k, vul)}
    <div class="btns"><button class="btn q" type="button" data-a="wil">${w.wil ? '♥ Van verlanglijst' : '♡ Op verlanglijst'}</button><button class="btn q" type="button" data-a="bewerk">${icon('edit')}Gegevens</button><button class="btn danger" type="button" data-a="weg" aria-label="Verwijderen">${icon('trash')}</button></div>
    ${doorHtml(w)}`;
  hydrate();
}
function beoordelingHtml(b, w) {
  const s = Wn.score(b);
  return `<div class="beo"><div class="hd"><span class="wie">${esc(naamVan(b))}</span>${s != null ? `<span class="groot">${sc(s)}</span><span class="muted small">≈ ${Wn.punten(s)} pnt</span>` : ''}</div>
      ${Wn.FACTOREN.filter(f => (b.f || {})[f.id] != null).map(f => balk(f.naam, b.f[f.id])).join('')}
      ${profielHtml(b.p || {}, null, w.soort)}${aromaPills(b.aromas)}
      ${b.notitie ? `<div class="tekst">“${esc(b.notitie)}”</div>` : ''}
      <div class="muted small">${[b.opnieuw ? Wn.OPNIEUW[b.opnieuw] : '', b.bij ? esc(b.bij) : '', datumNl(b.datum)].filter(Boolean).join(' · ')}</div>
      ${b.wie === ik() ? `<button class="lnk" type="button" data-a="beoordeel">Aanpassen</button>` : ''}</div>`;
}
/** Wie de fles toevoegde (als dat iemand anders in Samen is). */
function doorHtml(w) {
  const leden = w.door && S() && Samen.data.leden;
  if (!leden || !leden[w.door] || w.door === ik()) return '';
  return `<div class="muted small">Toegevoegd door ${esc(leden[w.door].naam)}.</div>`;
}
function onlineHtml(w) {
  const info = w.info, ok = Wn.ai.klaar();
  if (bezig.has(w.id)) return `<h3>Online</h3><div class="bezig"><span class="spin k"></span><span>Claude zoekt op Whiskybase, Distiller en andere sites… Dat duurt meestal een halve minuut. Je kunt gewoon verder.</span></div>`;
  if (!info) return `<h3>Online</h3><div class="muted small" style="margin-bottom:10px">Nog niet opgezocht. Claude zoekt de beschrijving, het smaakprofiel en de ratings van ${esc(Wn.SITES.split(',').slice(0, 4).join(','))} en anderen.</div>
    <button class="btn wide" type="button" data-a="${ok ? 'zoek' : 'claude'}">${icon('search')}${ok ? 'Opzoeken (± 5 cent)' : 'Claude aanzetten'}</button>`;
  return `<h3>Online</h3>
    ${!info.gevonden ? `<div class="warn">Claude vond deze fles niet zeker terug. Klopt de naam? Pas hem aan bij Gegevens en zoek opnieuw.</div>` : ''}
    ${info.let_op ? `<div class="warn">⚠️ ${esc(info.let_op)}</div>` : ''}
    ${ratingsHtml(info)}
    ${info.beschrijving ? `<div class="tekst" style="margin:8px 0">${esc(info.beschrijving)}</div>` : ''}
    ${onlineSmaak(info, w)}
    ${info.prijs ? `<div class="sub2">Prijs</div><div class="tekst">${esc(info.prijs)}</div>` : ''}
    ${bronnenHtml(info.bronnen)}
    <div class="muted small" style="margin-top:8px">Opgezocht ${datumNl(new Date(info.t).toISOString().slice(0, 10))}${ok ? ` · <button class="lnk" type="button" data-a="zoek" style="padding:0">opnieuw</button>` : ''}</div>`;
}

const bronnenHtml = bronnen => bronnen.length ? `<details style="margin-top:10px"><summary class="muted small">Bronnen (${bronnen.length})</summary><div class="bronnen">${bronnen.map((b, i) => `<button type="button" data-bron="${i}">${esc(b.titel)}</button>`).join('')}</div></details>` : '';
const ratingSub = r => [r.aantal ? r.aantal + ' beoordelingen' : '', r.jaar ? r.jaar : ''].filter(Boolean).map(esc).join(' · ') || '≈ ' + Wn.komma(Wn.naarVijf(r)) + ' sterren';
function ratingsHtml(info) {
  if (!info.ratings.length) return info.gevonden ? '<div class="muted small">Geen ratings gevonden die Claude echt kon nalopen.</div>' : '';
  return `<div class="rats">${info.ratings.map((r, i) => `<div class="rat" data-url="${i}"><div class="s">${esc(r.score)}<small> /${r.schaal}</small></div><div class="grow"><b>${esc(r.bron)}</b><span>${ratingSub(r)}</span></div>${icon('open')}</div>`).join('')}</div>`;
}
/** Smaakprofiel, aroma's en hoe je hem drinkt, zoals online gevonden. */
function onlineSmaak(info, w) {
  const p = info.profiel || {};
  return `${Object.keys(p).length ? `<div class="sub2">Smaakprofiel</div>${profielHtml(p, null, w.soort)}` : ''}
    ${(info.aromas || []).length ? `<div class="sub2">Aroma's</div>${aromaPills(info.aromas)}` : ''}
    ${(info.serveren || []).length ? `<div class="sub2">Zo drink je hem</div><div class="tekst">${esc(info.serveren.join(' · '))}</div>` : ''}`;
}

// ---------------------------------------------------------------- foto
/** Foto kiezen en wachtblad: gedeeld met de Wijnkelder (wijn/kelder-ui.js). */
const pickFoto = window.W2Kelder.pickFoto, wacht = window.W2Kelder.wacht;

async function viaFoto() {
  const kies = await sheet('Foto van het etiket', `<div class="muted small">Zorg dat de naam en de leeftijd (als die erop staat) leesbaar zijn.${Wn.ai.klaar() ? ' Claude leest het etiket (± 1 cent).' : ''}</div>`,
    [{ label: icon('image') + 'Galerij', value: 'gal', kind: 'q' }, { label: icon('camera') + 'Camera', value: 'cam' }]).done;
  if (!kies.value) return;
  const f = await pickFoto(kies.value === 'cam');
  if (!f) return;
  const w = Wn.ai.klaar() ? await etiketLezen(f) : {};
  delete w.isDrank; delete w.zeker;
  nieuw(w, { foto: f.klein });
}
/** Claude leest het etiket. Geeft wat hij las, of {} (gestopt of mislukt: dan vul je het zelf in, de foto blijft). */
async function etiketLezen(f) {
  const v = wacht('Claude leest het etiket…', '', f.klein);
  let w = {}, fout = null;
  try { w = await Wn.ai.leesEtiket(f.groot); } catch (e) { fout = e; w = {}; }
  if (v.weg) return {};
  v.close();
  if (fout) toast((fout.message || String(fout)) + ' Vul hem zelf in.', 5000);
  else if (w.isDrank === false) toast('Claude ziet geen fles sterke drank, likeur of aperitief op de foto (wijn hoort in de Wijnkelder, bier in Bierkeuze). Vul hem zelf in, of probeer een andere foto.', 5000);
  else if (w.zeker != null && w.zeker < .5) toast('Claude twijfelt over het etiket. Kijk de gegevens even na.', 4000);
  return w;
}

async function viaNaam() {
  const ok = Wn.ai.klaar();
  const r = await sheet('Fles zoeken op naam', `<label class="f">Naam<input class="in" name="q" placeholder="Bv. Lagavulin 16, Diplomático Reserva" autocomplete="off"></label>
    <div class="muted small">${ok ? 'Claude zoekt hem op bij Whiskybase, Distiller en co (± 5 cent, duurt een halve minuut).' : 'Claude staat nog niet aan, dus je vult de rest zelf in.'}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: ok ? 'Zoeken' : 'Verder', value: 'ok', check: f => f.q.trim().length < 3 ? 'Typ de naam van de fles.' : '' }], { focus: true }).done;
  if (r.value !== 'ok') return;
  const t = r.form.q.trim(), m = /\b(\d{1,2})\s*(y(ea)?rs?( old)?|jaar|yo|j)\b/i.exec(t);
  const w = Wn.schoonDrank({ naam: t, leeftijd: m ? m[1] : '' });
  if (!ok) return nieuw(w, {});
  return nieuwOpgezocht(w);
}
/** Een nieuwe fles eerst laten opzoeken; wat Claude vond vult de gegevens aan. */
async function nieuwOpgezocht(w) {
  const v = wacht('Claude zoekt de fles op…', 'Whiskybase, Distiller, Difford\'s Guide en meer. Meestal een halve minuut.');
  let info = null;
  try { info = await Wn.ai.zoekOp(w); }
  catch (e) { if (!v.weg) { v.close('fout'); toast(e.message || String(e), 5000); } return nieuw(w, {}); }
  if (v.weg) return;
  v.close();
  if (!info.gevonden) toast('Claude vond deze fles niet zeker terug. Kijk de gegevens na.', 4500);
  const gevonden = info.drank || {};
  const samen = Object.assign({}, w, Object.fromEntries(Object.entries(gevonden).filter(([, x]) => x != null && x !== '' && !(Array.isArray(x) && !x.length))));
  delete info.drank;
  nieuw(samen, { info: info.gevonden ? info : null });
}

// ---------------------------------------------------------------- gegevens (nieuw of bewerken)
function gegevensHtml(w, isNieuw) {
  return `
    <label class="f">Naam<input class="in" name="naam" value="${esc(w.naam || '')}" placeholder="Bv. Lagavulin 16, Hendrick's"></label>
    <label class="f">Merk of distilleerderij<input class="in" name="merk" value="${esc(w.merk || '')}" placeholder="Bv. Lagavulin, Bols"></label>
    <div class="grid2"><label class="f">Soort<select class="in" name="soort">${Wn.SOORTEN.map(k => `<option value="${esc(k.id)}"${k.id === (w.soort || 'anders') ? ' selected' : ''}>${k.naam}</option>`).join('')}</select></label>
      <label class="f">Leeftijd (jaar)<input class="in" name="leeftijd" inputmode="numeric" value="${esc(w.leeftijd || '')}" placeholder="bv. 12"></label></div>
    <div class="grid2"><label class="f">Land<input class="in" name="land" value="${esc(w.land || '')}" placeholder="Schotland"></label>
      <label class="f">Streek<input class="in" name="regio" value="${esc(w.regio || '')}" placeholder="Islay"></label></div>
    <label class="f">Vat of finish<input class="in" name="vat" value="${esc(w.vat || '')}" placeholder="Bv. sherry cask, port finish"></label>
    <div class="grid2"><label class="f">Alcohol %<input class="in" name="alcohol" inputmode="decimal" value="${alcoholVeld(w.alcohol)}"></label>
      <label class="f">Prijs €<input class="in" name="prijs" inputmode="decimal" value="${esc(w.prijs || '')}"></label></div>
    <label class="f">Gekocht bij<input class="in" name="winkel" value="${esc(w.winkel || '')}" placeholder="Bv. Gall & Gall, taxfree Schiphol"></label>
    ${isNieuw ? doelHtml(isNieuw) : ''}`;
}
/** Bij een nieuwe fles: in de kast, nu proeven of op de verlanglijst, en meteen opzoeken. */
function doelHtml(isNieuw) {
  return `<div class="sub2">Wat doe je ermee?</div>
      <div class="seg k" id="doel">${[['kast', '🍾 In de kast'], ['proef', '🥃 Nu proeven'], ['wil', '♡ Verlanglijst']].map(([v, t], i) => `<button type="button" data-d="${v}" class="${i === 0 ? 'on' : ''}">${t}</button>`).join('')}</div><input type="hidden" name="doel" value="kast">
      <label class="f" id="aant">Aantal flessen<input class="in" name="aantal" inputmode="numeric" value="1"></label>
      ${Wn.ai.klaar() && !isNieuw.info ? `<label class="check pick on" style="margin-top:6px"><input type="checkbox" name="zoek" checked hidden><span class="box">${icon('check')}</span><span class="t">Opzoeken bij Whiskybase en co (± 5 cent)</span></label>` : ''}`;
}
const alcoholVeld = a => a != null ? esc(String(a).replace('.', ',')) : '';
function leesGegevens(f) {
  const w = Wn.schoonDrank({ naam: f.naam, merk: f.merk, soort: f.soort, land: f.land, regio: f.regio, leeftijd: f.leeftijd, vat: f.vat, alcohol: f.alcohol });
  w.prijs = String(f.prijs || '').trim().replace('.', ',').slice(0, 12);
  w.winkel = String(f.winkel || '').trim().slice(0, 80);
  return w;
}
function koppelVorm(el) {
  el.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d) { $$('#doel button', el).forEach(b => b.classList.toggle('on', b === d)); $('[name=doel]', el).value = d.dataset.d; $('#aant', el).hidden = d.dataset.d !== 'kast'; }
    const c = e.target.closest('label.check');
    if (c) { e.preventDefault(); const i = $('input', c); i.checked = !i.checked; c.classList.toggle('on', i.checked); }
  });
}

async function nieuw(w, opts) {
  opts = opts || {};
  const s = sheet('Nieuwe fles', fotoVoorbeeld(opts.foto) + gegevensHtml(w, { info: opts.info }),
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() && !f.merk.trim() ? 'Vul een naam of merk in.' : '' }], { focus: !w.naam });
  koppelVorm(s.el);
  const r = await s.done;
  if (r.value !== 'ok') return;
  const g = leesGegevens(r.form), doel = r.form.doel;
  const aantal = Math.max(1, parseInt(r.form.aantal, 10) || 1);
  // Staat hij er al?
  const al = data.dranken.find(x => Wn.zelfde(x, g));
  const keuze = al ? await staatErAl(al) : 'nieuw';
  if (keuze === 'al') return naarBestaande(al, doel, aantal, opts);
  if (keuze === 'nieuw') return nieuweFles(g, r.form, aantal, opts);
}
const fotoVoorbeeld = foto => foto ? `<img src="${esc(foto)}" alt="" style="width:100%;max-height:200px;object-fit:contain;border-radius:12px;background:#0f1118;margin-bottom:6px">` : '';
/** Vraag of het dezelfde fles is. Geeft 'al' (naar die fles), 'nieuw' (toch apart) of null. */
async function staatErAl(al) {
  const keuze = await sheet('Staat er al in', `<div style="font-size:17px"><b>${titel(al)}</b>${anderMerk(al) ? ' van ' + esc(al.merk) : ''} staat al in je drankkast.</div>`,
    [{ label: 'Toch apart', value: 'nieuw', kind: 'q' }, { label: 'Naar die fles', value: 'al' }]).done;
  return keuze.value;
}
/** De fles stond er al: aantal, verlanglijst, foto en info bij die fles zetten en hem openen. */
async function naarBestaande(al, doel, aantal, opts) {
  if (doel === 'kast') al.kast = Object.assign({ vulling: 100 }, al.kast, { aantal: ((al.kast || {}).aantal || 0) + aantal });
  if (doel === 'wil') al.wil = true;
  if (opts.foto && !al.foto) { al.foto = D.uid(); await fotos.put(al.foto, opts.foto); }
  if (opts.info && !al.info) al.info = opts.info;
  al.t = Date.now(); bewaar(true);
  return toonDrank(al.id, doel === 'proef');
}
/** Hoeveel flessen er in de kast komen: het aantal, bij nu proeven één (al open), op de verlanglijst geen. */
const KAST_AANTAL = new Map([['kast', aantal => aantal], ['proef', () => 1]]);
async function nieuweFles(g, form, aantal, opts) {
  const doel = form.doel, n = KAST_AANTAL.get(doel);
  const nw = Object.assign(g, { id: D.uid(), t: Date.now(), door: door(), kast: { aantal: n ? n(aantal) : 0, vulling: doel === 'proef' ? 90 : 100 }, wil: doel === 'wil' });
  if (opts.foto) { nw.foto = D.uid(); await fotos.put(nw.foto, opts.foto); }
  if (opts.info) { nw.info = opts.info; vulAan(nw, opts.info); }
  data.dranken.push(nw);
  bewaar(true);
  toonDrank(nw.id, doel === 'proef');
  if (form.zoek) zoekOp(nw.id);
}
const leeg = v => v == null || v === '';
/** Lege velden aanvullen met wat online gevonden is (nooit iets overschrijven dat er al staat). */
function vulAan(w, info) {
  const g = info.drank || {};
  ['merk', 'land', 'regio', 'alcohol', 'leeftijd', 'vat'].forEach(k => { if (leeg(w[k]) && !leeg(g[k])) w[k] = g[k]; });
  if ((!w.soort || w.soort === 'anders') && g.soort && g.soort !== 'anders') w.soort = g.soort;
  delete info.drank;
}
async function bewerk(w) {
  const s = sheet('Gegevens', gegevensHtml(w, false) + `<div class="btns" style="margin-top:8px"><button class="btn q" type="button" data-foto="1">${icon('camera')}${w.foto ? 'Andere foto' : 'Foto erbij'}</button></div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() && !f.merk.trim() ? 'Vul een naam of merk in.' : '' }]);
  s.el.addEventListener('click', async e => {
    if (!e.target.closest('[data-foto]')) return;
    const f = await pickFoto(false);
    if (!f) return;
    const oud = w.foto; w.foto = D.uid(); await fotos.put(w.foto, f.klein); if (oud) fotos.del(oud).catch(() => {});
    w.t = Date.now(); bewaar(true); toast('Foto vervangen.');
  });
  const r = await s.done;
  if (r.value !== 'ok') return render();
  const g = leesGegevens(r.form), ander = Wn.N(g.naam + g.merk + g.leeftijd) !== Wn.N(w.naam + w.merk + w.leeftijd);
  Object.assign(w, g, { t: Date.now() });
  bewaar();
  if (ander && w.info && Wn.ai.klaar() && await bevestig('De naam of leeftijd is veranderd. Opnieuw opzoeken (± 5 cent)?', 'Opzoeken')) zoekOp(w.id);
}

// ---------------------------------------------------------------- opzoeken (op de achtergrond, je kunt verder)
async function zoekOp(id) {
  const w = drank(id);
  if (!w || bezig.has(id)) return;
  if (!Wn.ai.klaar()) { if (await Wn.ai.instellen()) render(); return; }
  bezig.add(id); render();
  try {
    const info = await Wn.ai.zoekOp(w);
    const nu = drank(id);
    if (!nu) return;
    delete info.zoekopdrachten;
    vulAan(nu, info);
    nu.info = info; nu.t = Date.now();
    bezig.delete(id); bewaar();
    toast(gevondenTekst(info), 3500);
  } catch (e) {
    bezig.delete(id); render();
    toast(e.message || String(e), 5000);
  }
}

function gevondenTekst(info) {
  if (!info.gevonden) return 'Niet zeker gevonden. Klopt de naam?';
  const n = info.ratings.length;
  return n ? `Gevonden: ${n} ${n === 1 ? 'rating' : 'ratings'}.` : 'Gevonden, maar zonder ratings.';
}

// ---------------------------------------------------------------- beoordelen
function beoordeel(w) {
  return window.W2Kelder.beoordeel(w, {
    Wn, veld: 'drank', data: () => data, ik, mijnNaam, bewaar, wacht, doe: 'drank', ding: 'fles',
    profiel: (w, p) => profielVelden(w.soort, p),
    bijLabel: 'Hoe gedronken', bijVoorbeeld: 'Bv. puur, met een druppel water, in een negroni',
    vertelVoorbeeld: 'Vertel wat je proeft, bv. veel rook en zilt, zoete vanille, lange warme afdronk, een dikke acht'
  });
}

// ---------------------------------------------------------------- kast
async function kastBlad(w) {
  const k = w.kast || {};
  const r = await sheet('In de kast', `
    <label class="f">Aantal flessen<input class="in" name="aantal" inputmode="numeric" value="${k.aantal || 0}"></label>
    <label class="f">Plek<input class="in" name="plek" list="plekken" value="${esc(k.plek || '')}" placeholder="Drankkast, bar, vriezer…"></label><datalist id="plekken">${Wn.PLEKKEN.map(p => `<option value="${p}">`).join('')}</datalist>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  w.kast = Object.assign({ vulling: 100 }, k, { aantal: Math.max(0, Math.min(999, parseInt(r.form.aantal, 10) || 0)), plek: r.form.plek.trim().slice(0, 40) });
  w.t = Date.now(); bewaar();
}
function tel(w, d) {
  w.kast = Object.assign({ aantal: 0, vulling: 100 }, w.kast);
  const voor = w.kast.aantal || 0;
  w.kast.aantal = Math.max(0, voor + d);
  // fles op (−1): de volgende is nog dicht; erbij (+1) verandert de open fles niet
  if (d < 0 && voor > 0) w.kast.vulling = 100;
  w.t = Date.now(); bewaar();
  if (voor > 0 && !w.kast.aantal) opVoorstel(w, 'Laatste fles is op');
  else if (!voor && w.kast.aantal) W2Stroom.tochNietLeeg(window.Samen, { tekst: lijstNaam(w) }, D.date.today());
}
function vulling(w, v) {
  w.kast = Object.assign({ aantal: 1 }, w.kast, { vulling: v });
  w.t = Date.now(); bewaar();
  if (v <= 10 && w.kast.aantal <= 1) opVoorstel(w, 'Bijna op');
}
/** (Bijna) op: vanzelf als voorstel naar de boodschappenlijst (Nodig of Niet nodig kies je daar). */
function opVoorstel(w, reden) {
  const stand = ((D.get('voorraad', null) || {}).inst || {}).opLijst;
  if (W2Stroom.isLeeg(window.Samen, { tekst: lijstNaam(w), reden, van: 'drank' }, stand, D.date.today())) toast(`🛒 ${reden}: staat als voorstel op de boodschappenlijst`, 3500);
}
/** Naam voor op de boodschappenlijst: merk erbij als het niet in de naam staat, en de leeftijd. */
function lijstNaam(w) {
  const merk = w.merk && !Wn.N(w.naam).includes(Wn.N(w.merk)) ? w.merk : '';
  const leeftijd = w.leeftijd && !new RegExp('\\b' + w.leeftijd + '\\b').test(w.naam || '') ? ' ' + w.leeftijd + ' jaar' : '';
  return [merk, w.naam || ''].filter(Boolean).join(' ') + leeftijd;
}
async function opDeLijst(w) {
  const B = window.Boodschappen, lists = B ? B.lists() : [];
  if (!lists.length) return toast('Er is nog geen boodschappenlijst in Samen. Maak er een in Samen.', 4000);
  try { await Samen.start(); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'verbinding'); }
  const naam = lijstNaam(w);
  const out = B.addLines(lists[0].id, [naam], 'Drankkast');
  toast(out.added ? `${naam} staat op ${lists[0].naam}.` : 'Stond al op de lijst.');
}

// ---------------------------------------------------------------- navigatie en tikken
function toonDrank(id, beoordelen) {
  openId = id; render(); scrollTo(0, 0);
  if (beoordelen) setTimeout(() => { const w = drank(id); if (w) beoordeel(w); }, 150);
}
window.UIback = () => { if (openId) { openId = null; render(); return true; } return false; };
$('#back').addEventListener('click', e => { if (openId) { e.preventDefault(); openId = null; render(); } });
$('#fab').onclick = () => viaFoto();
const AI_TEKST = 'Claude leest het etiket, zoekt de fles op bij Whiskybase en co, en begrijpt wat je inspreekt bij het proeven.';
$('#inst').onclick = () => window.W2Kelder.instellingen('Drankkast', '<div class="muted small">Alles wat geen wijn of bier is: whisky, rum, gin, wodka, cognac, tequila, jenever, likeur, bitter en aperitief, sake. Wijn staat in de Wijnkelder, bier in Bierkeuze en de Voorraadkast.</div>\n    ', { Wn, aiTekst: AI_TEKST, render });
/** Per waarde van act: wat er gebeurt. Wat in Wijnkelder en Drankkast hetzelfde is komt uit W2Kelder.knoppen. Geeft [waarde] terug om te stoppen. */
const KNOP = Object.assign(window.W2Kelder.knoppen({
  Wn, aiTekst: AI_TEKST, render, viaFoto, viaNaam, beoordeel, zoekOp, tel, bewaar, bewerk, titel, S,
  data: () => data, lijst: 'dranken', veld: 'drank', fotos, sluit() { openId = null; }
}), {
  schenk({ w }) { return [beoordeel(w)]; },
  kast({ w }) { return [kastBlad(w)]; },
  lijst({ w }) { return [opDeLijst(w)]; }
});

app.addEventListener('click', async e => {
  const row = e.target.closest('[data-w]');
  if (row) return toonDrank(row.dataset.w);
  const l = e.target.closest('[data-l]');
  if (l) { lijst = l.dataset.l; D.set('drank-lijst', lijst); return render(); }
  const kk = e.target.closest('[data-k]');
  if (kk) { soort = soort === kk.dataset.k ? '' : kk.dataset.k; return render(); }
  const w = openId && drank(openId);
  const vv = e.target.closest('#vulling [data-v]');
  if (vv && w) return vulling(w, +vv.dataset.v);
  return window.W2Kelder.klikFles(e, w, KNOP);
});
app.addEventListener('input', e => {
  if (e.target.id !== 'q') return;
  q = e.target.value;
  $('#lijst').innerHTML = lijstHtml(Wn.filter(data.dranken, { lijst: lijst === 'alle' ? '' : lijst, soort, q, sort }, data.beoord, ik()));
  hydrate();
});
app.addEventListener('change', e => { if (e.target.id === 'sort') { sort = e.target.value; D.set('drank-sort', sort); render(); } });

// ---------------------------------------------------------------- start
if (verhuisIk()) D.set(KEY, data);
const start = location.hash.slice(1);
if (start === 'foto') setTimeout(viaFoto, 200);
render();
koppelDeel();
