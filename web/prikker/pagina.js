// prikker: het script van de pagina. De regels staan in prikker.js, het delen in ../w2lijst.js.
'use strict';
const { esc, $, icon, sheet, confirm: bevestig, toast } = UI, D = W2D, P = window.Prikker, app = $('#app');
let open = '';
const L = W2Lijst({ kind: 'prikker', schoon: { p: P.prik, s: P.stem }, teken: () => render() });
const stemmen = id => L.soort('s').filter(s => s.p === id), prik = id => L.data['p:' + id];
const dag = d => D.date.nice(d, { weekday: 'short', day: 'numeric', month: 'short' }), naamVan = (p, o) => (p.soort === 'datum' ? dag(o.d) + (o.tijd ? ', ' + o.tijd : '') : o.tekst);
const lang = (p, o) => (p.soort === 'datum' ? D.date.nice(o.d, { weekday: 'long', day: 'numeric', month: 'long' }) + (o.tijd ? ', ' + o.tijd : '') : o.tekst);
$('#fab').innerHTML = icon('plus');

function render() {
  const p = open && prik(open); if (open && !p) open = '';
  $('#titel').textContent = p ? p.titel : 'Prikker'; $('#fab').hidden = !!p; $('#back').dataset.binnen = p ? '1' : '';
  if (p) { een(p); return; }
  const l = L.soort('p').sort((a, b) => (a.keuze ? 1 : 0) - (b.keuze ? 1 : 0) || b.t - a.t), ik = L.ik().id;
  if (!l.length) { app.innerHTML = '<div class="empty"><b>Nog niets te prikken</b>Zoek een datum voor een etentje, of laat iedereen kiezen tussen een paar dingen. Iedereen in deze groep kan stemmen.<br><button class="btn" type="button" data-nieuw>Beginnen</button></div>'; return; }
  app.innerHTML = `<div class="list">${l.map(q => { const s = stemmen(q.id), mij = s.some(x => x.wie === ik), k = q.opties.find(o => o.id === q.keuze); return `<button class="row" type="button" data-open="${esc(q.id)}"><span class="ico">${q.soort === 'datum' ? '📅' : '🗳️'}</span><span class="grow"><b>${esc(q.titel)}</b><span class="sub">${k ? '✓ ' + esc(naamVan(q, k)) : `${s.length} ${s.length === 1 ? 'stem' : 'stemmen'}`}</span></span>${!k && !mij ? '<span class="pill acc">Jij nog</span>' : ''}</button>`; }).join('')}</div>`;
}
function een(p) {
  const s = stemmen(p.id), u = P.uitslag(p, s), mijn = (s.find(x => x.wie === L.ik().id) || { v: {} }).v, wacht = P.wachtOp(p, s, L.leden()), k = p.opties.find(o => o.id === p.keuze);
  const kn = p.soort === 'datum' ? [[2, '✓', 'Ik kan'], [1, '?', 'Misschien'], [0, '✕', 'Ik kan niet']] : [[2, '👍', 'Goed idee']];
  app.innerHTML = `${p.uitleg ? `<p class="muted" style="margin:0">${esc(p.uitleg)}</p>` : ''}${k ? `<div class="card acc"><b style="font:800 20px var(--f-display)">Het wordt ${esc(lang(p, k))}</b><div class="btns" style="margin-top:12px">${p.soort === 'datum' ? '<button class="btn" type="button" data-aftel>In Aftellen</button>' : ''}<button class="btn q" type="button" data-deel>Delen</button><button class="btn q" type="button" data-heropen>Toch anders</button></div></div>` : ''}
    <div class="list">${u.l.map(x => `<div class="card optie${u.beste.includes(x.o.id) && !k ? ' best' : ''}${k && k !== x.o ? ' uit' : ''}"><div class="oh"><b>${esc(naamVan(p, x.o))}</b>${k ? '' : `<span class="kn">${kn.map(([n, t, a]) => `<button type="button" data-stem="${n}" data-o="${esc(x.o.id)}" class="v${n} ${mijn[x.o.id] === n ? 'on' : ''}" aria-label="${a}" aria-pressed="${mijn[x.o.id] === n}">${t}</button>`).join('')}</span>`}</div>
      <div class="wie">${x.ja.map(n => `<i class="ja">${esc(n)}</i>`).join('')}${x.mis.map(n => `<i class="mis">${esc(n)}?</i>`).join('')}${p.soort === 'datum' ? x.nee.map(n => `<i class="nee">${esc(n)}</i>`).join('') : ''}</div>${!k && (x.ja.length || x.mis.length) ? `<button class="btn q klein" type="button" data-kies="${esc(x.o.id)}">Dit wordt het</button>` : ''}</div>`).join('')}</div>
    ${!k && wacht.length ? `<p class="muted small" style="margin:0">Nog niet ingevuld: ${esc(wacht.join(', '))}</p>` : ''}<div class="btns">${k ? '' : '<button class="btn q" type="button" data-deel>Vraag de rest</button>'}<button class="btn danger" type="button" data-weg>Weghalen</button></div>`;
}

