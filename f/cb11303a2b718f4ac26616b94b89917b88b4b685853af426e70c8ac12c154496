// judo: tabblad Termen: Japanse woorden leren op drie manieren, opzoeken, en zelf toevoegen, aanpassen of weghalen.
// Alleen functies en eigen gegevens; de rest (sheet, esc, app …) komt uit pagina.js.
/* global sheet, esc, $, $$, icon, toast, bevestig, D, app, view, data, delen, prog */
/* exported renderTermen, termKlik, termForm, termStart */

const TF = W2D.idb('w2-judo-foto');
const { SOORTEN } = JudoTermen;
const leer = Object.assign({ v: 1, bak: {}, eigen: [], weg: {}, pas: {}, foto: {}, dagen: {}, groep: 'examen', aantal: 10 }, W2D.get('judo-termen', null) || {});
const leerSave = () => W2D.set('judo-termen', leer);
const termen = () => JudoLeer.lijst(JudoTermen.TERMEN, leer);
const termBij = naam => JudoLeer.zoek(termen(), naam);
let ronde = null, zoekt = '';

const MANIER = {
  h: { e: '🃏', naam: 'Herkennen', uitleg: 'Zie de term, bedenk wat het is, draai om' },
  a: { e: '👆', naam: 'Andersom', uitleg: 'Zie de betekenis, tik de Japanse term aan' },
  i: { e: '🗂️', naam: 'Indelen', uitleg: 'Arm, heup, been, offer, houdgreep …?' },
  mix: { e: '🔀', naam: 'Mix', uitleg: 'Alle drie door elkaar' }
};
/** Groepen om te oefenen. */
const GROEP = {
  examen: ['Voor mijn examen', t => examenIds().has(t.id)],
  worp: ['Worpen', t => ['te', 'koshi', 'ashi', 'ma', 'yoko'].includes(t.s)],
  grond: ['Grond', t => ['osae', 'shime', 'kansetsu'].includes(t.s)],
  over: ['Overnames en kantelen', t => ['over', 'kantel'].includes(t.s) || !!t.ook],
  woord: ['Woorddelen', t => t.s === 'woord'],
  begrip: ['Begrippen', t => ['groep', 'prin', 'grip', 'pos', 'val', 'oef', 'kata'].includes(t.s)],
  mat: ['Mat en wedstrijd', t => ['wed', 'dojo', 'tel'].includes(t.s)],
  eigen: ['Eigen termen', t => !!t.eigen],
  alles: ['Alles', () => true]
};
let exCache = null;
/** Alles uit je examenprogramma, plus de groepsnamen en principes die de examinator gebruikt. */
function examenIds() {
  if (exCache) return exCache;
  const alle = termen(), s = new Set(alle.filter(t => ['groep', 'prin'].includes(t.s)).map(t => t.id));
  delen().forEach(d => d.items.forEach(it => { const t = JudoLeer.zoek(alle, it.n); if (t) s.add(t.id); }));
  ['yaku-soku-geiko', 'nage-no-kata', 'katame-no-kata', 'kumi-kata', 'tori', 'uke', 'hikikomi-waza', 'kaeshi-waza'].forEach(i => s.add(i));
  exCache = s;
  return s;
}

