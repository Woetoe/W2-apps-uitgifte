// bier: foto's en advies via Claude, feedback en de smaakscoring (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, BB, BC, BD, bewerkBier, cfg, ctx, D, data, directVoorIedereen, ervId, esc, HEX, ied, iedereen,
   isBeheerder, kandidaten, KENM, kennisKaart, kennisNu, meedoen, mijnWinkel, naarAdvies, nu, pickFoto, publiceer, render,
   renderKast, S, save, saveNu, sheet, stuurIedereen, sub, TESSA, toast, VK, voegToe, zetGerecht -- namen uit de andere scripts van deze pagina */
/* exported bierErbij, feedback, gerechtFoto, kaartFotoClaude, renderScoring */
/** Claude aan? Zo niet: uitleg en meteen kunnen aanzetten. */
async function claudeAan(wat) {
  if (window.W2AI && W2AI.klaar()) return true;
  if (!window.W2AI) { toast('Claude is hier niet beschikbaar.'); return false; }
  const r = await sheet('Claude aanzetten', `<div class="muted">${esc(wat)} gaat via Claude. Zet hem eenmalig aan met de code van Wouter (of een eigen sleutel).</div>`,
    [{ label: 'Later', value: null, kind: 'q' }, { label: 'Aanzetten', value: 'ok' }]).done;
  if (r.value === 'ok') await W2AI.instellen();
  return W2AI.klaar();
}
/** Wachtscherm terwijl Claude bezig is; geeft {klaar(), weg} terug. */
function bezigMet(tekst, foto) {
  const w = sheet(null, `<div style="display:flex;gap:12px;align-items:center">${foto ? `<img src="${esc(foto)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px">` : '<span style="font-size:34px">🎤</span>'}<div><b>${esc(tekst)}</b><div class="muted small">Dit duurt meestal 5 tot 20 seconden.</div></div></div>`, [{ label: 'Stoppen', value: null, kind: 'q' }]);
  const st = { weg: false, klaar: () => { if (!st.weg) w.close('ok'); } };
  w.done.then(() => { st.weg = true; });
  return st;
}
/** Claude iets vragen met het wachtscherm erbij. Geeft {uit}, of null bij een fout (met melding) of als je stopte. */
async function metWachten(tekst, foto, vraag) {
  const w = bezigMet(tekst, foto);
  let uit;
  try { uit = await vraag(); }
  catch (e) { if (!w.weg) { w.klaar(); toast(e.message || String(e), 5000); } return null; }
  if (w.weg) return null;
  w.klaar();
  return { uit };
}
/** Recept-link plakken: het recept ophalen zoals in Recepten (alleen in de app) en naam + ingrediënten lezen.
    Ook: een recept kiezen uit Recepten, of de tekst van een recept plakken (zo kan het ook in de webversie). */