// ---------------------------------------------------------------- nieuw
async function nieuw() {
  const k = sheet('Wat wil je weten?', '<div class="list"><button class="row" type="button" data-s="datum"><span class="ico">📅</span><span class="grow"><b>Wanneer kan iedereen?</b><span class="sub">Tik een paar dagen aan</span></span></button><button class="row" type="button" data-s="keuze"><span class="ico">🗳️</span><span class="grow"><b>Wat gaan we doen?</b><span class="sub">Zelf een paar keuzes bedenken</span></span></button></div>', []);
  let soort = ''; k.el.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { soort = b.dataset.s; k.close('ok'); } });
  await k.done; if (!soort) return;
  const gekozen = new Set(), nu = D.date.today(); let maand = nu.slice(0, 7);
  const kal = () => `<div class="kop"><button type="button" class="ib" data-m="-1" aria-label="Vorige maand">‹</button><b>${esc(D.date.nice(maand + '-01', { month: 'long', year: 'numeric' }))}</b><button type="button" class="ib" data-m="1" aria-label="Volgende maand">›</button></div><div class="kal">${['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map(x => `<span>${x}</span>`).join('')}${P.maandDagen(maand).map(d => (d ? `<button type="button" data-d="${d}" class="${gekozen.has(d) ? 'on' : ''}" ${d < nu ? 'disabled' : ''}>${+d.slice(8)}</button>` : '<span></span>')).join('')}</div><p class="muted small" style="margin:6px 0 0">${gekozen.size ? gekozen.size + (gekozen.size === 1 ? ' dag gekozen' : ' dagen gekozen') : 'Tik de dagen aan die in aanmerking komen.'}</p>`;
  const s = sheet(soort === 'datum' ? 'Datum prikken' : 'Stemmen', `<label class="f">Waar gaat het over?<input class="in" name="titel" maxlength="80" placeholder="${soort === 'datum' ? 'Etentje met z’n allen' : 'Welk uitje?'}"></label>${soort === 'datum' ? '<div id="kal"></div><label class="f">Tijd (mag leeg)<input class="in" name="tijd" maxlength="20" placeholder="19:00 of \'s avonds"></label>' : '<label class="f">Keuzes (één per regel)<textarea class="in" name="keuzes" placeholder="Bowlen&#10;Escaperoom&#10;Uit eten"></textarea></label>'}<label class="f">Erbij vertellen (mag leeg)<input class="in" name="uitleg" maxlength="300"></label>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Klaar', value: 'ok', check: f => (!f.titel.trim() ? 'Vul in waar het over gaat.' : soort === 'datum' ? (gekozen.size < 2 ? 'Kies minstens twee dagen.' : '') : f.keuzes.split('\n').filter(x => x.trim()).length < 2 ? 'Vul minstens twee keuzes in.' : '') }]);
  if (soort === 'datum') { const vak = s.el.querySelector('#kal'), teken = () => { vak.innerHTML = kal(); }; teken(); vak.onclick = e => { const m = e.target.closest('[data-m]'), d = e.target.closest('[data-d]'); if (m) { const n = P.maandPlus(maand, +m.dataset.m); if (n >= nu.slice(0, 7)) maand = n; } else if (d) { if (gekozen.has(d.dataset.d)) gekozen.delete(d.dataset.d); else if (gekozen.size < 30) gekozen.add(d.dataset.d); } else return; teken(); }; }
  const r = await s.done; if (r.value !== 'ok') return; const f = r.form, id = D.uid();
  const opties = soort === 'datum' ? [...gekozen].map((d, i) => ({ id: 'o' + i, d, tijd: f.tijd })) : f.keuzes.split('\n').map(x => x.trim()).filter(Boolean).map((t, i) => ({ id: 'o' + i, tekst: t }));
  open = id; L.zet('p:' + id, { id, soort, titel: f.titel, uitleg: f.uitleg, opties, door: L.ik().naam, t: Date.now() });
}
function stem(p, o, n) {
  const ik = L.ik(), k = 's:' + p.id + ':' + ik.id, v = Object.assign({}, (L.data[k] || {}).v); if (v[o] === n) delete v[o]; else v[o] = n;
  L.zet(k, { p: p.id, wie: ik.id, naam: ik.naam, v, t: Date.now() });
}
const aftel = () => Object.assign({ events: [], jarigen: [] }, D.get('aftellen', null) || {});
/** Doorstroom: in je eerste Samen gaat een gekozen datum vanzelf naar Aftellen, ook bij de ander (zelfde vorm als samen/deel.js). */
const gedeeld = () => (!L.GROEP && window.Samen && Samen.cfg ? Samen : null);
function uitAftellen(p) {
  const a = aftel(), id = 'prik' + p.id, S = gedeeld();
  if (a.events.some(e => e.id === id)) { a.events = a.events.filter(e => e.id !== id); D.set('aftellen', a); }
  if (S) S.del('aftellen', 'e:' + id);
}
function kies(p, keuze) {
  const nieuw = Object.assign({}, p, { keuze });
  L.zet('p:' + p.id, nieuw);
  if (L.GROEP || p.soort !== 'datum') return;
  if (keuze) inAftellen(nieuw); else uitAftellen(p);
}
function inAftellen(p) {
  const o = p.opties.find(x => x.id === p.keuze), a = aftel(), id = 'prik' + p.id;
  if (a.events.some(e => e.id === id)) { toast('Staat al in Aftellen.'); return; }
  const ev = { id, naam: p.titel, emoji: '📅', kleur: '#2ec4b6', datum: o.d, tijd: /^\d\d:\d\d$/.test(o.tijd || '') ? o.tijd : '', waar: '', notitie: p.uitleg || '', lijst: [] };
  a.events.push(ev); D.set('aftellen', a);
  const S = gedeeld(); if (S) S.put('aftellen', 'e:' + id, { o: JSON.parse(JSON.stringify(ev)), door: S.cfg.me.id });
  toast('Staat in Aftellen');
}
function tekstVoor(p) { const o = p.opties.find(x => x.id === p.keuze); return o ? `${p.titel}: het wordt ${lang(p, o)}!` : `${p.titel}: wanneer kun jij? Vul het in bij W2 Apps, Samen, Prikker.\n${p.opties.map(x => '• ' + naamVan(p, x)).join('\n')}`; }

$('#fab').onclick = nieuw;
$('#back').addEventListener('click', e => { if (open) { e.preventDefault(); open = ''; render(); } });
window.UIback = () => { if (!open) return false; open = ''; render(); return true; };
app.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, p = open && prik(open);
  if ('nieuw' in d) nieuw(); else if (d.open) { open = d.open; render(); scrollTo(0, 0); } else if (!p) return;
  else if (d.stem) stem(p, d.o, +d.stem); else if (d.kies) kies(p, d.kies); else if ('heropen' in d) kies(p, '');
  else if ('aftel' in d) inAftellen(p); else if ('deel' in d) { if (await W2.sendText(tekstVoor(p)) === 'klembord') toast('Gekopieerd'); }
  else if ('weg' in d && await bevestig(`<b>${esc(p.titel)}</b> weghalen, met alle stemmen?`, 'Weghalen', true)) { open = ''; L.weg('p:' + p.id, ...Object.keys(L.data).filter(k => k.startsWith('s:' + p.id + ':'))); }
});
L.start();
