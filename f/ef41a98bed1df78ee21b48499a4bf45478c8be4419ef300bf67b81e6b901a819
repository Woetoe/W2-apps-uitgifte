// judo: één techniek van dichtbij (stand, kanten, richtingen, opmerkingen), zelf toevoegen, kata kiezen en het proefexamen.
// Staat naast pagina.js: alleen functies, die pas draaien als pagina.js geladen is.
/* global data, save, render, delen, st, keyOf, STATUS, sheet, esc, $, $$, icon, toast, bevestig, D, app, prog, herbereken, termBij, termBlok, fotosLaden, bezig */
/* exported techniekBlad, deelToevoegen, itemToevoegen, kataBlad, proefexamen */

const itemBij = k => { for (const d of delen()) for (const it of d.items) if (keyOf(d.id, it.n) === k) return { d, it }; return null; };
const datumKort = s => D.date.nice(s, { day: 'numeric', month: 'short', year: 'numeric' });
const opmVan = k => data.opm[k] || [];

/** De lijst opmerkingen in het blad (nieuwste boven). */
function opmLijst(list) {
  if (!list.length) return '';
  return list.map((o, i) => `<div class="opm"><span class="grow">${esc(o.t)}${o.d ? `<small>${esc(datumKort(o.d))}</small>` : ''}</span><button type="button" class="note" data-opmweg="${i}" aria-label="Opmerking weghalen">${icon('trash')}</button></div>`).reverse().join('');
}
/** Rechts/links en het aantal richtingen: alleen bij worpen waar de examinator dat kan vragen. */
function kantenHtml(it, kan) {
  if (!it.richt) return '';
  return `<div><div class="lab">Beheers je hem ook…</div><div class="chips"><button type="button" class="chip${kan.r ? ' on' : ''}" data-kan="r">Rechts</button><button type="button" class="chip${kan.l ? ' on' : ''}" data-kan="l">Links</button></div></div>
    <div><div class="lab">Richtingen die je kunt laten zien <span class="muted">(${esc(prog().naam)}: ${it.richt})</span></div><div class="seg">${[0, 1, 2, 3].map(n => `<button type="button" data-ri="${n}" class="${(kan.n || 0) === n ? 'on' : ''}">${n === 3 ? '3+' : n}</button>`).join('')}</div></div>`;
}

