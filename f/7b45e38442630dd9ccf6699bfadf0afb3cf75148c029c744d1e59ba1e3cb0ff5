// spullen: het script van de pagina. De regels (delen, weggeven, zoeken) staan in spullen.js.
'use strict';
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, P = window.Spullen, app = $('#app');
$('#back').innerHTML = icon('back');
$('#fab').innerHTML = icon('plus');
D.recent('spullen');

const fotos = D.idb('w2-spullen-foto');
let data = P.leegData(D.get('spullen', null)), deel = null, zoek = '';
let tab = location.hash === '#gevonden' ? 'gevonden' : D.get('spullen-tab', 'cadeau');
const vandaag = () => D.date.today();
const ding = id => data.items.find(x => x.id === id);
const mooi = d => (d ? D.date.nice(d, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
function bewaar() { D.set('spullen', data); if (deel) deel.push(); render(); }

// ---------------------------------------------------------------- scherm
const LEEG_PLAATJE = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const plaatje = (x, cls) => (x.foto ? `<img class="${cls || ''}" data-ph="${esc(x.foto)}" alt="" src="${esc(LEEG_PLAATJE)}">` : P.SOORTEN[x.soort].emoji);
async function hydrate() {
  for (const img of $$('img[data-ph]')) { const v = await fotos.get(img.dataset.ph).catch(() => null); if (v) img.src = v; }
}
function onder(x) {
  const oud = P.ligtLang(x, vandaag()) ? `<span class="lang">Ligt hier al ${Math.floor(P.dagen(x.op, vandaag()) / 30)} maanden</span>` : '';
  const l = x.soort === 'cadeau' ? [x.geheim ? '🤫 Alleen op deze telefoon' : '', x.voor && 'Voor ' + x.voor, x.plek] : [x.waar && 'Gevonden: ' + x.waar, x.van && 'Van ' + x.van + '?', x.plek];
  return [oud, ...l.filter(Boolean).map(esc)].filter(Boolean).join(' · ');
}
const rij = x => `<button class="row ding" type="button" data-id="${esc(x.id)}"><span class="ico">${plaatje(x)}</span><span class="grow"><b>${esc(x.naam)}</b><span class="sub">${onder(x)}</span></span>${x.aantal > 1 ? `<span class="n">${x.aantal}×</span>` : ''}</button>`;
const LEEG = {
  cadeau: '<b>Nog geen cadeaus op voorraad</b>Iets leuks gekocht voor later? Zet het erin, dan weet je bij een verjaardag wat er al ligt.',
  gevonden: '<b>Niets gevonden</b>Heeft iemand iets laten liggen? Maak een foto en zet erbij waar je het vond.'
};
function lijstHTML() {
  const l = P.lijst(data, tab, zoek);
  if (l.length) return `<div class="list">${l.map(rij).join('')}</div>`;
  return zoek ? '<div class="empty">Niets gevonden met die woorden.</div>' : `<div class="empty">${LEEG[tab]}</div>`;
}
function wegHTML() {
  const l = data.weg.filter(r => r.soort === tab).sort((a, b) => (b.op || '').localeCompare(a.op || '') || b.t - a.t).slice(0, 40);
  if (!l.length || zoek) return '';
  return `<h2>${tab === 'cadeau' ? 'Weggegeven' : 'Terug of weg'}</h2><div class="list">${l.map(r => `<button class="row" type="button" data-weg="${esc(r.id)}"><span class="grow"><b>${esc(r.naam)}${r.n > 1 ? ` (${r.n}×)` : ''}</b><span class="sub">${[r.aan ? 'Aan ' + esc(r.aan) : '', mooi(r.op)].filter(Boolean).join(' · ')}</span></span></button>`).join('')}</div>`;
}
function render() {
  const veld = $('#zoek'), focus = veld && document.activeElement === veld;
  const n = s => data.items.filter(x => x.soort === s).length;
  app.innerHTML = `<div class="seg">${Object.entries(P.SOORTEN).map(([k, s]) => `<button type="button" data-tab="${k}" class="${tab === k ? 'on' : ''}">${s.naam}${n(k) ? ` (${n(k)})` : ''}</button>`).join('')}</div>
    ${n(tab) > 5 || zoek ? `<input class="in" id="zoek" type="search" placeholder="Zoeken" aria-label="Zoeken" autocomplete="off" value="${esc(zoek)}">` : ''}
    ${lijstHTML()}${wegHTML()}`;
  if (focus) { const v = $('#zoek'); if (v) { v.focus(); v.setSelectionRange(zoek.length, zoek.length); } }
  hydrate();
}

// ---------------------------------------------------------------- foto
function verklein(f, max) {
  return new Promise((ok, fout) => {
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); fout(new Error('geen plaatje')); };
    img.src = url;
  });
}
/** Foto maken of kiezen; roept klaar(plaatje) aan. */
function kiesFoto(klaar) {
  const i = $('#file'); i.value = '';
  i.onchange = async () => { if (!i.files[0]) return; try { klaar(await verklein(i.files[0], 900)); } catch (e) { toast('Deze foto kan niet geopend worden.'); } };
  i.click();
}

