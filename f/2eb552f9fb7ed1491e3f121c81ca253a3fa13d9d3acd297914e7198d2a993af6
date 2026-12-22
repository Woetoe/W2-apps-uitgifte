// voorraad: barcode, foto's, inspreken en herkennen bij het invoeren (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// ---------------------------------------------------------------- streepjescode
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, $$, B, D, KLEUR, V, aantalTekst, emojiVan, esc, formulier, icon, nice, nieuwProduct, plek, q,
   render, sheet, subVan, tab, toast, today, toegevoegd -- namen uit de andere scripts van deze pagina */
/* exported fotoKiezen, inspreken, renderZoek, streepjescode -- gebruikt door de andere scripts van deze pagina */
const herkenKan = () => W2.herken && W2.herken.available();
/** Streepjescode lezen met de herkenning van de app (Google Play-services). */
async function leesMetHerken(foto) {
  const scan = await W2.herken.foto(foto, 'code');
  if (scan && (scan.codes || []).length) return { code: scan.codes[0] };
  if (scan && /download/i.test(scan.codeFout || '')) return { fout: 'De streepjescode-lezer wordt nog klaargezet door Google Play-services. Probeer het over een minuutje nog eens.' };
  return {};
}
/** Streepjescode lezen met de BarcodeDetector van de browser. */
async function leesMetDetector(foto) {
  try {
    const img = new Image(); img.src = foto; await img.decode();
    const r = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }).detect(img);
    if (r.length) return { code: r[0].rawValue };
  } catch (e) { /* barcode lezen kan hier niet: overslaan */ }
  return {};
}
async function leesCode(foto) {
  if (herkenKan()) return leesMetHerken(foto);
  if ('BarcodeDetector' in window) return leesMetDetector(foto);
  return {};
}
/** Foto maken en de code eruit lezen ('' = niets gevonden, null = geen foto). */
async function codeVanFoto() {
  const foto = await pickFoto(true);
  if (!foto) return null;
  const w = sheet(null, `<div class="wacht"><div class="spin"></div><b>Streepjescode lezen…</b></div>`, []);
  const r = await leesCode(foto);
  w.close('ok');
  if (r.fout) toast(r.fout, 5000);
  return r.code || '';
}
/** De cijfers zelf typen (null = geannuleerd). */
async function codeGetypt(kan) {
  const r = await sheet('Streepjescode', `<div class="muted small">${kan ? 'Er is geen streepjescode gevonden op de foto. ' : ''}Typ de cijfers onder de streepjes.</div><input class="in" name="ean" inputmode="numeric" placeholder="8712345678901" autocomplete="off">`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Zoeken', value: 'ok', check: f => V.eanGoed(f.ean) ? '' : 'Een streepjescode heeft 8, 12, 13 of 14 cijfers.' }], { focus: true }).done;
  if (r.value !== 'ok') return null;
  return r.form.ean.trim();
}
/** Eerst wat jullie eerder scanden (zonder internet), anders Open Food Facts. */
async function productBijCode(code) {
  const eans = V.inst.ean || {};
  let p = eans[code] ? Object.assign({}, eans[code]) : null;
  if (!p) {
    toast('Product opzoeken…', 20000);
    const res = await W2.get(V.offUrl(code));
    toast('');
    p = res && res.status === 200 ? V.offProduct(res.body) : null;
  }
  if (!p) { toast('Dit product is niet bekend. Vul het zelf in: de volgende keer kent de app hem.', 4500); p = { naam: '' }; }
  return p;
}
/** De streepjescode onthouden voor iedereen in het huishouden (hooguit 300). */
function codeOnthouden(code, nw) {
  const inst = Object.assign({}, V.inst), m = Object.assign({}, inst.ean || {});
  m[code] = { naam: nw.naam, merk: nw.merk || '', hoeveelheid: nw.hoeveelheid || '', cat: nw.cat, plek: nw.plek, sub: nw.sub };
  const ks = Object.keys(m); if (ks.length > 300) delete m[ks[0]];
  inst.ean = m; V.bewaar(null, inst);
}
async function streepjescode() {
  let code = '';
  const kan = herkenKan() || 'BarcodeDetector' in window;
  if (kan) {
    code = await codeVanFoto();
    if (code === null) return;
  }
  if (!code) {
    code = await codeGetypt(kan);
    if (code === null) return;
  }
  const p = await productBijCode(code);
  const voor = { naam: p.naam, merk: p.merk, hoeveelheid: p.hoeveelheid, cat: p.cat, plek: p.plek || (tab === 'voorraad' ? plek : 'kast'), sub: p.sub, ean: code };
  // Formulier invullen; daarna de streepjescode onthouden voor iedereen in het huishouden
  const nw = await formulier(null, voor);
  if (nw && nw.naam) codeOnthouden(code, nw);
}
// ---------------------------------------------------------------- foto → Claude
function pickFoto(camera) {
  return new Promise(res => {
    const inp = $('#file');
    inp.value = '';
    if (camera) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture');
    inp.onchange = async () => {
      const f = inp.files[0];
      if (!f) return res(null);
      try {
        const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(f));
        // Claude kijkt naar hooguit ± 1568 pixels aan de lange kant; groter kost alleen meer.
        const sc = Math.min(1, 1568 / Math.max(bmp.width, bmp.height));
        const c = document.createElement('canvas');
        c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', .85));
      } catch (e) { toast('Deze foto kon niet gelezen worden.'); res(null); }
    };
    inp.click();
  });
}
async function fotoKiezen() {
  if (!(await aiKlaar())) return;
  const hint = D.get('voorraad-hint', '');
  const s = sheet('📸 Foto', `<div class="muted small">Wat staat erop? Claude zet erin wat het ziet; jij vinkt alleen af.</div>
    <div class="chips" id="hint">${[['', 'Zelf bepalen'], ['bon', '🧾 Kassabon'], ['koelkast', '🧊 Koelkast'], ['vriezer', '❄️ Vriezer'], ['kast', '🗄️ Kast']].map(([k, t]) => `<button type="button" class="chip${k === hint ? ' on' : ''}" data-hint="${k}">${t}</button>`).join('')}</div>`,
  [{ label: 'Galerij', value: 'gal', kind: 'q' }, { label: 'Camera', value: 'cam' }]);
  s.el.addEventListener('click', e => { const h = e.target.closest('[data-hint]'); if (h) { D.set('voorraad-hint', h.dataset.hint); $$('#hint .chip', s.el).forEach(b => b.classList.toggle('on', b === h)); } });
  const r = await s.done;
  if (!r.value) return;
  const foto = await pickFoto(r.value === 'cam');
  if (foto) herken(foto);
}
/** Inspreken wat erbij komt → Claude maakt er producten van → hetzelfde controlescherm als bij een foto. */
/** Claude klaarzetten als dat nog niet gebeurd is (false = lukte niet). */
async function aiKlaar() {
  if (V.ai.klaar()) return true;
  await V.ai.instellen(); render();
  return V.ai.klaar();
}
const gehoord = r => r && r.ok && r.tekst;
function nietsGehoord(r) { if (r && r.fout && r.fout !== 'geannuleerd') toast(r.fout); }
async function inspreken(getypt) {
  if (!(await aiKlaar())) return;
  const r = getypt ? { ok: true, tekst: getypt } : await W2.spraak.luister('Wat komt er in de voorraad? Bv. zes Hertog Jan in de koelkast');
  if (!gehoord(r)) return nietsGehoord(r);
  const w = sheet(null, `<div class="wacht"><div class="spin"></div><div><b>Claude luistert mee…</b><div class="muted small">«${esc(r.tekst)}»</div></div></div>`, [{ label: 'Stoppen', value: null, kind: 'q' }]);
  let weg = false; w.done.then(() => { weg = true; });
  let res;
  try { res = await V.ai.herkenTekst(r.tekst); }
  catch (err) { if (!weg) { w.close('fout'); toast(err.message || String(err), 5000); } return; }
  if (weg) return;
  w.close('ok');
  if (!res.producten.length) return toast('Claude hoorde niets voor in de voorraad: «' + r.tekst + '»', 5000);
  res.soort = 'stem';
  controleer(res);
}
async function herken(foto) {
  const hint = D.get('voorraad-hint', '');
  let afgebroken = false;
  const w = sheet(null, `<div class="wacht"><img src="${esc(foto)}" alt=""><div class="spin"></div><div><b>Claude kijkt naar je foto…</b><div class="muted small">Dit duurt meestal 5 tot 20 seconden.</div></div></div>`,
    [{ label: 'Stoppen', value: null, kind: 'q' }]);
  w.done.then(() => { afgebroken = true; });
  let res;
  try { res = await V.ai.herken(foto, hint); }
  catch (err) {
    if (afgebroken) return;
    w.close('fout');
    const r = await sheet('Dat lukte niet', `<div>${esc(err.message || String(err))}</div>`, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Opnieuw', value: 'opnieuw' }]).done;
    if (r.value === 'opnieuw') herken(foto);
    return;
  }
  if (afgebroken) return;
  w.close('ok');
  if (!res.producten.length) return sheet('Niets gevonden', `<div>Claude zag op deze foto niets voor in de voorraad. Probeer een foto met meer licht, of dichterbij.</div>`, [{ label: 'OK', value: null }]);
  controleer(res);
}
/** Wat Claude zag naast de voorraad leggen: aan/uit, naam, aantal en plek aanpassen, dan erin. */
async function controleer(res) {
  const bon = res.soort === 'bon' || res.soort === 'stem';
  const rijen = res.producten.map((p, i) => {
    nieuwProduct(p);
    const al = V.items.find(x => x.aantal > 0 && V.N(x.naam) === V.N(p.naam) && x.plek === p.plek) || V.items.find(x => x.aantal > 0 && V.N(x.naam) === V.N(p.naam));
    // Van een kassabon is alles nieuw gekocht; op een foto van de kast staat wat er al was meestal ook gewoon nog.
    return { i, p, al, aan: bon || !al ? (p.zeker == null || p.zeker >= 0.35) : false };
  });
  const soortNaam = { bon: '🧾 Kassabon' + (res.winkel ? ' ' + res.winkel : ''), kast: '🗄️ Kast', koelkast: '🧊 Koelkast', vriezer: '❄️ Vriezer', product: '📦 Producten', stem: '🎤 Ingesproken' }[res.soort] || '📷 Foto';
  const thtKort = p => p.tht ? (() => { const d = V.dagenTot(p.tht, today()); return d <= 14 ? `tht ${d <= 0 ? 'vandaag' : d === 1 ? 'morgen' : '+' + d + ' d'}` : 'tht ' + D.date.nice(p.tht, { day: 'numeric', month: 'short' }); })() : '';
  const rij = r => `<div class="hr${r.aan ? '' : ' uit'}" data-r="${r.i}"><span class="box" data-aan>${r.aan ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span>
      <div class="nm"><input value="${esc(r.p.naam)}" data-naam aria-label="Naam"></div>
      <div class="n2"><button type="button" data-d="-1" aria-label="Eén minder">−</button><b>${r.p.aantal}</b><button type="button" data-d="1" aria-label="Eén meer">+</button></div>
      <div class="meta"><button type="button" class="plek" data-plek>${esc(V.PLEK[r.p.plek].emoji)} ${V.PLEK[r.p.plek].naam}</button><span>${emojiVan(r.p)}</span>
        ${r.p.hoeveelheid ? `<span>${esc(r.p.hoeveelheid)}</span>` : ''}${r.p.tht ? `<span>${esc(thtKort(r.p))}</span>` : ''}
        ${r.al ? `<span class="al">al in huis: ${r.al.aantal}</span>` : ''}${r.p.zeker != null && r.p.zeker < 0.6 ? '<span class="al">twijfel</span>' : ''}
        ${r.p.bonregel ? `<span class="bon">${esc(r.p.bonregel)}</span>` : ''}</div></div>`;
  const aantalAan = () => rijen.filter(r => r.aan).length;
  const s = sheet(soortNaam, `
    <div class="muted small">${rijen.length} ${rijen.length === 1 ? 'product' : 'producten'} gevonden${res.onvolledig ? ' (de lijst was te lang, misschien mist er iets onderaan: maak dan nog een foto van het onderste stuk)' : ''}. Tik op een naam om hem te verbeteren, op de plek om hem te wisselen.${!bon && rijen.some(r => r.al) ? ' Wat al in huis is, staat uit.' : ''}</div>
    <div class="herk" id="herk">${rijen.map(rij).join('')}</div>
    <div class="chips"><button type="button" class="chip" data-alles="1">Alles aan</button><button type="button" class="chip" data-alles="0">Alles uit</button></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: `In de voorraad (${aantalAan()})`, value: 'ok' }]);
  const knop = () => { const b = s.el.querySelector('.btns > [data-i="1"]'); if (b) b.textContent = `In de voorraad (${aantalAan()})`; };
  const teken = r => { const el = s.el.querySelector(`[data-r="${r.i}"]`); el.outerHTML = rij(r); knop(); };
  s.el.addEventListener('input', e => {
    const inp = e.target.closest('[data-naam]'); if (!inp) return;
    const r = rijen[+inp.closest('[data-r]').dataset.r]; r.p.naam = inp.value;
  });
  s.el.addEventListener('click', e => {
    const all = e.target.closest('[data-alles]');
    if (all) { rijen.forEach(r => { r.aan = all.dataset.alles === '1'; teken(r); }); return; }
    const el = e.target.closest('[data-r]'); if (!el) return;
    const r = rijen[+el.dataset.r];
    if (e.target.closest('[data-aan]')) { r.aan = !r.aan; if (r.aan && !r.p.aantal) r.p.aantal = 1; teken(r); }
    else if (e.target.closest('[data-d]')) { r.p.aantal = V.stapHerkend(r.p.aantal, e.target.closest('[data-d]').dataset.d); r.aan = r.p.aantal > 0; teken(r); }
    else if (e.target.closest('[data-plek]')) { const ids = V.PLEKKEN.map(p => p.id); r.p.plek = ids[(ids.indexOf(r.p.plek) + 1) % ids.length]; r.p.sub = V.subVoor(r.p.naam, r.p.plek, r.p.cat); teken(r); }
  });
  const uit = await s.done;
  if (uit.value !== 'ok') return;
  const kies = rijen.filter(r => r.aan && r.p.aantal > 0 && r.p.naam.trim()).map(r => Object.assign(r.p, { naam: r.p.naam.trim() }));
  if (!kies.length) return toast('Niets aangevinkt.');
  kies.forEach(p => { delete p.zeker; delete p.bonregel; });
  toegevoegd(V.voegToe(kies));
}
// ================================================================ ZOEKEN: wat heb ik in huis?
const dichtTekst = it => (it.aantal > 0 && it.plek !== 'vriezer' && it.plek !== 'overig' && it.plek !== 'drank' ? 'dicht' : '');
/** Zoekresultaat: plek, aantal, datum en geopend of dicht. */
function zoekBits(it) {
  const p = V.PLEK[it.plek], s = subVan(it);
  return [`${esc(p.emoji)} ${p.naam}${s ? ' · ' + s.naam : ''}`, it.aantal > 0 ? aantalTekst(it) : 'op', it.tht ? (it.open ? 'opmaken vóór ' : 'houdbaar tot ') + nice(it.tht) : '', it.open ? 'geopend ' + nice(it.open) : dichtTekst(it)].filter(Boolean);
}
function renderZoek() {
  const r = V.zoekAlles(V.items, q);
  const rij = it => {
    const t = V.toestand(it, today());
    const bits = zoekBits(it);
    return `<div class="zr" data-zid="${esc(it.id)}"><span class="e">${emojiVan(it)}</span><div class="grow"><b>${esc(it.naam)}</b><span>${esc(bits.join(' · '))}</span>${t.prio <= 6 ? `<span style="color:${KLEUR[t.kleur]}">${esc(t.tekst)}</span>` : ''}</div><span class="badge ${it.aantal > 0 ? 'ja' : 'nee'}">${it.aantal > 0 ? 'Aanwezig' : 'Op'}</span></div>`;
  };
  const er = r.exact.filter(it => it.aantal > 0);
  let h = `<h2>Zoekresultaat: ${esc(q)}</h2>`;
  if (er.length) h += r.exact.map(rij).join('');
  else {
    h += `<div class="zr"><span class="e">🔍</span><div class="grow"><b>${esc(B.cap(q))}</b><span>Niet in huis${r.exact.length ? ' (op)' : ''}</span></div><span class="badge nee">Niet aanwezig</span></div>
      <button class="btn wide" type="button" data-zlijst>${icon('plus')}${esc(B.cap(q))} op de boodschappenlijst</button>`;
    if (r.exact.length) h += r.exact.map(rij).join('');
    if (r.vergelijkbaar.length) {
      h += `<h2>Mogelijk vergelijkbaar product</h2>` + r.vergelijkbaar.map(v => rij(v.item).replace('</div><span class="badge', `<span class="muted small" style="margin-top:4px">${esc(v.item.naam)} kan in sommige recepten als ${v.soort === 'gelijk' ? 'gelijkwaardig ' : ''}alternatief dienen${v.soort === 'gelijk' ? '' : ', maar geeft niet hetzelfde resultaat als ' + esc(q.toLowerCase())}. ${esc(v.tip)}</span></div><span class="badge`).replace('badge ja">Aanwezig', 'badge half">Aanwezig')).join('');
    }
  }
  $('#v-zoek').innerHTML = h;
}