async function techniekBlad(k) {
  const x = itemBij(k);
  if (!x) return;
  const { d, it } = x, opm = opmVan(k).slice(), kan = { ...data.kan[k] }, t = termBij(it.n);
  let s0 = st(k);
  const b = sheet(it.n, `${t ? termBlok(t) : it.sub ? `<div class="muted small">${esc(it.sub)}</div>` : ''}
    ${it.vrij ? `<label class="f">Wat laat jij zien?<input class="in" name="keuze" value="${esc(data.keuze[k] || '')}" placeholder="Bv. o-uchi-gari, dan tai-otoshi"></label>` : ''}
    <div><div class="lab">Hoe sta je ervoor?</div><div class="seg">${STATUS.map(y => `<button type="button" data-ss="${y.id}" class="${s0 === y.id ? 'on' : ''}">${y.naam}</button>`).join('')}</div></div>
    ${kantenHtml(it, kan)}
    <div><div class="lab">Opmerkingen</div><div id="opml">${opmLijst(opm)}</div></div>
    <label class="f">Nieuwe opmerking<textarea class="in" name="t" placeholder="Bv. heup lager, eerst trekken, tip van je leraar"></textarea></label>`,
  [{ label: it.extra ? 'Verwijderen' : 'Weghalen', value: 'weg', kind: 'danger' }, { label: 'Bewaren', value: 'ok' }]);
  fotosLaden(b.el);
  const kies = (sel, btn) => $$(sel, b.el).forEach(y => y.classList.toggle('on', y === btn));
  b.el.addEventListener('click', e => {
    const q = e.target.closest('[data-ss],[data-kan],[data-ri],[data-opmweg]');
    if (!q) return;
    const ds = q.dataset;
    if (ds.ss) { s0 = +ds.ss; kies('[data-ss]', q); }
    if (ds.kan) { kan[ds.kan] = !kan[ds.kan]; q.classList.toggle('on', kan[ds.kan]); }
    if (ds.ri) { kan.n = +ds.ri; kies('[data-ri]', q); }
    if (ds.opmweg) { opm.splice(+ds.opmweg, 1); $('#opml', b.el).innerHTML = opmLijst(opm); }
  });
  const r = await b.done;
  if (r.value === 'weg') return itemWeg(d, it, k);
  if (r.value !== 'ok') return;
  const nieuw = r.form.t.trim();
  if (nieuw) opm.push({ t: nieuw, d: D.date.today() });
  if (opm.length) data.opm[k] = opm; else delete data.opm[k];
  if (it.vrij) { const v = r.form.keuze.trim(); if (v) data.keuze[k] = v; else delete data.keuze[k]; }
  if (it.richt) data.kan[k] = kan;
  data.status[k] = s0;
  save(); render();
}
/** Zelf toegevoegd = echt weg (na een vraag); uit de eisen = verborgen, terug te halen via het menu. */
async function itemWeg(d, it, k) {
  if (it.extra) {
    if (!(await bevestig(`<b>${esc(it.n)}</b> verwijderen, met je opmerkingen?`, 'Verwijderen', true))) return;
    data.extra[d.id] = data.extra[d.id].filter(y => y.n !== it.n);
    ['status', 'opm', 'keuze', 'kan'].forEach(v => delete data[v][k]);
  } else { data.weg[k] = true; toast('Weggehaald. Terughalen kan via ⋯ › Weggehaalde onderdelen.', 3500); }
  save(); render();
}

async function itemToevoegen(deel) {
  const d = delen().find(x => x.id === deel);
  const r = await sheet('Toevoegen aan ' + d.naam, `<label class="f">Naam<input class="in" name="n" placeholder="Bv. sode-tsurikomi-goshi"></label><label class="f">Toelichting (mag leeg)<input class="in" name="sub"></label>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => !f.n.trim() ? 'Vul een naam in.' : d.items.some(it => it.n === f.n.trim()) ? 'Bestaat al.' : data.weg[keyOf(deel, f.n.trim())] ? 'Die heb je weggehaald. Zet hem terug via ⋯.' : '' }], { focus: true }).done;
  if (r.value !== 'ok') return;
  (data.extra[deel] = data.extra[deel] || []).push({ n: r.form.n.trim(), sub: r.form.sub.trim() || undefined });
  data.open[deel] = true;
  save(); render();
}

/** Een heel eigen onderdeel, bijvoorbeeld een extra kata. */
async function deelToevoegen(blok) {
  const r = await sheet('Eigen onderdeel', `<label class="f">Naam<input class="in" name="n" placeholder="${blok === 'kata' ? 'Bv. ju-no-kata' : 'Bv. tokui-waza'}"></label>
    <label class="f">Onderdelen, één per regel (mag leeg)<textarea class="in" name="l"></textarea></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.n.trim() ? '' : 'Vul een naam in.' }], { focus: true }).done;
  if (r.value !== 'ok') return;
  const id = 'e' + D.uid(), regels = [...new Set(r.form.l.split('\n').map(x => x.trim()).filter(Boolean))];
  data.eigen.push({ id, blok, naam: r.form.n.trim() });
  data.extra[id] = regels.map(n => ({ n }));
  data.open[id] = true;
  save(); render();
}

async function deelWeg(id) {
  const e = data.eigen.find(x => x.id === id);
  if (e) {
    if (!(await bevestig(`<b>${esc(e.naam)}</b> met alles erin verwijderen?`, 'Verwijderen', true))) return;
    data.eigen = data.eigen.filter(x => x !== e); delete data.extra[id];
  } else {
    if (!(await bevestig('Dit hele onderdeel weghalen? Terughalen kan via ⋯.', 'Weghalen'))) return;
    data.weg['deel:' + id] = true;
  }
  save(); render();
}