// ---------------------------------------------------------------- toevoegen en aanpassen
const veldHTML = (naam, label, v, tip, max) => `<label class="f">${label}<input class="in" name="${naam}" maxlength="${max}" autocomplete="off" value="${esc(v || '')}" placeholder="${esc(tip)}"></label>`;
function formHTML(x) {
  const c = x.soort === 'cadeau';
  return `<div data-foto></div><button class="btn q" type="button" data-kiek>${icon('camera')}${x.foto ? 'Andere foto' : 'Foto erbij'}</button>
    ${veldHTML('naam', 'Wat is het?', x.naam, c ? 'Geurkaars' : 'Blauwe handschoen', 80)}
    <label class="f">Aantal<input class="in" name="aantal" inputmode="numeric" value="${x.aantal || 1}"></label>
    ${c ? veldHTML('voor', 'Voor wie is het leuk?', x.voor, 'Kinderen, oma, wijnliefhebber', 80) : veldHTML('waar', 'Waar gevonden?', x.waar, 'In de gang, na het feestje', 80) + veldHTML('van', 'Van wie denk je?', x.van, 'Weet je het niet, laat dit dan leeg', 60)}
    ${veldHTML('plek', 'Waar ligt het nu?', x.plek, 'Kast op zolder', 60)}
    ${veldHTML('notitie', 'Notitie', x.notitie, '', 300)}
    ${c ? `<label class="vink"><input type="checkbox" name="geheim" ${x.geheim ? 'checked' : ''}><span>Verrassing<small>Blijft alleen op deze telefoon. Handig voor een cadeau aan iemand uit je Samen-groep.</small></span></label>` : ''}`;
}
async function form(x) {
  const nieuw = !x; let foto = '';
  x = x || { soort: tab, op: vandaag() };
  const s = sheet(nieuw ? (tab === 'cadeau' ? 'Cadeau erbij' : 'Gevonden') : 'Aanpassen', formHTML(x), [{ label: nieuw ? 'Annuleren' : 'Verwijderen', value: nieuw ? null : 'weg', kind: nieuw ? 'q' : 'danger' },
    { label: 'Bewaren', value: 'ok', check: f => (!f.naam.trim() ? 'Vul in wat het is.' : !(+f.aantal >= 1 && +f.aantal <= 99) ? 'Vul bij aantal een getal in van 1 tot 99.' : '') }]);
  s.el.querySelector('[data-kiek]').onclick = () => kiesFoto(p => { foto = p; s.el.querySelector('[data-foto]').innerHTML = `<img class="gfoto" alt="" src="${esc(p)}">`; });
  const r = await s.done;
  if (r.value === 'weg') return verwijder(x);
  if (r.value !== 'ok') return;
  const oud = x.foto, n = P.schoonDing(Object.assign({}, x, r.form, { id: x.id || D.uid(), t: Date.now() }));
  if (foto) { n.foto = D.uid(); await fotos.put(n.foto, foto); if (oud) fotos.del(oud).catch(() => {}); }
  data.items = data.items.filter(y => y.id !== n.id).concat(n);
  bewaar();
}
async function verwijder(x) {
  if (!(await bevestig(`<b>${esc(x.naam)}</b> verwijderen? Het komt dan niet in de lijst met wat er weg is.`, 'Verwijderen', true))) return;
  if (x.foto) fotos.del(x.foto).catch(() => {});
  data.items = data.items.filter(y => y.id !== x.id); bewaar();
}

