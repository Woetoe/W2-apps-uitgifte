// Recept naar lijst: het script van de pagina. Drie stappen: 1 Recepten, 2 Boodschappen, 3 Koken. Het rekenwerk zit in lijst-reken.js.
// Deze pagina staat in recepten/ omdat de Android-schil alleen een paar mappen een website laat lezen (PAGE_GET_PAGES).
'use strict';
const { esc, $, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, app = $('#app'), KEY = 'receptlijst';
$('#back').innerHTML = icon('back');
D.recent('receptlijst');

// recepten: [{id, url, titel, ingr, stappen, voor (personen in het recept), n (gekozen), los}] · aan: {ding: true/false} zelf gekozen
// nl: vertaalde ingrediënten (Claude) · af: {recept: [stappen die klaar zijn]} · opLijst: tijdstip waarop de lijst verstuurd is
const LEEG = { stap: 1, recepten: [], aan: {}, af: {}, opLijst: 0 };
let st = Object.assign({}, LEEG, D.get(KEY, null) || {});
let nl = D.get('receptlijst-nl', null) || {};
let bezig = '', fouten = [];
const bewaar = () => D.set(KEY, st);
const meerv = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;

// ---------------------------------------------------------------- de boodschappen van alle recepten samen
const inHuis = naam => {
  if (!window.Voorraad || !window.Gerecht || !Voorraad.items.length) return null;
  const x = Gerecht.controleer([naam], Voorraad.items, { vandaag: Voorraad.vandaag() }).regels[0];
  return x && x.item && (x.status === 'aanwezig' || x.status === 'synoniem') ? x.item : null;
};
function dingen() {
  return LijstReken.samen(st.recepten.map(r => ({ titel: r.los ? '' : r.titel, ingr: r.ingr, factor: r.voor && r.n ? r.n / r.voor : 1 })), nl).map(x => {
    const item = inHuis(x.naam), thuis = x.basis || !!item;
    return Object.assign(x, { item, thuis, aan: x.id in st.aan ? st.aan[x.id] : !thuis });
  });
}

// ---------------------------------------------------------------- schermen
const STAPPEN = ['Recepten', 'Boodschappen', 'Koken'];
function render() {
  if (!st.recepten.length) st.stap = 1;
  app.innerHTML = `<div class="stappen">${STAPPEN.map((n, i) => {
    const k = i + 1, ja = k < st.stap;
    return `<button type="button" data-stap="${k}" class="${k === st.stap ? 'nu' : ja ? 'ja' : ''}" ${k > 1 && !st.recepten.length ? 'disabled' : ''} ${k === st.stap ? 'aria-current="step"' : ''}><i>${ja ? '✓' : k}</i>${n}</button>`;
  }).join('')}</div>` + [vRecepten, vLijst, vKoken][st.stap - 1]();
  knopOnder();
}
function knopOnder() {
  const o = $('#onder');
  let t = '';
  if (st.recepten.length && !bezig) {
    if (st.stap === 1) t = '<button class="btn" type="button" data-stap="2">Verder naar de boodschappen</button>';
    if (st.stap === 2) { const n = dingen().filter(x => x.aan).length; t = `<button class="btn" type="button" data-a="zet" ${n ? '' : 'disabled'}>Zet ${meerv(n, 'ding', 'dingen')} op de boodschappenlijst</button>`; }
    if (st.stap === 3) t = '<button class="btn q" type="button" data-a="nieuw">Klaar, nieuwe lijst beginnen</button>';
  }
  o.hidden = !t; o.innerHTML = t;
}
const sub = r => [r.url ? WebRecept.host(r.url) : r.los ? 'zelf geplakt' : 'uit Recepten', meerv(r.ingr.length, r.los ? 'ding' : 'ingrediënt', r.los ? 'dingen' : 'ingrediënten')].join(' · ');
function vRecept(r) {
  return `<div class="card rec"><div class="kop"><div><b>${esc(r.titel)}</b><span>${esc(sub(r))}</span></div><button class="weg" type="button" data-weg="${esc(r.id)}" aria-label="${esc(r.titel)} weghalen">${icon('x')}</button></div>
    ${r.voor ? `<div class="pers"><span>Voor hoeveel personen?</span><button type="button" data-min="${esc(r.id)}" aria-label="Minder">${icon('minus')}</button><b>${r.n}</b><button type="button" data-plus="${esc(r.id)}" aria-label="Meer">${icon('plus')}</button></div>` : ''}</div>`;
}
function vRecepten() {
  const er = st.recepten.length;
  return `<h2 class="s">${er ? 'Nog een recept erbij?' : 'Wat gaan jullie eten?'}</h2>
    <p class="u">Plak een of meer links, of een heel WhatsApp-bericht waar de links in staan. Een gewone boodschappenlijst plakken mag ook.</p>
    <textarea class="in" id="plak" placeholder="https://…" aria-label="Links of tekst plakken" ${bezig ? 'disabled' : ''}></textarea>
    <div class="btns"><button class="btn${er ? ' q' : ''}" type="button" data-a="plak" ${bezig ? 'disabled' : ''}>${esc(bezig || 'Toevoegen')}</button><button class="btn q" type="button" data-a="mijn" ${bezig ? 'disabled' : ''}>Uit mijn Recepten</button></div>
    ${fouten.map((f, i) => `<div class="notice"><b>${esc(f.waar)}</b><br>${esc(f.fout)}<div class="btns" style="margin-top:10px"><button class="btn q" type="button" data-fopen="${i}">Website openen</button><button class="btn q" type="button" data-fplak="${i}">Tekst plakken</button></div></div>`).join('')}
    ${er ? `<h3 class="g">Deze recepten</h3>${st.recepten.map(vRecept).join('')}` : ''}`;
}
function vDing(x) {
  const klein = [x.nodig ? 'nodig: ' + x.nodig : '', x.item ? 'staat in de voorraadkast' : '', x.uit.length && st.recepten.length > 1 ? 'voor ' + x.uit.join(' en ') : '', x.onbekend ? 'staat in het Engels in het recept' : !x.koop && !x.nodig && x.orig[0].toLowerCase() !== x.naam.toLowerCase() ? 'recept: ' + x.orig.join(' + ') : ''].filter(Boolean).join(' · ');
  return `<button type="button" class="check pick${x.aan ? ' on' : ''}" data-ding="${esc(x.id)}" aria-pressed="${x.aan}"><span class="box">${x.aan ? icon('check', 'width="16" height="16" stroke-width="3"') : ''}</span><span class="t"><b>${esc(x.tekst)}</b>${klein ? `<small>${esc(klein)}</small>` : ''}</span></button>`;
}
function vLijst() {
  const l = dingen(), koop = l.filter(x => !x.thuis), thuis = l.filter(x => x.thuis);
  const B = window.Boodschappen, orde = B.CATS.map(c => c.id), rang = x => orde.indexOf(B.guessCat(x.naam));
  koop.sort((a, b) => rang(a) - rang(b));
  const blok = (titel, uitleg, d) => (d.length ? `<h3 class="g">${titel} <span>${uitleg}</span></h3><div class="card ding">${d.map(vDing).join('')}</div>` : '');
  return `<h2 class="s">Wat heb je nodig?</h2><p class="u">Alles met een vinkje komt op de boodschappenlijst. Tik om het aan of uit te zetten.</p>
    ${st.opLijst ? '<div class="notice">Deze lijst heb je al op de boodschappenlijst gezet. Doe je het nog een keer, dan slaat de app over wat er al op staat.</div>' : ''}
    ${blok('Kopen', meerv(koop.length, 'ding', 'dingen'), koop)}${blok('Kijk eerst thuis', 'dit heb je vaak al', thuis)}`;
}
function vKoken() {
  const met = st.recepten.filter(r => !r.los);
  if (!met.length) return '<h2 class="s">Koken</h2><p class="u">Je hebt alleen losse boodschappen geplakt, dus er is geen stappenplan.</p>';
  return `<h2 class="s">Zo maak je het</h2><p class="u">Tik een stap aan als je hem gedaan hebt.</p>${st.opLijst ? `<a class="btn q wide" href="../samen/index.html${st.lijst ? '#l=' + esc(st.lijst) : ''}">Naar de boodschappenlijst</a>` : ''}${met.map(vPlan).join('')}`;
}
function vPlan(r) {
  const S = r.stapNl || r.stappen, af = st.af[r.id] || [];
  const engels = !r.stapNl && S.length && LijstReken.isEngels(r.ingr);
  let nr = 0;
  return `<h3 class="g">${esc(r.titel)}</h3>
    ${r.n && r.voor && r.n !== r.voor ? `<p class="u">Hoeveelheden in de tekst zijn voor ${r.voor} personen. Jij kookt voor ${r.n}.</p>` : ''}
    ${engels ? `<div class="notice">Dit recept is in het Engels.<div class="btns" style="margin-top:10px"><button class="btn q" type="button" data-vertaal="${esc(r.id)}">Vertalen met Claude</button></div></div>` : ''}
    ${S.length ? `<div class="card"><ol class="plan">${S.map((s, i) => (/:$/.test(s) ? `<li class="kopje">${esc(s)}</li>` : `<li><button type="button" data-af="${esc(r.id)}" data-i="${i}" class="${af.includes(i) ? 'af' : ''}" aria-pressed="${af.includes(i)}"><i>${(nr++, af.includes(i) ? '✓' : nr)}</i><span>${esc(s)}</span></button></li>`)).join('')}</ol></div>` : '<p class="u">In dit recept staan geen stappen die de app kan lezen.</p>'}
    ${r.url ? `<button class="btn q wide" type="button" data-open="${esc(r.id)}">Recept op de website bekijken</button>` : ''}`;
}

// ---------------------------------------------------------------- recepten erin
function erbij(x) {
  const oud = x.url && st.recepten.find(r => r.url === x.url);
  const voor = x.voor || null;
  const r = { id: oud ? oud.id : D.uid(), url: x.url || '', titel: String(x.titel || 'Recept').slice(0, 140), ingr: x.ingr || [], stappen: x.stappen || [], voor, n: oud && oud.n && voor ? oud.n : voor, los: !!x.los };
  st.recepten = oud ? st.recepten.map(y => (y === oud ? r : y)) : st.recepten.concat(r);
  st.opLijst = 0; delete st.af[r.id];
  bewaar();
}
const waarom = res => (!res.status ? res.fout || 'geen verbinding' : res.status === 403 || res.status === 429 ? 'de website laat de app niet binnen' : res.status === 404 ? 'de pagina bestaat niet' : 'fout ' + res.status);
/** Eén link ophalen; een korte link (share.google) wordt gevolgd als de tussenpagina zegt waar hij heen gaat. */
async function haal(url) {
  let adres = url;
  for (let keer = 0; ; keer++) {
    const res = await W2.page.get(adres);
    if (!res.status || res.status >= 400 || res.body == null) throw new Error('Ophalen lukte niet: ' + waarom(res) + '.');
    try { const r = WebRecept.parse(res.body, res.url || adres); if (r.ingr.length) return { url: res.url || adres, titel: r.titel, ingr: r.ingr, stappen: r.stappen, voor: r.personen }; } catch (e) {
      const door = keer < 2 && LijstReken.doorstuur(res.body, res.url || adres);
      if (!door) throw e;
      adres = door;
      continue;
    }
    throw new Error('Op deze pagina staan geen ingrediënten die de app kan lezen.');
  }
}
async function haalAlles(urls) {
  fouten = [];
  if (!W2.page.available()) {
    fouten = urls.map(u => ({ url: u, waar: WebRecept.host(u), fout: W2.inApp ? 'Hiervoor is de nieuwe app-versie nodig: Instellingen › Updates.' : 'Een link ophalen kan alleen in de Android-app. Kopieer hier de tekst van het recept.' }));
    return render();
  }
  for (let i = 0; i < urls.length; i++) {
    bezig = urls.length > 1 ? `Ophalen ${i + 1} van ${urls.length}…` : 'Ophalen…';
    render();
    try { erbij(await haal(urls[i])); } catch (e) { fouten.push({ url: urls[i], waar: WebRecept.host(urls[i]), fout: e.message }); }
  }
  bezig = '';
  render();
  await vertaalNamen();
}
/** Geplakte tekst: links ophalen; zonder links is het een recept (met kopjes) of een gewoon boodschappenlijstje. */
async function verwerk(tekst) {
  const urls = LijstReken.links(tekst);
  if (urls.length) return haalAlles(urls);
  const r = Bak.uitTekst(tekst);
  if (r.stappen.length && r.ingr.length > 1 && /ingredi[eë]nt/i.test(tekst)) erbij({ titel: r.titel || 'Geplakt recept', ingr: r.ingr, stappen: r.stappen });
  else {
    const l = tekst.split(/\r?\n/).map(x => x.replace(/^\s*(?:[-–•*☐☑✅]|\[[ x]?\])\s*/i, '').trim()).filter(x => x && !/:$/.test(x));
    if (!l.length) return toast('Plak eerst een link of een lijstje.');
    erbij({ titel: 'Losse boodschappen', ingr: l.slice(0, 80), los: true });
  }
  render();
  await vertaalNamen();
}
async function uitRecepten() {
  let l = [];
  try { l = (await D.idb('w2-recepten').all()) || []; } catch (e) { W2.stil(e, 'recepten lezen'); }
  l = l.filter(r => r && Array.isArray(r.ingr) && r.ingr.length).sort((a, b) => String(a.titel).localeCompare(String(b.titel), 'nl'));
  if (!l.length) return toast('Er staan nog geen recepten in Recepten.');
  const rij = q => l.filter(r => !q || String(r.titel).toLowerCase().includes(q)).slice(0, 60).map(r => `<button class="row" type="button" data-k="${esc(r.id)}"><span class="grow"><b>${esc(r.titel)}</b></span></button>`).join('') || '<div class="muted">Niets gevonden.</div>';
  const s = sheet('Uit mijn Recepten', `<input class="in" type="search" placeholder="Zoek op naam" aria-label="Zoek op naam"><div class="list">${rij('')}</div>`, []);
  $('input', s.el).oninput = e => { $('.list', s.el).innerHTML = rij(e.target.value.trim().toLowerCase()); };
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) s.close(b.dataset.k); });
  const k = (await s.done).value, r = l.find(x => x.id === k);
  if (r) { erbij({ url: r.bron || '', titel: r.titel, ingr: r.ingr.slice(), stappen: (r.stappen || []).slice(), voor: r.personen }); render(); }
}
async function plakTekst(i) {
  const f = fouten[i];
  const r = await sheet('Tekst van het recept', '<label class="f">Kopieer de ingrediënten en de bereiding op de website en plak ze hier<textarea class="in" name="t" style="min-height:220px"></textarea></label>',
    [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: x => (Bak.uitTekst(x.t).ingr.length ? '' : 'Hier staan geen ingrediënten met een hoeveelheid in.') }], { focus: true }).done;
  if (r.value !== 'ok') return;
  const x = Bak.uitTekst(r.form.t);
  erbij({ url: f.url, titel: x.titel || 'Recept van ' + f.waar, ingr: x.ingr, stappen: x.stappen });
  fouten.splice(i, 1);
  render();
}

