// uiteten: het script van de pagina. De regels staan in uiteten.js, het delen in ../w2lijst.js.
'use strict';
const { esc, $, icon, sheet, confirm: bevestig, toast } = UI, D = W2D, U = window.UitEten, app = $('#app');
let tab = D.get('uiteten-tab', 'wil'), filter = {};
const L = W2Lijst({ kind: 'uiteten', schoon: { r: U.zaak, c: U.cijfer }, teken: () => render() });
const cijfers = id => L.soort('c').filter(c => c.r === id), prijs = n => '€'.repeat(n), nl = n => String(n).replace('.', ',');
$('#fab').innerHTML = icon('plus');
function rij(z) {
  const c = cijfers(z.id), k = U.KEUKENS[z.keuken];
  return `<button class="row" type="button" data-id="${esc(z.id)}"><span class="ico">${k[1]}</span><span class="grow"><b>${esc(z.naam)}</b><span class="sub">${[z.plaats, k[0], prijs(z.prijs)].filter(Boolean).map(esc).join(' · ')}</span>${c.length ? `<span class="sub">${c.map(x => `${esc(x.naam)} ${nl(x.cijfer)}`).join(' · ')}</span>` : ''}</span>${c.length ? `<span class="cijf">${nl(U.gemiddeld(c))}</span>` : ''}</button>`;
}
function render() {
  const alle = L.soort('r'), l = alle.filter(z => (tab === 'wil' ? !z.geweest : z.geweest)).sort((a, b) => (tab === 'wil' ? b.t - a.t : U.gemiddeld(cijfers(b.id)) - U.gemiddeld(cijfers(a.id)) || (b.geweest < a.geweest ? -1 : 1)));
  app.innerHTML = `<div class="seg">${[['wil', 'Willen we heen'], ['geweest', 'Geweest']].map(([k, t]) => `<button type="button" data-tab="${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    ${alle.length > 1 ? '<button class="btn wide" type="button" data-kies>🎲 Kies er een voor vanavond</button>' : ''}${l.length ? `<div class="list">${l.map(rij).join('')}</div>` : `<div class="empty">${tab === 'wil' ? '<b>Waar willen jullie heen?</b>Iets leuks gezien of een tip gekregen? Zet het erin, dan vergeet je het niet.' : '<b>Nog nergens geweest</b>Tik bij een restaurant op We zijn geweest en geef een cijfer.'}</div>`}`;
}
async function form(z) {
  const n = !z; z = z || { keuken: 'it', prijs: 2 }; let pr = z.prijs;
  const s = sheet(n ? 'Restaurant erbij' : 'Aanpassen', `<label class="f">Naam<input class="in" name="naam" maxlength="80" value="${esc(z.naam || '')}" placeholder="De Vier Pannen"></label><label class="f">Plaats<input class="in" name="plaats" maxlength="60" value="${esc(z.plaats || '')}" placeholder="Haarlem"></label>
    <label class="f">Soort eten<select class="in" name="keuken">${Object.entries(U.KEUKENS).map(([k, x]) => `<option value="${k}" ${k === z.keuken ? 'selected' : ''}>${x[1]} ${x[0]}</option>`).join('')}</select></label><div><div class="f2">Hoe duur?</div><div class="seg" id="pr">${[0, 1, 2, 3, 4].map(k => `<button type="button" data-p="${k}" class="${pr === k ? 'on' : ''}">${k ? prijs(k) : 'Weet niet'}</button>`).join('')}</div></div>
    <label class="f">Website (mag leeg)<input class="in" name="link" inputmode="url" maxlength="300" value="${esc(z.link || '')}" placeholder="https://"></label><label class="f">Notitie<input class="in" name="notitie" maxlength="400" value="${esc(z.notitie || '')}" placeholder="Tip van Flip, neem de tiramisu"></label>`,
  [{ label: n ? 'Annuleren' : 'Verwijderen', value: n ? null : 'weg', kind: n ? 'q' : 'danger' }, { label: 'Bewaren', value: 'ok', check: f => (!f.naam.trim() ? 'Vul de naam in.' : f.link.trim() && !/^https:\/\/\S+$/i.test(f.link.trim()) ? 'Een website begint met https://' : '') }]);
  s.el.querySelector('#pr').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { pr = +b.dataset.p; s.el.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === b)); } };
  const r = await s.done;
  if (r.value === 'weg') { if (await bevestig(`<b>${esc(z.naam)}</b> weghalen, met de cijfers?`, 'Weghalen', true)) L.weg('r:' + z.id, ...cijfers(z.id).map(c => 'c:' + z.id + ':' + c.wie)); return; }
  if (r.value !== 'ok') return; const id = z.id || D.uid(); if (n) tab = 'wil';
  L.zet('r:' + id, Object.assign({}, z, r.form, { id, prijs: pr, door: z.door || L.ik().naam, t: z.t || Date.now() }));
}
async function bekijk(z) {
  const c = cijfers(z.id), k = U.KEUKENS[z.keuken];
  const s = sheet(z.naam, `<div class="muted">${[k[1] + ' ' + k[0], z.plaats, prijs(z.prijs)].filter(Boolean).map(esc).join(' · ')}</div>${z.notitie ? `<div>${esc(z.notitie)}</div>` : ''}${z.geweest ? `<div class="muted">Geweest op ${esc(D.date.nice(z.geweest, { day: 'numeric', month: 'long', year: 'numeric' }))}</div>` : ''}
    ${c.map(x => `<div class="card"><b>${esc(x.naam)}: ${nl(x.cijfer)}</b>${x.zin ? `<div class="muted">${esc(x.zin)}</div>` : ''}</div>`).join('')}<button class="btn wide" type="button" data-x="cijfer">${z.geweest ? 'Mijn cijfer geven' : 'We zijn geweest'}</button>
    <div class="btns"><button class="btn q" type="button" data-x="kaart">📍 Kaart</button>${z.link ? '<button class="btn q" type="button" data-x="link">🌐 Website</button>' : ''}<button class="btn q" type="button" data-x="bier">🍺 Bierkeuze</button></div>`, [{ label: 'Aanpassen', value: 'pas', kind: 'q' }, { label: 'Sluiten', value: null }]);
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) s.close(b.dataset.x); });
  const v = (await s.done).value;
  if (v === 'pas') form(z); else if (v === 'cijfer') geefCijfer(z); else if (v === 'kaart') W2.openLink(U.kaart(z)); else if (v === 'link') W2.openLink(z.link); else if (v === 'bier') location.href = W2Brug.naarRestaurant(z.naam);
}
async function geefCijfer(z) {
  const ik = L.ik(), oud = cijfers(z.id).find(c => c.wie === ik.id) || { cijfer: 7.5, zin: '' };
  const s = sheet('Hoe was het?', `<div class="mega" id="c">${nl(oud.cijfer)}</div><input type="range" name="cijfer" min="1" max="10" step="0.5" value="${oud.cijfer}" aria-label="Cijfer"><label class="f">In één zin<input class="in" name="zin" maxlength="200" value="${esc(oud.zin)}" placeholder="Beste risotto ooit"></label><label class="f">Wanneer waren jullie er?<input class="in" type="date" name="datum" max="${D.date.today()}" value="${z.geweest || D.date.today()}"></label>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => (f.datum ? '' : 'Kies een datum.') }]);
  s.el.querySelector('[name=cijfer]').oninput = e => { s.el.querySelector('#c').textContent = nl(e.target.value); };
  const r = await s.done; if (r.value !== 'ok') return; tab = 'geweest';
  L.data['r:' + z.id] = U.zaak(Object.assign({}, z, { geweest: r.form.datum })); L.zet('c:' + z.id + ':' + ik.id, { r: z.id, wie: ik.id, naam: ik.naam, cijfer: r.form.cijfer, zin: r.form.zin, t: Date.now() });
}
async function kiesEen() {
  const alle = L.soort('r'), op = (n, l, leeg) => `<label class="f">${leeg}<select class="in" name="${n}"><option value="">Maakt niet uit</option>${l.map(([v, t]) => `<option value="${esc(v)}" ${String(filter[n]) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const ks = [...new Set(alle.map(z => z.keuken))].map(k => [k, U.KEUKENS[k][0]]), ps = [...new Set(alle.map(z => z.plaats).filter(Boolean))].sort().map(p => [p, p]);
  const r = await sheet('Waar hebben jullie zin in?', op('keuken', ks, 'Soort eten') + op('plaats', ps, 'Plaats') + op('prijs', [[1, 'Goedkoop (€)'], [2, 'Tot €€'], [3, 'Tot €€€']], 'Prijs'), [{ label: 'Annuleren', value: null, kind: 'q' }, { label: '🎲 Kies', value: 'ok' }]).done;
  if (r.value !== 'ok') return; filter = { keuken: r.form.keuken, plaats: r.form.plaats, prijs: +r.form.prijs || 0 };
  const pot = U.pot(alle, L.soort('c'), filter); if (!pot.length) { toast('Niets past hierbij. Zoek wat ruimer, of zet er meer in.'); return; }
  const z = U.loot(pot, Math.random), s = sheet('Vanavond eten jullie bij', '<div class="mega" id="nm" style="font-size:34px"></div><div class="muted" id="on" style="text-align:center;min-height:24px"></div>', [{ label: 'Nog eens', value: 'weer', kind: 'q' }, { label: 'Bekijken', value: 'ok' }]), el = s.el.querySelector('#nm');
  let i = 0; const t = setInterval(() => { el.textContent = pot[Math.floor(Math.random() * pot.length)].z.naam; if (++i > 10) { clearInterval(t); el.textContent = z.naam; s.el.querySelector('#on').textContent = [U.KEUKENS[z.keuken][0], z.plaats].filter(Boolean).join(' · '); } }, 90);
  const v = (await s.done).value; clearInterval(t); if (v === 'weer') kiesEen(); else if (v === 'ok') bekijk(z);
}
$('#fab').onclick = () => form(null);
app.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.tab) { tab = d.tab; D.set('uiteten-tab', tab); render(); } else if ('kies' in d) kiesEen(); else if (d.id && L.data['r:' + d.id]) bekijk(L.data['r:' + d.id]); });
L.start();
