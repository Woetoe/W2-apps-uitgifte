// wijn: het script van de pagina (stond eerder in index.html).
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, Wn = Wijn;
$('#back').innerHTML = icon('back');
$('#inst').innerHTML = icon('gear');
$('#fab').innerHTML = icon('plus');
D.recent('wijn');

const KEY = 'wijn';
const fotos = D.idb('w2-wijn-foto');
let data = Object.assign({ wijnen: [], beoord: [] }, D.get(KEY, null) || {});
let lijst = D.get('wijn-lijst', 'alle'), sort = D.get('wijn-sort', 'score'), kleur = '', q = '', openId = null, deel = null;
const bezig = new Set();   // wijnen die nu opgezocht worden
const app = $('#app');
const nuJaar = () => new Date().getFullYear();

// ---------------------------------------------------------------- wie ben ik (per persoon een eigen beoordeling)
const S = () => window.Samen && Samen.cfg ? Samen : null;
const { ik, mijnNaam, naamVan, verhuisIk } = window.W2Kelder.samen({ veld: 'wijn', data: () => data });

// ---------------------------------------------------------------- opslaan en delen
function bewaar(zonderTekenen) {
  D.set(KEY, data);
  if (deel) deel.push();
  if (!zonderTekenen) render();
}
const wijn = id => data.wijnen.find(w => w.id === id);
const beoordVan = id => data.beoord.filter(b => b.wijn === id).sort((a, b) => (a.wie === ik() ? -1 : 0) - (b.wie === ik() ? -1 : 0) || (b.t || 0) - (a.t || 0));
const mijnBeoord = id => data.beoord.find(b => b.wijn === id && b.wie === ik());
const door = () => (S() && Samen.cfg.me ? Samen.cfg.me.id : '');

function koppelDeel() {
  if (deel || !window.W2Deel) return;
  deel = W2Deel.koppel(window.W2Kelder.deelConfig({
    kind: 'wijn', lijst: 'wijnen', veld: 'wijn', fotoId: 'wn-', data: () => data, fotos, hydrate,
    na() { if (openId && !wijn(openId)) openId = null; D.set(KEY, data); render(); }
  }));
  W2Deel.badge();
}

// ---------------------------------------------------------------- kleine stukjes html
function glas(kl) {
  const c = (Wn.KLEUR[kl] || Wn.KLEUR.rood).kl;
  return `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M13 7h14c0 7 1 13-7 15-8-2-7-8-7-15z" fill="${c}"/><path d="M13 7h14" stroke="#ffffff55" stroke-width="1.5"/><path d="M20 22v10M14 33h12" stroke="#d8d8e0" stroke-width="2" stroke-linecap="round"/></svg>`;
}
const fotoImg = (w, cls) => w.foto ? `<img class="${cls || ''}" data-ph="${esc(w.foto)}" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">` : '';
async function hydrate() {
  for (const img of $$('img[data-ph]')) { const v = await fotos.get(img.dataset.ph).catch(() => null); if (v) img.src = v; else if (img.classList.contains('foto')) img.remove(); }
}
const titel = w => esc(w.naam || 'Wijn') + (w.jaargang ? ' ' + esc(w.jaargang) : '');
const waar = w => [w.regio, w.land].filter(Boolean).join(', ');
const sc = s => s == null ? '' : '★ ' + Wn.komma(s);
function beste(w) {
  const r = ((w.info || {}).ratings || []).slice().sort((a, b) => (b.bron === 'Vivino') - (a.bron === 'Vivino') || (Wn.naarVijf(b) || 0) - (Wn.naarVijf(a) || 0))[0];
  return r ? `${r.bron} ${r.score}${r.schaal === 5 ? '' : '/' + r.schaal}` : '';
}