// ---------------------------------------------------------------- vertalen met Claude (alleen als die aan staat)
async function vertaalNamen() {
  const namen = dingen().filter(x => x.onbekend).map(x => x.naam);
  if (!namen.length || !W2AI.klaar()) return;
  try {
    const x = await W2AI.tool({ tool: LijstReken.TOOL, tekst: LijstReken.vraag(namen.slice(0, 40)), max_tokens: 1024, model: 'claude-haiku-5-5', timeout: 30000 });
    nl = Object.assign({}, nl, LijstReken.antwoord(x));
    D.set('receptlijst-nl', nl);
    render();
  } catch (e) { W2.stil(e, 'ingrediënten vertalen'); }
}
async function vertaalStappen(r) {
  if (!W2AI.klaar() && !(await W2AI.instellen('Claude vertaalt dan de bereiding van een Engels recept.'))) return;
  toast('Claude vertaalt het stappenplan…', 60000);
  try {
    const x = LijstReken.stapAntwoord(await W2AI.tool({ tool: LijstReken.STAP_TOOL, tekst: LijstReken.stapVraag(r.stappen), max_tokens: 4096, model: 'claude-haiku-5-5', timeout: 60000 }), r.stappen.length);
    if (!x) throw new Error('De vertaling was niet compleet. Probeer het nog eens.');
    r.stapNl = x; bewaar(); toast(''); render();
  } catch (e) { toast(e.message, 5000); }
}