async function receptLink() {
  const kan = !!(window.W2 && W2.page && W2.page.available());
  const recepten = await mijnRecepten();
  let plak = '';
  if (kan) { try { plak = WebRecept.findUrl(await navigator.clipboard.readText()); } catch (e) { /* geen toegang tot het klembord: dan zelf plakken */ } }
  const s = sheet('Recept-link', `${kan ? `<label class="f">Link naar het recept<input class="in" name="url" inputmode="url" placeholder="https://…" value="${esc(plak)}"></label>
    <div class="muted small">Bijvoorbeeld van Allerhande, Jumbo of Leukerecepten. De app leest de naam en de ingrediënten en zoekt er een bier bij.</div>`
    : `<div class="notice">Een recept van een website ophalen kan alleen in de app op je telefoon${W2 && W2.inApp ? ' (met de nieuwste versie: Instellingen › Updates)' : ''}. Tip: zet het recept eerst in <b>Recepten</b> (in de app met de link), dan kies je het hier. Of plak de tekst van het recept.</div>`}
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
      ${recepten.length ? `<button class="btn q wide" type="button" data-kies="rec">📖 Kies uit je Recepten (${recepten.length})</button>` : ''}
      <button class="btn q wide" type="button" data-kies="tekst">📋 Tekst van het recept plakken</button></div>`,
  kan ? [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Ophalen', value: 'ok', check: f => WebRecept.findUrl(f.url) ? '' : 'Plak een link die begint met https://' }]
    : [{ label: 'Sluiten', value: null, kind: 'q' }]);
  s.el.addEventListener('click', e => { const k = e.target.closest('[data-kies]'); if (k) s.close(k.dataset.kies); });
  const r = await s.done;
  if (r.value === 'rec') return kiesRecept(recepten);
  if (r.value === 'tekst') return receptTekst();
  if (r.value === 'ok') return haalRecept(WebRecept.findUrl(r.form.url));
}
/** Het recept achter de link ophalen (W2.page.get, zoals Recepten) en naar de herkenning van het gerecht. */
async function haalRecept(url) {
  toast('Recept ophalen bij ' + (WebRecept.host(url) || 'de website') + '…', 45000);
  const res = await W2.page.get(url);
  toast('');
  const rec = S.receptUitPagina(res, url, WebRecept);
  if (!rec.ok) return receptMislukt(rec.fout);
  zetGerecht(rec.titel, rec.ing.join('. '));
  toast(`${rec.titel}: ${rec.ing.length} ingrediënten gelezen`, 3500);
}
async function receptMislukt(fout) {
  const r = await sheet('Recept niet opgehaald', `<div class="notice">${esc(fout)}</div>
    <div class="muted small" style="margin-top:8px">Plak de tekst van het recept (de naam en de ingrediënten), dan zoekt de app er toch een bier bij.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: '📋 Tekst plakken', value: 'tekst' }]).done;
  if (r.value === 'tekst') receptTekst();
}
/** Tekst van een recept plakken: eerste regel de naam, daaronder de ingrediënten. */
async function receptTekst() {
  const r = await sheet('Tekst van het recept', `<label class="f">Plak het recept<textarea class="in" name="tekst" rows="8" placeholder="Pasta met zalm&#10;200 g zalm&#10;200 ml room&#10;1 citroen"></textarea></label>
    <div class="muted small">De eerste regel is de naam van het gerecht, daaronder de ingrediënten.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bier zoeken', value: 'ok', check: f => S.receptUitTekst(f.tekst).titel ? '' : 'Plak eerst de tekst van het recept' }], { focus: true }).done;
  if (r.value !== 'ok') return;
  const rec = S.receptUitTekst(r.form.tekst);
  zetGerecht(rec.titel, rec.ing.join('. '));
}
/** Je recepten uit Recepten (alleen lezen), op naam. */
async function mijnRecepten() {
  try { return ((await D.idb('w2-recepten').all()) || []).filter(x => x && x.titel).sort((a, b) => a.titel.localeCompare(b.titel, 'nl')); } catch (e) { return []; }
}
async function kiesRecept(lijst) {
  const s = sheet('Kies een recept', `<input class="in" id="zoekrec" placeholder="Zoek in je recepten" autocomplete="off">
    <div class="list" id="recres" style="max-height:46vh;overflow:auto;gap:6px;margin-top:8px"></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }], { focus: true });
  const zoek = () => {
    const q = S.norm($('#zoekrec', s.el).value);
    $('#recres', s.el).innerHTML = lijst.map((x, i) => [x, i]).filter(([x]) => !q || S.norm(x.titel + ' ' + (x.ingr || []).join(' ')).includes(q)).slice(0, 40)
      .map(([x, i]) => `<div class="row" data-rec="${i}"><div class="ico">🍲</div><div class="grow"><b>${esc(x.titel)}</b><span class="sub">${(x.ingr || []).length} ingrediënten</span></div></div>`).join('') || '<div class="muted small">Niets gevonden.</div>';
  };
  $('#zoekrec', s.el).addEventListener('input', zoek);
  zoek();
  s.el.addEventListener('click', e => { const r = e.target.closest('[data-rec]'); if (r) s.close(+r.dataset.rec); });
  const r = await s.done;
  const rec = typeof r.value === 'number' ? lijst[r.value] : null;
  if (rec) zetGerecht(String(rec.titel).slice(0, 80), (rec.ingr || []).join('. '));
}

/** Foto van je gerecht → smaakprofiel. Heb jij (of Tessa) dit gerecht al eens bijgesteld, dan gaat dat voor. */
async function gerechtFoto() {
  if (!await claudeAan('Een foto van je gerecht laten lezen')) return;
  const foto = await pickFoto(true);
  if (!foto) return;
  const antw = await metWachten('Claude kijkt naar je gerecht…', foto,
    async () => BC.gerechtUit(await W2AI.tool({ tool: BC.gerechtTool(KENM), tekst: BC.gerechtVraag(), foto, max_tokens: 1024 }), KENM));
  if (!antw) return;
  const g = antw.uit;
  if (g.zeker < 0.3) return toast('Claude zag geen gerecht op de foto. Typ wat je eet.', 4000);
  gerechtVanFoto(g);
}
/** Het gerecht dat Claude zag instellen (met wat jij of Tessa eerder bijstelde) en naar het advies. */
function gerechtVanFoto(g) {
  const r = S.gerechtUitTekst(g.naam, BD.GERECHTEN), m = S.metGeleerd(data.geleerd, g.naam, r, ied());
  const vast = m.bron === 'zelf' || m.bron === 'tessa';
  Object.assign(nu, { tekst: g.naam, p: vast ? m.p : g.p, naam: g.naam, zeker: true, gevonden: r.gevonden, eigen: false, basis: m.basis || r.gevonden[0] || '',
    bron: vast ? m.bron : 'claude', bronN: m.n, bronWat: m.wat, bronMensen: m.mensen || 0, bronZelf: m.zelf || 0, bronTessa: !!m.tessa });
  saveNu(); render(); setTimeout(naarAdvies, 80);
}
/** Bierkaart via Claude: ook onbekende bieren krijgen een stijl en alcohol. */
async function kaartFotoClaude() {
  const foto = await pickFoto(true);
  if (!foto) return;
  const antw = await metWachten('Claude leest de kaart…', foto,
    () => W2AI.tool({ tool: BC.kaartTool(BD.STIJLEN.map(x => x.id)), tekst: BC.kaartVraag(), foto, max_tokens: 3000 }));
  if (!antw) return;
  const inp = antw.uit;
  const bieren = (inp.bieren || []).map(b => kaartBier(b)).filter(Boolean);
  const gerechten = inp.gerechten || [];
  const n = voegToe({ bieren, rest: gerechten.map(x => String(x).trim().slice(0, 80)).filter(Boolean) });
  toast(bieren.length ? `${n} bier${n === 1 ? '' : 'en'} van de kaart. Tik op een bier om het na te kijken.${gerechten.length ? ' De gerechten staan eronder.' : ''}` : 'Claude zag geen bier op de kaart.', 4000);
}
/** Alcoholpercentage van Claude: tussen 0 en 20, op één decimaal; anders null. */
const alcoholVan = a => a != null && +a >= 0 && +a <= 20 ? Math.round(+a * 10) / 10 : null;
/** Profiel van een bierstijl, met het alcoholpercentage als dat bekend is. */
function stijlProfiel(st, abv) {
  const prof = JSON.parse(JSON.stringify(st.p)); if (abv != null) prof.abv = abv;
  return S.bierP(prof);
}
/** Eén bier van de kaart zoals Claude het las → bier voor de kaart (of null). */
function kaartBier(b) {
  const naam = String(b.naam || '').trim().slice(0, 58);
  if (!naam) return null;
  const abv = alcoholVan(b.alcohol);
  const bekend = S.bierUitRegel(naam, BD.BIEREN, BD.STIJLEN);
  if (bekend && bekend.bron === 'bier') { if (abv != null) bekend.profiel.abv = abv; return Object.assign(bekend, { naam }); }
  const st = BD.STIJL[b.stijl] || (bekend && BD.STIJL[bekend.stijl]);
  if (!st) return null;
  return { naam, stijl: st.id, profiel: stijlProfiel(st, abv), bron: 'claude' };
}
/** Bier van een foto of ingesproken → controle → in de voorraad. Onbekend bier gaat als voorstel naar Tessa. */
function bierInfo(p) {
  const g = S.bierUitRegel(p.naam, BD.BIEREN, BD.STIJLEN);
  if (g && g.bron === 'bier') { if (p.alcohol != null) g.profiel.abv = p.alcohol; return { naam: g.naam, stijl: g.stijl, bierId: g.bierId, profiel: g.profiel }; }
  const st = BD.STIJL[p.bierstijl] || (g && BD.STIJL[g.stijl]);
  if (!st) return { naam: p.naam, stijl: '', profiel: null, nieuw: true };
  return { naam: p.naam, stijl: st.id, profiel: stijlProfiel(st, p.alcohol), nieuw: true };
}
/** Bier inspreken, of typen (iPhone, laptop: met de microfoon van het toetsenbord). null = geannuleerd. */
async function bierStem() {
  if (UI.spraak && UI.spraak.kan()) return UI.spraak.luister('Welk bier komt erbij? Bv. zes Duvel in de koelkast');
  const t = await sheet('Welk bier komt erbij?', `<div class="muted small">Typ het, of tik in het vak en dan op de 🎤 van je toetsenbord. Bv. "zes Duvel en een krat Hertog Jan in de koelkast".</div><textarea class="in" name="t" rows="3"></textarea>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verder', value: 'ok', check: f => f.t.trim() ? '' : 'Typ of spreek eerst iets in.' }], { focus: true }).done;
  if (t.value !== 'ok') return null;
  return { ok: true, tekst: t.form.t.trim() };
}
/** Aangevinkte bieren in de voorraad (onbekende stijl: eerst vragen). Geeft het aantal flesjes. */
async function inDeKast(rijen) {
  let n = 0;
  for (const r of rijen) {
    let b = r.b;
    if (!b.profiel) { b = await bewerkBier(Object.assign({}, b), true, `Welke stijl is "${b.naam}"?`); if (!b || !b.aantal) continue; b.nieuw = true; }
    const al = data.kast.find(k => S.norm(k.naam) === S.norm(b.naam));
    if (al) al.aantal = (al.aantal || 0) + b.aantal;
    else data.kast.push(Object.assign({ id: D.uid() }, b, { nieuw: undefined }));
    if (b.nieuw) stelBierVoor(Object.assign({}, b, { nieuw: true }));
    n += b.aantal;
  }
  return n;
}
/** Uitkomst van inspreken: de tekst, of '' (met een melding als er iets misging). */
function gesprokenTekst(r) {
  if (r && r.ok && r.tekst) return r.tekst;
  if (r && r.fout && r.fout !== 'geannuleerd') toast(r.fout, 3500);
  return '';
}
/** Bier inspreken en laten herkennen. st.w krijgt het wachtscherm. Geeft {res} of null. */
async function bierVanStem(st) {
  const tekst = gesprokenTekst(await bierStem());
  if (!tekst) return null;
  st.w = bezigMet('«' + tekst + '»');
  return { res: await VK.ai.herkenTekst(tekst + ' (het gaat om bier)') };
}
/** Foto van je bier laten herkennen. st.w krijgt het wachtscherm. Geeft {res} of null. */
async function bierVanFoto(st) {
  const foto = await pickFoto(true);
  if (!foto) return null;
  st.w = bezigMet('Claude kijkt naar je bier…', foto);
  return { res: await VK.ai.herken(foto, 'koelkast') };
}
/** Inspreken of foto, en wat Claude ervan maakt. Geeft {res}, of null als je stopte of er iets misging. */
async function bierHerkend(stem) {
  const st = { w: null };
  let uit;
  try { uit = await (stem ? bierVanStem(st) : bierVanFoto(st)); }
  catch (e) { if (st.w && !st.w.weg) st.w.klaar(); toast(e.message || String(e), 5000); return null; }
  if (!uit || st.w.weg) return null;
  st.w.klaar();
  return uit;
}
/** Eén herkend bier in het nakijkblad. */
function herkendRij(r) {
  return `<div class="row" data-r="${r.i}" style="${r.aan ? '' : 'opacity:.5'}"><div class="ico" data-aan>${r.aan ? '✅' : '⬜'}</div><div class="grow"><b>${esc(r.b.naam)}</b><span class="sub">${r.b.profiel ? esc(sub(r.b)) : 'stijl kies je straks'}${r.b.nieuw ? ' · nieuw voor de app' : ''}</span></div>
    <div class="n"><button type="button" data-d="-1">−</button><b>${r.b.aantal}</b><button type="button" data-d="1">+</button></div></div>`;
}
/** De herkende bieren nakijken: uitvinken, aantal aanpassen. Geeft true bij "In de voorraad". */
async function herkendNakijken(rijen, stem) {
  const s = sheet(stem ? '🎤 Ingesproken' : '📸 Op de foto', `<div class="muted small">Vink uit wat niet klopt; het aantal kun je aanpassen (met − naar 0 doet een bier niet mee).</div><div class="list kast" id="br">${rijen.map(herkendRij).join('')}</div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'In de voorraad', value: 'ok' }]);
  s.el.addEventListener('click', e => {
    const el = e.target.closest('[data-r]'); if (!el) return;
    const r = rijen[+el.dataset.r];
    if (e.target.closest('[data-d]')) { r.b.aantal = VK.stapHerkend(r.b.aantal, e.target.closest('[data-d]').dataset.d); r.aan = r.b.aantal > 0; }
    else { r.aan = !r.aan; if (r.aan && !r.b.aantal) r.b.aantal = 1; }
    el.outerHTML = herkendRij(r);
  });
  return (await s.done).value === 'ok';
}
async function bierErbij(stem) {
  if (!await claudeAan(stem ? 'Bier inspreken' : 'Een foto van je bier laten lezen')) return;
  const h = await bierHerkend(stem);
  if (!h) return;
  const res = h.res;
  const bieren = res.producten.filter(p => p.cat === 'bier');
  if (!bieren.length) return toast(res.producten.length ? 'Claude zag geen bier, wel ander eten en drinken. Dat zet je in de Voorraadkast.' : 'Claude zag geen bier.', 4500);
  const rijen = bieren.map((p, i) => ({ i, b: Object.assign(bierInfo(p), { aantal: p.aantal || 1 }), aan: p.zeker == null || p.zeker >= 0.35 }));
  if (!(await herkendNakijken(rijen, stem))) return;
  const n = await inDeKast(rijen.filter(x => x.aan && x.b.aantal > 0));
  save(); renderKast();
  if (n) toast(`${n} ${n === 1 ? 'bier' : 'bieren'} in de voorraad.`);
}
/** Bierprofiel als voorstel naar Tessa (nieuw bier, of jouw aanpassing). */
function stelBierVoor(b) {
  if (!b || !b.naam || !b.profiel) return;
  if (isBeheerder() && directVoorIedereen()) return publiceer(BB.besluit({ soort: 'bier', sleutel: BB.bierSleutel(b), t: Date.now(), naam: b.naam, stijl: b.stijl, bierId: b.bierId || '', profiel: BB.compact(b.profiel) }, true));
  stuurIedereen('p', BB.bierSleutel(b), BB.naarVoorstelBier(b));
}
/** Feedback: inspreken (of typen) → Claude maakt er een voorstel van → jij bevestigt → telt voor jou, en gaat naar Tessa. */
/** Feedback inspreken of typen. Geeft '' als je stopt. */
async function feedbackTekst(g) {
  if (UI.spraak && UI.spraak.kan()) return gesprokenTekst(await UI.spraak.luister('Wat vond je ervan? Bv. de Duvel was te bitter bij de zalm'));
  const r = await sheet('Feedback', `<div class="muted small">Wat vond je van het bier bij ${esc(g || 'je eten')}? Typ het, of tik in het vak en dan op de 🎤 van je toetsenbord om in te spreken.</div>
    <textarea class="in" name="t" rows="4" placeholder="Bv. de Duvel was te bitter bij de zalm, volgende keer iets zachters"></textarea>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verder', value: 'ok', check: f => f.t.trim() ? '' : 'Vertel eerst iets.' }], { focus: true }).done;
  if (r.value !== 'ok') return '';
  return r.form.t.trim();
}
/** Claude maakt van de tekst een voorstel (bier, oordeel, bijstellingen). Zonder Claude: alleen de notitie. null = weggetikt. */
async function feedbackVoorstel(tekst, g, bieren) {
  let fb = null;
  if (window.W2AI && W2AI.klaar()) {
    const w = bezigMet('«' + tekst + '»');
    try { fb = BC.feedbackUit(await W2AI.tool({ tool: BC.FEEDBACK_TOOL, tekst: BC.feedbackVraag(tekst, { gerecht: g, bieren }), model: 'claude-haiku-5-5', max_tokens: 1024, timeout: 30000 }), { gerecht: g, bieren }); }
    catch (e) { toast(e.message || String(e), 4000); }
    if (w.weg && fb) return null;
    w.klaar();
  }
  return fb || { bier: '', gerecht: g, oordeel: 0, gerechtD: {}, bierD: {}, notitie: tekst };
}
/** Het blad om het voorstel te controleren. */
function feedbackBlad(tekst, fb, g, bieren) {
  const naamVeld = f => f === 'i' ? 'intensiteit' : f;
  const delta = d => Object.entries(d).map(([k, v]) => `${naamVeld(k)} ${v > 0 ? '+' : '−'}${Math.abs(v)}`).join(', ');
  return sheet('Je feedback', `
    <div class="muted small">«${esc(tekst)}»</div>
    <label class="f">Over welk bier?<select class="in" name="bier"><option value="">(geen bier)</option>${[...new Set(bieren.concat(fb.bier ? [fb.bier] : []))].map(b => `<option${b === fb.bier ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label>
    <label class="f">Paste het?<select class="in" name="o"><option value="1"${fb.oordeel > 0 ? ' selected' : ''}>👍 Paste goed</option><option value="-1"${fb.oordeel < 0 ? ' selected' : ''}>👎 Paste niet</option><option value="0"${!fb.oordeel ? ' selected' : ''}>Geen oordeel</option></select></label>
    ${Object.keys(fb.gerechtD).length && nu.p ? `<label class="toggle"><span class="grow"><b>Gerecht bijstellen</b><span class="muted small">${esc(g)}: ${esc(delta(fb.gerechtD))}</span></span><input type="checkbox" name="gd" checked></label>` : ''}
    ${Object.keys(fb.bierD).length ? `<label class="toggle"><span class="grow"><b>Bier bijstellen</b><span class="muted small">${esc(delta(fb.bierD))}</span></span><input type="checkbox" name="bd" checked></label>` : ''}
    <label class="f">Voor ${TESSA} (bierkenner)<textarea class="in" name="n" rows="3">${esc(fb.notitie)}</textarea></label>
    <div class="muted small">Telt meteen voor jou. Voor iedereen pas als ${TESSA} het goedkeurt.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verwerken', value: 'ok' }]);
}
/** Wat je bevestigde verwerken: oordeel, bijgesteld gerecht of bier, notitie voor Tessa. */
function verwerkFeedback(f, fb, kand, g, modus) {
  const bier = f.bier, o = +f.o;
  const metOordeel = !!(bier && o);
  if (metOordeel) oordeelVanFeedback(f, kand, g);
  if (f.gd && nu.p) {
    nu.p = S.gerechtP(Object.assign({}, BC.bijgesteld(nu.p, fb.gerechtD), { ken: nu.p.ken }));
    nu.eigen = true;
    leerGerecht();
  }
  if (f.bd && bier) bierVanFeedback(fb, bier, modus);
  if (f.n.trim() && !metOordeel) stuurIedereen('n', D.uid(), BB.naarNotitie({ tekst: f.n.trim(), bier, gerecht: g }));
  save(); saveNu(); render();
  toast(`Verwerkt. Telt nu voor jou${meedoen() ? `; ${TESSA} beslist of het voor iedereen telt` : ''}.`, 4000);
}
/** 👍/👎 uit de feedback bewaren en naar Tessa sturen (met de notitie). */
function oordeelVanFeedback(f, kand, g) {
  const bier = f.bier, k = kand.find(x => x.naam === bier) || {};
  const c = ctx(), id = ervId(bier, c.sleutel);
  data.ervaring[id] = { id, bier, stijl: k.stijl || '', gerecht: c.sleutel, gerechtNaam: g, basis: c.basis, oordeel: +f.o, t: Date.now() };
  stuurOordeel(data.ervaring[id], f.n);
}
/** Bier bijstellen zoals de feedback zegt (thuis in de kast, anders op de kaart) en als voorstel naar Tessa. */
function bierVanFeedback(fb, bier, modus) {
  const doel = (modus === 'thuis' ? data.kast : nu.kaart.bieren).find(x => x.naam === bier);
  if (doel && doel.profiel) { doel.profiel = S.bierP(BC.bijgesteld(doel.profiel, fb.bierD)); doel.eigen = true; stelBierVoor(doel); }
}
async function feedback(modus) {
  const kand = kandidaten(modus === 'thuis' ? 'thuis' : 'rest');
  const bieren = [...new Set(kand.map(k => k.naam).concat(data.log.slice(-5).map(l => l.bier)))].slice(0, 30);
  const g = nu.naam || nu.tekst || '';
  const tekst = await feedbackTekst(g);
  if (!tekst) return;
  const fb = await feedbackVoorstel(tekst, g, bieren);
  if (!fb) return;
  const r = await feedbackBlad(tekst, fb, g, bieren).done;
  if (r.value !== 'ok') return;
  verwerkFeedback(r.form, fb, kand, g, modus);
}
/** 👍/👎 naar iedereen (als voorstel voor Tessa), met een notitie als die er is. Tessa zelf: meteen goedgekeurd. */
function stuurOordeel(e, notitie) {
  if (isBeheerder() && directVoorIedereen()) return publiceer(BB.besluit({ soort: 'e', sleutel: e.id, t: Date.now(), plus: e.oordeel > 0 ? 1 : 0, min: e.oordeel < 0 ? 1 : 0, bier: e.bier, stijl: e.stijl, gerecht: e.gerecht, gnaam: e.gerechtNaam, basis: e.basis }, true));
  const body = S.naarIedereenE(e);
  if (notitie && notitie.trim()) body.n = notitie.trim().slice(0, 300);
  stuurIedereen('e', e.id, body);
}
/** Aangepast gerechtprofiel onthouden en delen (zoals bij Aanpassen). */
function leerGerecht() {
  const auto = S.gerechtUitTekst(nu.tekst, BD.GERECHTEN);
  data.geleerd = S.leer(data.geleerd, nu.tekst, auto, nu.p);
  const sl = S.gerechtSleutel(nu.tekst), x = data.geleerd[sl];
  if (!x) return;
  if (isBeheerder() && directVoorIedereen()) publiceer(BB.besluit({ soort: 'g', sleutel: sl, t: Date.now(), d: S.naarIedereenG(x).d, kp: x.kenPlus || [], km: x.kenMin || [], basis: x.basis || '', tekst: x.tekst }, true));
  else stuurIedereen('g', sl, S.naarIedereenG(x));
}
function zeshoekSvg(c) {
  const R = 118, cx = 170, cy = 160, pos = s => [cx + R * Math.cos(HEX[s] * Math.PI / 180), cy + R * Math.sin(HEX[s] * Math.PI / 180)];
  let lines = '';
  S.SMAKEN.forEach((a, i) => S.SMAKEN.slice(i + 1).forEach(b => {
    const v = c.zeshoek[S.paar(a, b)] || 0, [x1, y1] = pos(a), [x2, y2] = pos(b);
    const kl = v > 0 ? '#8bc34a' : v < 0 ? '#e0533b' : '#666';
    lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${kl}" stroke-width="${1.5 + Math.abs(v) * 1.5}" ${v ? '' : 'stroke-dasharray="4 4"'} opacity=".9"/>`;
  }));
  const dots = S.SMAKEN.map(s => { const [x, y] = pos(s); const zelf = c.zeshoek[s + '|' + s]; return `<circle cx="${x}" cy="${y}" r="34" fill="${esc(S.SMAAK[s].kleur)}"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="17" fill="#fff">${S.SMAAK[s].naam}</text><text x="${x}" y="${y + 22}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" opacity=".85">${zelf > 0 ? '+' : ''}${String(zelf).replace('.', ',')}</text>`; }).join('');
  return `<svg class="hex" viewBox="0 0 340 320" aria-label="Smaakzeshoek">${lines}${dots}</svg>`;
}
function renderScoring() {
  const c = cfg();
  const tot = Object.values(c.max).reduce((a, b) => a + b, 0);
  const paren = [];
  S.SMAKEN.forEach((a, i) => S.SMAKEN.slice(i).forEach(b => paren.push(S.paar(a, b))));
  const pn = k => k.split('|').map(x => S.SMAAK[x].naam).join(' × ');
  const stp = (attr, v) => `<div class="stp"><button type="button" data-${attr}="-0.5">−</button><b class="${v > 0 ? 'pos' : v < 0 ? 'neg' : ''}">${v > 0 ? '+' : ''}${String(v).replace('.', ',')}</b><button type="button" data-${attr}="0.5">+</button></div>`;
  $('#t-score').innerHTML = `
    <div class="card"><b>Zo werkt de score</b><p class="muted small" style="margin:6px 0 0">Elk bier krijgt punten op vijf eigenschappen, samen 100. Een bier wordt alleen aangeboden vanaf ${c.drempel.goed} punten en zonder knock-out. Bij elk bier zie je onder <b>Waarom?</b> hoe de punten zijn opgebouwd. Alles hieronder kun je aanpassen; het geldt voor jullie (ook op de telefoon van je partner) en gaat als voorstel naar ${TESSA}.${kennisNu.scoring ? ` De standaard is die van ${TESSA}.` : ''}</p></div>
    ${kennisKaart()}

    <h2>Gewicht per eigenschap</h2>
    <div class="card">${S.DELEN.map(d => `<div class="gew"><div><b>${esc(d.naam)}</b><div class="muted small">${esc(d.uitleg)}</div></div><input class="in" type="number" min="0" max="100" data-max="${esc(d.id)}" value="${c.max[d.id]}"></div>`).join('')}
      <div class="muted small" style="margin-top:6px">Samen ${tot}${tot !== 100 ? ' (wordt omgerekend naar 100)' : ''}.</div></div>

    <h2>Smaakzeshoek</h2>
    <div class="card">${zeshoekSvg(c)}
      <p class="muted small">Groen = combinatie werkt (+), rood = botst (−). Waarde × smaak van het bier × smaak van het gerecht ÷ 5, opgeteld; 0 = neutraal (15 van de 30 punten). Het getal in een rondje geldt voor dezelfde smaak aan beide kanten (bij zoet: een dessert mag niet zoeter zijn dan het bier).</p>
      ${paren.map(k => `<div class="paar"><span>${esc(pn(k))}</span>${stp('z="' + k + '" data-d', c.zeshoek[k])}</div>`).join('')}</div>

    <h2>Drempels</h2>
    <div class="card">
      <div class="gew"><span>Topmatch vanaf</span><input class="in" type="number" min="0" max="100" data-dr="top" value="${c.drempel.top}"></div>
      <div class="gew"><span>Aanbieden vanaf</span><input class="in" type="number" min="0" max="100" data-dr="goed" value="${c.drempel.goed}"></div>
      <div class="gew"><span>Matig vanaf</span><input class="in" type="number" min="0" max="100" data-dr="matig" value="${c.drempel.matig}"></div></div>

    <h2>Knock-outs (nooit aanbieden)</h2>
    <div class="card">
      ${[['zwaar', 'Te zwaar', '9% of meer bij een licht gerecht (intensiteit 1–2), behalve een dessert'],
         ['botsing', 'Rode lijn', 'Een rode lijn uit de zeshoek waar bier en gerecht allebei sterk zijn (bv. bitter 4 bij pikant 3)'],
         ['dessert', 'Dessert te zoet', 'Het dessert is 2 of meer zoeter dan het bier']].map(([k, n, u]) =>
        `<div class="toggle"><div class="grow"><b>${n}</b><div class="muted small">${u}</div></div><button type="button" class="sw${c.ko[k] ? ' on' : ''}" data-ko="${k}" aria-label="${n}"></button></div>`).join('')}</div>

    <h2>Aroma's: past bij en botst met</h2>
    <div class="card">${S.AROMAS.map(a => `<div class="ar-row" data-ar="${esc(a.id)}"><b>${esc(a.naam)} <span class="muted small" style="display:inline">· ${esc(a.wiel)}</span></b>
      <span>✓ ${esc((c.bruggen[a.id] || []).map(S.kenNaam).join(', ') || '–')}</span>${(c.botsingen[a.id] || []).length ? `<span>✗ ${esc(c.botsingen[a.id].map(S.kenNaam).join(', '))}</span>` : ''}</div>`).join('')}
      <p class="muted small">Zelfde aroma in bier en gerecht: +3 per ●. Past bij: +3 (+1 bij ●●●). Botst met: −2 per ●. Basis 6, maximaal 25.</p></div>

    <h2>Overige regels</h2>
    <div class="card muted small">
      <p style="margin:0 0 6px"><b style="color:var(--text)">Alcohol</b>: onder 5% past bij alles; 5–6,5% vraagt intensiteit 2, 6,5–8% intensiteit 3, 8–10% intensiteit 4, vanaf 10% intensiteit 5 (dessert en oude kaas tellen 1 zwaarder). −6 per stap te licht; −5 bij 7% of meer met pikant 3+.</p>
      <p style="margin:0 0 6px"><b style="color:var(--text)">Body</b>: 15 als body gelijk is aan de intensiteit; −5 per stap te zwaar, −4 per stap te licht.</p>
      <p style="margin:0"><b style="color:var(--text)">Koolzuur</b>: basis 8; bij vet 3+ telt (koolzuur − 2) × 2; +2 bij gefrituurd met veel prik; −4 bij pikant 3+ met veel prik; +3 voor een zacht bier bij een romig dessert.</p></div>

    <h2>Leren van iedereen</h2>
    <div class="card">
      <div class="toggle"><div class="grow"><b>Meedoen</b><div class="muted small">Wat jij aanpast (gerechten, bieren, scoring) en je 👍/👎 en feedback gaan zonder naam als voorstel naar ${TESSA}, onze bierkenner. Wat zij goedkeurt, telt voor iedereen. Je eigen aanpassing gaat voor jou altijd voor.</div></div><button type="button" class="sw${meedoen() ? ' on' : ''}" id="ied-sw" aria-label="Leren van iedereen"></button></div>
      ${meedoen() ? iedereenStand() : ''}
    </div>

    <h2>Geleerd van jou</h2>
    <div class="card">${geleerdLijst()}</div>

    <h2>Bier kopen</h2>
    <div class="card"><label class="f">Jouw speciaalbierwinkel<input class="in" id="winkel" maxlength="40" placeholder="Bijvoorbeeld Buurtbier" value="${esc(mijnWinkel())}" autocomplete="off"></label>
      <div class="muted small">Staat bij "Beter bier om te kopen" achter speciaalbierwinkel. Alleen op deze telefoon, niet gedeeld.</div></div>

    <button class="btn danger wide" type="button" id="reset">Alles terug naar standaard</button>`;
}
/** Wat er van andere telefoons binnen is en hoe het meetelt (als je meedoet). */
function iedereenStand() {
  return `<div class="muted small" style="margin-top:8px">${iedereen.mensen ? `Van ${iedereen.mensen} andere telefoon${iedereen.mensen === 1 ? '' : 's'}: ${iedereen.g.length} ${iedereen.g.length === 1 ? 'aangepast gerecht' : 'aangepaste gerechten'} en ${iedereen.e.length} ${iedereen.e.length === 1 ? 'duim' : 'duimen'}.` : 'Nog niets van anderen binnen.'}${(D.get('bier-iedereen', null) || {}).t ? ' Bijgewerkt ' + esc(new Date(D.get('bier-iedereen', null).t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '.' : ''} <button class="lnk" type="button" id="ied-nu" style="font-size:14px">Nu bijwerken</button></div>
        <div class="muted small" style="margin-top:6px">Telt zo mee: 👍/👎 van anderen ±4 per stem bij hetzelfde bier en gerecht, ±2 bij dezelfde stijl of soort gerecht, samen hooguit ±12 (je eigen: ±15). Aanpassingen van anderen schuiven het smaakprofiel mee als jij dat gerecht zelf niet aanpaste.</div>`;
}
function geleerdLijst() {
  const g = Object.values(data.geleerd).sort((a, b) => (b.t || 0) - (a.t || 0));
  const e = Object.values(data.ervaring).sort((a, b) => (b.t || 0) - (a.t || 0));
  const delta = x => ['i'].concat(S.SMAKEN).filter(f => x.d && x.d[f]).map(f => (f === 'i' ? 'intensiteit' : S.SMAAK[f].naam.toLowerCase()) + ' ' + (x.d[f] > 0 ? '+' : '−') + Math.abs(x.d[f]))
    .concat((x.kenPlus || []).map(k => '+' + S.kenNaam(k).toLowerCase()), (x.kenMin || []).map(k => '−' + S.kenNaam(k).toLowerCase())).join(', ') || 'zelfde als standaard';
  if (!g.length && !e.length) return '<p class="muted small" style="margin:0">Nog niets. Pas je bij een gerecht het smaakprofiel aan (Aanpassen), of geef bij een bier 👍 of 👎, dan onthoudt de app dat en rekent hij er de volgende keer mee: bij hetzelfde gerecht, en bij gerechten van dezelfde soort.</p>';
  return `<p class="muted small" style="margin:0 0 8px">Telt mee in elk advies, ook bij je partner (via Samen). 👍/👎: ±10 bij hetzelfde bier en gerecht, ±6 bij dezelfde stijl of soort gerecht, samen hooguit ±15.</p>` +
    g.map(x => `<div class="gl"><div class="grow"><b>${esc(x.tekst)}</b><span>${esc(x.basis ? x.basis + ' · ' : '')}${esc(delta(x))}</span></div><button type="button" class="lnk" data-wg="${esc(x.id)}" aria-label="Vergeten">✕</button></div>`).join('') +
    e.map(x => `<div class="gl"><div class="grow"><b>${x.oordeel > 0 ? '👍' : '👎'} ${esc(x.bier)}</b><span>bij ${esc(x.gerechtNaam || x.gerecht)}${x.basis ? ' (' + esc(x.basis) + ')' : ''}</span></div><button type="button" class="lnk" data-we="${esc(x.id)}" aria-label="Vergeten">✕</button></div>`).join('');
}