// ---------------------------------------------------------------- tekenen: lijst
function render() {
  if (openId && wijn(openId)) return renderWijn(wijn(openId));
  openId = null;
  $('#titel').textContent = 'Wijnkelder';
  $('#fab').hidden = false;
  const st = Wn.stats(data.wijnen, data.beoord, ik());
  const drinken = Wn.nuDrinken(data.wijnen, nuJaar()).filter(x => x.st === 'over' || x.st === 'laatste');
  const n = l => Wn.filter(data.wijnen, { lijst: l }, data.beoord, ik()).length;
  const ok = Wn.ai.klaar();
  const items = Wn.filter(data.wijnen, { lijst: lijst === 'alle' ? '' : lijst, kleur, q, sort }, data.beoord, ik());
  const kleurenAanwezig = Wn.KLEUREN.filter(k => data.wijnen.some(w => w.kleur === k.id));
  app.innerHTML = `
    ${toevoegKaart(ok)}
    ${data.wijnen.length ? statHtml(st) : ''}
    ${window.TVUitslag ? TVUitslag.kaart(D, 'wijn', esc) : ''}
    ${drinken.length ? `<div class="card acc"><h3>⏳ Op tijd opdrinken</h3><div class="list">${drinken.map(x => `<div class="row" data-w="${esc(x.w.id)}"><div class="ico glas">${glas(x.w.kleur)}</div><div class="grow"><b>${titel(x.w)}</b><span class="sub">${esc(x.tekst)} · ${x.w.kelder.aantal} in de kelder</span></div></div>`).join('')}</div></div>` : ''}
    <div class="seg" id="lijsten">${[['alle', 'Alle'], ['geproefd', 'Geproefd'], ['kelder', 'Kelder'], ['wil', 'Verlanglijst']].map(([id, t]) => lijstKnop(id, t, n)).join('')}</div>
    ${data.wijnen.length ? zoekBalk() : ''}
    ${kleurenAanwezig.length > 1 ? `<div class="chips" id="kleuren">${kleurenAanwezig.map(k => `<button type="button" class="chip${k.id === kleur ? ' on' : ''}" data-k="${esc(k.id)}"><i style="background:${k.kl}"></i>${k.naam}</button>`).join('')}</div>` : ''}
    <section class="list" id="lijst">${lijstHtml(items)}</section>`;
  hydrate();
}
function toevoegKaart(ok) {
  return `<div class="card add"><div class="kop"><span class="big">🍷</span><div class="grow"><b>Wijn toevoegen</b><span>${ok ? 'Maak een foto van het etiket of zoek op naam. Claude zoekt de beschrijving en de ratings van Vivino en co erbij.' : 'Maak een foto van het etiket of vul hem zelf in. Zet Claude aan om ook de beschrijving en ratings van Vivino en co op te zoeken.'}</span></div></div>
      <div class="btns"><button class="btn" type="button" data-a="foto">${icon('camera')}Etiket</button><button class="btn q" type="button" data-a="naam">${icon('search')}Op naam</button></div>
      ${ok ? '' : `<button class="lnk" type="button" data-a="claude">Claude aanzetten</button>`}</div>`;
}
/** Regel met cijfers: geproefd, gemiddeld, in de kelder, favoriete druif en land. */
function statHtml(st) {
  return `<div class="stat">${st.geproefd ? `<span><b>${st.geproefd}</b> geproefd${st.gem != null ? ` · gemiddeld <b>${sc(st.gem)}</b>` : ''}</span>` : ''}${st.kelder ? `<span><b>${st.kelder}</b> ${st.kelder === 1 ? 'fles' : 'flessen'} in de kelder</span>` : ''}${st.druif ? `<span>favoriete druif <b>${esc(st.druif.naam)}</b> (${Wn.komma(st.druif.score)})</span>` : ''}${st.land ? `<span>favoriete land <b>${esc(st.land.naam)}</b> (${Wn.komma(st.land.score)})</span>` : ''}</div>`;
}
const lijstKnop = (id, t, n) => `<button type="button" data-l="${id}" class="${id === lijst ? 'on' : ''}">${t}${id !== 'alle' && n(id) ? ` <span class="muted">${n(id)}</span>` : ''}</button>`;
const zoekBalk = () => `<div class="zoekbalk"><input class="in" id="q" type="search" placeholder="Zoeken op naam, druif, land…" autocomplete="off" value="${esc(q)}"><select class="in" id="sort">${[['score', 'Hoogste score'], ['mijn', 'Mijn score'], ['online', 'Beste online'], ['nieuw', 'Nieuwste'], ['naam', 'Naam'], ['jaar', 'Jaargang']].map(([v, t]) => `<option value="${v}"${v === sort ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
function lijstHtml(items) {
  if (!data.wijnen.length) return `<div class="empty"><b>Nog geen wijnen</b>Drink je een lekkere wijn? Maak een foto van het etiket. Je geeft hem je eigen sterren (geur, smaak, balans, afdronk) en ziet wat Vivino, Wine-Searcher en critici ervan vinden.</div>`;
  if (!items.length) return `<div class="muted" style="text-align:center;padding:20px">Niets gevonden${q ? ` voor "${esc(q)}"` : ''}.</div>`;
  return items.map(rijHtml).join('');
}
const andereProducent = w => w.producent && w.producent !== w.naam;
/** Eén wijn in de lijst: glas of foto, naam, wijnhuis en herkomst, en rechts de score, online rating en flessen. */
function rijHtml(w) {
  const mijn = Wn.score(mijnBeoord(w.id)), s = mijn != null ? mijn : Wn.gemiddeld(beoordVan(w.id));
  const sub = [andereProducent(w) ? esc(w.producent) : '', esc(waar(w))].filter(Boolean).join(' · ');
  return `<div class="row" data-w="${esc(w.id)}"><div class="ico glas">${w.foto ? fotoImg(w) : glas(w.kleur)}</div><div class="grow"><b>${titel(w)}</b>${sub ? `<span class="sub">${sub}</span>` : ''}</div>
      <div class="end">${rijEind(w, s)}</div></div>`;
}
function rijEind(w, s) {
  const on = beste(w), k = (w.kelder || {}).aantal || 0;
  return `${s != null ? `<span class="sc">${sc(s)}</span>` : `<span class="sc leeg">${w.wil ? '♡ wil ik' : 'nog niet geproefd'}</span>`}${on ? `<small>${esc(on)}</small>` : ''}${k ? `<small>🍾 ${k}</small>` : ''}`;
}

// ---------------------------------------------------------------- tekenen: één wijn
function balk(label, v, max) { return `<div class="fbar"><span>${esc(label)}</span><span class="b"><i style="width:${Math.round((v || 0) / (max || 5) * 100)}%"></i></span><span>${v == null ? '–' : Wn.komma(v, v % 1 ? 1 : 0)}</span></div>`; }
function profielHtml(p, ander, kl) {
  return Wn.PROFIEL.filter(x => p[x.id] != null || (ander && ander[x.id] != null)).filter(x => !x.rood || kl === 'rood' || kl === 'versterkt' || p[x.id] != null)
    .map(x => `<div class="prof"><span>${x.l}</span><span class="sl">${ander && ander[x.id] != null ? `<i class="ander" style="left:${(ander[x.id] - 1) * 25}%" title="online"></i>` : ''}${p[x.id] != null ? `<i style="left:${(p[x.id] - 1) * 25}%"></i>` : ''}</span><span class="r">${x.r}</span></div>`).join('');
}
const aromaPills = a => (a || []).length ? `<div class="meta">${a.map(x => `<span class="pill">${esc(Wn.AROMA[x] || x)}</span>`).join('')}</div>` : '';
const datumNl = d => d ? D.date.nice(d, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/** Bovenkaart van een wijn: foto, naam, producent, kleur, alcohol, prijs, herkomst en druiven. */
/** Kleur van het etiketje: donkere wijnkleuren worden lichter, anders zijn ze op de donkere achtergrond niet te lezen. */
const pilKleur = kl => kl.kl === '#6b2a1a' || kl.kl === '#9b1d3d' ? '#ff8fa8' : kl.kl;
function heroPills(w, kl) {
  return `<span class="pill" style="color:${pilKleur(kl)}">● ${kl.naam}</span>${w.alcohol ? `<span class="pill">${Wn.komma(w.alcohol, w.alcohol % 1 ? 1 : 0)}%</span>` : ''}${w.prijs ? `<span class="pill">€ ${esc(w.prijs)}</span>` : ''}${w.wil ? '<span class="pill acc">♡ verlanglijst</span>' : ''}`;
}
function wijnHero(w, kl) {
  return `<div class="card hero">${fotoImg(w, 'foto')}
      <div><h2>${titel(w)}</h2>${andereProducent(w) ? `<div class="prod">${esc(w.producent)}</div>` : ''}</div>
      <div class="meta">${heroPills(w, kl)}</div>
      ${waar(w) ? `<div class="muted">📍 ${esc(waar(w))}</div>` : ''}
      ${(w.druiven || []).length ? `<div class="muted">🍇 ${esc(w.druiven.join(', '))}</div>` : ''}
      ${w.winkel ? `<div class="muted small">Gekocht bij ${esc(w.winkel)}</div>` : ''}
    </div>`;
}
/** Drinkvenster als tekst: "vanaf 2024 tot 2030", "vanaf 2024", "tot 2030". */
const venster = (vanaf, tot) => (vanaf ? 'vanaf ' + vanaf : '') + (vanaf && tot ? ' ' : '') + (tot ? 'tot ' + tot : '');
/** Kaart Kelder: aantal flessen, plek, drinkvenster en knoppen. */
function kelderKaart(k) {
  return `<div class="card"><h3>Kelder</h3>
      <div class="kel"><div class="grow"><b>${k.aantal || 0} ${k.aantal === 1 ? 'fles' : 'flessen'}</b><div class="muted small">${[k.plek, k.vanaf || k.tot ? 'drinken ' + venster(k.vanaf, k.tot) : ''].filter(Boolean).map(esc).join(' · ') || 'Tik op Kelder om plek en drinkvenster in te vullen'}</div></div>
        <div class="n"><button type="button" data-a="min" aria-label="Eén minder">−</button><b>${k.aantal || 0}</b><button type="button" data-a="plus" aria-label="Eén meer">+</button></div></div>
      <div class="btns" style="margin-top:10px">${k.aantal ? `<button class="btn" type="button" data-a="open">🍷 Fles open</button>` : ''}<button class="btn q" type="button" data-a="kelder">Kelder</button></div></div>`;
}
function renderWijn(w) {
  $('#titel').textContent = w.naam || 'Wijn';
  $('#fab').hidden = true;
  const bs = beoordVan(w.id), mijn = mijnBeoord(w.id), k = w.kelder || {};
  const kl = Wn.KLEUR[w.kleur] || Wn.KLEUR.rood;
  const beoHtml = bs.map(b => beoordelingHtml(b, w)).join('');
  app.innerHTML = `
    ${wijnHero(w, kl)}
    <div class="card"><h3>Beoordelingen</h3>${beoHtml || '<div class="muted small" style="margin-bottom:8px">Nog niemand heeft hem beoordeeld.</div>'}
      ${mijn ? '' : `<button class="btn wide" type="button" data-a="beoordeel">${icon('star')}Beoordelen</button>`}</div>
    <div class="card" id="online">${onlineHtml(w)}</div>
    ${kelderKaart(k)}
    <div class="btns"><button class="btn q" type="button" data-a="wil">${w.wil ? '♥ Van verlanglijst' : '♡ Op verlanglijst'}</button><button class="btn q" type="button" data-a="bewerk">${icon('edit')}Gegevens</button><button class="btn danger" type="button" data-a="weg" aria-label="Verwijderen">${icon('trash')}</button></div>
    ${doorHtml(w)}`;
  hydrate();
}
function beoordelingHtml(b, w) {
  const s = Wn.score(b);
  return `<div class="beo"><div class="hd"><span class="wie">${esc(naamVan(b))}</span>${s != null ? `<span class="groot">${sc(s)}</span><span class="muted small">≈ ${Wn.punten(s)} pnt</span>` : ''}</div>
      ${Wn.FACTOREN.filter(f => (b.f || {})[f.id] != null).map(f => balk(f.naam, b.f[f.id])).join('')}
      ${profielHtml(b.p || {}, null, w.kleur)}${aromaPills(b.aromas)}
      ${b.notitie ? `<div class="tekst">“${esc(b.notitie)}”</div>` : ''}
      <div class="muted small">${[b.opnieuw ? Wn.OPNIEUW[b.opnieuw] : '', b.bij ? 'bij ' + esc(b.bij) : '', datumNl(b.datum)].filter(Boolean).join(' · ')}</div>
      ${b.wie === ik() ? `<button class="lnk" type="button" data-a="beoordeel">Aanpassen</button>` : ''}</div>`;
}
/** Wie de wijn toevoegde (als dat iemand anders in Samen is). */
function doorHtml(w) {
  const leden = w.door && S() && Samen.data.leden;
  if (!leden || !leden[w.door] || w.door === ik()) return '';
  return `<div class="muted small">Toegevoegd door ${esc(leden[w.door].naam)}.</div>`;
}
function onlineHtml(w) {
  const info = w.info, ok = Wn.ai.klaar();
  if (bezig.has(w.id)) return `<h3>Online</h3><div class="bezig"><span class="spin k"></span><span>Claude zoekt op Vivino, Wine-Searcher en bij critici… Dat duurt meestal een halve minuut. Je kunt gewoon verder.</span></div>`;
  if (!info) return `<h3>Online</h3><div class="muted small" style="margin-bottom:10px">Nog niet opgezocht. Claude zoekt de beschrijving, het smaakprofiel en de ratings van ${esc(Wn.SITES.split(',').slice(0, 4).join(','))} en anderen.</div>
    <button class="btn wide" type="button" data-a="${ok ? 'zoek' : 'claude'}">${icon('search')}${ok ? 'Opzoeken (± 5 cent)' : 'Claude aanzetten'}</button>`;
  return `<h3>Online</h3>
    ${!info.gevonden ? `<div class="warn">Claude vond deze wijn niet zeker terug. Klopt de naam? Pas hem aan bij Gegevens en zoek opnieuw.</div>` : ''}
    ${info.let_op ? `<div class="warn">⚠️ ${esc(info.let_op)}</div>` : ''}
    ${ratingsHtml(info)}
    ${info.beschrijving ? `<div class="tekst" style="margin:8px 0">${esc(info.beschrijving)}</div>` : ''}
    ${onlineSmaak(info, w)}
    ${verderHtml(info)}
    ${info.bronnen.length ? `<details style="margin-top:10px"><summary class="muted small">Bronnen (${info.bronnen.length})</summary><div class="bronnen">${info.bronnen.map((b, i) => `<button type="button" data-bron="${i}">${esc(b.titel)}</button>`).join('')}</div></details>` : ''}
    <div class="muted small" style="margin-top:8px">Opgezocht ${datumNl(new Date(info.t).toISOString().slice(0, 10))}${ok ? ` · <button class="lnk" type="button" data-a="zoek" style="padding:0">opnieuw</button>` : ''}</div>`;
}
const ratingSub = r => [r.aantal ? r.aantal + ' beoordelingen' : '', r.jaargang ? 'jaargang ' + r.jaargang : ''].filter(Boolean).map(esc).join(' · ') || '≈ ' + Wn.komma(Wn.naarVijf(r)) + ' sterren';
function ratingsHtml(info) {
  if (!info.ratings.length) return info.gevonden ? '<div class="muted small">Geen ratings gevonden die Claude echt kon nalopen.</div>' : '';
  return `<div class="rats">${info.ratings.map((r, i) => `<div class="rat" data-url="${i}"><div class="s">${esc(r.score)}<small> /${r.schaal}</small></div><div class="grow"><b>${esc(r.bron)}</b><span>${ratingSub(r)}</span></div>${icon('open')}</div>`).join('')}</div>`;
}
/** Smaakprofiel, aroma's en waar hij bij past, zoals online gevonden. */
function onlineSmaak(info, w) {
  const p = info.profiel || {};
  return `${Object.keys(p).length ? `<div class="sub2">Smaakprofiel</div>${profielHtml(p, null, w.kleur)}` : ''}
    ${(info.aromas || []).length ? `<div class="sub2">Aroma's</div>${aromaPills(info.aromas)}` : ''}
    ${(info.eten || []).length ? `<div class="sub2">Past bij</div><div class="tekst">${esc(info.eten.join(' · '))}</div>` : ''}`;
}
function verderHtml(info) {
  if (!(info.vanaf || info.tot || info.prijs)) return '';
  return `<div class="sub2">Verder</div><div class="tekst">${[info.vanaf || info.tot ? 'Op dronk ' + venster(info.vanaf, info.tot) : '', info.prijs ? 'Prijs ' + info.prijs : ''].filter(Boolean).map(esc).join(' · ')}</div>`;
}

// ---------------------------------------------------------------- foto
/** Foto kiezen en wachtblad: gedeeld met de Drankkast (wijn/kelder-ui.js). */
const pickFoto = window.W2Kelder.pickFoto, wacht = window.W2Kelder.wacht;

async function viaFoto() {
  const kies = await sheet('Foto van het etiket', `<div class="muted small">Zorg dat de naam en het jaartal leesbaar zijn.${Wn.ai.klaar() ? ' Claude leest het etiket (± 1 cent).' : ''}</div>`,
    [{ label: icon('image') + 'Galerij', value: 'gal', kind: 'q' }, { label: icon('camera') + 'Camera', value: 'cam' }]).done;
  if (!kies.value) return;
  const f = await pickFoto(kies.value === 'cam');
  if (!f) return;
  const w = Wn.ai.klaar() ? await etiketLezen(f) : {};
  delete w.isWijn; delete w.zeker;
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
  else if (w.isWijn === false) toast('Claude ziet geen wijnetiket op de foto. Vul hem zelf in, of probeer een andere foto.', 4500);
  else if (w.zeker != null && w.zeker < .5) toast('Claude twijfelt over het etiket. Kijk de gegevens even na.', 4000);
  return w;
}
async function viaNaam() {
  const ok = Wn.ai.klaar();
  const r = await sheet('Wijn zoeken op naam', `<label class="f">Naam (en jaartal)<input class="in" name="q" placeholder="Bv. Marqués de Riscal Reserva 2019" autocomplete="off"></label>
    <div class="muted small">${ok ? 'Claude zoekt hem op bij Vivino, Wine-Searcher en critici (± 5 cent, duurt een halve minuut).' : 'Claude staat nog niet aan, dus je vult de rest zelf in.'}</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: ok ? 'Zoeken' : 'Verder', value: 'ok', check: f => f.q.trim().length < 3 ? 'Typ de naam van de wijn.' : '' }], { focus: true }).done;
  if (r.value !== 'ok') return;
  const t = r.form.q.trim(), m = /\b(19|20)\d\d\b/.exec(t);
  const w = Wn.schoonWijn({ naam: t.replace(/\s*\b(19|20)\d\d\b\s*/, ' ').trim(), jaargang: m ? m[0] : '' });
  if (!ok) return nieuw(w, {});
  return nieuwOpgezocht(w);
}
/** Een nieuwe wijn eerst laten opzoeken; wat Claude vond vult de gegevens aan. */
async function nieuwOpgezocht(w) {
  const v = wacht('Claude zoekt de wijn op…', 'Vivino, Wine-Searcher, critici. Meestal een halve minuut.');
  let info = null;
  try { info = await Wn.ai.zoekOp(w); }
  catch (e) { if (!v.weg) { v.close('fout'); toast(e.message || String(e), 5000); } return nieuw(w, {}); }
  if (v.weg) return;
  v.close();
  if (!info.gevonden) toast('Claude vond deze wijn niet zeker terug. Kijk de gegevens na.', 4500);
  const gevonden = info.wijn || {};
  const samen = Object.assign({}, w, Object.fromEntries(Object.entries(gevonden).filter(([, x]) => x != null && x !== '' && !(Array.isArray(x) && !x.length))));
  delete info.wijn;
  nieuw(samen, { info: info.gevonden ? info : null });
}

