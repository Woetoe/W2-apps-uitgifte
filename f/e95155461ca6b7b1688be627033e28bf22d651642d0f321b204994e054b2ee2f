// bier: drinken, de bierkaart en de kast (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, BD, VK, bevestig, claudeAan, D, data, esc, icon, kaartFotoClaude, komma, liveRng, nu, pickFoto,
   profielAnders, render, rng, S, save, saveNu, sheet, stelBierVoor, sub, toast, zetGerecht -- namen uit de andere scripts van deze pagina */
/* exported drink, opLijst, renderKaart, renderKast */
/** Thuis: één flesje uit de voorraad (na bevestigen). Geeft false als het niet doorgaat. */
async function uitDeKast(k, g) {
  const item = data.kast.find(x => x.id === k.id);
  if (!item) return false;
  const ok = await bevestig(`<b>${esc(item.naam)}</b> bij ${esc(g)}? Er gaat er één uit de voorraad${item.aantal > 1 ? ` (dan nog ${item.aantal - 1})` : ' (dan is hij op)'}.`, 'Proost 🍺');
  if (!ok) return false;
  item.aantal = Math.max(0, (item.aantal || 1) - 1);
  if (!item.aantal) data.kast = data.kast.filter(x => x !== item);
  const leeg = item.aantal ? '' : W2Stroom.isLeeg(window.Samen, { tekst: item.naam, reden: 'Laatste is op', van: 'bier' }, VK.inst.opLijst, D.date.today());
  toast(item.aantal ? `Proost! Nog ${item.aantal} over.` : `Proost! ${item.naam} is nu op${leeg ? ' en staat als ' + (leeg === 'nodig' ? 'nodig' : 'voorstel') + ' op de boodschappenlijst' : ''}.`, leeg ? 4000 : undefined);
  return true;
}
async function drink(modus, k) {
  if (!k) return;
  const g = nu.naam || nu.tekst;
  if (modus === 'thuis') { if (!(await uitDeKast(k, g))) return; }
  else toast('Proost! 🍺 Bewaard bij wat je dronk.');
  data.log.push({ id: D.uid(), t: Date.now(), bier: k.naam, stijl: k.stijl || '', gerecht: g, score: k.s.totaal, waar: modus === 'thuis' ? 'thuis' : (nu.kaart.naam || 'restaurant'), profiel: k.profiel });
  save(); render();
}
async function opLijst(naam) {
  const B = window.Boodschappen, lists = B ? B.lists() : [];
  if (!lists.length) return toast('Er is nog geen boodschappenlijst in Samen.');
  const out = B.addLines(lists[0].id, [naam], 'Bierkeuze');
  toast(out.added ? `${naam} staat op ${lists[0].naam}.` : 'Staat al op de lijst.');
}
// ---------------------------------------------------------------- restaurant: de bierkaart
function renderKaart() {
  const k = nu.kaart;
  $('#kaart').innerHTML = `
    <div class="gtitel"><b>🍺 Bierkaart${k.naam ? ' · ' + esc(k.naam) : ''}</b>${k.bieren.length ? `<button class="lnk" type="button" data-act="wis">Leeg</button>` : ''}</div>
    ${k.bieren.length ? `<div class="kaartb">${k.bieren.map((b, i) => `<span class="chip" data-i="${i}">${esc(b.naam)} <span class="muted">${esc(komma(b.profiel.abv))}%</span><span class="x" data-del="${i}">✕</span></span>`).join('')}</div>
      <div class="muted small" style="margin-top:6px">Tik op een bier om stijl of smaak aan te passen.</div>`
      : `<div class="muted small" style="margin-top:6px">Maak een foto van de bierkaart, of typ de bieren die ze hebben.</div>`}
    <div class="btns" style="margin-top:10px"><button class="btn q" type="button" data-act="foto">${icon('camera')}Foto</button><button class="btn q" type="button" data-act="typ">${icon('edit')}Typen</button>
      <button class="btn q" type="button" data-act="bewaard">${icon('folder')}Bewaard</button></div>
    ${k.bieren.length ? `<button class="lnk" type="button" data-act="bewaar">Kaart bewaren voor de volgende keer</button>` : ''}
    ${(k.rest || []).length ? `<details><summary>Ander tekst van de foto (gerecht kiezen)</summary><div class="chips">${k.rest.slice(0, 40).map((t, i) => `<button class="chip" type="button" data-rest="${i}">${esc(t)}</button>`).join('')}</div></details>` : ''}`;
  $('#kaart').onclick = async e => {
    const del = e.target.closest('[data-del]');
    if (del) { k.bieren.splice(+del.dataset.del, 1); saveNu(); return render(); }
    const ch = e.target.closest('[data-i]');
    if (ch) return kaartBierBewerken(k, +ch.dataset.i);
    const rs = e.target.closest('[data-rest]');
    if (rs) return zetGerecht(k.rest[+rs.dataset.rest]);
    const a = e.target.closest('[data-act]'); if (!a) return;
    const doe = KAART_KNOPPEN.get(a.dataset.act);
    if (doe) return doe();
  };
}
/** De knoppen onder de bierkaart. */
const KAART_KNOPPEN = new Map([
  ['foto', () => kaartFoto()], ['typ', () => kaartTypen()], ['bewaard', () => kaartKiezen()], ['bewaar', () => kaartBewaren()], ['wis', () => kaartWissen()]
]);
/** Een bier op de kaart nakijken; een ander profiel gaat als voorstel naar Tessa. */
async function kaartBierBewerken(k, i) {
  const b = k.bieren[i];
  const nieuw = await bewerkBier(b, false);
  if (!nieuw) return;
  if (profielAnders(b, nieuw)) { nieuw.eigen = true; stelBierVoor(nieuw); }
  k.bieren[i] = nieuw; saveNu(); render();
}
async function kaartWissen() {
  if (!(await bevestig('Bierkaart leegmaken?', 'Leegmaken'))) return;
  nu.kaart = { naam: '', bieren: [], rest: [] }; saveNu(); render();
}
function voegToe(gelezen) {
  const k = nu.kaart, namen = new Set(k.bieren.map(b => S.norm(b.naam)));
  let n = 0;
  gelezen.bieren.forEach(b => { if (!namen.has(S.norm(b.naam))) { k.bieren.push(b); namen.add(S.norm(b.naam)); n++; } });
  k.rest = [...new Set([...(k.rest || []), ...(gelezen.rest || [])])].slice(0, 80);
  saveNu(); render();
  return n;
}
async function kaartFoto() {
  if (window.W2AI && W2AI.klaar()) return kaartFotoClaude();
  if (!W2.herken.available()) { if (await claudeAan('De bierkaart laten lezen')) return kaartFotoClaude(); return kaartTypen(); }
  if (!W2.herken.available()) { toast('De kaart lezen van een foto kan alleen in de app. Typ de bieren.', 4000); return kaartTypen(); }
  const foto = await pickFoto(true);
  if (!foto) return;
  toast('Kaart lezen…', 20000);
  try { return kaartVanScan(await W2.herken.foto(foto, 'tekst')); }
  catch (e) { toast(''); toast('Lezen lukte niet: ' + (e.message || e), 4000); }
}
/** Wat de telefoon op de foto van de kaart las → bieren op de kaart (niets herkend: zelf typen). */
function kaartVanScan(scan) {
  toast('');
  if (scan && scan.tekstWacht) { toast(W2.herken.WACHT, 6000); return kaartTypen(); }
  if (!scan || !scan.ok) return toast('De foto kon niet gelezen worden. Probeer het met meer licht of van dichterbij.', 4000);
  const lines = (scan.lines || []).slice().sort((a, b) => (a.y - b.y) || (a.x - b.x));
  const g = S.leesKaart(lines.map(l => l.t), BD.BIEREN, BD.STIJLEN);
  const n = voegToe(g);
  if (!g.bieren.length) { toast('Geen bieren herkend op de foto. Typ ze, of maak een foto van dichterbij.', 4500); return kaartTypen(lines.map(l => l.t).join('\n')); }
  toast(`${n} bier${n === 1 ? '' : 'en'} van de kaart gehaald. Tik op een bier om het na te kijken.`, 3500);
}
async function kaartTypen(voor) {
  const s = sheet('Bieren op de kaart', `
    <label class="f">Restaurant (mag leeg)<input class="in" name="naam" value="${esc(nu.kaart.naam || '')}"></label>
    <label class="f">Eén bier per regel; alcohol erbij mag (bv. "Huis-IPA 6,5%")<textarea class="in" name="t" rows="8" placeholder="Duvel&#10;Westmalle Tripel&#10;Brouwerij X IPA 6,8%">${esc(voor || '')}</textarea></label>
    <div class="muted small">De app kent ± ${BD.BIEREN.length} bieren en ${BD.STIJLEN.length} stijlen. Een onbekend bier zonder stijl in de naam kies je daarna zelf.</div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok' }], { focus: true });
  const r = await s.done;
  if (r.value !== 'ok') return;
  nu.kaart.naam = r.form.naam.trim();
  const regels = r.form.t.split(/\n+/).map(x => x.trim()).filter(Boolean);
  const g = S.leesKaart(regels, BD.BIEREN, BD.STIJLEN);
  // regels zonder herkend bier: toch als bier toevoegen, stijl zelf kiezen
  const onbekend = regels.filter(x => !S.bierUitRegel(x, BD.BIEREN, BD.STIJLEN));
  voegToe({ bieren: g.bieren, rest: [] });
  for (const naam of onbekend) {
    const b = await bewerkBier({ naam, stijl: '', profiel: null }, false, `Welke stijl is "${naam}"?`);
    if (b) { nu.kaart.bieren.push(b); saveNu(); }
  }
  render();
}
async function kaartBewaren() {
  const s = sheet('Kaart bewaren', `<label class="f">Naam van het restaurant<input class="in" name="naam" value="${esc(nu.kaart.naam || '')}"></label>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef het restaurant een naam.' }], { focus: true });
  const r = await s.done;
  if (r.value !== 'ok') return;
  const naam = r.form.naam.trim();
  nu.kaart.naam = naam; saveNu();
  const bestaand = data.kaarten.find(c => c.naam.toLowerCase() === naam.toLowerCase());
  const kaart = { id: bestaand ? bestaand.id : D.uid(), naam, bieren: JSON.parse(JSON.stringify(nu.kaart.bieren)), datum: D.date.today() };
  data.kaarten = data.kaarten.filter(c => c.id !== kaart.id).concat(kaart);
  save(); render(); toast('Bewaard: ' + naam);
}
async function kaartKiezen() {
  if (!data.kaarten.length) return toast('Nog geen bewaarde kaarten. Bewaar er een nadat je hem hebt ingevuld.');
  const s = sheet('Bewaarde bierkaarten', `<div class="list">${data.kaarten.slice().sort((a, b) => a.naam.localeCompare(b.naam)).map(c => `<div class="row" data-c="${esc(c.id)}"><div class="grow"><b>${esc(c.naam)}</b><span class="sub">${c.bieren.length} bieren · ${esc(c.datum || '')}</span></div><button class="ib" type="button" data-weg="${esc(c.id)}" aria-label="Weggooien">${icon('trash')}</button></div>`).join('')}</div>`,
    [{ label: 'Sluiten', value: null, kind: 'q' }]);
  s.el.addEventListener('click', async e => {
    const w = e.target.closest('[data-weg]');
    if (w) { e.stopPropagation(); data.kaarten = data.kaarten.filter(c => c.id !== w.dataset.weg); save(); s.close(null); return kaartKiezen(); }
    const c = e.target.closest('[data-c]');
    if (c) { const k = data.kaarten.find(x => x.id === c.dataset.c); nu.kaart = { naam: k.naam, bieren: JSON.parse(JSON.stringify(k.bieren)), rest: [] }; saveNu(); s.close(null); render(); }
  });
}
// ---------------------------------------------------------------- bier bewerken (profiel)
/** Bier met profiel bewerken. Geeft {naam, stijl, bierId?, profiel, aantal?} of null. */
/** Profiel om mee te beginnen: dat van het bier, anders van zijn stijl, anders blond (vanStijl: stijl nog te kiezen). */
function beginProfiel(b) {
  if (b.profiel) return { p: JSON.parse(JSON.stringify(b.profiel)), vanStijl: false };
  if (BD.STIJL[b.stijl]) return { p: JSON.parse(JSON.stringify(BD.STIJL[b.stijl].p)), vanStijl: false };
  return { p: JSON.parse(JSON.stringify(BD.STIJL.blond.p)), vanStijl: true };
}
/** Het formulier om een bier te bewerken (zonder de aroma-knoppen, die komen uit arHtml). */
function bierFormulier(b, p, metAantal, arHtml) {
  return `
    <label class="f">Naam<input class="in" name="naam" value="${esc(b.naam || '')}"></label>
    <label class="f">Stijl<select class="in" name="stijl"><option value="">Kies een stijl…</option>${BD.STIJLEN.map(st => `<option value="${esc(st.id)}"${st.id === b.stijl ? ' selected' : ''}>${esc(st.naam)} (${esc(st.kort)})</option>`).join('')}</select></label>
    ${metAantal ? `<label class="f">Aantal in de kast<input class="in" name="aantal" type="number" min="0" max="99" value="${b.aantal != null ? b.aantal : 1}"></label>` : ''}
    <div id="velden">${velden(p)}</div>
    <div class="muted small">Aroma's (biersmaakwiel). Tik vaker voor sterker: ● licht, ●● duidelijk, ●●● sterk.</div>
    <div class="chips" id="aroma">${arHtml}</div>
    <div class="muted small">${b.bierId || b.stijl ? 'Profiel is een schatting op basis van de stijl; pas aan naar wat je proeft.' : ''}</div>`;
}
/** Het ingevulde formulier → het bier zoals bewerkBier het teruggeeft. */
function bierUitFormulier(b, f, ar, metAantal) {
  const profiel = S.bierP({ abv: parseFloat(String(f.abv).replace(',', '.')), body: +f.body, koolzuur: +f.koolzuur, zoet: +f.zoet, zuur: +f.zuur, zout: +f.zout, pikant: +f.pikant, vet: +f.vet, bitter: +f.bitter, aroma: ar });
  const out = Object.assign({}, b, { naam: f.naam.trim(), stijl: f.stijl, profiel });
  if (metAantal) out.aantal = Math.max(0, Math.min(99, parseInt(f.aantal, 10) || 0));
  return out;
}
async function bewerkBier(b, metAantal, titel) {
  const { p, vanStijl } = beginProfiel(b);
  const ar = Object.assign({}, p.aroma || {});
  const dots = n => '●'.repeat(n) + '○'.repeat(3 - n);
  const arHtml = () => S.AROMAS.map(a => `<button type="button" class="chip${ar[a.id] ? ' on' : ''}" data-a="${esc(a.id)}" title="${esc(a.vb)}"><span class="ar">${esc(a.naam)}${ar[a.id] ? ` <span class="dots">${dots(ar[a.id])}</span>` : ''}</span></button>`).join('');
  const s = sheet(titel || b.naam || 'Bier', bierFormulier(b, p, metAantal, arHtml()),
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Opslaan', value: 'ok', check: f => !f.naam.trim() ? 'Geef het bier een naam.' : !f.stijl ? 'Kies een stijl.' : '' }]);
  liveRng(s.el);
  $('select[name=stijl]', s.el).addEventListener('change', e => {
    const st = BD.STIJL[e.target.value]; if (!st) return;
    const np = JSON.parse(JSON.stringify(st.p));
    const abv = parseFloat(String($('input[name=abv]', s.el).value).replace(',', '.'));
    if (!vanStijl && abv) np.abv = abv;
    $('#velden', s.el).innerHTML = velden(np);
    Object.keys(ar).forEach(k => delete ar[k]); Object.assign(ar, np.aroma);
    $('#aroma', s.el).innerHTML = arHtml();
  });
  $('#aroma', s.el).addEventListener('click', e => {
    const c = e.target.closest('[data-a]'); if (!c) return;
    const k = c.dataset.a; ar[k] = ((ar[k] || 0) + 1) % 4; if (!ar[k]) delete ar[k];
    $('#aroma', s.el).innerHTML = arHtml();
  });
  const r = await s.done;
  if (r.value !== 'ok') return null;
  return bierUitFormulier(b, r.form, ar, metAantal);
}
function velden(p) {
  return `<label class="f">Alcohol (%)<input class="in" name="abv" inputmode="decimal" value="${komma(p.abv)}"></label>
    ${rng('body', 'Body', p.body, 1, 5)}${rng('koolzuur', 'Koolzuur', p.koolzuur, 1, 5)}
    ${S.SMAKEN.map(x => rng(x, `<i style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${esc(S.SMAAK[x].kleur)};margin-right:5px"></i>${S.SMAAK[x].naam}`, p[x], 0, 5)).join('')}`;
}
// ---------------------------------------------------------------- voorraadkast
function renderKast() {
  const mic = UI.spraak && UI.spraak.kan();
  $('#kast-ai').innerHTML = `<button class="btn" type="button" data-ai="foto">${icon('camera')}Foto van je bier</button><button class="btn q" type="button" data-ai="stem">${mic ? '🎤 Inspreken' : '✍️ Typen of inspreken'}</button>`;
  const kast = data.kast.slice().sort((a, b) => a.naam.localeCompare(b.naam));
  $('#kastlijst').innerHTML = kast.length ? kast.map(k => `<div class="row" data-k="${esc(k.id)}"><div class="ico">🍺</div><div class="grow"><b>${esc(k.naam)}</b><span class="sub">${k.profiel ? esc(sub(k)) : '<b style="display:inline;color:var(--acc)">Tik om de stijl te kiezen</b>'}</span></div>
    <div class="n"><button type="button" data-min="${esc(k.id)}" aria-label="Eén minder">−</button><b>${k.aantal || 0}</b><button type="button" data-plus="${esc(k.id)}" aria-label="Eén meer">+</button></div></div>`).join('')
    : `<div class="empty"><b>Nog geen bier in de voorraadkast</b>Zet de bieren erin die je thuis hebt, hier of met een foto in de Voorraadkast. Bij Thuis kiest de app daaruit het beste bier bij je eten, en als je er een pakt gaat hij eraf.</div>`;
  $('#kastlijst').insertAdjacentHTML('beforeend', `<div class="muted small" style="text-align:center">De bieren staan in de gedeelde <a href="../voorraad/index.html" style="color:var(--acc)">Voorraadkast</a>, samen met de rest van wat er in huis is.</div>`);
  const log = data.log.slice(-10).reverse();
  if (window.TVUitslag) $('#blind').innerHTML = TVUitslag.kaart(D, 'bier', esc);
  $('#hist').innerHTML = log.length ? `<h2>Laatst gedronken</h2><div class="card hist">${log.map(l => `<div><span><b>${esc(l.bier)}</b> bij ${esc(l.gerecht)}</span><span class="muted" style="flex:none">${l.score} · ${esc(l.waar)}</span></div>`).join('')}</div>` : '';
}