// ---------------------------------------------------------------- plaatje: waar zit de kracht?
/** Poppetje met het lichaamsdeel in kleur (eigen tekening, geen foto van de techniek). */
function figuur(s) {
  const L = (d, aan) => `<path d="${d}" fill="none" stroke="${aan ? 'var(--acc)' : '#8b90a8'}" stroke-width="${aan ? 9 : 7}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const kop = (x, y, aan) => `<circle cx="${x}" cy="${y}" r="9" fill="${aan ? 'var(--acc)' : '#8b90a8'}"/>`;
  const svg = (inh, tekst) => `<svg class="fig" viewBox="0 0 120 100" role="img" aria-label="${tekst}">${inh}</svg>`;
  const mat = '<path d="M8 94h104" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/>';
  const staand = (arm, heup, been, nek, elleboog) => svg(mat + L('M60 30v24', nek === 2) + L('M58 34L38 46l-10-12', arm) + L('M62 34l20 12 10-12', arm) + L('M58 60L46 90', been) + L('M62 60l14 14 16-4', been)
    + `<ellipse cx="60" cy="57" rx="${heup ? 15 : 9}" ry="${heup ? 9 : 6}" fill="${heup ? 'var(--acc)' : '#8b90a8'}"/>` + kop(60, 17) + (nek ? '<path d="M50 28h20" stroke="var(--acc)" stroke-width="8" stroke-linecap="round"/>' : '')
    + (elleboog ? '<circle cx="38" cy="46" r="8" fill="none" stroke="var(--acc)" stroke-width="5"/><circle cx="82" cy="46" r="8" fill="none" stroke="var(--acc)" stroke-width="5"/>' : ''), 'Poppetje met het gebruikte lichaamsdeel in kleur');
  if (s === 'te') return staand(1); if (s === 'koshi') return staand(0, 1); if (s === 'ashi') return staand(0, 0, 1);
  if (s === 'shime') return staand(0, 0, 0, 1); if (s === 'kansetsu') return staand(0, 0, 0, 0, 1);
  if (s === 'ma') return svg(mat + kop(24, 80, 1) + L('M36 82h28', 1) + L('M64 82l8-26', 1) + '<path d="M96 50A34 34 0 0 0 34 44" fill="none" stroke="#8b90a8" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M34 44l-3-12M34 44l12-3" stroke="#8b90a8" stroke-width="5" stroke-linecap="round"/>', 'Tori ligt op de rug, uke gaat over hem heen');
  if (s === 'yoko') return svg(mat + kop(30, 60, 1) + L('M38 66l24 14', 1) + L('M62 80l36 6', 1) + L('M40 68l-10 18', 1) + '<path d="M50 40h42M80 30l12 10-12 10" fill="none" stroke="#8b90a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>', 'Tori valt op de zij, uke gaat opzij');
  if (s === 'osae') return svg(mat + kop(22, 82) + L('M34 84h64') + kop(54, 50, 1) + L('M58 60l14 10 26-2', 1) + L('M54 62L40 72', 1), 'Tori ligt boven op uke');
  if (s === 'over') return '<div class="fig em">🔄</div>';
  if (s === 'kantel') return '<div class="fig em">⤵️</div>';
  return `<div class="fig em">${(SOORTEN[s] || {}).e || '🥋'}</div>`;
}
const beeld = t => leer.foto[t.id] ? `<img class="tfoto" data-tf="${esc(leer.foto[t.id])}" alt="Jouw foto bij ${esc(t.jp)}">` : figuur(t.s);
/** Foto's uit de opslag in het scherm zetten. */
async function fotosLaden(el) {
  for (const img of $$('img[data-tf]', el || app)) { const v = UI.foto(await TF.get(img.dataset.tf)); if (v) img.src = v; else img.remove(); }
}
const soortNaam = t => SOORTEN[t.s].naam + (t.ook ? ' · ook ' + (t.ook === 'over' ? 'een overname' : 'een kanteltechniek') : '');
/** Uitleg van een term, voor het blad van een techniek. */
const termBlok = t => `<div class="tb">${beeld(t)}<div class="grow"><b>${esc(t.nl)}</b><span>${esc(t.hoe || '')}</span><span class="pill">${esc(soortNaam(t))}</span></div></div>`;

// ---------------------------------------------------------------- overzicht
const inGroep = () => termen().filter((GROEP[leer.groep] || GROEP.alles)[1]);
function renderTermen() {
  exCache = null;
  if (ronde) return renderVraag();
  const l = inGroep(), c = JudoLeer.telling(l, leer), p = l.length ? Math.round(c[2] / l.length * 100) : 0;
  app.innerHTML = `
    <div class="chips scroll">${Object.entries(GROEP).map(([k, [n]]) => `<button type="button" class="chip${k === leer.groep ? ' on' : ''}" data-tg="${k}">${n}</button>`).join('')}</div>
    <div class="card"><div class="rij"><b class="kop grow">${esc(GROEP[leer.groep][0])}</b><span class="muted small">${l.length} termen</span></div>
      <div class="stack"><i style="width:${l.length ? c[2] / l.length * 100 : 0}%;background:#5ee07a"></i><i style="width:${l.length ? c[1] / l.length * 100 : 0}%;background:#ffc83d"></i></div>
      <div class="legend"><span style="--c:#5ee07a">${c[2]} zit erin (${p}%)</span><span style="--c:#ffc83d">${c[1]} bezig</span><span style="--c:var(--line)">${c[0]} nieuw</span></div></div>
    <div class="manieren">${Object.entries(MANIER).map(([k, m]) => `<button type="button" data-ts="${k}" ${l.length ? '' : 'disabled'}><span>${m.e}</span><b>${m.naam}</b><small>${m.uitleg}</small></button>`).join('')}</div>
    <div class="rij"><span class="muted small grow">Per ronde</span><div class="seg klein">${[10, 20, 40].map(n => `<button type="button" data-tn="${n}" class="${leer.aantal === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <h2>Opzoeken</h2>
    <input class="in" id="tz" value="${esc(zoekt)}" placeholder="Zoek in alle termen, Japans of Nederlands">
    <div id="tl"></div>
    <div class="btns"><button class="btn q" data-tnieuw="1" type="button">${icon('plus')}Term toevoegen</button>${Object.keys(leer.weg).length ? `<button class="btn q" data-tterug="1" type="button">${Object.keys(leer.weg).length} weggehaald: terugzetten</button>` : ''}</div>
    <p class="muted small">Worpen en grondtechnieken zijn ingedeeld volgens de Kodokan-lijst. Het poppetje laat zien welk lichaamsdeel het werk doet; zet er je eigen foto bij door op een term te tikken.</p>`;
  $('#tz').addEventListener('input', e => { zoekt = e.target.value; termLijst(); });
  termLijst();
}
function termLijst() {
  const q = zoekt.trim().toLowerCase(), n = JudoLeer.norm(q);
  const l = (q ? termen().filter(t => (n && JudoLeer.norm(t.jp + (t.alias || '')).includes(n)) || (t.nl + ' ' + SOORTEN[t.s].naam).toLowerCase().includes(q)) : inGroep());
  $('#tl').innerHTML = l.length ? `<div class="tlijst">${l.map(t => `<button type="button" data-t="${esc(t.id)}"><i class="s${JudoLeer.stand(leer, t.id)}"></i><span class="grow"><b>${esc(t.jp)}</b><small>${esc(t.nl)}</small></span><span class="end">${esc(SOORTEN[t.s].naam)}</span></button>`).join('')}</div>` : `<div class="empty"><b>${q ? 'Niets gevonden' : 'Nog geen termen'}</b>Voeg hem zelf toe.</div>`;
}

// ---------------------------------------------------------------- een ronde oefenen
function termStart(m) {
  const l = inGroep(), v = JudoLeer.ronde(l, leer, m, leer.aantal, D.date.today());
  if (!v.length) return;
  ronde = { m, v, i: 0, goed: 0, fout: [], om: false, uit: null, n: v.length };
  vraagKlaar(); renderTermen(); scrollTo(0, 0);
}
/** Antwoordknoppen één keer bepalen, zodat ze blijven staan na je antwoord. */
function vraagKlaar() {
  const q = ronde.v[ronde.i];
  ronde.om = false; ronde.uit = null; ronde.gekozen = null;
  if (q && q.m === 'a') ronde.k = JudoLeer.keuzes(q.t, termen());
  if (q && q.m === 'i') ronde.k = JudoLeer.indeling(q.t, SOORTEN);
}
const kopje = () => `<div class="rij"><button type="button" class="ib" data-tstop="1" aria-label="Stoppen">${icon('x')}</button><div class="bar grow"><i style="width:${ronde.i / ronde.v.length * 100}%"></i></div><span class="muted small">${ronde.i + 1}/${ronde.v.length}</span></div>`;
function renderVraag() {
  const q = ronde.v[ronde.i];
  if (!q) return renderKlaar();
  app.innerHTML = kopje() + ({ h: kaartHtml, a: andersomHtml, i: indeelHtml })[q.m](q.t);
  fotosLaden();
}
function kaartHtml(t) {
  return `<button type="button" class="kaart${ronde.om ? ' om' : ''}" data-tom="1" aria-label="Kaart omdraaien"><span class="kin"><span class="voor"${ronde.om ? ' aria-hidden="true"' : ''}><small>Wat betekent dit?</small><b>${esc(t.jp)}</b><small>Tik om te draaien</small></span>
    <span class="ach"${ronde.om ? '' : ' aria-hidden="true"'}>${beeld(t)}<b>${esc(t.nl)}</b><span>${esc(t.hoe || '')}</span><em class="pill">${esc(soortNaam(t))}</em></span></span></button>
    <div class="btns">${ronde.om ? '<button class="btn danger" data-th="0" type="button">Wist ik niet</button><button class="btn" data-th="1" type="button">Wist ik</button>' : '<button class="btn" data-tom="1" type="button">Draai om</button>'}</div>`;
}
function andersomHtml(t) {
  return `<div class="card vraag">${beeld(t)}<b>${esc(t.nl)}</b><span>${esc(t.hoe || '')}</span></div>
    <div class="opties">${ronde.k.map(x => `<button type="button" data-ta="${esc(x.id)}" class="${optieKleur(x.id === t.id, x.id)}" ${ronde.uit == null ? '' : 'disabled'}>${esc(x.jp)}</button>`).join('')}</div>${uitslag(t, ronde.gekozen && ronde.gekozen !== t.id ? (x => x ? `Jij koos ${esc(x.jp)}: ${esc(x.nl)}.` : '')(ronde.k.find(x => x.id === ronde.gekozen)) : '')}`;
}
function indeelHtml(t) {
  return `<div class="card vraag"><small class="muted">Wat voor type is dit?</small><b>${esc(t.jp)}</b></div>
    <div class="opties twee">${ronde.k.map(k => `<button type="button" data-ti="${k}" class="${optieKleur(JudoLeer.deeltGoed(t, k), k)}" ${ronde.uit == null ? '' : 'disabled'}>${esc(SOORTEN[k].naam)}${SOORTEN[k].jp ? `<small>${esc(SOORTEN[k].jp)}</small>` : ''}</button>`).join('')}</div>${uitslag(t, t.ook ? `Officieel ${esc(SOORTEN[t.s].naam.toLowerCase())}, maar je gebruikt hem ook als ${t.ook === 'over' ? 'overname' : 'kanteltechniek'}. Allebei goed.` : '')}`;
}
const optieKleur = (goed, id) => ronde.uit == null ? '' : goed ? 'goed' : id === ronde.gekozen ? 'fout' : 'dof';
function uitslag(t, extra) {
  if (ronde.uit == null) return '';
  return `<div class="card uitslag ${ronde.uit ? 'g' : 'f'}" role="status"><b>${ronde.uit ? 'Goed!' : 'Net niet.'} ${esc(t.jp)}</b><span>${esc(t.nl)}. ${esc(t.hoe || '')}</span>${extra ? `<span>${extra}</span>` : ''}</div><button class="btn wide" data-tv="1" type="button">Verder</button>`;
}
/** Antwoord verwerken; fout komt aan het eind van de ronde nog één keer terug. */
function antwoord(goed) {
  const q = ronde.v[ronde.i];
  if (!q.her) {
    JudoLeer.antwoord(leer, q.t.id, q.m, goed, D.date.today());
    const d = D.date.today(); leer.dagen[d] = (leer.dagen[d] || 0) + 1;
    if (goed) ronde.goed++; else { ronde.fout.push(q.t); ronde.v.push({ ...q, her: true }); }
    leerSave();
  }
}
function volgende1() { ronde.i++; vraagKlaar(); renderVraag(); scrollTo(0, 0); }
function renderKlaar() {
  const r = ronde;
  app.innerHTML = `<div class="card klaar"><div class="groot">${r.goed === r.n ? '🏆' : r.goed >= r.n * .7 ? '💪' : '🥋'}</div><b>${r.goed} van ${r.n} in één keer goed</b>
    ${r.fout.length ? `<div class="muted small">Deze komen snel terug:</div><div class="tlijst">${r.fout.map(t => `<button type="button" data-t="${esc(t.id)}"><span class="grow"><b>${esc(t.jp)}</b><small>${esc(t.nl)}</small></span></button>`).join('')}</div>` : '<div class="muted small">Alles goed. De volgende keer duurt het langer voor je ze weer ziet.</div>'}</div>
    <div class="btns"><button class="btn q" data-tstop="1" type="button">Klaar</button><button class="btn" data-ts="${r.m}" type="button">Nog een ronde</button></div>`;
}

// ---------------------------------------------------------------- bekijken, toevoegen, aanpassen, weghalen
async function termBlad(id) {
  const t = termen().find(x => x.id === id);
  if (!t) return;
  const b = sheet(t.jp, `${termBlok(t)}${t.alias ? `<div class="muted small">Ook geschreven als: ${esc(t.alias)}</div>` : ''}${t.gang ? '<div class="muted small">Gangbare naam; staat niet op de officiële Kodokan-lijst.</div>' : ''}
    <div class="btns"><button class="btn q" data-x="foto" type="button">${icon('camera')}${leer.foto[id] ? 'Andere foto' : 'Eigen foto'}</button>${SOORTEN[t.s].t ? `<button class="btn q" data-x="film" type="button">${icon('play')}Zoek filmpje</button>` : ''}</div>${leer.foto[id] ? '<button class="linkje" data-x="fotoweg" type="button">Foto weghalen</button>' : ''}`,
  [{ label: t.eigen ? 'Verwijderen' : 'Weghalen', value: 'weg', kind: 'danger' }, { label: 'Aanpassen', value: 'pas' }], { focus: false });
  fotosLaden(b.el);
  b.el.addEventListener('click', e => { const q = e.target.closest('[data-x]'); if (q) { if (q.dataset.x === 'film') filmpje(t); else b.close(q.dataset.x); } });
  const v = (await b.done).value;
  if (v === 'pas') return termForm(t);
  if (v === 'foto') return termFoto(t);
  if (v === 'fotoweg') { await TF.del(leer.foto[id]); delete leer.foto[id]; leerSave(); if (!ronde) renderTermen(); return termBlad(id); }
  if (v === 'weg') return termWeg(t);
}
function filmpje(t) {
  const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent('kodokan judo ' + t.jp.replace(/barai/, 'harai'));
  if (!(window.W2 && W2.openLink && W2.openLink(url))) window.open(url, '_blank', 'noopener');
}
async function termWeg(t) {
  if (t.eigen) {
    if (!(await bevestig(`<b>${esc(t.jp)}</b> verwijderen?`, 'Verwijderen', true))) return;
    leer.eigen = leer.eigen.filter(x => x.id !== t.id); delete leer.bak[t.id];
    if (leer.foto[t.id]) { await TF.del(leer.foto[t.id]); delete leer.foto[t.id]; }
  } else { leer.weg[t.id] = 1; toast('Weggehaald. Terugzetten kan onderaan de lijst.', 3000); }
  leerSave(); if (!ronde) renderTermen();
}
async function termForm(t) {
  const r = await sheet(t ? 'Term aanpassen' : 'Term toevoegen', `<label class="f">Japanse term<input class="in" name="jp" value="${esc(t ? t.jp : '')}" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Bv. sode-tsurikomi-goshi"></label>
    <label class="f">Betekenis<input class="in" name="nl" value="${esc(t ? t.nl : '')}"></label>
    <label class="f">Type<select class="in" name="s">${Object.entries(SOORTEN).map(([k, s]) => `<option value="${k}" ${(t ? t.s : 'te') === k ? 'selected' : ''}>${esc(s.naam)}${s.jp ? ' (' + esc(s.jp) + ')' : ''}</option>`).join('')}</select></label>
    <label class="f">Zo herken je hem (mag leeg)<textarea class="in" name="hoe">${esc(t ? t.hoe || '' : '')}</textarea></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => !f.jp.trim() || !f.nl.trim() ? 'Vul de term en de betekenis in.' : termen().some(x => (!t || x.id !== t.id) && x.jp.toLowerCase() === f.jp.trim().toLowerCase()) ? 'Die term staat er al.' : '' }], { focus: !t }).done;
  if (r.value !== 'ok') return;
  const v = { jp: r.form.jp.trim(), nl: r.form.nl.trim(), s: r.form.s, hoe: r.form.hoe.trim() };
  if (!t) leer.eigen.push({ id: 'e-' + D.uid(), ...v });
  else if (t.eigen) Object.assign(leer.eigen.find(x => x.id === t.id), v);
  else leer.pas[t.id] = v;
  leerSave(); if (!ronde) renderTermen();
  if (!t) toast('Toegevoegd. Tik erop om er een foto bij te zetten.', 3000);
}
function termFoto(t) {
  const inp = $('#tfile');
  inp.value = '';
  inp.onchange = async () => {
    const f = inp.files[0];
    if (!f) return;
    try {
      const k = D.uid(), oud = leer.foto[t.id];
      await TF.put(k, await fotoKlein(f, 900, .8));
      leer.foto[t.id] = k; leerSave();
      if (oud) await TF.del(oud);
      if (!ronde) renderTermen();
      termBlad(t.id);
    } catch (e) { toast('Deze foto kon niet gelezen worden.'); }
  };
  inp.click();
}
async function fotoKlein(blob, max, q) {
  const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(blob));
  const sc = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', q);
}

/** Tikken op het tabblad Termen. Geeft true als de tik hier hoorde. */
function termKlik(ds) {
  if (ds.tg) { leer.groep = ds.tg; leerSave(); renderTermen(); }
  else if (ds.tn) { leer.aantal = +ds.tn; leerSave(); renderTermen(); }
  else if (ds.ts) termStart(ds.ts);
  else if (ds.tstop) { ronde = null; renderTermen(); scrollTo(0, 0); }
  else if (ds.tom) { ronde.om = !ronde.om; renderKaartOm(); }
  else if (ds.th) { antwoord(ds.th === '1'); volgende1(); }
  else if (ds.ta) { const q = ronde.v[ronde.i]; ronde.gekozen = ds.ta; ronde.uit = ds.ta === q.t.id; antwoord(ronde.uit); renderVraag(); }
  else if (ds.ti) { const q = ronde.v[ronde.i]; ronde.gekozen = ds.ti; ronde.uit = JudoLeer.deeltGoed(q.t, ds.ti); antwoord(ronde.uit); renderVraag(); }
  else if (ds.tv) volgende1();
  else if (ds.t) termBlad(ds.t);
  else if (ds.tnieuw) termForm();
  else if (ds.tterug) { leer.weg = {}; leerSave(); renderTermen(); }
  else return false;
  return true;
}
/** Eerst laten draaien, dan pas de knoppen verversen. */
function renderKaartOm() {
  const k = $('.kaart'); if (k) k.classList.toggle('om', ronde.om);
  const om = ronde.om, i = ronde.i;
  setTimeout(() => { if (ronde && ronde.i === i && ronde.om === om) renderVraag(); }, 260);
}