// ---------------------------------------------------------------- gegevens (nieuw of bewerken)
function gegevensHtml(w, isNieuw) {
  return `
    <label class="f">Naam<input class="in" name="naam" value="${esc(w.naam || '')}" placeholder="Bv. Reserva, Château Musar"></label>
    <label class="f">Wijnhuis<input class="in" name="producent" value="${esc(w.producent || '')}" placeholder="Bv. Marqués de Riscal"></label>
    <div class="grid2"><label class="f">Jaargang<input class="in" name="jaargang" inputmode="numeric" value="${esc(w.jaargang || '')}" placeholder="2019 of NV"></label>
      <label class="f">Soort<select class="in" name="kleur">${Wn.KLEUREN.map(k => `<option value="${esc(k.id)}"${k.id === (w.kleur || 'rood') ? ' selected' : ''}>${k.naam}</option>`).join('')}</select></label></div>
    <div class="grid2"><label class="f">Land<input class="in" name="land" value="${esc(w.land || '')}" placeholder="Spanje"></label>
      <label class="f">Streek<input class="in" name="regio" value="${esc(w.regio || '')}" placeholder="Rioja"></label></div>
    <label class="f">Druiven<input class="in" name="druiven" value="${esc((w.druiven || []).join(', '))}" placeholder="Tempranillo, Graciano"></label>
    <div class="grid2"><label class="f">Alcohol %<input class="in" name="alcohol" inputmode="decimal" value="${alcoholVeld(w.alcohol)}"></label>
      <label class="f">Prijs €<input class="in" name="prijs" inputmode="decimal" value="${esc(w.prijs || '')}"></label></div>
    <label class="f">Gekocht bij<input class="in" name="winkel" value="${esc(w.winkel || '')}" placeholder="Bv. Gall & Gall, restaurant De Kas"></label>
    ${isNieuw ? doelHtml(isNieuw) : ''}`;
}
/** Bij een nieuwe wijn: nu proeven, in de kelder of op de verlanglijst, en meteen opzoeken. */
function doelHtml(isNieuw) {
  return `<div class="sub2">Wat doe je ermee?</div>
      <div class="seg k" id="doel">${[['proef', '🍷 Nu proeven'], ['kelder', '🍾 In de kelder'], ['wil', '♡ Verlanglijst']].map(([v, t], i) => `<button type="button" data-d="${v}" class="${i === 0 ? 'on' : ''}">${t}</button>`).join('')}</div><input type="hidden" name="doel" value="proef">
      <label class="f" id="aant" hidden>Aantal flessen<input class="in" name="aantal" inputmode="numeric" value="1"></label>
      ${Wn.ai.klaar() && !isNieuw.info ? `<label class="check pick on" style="margin-top:6px"><input type="checkbox" name="zoek" checked hidden><span class="box">${icon('check')}</span><span class="t">Opzoeken bij Vivino en co (± 5 cent)</span></label>` : ''}`;
}
const alcoholVeld = a => a != null ? esc(String(a).replace('.', ',')) : '';
function leesGegevens(f) {
  const w = Wn.schoonWijn({ naam: f.naam, producent: f.producent, jaargang: f.jaargang, kleur: f.kleur, land: f.land, regio: f.regio, druiven: f.druiven, alcohol: f.alcohol });
  w.prijs = String(f.prijs || '').trim().replace('.', ',').slice(0, 12);
  w.winkel = String(f.winkel || '').trim().slice(0, 80);
  return w;
}
function koppelVorm(el) {
  el.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d) { $$('#doel button', el).forEach(b => b.classList.toggle('on', b === d)); $('[name=doel]', el).value = d.dataset.d; $('#aant', el).hidden = d.dataset.d !== 'kelder'; }
    const c = e.target.closest('label.check');
    if (c) { e.preventDefault(); const i = $('input', c); i.checked = !i.checked; c.classList.toggle('on', i.checked); }
  });
}

