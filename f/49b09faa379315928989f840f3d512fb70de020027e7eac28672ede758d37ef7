// weekmenu: de aanbiedingen (PrijsProfeet, folderz). Uit pagina.js; wordt ervóór geladen.
/* global $, D, P, aanb, aanbGeldig, bouwPool, data, drawIdeeen, esc, icon, ideeenMet, pool, render, save,
   sheet, toast, today, weekDays, weekNr -- namen uit pagina.js */
/* exported drawAanb, haalAanb, zelfAanb */
const FOLDERZ = 'https://www.folderz.nl/winkels/vomar/folders-aanbiedingen';
// ---------------------------------------------------------------- Aanbiedingen
function drawAanb() {
  const a = data.aanb, kan = W2.page.available();
  $('#a-ververs').innerHTML = `${icon('refresh')}${kan ? 'Ophalen' : 'Folder openen'}`;
  if (!a || !a.items || !a.items.length) { geenAanb(kan); return; }
  $('#a-kop').innerHTML = aanbKop(a);
  const pp = $('#a-pp'); if (pp) pp.onclick = e => { e.preventDefault(); W2.openLink('https://www.prijsprofeet.nl'); };
  const items = P.aanbiedingen(a.items).sort((x, y) => (y.eten - x.eten) || (x.pagina || 0) - (y.pagina || 0));
  $('#a-lijst').innerHTML = items.map(aanbRij).join('');
  $('#a-lijst').onclick = e => {
    const r = e.target.closest('[data-ai]'); if (!r) return;
    const it = items[+r.dataset.ai]; if (!it.eten) return;
    ideeenMet(it);
  };
}

/** Nog geen aanbiedingen: uitleg, en wat er de vorige keer misging. */
function geenAanb(kan) {
  const fout = D.get('weekmenu-aanb-fout', '');
  $('#a-kop').innerHTML = `<b>Nog geen aanbiedingen</b><div class="muted small">${kan ? 'Tik op Ophalen voor de Vomar-aanbiedingen van deze week.' : 'Ophalen kan in de app op je telefoon; daarna zie je ze hier ook (via Samen). Of vul ze zelf in.'}</div>${fout ? `<div class="muted small" style="margin-top:6px;word-break:break-word">Vorige poging: ${esc(fout)}</div>` : ''}`;
  $('#a-lijst').innerHTML = '';
}
const kortDag = s => D.date.nice(s, { day: 'numeric', month: 'short' });
/** "22 nov – 28 nov", "t/m 28 nov" of ''. */
function aanbPeriode(a) {
  if (a.van && a.tot) return `${kortDag(a.van)} – ${kortDag(a.tot)}`;
  return a.tot ? 't/m ' + kortDag(a.tot) : '';
}
const AANB_VIA = { prijsprofeet: 'Aanbiedingen via <a href="#" id="a-pp">PrijsProfeet</a>', folderz: 'Uit de folder via folderz.nl', vomar: 'Uit de folder via folderz.nl' };
/** Hoeveel er om mee te koken is (of dat ze verlopen zijn) en wanneer ze opgehaald zijn. */
function aanbStand(a) {
  const stand = aanbGeldig() ? `${aanb.filter(x => x.eten).length} om mee te koken, van ${a.items.length} aanbiedingen` : '⚠️ Deze aanbiedingen zijn verlopen. Haal de nieuwe op.';
  return stand + (a.at ? ' · opgehaald ' + esc(new Date(a.at).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })) : '');
}
/** De kop boven de aanbiedingen: van wie, welke week, hoe lang, en waar ze vandaan komen. */
function aanbKop(a) {
  const per = aanbPeriode(a), via = AANB_VIA[a.bron] || '';
  return `<b>${a.bron === 'zelf' ? 'Zelf ingevuld' : 'Vomar'}${a.week ? ' · week ' + a.week : ''}${per ? ' · ' + esc(per) : ''}</b>
    <div class="muted small">${aanbStand(a)}</div>${via ? `<div class="muted small">${via}</div>` : ''}`;
}
const eur = v => '€' + v.toFixed(2).replace('.', ',');
/** Eén aanbieding: actie, met hoeveel recepten je ermee kunt koken, en de prijs. */
function aanbRij(it, i) {
  const n = it.eten ? pool.filter(o => it.termen.some(t => o.termen.includes(t))).length : 0;
  return `<div class="aitem${it.eten ? '' : ' niet'}" data-ai="${i}"><div class="grow"><b>${esc(it.n)}</b><div class="muted small">${it.actie ? `<em class="tag">${esc(it.actie)}</em> · ` : ''}${it.eten ? `${n} recept${n === 1 ? '' : 'en'} met ${esc(it.termen.map(t => P.TERM[t].naam).join(', '))}` : 'geen kookproduct'}</div></div>${aanbPrijs(it)}</div>`;
}
const aanbPrijs = it => (it.p ? `<span class="p">${it.was && it.was > it.p ? `<s class="muted small" style="font-weight:400">${eur(it.was)}</s> ` : ''}${eur(it.p)}</span>` : '');

