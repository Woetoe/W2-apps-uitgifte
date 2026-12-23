// Bak Yourself: het script van de pagina. Al het rekenwerk zit in reken.js (window.Bak).
'use strict';
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, app = $('#app');
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('plus');
D.recent('bak');

// recepten: [{id, titel, bron, ingr, stappen, vorm, zeker, keuze (id van je eigen vorm), t}] · vormen: [{id, soort, d/l/b/n/ml, hoog, aantal, t}]
let data = Object.assign({ recepten: [], vormen: [] }, D.get('bak', null) || {});
let tab = D.get('bak-tab', 'recepten'), cur = null, deel = null;
const strike = new Set();
const byId = id => data.recepten.find(r => r.id === id);
const vormById = id => data.vormen.find(v => v.id === id);
function bewaar() { D.set('bak', data); if (deel) deel.push(); render(); }

// ---------------------------------------------------------------- een bakvorm tekenen (van boven, op schaal)
/** cmBreed: hoeveel cm er in de breedte van het plaatje past; zo zijn twee vormen naast elkaar te vergelijken. */
function teken(v, cmBreed) {
  v = Bak.vorm(v);
  const M = Bak.VORMEN[v.soort].maat, k = 100 / cmBreed, rand = 'stroke="var(--muted)" stroke-width="3"', deeg = 'fill="var(--deeg)"';
  let s;
  if (M === 'rond') {
    const r = v.d * k / 2;
    s = `<circle cx="60" cy="60" r="${r.toFixed(1)}" ${deeg} ${rand}/>`;
    if (v.soort === 'tulband') s += `<circle cx="60" cy="60" r="${(r * .28).toFixed(1)}" fill="var(--panel)" ${rand}/>`;
    if (v.soort === 'springvorm') s += `<rect x="${(60 + r - 2).toFixed(1)}" y="52" width="7" height="16" rx="2" fill="var(--muted)"/>`;
    if (v.soort === 'taart') s += `<circle cx="60" cy="60" r="${(r + 1).toFixed(1)}" fill="none" stroke="var(--muted)" stroke-width="5" stroke-dasharray="4 3"/>`;
  } else if (M === 'gaten') {
    const kol = v.n <= 6 ? 3 : v.n <= 12 ? 4 : 6, rij = Math.ceil(v.n / kol), st = 100 / kol, r = st * .38, y0 = 60 - (rij - 1) * st / 2;
    s = Array.from({ length: v.n }, (_, i) => `<circle cx="${(10 + st / 2 + (i % kol) * st).toFixed(1)}" cy="${(y0 + Math.floor(i / kol) * st).toFixed(1)}" r="${r.toFixed(1)}" ${deeg} stroke="var(--muted)" stroke-width="2"/>`).join('');
  } else {
    const l = v.l * k, b = (M === 'vierkant' ? v.l : v.b) * k;
    s = `<rect x="${(60 - l / 2).toFixed(1)}" y="${(60 - b / 2).toFixed(1)}" width="${l.toFixed(1)}" height="${b.toFixed(1)}" rx="4" ${deeg} ${rand}/>`;
  }
  return `<svg class="v" viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`;
}
const breed = v => { v = Bak.vorm(v); return v.d || v.l || 30; };
const pct = f => (f >= 1.995 ? (Math.round(f * 10) / 10 + '×').replace('.', ',') : Math.round(f * 100) + '%');