// ---------------------------------------------------------------- bekijken en weggeven
async function bekijk(x) {
  const c = x.soort === 'cadeau', regel = (a, b) => (b ? `<div><span>${a}</span><span>${esc(b)}</span></div>` : '');
  const s = sheet(x.naam, `${x.foto ? plaatje(x, 'gfoto') : ''}<div class="info">${regel('Aantal', String(x.aantal))}${regel('Leuk voor', x.voor)}${regel('Gevonden', x.waar)}${regel('Misschien van', x.van)}${regel('Ligt', x.plek)}${regel('Sinds', mooi(x.op))}${regel('Notitie', x.notitie)}</div>`,
    [{ label: 'Aanpassen', value: 'pas', kind: 'q' }, { label: c ? '🎁 Weggeven' : '✔️ Terug of weg', value: 'weg' }]);
  hydrate();
  const r = await s.done;
  if (r.value === 'pas') return form(x);
  if (r.value === 'weg') return geefWeg(ding(x.id));
}
async function geefWeg(x) {
  if (!x) return toast('Dit is er niet meer: iemand anders heeft het al weggehaald.');
  const c = x.soort === 'cadeau', wie = P.namen(data);
  const s = sheet(c ? 'Aan wie geef je het?' : 'Waar gaat het heen?', `${x.aantal > 1 ? `<label class="f">Hoeveel?<input class="in" name="n" inputmode="numeric" value="1"></label>` : ''}
    <label class="f">${c ? 'Naam' : 'Terug aan (of bijvoorbeeld: kringloop)'}<input class="in" name="aan" maxlength="60" autocomplete="off" value="${esc(c ? '' : x.van || '')}"></label>
    ${wie.length ? `<div class="wie">${wie.map(w => `<button type="button" data-wie="${esc(w)}">${esc(w)}</button>`).join('')}</div>` : ''}`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Klaar', value: 'ok', check: f => (f.n === undefined || (+f.n >= 1 && +f.n <= x.aantal) ? '' : `Je hebt er ${x.aantal}.`) }]);
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-wie]'); if (b) s.el.querySelector('[name=aan]').value = b.dataset.wie; });
  const r = await s.done;
  if (r.value !== 'ok') return;
  const al = c && P.alGehad(data, x.naam, r.form.aan);
  if (al && !(await bevestig(`<b>${esc(al.aan)}</b> kreeg dit al${al.op ? ' op ' + esc(mooi(al.op)) : ''}. Toch geven?`, 'Toch geven'))) return;
  const u = P.weg(data, x.id, { id: D.uid(), n: r.form.n || 1, aan: r.form.aan, op: vandaag(), t: Date.now() });
  if (!u.over && x.foto) fotos.del(x.foto).catch(() => {});
  data = u.data; bewaar();
  toast(u.over ? `Nog ${u.over} over` : c ? 'Weggegeven' : 'Uit de lijst');
}
async function regelWeg(id) {
  const r = data.weg.find(x => x.id === id);
  if (r && await bevestig(`<b>${esc(r.naam)}</b> uit deze lijst halen?`, 'Weghalen', true)) { data.weg = data.weg.filter(x => x.id !== id); bewaar(); }
}

// ---------------------------------------------------------------- knoppen, delen en start
app.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'), d = e.target.closest('[data-id]'), w = e.target.closest('[data-weg]');
  if (t) { tab = t.dataset.tab; zoek = ''; D.set('spullen-tab', tab); render(); }
  else if (d && ding(d.dataset.id)) bekijk(ding(d.dataset.id));
  else if (w) regelWeg(w.dataset.weg);
});
app.addEventListener('input', e => { if (e.target.id === 'zoek') { zoek = e.target.value; render(); } });
$('#fab').onclick = () => form(null);
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  try {
    deel = W2Deel.koppel({
      kind: 'spullen',
      lees: async () => P.naarStukjes(data),
      schrijf: async map => {
        const oud = data.items;
        data = P.uitStukjes(map, data);
        const nodig = new Set(data.items.map(x => x.foto));
        oud.forEach(x => { if (x.foto && !nodig.has(x.foto)) fotos.del(x.foto).catch(() => {}); });
        D.set('spullen', data); render();
      },
      bestanden: x => (x && x.foto ? [{ id: 'sp-' + x.foto, naam: x.naam, mime: 'image/jpeg', get: async () => (await fotos.get(x.foto)) || '', put: v => fotos.put(x.foto, v) }] : []),
      bestandBinnen: () => hydrate()
    });
    W2Deel.badge();
  } catch (e) { deel = null; W2.stil && W2.stil(e, 'spullen delen'); }
}
if (!P.SOORTEN[tab]) tab = 'cadeau';
render();
koppelDeel();