// ---------------------------------------------------------------- naar de boodschappenlijst (Samen)
async function zetOpLijst() {
  const B = window.Boodschappen, S = window.Samen;
  if (!S || !S.cfg) {
    const r = await sheet('Boodschappenlijst', '<div class="muted">De boodschappenlijst staat in Samen. Zet Samen eerst aan, dat kan ook alleen voor jezelf. Wat je hier hebt gekozen blijft staan.</div>', [{ label: 'Sluiten', value: null, kind: 'q' }, { label: 'Naar Samen', value: 'go' }]).done;
    if (r.value === 'go') location.href = '../samen/index.html';
    return;
  }
  const lijsten = B.lists();
  if (!lijsten.length) return toast('Er is nog geen boodschappenlijst in Samen. Maak er daar een.');
  let L = lijsten[0];
  if (lijsten.length > 1) {
    const s = sheet('Op welke lijst?', `<div class="list">${lijsten.map(l => `<button class="row" type="button" data-k="${esc(l.id)}"><span class="ico">${esc(l.emoji || '🛒')}</span><span class="grow"><b>${esc(l.naam)}</b></span></button>`).join('')}</div>`, []);
    s.el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) s.close(b.dataset.k); });
    const k = (await s.done).value;
    L = lijsten.find(l => l.id === k);
    if (!L) return;
  }
  try { await S.start(); } catch (e) { W2.stil(e, 'verbinding'); }
  let added = 0, dup = 0;
  dingen().filter(x => x.aan).forEach(x => { const o = B.addLines(L.id, [x.tekst], x.uit.length ? ('Voor ' + x.uit.join(' en ')).slice(0, 200) : ''); added += o.added; dup += o.dup; });
  st.opLijst = Date.now(); st.lijst = L.id; st.stap = 3;
  bewaar(); render(); window.scrollTo(0, 0);
  toast((added ? `${meerv(added, 'ding', 'dingen')} op ${(L.emoji || '') + ' ' + L.naam}.` : 'Alles stond er al op.') + (added && dup ? ` ${dup} ${dup === 1 ? 'stond' : 'stonden'} er al op.` : ''), 4000);
}