// ---------------------------------------------------------------- schermen
function render() {
  const r = cur && byId(cur);
  $('#title').textContent = r ? '' : 'Bak Yourself';
  $('#fab').hidden = !!r || !(tab === 'vormen' ? data.vormen : data.recepten).length;
  app.innerHTML = r ? vRecept(r) : `<div class="seg"><button type="button" data-tab="recepten" class="${tab === 'recepten' ? 'on' : ''}">Recepten</button><button type="button" data-tab="vormen" class="${tab === 'vormen' ? 'on' : ''}">Mijn bakvormen</button></div>` + (tab === 'vormen' ? vVormen() : vLijst());
}
function vLijst() {
  if (!data.recepten.length) {
    return `<div class="empty"><b>Welk recept ga je bakken?</b>Zet er een recept van internet in. Je ziet in welke vorm het hoort en hoeveel je nodig hebt voor jouw eigen vorm.<br><button class="btn" type="button" data-a="erbij">${icon('plus')}Recept toevoegen</button></div>
      ${data.vormen.length ? '' : `<button class="row" type="button" data-tab="vormen"><span class="ico">🥮</span><span class="grow"><b>Zet je bakvormen erin</b><span class="sub">Dat hoeft maar één keer</span></span></button>`}`;
  }
  return `<div class="list">${data.recepten.slice().sort((a, b) => (b.t || 0) - (a.t || 0)).map(r => `<button class="row" type="button" data-r="${esc(r.id)}"><span class="ico">${teken(r.vorm, breed(r.vorm) * 1.05)}</span><span class="grow"><b>${esc(r.titel)}</b><span class="sub">${esc(Bak.vormTekst(r.vorm))}</span></span></button>`).join('')}</div>`;
}
function vVormen() {
  if (!data.vormen.length) return `<div class="empty"><b>Welke bakvormen heb je?</b>Meet de binnenkant van rand tot rand. De app rekent elk recept daarna om naar jouw vormen.<br><button class="btn" type="button" data-a="vorm">${icon('plus')}Bakvorm toevoegen</button></div>`;
  return `<div class="list">${data.vormen.map(v => `<button class="row" type="button" data-v="${esc(v.id)}"><span class="ico">${teken(v, 42)}</span><span class="grow"><b>${esc(Bak.vormTekst(v))}</b><span class="sub">${esc(hoogTekst(v))}</span></span></button>`).join('')}</div>`;
}
const hoogTekst = v => { const x = Bak.vorm(v); return x.ml ? `${x.ml} ml per holte` : `${String(x.hoog).replace('.', ',')} cm hoog, ± ${(Bak.inhoud(x) / 1000).toFixed(1).replace('.', ',')} liter`; };