let haalBezig = false;
const PP = 'https://www.prijsprofeet.nl/api/v1/products/promotional/all?retailer=vomar&page_size=100&page=';

/** Bron 1: PrijsProfeet (alle Vomar-aanbiedingen van de week, ± 180, met actie en van-prijs). */
async function viaPrijsProfeet() {
  const paginas = [];
  for (let pg = 1; pg <= 4; pg++) {
    const j = await ppPagina(pg);
    paginas.push(j);
    if (!j.products || !j.products.length || pg * 100 >= (+j.total || 0)) break;
  }
  const u = P.prijsProfeet(paginas, today());
  if (!u.items.length) throw new Error('PrijsProfeet: geen Vomar-aanbiedingen voor vandaag');
  return { bron: 'prijsprofeet', week: u.tot ? weekNr(u.tot) : u.van ? weekNr(u.van) : null, van: u.van, tot: u.tot, items: u.items };
}

/** Eén pagina aanbiedingen van PrijsProfeet (100 per keer), of een Error. */
async function ppPagina(pg) {
  const r = await W2.page.get(PP + pg);
  if (!r.status || r.status >= 400) throw new Error('PrijsProfeet: ' + P.watKwamTerug(r));
  try { return JSON.parse(r.body); } catch (e) { throw new Error('PrijsProfeet: geen gegevens (' + P.watKwamTerug(r) + ')'); }
}
const fout400 = r => !r.status || r.status >= 400;
/** De folders achter de links (verlopen folders en lege pagina's niet). */
async function folderPaginas(links, folders) {
  for (const u of links) {
    const p = await W2.page.get(u);
    if (fout400(p)) continue;
    const f = P.folder(p.body, new Date().getFullYear());
    if (f.tot && D.date.days(f.tot) < 0) continue;      // verlopen folder
    if (f.items.length) folders.push(f);
  }
}
/** Alle producten uit de folders, elk één keer. */
function folderItems(gebruik) {
  const alle = [], seen = new Set();
  gebruik.forEach(f => f.items.forEach(it => { const k = P.N(it.n); if (!seen.has(k)) { seen.add(k); alle.push(it); } }));
  return alle;
}
/** Bron 2: de folder op folderz.nl (alleen de grote producten per pagina). */
async function viaFolderz() {
  const lijst = await W2.page.get(FOLDERZ);
  if (fout400(lijst)) throw new Error('folderz.nl: ' + P.watKwamTerug(lijst));
  const links = P.folderLinks(lijst.body).slice(0, 3);
  const folders = [];
  // Soms staan de producten al op de winkelpagina zelf.
  const eigen = P.folder(lijst.body, new Date().getFullYear());
  if (eigen.items.length) folders.push(eigen);
  await folderPaginas(links, folders);
  if (!folders.length) throw new Error('folderz.nl: geen folder gevonden (' + P.watKwamTerug(lijst) + (links.length ? ', ' + links.length + ' links' : '') + ')');
  // Wat nu geldt eerst; de folder van volgende week alleen als er niets anders is.
  const nu = folders.filter(f => !f.van || D.date.days(f.van) <= 0);
  const gebruik = nu.length ? nu : folders;
  const kop = gebruik.find(f => f.week) || gebruik[0];
  return { bron: 'folderz', week: kop.week, van: kop.van, tot: kop.tot, items: folderItems(gebruik) };
}