/** Welke kata loop je? Hangt af van de dan. */
async function kataBlad() {
  const K = JudoEisen.KATA[data.programma], nu = JudoEisen.kataKeuze(data.programma, data.kata[data.programma]).id;
  const b = sheet('Welke kata loop je?', `<div class="muted small">${esc(K.uitleg)}</div><div class="list">${K.keuzes.map(k => `<button type="button" class="row${k.id === nu ? ' gekozen' : ''}" data-kk="${k.id}"><span class="ico">${k.id === nu ? '✓' : '📐'}</span><span class="grow"><b class="heel">${esc(k.naam)}</b></span></button>`).join('')}</div>`, []);
  b.el.addEventListener('click', e => { const q = e.target.closest('[data-kk]'); if (q) b.close(q.dataset.kk); });
  const v = (await b.done).value;
  if (!v) return;
  data.kata[data.programma] = v;
  save(); render();
}

// ---------------------------------------------------------------- proefexamen
function proefRegels(tr) {
  return tr.map(d => `<div class="card"><b class="kop">${esc(d.naam)}</b>${d.items.map((it, i) => `<div class="it"><div class="grow"><b>${esc(it.n)}</b>${it.sub ? `<span>${esc(it.sub)}</span>` : ''}</div>
    <button type="button" class="pr" data-p="${esc(d.id)}|${i}|1" aria-label="${esc(it.n)}: ging goed">✓</button><button type="button" class="pr f" data-p="${esc(d.id)}|${i}|0" aria-label="${esc(it.n)}: nog oefenen">✗</button></div>`).join('')}</div>`).join('');
}
async function proefexamen() {
  const kat = delen().filter(d => d.blok === 'kata').map(d => ({ ...d, items: [{ n: d.naam + ' (helemaal)' }] }));
  const tr = JudoEisen.trek(delen().filter(d => d.blok !== 'kata').concat(kat)), uitslag = new Map();
  const tot = tr.reduce((s, d) => s + d.items.length, 0);
  const b = sheet('Proefexamen ' + prog().naam, `<div class="muted small">De app trekt technieken zoals de examinator dat doet. Laat ze zien en tik ✓ of ✗. Bij ✗ komt de techniek op Oefenen te staan.</div>${proefRegels(tr)}<div class="muted small" id="prn">0 van ${tot} gedaan</div>`,
    [{ label: 'Stoppen', value: null, kind: 'q' }, { label: 'Klaar', value: 'ok', check: () => uitslag.size ? '' : 'Tik eerst minstens één techniek aan.' }], { focus: false });
  b.el.addEventListener('click', e => {
    const q = e.target.closest('[data-p]');
    if (!q) return;
    const [d, i, g] = q.dataset.p.split('|');
    uitslag.set(d + '|' + i, { it: tr.find(x => x.id === d).items[+i], blok: tr.find(x => x.id === d).blok, goed: g === '1' });
    $$('.pr', q.parentElement).forEach(y => y.classList.toggle('on', y === q));
    $('#prn', b.el).textContent = `${uitslag.size} van ${tot} gedaan`;
  });
  if ((await b.done).value !== 'ok') return;
  const u = [...uitslag.values()], goed = u.filter(x => x.goed).length;
  u.forEach(x => {
    if (!x.it.k || x.blok === 'kata') return;
    data.los[x.it.k] = D.date.today();
    if (!x.goed) data.status[x.it.k] = 1; else if (!st(x.it.k)) data.status[x.it.k] = 1;
  });
  data.proef.push({ datum: D.date.today(), dan: data.programma, goed, tot: u.length });
  data.proef = data.proef.slice(-50);
  herbereken(); save(); render();
  toast(`${goed} van ${u.length} goed.`, 3500);
}