/** De vorm waarin je dit recept bakt: gekozen, anders de best passende die je hebt. */
function mijnVorm(r) {
  if (r.keuze === 'recept') return null;
  return vormById(r.keuze) || (data.vormen.length ? Bak.passend(r.vorm, data.vormen)[0].v : null);
}
function vVergelijk(r, v, f) {
  const b = Math.max(breed(r.vorm), v ? breed(v) : 0) * 1.05;
  return `<div class="schaal"><button type="button" data-a="receptvorm"><small>Het recept</small>${teken(r.vorm, b)}<b>${esc(Bak.vormTekst(r.vorm))}</b><em>${r.zeker ? 'Aanpassen' : 'Klopt dit?'}</em></button>
    <button type="button" class="mijn" data-a="kies"><small>Jij bakt in</small>${teken(v || r.vorm, b)}<b>${esc(Bak.vormTekst(v || r.vorm))}</b><em>${data.vormen.length ? 'Andere vorm' : 'Jouw vorm invullen'}</em></button></div>
    ${r.zeker ? '' : '<div class="notice">De maat van de vorm staat niet duidelijk in het recept. Dit is een schatting: tik op de linkervorm om hem goed te zetten.</div>'}
    ${v ? `<div class="deel"><b>${pct(f)}</b><span class="muted">van het recept past in jouw vorm</span></div>` : ''}`;
}
function vIngr(r, p) {
  return `<h2>Dit heb je nodig</h2><div class="card ing">${p.regels.map((x, i) => {
    const klein = [x.anders && p.f !== 1 || /[a-z]/i.test(x.hoev) && x.anders ? 'Recept: ' + x.origineel : '', x.opm].filter(Boolean).join(' · ');
    return `<div class="check${strike.has(i) ? ' on' : ''}" data-ing="${i}"><span class="box">${strike.has(i) ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><span class="t">${x.hoev ? `<b>${esc(x.hoev)}</b> ` : ''}${esc(x.naam)}${klein ? `<small>${esc(klein)}</small>` : ''}</span></div>`;
  }).join('')}</div>`;
}
function vRecept(r) {
  const v = mijnVorm(r), f = v ? Bak.factor(r.vorm, v) : 1, p = Bak.plan(r.ingr, f);
  const op = v ? Bak.letOp(r.vorm, v, f) : [], t = v ? Bak.tijdAdvies(r.vorm, v, r.stappen) : null;
  return `<h2 class="rtitle sel">${esc(r.titel)}</h2>
    ${r.bron ? `<div><button class="bron" type="button" data-a="bron">${icon('open')}Bron: ${esc(WebRecept.host(r.bron) || r.bron)}</button></div>` : ''}
    ${vVergelijk(r, v, p.f)}
    ${Math.abs(p.f - f) > .004 ? `<p class="muted small" style="margin:0">Precies passend zou ${pct(f)} zijn. Het hele recept is iets bijgesteld, zodat de eieren uitkomen.</p>` : ''}
    ${op.map(x => `<div class="notice">${esc(x)}</div>`).join('')}
    ${vIngr(r, p)}
    ${t ? `<h2>Baktijd</h2><div class="card tijd">${t.min ? `<span class="n">± ${t.min} min</span>` : ''}<span>${t.prik ? `Kijk vanaf ${t.prik} minuten of het gaar is. Bij cake helpt een satéprikker: die moet er droog uitkomen. ` : ''}<span class="muted">${esc(t.tekst)}</span></span></div>` : ''}
    ${r.stappen.length ? `<h2>Bereiding</h2>${p.f !== 1 ? '<p class="muted small" style="margin:0">Wat dikgedrukt is, is omgerekend naar jouw vorm. Een baktijd in de tekst is nog die van het recept: gebruik die van hierboven.</p>' : ''}<ol class="steps sel">${r.stappen.map(s => `<li><span>${Bak.stapDelen(s, p.f).map(d => d.om ? `<b>${esc(d.t)}</b>` : esc(d.t)).join('')}</span></li>`).join('')}</ol>` : ''}
    <div class="btns" style="margin-top:10px"><button class="btn q" type="button" data-a="bewerk">${icon('edit')}Bewerken</button><button class="btn danger" type="button" data-a="weg">${icon('trash')}Verwijderen</button></div>`;
}

// ---------------------------------------------------------------- bladen: bakvorm
function velden(v) {
  v = Bak.vorm(v);
  const S = Bak.VORMEN[v.soort], g = (naam, label, w) => `<label class="f">${label}<input class="in" name="${naam}" inputmode="decimal" autocomplete="off" value="${esc(String(w).replace('.', ','))}"></label>`;
  return `<label class="f heel">Soort<select class="in" name="soort">${Object.entries(Bak.VORMEN).map(([k, x]) => `<option value="${k}" ${k === v.soort ? 'selected' : ''}>${esc(x.naam)}</option>`).join('')}</select></label>
    ${S.maat === 'rond' ? g('d', 'Doorsnede (cm)', v.d) : ''}${S.maat === 'recht' ? g('l', 'Lengte (cm)', v.l) + g('b', 'Breedte (cm)', v.b) : ''}${S.maat === 'vierkant' ? g('l', 'Zijde (cm)', v.l) : ''}
    ${S.maat === 'gaten' ? g('n', 'Aantal holtes', v.n) + g('ml', 'Inhoud per holte (ml)', v.ml) : g('hoog', 'Hoogte (cm)', v.hoog)}
    ${S.maat === 'gaten' ? '' : g('aantal', 'Hoeveel vormen', v.aantal)}`;
}
/** Bij een andere soort de juiste maten vragen (met gewone maten alvast ingevuld). */
function koppelVelden(el) {
  el.addEventListener('change', e => { if (e.target.name === 'soort') $('.velden', el).innerHTML = velden({ soort: e.target.value }); });
}
const GRENS = { d: [5, 60, 'Doorsnede'], l: [5, 60, 'Lengte'], b: [5, 60, 'Breedte'], hoog: [1, 30, 'Hoogte'], n: [1, 48, 'Aantal holtes'], ml: [10, 400, 'Inhoud per holte'], aantal: [1, 6, 'Aantal vormen'] };
function foutIn(f) {
  for (const [k, [a, b, naam]] of Object.entries(GRENS)) if (f[k] !== undefined) { const n = +String(f[k]).replace(',', '.'); if (!(n >= a && n <= b)) return `${naam}: vul een getal in van ${a} tot ${b}.`; }
  return '';
}
async function vormBlad(titel, v, extra) {
  const s = sheet(titel, `<div class="velden">${velden(v)}</div>`, [{ label: extra ? 'Verwijderen' : 'Annuleren', value: extra || null, kind: extra ? 'danger' : 'q' }, { label: 'Bewaren', value: 'ok', check: foutIn }]);
  koppelVelden(s.el);
  const r = await s.done;
  return r.value === 'ok' ? Bak.vorm(r.form) : r.value;
}
async function eigenVorm(oud) {
  const v = await vormBlad(oud ? 'Bakvorm aanpassen' : 'Bakvorm toevoegen', oud || { soort: 'springvorm' }, oud ? 'weg' : '');
  if (!v) return null;
  if (v === 'weg') {
    if (await bevestig(`<b>${esc(Bak.vormTekst(oud))}</b> weghalen uit je bakvormen?`, 'Weghalen', true)) { data.vormen = data.vormen.filter(x => x.id !== oud.id); bewaar(); }
    return null;
  }
  const n = Object.assign({ id: oud ? oud.id : D.uid(), t: Date.now() }, v);
  data.vormen = oud ? data.vormen.map(x => x.id === oud.id ? n : x) : data.vormen.concat(n);
  bewaar();
  return n;
}
async function kiesVorm(r) {
  if (!data.vormen.length) { const n = await eigenVorm(null); if (n) { r.keuze = n.id; bewaar(); } return; }
  const nu = mijnVorm(r);
  const s = sheet('Waarin ga je bakken?', `<div class="list">${Bak.passend(r.vorm, data.vormen).map(x => `<button class="row" type="button" data-k="${esc(x.v.id)}"><span class="ico">${teken(x.v, 42)}</span><span class="grow"><b>${esc(Bak.vormTekst(x.v))}</b><span class="sub">${pct(x.f)} van het recept</span></span>${nu && nu.id === x.v.id ? icon('check', 'width="22" height="22"') : ''}</button>`).join('')}
    <button class="row" type="button" data-k="recept"><span class="ico">📖</span><span class="grow"><b>Zoals in het recept</b><span class="sub">Niet omrekenen naar een andere vorm</span></span></button>
    <button class="row" type="button" data-k="nieuw"><span class="ico">${icon('plus')}</span><span class="grow"><b>Andere bakvorm toevoegen</b></span></button></div>`, []);
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) s.close(b.dataset.k); });
  const k = (await s.done).value;
  if (!k) return;
  const n = k === 'nieuw' ? await eigenVorm(null) : null;
  if (k === 'nieuw' && !n) return;
  r.keuze = n ? n.id : k;
  bewaar();
}