async function nieuw(w, opts) {
  opts = opts || {};
  const s = sheet('Nieuwe wijn', fotoVoorbeeld(opts.foto) + gegevensHtml(w, { info: opts.info }),
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() && !f.producent.trim() ? 'Vul een naam of wijnhuis in.' : '' }], { focus: !w.naam });
  koppelVorm(s.el);
  const r = await s.done;
  if (r.value !== 'ok') return;
  const g = leesGegevens(r.form), doel = r.form.doel;
  // Staat hij er al?
  const al = data.wijnen.find(x => Wn.zelfde(x, g));
  const keuze = al ? await staatErAl(al) : 'nieuw';
  if (keuze === 'al') return naarBestaande(al, doel, r.form, opts);
  if (keuze === 'nieuw') return nieuweWijn(g, r.form, opts);
}
const fotoVoorbeeld = foto => foto ? `<img src="${esc(foto)}" alt="" style="width:100%;max-height:200px;object-fit:contain;border-radius:12px;background:#0f1118;margin-bottom:6px">` : '';
/** Vraag of het dezelfde wijn is. Geeft 'al' (naar die wijn), 'nieuw' (toch apart) of null. */
async function staatErAl(al) {
  const keuze = await sheet('Staat er al in', `<div style="font-size:17px"><b>${titel(al)}</b>${al.producent ? ' van ' + esc(al.producent) : ''} staat al in je wijnkelder.</div>`,
    [{ label: 'Toch apart', value: 'nieuw', kind: 'q' }, { label: 'Naar die wijn', value: 'al' }]).done;
  return keuze.value;
}
async function nieuweWijn(g, form, opts) {
  const doel = form.doel;
  const nw = Object.assign(g, { id: D.uid(), t: Date.now(), door: door(), kelder: { aantal: doel === 'kelder' ? aantalUit(form) : 0 }, wil: doel === 'wil' });
  if (opts.foto) { nw.foto = D.uid(); await fotos.put(nw.foto, opts.foto); }
  if (opts.info) { nw.info = opts.info; vulAan(nw, opts.info); }
  data.wijnen.push(nw);
  bewaar(true);
  toonWijn(nw.id, doel === 'proef');
  if (form.zoek) zoekOp(nw.id);
}
const aantalUit = f => Math.max(1, parseInt(f.aantal, 10) || 1);
/** De wijn stond er al: aantal, verlanglijst, foto en info bij die wijn zetten en hem openen. */
async function naarBestaande(al, doel, form, opts) {
  if (doel === 'kelder') al.kelder = Object.assign({}, al.kelder, { aantal: ((al.kelder || {}).aantal || 0) + aantalUit(form) });
  if (doel === 'wil') al.wil = true;
  if (opts.foto && !al.foto) { al.foto = D.uid(); await fotos.put(al.foto, opts.foto); }
  if (opts.info && !al.info) al.info = opts.info;
  al.t = Date.now(); bewaar(true);
  return toonWijn(al.id, doel === 'proef');
}
const leeg = v => v == null || v === '';
/** Lege velden aanvullen met wat online gevonden is (nooit iets overschrijven dat er al staat). */
function vulAan(w, info) {
  const g = info.wijn || {};
  ['producent', 'land', 'regio', 'alcohol'].forEach(k => { if (leeg(w[k]) && !leeg(g[k])) w[k] = g[k]; });
  if (!(w.druiven || []).length && (g.druiven || []).length) w.druiven = g.druiven;
  if (!w.jaargang && g.jaargang) w.jaargang = g.jaargang;
  if (info.vanaf || info.tot) w.kelder = vensterErbij(w.kelder, info);
  delete info.wijn;
}
/** Drinkvenster van online in de kelder zetten, als je het zelf nog niet invulde. */
function vensterErbij(k, info) {
  const oud = k || {};
  return Object.assign({ aantal: 0 }, k, { vanaf: oud.vanaf || info.vanaf || '', tot: oud.tot || info.tot || '' });
}
async function bewerk(w) {
  const s = sheet('Gegevens', gegevensHtml(w, false) + `<div class="btns" style="margin-top:8px"><button class="btn q" type="button" data-foto="1">${icon('camera')}${w.foto ? 'Andere foto' : 'Foto erbij'}</button></div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() && !f.producent.trim() ? 'Vul een naam of wijnhuis in.' : '' }]);
  s.el.addEventListener('click', async e => {
    if (!e.target.closest('[data-foto]')) return;
    const f = await pickFoto(false);
    if (!f) return;
    const oud = w.foto; w.foto = D.uid(); await fotos.put(w.foto, f.klein); if (oud) fotos.del(oud).catch(() => {});
    w.t = Date.now(); bewaar(true); toast('Foto vervangen.');
  });
  const r = await s.done;
  if (r.value !== 'ok') return render();
  const g = leesGegevens(r.form), ander = Wn.N(g.naam + g.producent + g.jaargang) !== Wn.N(w.naam + w.producent + w.jaargang);
  Object.assign(w, g, { t: Date.now() });
  bewaar();
  if (ander && w.info && Wn.ai.klaar() && await bevestig('De naam of jaargang is veranderd. Opnieuw opzoeken (± 5 cent)?', 'Opzoeken')) zoekOp(w.id);
}

// ---------------------------------------------------------------- opzoeken (op de achtergrond, je kunt verder)
async function zoekOp(id) {
  const w = wijn(id);
  if (!w || bezig.has(id)) return;
  if (!Wn.ai.klaar()) { if (await Wn.ai.instellen()) render(); return; }
  bezig.add(id); render();
  try {
    const info = await Wn.ai.zoekOp(w);
    const nu = wijn(id);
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
    Wn, veld: 'wijn', data: () => data, ik, mijnNaam, bewaar, wacht, doe: 'wijn', ding: 'wijn',
    profiel: (w, p) => Wn.PROFIEL.filter(x => !x.rood || w.kleur === 'rood' || w.kleur === 'versterkt' || p[x.id] != null),
    bijLabel: 'Gedronken bij', bijVoorbeeld: 'Bv. lamsrack, verjaardag Marieke',
    vertelVoorbeeld: 'Vertel wat je proeft, bv. mooie neus van kersen, wat stroef, lange afdronk, een dikke acht'
  });
}

// ---------------------------------------------------------------- kelder
async function kelderBlad(w) {
  const k = w.kelder || {};
  const r = await sheet('Kelder', `
    <label class="f">Aantal flessen<input class="in" name="aantal" inputmode="numeric" value="${k.aantal || 0}"></label>
    <label class="f">Plek<input class="in" name="plek" list="plekken" value="${esc(k.plek || '')}" placeholder="Wijnrek, kelder…"></label><datalist id="plekken">${Wn.PLEKKEN.map(p => `<option value="${p}">`).join('')}</datalist>
    <div class="grid2"><label class="f">Drinken vanaf<input class="in" name="vanaf" inputmode="numeric" value="${esc(k.vanaf || '')}" placeholder="${nuJaar()}"></label>
      <label class="f">Drinken tot<input class="in" name="tot" inputmode="numeric" value="${esc(k.tot || '')}" placeholder="${nuJaar() + 5}"></label></div>
    ${onlineVenster(w.info)}`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  w.kelder = { aantal: Math.max(0, Math.min(999, parseInt(r.form.aantal, 10) || 0)), plek: r.form.plek.trim().slice(0, 40), vanaf: Wn.jaar(r.form.vanaf) || '', tot: Wn.jaar(r.form.tot) || '' };
  w.t = Date.now(); bewaar();
}
function onlineVenster(info) {
  if (!info || !(info.vanaf || info.tot)) return '';
  return `<div class="muted small">Online: op dronk ${info.vanaf ? 'vanaf ' + info.vanaf : ''} ${info.tot ? 'tot ' + info.tot : ''}.</div>`;
}
/** Laatste fles op: als voorstel naar de boodschappenlijst; toch weer een fles erbij: het voorstel weer weg. */
function leegOfNiet(w, voor, na) {
  const x = { tekst: [w.producent && !Wn.N(w.naam).includes(Wn.N(w.producent)) ? w.producent : '', w.naam].filter(Boolean).join(' '), van: 'wijn' }, stand = ((D.get('voorraad', null) || {}).inst || {}).opLijst;
  if (voor > 0 && !na) { if (W2Stroom.isLeeg(window.Samen, x, stand, D.date.today())) toast('🛒 Laatste fles op: staat als voorstel op de boodschappenlijst', 3500); }
  else if (!voor && na > 0) W2Stroom.tochNietLeeg(window.Samen, x, D.date.today());
}
function tel(w, d) {
  w.kelder = Object.assign({ aantal: 0 }, w.kelder);
  const voor = w.kelder.aantal || 0;
  w.kelder.aantal = Math.max(0, voor + d);
  w.t = Date.now(); bewaar(); leegOfNiet(w, voor, w.kelder.aantal);
}

// ---------------------------------------------------------------- navigatie en tikken
function toonWijn(id, beoordelen) {
  openId = id; render(); scrollTo(0, 0);
  if (beoordelen) setTimeout(() => { const w = wijn(id); if (w) beoordeel(w); }, 150);
}
window.UIback = () => { if (openId) { openId = null; render(); return true; } return false; };
$('#back').addEventListener('click', e => { if (openId) { e.preventDefault(); openId = null; render(); } });
$('#fab').onclick = () => viaFoto();
const AI_TEKST = 'Claude leest het etiket, zoekt de wijn op bij Vivino en co, en begrijpt wat je inspreekt bij het proeven.';
$('#inst').onclick = () => window.W2Kelder.instellingen('Wijnkelder', '', { Wn, aiTekst: AI_TEKST, render });
/** Per waarde van act: wat er gebeurt. Wat in Wijnkelder en Drankkast hetzelfde is komt uit W2Kelder.knoppen. Geeft [waarde] terug om te stoppen. */
const KNOP = Object.assign(window.W2Kelder.knoppen({
  Wn, aiTekst: AI_TEKST, render, viaFoto, viaNaam, beoordeel, zoekOp, tel, bewaar, bewerk, titel, S,
  data: () => data, lijst: 'wijnen', veld: 'wijn', fotos, sluit() { openId = null; }
}), {
  open({ w }) { tel(w, -1); return [beoordeel(w)]; },
  kelder({ w }) { return [kelderBlad(w)]; }
});

app.addEventListener('click', async e => {
  const row = e.target.closest('[data-w]');
  if (row) return toonWijn(row.dataset.w);
  const l = e.target.closest('[data-l]');
  if (l) { lijst = l.dataset.l; D.set('wijn-lijst', lijst); return render(); }
  const kk = e.target.closest('[data-k]');
  if (kk) { kleur = kleur === kk.dataset.k ? '' : kk.dataset.k; return render(); }
  const w = openId && wijn(openId);
  return window.W2Kelder.klikFles(e, w, KNOP);
});
app.addEventListener('input', e => {
  if (e.target.id !== 'q') return;
  q = e.target.value;
  $('#lijst').innerHTML = lijstHtml(Wn.filter(data.wijnen, { lijst: lijst === 'alle' ? '' : lijst, kleur, q, sort }, data.beoord, ik()));
  hydrate();
});
app.addEventListener('change', e => { if (e.target.id === 'sort') { sort = e.target.value; D.set('wijn-sort', sort); render(); } });

// ---------------------------------------------------------------- start
if (verhuisIk()) D.set(KEY, data);
const start = location.hash.slice(1);
if (start === 'foto') setTimeout(viaFoto, 200);
render();
koppelDeel();
