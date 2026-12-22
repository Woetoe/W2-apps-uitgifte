// reizen: tickets, codes, volledig scherm en foto's van documenten (uit pagina.js; wordt ervóór geladen, de functies zijn gewoon in de hele pagina te gebruiken).
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global $, AREA, D, QR_ICON, SOORT_KLEUR, TEMPLATES, TODO, bevestig, cur, data, esc, findTicket, fs: writable, icon,
   lastPub: writable, openReis, pngCache, pubT: writable, render, save, scanbaar, sheet, showDone, tab: writable, toast, whenText -- namen uit de andere scripts van deze pagina */
/* exported fotoKies, fsOpen, importExcel, tab, ticketsTab, widgetUitleg, zoekCodes -- gebruikt door de andere scripts van deze pagina */
function wanneerTekst(w, lang) {
  if (!w) return '';
  const d = D.date.days(Tickets.dagVan(w)), tijd = Tickets.tijdVan(w);
  const dag = d === 0 ? 'vandaag' : d === 1 ? 'morgen' : D.date.nice(Tickets.dagVan(w), lang ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
  return tijd ? dag + (lang ? ' · ' : ' ') + tijd : dag;
}
function ticketCard(x, trip) {
  const kleur = x.kleur || SOORT_KLEUR[x.soort] || SOORT_KLEUR.Ticket;
  const d = x.wanneer ? Tickets.dagVan(x.wanneer) : '';
  const rel = d ? D.date.days(d) : null;
  const dag = d ? (rel === 0 ? 'vandaag' : rel === 1 ? 'morgen' : D.date.nice(d, { weekday: 'short', day: 'numeric', month: 'short' })) : '';
  return `<button class="tk${Tickets.komt(x, trip) ? '' : ' old'}" type="button" data-ticket="${esc(x.id)}" style="--k:${esc(kleur)}"><span class="e">${Tickets.SOORT_EMOJI[x.soort] || '🎫'}</span>
    <span class="m"><b>${esc(x.titel)}</b><span>${esc(x.sub || (trip && !cur ? trip.naam : '') || Tickets.FMT_NAAM[x.fmt] || '')}</span></span>
    ${dag ? `<span class="w">${esc(dag)}${Tickets.tijdVan(x.wanneer) ? `<small>${esc(Tickets.tijdVan(x.wanneer))}</small>` : ''}</span>` : ''}
    <span class="q">${QR_ICON}</span></button>`;
}
/** Tickets die geweest zijn: inklapbaar kopje. */
function geweestTickets(oud, t) {
  if (!oud.length) return '';
  return `<div class="done-h" data-act="donetoggle">${showDone ? '▾' : '▸'} Geweest (${oud.length})</div>${showDone ? oud.map(x => ticketCard(x, t)).join('') : ''}`;
}
function ticketsTab(t) {
  const komend = Tickets.sorteer(t.tickets.filter(x => Tickets.komt(x, t)), t);
  const oud = Tickets.sorteer(t.tickets.filter(x => !Tickets.komt(x, t)), t).reverse();
  const kan = W2.herken.kanTicket(), docs = t.docs.filter(scanbaar).length;
  return `<div class="sec"><h2>Tickets <small>${t.tickets.length || ''}</small></h2><button class="btn" data-act="addticket" type="button">${icon('plus')}Toevoegen</button></div>
    ${komend.map(x => ticketCard(x, t)).join('') || `<p class="muted small">Instapkaarten, treinkaartjes, toegangsbewijzen: alles met een QR-code of streepjescode. Kies een pdf, screenshot of wallet-bestand (.pkpass); ${kan ? 'de app haalt de code eruit en' : 'een .pkpass werkt hier, codes uit een pdf of screenshot halen kan in de app op je telefoon. De app'} laat hem groot en scherp zien, met het scherm op volle helderheid.</p>`}
    ${geweestTickets(oud, t)}
    <div class="btns xl">${kan && docs ? `<button class="btn q" data-act="scandocs" type="button">${icon('search')}Zoek codes in documenten</button>` : ''}${D.inApp ? `<button class="btn q" data-act="widget" type="button">Widget</button>` : ''}</div>
    ${D.inApp ? '<p class="tk-hint">Zet de widget <b>W2 · Tickets</b> op je startscherm: dan staat je eerstvolgende ticket er meteen, zonder de app te openen.</p>' : ''}`;
}
/** Nieuwe tickets erbij, zonder dubbele (zelfde code). Geeft het aantal nieuwe. */
function addTickets(t, list) {
  const have = new Set(data.trips.flatMap(x => (x.tickets || []).map(Tickets.sleutel)));
  let n = 0;
  for (const x of list) { const k = Tickets.sleutel(x); if (have.has(k)) continue; have.add(k); t.tickets.push(x); n++; }
  return n;
}
/** Codes zoeken in documenten (pdf/afbeelding) van een reis en laten kiezen welke tickets erbij komen. */
async function zoekCodes(t, docs, stil) {
  if (!W2.herken.kanTicket()) { toast('Codes uitlezen kan in de app op je telefoon.'); return; }
  if (!docs.length) { toast('Geen pdf\'s of afbeeldingen bij deze reis.'); return; }
  const have = new Set(data.trips.flatMap(x => (x.tickets || []).map(Tickets.sleutel)));
  const cand = [];
  let fout = '';
  for (let i = 0; i < docs.length; i++) {
    const f = docs[i];
    toast(docs.length > 1 ? `Codes zoeken… ${i + 1} van ${docs.length}` : 'Codes zoeken…', 30000);
    let b64 = '';
    try { b64 = await D.files.get(AREA, f.id); } catch (e) { if (e instanceof D.Locked) { toast('Op slot: ontgrendel eerst.'); return; } continue; }
    if (!b64) continue;
    const pdf = /pdf/.test(f.mime || D.mimeOf(f.name) || '');
    const r = await W2.herken.ticket(b64, pdf);
    if (!r) { fout = 'geen antwoord van de app'; continue; }
    if (!r.ok) { fout = r.fout || 'lezen lukte niet'; continue; }
    if (r.codeFout) fout = r.codeFout;
    const naam = f.titel || (f.name || '').replace(/\.[^.]+$/, '');
    const lijst = (r.pas || []).map(it => Tickets.fromScan(it, { titel: naam, soort: { Vlucht: 'Vlucht', Verblijf: 'Verblijf', Huurauto: 'Huurauto', Excursie: 'Excursie' }[f.soort] || 'Ticket', ref: t.van, doc: f.id })).filter(Boolean);
    lijst.forEach((x, j) => { if (lijst.length > 1 && x.titel === naam) x.titel = `${naam} (${j + 1})`; });
    for (const x of lijst) { const k = Tickets.sleutel(x); if (have.has(k)) continue; have.add(k); cand.push(x); }
  }
  toast('');
  if (!cand.length) {
    if (!stil) toast(fout && /download|module|play/i.test(fout) ? 'De codelezer van Google wordt nog binnengehaald. Probeer het over een paar minuten opnieuw.' : 'Geen nieuwe scanbare codes gevonden.', 5000);
    else if (fout && /download|module/i.test(fout)) toast('De codelezer wordt nog binnengehaald; zoek later via Tickets › Zoek codes in documenten.', 5000);
    return;
  }
  const B = await Tickets.bwip().catch(() => null);
  const pv = x => x.crop ? `<img src="data:image/png;base64,${esc(x.crop)}" alt="">` : (B ? Tickets.svgSync(B, x) : QR_ICON);
  const r = await sheet(cand.length === 1 ? 'Code gevonden' : `${cand.length} codes gevonden`, `
    <p class="muted small" style="margin-top:0">Als ticket bewaren? Titel en tijd pas je daarna aan: open het ticket en tik op ⋯.</p>
    <div>${cand.map((x, i) => `<label class="cand"><input type="checkbox" name="c${i}" checked><span class="pv">${pv(x)}</span><span class="tx"><b>${esc(x.titel)}</b><span>${esc([x.sub, wanneerTekst(x.wanneer), Tickets.FMT_NAAM[x.fmt]].filter(Boolean).join(' · '))}</span></span></label>`).join('')}</div>`,
  [{ label: 'Niet nu', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
  if (r.value !== 'ok') return;
  const n = addTickets(t, cand.filter((x, i) => r.form['c' + i]));
  if (!n) return;
  await save();
  tab = 'tickets';
  render();
  toast(n === 1 ? 'Ticket bewaard' : n + ' tickets bewaard');
}
async function ticketForm(id) {
  const f = findTicket(id);
  if (!f) return;
  const x = f.t;
  const d = Tickets.dagVan(x.wanneer), tm = Tickets.tijdVan(x.wanneer);
  const doc = x.doc && f.trip.docs.find(z => z.id === x.doc);
  const r = await sheet('Ticket', `
    <label class="f">Titel<input class="in" name="titel" value="${esc(x.titel)}"></label>
    <label class="f">Onderregel<input class="in" name="sub" value="${esc(x.sub || '')}" placeholder="Bijv. KL 765 · stoel 12A"></label>
    <label class="f">Soort<select class="in" name="soort">${Tickets.SOORT.map(k => `<option ${k === x.soort ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    <div class="grid2"><label class="f">Datum<input class="in" type="date" name="dag" value="${esc(d)}"></label><label class="f">Tijd<input class="in" type="time" name="tijd" value="${esc(tm)}"></label></div>
    <span class="muted small">${esc(Tickets.FMT_NAAM[x.fmt] || x.fmt)}${doc ? ' · uit ' + esc(doc.titel || doc.name) : ''}${x.bron === 'pkpass' ? ' · wallet-bestand' : ''}</span>`,
  [{ label: 'Verwijderen', value: 'del', kind: 'danger' }, { label: 'Bewaren', value: 'ok', check: g => g.titel.trim() ? (g.tijd && !g.dag ? 'Kies ook een datum.' : '') : 'Geef het ticket een titel.' }]).done;
  if (r.value === 'ok') {
    Object.assign(x, { titel: r.form.titel.trim(), sub: r.form.sub.trim(), soort: r.form.soort, wanneer: r.form.dag ? r.form.dag + (r.form.tijd ? 'T' + r.form.tijd : '') : '' });
  } else if (r.value === 'del') {
    if (!(await bevestig(`Ticket <b>${esc(x.titel)}</b> weghalen? Het document zelf blijft bij de reis.`, 'Weghalen', true))) return;
    f.trip.tickets = f.trip.tickets.filter(z => z !== x);
  } else return;
  await save(); render();
}
async function widgetUitleg() {
  const on = D.get('tickets-widget', true);
  const r = await sheet('Widget Tickets', `<p style="margin-top:0">Houd je startscherm ingedrukt › <b>Widgets</b> › <b>W2 Apps</b> › <b>W2 · Tickets</b>. Je ziet dan je eerstvolgende ticket met de code; met ‹ › blader je door de komende tickets. Tik op de code voor het hele scherm op volle helderheid.</p>
    <p class="muted small">De widget toont de code zonder vingerafdruk of pincode, ook als Reizen op slot zit. Zo werkt het ook bij de gate.</p>
    <label class="f" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" name="on"${on ? ' checked' : ''} style="width:22px;height:22px;accent-color:var(--acc)">Tickets op de widget tonen</label>`,
  [{ label: 'Klaar', value: 'ok' }]).done;
  if (r.value === 'ok' && !!r.form.on !== on) { D.set('tickets-widget', !!r.form.on); lastPub = ''; publishSoon(); toast(r.form.on ? 'Widget toont je tickets' : 'Widget is leeg'); }
}
function publishSoon() { clearTimeout(pubT); pubT = setTimeout(publishTickets, 500); }
async function publishTickets() {
  if (!D.inApp || !window.W2 || !W2.publish) return;
  const list = D.get('tickets-widget', true) ? Tickets.komend(data.trips).slice(0, 12) : [];
  const out = [];
  for (const { t, trip } of list) {
    const it = Tickets.widgetItem(t, trip), k = Tickets.sleutel(t);
    try {
      if (!pngCache.has(k)) pngCache.set(k, await Tickets.png(t));
      const p = pngCache.get(k);
      if (p) Object.assign(it, p);
    } catch (e) { window.W2 && W2.stil && W2.stil(e, 'ticketplaatje'); }
    out.push(it);
  }
  const sig = JSON.stringify(out);
  if (sig === lastPub) { if (W2.vers) W2.vers('tickets'); return; }
  lastPub = sig;
  W2.publish('tickets', out);
}
function fsOpen(id, inTrip) {
  const f = findTicket(id);
  if (!f) return;
  let list;
  if (inTrip) { const k = Tickets.sorteer(inTrip.tickets.filter(x => Tickets.komt(x, inTrip)), inTrip); list = (k.includes(f.t) ? k : Tickets.sorteer(inTrip.tickets, inTrip)).map(t => ({ t, trip: inTrip })); }
  else { list = Tickets.komend(data.trips); if (!list.some(x => x.t === f.t)) list = [f]; }
  const el = document.createElement('div');
  el.className = 'fs';
  el.setAttribute('role', 'dialog');
  document.body.appendChild(el);
  fs = { el, list, i: Math.max(0, list.findIndex(x => x.t === f.t)), orig: false };
  W2.helder(true);
  W2.awake(true);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-fs]'); if (!b) return;
    const a = b.dataset.fs;
    if (a === 'x') fsClose();
    else if (a === 'prev' || a === 'next') fsGo(a === 'next' ? 1 : -1);
    else if (a === 'orig') { fs.orig = !fs.orig; fsShow(); }
    else if (a === 'edit') { const id = fs.list[fs.i].t.id; fsClose(); ticketForm(id); }
  });
  let x0 = null;
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) fsGo(dx < 0 ? 1 : -1); });
  fsShow();
}
function fsGo(d) { if (!fs || fs.list.length < 2) return; fs.i = (fs.i + d + fs.list.length) % fs.list.length; fs.orig = false; fsShow(); }
function fsClose() {
  if (!fs) return false;
  fs.el.remove(); fs = null;
  W2.helder(false);
  W2.awake(false);
  return true;
}
async function fsShow() {
  if (!fs) return;
  const { t: x, trip } = fs.list[fs.i];
  const kan = Tickets.kanTekenen(x);
  const orig = (fs.orig || !kan) && x.crop;
  const code = await fsCode(x, kan, orig);
  if (!fs) return;
  fs.el.innerHTML = `<div class="fs-top"><button type="button" data-fs="x" aria-label="Sluiten">×</button><span>${fs.list.length > 1 ? (fs.i + 1) + ' / ' + fs.list.length : ''}</span><button type="button" data-fs="edit" aria-label="Bewerken" style="font-size:22px">⋯</button></div>
    ${fsKaart(x, trip, code, { kan, orig })}
    ${fs.list.length > 1 ? '<div class="fs-nav"><button type="button" data-fs="prev">‹ Vorige</button><button type="button" data-fs="next">Volgende ›</button></div>' : '<div class="fs-nav"></div>'}`;
}

