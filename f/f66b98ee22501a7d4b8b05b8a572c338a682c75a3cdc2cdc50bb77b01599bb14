// smaak: het script van de pagina (stond eerder in index.html).
'use strict';
const { esc, $, icon } = UI;
const D = W2D;
// eigen combinaties en ingrediënten (gedeeld in je Samen-groep, soort "smaak")
let eigen = D.get('smaak-eigen', null) || { paren: [], ing: [] };
let SM = window.Smaak.maak(window.SmaakData, eigen);
const herbouw = () => { SM = window.Smaak.maak(window.SmaakData, eigen); };
const NU = new Date().getMonth() + 1;
const inSeizoenNu = () => new Set(SM.inSeizoen(NU).map(i => i.id));
$('#back').innerHTML = icon('back');
D.recent('smaak');
let gekozen = D.get('smaak-gekozen', []).filter(id => SM.BY[id]), weergave = D.get('smaak-weergave', 'lijst'), q = '', groep = '', recepten = null;

// ------------------------------------------------------------------ wat heb ik in huis (Voorraadkast) en recepten
function inHuis() {
  const V = window.Voorraad; if (!V || !V.items) return [];
  const ids = new Set();
  for (const it of V.items) if (it && it.aantal > 0 && it.cat !== 'bier') { const id = SM.herken(it.naam); if (id) ids.add(id); }
  return [...ids];
}
async function laadRecepten() {
  if (recepten) return recepten;
  try { recepten = (await D.idb('w2-recepten').all()) || []; } catch (e) { recepten = []; }
  recepten = recepten.map(r => ({ id: r.id, titel: r.titel, ids: [...new Set((r.ingr || []).map(t => SM.herken(typeof t === 'string' ? t : (t && (t.naam || t.t)) || '')).filter(Boolean))] }));
  return recepten;
}
const kleur = p => (p >= 75 ? 'var(--groen)' : p >= 55 ? 'var(--geel)' : p >= 35 ? '#c9b37a' : 'var(--rood)');
function niv(n) {
  if (n == null || n < 1) return '';
  return `<span class="niv n${n}" title="${esc(SM.NIVEAU[n])}">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
}
function tags(x) {
  return (x.top ? '<span class="tag t">top</span>' : x.klassiek ? '<span class="tag k">klassiek</span>' : '') + (x.verrassend ? '<span class="tag v">verrassend</span>' : '') +
    (x.botst ? '<span class="tag n">liever niet</span>' : '') + (x.eigen ? '<span class="tag eg">eigen</span>' : '');
}
// groepfilter: een echte groep, of 'seizoen' (wat nu in seizoen is)
const echteGroep = () => (groep === 'seizoen' ? '' : groep);
function filt(lijst, key) {
  if (groep !== 'seizoen') return lijst;
  const nu = inSeizoenNu();
  return lijst.filter(x => nu.has(key ? x[key] : x.id));
}
const groepChips = () => `<div class="chips"><button class="chip ${groep ? '' : 'on'}" data-g="">Alles</button><button class="chip ${groep === 'seizoen' ? 'on' : ''}" data-g="seizoen">🌱 Nu in seizoen</button>${Object.entries(SM.GROEPEN).map(([k, n]) => `<button class="chip ${groep === k ? 'on' : ''}" data-g="${k}">${n}</button>`).join('')}</div>`;

// ------------------------------------------------------------------ schermen
/** Knop naar je eigen combinaties. */
function eigenKnop() {
  const nEigen = (eigen.paren || []).length;
  return `<button class="row" data-a="eigen" style="width:100%"><span class="ico">📒</span><span class="grow"><b>Eigen combinaties</b><span class="sub">${nEigen ? nEigen + ' eigen ' + (nEigen === 1 ? 'combinatie' : 'combinaties') + ', gedeeld in Samen' : 'Zet er zelf combinaties bij, bv. uit je eigen kookboeken'}</span></span></button>`;
}
function vKiezen() {
  const heb = inHuis(), nu = inSeizoenNu(), lijst = filt(SM.zoek(q).filter(i => !echteGroep() || i.groep === echteGroep()));
  return `<input class="in" id="q" type="search" placeholder="Zoek een ingrediënt (bv. tomaat, tofu, kaneel)" value="${esc(q)}" autocomplete="off">
    ${groepChips()}
    ${groep === 'seizoen' ? `<p class="uitleg" style="margin:0">🌱 In ${esc(SM.MAAND[NU - 1])} in seizoen in Nederland (vollegrond, of uit de bewaring). Wat er altijd is, staat hier niet bij.</p>` : ''}
    ${!q && !groep ? eigenKnop() : ''}
    ${heb.length && !q && !groep ? `<div class="card acc"><b>🥫 Wat past bij wat ik heb?</b><p class="uitleg" style="margin:4px 0 8px">Uit je Voorraadkast herkend: ${heb.map(id => esc(SM.BY[id].e) + ' ' + esc(SM.BY[id].naam)).join(', ')}.</p><button class="btn" data-a="huis">Laat de beste combinaties zien</button></div>` : ''}
    <div class="raster">${lijst.map(i => `<button class="ing ${heb.includes(i.id) ? 'heb' : ''}" data-i="${esc(i.id)}">${nu.has(i.id) ? '<i class="sz" title="Nu in seizoen">🌱</i>' : ''}<span>${esc(i.e)}</span><b>${esc(i.naam)}</b></button>`).join('') || '<p class="muted">Niets gevonden.</p>'}</div>
    <p class="uitleg">De percentages komen uit twee dingen: welke geuren ingrediënten delen (citrus, geroosterd, aards…) en of de smaken elkaar in balans brengen (vet met zuur, zoet met zout). Bekende combinaties uit de keuken tellen extra. Groen omlijnd = heb je in huis, 🌱 = nu in seizoen.</p>`;
}
/** Door naar Bierkeuze, en wat je nog niet in huis hebt op de boodschappenlijst. */
function doorKnoppen(ids, heb) {
  const mist = ids.filter(id => !heb.includes(id));
  return `<div class="btns"><button class="btn q" type="button" data-a="bier">🍺 Bier hierbij</button>${mist.length && S() ? '<button class="btn q" type="button" data-a="lijst">🛒 Op de lijst</button>' : ''}</div>`;
}
function opLijst() {
  const B = window.Boodschappen, l = B ? B.lists()[0] : null, heb = inHuis();
  if (!l) return UI.toast('Er is nog geen boodschappenlijst in Samen.');
  const r = B.addLines(l.id, gekozen.filter(id => !heb.includes(id)).map(id => SM.BY[id].naam), 'Smaakmatrix');
  UI.toast(r.added ? (r.added === 1 ? '1 ding' : r.added + ' dingen') + ' op ' + l.naam + ' gezet' : 'Staat al op ' + l.naam);
}
function vGekozen() {
  const ids = gekozen, hoofd = SM.BY[ids[0]], heb = inHuis();
  const lijst = filt(SM.bijAlle(ids, { groep: echteGroep() }).map(x => Object.assign({}, x, ids.length === 1 ? {} : { waarom: [] })), 'b');
  const goed = lijst.filter(x => !x.botst && x.p >= 55), verr = lijst.filter(x => x.verrassend).slice(0, 8), niet = lijst.filter(x => x.botst || x.p < 30).slice(-6).reverse();
  const perNiv = n => lijst.filter(x => x.niveau === n);
  const SECTIE = [[4, '⭐ Topcombinaties', 40], [3, '💪 Heel sterk', 24], [2, '👍 Sterk', 15], [1, '🙂 Past ook', 10]];
  const score = SM.groepScore(ids);
  return `<div class="kop"><span class="e">${ids.map(id => esc(SM.BY[id].e)).join('')}</span><div style="flex:1;min-width:0"><h2>${ids.map(id => esc(SM.BY[id].naam)).join(' + ')}</h2>${score != null ? `<span class="uitleg">Samen: <b style="color:${kleur(score)}">${score}%</b> ${score >= 75 ? 'een topcombinatie' : score >= 55 ? 'past goed' : score >= 35 ? 'kan, met een goede balans' : 'lastig'}</span>` : `<span class="uitleg">${SM.GROEPEN[hoofd.groep]}</span>`}</div></div>
    <div class="chips">${ids.map(id => `<button class="chip on" data-weg="${id}">${esc(SM.BY[id].e)} ${esc(SM.BY[id].naam)}<span class="x">✕</span></button>`).join('')}<button class="chip" data-a="kies">＋ ingrediënt</button>${ids.length === 1 ? '<button class="chip" data-a="nieuw">📒 Eigen combinatie</button>' : ''}</div>
    ${doorKnoppen(ids, heb)}
    ${ids.length === 1 ? infoKaart(ids[0]) : ''}
    <div class="seg"><button class="${weergave === 'lijst' ? 'on' : ''}" data-w="lijst">Lijst</button><button class="${weergave === 'mind' ? 'on' : ''}" data-w="mind">Mindmap</button><button class="${weergave === 'koken' ? 'on' : ''}" data-w="koken">Koken</button></div>
    ${groepChips()}
    ${weergave === 'mind' ? mindmap(ids, goed.slice(0, 12)) : weergave === 'koken' ? '<div id="koken" class="list"><p class="muted">Even zoeken in je recepten…</p></div>' : `
      ${SECTIE.map(([n, kop, max]) => { const l = perNiv(n); return l.length ? `<div class="sectie"><h2>${kop}</h2>${niv(n)}</div><div class="list">${l.slice(0, max).map(x => rij(x, heb)).join('')}</div>${l.length > max ? `<p class="uitleg">En nog ${l.length - max} meer.</p>` : ''}` : ''; }).join('') || '<p class="muted">Geen sterke combinaties in deze groep.</p>'}
      <p class="uitleg">Bolletjes: ${[4, 3, 2, 1].map(n => niv(n) + ' ' + esc(SM.NIVEAU[n].toLowerCase())).join(' · ')}. Topcombinaties zijn de bekendste klassiekers; eigen combinaties gaan altijd voor.</p>
      ${verr.length ? `<h2>✨ Verrassend</h2><p class="uitleg" style="margin:0">Niet de bekende combinaties, maar de smaken kloppen wel.</p><div class="list">${verr.map(x => rij(x, heb)).join('')}</div>` : ''}
      ${niet.length ? `<h2>🚫 Liever niet</h2><div class="list">${niet.map(x => rij(x, heb)).join('')}</div>` : ''}`}`;
}
function rij(x, heb) {
  const I = SM.BY[x.b], waarom = x.waarom && x.waarom.length ? x.waarom.join(' ') : x.per ? x.per.map(p => SM.BY[p.a].naam + ' ' + p.p + '%').join(' · ') : '';
  return `<button class="paar" data-plus="${x.b}"><span class="e">${esc(I.e)}</span><span class="grow"><b>${esc(I.naam)} ${niv(x.niveau)} ${tags(x)}${heb.includes(x.b) ? '<span class="tag h">in huis</span>' : ''}</b><span class="w">${esc(waarom)}</span><span class="balk"><i style="width:${x.p}%;background:${kleur(x.p)}"></i></span></span><span class="pct" style="color:${kleur(x.p)}">${x.p}%</span></button>`;
}
function infoKaart(id) {
  const f = SM.info(id); if (!f || f.eigen) return '';
  return `<details class="card" open><summary>Over ${esc(SM.BY[id].naam.toLowerCase())}</summary>
    ${f.maanden.length ? `<div class="uitleg" style="margin:8px 0 4px">🌱 Seizoen: ${esc(f.seizoen)}${f.nu ? ' (nu!)' : ''}</div><div class="maanden">${SM.MAAND.map((m, i) => `<span class="${f.maanden.includes(i + 1) ? 'in' : ''} ${i + 1 === NU ? 'nu' : ''}">${esc(m)}</span>`).join('')}</div>` : '<div class="uitleg" style="margin:8px 0 4px">Het hele jaar te krijgen.</div>'}
    <div class="feiten" style="margin-top:8px"><span>⚖️ ${esc(f.zwaarNaam)}</span><span>🔊 ${esc(f.intNaam)} van smaak</span>${f.smaak.map(x => `<span>${esc(x.naam)}${x.n >= 3 ? ' ++' : x.n === 2 ? ' +' : ''}</span>`).join('')}</div>
    ${f.geur.length ? `<p class="uitleg" style="margin:8px 0 0">Geur: ${esc(f.geur.join(', '))}.</p>` : ''}
    ${f.tech.length ? `<p class="uitleg" style="margin:4px 0 0">Lekker om te ${esc(f.tech.join(', '))}.</p>` : ''}
    <p class="uitleg" style="margin:4px 0 0">Zwaar zoekt zwaar en licht zoekt licht; een uitgesproken smaak heeft een partner nodig die niet verdwijnt.</p></details>`;
}
// ------------------------------------------------------------------ eigen combinaties
const nieuwId = p => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6);
function bewaarEigen() {
  D.set('smaak-eigen', eigen);
  herbouw();
  if (deel) deel.push();
  render();
}
function vEigen() {
  const P = (eigen.paren || []).filter(x => SM.BY[x.a] && SM.BY[x.b]).sort((a, b) => SM.BY[a.a].naam.localeCompare(SM.BY[b.a].naam, 'nl') || b.n - a.n);
  const I = eigen.ing || [];
  return `<div class="kop"><span class="e">📒</span><div><h2>Eigen combinaties</h2><span class="uitleg">${S() ? 'Gedeeld met je Samen-groep' : 'Alleen op deze telefoon (koppel Samen om te delen)'}</span></div></div>
    <button class="btn q" data-a="kies">← Alle ingrediënten</button>
    <p class="uitleg" style="margin:0">Kies een ingrediënt en tik op <b>📒 Eigen combinatie</b> om er een toe te voegen, bv. uit je eigen kookboeken (zet de bron erbij). Een eigen combinatie gaat altijd voor op wat de app zelf uitrekent.</p>
    <div class="list">${P.map(x => `<div class="row"><span class="ico" style="font-size:17px;white-space:nowrap;width:auto;padding:0 6px">${esc(SM.BY[x.a].e)}${esc(SM.BY[x.b].e)}</span><span class="grow"><b>${esc(SM.BY[x.a].naam)} + ${esc(SM.BY[x.b].naam)} ${niv(x.n)}${x.n < 0 ? '<span class="tag n">liever niet</span>' : ''}</b><span class="sub">${esc(SM.NIVEAU[x.n])}${x.bron ? ' · ' + esc(x.bron) : ''}${x.notitie ? ' · ' + esc(x.notitie) : ''}${x.door && wie(x.door) ? ' · ' + esc(wie(x.door)) : ''}</span></span>
      <button class="btn q" data-bewerk="${esc(x.id)}" aria-label="Bewerken">✏️</button><button class="btn q" data-wegp="${esc(x.id)}" aria-label="Verwijderen">🗑</button></div>`).join('') || '<p class="muted">Nog geen eigen combinaties.</p>'}</div>
    ${I.length ? `<h2>Eigen ingrediënten</h2><div class="list">${I.map(x => `<div class="row"><span class="ico">${esc(x.e)}</span><span class="grow"><b>${esc(x.naam)}</b><span class="sub">${esc(SM.GROEPEN[x.groep] || '')} · ${(n => n + (n === 1 ? ' combinatie' : ' combinaties'))((eigen.paren || []).filter(p => p.a === x.id || p.b === x.id).length)}</span></span><button class="btn q" data-wegi="${esc(x.id)}" aria-label="Verwijderen">🗑</button></div>`).join('')}</div>` : ''}`;
}
function wie(id) { try { const l = S() && Samen.data.leden && Samen.data.leden[id]; return l && id !== (Samen.cfg.me || {}).id ? l.naam : ''; } catch (e) { return ''; } }
/** Blad: eigen combinatie toevoegen of bewerken. a = ingrediënt, oud = bestaande combinatie. */
function eigenBlad(a, oud) {
  let b = oud ? (oud.a === a ? oud.b : oud.a) : null, n = oud ? oud.n : 3, zoekQ = '';
  const lijstHtml = () => {
    const l = SM.zoek(zoekQ).filter(i => i.id !== a).slice(0, zoekQ ? 30 : 0);
    return (b ? `<div class="row"><span class="ico">${esc(SM.BY[b].e)}</span><span class="grow"><b>${esc(SM.BY[b].naam)}</b><span class="sub">gekozen</span></span><button class="btn q" type="button" data-andere="1">Ander</button></div>` :
      l.map(i => `<button class="row" type="button" data-kies="${esc(i.id)}"><span class="ico">${esc(i.e)}</span><span class="grow"><b>${esc(i.naam)}</b><span class="sub">${esc(SM.GROEPEN[i.groep])}</span></span></button>`).join('') +
      (zoekQ.trim().length >= 2 && !SM.zoek(zoekQ).some(i => i.naam.toLowerCase() === zoekQ.trim().toLowerCase()) ? `<button class="row" type="button" data-nieuwing="1"><span class="ico">＋</span><span class="grow"><b>Nieuw ingrediënt: ${esc(zoekQ.trim())}</b><span class="sub">Staat er niet tussen? Zet het erbij.</span></span></button>` : ''));
  };
  const html = `<p class="uitleg" style="margin:0">${esc(SM.BY[a].e)} <b>${esc(SM.BY[a].naam)}</b> past …</p>
    ${b ? '' : '<input class="in" id="eq" type="search" placeholder="Met welk ingrediënt?" autocomplete="off">'}
    <div class="kies" id="ek">${lijstHtml()}</div>
    <div class="nivkeus" id="en">${[-1, 1, 2, 3, 4].map(x => `<button type="button" data-n="${x}" class="${x === n ? 'on' : ''}">${x > 0 ? niv(x) + '<br>' : '🚫<br>'}${esc(SM.NIVEAU[x])}</button>`).join('')}</div>
    <input class="in" name="bron" maxlength="80" placeholder="Bron (bv. kookboek en bladzijde)" value="${esc(oud ? oud.bron || '' : '')}">
    <input class="in" name="notitie" maxlength="200" placeholder="Notitie (mag leeg)" value="${esc(oud ? oud.notitie || '' : '')}">`;
  const bl = UI.sheet(oud ? 'Eigen combinatie bewerken' : 'Eigen combinatie', html, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]);
  const ek = () => bl.el.querySelector('#ek');
  bl.el.addEventListener('input', e => { if (e.target.id === 'eq') { zoekQ = e.target.value; ek().innerHTML = lijstHtml(); } });
  bl.el.addEventListener('click', async e => {
    const k = e.target.closest('[data-kies]'); if (k) { b = k.dataset.kies; const q2 = bl.el.querySelector('#eq'); if (q2) q2.style.display = 'none'; ek().innerHTML = lijstHtml(); return; }
    if (e.target.closest('[data-andere]')) { b = null; let q2 = bl.el.querySelector('#eq'); if (!q2) { ek().insertAdjacentHTML('beforebegin', '<input class="in" id="eq" type="search" placeholder="Met welk ingrediënt?" autocomplete="off">'); q2 = bl.el.querySelector('#eq'); } q2.style.display = ''; q2.focus(); ek().innerHTML = lijstHtml(); return; }
    if (e.target.closest('[data-nieuwing]')) { const ni = await nieuwIngredient(zoekQ.trim()); if (ni) { b = ni; const q2 = bl.el.querySelector('#eq'); if (q2) q2.style.display = 'none'; ek().innerHTML = lijstHtml(); } return; }
    const nb = e.target.closest('[data-n]'); if (nb) { n = +nb.dataset.n; bl.el.querySelectorAll('#en button').forEach(x => x.classList.toggle('on', +x.dataset.n === n)); }
  });
  setTimeout(() => { const i = bl.el.querySelector('#eq'); if (i) i.focus(); }, 250);
  bl.done.then(r => {
    if (r.value !== 'ok') return;
    if (!b) { UI.toast('Kies eerst met welk ingrediënt'); return eigenBlad(a, oud); }
    const paren = eigen.paren || (eigen.paren = []);
    // één eigen combinatie per paar: bestaande vervangen
    const sleutel = x => [x.a, x.b].sort().join('|'), nieuw = { id: oud ? oud.id : nieuwId('p'), a, b, n, bron: String(r.form.bron || '').trim().slice(0, 80), notitie: String(r.form.notitie || '').trim().slice(0, 200), door: mijnId(), t: Date.now() };
    eigen.paren = paren.filter(x => x.id !== nieuw.id && sleutel(x) !== sleutel(nieuw)).concat(nieuw);
    bewaarEigen();
    UI.toast('📒 ' + SM.BY[a].naam + ' + ' + SM.BY[b].naam + ': ' + SM.NIVEAU[n].toLowerCase());
  });
}
const mijnId = () => { try { return S() && Samen.cfg.me ? Samen.cfg.me.id : ''; } catch (e) { return ''; } };
async function nieuwIngredient(naam) {
  const r = await UI.sheet('Nieuw ingrediënt', `<input class="in" name="naam" maxlength="40" value="${esc(naam)}" placeholder="Naam">
    <input class="in" name="e" maxlength="4" value="🥄" placeholder="Plaatje (emoji)" style="width:6em">
    <select class="in" name="groep">${Object.entries(SM.GROEPEN).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>
    <p class="uitleg" style="margin:0">Een eigen ingrediënt past alleen bij wat je er zelf bij zet.</p>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok' }]).done;
  if (r.value !== 'ok' || !String(r.form.naam || '').trim()) return null;
  const nm = String(r.form.naam).trim().slice(0, 40);
  const x = { id: nieuwId('e'), naam: nm[0].toUpperCase() + nm.slice(1), e: String(r.form.e || '🥄').trim().slice(0, 4) || '🥄', groep: SM.GROEPEN[r.form.groep] ? r.form.groep : 'overig', door: mijnId(), t: Date.now() };
  (eigen.ing || (eigen.ing = [])).push(x);
  D.set('smaak-eigen', eigen); herbouw();
  return x.id;
}
// delen via Samen (soort "smaak"): combinaties als "p:<id>", ingrediënten als "i:<id>"
const S = () => (window.Samen && Samen.cfg ? Samen : null);
let deel = null;
function koppelDeel() {
  if (deel || !window.W2Deel) return;
  try {
    deel = W2Deel.koppel({
      kind: 'smaak',
      lees: async () => Object.fromEntries([...(eigen.paren || []).map(x => ['p:' + x.id, x]), ...(eigen.ing || []).map(x => ['i:' + x.id, x])]),
      schrijf: async map => {
        const ok = v => v && typeof v === 'object';
        eigen = {
          paren: Object.entries(map).filter(([k, v]) => k.startsWith('p:') && ok(v)).map(([k, v]) => ({ id: k.slice(2), a: String(v.a || ''), b: String(v.b || ''), n: [-1, 0, 1, 2, 3, 4].includes(+v.n) ? +v.n : 2, bron: String(v.bron || '').slice(0, 80), notitie: String(v.notitie || '').slice(0, 200), door: String(v.door || ''), t: +v.t || 0 })),
          ing: Object.entries(map).filter(([k, v]) => k.startsWith('i:') && ok(v)).map(([k, v]) => ({ id: k.slice(2), naam: String(v.naam || '').slice(0, 40), e: String(v.e || '🥄').slice(0, 4), groep: String(v.groep || 'overig'), door: String(v.door || ''), t: +v.t || 0 }))
        };
        D.set('smaak-eigen', eigen); herbouw();
        gekozen = gekozen.filter(id => SM.BY[id]); if (!gekozen.length && scherm === 'gekozen') scherm = 'kiezen';
        render();
      }
    });
    W2Deel.badge();
  } catch (e) { deel = null; }
}
function mindmap(ids, lijst) {
  const W = 440, C = 220, R = 128;
  const midden = ids.map(id => SM.BY[id]);
  let lijnen = '', knopen = '';
  lijst.forEach((x, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / lijst.length, r = R - (x.p - 60) * 0.7, px = C + Math.cos(a) * r, py = C + Math.sin(a) * r, I = SM.BY[x.b];
    const rr = 17 + (x.p - 55) / 6, lx = C + Math.cos(a) * (r + rr + 8), ly = C + Math.sin(a) * (r + rr + 8) + 4, anker = Math.abs(Math.cos(a)) < 0.3 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
    lijnen += `<line x1="${C}" y1="${C}" x2="${px}" y2="${py}" stroke="${kleur(x.p)}" stroke-width="${1 + (x.p - 50) / 10}" opacity=".7"/>`;
    knopen += `<g class="n" data-plus="${x.b}"><circle cx="${px}" cy="${py}" r="${rr}" fill="var(--panel)" stroke="${kleur(x.p)}" stroke-width="2.5"/><text x="${px}" y="${py + 7}" text-anchor="middle" font-size="20">${esc(I.e)}</text>
      <text x="${lx}" y="${ly + (Math.sin(a) > 0.7 ? 8 : Math.sin(a) < -0.7 ? -4 : 0)}" text-anchor="${anker}" font-size="11" style="paint-order:stroke;stroke:var(--bg);stroke-width:4px">${esc(I.naam.length > 14 ? I.naam.slice(0, 13) + '…' : I.naam)} ${x.p}%</text></g>`;
  });
  return `<svg class="mind" viewBox="0 0 ${W} ${W}" role="img" aria-label="Mindmap">${lijnen}${knopen}
    <circle cx="${C}" cy="${C}" r="38" fill="var(--acc)"/><text x="${C}" y="${C + (midden.length > 1 ? 4 : 2)}" text-anchor="middle" font-size="${midden.length > 2 ? 16 : 24}">${midden.map(i => esc(i.e)).join('')}</text>
    <text x="${C}" y="${C + 22}" text-anchor="middle" font-size="10" style="fill:var(--acc-ink)">${esc(midden.length > 1 ? midden.length + ' samen' : midden[0].naam)}</text></svg>
    <p class="uitleg">Hoe dichter bij het midden en hoe dikker de lijn, hoe beter het past. Tik op een bolletje om het erbij te nemen.</p>`;
}
async function vulKoken() {
  const el = $('#koken'); if (!el) return;
  const R = await laadRecepten(), heb = inHuis(), ids = gekozen;
  const passend = R.map(r => ({ r, n: ids.filter(id => r.ids.includes(id)).length })).filter(x => x.n).sort((a, b) => b.n - a.n || a.r.titel.localeCompare(b.r.titel, 'nl')).slice(0, 12);
  const extra = SM.bijAlle(ids).filter(x => !x.botst && heb.includes(x.b)).slice(0, 8);
  el.innerHTML = `<h2 style="margin-top:0">🥫 Uit je voorraad erbij</h2>
    ${extra.length ? extra.map(x => rij(x, heb)).join('') : `<p class="muted">${window.Voorraad && Voorraad.items && Voorraad.items.length ? 'Niets in je Voorraadkast dat er echt goed bij past.' : 'Gebruik je de Voorraadkast, dan zie je hier wat je in huis hebt dat erbij past.'}</p>`}
    <h2>📖 Recepten met ${ids.length > 1 ? 'deze ingrediënten' : esc(SM.BY[ids[0]].naam.toLowerCase())}</h2>
    ${passend.length ? passend.map(x => `<a class="row" href="../recepten/index.html#${encodeURIComponent(x.r.id)}"><span class="ico">🍲</span><span class="grow"><b>${esc(x.r.titel)}</b><span class="sub">${ids.length > 1 ? x.n + ' van de ' + ids.length + ' ingrediënten' : 'met ' + esc(SM.BY[ids[0]].naam.toLowerCase())}${(() => { const s = SM.groepScore(x.r.ids); return s != null ? ' · smaakbalans ' + s + '%' : ''; })()}</span></span></a>`).join('') : `<p class="muted">Geen recepten gevonden in je receptenboek${R.length ? '' : ' (nog leeg)'}.</p>`}`;
}
function vHuis() {
  const heb = inHuis(), paren = [];
  for (let i = 0; i < heb.length; i++) for (let j = i + 1; j < heb.length; j++) paren.push(SM.paar(heb[i], heb[j]));
  paren.sort((a, b) => b.p - a.p);
  return `<div class="kop"><span class="e">🥫</span><div><h2>Wat past bij wat ik heb</h2><span class="uitleg">${heb.length} ingrediënten uit je Voorraadkast herkend</span></div></div>
    <button class="btn q" data-a="kies">← Alle ingrediënten</button>
    <div class="list">${paren.filter(x => !x.botst).slice(0, 25).map(x => `<button class="paar" data-duo="${x.a},${x.b}"><span class="e">${esc(SM.BY[x.a].e)}${esc(SM.BY[x.b].e)}</span><span class="grow"><b>${esc(SM.BY[x.a].naam)} + ${esc(SM.BY[x.b].naam)} ${tags(x)}</b><span class="w">${esc(x.waarom.join(' '))}</span><span class="balk"><i style="width:${x.p}%;background:${kleur(x.p)}"></i></span></span><span class="pct" style="color:${kleur(x.p)}">${x.p}%</span></button>`).join('') || '<p class="muted">Nog te weinig in je voorraad om te combineren.</p>'}</div>`;
}
let scherm = gekozen.length ? 'gekozen' : 'kiezen', vanGerecht = '', vanIds = '';
function render() {
  if (vanGerecht && gekozen.join() !== vanIds) vanGerecht = '';   // andere ingrediënten: niet meer dat gerecht
  $('#titel').textContent = 'Smaakmatrix';
  $('#page').innerHTML = scherm === 'huis' ? vHuis() : scherm === 'eigen' ? vEigen() : scherm === 'gekozen' && gekozen.length ? vGekozen() : vKiezen();
  if (scherm === 'gekozen' && weergave === 'koken') vulKoken();
  D.set('smaak-gekozen', gekozen); D.set('smaak-weergave', weergave);
}
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; const pos = e.target.selectionStart; render(); const el = $('#q'); el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) { /* oude WebView: niet erg */ } } });
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('.sheet')) return;   // bladen (eigen combinatie) regelen hun eigen knoppen
  const i = t.closest('[data-i]'); if (i) { gekozen = scherm === 'erbij' ? gekozen.concat(i.dataset.i).slice(-4) : [i.dataset.i]; scherm = 'gekozen'; groep = ''; q = ''; render(); window.scrollTo(0, 0); return; }
  const p = t.closest('[data-plus]'); if (p) { const id = p.dataset.plus; gekozen = gekozen.length >= 4 ? [gekozen[0], id] : gekozen.concat(id); render(); window.scrollTo(0, 0); return; }
  const w = t.closest('[data-weg]'); if (w) { gekozen = gekozen.filter(x => x !== w.dataset.weg); if (!gekozen.length) scherm = 'kiezen'; render(); return; }
  const g = t.closest('[data-g]'); if (g) { groep = g.dataset.g; render(); return; }
  const v = t.closest('[data-w]'); if (v) { weergave = v.dataset.w; render(); return; }
  const duo = t.closest('[data-duo]'); if (duo) { gekozen = duo.dataset.duo.split(','); scherm = 'gekozen'; render(); window.scrollTo(0, 0); return; }
  const a = t.closest('[data-a]'); if (!a) return;
  if (a.dataset.a === 'kies') { scherm = gekozen.length && a.closest('.chips') ? 'erbij' : 'kiezen'; if (scherm === 'kiezen') gekozen = []; groep = ''; render(); window.scrollTo(0, 0); }
  if (a.dataset.a === 'huis') { scherm = 'huis'; render(); window.scrollTo(0, 0); }
  if (a.dataset.a === 'eigen') { scherm = 'eigen'; render(); window.scrollTo(0, 0); }
  if (a.dataset.a === 'bier') location.href = W2Brug.naarBier(vanGerecht || gekozen.map(id => SM.BY[id].naam).join(' met '), gekozen.map(id => SM.BY[id].naam));
  if (a.dataset.a === 'lijst') opLijst();
  if (a.dataset.a === 'nieuw' && gekozen.length === 1) eigenBlad(gekozen[0]);
});
document.addEventListener('click', async e => {
  const t = e.target;
  const bw = t.closest('[data-bewerk]'); if (bw) { const x = (eigen.paren || []).find(p => p.id === bw.dataset.bewerk); if (x) eigenBlad(x.a, x); return; }
  const wp = t.closest('[data-wegp]'); if (wp) { const x = (eigen.paren || []).find(p => p.id === wp.dataset.wegp); if (x && await UI.confirm(`<b>${esc(SM.BY[x.a].naam)} + ${esc(SM.BY[x.b].naam)}</b> weghalen?${S() ? ' Ook bij de anderen in Samen.' : ''}`, 'Weghalen', true)) { eigen.paren = eigen.paren.filter(p => p.id !== x.id); bewaarEigen(); } return; }
  const wi = t.closest('[data-wegi]'); if (wi) {
    const x = (eigen.ing || []).find(p => p.id === wi.dataset.wegi); if (!x) return;
    if (!(await UI.confirm(`<b>${esc(x.naam)}</b> weghalen, met zijn eigen combinaties?`, 'Weghalen', true))) return;
    eigen.ing = eigen.ing.filter(p => p.id !== x.id); eigen.paren = (eigen.paren || []).filter(p => p.a !== x.id && p.b !== x.id);
    gekozen = gekozen.filter(id => id !== x.id); bewaarEigen();
  }
});
window.__w2back = function () { if (scherm !== 'kiezen') { scherm = 'kiezen'; gekozen = []; render(); return true; } return false; };
// Doorgegeven door Bierkeuze of Recepten: #i=<ingrediënten>&gerecht=<naam>
(function () {
  const h = W2Brug.lees(location.hash), l = String(h.i || '').split(',').filter(id => SM.BY[id]).slice(0, 4);
  if (!l.length) return;
  history.replaceState(null, '', location.pathname + location.search);
  gekozen = l; scherm = 'gekozen'; vanGerecht = h.gerecht || ''; vanIds = l.join();
})();
koppelDeel();
if (window.Voorraad && Voorraad.koppel) { try { Voorraad.koppel(() => render()); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'voorraad koppelen'); } }
render();