// ---------------------------------------------------------------- knoppen
function naar(k) { st.stap = k; bewaar(); render(); window.scrollTo(0, 0); }
window.UIback = () => { if (st.stap > 1) { naar(st.stap - 1); return true; } return false; };
$('#back').addEventListener('click', e => { if (st.stap > 1) { e.preventDefault(); e.stopImmediatePropagation(); naar(st.stap - 1); } });
const vind = id => st.recepten.find(r => r.id === id);
function personen(id, d) { const r = vind(id); r.n = Math.max(1, Math.min(60, r.n + d)); st.opLijst = 0; bewaar(); render(); }
const KNOP = {
  stap: k => naar(+k),
  min: id => personen(id, -1),
  plus: id => personen(id, 1),
  weg(id) { st.recepten = st.recepten.filter(r => r.id !== id); st.opLijst = 0; bewaar(); render(); },
  ding(id) { const x = dingen().find(y => y.id === id); st.aan[id] = !x.aan; bewaar(); render(); },
  af(id, ds) { const l = st.af[id] || [], i = +ds.i; st.af[id] = l.includes(i) ? l.filter(x => x !== i) : l.concat(i); bewaar(); render(); },
  open(id) { if (!W2.openLink(vind(id).url)) toast('Openen lukte niet'); },
  fopen(i) { if (!W2.openLink(fouten[i].url)) toast('Openen lukte niet'); },
  fplak: i => plakTekst(+i),
  vertaal: id => vertaalStappen(vind(id)),
  a: naam => ACTIE[naam]()
};
const ACTIE = {
  plak() { const t = $('#plak').value.trim(); if (t) return verwerk(t); toast('Plak eerst een link of een lijstje.'); $('#plak').focus(); },
  mijn: uitRecepten,
  zet: zetOpLijst,
  async nieuw() { if (await bevestig('Deze recepten weghalen en opnieuw beginnen? Je boodschappenlijst blijft staan.', 'Opnieuw beginnen')) { st = Object.assign({}, LEEG, { recepten: [], aan: {}, af: {} }); fouten = []; bewaar(); render(); window.scrollTo(0, 0); } }
};
document.addEventListener('click', e => {
  const b = e.target.closest('#app button, #onder button');
  if (!b) return;
  const k = Object.keys(KNOP).find(x => b.dataset[x] != null);
  if (k) KNOP[k](b.dataset[k], b.dataset);
});

// ---------------------------------------------------------------- start
(async function () {
  render();
  if (location.hash !== '#gedeeld') return;
  history.replaceState(null, '', '#');
  const s = await W2.shared.ready();
  const tekst = s ? [s.subject, s.text].filter(Boolean).join('\n') : '';
  W2.shared.clear();
  if (tekst) { st.stap = 1; await haalAlles(LijstReken.links(tekst)); }
})();