async function haalAanb(stil) {
  if (haalBezig) return;
  if (!W2.page.available()) { if (!stil) W2.openLink('https://www.vomar.nl/aanbiedingen'); return; }
  haalBezig = true;
  const fouten = [];
  try {
    if (!stil) toast('Vomar-aanbiedingen ophalen…', 60000);
    const a = await eersteBron(fouten);
    if (!a) throw new Error('geen bron');
    data.aanb = Object.assign(a, { at: Date.now() });
    D.set('weekmenu-aanb-fout', '');
    save(); bouwPool(); render(); drawAanb(); drawIdeeen();
    if (!stil) toast(`${aanb.filter(x => x.eten).length} aanbiedingen om mee te koken ✓`, 3000);
  } catch (e) {
    D.set('weekmenu-aanb-fout', fouten.join(' · '));
    if (!stil) await ophalenMislukt(fouten);
  } finally { haalBezig = false; D.set('weekmenu-aanb-poging', Date.now()); }
}

/** De eerste bron die aanbiedingen geeft (PrijsProfeet, anders folderz.nl); fouten gaan in de lijst. */
async function eersteBron(fouten) {
  for (const bron of [viaPrijsProfeet, viaFolderz]) {
    try { return await bron(); } catch (e) { fouten.push(e.message || String(e)); }
  }
  return null;
}
/** Ophalen lukte niet: laten zien wat er terugkwam, met kopiëren, de folder of zelf invullen. */
async function ophalenMislukt(fouten) {
  toast('');
  const r = await sheet('Ophalen lukte niet', `<div class="muted">De aanbiedingen van de Vomar konden niet worden opgehaald. Je kunt de folder openen en ze zelf invullen.</div>
        <div class="card"><div class="muted small">Wat er terugkwam (stuur dit gerust door):</div><div class="small" style="word-break:break-word">${fouten.map(esc).join('<br>')}</div></div>`,
  [{ label: 'Kopiëren', value: 'kopie', kind: 'q' }, { label: 'Folder openen', value: 'web', kind: 'q' }, { label: 'Zelf invullen', value: 'zelf' }]).done;
  if (r.value === 'kopie') { try { await navigator.clipboard.writeText('Weekmenu aanbiedingen: ' + fouten.join(' | ')); toast('Gekopieerd'); } catch (x) { toast('Kopiëren lukte niet'); } }
  if (r.value === 'web') W2.openLink('https://www.vomar.nl/aanbiedingen');
  if (r.value === 'zelf') zelfAanb();
}
async function zelfAanb() {
  const huidig = data.aanb && data.aanb.items ? data.aanb.items.map(i => i.n + (i.p ? ' ' + i.p.toFixed(2).replace('.', ',') : '')).join('\n') : '';
  const r = await sheet('Aanbiedingen invullen', `
    <div class="muted small">Eén product per regel, prijs mag erachter. Bv. "Rundergehakt 7,99" of "Spruitjes". Plakken uit de Vomar-app kan ook.</div>
    <textarea class="in" name="t" rows="9" placeholder="Rundergehakt 7,99&#10;Hollandse spruiten 0,99&#10;Zalmfilet">${esc(huidig)}</textarea>
    <label class="f">Geldig t/m<input class="in" type="date" name="tot" value="${esc((data.aanb && data.aanb.tot) || weekDays(0)[5])}"></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  const items = P.eigenLijst(r.form.t);
  data.aanb = items.length ? { bron: 'zelf', week: null, van: today(), tot: r.form.tot || '', items, at: Date.now() } : null;
  save(); bouwPool(); render(); drawAanb(); drawIdeeen();
}