// ---------------------------------------------------------------- recept erin zetten
const LEEG = { titel: '', ingr: [], stappen: [], bron: '' };
async function erbij() {
  const kan = W2.page.available();
  const s = sheet('Recept toevoegen', `<div class="list">
    ${kan ? `<button class="row" type="button" data-k="link"><span class="ico">${icon('link')}</span><span class="grow"><b>Link van een website</b><span class="sub">De app haalt het recept op</span></span></button>` : ''}
    <button class="row" type="button" data-k="plak"><span class="ico">📋</span><span class="grow"><b>Tekst plakken</b><span class="sub">Kopieer het recept van de website</span></span></button>
    <button class="row" type="button" data-k="mijn"><span class="ico">🍲</span><span class="grow"><b>Uit mijn Recepten</b><span class="sub">Een recept dat al in W2 staat</span></span></button>
    <button class="row" type="button" data-k="typ"><span class="ico">${icon('edit')}</span><span class="grow"><b>Zelf typen</b></span></button></div>
    ${kan ? '' : '<div class="muted small">Een link ophalen kan alleen in de Android-app.</div>'}`, []);
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) s.close(b.dataset.k); });
  const k = (await s.done).value;
  if (k === 'link') return linkBlad();
  if (k === 'plak') return plakBlad();
  if (k === 'mijn') return uitRecepten();
  if (k === 'typ') return bewerk(LEEG, true);
}
/** Ophalen gebeurt op recepten/bak.html: alleen pagina's in die map mogen van de app een website lezen. */
const haalOp = url => location.replace('../recepten/bak.html#' + encodeURIComponent(url));
async function linkBlad() {
  const r = await sheet('Link van een website', '<label class="f">Link naar het recept<input class="in" name="url" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://…"></label>',
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Ophalen', value: 'ok', check: f => WebRecept.findUrl(f.url) ? '' : 'Plak een link die begint met https://' }], { focus: true }).done;
  if (r.value === 'ok') haalOp(WebRecept.findUrl(r.form.url));
}
async function plakBlad() {
  const r = await sheet('Tekst plakken', '<label class="f">Het hele recept, met ingrediënten en bereiding<textarea class="in" name="t" style="min-height:240px"></textarea></label>',
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verder', value: 'ok', check: f => Bak.uitTekst(f.t).ingr.length ? '' : 'Hier staan geen ingrediënten met een hoeveelheid in.' }], { focus: true }).done;
  if (r.value === 'ok') nieuw(Object.assign({}, LEEG, Bak.uitTekst(r.form.t)));
}
async function uitRecepten() {
  let l = [];
  try { l = (await D.idb('w2-recepten').all()) || []; } catch (e) { W2.stil && W2.stil(e, 'recepten lezen'); }
  l = l.filter(r => r && Array.isArray(r.ingr) && r.ingr.length).sort((a, b) => String(a.titel).localeCompare(String(b.titel), 'nl'));
  if (!l.length) return toast('Er staan nog geen recepten in Recepten.');
  const rij = q => l.filter(r => !q || String(r.titel).toLowerCase().includes(q)).slice(0, 60).map(r => `<button class="row" type="button" data-k="${esc(r.id)}"><span class="grow"><b>${esc(r.titel)}</b></span></button>`).join('') || '<div class="muted">Niets gevonden.</div>';
  const s = sheet('Uit mijn Recepten', `<input class="in" type="search" placeholder="Zoek op naam"><div class="list">${rij('')}</div>`, []);
  $('input', s.el).oninput = e => { $('.list', s.el).innerHTML = rij(e.target.value.trim().toLowerCase()); };
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) s.close(b.dataset.k); });
  const k = (await s.done).value, r = l.find(x => x.id === k);
  if (r) nieuw({ titel: r.titel, ingr: r.ingr.slice(), stappen: (r.stappen || []).slice(), bron: r.bron || '', tips: r.tips, intro: r.intro });
}
/** Nieuw recept: vorm zoeken in de tekst en meteen laten zien. Zelfde link nog eens = bijwerken. */
function nieuw(x) {
  const g = Bak.vindVorm([...(x.stappen || []), ...(x.ingr || []), ...(x.tips || []), x.titel, ...(x.intro || [])]);
  const oud = x.bron && data.recepten.find(r => r.bron === x.bron);
  const r = schoonRecept({ id: oud ? oud.id : D.uid(), titel: x.titel || 'Recept', bron: x.bron, ingr: x.ingr, stappen: x.stappen, vorm: g.vorm, zeker: g.zeker, keuze: oud ? oud.keuze : '', t: Date.now() });
  data.recepten = data.recepten.filter(y => y.id !== r.id).concat(r);
  bewaar();
  toon(r.id);
}
async function bewerk(r, isNieuw) {
  const f = await sheet(isNieuw ? 'Nieuw recept' : 'Recept bewerken', `<label class="f">Naam<input class="in" name="titel" maxlength="140" value="${esc(r.titel)}"></label>
    <label class="f">Ingrediënten (één per regel)<textarea class="in" name="ingr" style="min-height:180px" placeholder="200 g bloem&#10;3 eieren">${esc(r.ingr.join('\n'))}</textarea></label>
    <label class="f">Bereiding (elke stap op een eigen regel)<textarea class="in" name="stappen" style="min-height:160px" placeholder="Bak 45 minuten in een springvorm van 24 cm">${esc(r.stappen.join('\n'))}</textarea></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: x => !x.titel.trim() ? 'Geef het recept een naam.' : !x.ingr.trim() ? 'Vul de ingrediënten in.' : '' }], { focus: isNieuw }).done;
  if (f.value !== 'ok') return;
  const l = s => s.split('\n').map(x => x.trim()).filter(Boolean), x = { titel: f.form.titel.trim(), ingr: l(f.form.ingr), stappen: l(f.form.stappen) };
  if (isNieuw) return nieuw(Object.assign({}, LEEG, x));
  Object.assign(r, x); strike.clear(); bewaar();
}

// ---------------------------------------------------------------- knoppen
function toon(id) { cur = id; strike.clear(); history.replaceState(null, '', id ? '#' + id : '#'); window.scrollTo(0, 0); render(); }
window.UIback = () => { if (cur) { toon(null); return true; } return false; };
$('#back').addEventListener('click', e => { if (cur) { e.preventDefault(); toon(null); } });
$('#fab').onclick = () => (tab === 'vormen' ? eigenVorm(null) : erbij());
const KNOP = {
  erbij, vorm: () => eigenVorm(null), kies: kiesVorm, bewerk: r => bewerk(r, false),
  bron(r) { if (!W2.openLink(r.bron)) toast('Openen lukte niet'); },
  async receptvorm(r) { const v = await vormBlad('Vorm van het recept', r.vorm); if (v) { r.vorm = v; r.zeker = true; bewaar(); } },
  async weg(r) { if (await bevestig(`<b>${esc(r.titel)}</b> verwijderen?`, 'Verwijderen', true)) { data.recepten = data.recepten.filter(x => x.id !== r.id); cur = null; bewaar(); toon(null); } }
};
app.addEventListener('click', e => {
  const q = s => e.target.closest(s), t = q('[data-tab]'), r = q('[data-r]'), v = q('[data-v]'), i = q('[data-ing]'), a = q('[data-a]');
  if (t) { tab = t.dataset.tab; D.set('bak-tab', tab); render(); }
  else if (r) toon(r.dataset.r);
  else if (v) eigenVorm(vormById(v.dataset.v));
  else if (i) { const n = +i.dataset.ing; strike.has(n) ? strike.delete(n) : strike.add(n); render(); }
  else if (a) KNOP[a.dataset.a](byId(cur));
});

// ---------------------------------------------------------------- delen via Samen (soort "bak"): recepten als "r:<id>", vormen als "v:<id>"
const tekst = (s, n) => String(s == null ? '' : s).slice(0, n);
const lijst = (l, n) => (Array.isArray(l) ? l : []).map(x => tekst(x, 2000)).filter(Boolean).slice(0, n);
const schoonRecept = r => ({ id: tekst(r.id, 40), titel: tekst(r.titel, 140) || 'Recept', bron: /^https?:\/\//i.test(r.bron || '') ? tekst(r.bron, 600) : '', ingr: lijst(r.ingr, 80), stappen: lijst(r.stappen, 80), vorm: Bak.vorm(r.vorm), zeker: !!r.zeker, keuze: tekst(r.keuze, 40), t: +r.t || 0 });
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  try {
    deel = W2Deel.koppel({
      kind: 'bak',
      lees: async () => Object.fromEntries([...data.recepten.map(r => ['r:' + r.id, r]), ...data.vormen.map(v => ['v:' + v.id, v])]),
      schrijf: async map => {
        const uit = p => Object.entries(map).filter(([k, v]) => k.startsWith(p) && v && typeof v === 'object').map(([k, v]) => [k.slice(2), v]);
        data = { recepten: uit('r:').map(([id, v]) => schoonRecept(Object.assign({}, v, { id }))), vormen: uit('v:').map(([id, v]) => Object.assign({ id, t: +v.t || 0 }, Bak.vorm(v))) };
        D.set('bak', data);
        if (cur && !byId(cur)) toon(null); else render();
      }
    });
    W2Deel.badge();
  } catch (e) { deel = null; W2.stil && W2.stil(e, 'bak delen'); }
}

// ---------------------------------------------------------------- start
(function () {
  const h = decodeURIComponent(location.hash.slice(1));
  if (byId(h)) cur = h;
  render();
  koppelDeel();
  if (h !== 'binnen') return;
  history.replaceState(null, '', '#');
  const x = D.get('bak-binnen', null); D.set('bak-binnen', null);
  if (x && x.recept) nieuw(x.recept);
  else if (x) sheet('Ophalen lukte niet', `<div class="muted">${esc(x.fout)}</div><div>Kopieer de tekst van het recept op de website en plak hem hier.</div>`, [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Tekst plakken', value: 'plak' }]).done.then(k => { if (k.value === 'plak') plakBlad(); });
})();