/** De code van een ticket: opnieuw getekend, of het origineel uit de foto als dat niet kan. */
async function fsCode(x, kan, orig) {
  let code = '';
  if (orig) code = `<img src="data:image/png;base64,${esc(x.crop)}" alt="Code">`;
  else if (kan) { try { code = await Tickets.svg(x); } catch (e) { code = ''; } }
  if (!code && x.crop) code = `<img src="data:image/png;base64,${esc(x.crop)}" alt="Code">`;
  if (!code) code = '<p style="color:#a00">Deze code kan niet getekend worden.</p>';
  return code;
}

/** Het ticket op het volle scherm: titel, code, tekst en velden. */
function fsKaart(x, trip, code, { kan, orig }) {
  const sq = !Tickets.LINEAIR[x.fmt] && x.fmt !== 'pdf417';
  const tekst = x.tekst || (Tickets.LINEAIR[x.fmt] && x.data && x.data.length <= 40 ? x.data : '');
  const doc = x.doc && trip.docs.find(z => z.id === x.doc);
  return `<div class="fs-b"><span class="r">${esc((trip.emoji || '✈️') + ' ' + trip.naam)}</span><h2>${esc(x.titel)}</h2>${x.sub ? `<span class="s">${esc(x.sub)}</span>` : ''}${x.wanneer ? `<span class="wn">${esc(wanneerTekst(x.wanneer, true))}</span>` : ''}
    <div class="fs-c ${Tickets.LINEAIR[x.fmt] ? 'lin' : sq ? 'sq' : ''}">${code}</div>
    ${tekst ? `<div class="fs-t">${esc(tekst)}</div>` : ''}
    ${kan && x.crop ? `<button class="fs-alt" type="button" data-fs="orig">${orig ? 'Opnieuw getekend tonen' : 'Origineel tonen'}</button>` : ''}
    ${x.velden && x.velden.length ? `<div class="fs-v">${x.velden.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
    ${doc ? `<p style="color:#777;font-size:13px;margin-top:14px">Uit ${esc(doc.titel || doc.name)}</p>` : ''}</div>`;
}
// ---------------------------------------------------------------- foto of screenshot laten lezen (Claude)
async function fotoKies(t) {
  if (!ReisFoto.klaar()) return geenSleutel();
  const r = await sheet('Foto lezen', `<div class="muted">Maak een foto van een boeking, voucher of scherm, of kies een screenshot (bv. een bevestigingsmail). Claude haalt eruit wat, wanneer en waar, en jij controleert het voordat het in <b style="color:var(--text)">${esc(t.naam)}</b> komt.</div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Screenshot kiezen', value: 'gal', kind: 'q' }, { label: 'Foto maken', value: 'cam' }]).done;
  if (!r.value) return;
  const f = await kiesFoto(r.value === 'cam');
  if (f) await fotoLees(t, f);
}
function kiesFoto(camera) {
  return new Promise(res => {
    const inp = $('#pickfoto');
    inp.value = '';
    if (camera) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture');
    inp.onchange = () => res((inp.files || [])[0] || null);
    inp.click();
  });
}
async function geenSleutel() {
  if (!W2.inApp) return toast('Foto\'s laten lezen kan alleen in de app op je telefoon.', 4500);
  const r = await sheet('Claude aanzetten', `<div class="muted">Het lezen van foto's gaat via Claude. Zet hem eenmalig aan met de code van Wouter (of een eigen sleutel). Een foto kost ± 1 à 2 cent.</div>`,
    [{ label: 'Later', value: null, kind: 'q' }, { label: 'Aanzetten', value: 'ok' }]).done;
  if (r.value === 'ok' && window.W2AI) await W2AI.instellen();
}
async function fotoLees(t, file) {
  let url;
  try { url = await ReisFoto.verklein(file); } catch (e) { toast('Deze foto kon niet gelezen worden.'); return; }
  const bezig = sheet('Foto lezen', '<div class="lees"><div class="sp"></div><b>Claude leest de foto…</b><span class="muted small">Dit duurt meestal 5 à 15 seconden.</span></div>', [{ label: 'Annuleren', value: null, kind: 'q' }]);
  let res, weg = false;
  bezig.done.then(() => { weg = true; });
  try { res = await ReisFoto.lees(url, { naam: t.naam, bestemming: t.bestemming, van: t.van, tot: t.tot }); }
  catch (e) { if (!weg) bezig.close(null); if (!weg) toast(e.message, 6000); return; }
  if (weg) return;
  bezig.close(null);
  if (!res.items.length) {
    if (await bevestig('Claude vond op deze foto niets voor de reis. Wel als document bewaren?', 'Bewaren')) { await fotoDoc(t, url, 'Foto', 'Document'); await save(); render(); }
    return;
  }
  let doc = false, plan = false;
  const tel = { gegevens: 0, pak: 0, n: 0 };
  for (const it of res.items) {
    const r = await sheet(`${ReisFoto.SOORT_EMOJI[it.soort] || '📌'} Klopt dit?`, fotoForm(t, it), [{ label: res.items.length > 1 ? 'Overslaan' : 'Annuleren', value: null, kind: 'q' }, { label: 'In de reis zetten', value: 'ok', check: f => f.titel.trim() ? '' : 'Geef het een naam.' }]).done;
    if (r.value !== 'ok') continue;
    const f = r.form;
    it.titel = f.titel.replace(/[:·]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (f.datum) it.datum = f.datum; else delete it.datum;
    if (f.tijd) it.tijd = f.tijd; else delete it.tijd;
    it.plek = f.plek.trim(); if (!it.plek) delete it.plek;
    it.uitleg = f.uitleg.trim(); if (!it.uitleg) delete it.uitleg;
    const n = ReisFoto.zetInReis(t, it, { plan: f.plan, gegevens: f.gegevens, pak: f.pak });
    plan = plan || n.plan; tel.gegevens += n.gegevens; tel.pak += n.pak; tel.n++;
    if (f.doc && !doc) { await fotoDoc(t, url, it.titel, ReisFoto.SOORT_DOC[it.soort]); doc = true; }
  }
  if (!tel.n) return;
  await save();
  if (plan) tab = 'plan';
  render();
  toast(['In de reis gezet', plan && 'Planning', tel.gegevens && tel.gegevens + ' gegevens', tel.pak && tel.pak + ' op de paklijst', doc && 'foto bij Documenten'].filter(Boolean).join(' · '), 4500);
}
function fotoForm(t, it) {
  const chk = (name, on, titel, sub) => `<label class="chk"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}><span>${titel}${sub ? `<small>${esc(sub)}</small>` : ''}</span></label>`;
  const extra = [it.aanbieder, it.personen && it.personen + ' pers.', it.boekingscode && 'boeking ' + it.boekingscode, it.annuleren && 'gratis annuleren tot ' + ReisFoto.dagKop(it.annuleren.slice(0, 10)) + it.annuleren.slice(10)].filter(Boolean).join(' · ');
  return `
    <label class="f">Wat<input class="in" name="titel" value="${esc(it.titel)}" maxlength="40" autocomplete="off"></label>
    <div class="grid2"><label class="f">Datum<input class="in" type="date" name="datum" value="${esc(it.datum || '')}" ${t.van ? `min="${esc(t.van)}" max="${esc(t.tot || t.van)}"` : ''}></label><label class="f">Tijd<input class="in" type="time" name="tijd" value="${esc(it.tijd || '')}"></label></div>
    <label class="f">Waar verzamelen<input class="in" name="plek" value="${esc(it.plek || it.adres || '')}" autocomplete="off"></label>
    ${it.pluscode ? `<div class="muted small" style="margin-top:-4px">📍 ${esc(it.pluscode)}</div>` : ''}
    <label class="f">Uitleg<textarea class="in" name="uitleg" style="min-height:70px">${esc(it.uitleg || '')}</textarea></label>
    ${extra ? `<div class="muted small">${esc(extra)}</div>` : ''}
    ${it.inbegrepen ? `<div class="muted small">Inbegrepen: ${esc(it.inbegrepen.join(', '))}</div>` : ''}
    ${it.datum ? '' : '<div class="muted small" style="color:#ffb020">Geen datum op de foto. Kies er een, anders komt het onderaan Planning.</div>'}
    <div style="display:grid;gap:8px;margin-top:4px">
      ${chk('plan', true, 'In Planning', it.datum ? ReisFoto.dagKop(it.datum) : 'onderaan, zonder dag')}
      ${chk('gegevens', !!(it.plek || it.adres || it.pluscode || it.boekingscode || it.telefoon || it.annuleren), 'Bij Gegevens', [it.plek || it.adres || it.pluscode ? 'ophaalpunt met kaart' : '', it.boekingscode ? 'boekingscode' : '', it.annuleren ? 'annuleren' : ''].filter(Boolean).join(', '))}
      ${it.meenemen ? chk('pak', true, 'Meenemen op de paklijst', it.meenemen.join(', ')) : ''}
      ${chk('doc', true, 'Foto bij Documenten', '')}
    </div>`;
}
/** De (verkleinde) foto als document bij de reis. */
async function fotoDoc(t, url, titel, soort) {
  try {
    const blob = await (await fetch(url)).blob();
    const f = await D.files.put(AREA, new File([blob], (titel || 'Foto').replace(/[\\/:*?"<>|]/g, ' ') + '.jpg', { type: 'image/jpeg' }));
    f.titel = titel || 'Foto';
    f.soort = soort || 'Document';
    t.docs.push(f);
  } catch (e) { toast('Foto bewaren lukte niet: ' + e.message); }
}
// ---------------------------------------------------------------- Excel-import

/** Eén reis uit Excel verwerken (zie samenvoegen.js): 'vervang' = bestand is leidend, 'aanvul' = alleen aanvullen. */
function mergeTrip(src, dry, mode) {
  return ReisSamenvoegen.verwerk(data.trips, src, { mode, dry, templates: TEMPLATES, todo: TODO, uid: D.uid });
}
/** Excel-bestand laden (uit de bestandskiezer of via Delen naar W2). */
/** Wat er in een reis uit Excel zit: gegevens, paklijst, te regelen. */
function reisOnderdelen(p) {
  return [p.codes && `${p.codes} gegevens`, p.pak && `${p.pak} paklijst`, p.todo && `${p.todo} te regelen`].filter(Boolean);
}
async function importExcel(file) {
  let res;
  try { res = await XLSX.parse(await file.arrayBuffer()); }
  catch (err) { toast('Inlezen lukte niet: ' + err.message, 6000); return; }
  if (!res.trips.length) { toast('Geen reizen gevonden in ' + file.name + '.', 5000); return; }
  const prev = res.trips.map(src => mergeTrip(src, true, 'vervang'));
  const what = p => p.nieuw ? reisOnderdelen(p).join(' · ') || 'leeg'
    : reisOnderdelen(p).map(x => x + ' nieuw of anders').concat(p.notities ? ['notities'] : [], p.weg ? [`${p.weg} weg`] : []).join(' · ') || 'niets veranderd';
  const bestaand = prev.some(p => !p.nieuw);
  const r = await sheet('Uit Excel laden', `<div class="imp">
    <p class="muted small" style="margin-top:0">${esc(file.name)}</p>
    <div class="list">${prev.map(p => `<div class="row"><span class="ico">${esc(p.trip.emoji || '✈️')}</span><span class="grow"><b>${esc(p.trip.naam)}</b><span class="sub">${p.nieuw ? 'Nieuw' : 'Bijwerken'} · ${esc(whenText(p.trip))}<br>${what(p)}</span></span></div>`).join('')}</div>
    ${res.warnings.length ? `<div class="warn"><b>Let op</b>${res.warnings.map(w => `<div>${esc(w)}</div>`).join('')}</div>` : ''}
    <p class="muted small">${bestaand ? 'Het bestand is leidend: gegevens, paklijst, te regelen en notities worden vervangen door wat erin staat. Wat je al had afgevinkt blijft afgevinkt; documenten en tickets blijven staan. Liever niets weggooien? Kies <b style="color:var(--text)">Alleen aanvullen</b>.' : 'Tickets voeg je daarna per reis toe bij Documenten.'}</p></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }].concat(bestaand ? [{ label: 'Alleen aanvullen', value: 'aanvul', kind: 'q' }] : [],
    [{ label: bestaand ? 'Bijwerken' : res.trips.length > 1 ? `${res.trips.length} reizen laden` : 'Laden', value: 'vervang' }])).done;
  if (r.value !== 'vervang' && r.value !== 'aanvul') return;
  const done = res.trips.map(src => mergeTrip(src, false, r.value));
  await save();
  toast(done.length > 1 ? `${done.length} reizen bijgewerkt` : `${done[0].trip.naam} ${done[0].nieuw ? 'geladen' : 'bijgewerkt'}`);
  if (done.length === 1) openReis(done[0].trip.id); else render();
}
