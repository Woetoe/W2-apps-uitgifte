// aandelen: de pagina. Portefeuille, volglijst en markt. Alles blijft op deze telefoon (W2D 'aandelen', en de laatst
// opgehaalde koersen in 'aandelen-koers'); het gaat mee in je eigen back-up, nooit naar Samen of een andere telefoon.
// Rekenen in reken.js, koersen ophalen in koers.js (daar gaan alleen symbolen heen), tekenen in grafiek.js.
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, A = Aandelen, G = AandelenGrafiek, app = $('#app');
const KEY = 'aandelen', KKEY = 'aandelen-koers';
$('#back').innerHTML = icon('back');
$('#gear').innerHTML = icon('gear');
$('#ververs').innerHTML = icon('refresh');
$('#fab').innerHTML = icon('plus');
if (D.recent) D.recent('aandelen');
if (!(window.W2 && W2.inApp)) $('#back').href = '../index.html#samen';

function heel(d) {
  d = d && typeof d === 'object' ? d : {};
  return {
    posities: Array.isArray(d.posities) ? d.posities : [], volg: Array.isArray(d.volg) ? d.volg : [],
    zelf: d.zelf && typeof d.zelf === 'object' ? d.zelf : {}, verberg: !!d.verberg,
    verdeling: d.verdeling || 'positie', tab: ['portefeuille', 'volg', 'markt'].includes(d.tab) ? d.tab : 'portefeuille'
  };
}
let data = heel(D.get(KEY, null));
const cache = Object.assign({ q: {}, fx: {}, fxT: 0, laatst: 0, melding: '', code: '' }, D.get(KKEY, null) || {});
const save = () => D.set(KEY, data);
const bewaarCache = () => D.set(KKEY, cache);
const uid = () => (D.uid ? D.uid() : Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const vandaag = () => D.date.today();
let view = { tab: data.tab, periode: 'dag' };

// ------------------------------------------------------------------ koersbron
function maakBron() {
  const code = window.W2AI && W2AI.leesCode((W2AI.get() || {}).code);
  const page = window.W2 && W2.page && W2.page.available() ? url => W2.page.get(url, false) : null;
  return AandelenKoers.maakBron({ fetch: (u, o) => fetch(u, o), page, code, proxyUrl: window.W2AI ? W2AI.proxyUrl : null, online: () => navigator.onLine });
}
const B = maakBron();

const MARKT = [
  ['Nederland en Europa', [['^AEX', 'AEX'], ['^AMX', 'AMX'], ['^GDAXI', 'DAX'], ['^STOXX50E', 'Euro Stoxx 50'], ['^FTSE', 'FTSE 100'], ['^FCHI', 'CAC 40']]],
  ['Amerika', [['^GSPC', 'S&P 500'], ['^IXIC', 'Nasdaq'], ['^DJI', 'Dow Jones']]],
  ['Azië', [['^N225', 'Nikkei 225'], ['^HSI', 'Hang Seng']]],
  ['Grondstoffen, valuta en crypto', [['GC=F', 'Goud ($ per ons)'], ['BZ=F', 'Brent-olie ($ per vat)'], ['EURUSD=X', 'Euro in dollar'], ['cg:bitcoin:BTC', 'Bitcoin'], ['cg:ethereum:ETH', 'Ethereum']]]
].map(([kop, l]) => ({ kop, items: l.map(([s, naam]) => {
  if (s.startsWith('cg:')) { const [, cg, sym] = s.split(':'); return { bron: 'cg', cg, symbool: sym, naam, soort: 'crypto', valuta: 'EUR' }; }
  return { bron: 'yahoo', symbool: s, naam, soort: s[0] === '^' ? 'index' : /=X$/.test(s) ? 'valuta' : 'grondstof', valuta: '' };
}) }));
const marktItems = () => MARKT.flatMap(g => g.items);

// ------------------------------------------------------------------ getallen en tijd
const NF = {};
function fmt(x, valuta, dec) {
  if (x == null || !isFinite(x)) return '–';
  const v = valuta ? A.heleMunt(0, valuta).valuta : '';
  dec = dec != null ? dec : Math.abs(x) < 1 && x !== 0 ? 4 : 2;
  const k = v + '|' + dec;
  if (!NF[k]) {
    const basis = { minimumFractionDigits: dec, maximumFractionDigits: dec };
    try { NF[k] = new Intl.NumberFormat('nl-NL', v ? Object.assign({ style: 'currency', currency: v }, basis) : basis); } catch (e) { NF[k] = new Intl.NumberFormat('nl-NL', basis); }
  }
  return NF[k].format(x);
}
const eur = x => fmt(x, 'EUR', 2);
const geheim = s => (data.verberg ? '••••' : s);
const teken = x => (x > 0 ? '+' : x < 0 ? '−' : '');
const plusEur = x => (x == null ? '–' : teken(x) + eur(Math.abs(x)));
const pct = x => (x == null || !isFinite(x) ? '–' : teken(x) + fmt(Math.abs(x), '', Math.abs(x) < 10 ? 2 : 1) + '%');
const kant = x => (x > 0 ? 'op' : x < 0 ? 'neer' : 'nul');
const stuks = n => new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 6 }).format(n || 0);
const pctPil = x => (x == null ? '' : `<span class="pct ${kant(x)}">${pct(x)}</span>`);
function wanneer(ms) {
  if (!ms) return '';
  const d = new Date(ms), nu = new Date(), uur = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  const dagen = Math.round((new Date(nu.toDateString()) - new Date(d.toDateString())) / 864e5);
  if (dagen === 0) return 'om ' + uur;
  if (dagen === 1) return 'gisteren ' + uur;
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }) + ' ' + uur;
}
const datumMooi = s => (D.date.nice(s, { day: 'numeric', month: 'short', year: 'numeric' }) || s || '');
const TIJD_AS = {
  dag: t => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }),
  week: t => new Date(t).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric' }),
  maand: t => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }),
  jaar: t => new Date(t).toLocaleDateString('nl-NL', { month: 'short', year: '2-digit' }),
  vijf: t => String(new Date(t).getFullYear())
};
function tijdLang(t, periode) {
  const d = new Date(t), uur = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  if (periode === 'dag') return uur;
  const dag = d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: periode === 'week' || periode === 'maand' ? undefined : 'numeric' });
  return periode === 'week' || periode === 'maand' ? dag + ' ' + uur : dag;
}

// ------------------------------------------------------------------ koersen ophalen en bewaren
const zichtbaar = a => a.bron !== 'zelf';
function teHalen() {
  const open = data.posities.filter(a => A.positie(a.transacties, a.valuta, cache.fx).aantal > 0);
  let l = open.concat(data.volg).filter(zichtbaar);
  if (view.tab === 'markt' || /^#m=/.test(location.hash)) l = l.concat(marktItems());
  const gezien = new Set();
  return l.filter(a => { const k = A.sleutel(a); if (gezien.has(k)) return false; gezien.add(k); return true; });
}
const valutaNodig = () => data.posities.concat(data.volg).map(a => a.valuta || 'EUR');
function bewaarKoers(k, q, nu) {
  const oud = cache.q[k] || {};
  cache.q[k] = { p: q.p, vorige: q.vorige, valuta: q.valuta, t: q.t, naam: q.naam || oud.naam, beurs: q.beurs || oud.beurs, soort: q.soort, opgehaald: nu,
    lijn: q.punten && q.punten.length > 1 ? G.dun(q.punten.map(p => p[1]), 48) : oud.lijn };
}
let bezig = false;
async function ververs(stil) {
  const items = teHalen();
  if (bezig || (!items.length && !valutaNodig().some(v => v !== 'EUR'))) return;
  bezig = true;
  $('#ververs').classList.add('draait');
  try {
    const [r, f] = await Promise.allSettled([B.koersen(items), B.fx(valutaNodig())]);
    const nu = Date.now();
    if (r.status === 'fulfilled') {
      Object.entries(r.value.koersen).forEach(([k, q]) => bewaarKoers(k, q, nu));
      cache.melding = r.value.melding; cache.code = r.value.code;
      if (Object.keys(r.value.koersen).length) cache.laatst = nu;
    }
    if (f.status === 'fulfilled' && Object.keys(f.value).length) { cache.fx = Object.assign({}, cache.fx, f.value); cache.fxT = nu; }
    bewaarCache();
    if (!stil && cache.melding) toast(cache.melding, 5000);
    else if (!stil) toast('Koersen bijgewerkt');
  } finally {
    bezig = false;
    $('#ververs').classList.remove('draait');
    render();
  }
}
/** De koers om te tonen; voor de euro in dollars mag het ook de ECB-koers zijn. */
function koersVan(a) {
  const k = A.koersVoor(a, cache.q[A.sleutel(a)], data.zelf[A.sleutel(a)]);
  if (!k && a.symbool === 'EURUSD=X' && cache.fx.USD) return { p: cache.fx.USD, vorige: null, valuta: '', t: cache.fxT, ecb: true };
  return k;
}

// ------------------------------------------------------------------ stukjes HTML
/** Kleur bij een naam (FNV-hash), of een vaste kleur (in de portefeuille dezelfde als in de ring). */
const KLEUR = s => A.KLEUREN[[...String(s)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) % A.KLEUREN.length];
function logo(a, kleur) {
  const deel = String(a.symbool || a.naam || '?').replace(/^\^/, '').split(/[.=-]/)[0].toUpperCase(), t = deel.length > 4 ? deel.slice(0, 3) : deel;
  return `<span class="ico ab" style="background:${kleur || KLEUR(A.sleutel(a) || a.naam)};${t.length > 3 ? 'font-size:11px' : ''}">${esc(t)}</span>`;
}
const OOG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const OOG_DICHT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const prive = '<p class="prive">🔒 Je portefeuille staat alleen op deze telefoon. Bij het ophalen van koersen gaan alleen de symbolen naar de koersbron.</p>';

function statusHTML() {
  const route = B.route();
  if (!route && !cache.laatst) return '<div class="status warn"><i></i><span>Nog geen koersbron voor aandelen. <a href="#" data-a="instellingen">Hoe krijg ik koersen?</a></span></div>';
  if (cache.melding) return `<div class="status warn"><i></i><span>${esc(cache.melding)}${cache.laatst ? ' Laatste koersen ' + wanneer(cache.laatst) + '.' : ''}</span></div>`;
  if (!cache.laatst) return '';
  const oud = Date.now() - cache.laatst > 30 * 60000;
  return `<div class="status${oud ? ' oud' : ''}"><i></i><span>Koersen ${wanneer(cache.laatst)}${oud ? ' · tik op ↻ om te verversen' : ' · tot ±15 min vertraagd'}</span></div>`;
}

function heroHTML(P) {
  const t = P.totaal, isVandaag = P.regels.some(r => r.k && r.k.t && new Date(r.k.t).toDateString() === new Date().toDateString());
  const extra = [t.gerealiseerdEur ? 'Verkocht ' + geheim(plusEur(t.gerealiseerdEur)) : '', t.dividendEur ? 'Dividend ' + geheim(eur(t.dividendEur)) : ''].filter(Boolean).join(' · ');
  return `<div class="card hero"><div class="kop"><span>Waarde portefeuille</span><button class="oog" type="button" data-a="oog" aria-label="${data.verberg ? 'Bedragen tonen' : 'Bedragen verbergen'}">${data.verberg ? OOG_DICHT : OOG}</button></div>
  <div class="groot">${geheim(eur(t.waardeEur))}</div>
  <div class="cijfers"><div class="cijfer"><span>Resultaat</span><b class="${kant(t.resultaatEur)}">${geheim(plusEur(t.resultaatEur))}</b><small class="${kant(t.pct)}">${pct(t.pct)}</small></div>
  <div class="cijfer"><span>${isVandaag ? 'Vandaag' : 'Laatste beursdag'}</span><b class="${kant(t.dagEur)}">${t.dagMet ? geheim(plusEur(t.dagEur)) : '–'}</b><small class="${kant(t.dagPct)}">${pct(t.dagPct)}</small></div></div>
  ${extra ? `<div class="small muted">${extra}</div>` : ''}
  ${t.zonderKoers ? `<div class="small" style="color:#ffc83d">${t.zonderKoers === 1 ? 'Eén aandeel heeft' : t.zonderKoers + ' aandelen hebben'} nog geen koers en ${t.zonderKoers === 1 ? 'telt' : 'tellen'} niet mee. Tik erop om zelf een koers in te vullen.</div>` : ''}</div>`;
}

function verdelingHTML(P) {
  const st = P.verdeling(data.verdeling);
  if (!st.length) return '';
  const seg = [['positie', 'Aandeel'], ['soort', 'Soort'], ['valuta', 'Valuta']].map(([v, n]) => `<button type="button" data-a="verdeling" data-v="${v}" class="${data.verdeling === v ? 'on' : ''}">${n}</button>`).join('');
  return `<div class="card"><div class="seg klein" style="margin-bottom:12px">${seg}</div><div class="verdeling">${G.ring(st)}<div class="legenda">${st.map(s =>
    `<div><i style="background:${s.kleur}"></i><span>${esc(s.label)}</span><b>${fmt(s.deel * 100, '', s.deel < .1 ? 1 : 0)}%</b></div>`).join('')}</div></div></div>`;
}

function rijPositie(r, i) {
  const a = r.a, sub = r.p != null ? `${geheim(stuks(r.s.aantal))} × ${fmt(r.p, a.valuta, r.p >= 10000 ? 0 : undefined)}${r.pct != null ? ` · <span class="${kant(r.pct)}">${pct(r.pct)}</span>` : ''}` : `${geheim(stuks(r.s.aantal))} stuks · <span style="color:#ffc83d">geen koers</span>`;
  const onder = r.dagPct != null ? pctPil(r.dagPct) : r.k && r.k.zelf ? '<small class="muted">zelf</small>' : '';
  return `<button class="row" type="button" data-a="open" data-h="p=${esc(encodeURIComponent(a.id))}">${logo(a, A.KLEUREN[i % A.KLEUREN.length])}<span class="grow"><b>${esc(a.naam || a.symbool)}</b><span class="sub">${sub}</span></span>
    <span class="end"><b>${r.waardeEur != null ? geheim(eur(r.waardeEur)) : '–'}</b>${onder}</span></button>`;
}
function rijDicht(r) {
  const res = r.s.gerealiseerdEur + r.s.dividendEur;
  return `<button class="row" type="button" data-a="open" data-h="p=${esc(encodeURIComponent(r.a.id))}">${logo(r.a)}<span class="grow"><b>${esc(r.a.naam || r.a.symbool)}</b><span class="sub">alles verkocht</span></span><span class="end"><b class="${kant(res)}">${geheim(plusEur(res))}</b></span></button>`;
}

function portefeuilleHTML() {
  if (!data.posities.length) {
    return `<div class="empty"><b>Nog geen aandelen</b>Voeg je aandelen, ETF's of crypto toe met wat je ervoor betaalde. Dan zie je hier wat ze nu waard zijn en wat je erop wint of verliest.<br><button class="btn" type="button" data-a="toevoegen">Aandeel toevoegen</button></div>${statusHTML()}${prive}`;
  }
  const P = A.portefeuille(data.posities, cache.q, data.zelf, cache.fx);
  return `${heroHTML(P)}${statusHTML()}${verdelingHTML(P)}
    <div class="kopje"><h2>Posities</h2><span>${P.regels.length} ${P.regels.length === 1 ? 'aandeel' : 'aandelen'}</span></div>
    <div class="list">${P.regels.map(rijPositie).join('') || '<div class="muted small">Alles verkocht.</div>'}</div>
    ${P.dicht.length ? `<details class="dicht"><summary>Verkocht (${P.dicht.length})</summary><div class="list">${P.dicht.map(rijDicht).join('')}</div></details>` : ''}${prive}`;
}

function rijVolg(a) {
  const k = koersVan(a), q = cache.q[A.sleutel(a)] || {};
  const dag = k && k.vorige ? (k.p - k.vorige) / k.vorige * 100 : null;
  return `<button class="row" type="button" data-a="open" data-h="v=${esc(encodeURIComponent(a.id))}">${logo(a)}<span class="grow"><b>${esc(a.naam || a.symbool)}</b><span class="sub">${esc(a.bron === 'zelf' ? 'zelf bijgehouden' : a.symbool)}</span></span>
    ${G.spark(q.lijn, { vorige: q.vorige, w: 72, h: 28 })}<span class="end"><b>${k ? fmt(A.heleMunt(k.p, k.valuta || a.valuta).p, A.heleMunt(0, k.valuta || a.valuta).valuta) : '–'}</b>${pctPil(dag)}</span></button>`;
}
function volgHTML() {
  if (!data.volg.length) return `<div class="empty"><b>Nog niets op je volglijst</b>Aandelen die je niet hebt maar wel in de gaten wilt houden.<br><button class="btn" type="button" data-a="toevoegen">Aandeel volgen</button></div>${statusHTML()}`;
  return `${statusHTML()}<div class="list">${data.volg.map(rijVolg).join('')}</div>`;
}

function marktTegel(a) {
  const k = koersVan(a), q = cache.q[A.sleutel(a)] || {}, dag = k && k.vorige ? (k.p - k.vorige) / k.vorige * 100 : null;
  const waarde = !k ? '–' : a.valuta ? fmt(k.p, a.valuta, k.p < 10 ? 4 : 2) : fmt(k.p, '', k.p < 10 ? 4 : 2);
  return `<button class="mt" type="button" data-a="open" data-h="m=${esc(encodeURIComponent(A.sleutel(a)))}"><span>${esc(a.naam)}</span><b>${waarde}</b>
    <span class="onder">${dag != null ? pctPil(dag) : `<small class="muted">${k && k.ecb ? 'ECB' : ''}</small>`}${G.spark(q.lijn, { vorige: q.vorige, w: 64, h: 24 })}</span></button>`;
}
function marktHTML() {
  const geen = !B.route() ? '<div class="card"><b>Indexen ophalen</b><div class="uitleg" style="margin-top:4px">Beursindexen, goud en olie komen van Yahoo Finance. Dat kan in de nieuwste app, of met een code van Wouter (Instellingen › Claude). Crypto en de euro in dollars werken altijd.</div></div>' : '';
  return `${geen}${statusHTML()}${MARKT.map(g => `<h2>${esc(g.kop)}</h2><div class="markt">${g.items.map(marktTegel).join('')}</div>`).join('')}`;
}

// ------------------------------------------------------------------ detail (eigen stap: #p=…, #v=…, #m=…)
function leesHash() {
  const m = /^#([pvm])=(.+)$/.exec(location.hash);
  if (!m) return null;
  const id = decodeURIComponent(m[2]);
  if (m[1] === 'p') { const a = data.posities.find(x => x.id === id); return a && { soort: 'p', a }; }
  if (m[1] === 'v') { const a = data.volg.find(x => x.id === id); return a && { soort: 'v', a }; }
  const a = marktItems().find(x => A.sleutel(x) === id);
  return a && { soort: 'm', a };
}

/** In welke munt een koers getoond wordt; indexen en valutakoersen zonder munt. */
function muntVan(a, k) {
  if (a.soort === 'index' || a.soort === 'valuta') return '';
  return A.heleMunt(0, a.valuta || (k && k.valuta) || 'EUR').valuta;
}
function kopHTML(a, k) {
  const h = k ? A.heleMunt(k.p, k.valuta || a.valuta) : null, dag = k && k.vorige ? (k.p - k.vorige) / k.vorige * 100 : null;
  const waar = !k ? 'Nog geen koers.' : k.zelf ? 'Zelf ingevuld ' + wanneer(k.t) : k.ecb ? 'ECB-koers' : 'Koers ' + wanneer(k.t);
  const munt = muntVan(a, k);
  return `<div class="card detail"><h2 class="naam">${esc(a.naam || a.symbool)}</h2><div class="sub">${esc([a.bron === 'zelf' ? 'zelf bijgehouden' : a.symbool, a.beurs || (cache.q[A.sleutel(a)] || {}).beurs, a.valuta].filter(Boolean).join(' · '))}</div>
    <div class="prijs"><b>${h ? fmt(h.p, munt, h.p < 10 ? 4 : 2) : '–'}</b>${pctPil(dag)}</div><div class="small muted" style="margin-top:4px">${esc(waar)}</div></div>`;
}
function grafiekHTML(a) {
  const per = Object.entries(A.PERIODEN).filter(([k]) => !(a.bron === 'cg' && k === 'vijf'));
  return `<div class="seg klein">${per.map(([k, p]) => `<button type="button" data-a="periode" data-v="${k}" class="${view.periode === k ? 'on' : ''}">${p.naam}</button>`).join('')}</div>
    <div class="card grafiek" id="graf"><div class="leeg"></div></div>`;
}
function vak(label, waarde, onder, kl) {
  return `<div><span>${label}</span><b class="${kl || ''}">${waarde}</b>${onder ? `<br><small class="${kl || ''}">${onder}</small>` : ''}</div>`;
}
function positieHTML(a) {
  const r = A.waardeer(a, koersVan(a), cache.fx), s = r.s, v = a.valuta || 'EUR', vreemd = A.heleMunt(0, v).valuta !== 'EUR';
  const vakken = [
    vak('Aantal', geheim(stuks(s.aantal))), vak('Waarde', geheim(r.waardeEur != null ? eur(r.waardeEur) : '–'), vreemd && r.waarde != null ? geheim(fmt(r.waarde, v)) : ''),
    vak('Gem. aankoopprijs', s.gak != null ? fmt(s.gak, v) : '–'), vak('Inleg', geheim(eur(s.inlegEur))),
    vak('Resultaat', geheim(plusEur(r.resultaatEur)), pct(r.pct), kant(r.resultaatEur)), vak('Vandaag', geheim(plusEur(r.dagEur)), pct(r.dagPct), kant(r.dagEur))
  ];
  if (s.gerealiseerd) vakken.push(vak('Verkocht', geheim(plusEur(s.gerealiseerdEur)), '', kant(s.gerealiseerdEur)));
  if (s.dividend) vakken.push(vak('Dividend', geheim(eur(s.dividendEur))));
  if (s.kosten) vakken.push(vak('Kosten betaald', geheim(fmt(s.kosten, v))));
  const tx = a.transacties.slice().sort((x, y) => String(y.datum).localeCompare(String(x.datum)));
  const NAAM = { koop: 'Koop', verkoop: 'Verkoop', dividend: 'Dividend' };
  const txRij = t => {
    const bedrag = t.soort === 'dividend' ? A.getal(t.bedrag) : (A.getal(t.aantal) || 0) * (A.getal(t.prijs) || 0);
    const wat = t.soort === 'dividend' ? 'Ontvangen' : `${geheim(stuks(A.getal(t.aantal)))} × ${fmt(A.getal(t.prijs), v)}`;
    return `<div class="tx" data-a="tx" data-id="${esc(t.id)}"><span class="soort ${t.soort}">${NAAM[t.soort]}</span><span class="grow"><b>${wat}</b><span>${esc(datumMooi(t.datum))}${A.getal(t.kosten) ? ' · kosten ' + fmt(A.getal(t.kosten), v) : ''}</span></span><span class="end">${geheim(fmt(bedrag, v))}</span></div>`;
  };
  return `<div class="card"><h2 style="margin:0 0 12px">Jouw positie</h2><div class="vakjes">${vakken.join('')}</div></div>
    <div class="btns"><button class="btn" type="button" data-a="koop">Kopen</button><button class="btn q" type="button" data-a="verkoop"${s.aantal ? '' : ' disabled'}>Verkopen</button></div>
    <div class="btns"><button class="btn q" type="button" data-a="dividend">Dividend</button><button class="btn q" type="button" data-a="koers">Koers invullen</button><button class="btn q" type="button" data-a="meer" aria-label="Meer" style="flex:none;width:56px">${icon('more')}</button></div>
    <div class="card"><h2 style="margin:0 0 4px">Aan- en verkopen</h2>${tx.map(txRij).join('') || '<div class="muted small">Nog niets.</div>'}</div>`;
}
function renderDetail(d) {
  const a = d.a, k = koersVan(a);
  $('#tabs').hidden = true; $('#fab').hidden = true;
  $('#titel').textContent = d.soort === 'm' ? 'Markt' : a.symbool && a.bron !== 'zelf' ? a.symbool : 'Aandeel';
  let knoppen = '';
  if (d.soort === 'v') knoppen = '<div class="btns"><button class="btn" type="button" data-a="koop">Gekocht</button><button class="btn danger" type="button" data-a="ontvolg">Niet meer volgen</button></div>';
  if (d.soort === 'm') knoppen = data.volg.some(x => A.sleutel(x) === A.sleutel(a)) ? '<div class="muted small" style="text-align:center">Staat op je volglijst.</div>' : '<div class="btns"><button class="btn q" type="button" data-a="volg">Op mijn volglijst</button></div>';
  app.innerHTML = `<div class="list" style="gap:14px">${kopHTML(a, k)}${a.bron === 'zelf' ? '' : grafiekHTML(a)}${d.soort === 'p' ? positieHTML(a) : knoppen}</div>`;
  if (a.bron !== 'zelf') laadGrafiek(a);
}

// ------------------------------------------------------------------ grafiek
const grafCache = new Map();
const leeg = html => `<div class="leeg"><div>${html}</div></div>`;
async function laadGrafiek(a) {
  const el = $('#graf'), key = A.sleutel(a) + '|' + view.periode, c = grafCache.get(key);
  if (!el) return;
  if (c && Date.now() - c.t < 60000) { tekenGrafiek(el, a, c); return; }
  el.innerHTML = leeg('<div class="laden"><i></i>Grafiek ophalen…</div>');
  const periode = view.periode;
  try {
    const g = await B.grafiek(a, periode);
    g.t = Date.now();
    grafCache.set(key, g);
    if (g.k && periode === 'dag') { bewaarKoers(A.sleutel(a), g.k, g.t); bewaarCache(); }
    const nu = $('#graf');
    if (nu && view.periode === periode) tekenGrafiek(nu, a, g);
  } catch (e) {
    const nu = $('#graf');
    if (nu) nu.innerHTML = leeg(`${esc(e.message)}<br><button class="btn q" type="button" data-a="opnieuw" style="margin-top:10px;min-height:40px">Opnieuw</button>`);
  }
}
function tekenGrafiek(el, a, g) {
  const munt = muntVan(a, g.k);
  if (!g.punten || g.punten.length < 2) { el.innerHTML = leeg('Geen grafiek voor deze periode.'); return; }
  const dec = g.punten[g.punten.length - 1][1] < 10 ? 4 : 2, getal = x => fmt(x, munt, dec);   // decimalen naar de koers, ook voor het verschil
  const L = G.lijn(g.punten, { w: 340, h: 190, vorige: g.vorige, tijd: TIJD_AS[view.periode], getal: x => fmt(x, '', x < 10 ? 4 : 2), id: 'gr' });
  const v = A.periodeVerschil(g.punten, g.vorige);
  el.innerHTML = `<div class="wijzer" hidden></div>${L.svg}<div class="periode"><span>${esc(A.PERIODEN[view.periode].naam)}</span><span class="${kant(v.verschil)}">${teken(v.verschil)}${getal(Math.abs(v.verschil))} (${pct(v.pct)})</span></div>`;
  wijzen(el, g.punten, L, getal);
}
/** Met je vinger over de grafiek: koers en tijd van dat punt. */
function wijzen(el, punten, L, getal) {
  const svg = $('svg', el), wijs = $('.wijs', el), tekst = $('.wijzer', el);
  if (!svg || !wijs) return;
  const toon = e => {
    const r = svg.getBoundingClientRect(), f = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1), i = Math.round(f * (L.n - 1));
    wijs.style.display = '';
    wijs.setAttribute('transform', `translate(${L.x(i).toFixed(1)} 0)`);
    $('circle', wijs).setAttribute('cy', L.y(punten[i][1]).toFixed(1));
    tekst.hidden = false;
    tekst.innerHTML = `<b>${getal(punten[i][1])}</b> · ${esc(tijdLang(punten[i][0], view.periode))}`;
  };
  const weg = () => { wijs.style.display = 'none'; tekst.hidden = true; };
  svg.addEventListener('pointerdown', toon);
  svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure) toon(e); });
  svg.addEventListener('pointerup', weg);
  svg.addEventListener('pointerleave', weg);
  svg.addEventListener('pointercancel', weg);
}

// ------------------------------------------------------------------ weergave
function render() {
  const d = leesHash();
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === view.tab));
  if (d) { renderDetail(d); return; }
  $('#tabs').hidden = false;
  $('#fab').hidden = view.tab === 'markt';
  $('#fab').setAttribute('aria-label', view.tab === 'volg' ? 'Aandeel volgen' : 'Aandeel toevoegen');
  $('#titel').textContent = 'Aandelen';
  app.innerHTML = view.tab === 'markt' ? marktHTML() : view.tab === 'volg' ? volgHTML() : portefeuilleHTML();
}
const huidig = () => leesHash();
const naarLijst = () => W2.terug('index.html', true);

// ------------------------------------------------------------------ toevoegen en bewerken
const VALUTA = ['EUR', 'USD', 'GBP', 'CHF', 'SEK', 'DKK', 'NOK', 'JPY', 'CAD', 'AUD', 'HKD'];
const SOORTEN = [['aandeel', 'Aandeel'], ['etf', 'ETF'], ['fonds', 'Fonds'], ['crypto', 'Crypto'], ['anders', 'Anders']];
const opties = (lijst, gekozen) => lijst.map(x => { const [v, n] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}"${v === gekozen ? ' selected' : ''}>${esc(n)}</option>`; }).join('');
const getalTekst = x => (x == null || x === '' ? '' : String(x).replace('.', ','));

async function toevoegen(doel) {
  const s = sheet('Toevoegen', `<div class="seg klein keuze" id="doel"><button type="button" data-v="portefeuille" class="${doel === 'portefeuille' ? 'on' : ''}">Gekocht</button><button type="button" data-v="volg" class="${doel === 'volg' ? 'on' : ''}">Alleen volgen</button></div>
    <form id="zf" style="display:flex;gap:8px"><input class="in" name="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Naam of symbool, bv. ASML of Apple" aria-label="Zoek een aandeel"><button class="btn" type="submit" aria-label="Zoeken" style="flex:none">${icon('search')}</button></form>
    <div class="zoekres" id="zr"><div class="uitleg">Aandelen, ETF's, indexen en crypto. ${B.route() ? '' : 'Zonder koersbron vind je alleen crypto. '}Staat het er niet bij? Kies <b>Zelf invullen</b>.</div></div>`,
  [{ label: 'Zelf invullen', value: 'zelf', kind: 'q' }, { label: 'Sluiten', value: null, kind: 'q' }], { focus: true });
  let resultaten = [];
  $$('#doel button', s.el).forEach(b => { b.onclick = () => { doel = b.dataset.v; $$('#doel button', s.el).forEach(x => x.classList.toggle('on', x === b)); }; });
  $('#zf', s.el).onsubmit = async e => {
    e.preventDefault();
    const q = $('[name=q]', s.el).value.trim(), zr = $('#zr', s.el);
    if (!q) return;
    zr.innerHTML = '<div class="laden"><i></i>Zoeken…</div>';
    const r = await B.zoek(q);
    resultaten = r.resultaten;
    zr.innerHTML = (r.melding ? `<div class="uitleg">${esc(r.melding)}</div>` : '') + (resultaten.length ? resultaten.map((x, i) =>
      `<button class="row" type="button" data-i2="${i}">${logo(x)}<span class="grow"><b>${esc(x.naam)}</b><span class="sub">${esc([x.symbool, x.beurs, A.SOORT_NAAM[x.soort]].filter(Boolean).join(' · '))}</span></span></button>`).join('') : '<div class="uitleg">Niets gevonden. Probeer het symbool (bv. ASML.AS) of kies Zelf invullen.</div>');
  };
  $('#zr', s.el).addEventListener('click', e => {
    const b = e.target.closest('[data-i2]');
    if (!b) return;
    s.close('kies');
    kies(resultaten[+b.dataset.i2], doel);
  });
  const r = await s.done;
  if (r.value === 'zelf') zelfInvullen(doel);
}

async function kies(res, doel) {
  const item = { bron: res.bron, symbool: res.symbool, naam: res.naam, soort: res.soort, beurs: res.beurs, valuta: res.bron === 'cg' ? 'EUR' : A.raadValuta(res.symbool) };
  if (res.cg) item.cg = res.cg;
  const lijst = doel === 'volg' ? data.volg : data.posities, bestaand = lijst.find(a => A.sleutel(a) === A.sleutel(item));
  if (bestaand && doel === 'volg') { toast('Staat al op je volglijst'); return; }
  if (bestaand) { transactie(bestaand, 'koop'); return; }
  toast('Koers ophalen…', 8000);
  let k = null;
  try { const r = await B.koersen([item]); k = r.koersen[A.sleutel(item)] || null; if (k) bewaarKoers(A.sleutel(item), k, Date.now()); } catch (e) { k = null; }
  toast('');
  if (k && k.valuta) item.valuta = k.valuta;
  if (doel === 'volg') {
    data.volg.push(Object.assign({ id: uid() }, item));
    save(); bewaarCache(); toast('Op je volglijst'); render();
    return;
  }
  transactie(Object.assign({ id: uid(), transacties: [] }, item), 'koop', { nieuw: true, prijs: k && k.p });
}

function nieuwVelden(a) {
  return `<label class="f">Naam<input class="in" name="naam" value="${esc(a.naam || '')}" placeholder="bv. ASML Holding"></label>
    <div class="grid2"><label class="f">Valuta<select class="in" name="valuta">${opties(VALUTA, A.heleMunt(0, a.valuta || 'EUR').valuta)}</select></label>
    <label class="f">Soort<select class="in" name="soort">${opties(SOORTEN, a.soort || 'aandeel')}</select></label></div>`;
}
function txHTML(a, soort, t, o) {
  const dividend = soort === 'dividend', v = A.heleMunt(0, a.valuta || 'EUR').valuta, nuWk = cache.fx[v];
  const s = A.positie(a.transacties, a.valuta, cache.fx);
  const kop = o.nieuw ? nieuwVelden(a) : `<div class="uitleg"><b style="color:var(--text)">${esc(a.naam || a.symbool)}</b>${s.aantal ? ' · je hebt er ' + geheim(stuks(s.aantal)) : ''}${v !== 'EUR' ? ' · bedragen in ' + v : ''}</div>`;
  const prijs = t.prijs != null ? t.prijs : o.prijs != null ? A.rond(o.prijs, o.prijs < 10 ? 4 : 2) : '';
  return `<div style="display:flex;flex-direction:column;gap:12px">${kop}
    <div class="grid2"><label class="f">Datum<input class="in" type="date" name="datum" value="${esc(t.datum || vandaag())}" max="${vandaag()}"></label>
    ${dividend ? `<label class="f">Ontvangen (totaal)<input class="in" name="bedrag" inputmode="decimal" placeholder="bv. 12,50" value="${esc(getalTekst(t.bedrag))}"></label>`
    : `<label class="f">Aantal<input class="in" name="aantal" inputmode="decimal" placeholder="bv. 10" value="${esc(getalTekst(t.aantal))}"></label>`}</div>
    ${dividend ? '' : `<label class="f">Prijs per stuk${o.nieuw ? '' : ' (' + v + ')'}<input class="in" name="prijs" inputmode="decimal" placeholder="bv. 845,20" value="${esc(getalTekst(prijs))}"></label>`}
    <div class="grid2"><label class="f">${dividend ? 'Belasting of kosten' : 'Kosten (optioneel)'}<input class="in" name="kosten" inputmode="decimal" placeholder="0" value="${esc(getalTekst(t.kosten))}"></label>
    ${v !== 'EUR' || o.nieuw ? `<label class="f">Wisselkoers (1 € = …)<input class="in" name="wk" inputmode="decimal" placeholder="${nuWk ? 'nu ' + fmt(nuWk, '', 4) : 'leeg = van nu'}" value="${esc(getalTekst(t.wk))}"></label>` : ''}</div>
    ${v !== 'EUR' || o.nieuw ? '<div class="uitleg">Wisselkoers alleen bij een andere munt dan de euro. Leeg laten: dan rekent de app met de koers van nu.</div>' : ''}</div>`;
}
function txCheck(a, soort, oud) {
  return f => {
    if (f.naam !== undefined && !f.naam.trim()) return 'Geef het aandeel een naam.';
    if (!/^\d{4}-\d\d-\d\d$/.test(f.datum || '')) return 'Kies een datum.';
    if (soort === 'dividend') return A.getal(f.bedrag) > 0 ? '' : 'Vul het ontvangen bedrag in.';
    const n = A.getal(f.aantal), p = A.getal(f.prijs);
    if (!(n > 0)) return 'Vul het aantal in (meer dan 0).';
    if (p == null || p < 0) return 'Vul de prijs per stuk in.';
    if ([f.kosten, f.wk].some(x => x && A.getal(x) == null)) return 'Kosten en wisselkoers: alleen een getal.';
    if (soort === 'verkoop') {
      const rest = A.positie(a.transacties.filter(t => t !== oud && (t.datum || '') <= f.datum), a.valuta, cache.fx).aantal;
      if (n > rest + 1e-9) return `Je had op die dag maar ${stuks(rest)} stuks.`;
    }
    return '';
  };
}
async function transactie(a, soort, o) {
  o = o || {};
  const oud = o.tx || null, t = oud || {};
  const titel = (oud ? 'Wijzig ' : '') + ({ koop: 'aankoop', verkoop: 'verkoop', dividend: 'dividend' })[soort];
  const knoppen = [{ label: 'Annuleren', value: null, kind: 'q' }].concat(oud ? [{ label: 'Weg', value: 'weg', kind: 'danger' }] : [], [{ label: 'Bewaren', value: 'ok', check: txCheck(a, soort, oud) }]);
  const r = await sheet(titel.charAt(0).toUpperCase() + titel.slice(1), txHTML(a, soort, t, o), knoppen, { focus: !oud }).done;
  if (r.value === 'weg') { a.transacties = a.transacties.filter(x => x !== oud); save(); render(); toast('Weggehaald'); return; }
  if (r.value !== 'ok') return;
  const f = r.form, tx = { id: (oud && oud.id) || uid(), soort, datum: f.datum };
  if (soort === 'dividend') tx.bedrag = A.getal(f.bedrag); else { tx.aantal = A.getal(f.aantal); tx.prijs = A.getal(f.prijs); }
  if (A.getal(f.kosten)) tx.kosten = A.getal(f.kosten);
  if (A.getal(f.wk) > 0) tx.wk = A.getal(f.wk);
  if (o.nieuw) Object.assign(a, { naam: f.naam.trim(), valuta: f.valuta, soort: f.soort });
  if (oud) a.transacties[a.transacties.indexOf(oud)] = tx; else a.transacties.push(tx);
  const erbij = o.nieuw || o.erbij;
  if (erbij) data.posities.push(a);
  // Gekocht wat je volgde: dan staat het niet meer op de volglijst.
  const uitVolg = o.uitVolg ? data.volg.indexOf(o.uitVolg) : data.volg.findIndex(x => a.bron !== 'zelf' && A.sleutel(x) === A.sleutel(a));
  if (uitVolg >= 0 && soort === 'koop') data.volg.splice(uitVolg, 1);
  save();
  toast(erbij ? 'Toegevoegd aan je portefeuille' : 'Bewaard');
  if (erbij) { const h = '#p=' + encodeURIComponent(a.id); if (huidig()) location.replace(h); else location.hash = h; }
  render();
}

async function zelfInvullen(doel) {
  const r = await sheet('Zelf invullen', `<div style="display:flex;flex-direction:column;gap:12px"><div class="uitleg">Voor iets dat de koersbron niet kent, of als er geen internet is. Weet je het symbool (bv. ASML.AS of AAPL)? Vul het in, dan probeert de app de koers op te halen.</div>
    <label class="f">Naam<input class="in" name="naam" placeholder="bv. Pensioenfonds of ASML"></label>
    <div class="grid2"><label class="f">Symbool (optioneel)<input class="in" name="symbool" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="bv. ASML.AS"></label>
    <label class="f">Koers nu (optioneel)<input class="in" name="koers" inputmode="decimal" placeholder="bv. 845,20"></label></div>
    <div class="grid2"><label class="f">Valuta<select class="in" name="valuta">${opties(VALUTA, 'EUR')}</select></label><label class="f">Soort<select class="in" name="soort">${opties(SOORTEN, 'aandeel')}</select></label></div></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Verder', value: 'ok', check: f => !f.naam.trim() ? 'Geef het een naam.' : f.symbool.trim() && !A.geldig(f.symbool.trim()) ? 'Een symbool bestaat uit letters, cijfers en . ^ = -' : f.koers && !(A.getal(f.koers) > 0) ? 'De koers is een getal.' : '' }], { focus: true }).done;
  if (r.value !== 'ok') return;
  const f = r.form, sym = f.symbool.trim().toUpperCase();
  const a = { id: uid(), bron: sym ? 'yahoo' : 'zelf', symbool: sym, naam: f.naam.trim(), soort: f.soort, valuta: f.valuta };
  if (A.getal(f.koers) > 0) data.zelf[A.sleutel(a)] = { p: A.getal(f.koers), t: Date.now() };
  if (doel === 'volg') { data.volg.push(a); save(); render(); if (sym) ververs(true); return; }
  a.transacties = [];
  await transactie(a, 'koop', { prijs: A.getal(f.koers), erbij: true });
}

async function koersInvullen(a) {
  const k = A.sleutel(a), z = data.zelf[k], v = A.heleMunt(0, a.valuta || 'EUR').valuta;
  const r = await sheet('Koers zelf invullen', `<div style="display:flex;flex-direction:column;gap:12px"><label class="f">Koers per stuk (${v})<input class="in" name="p" inputmode="decimal" value="${esc(getalTekst(z && z.p))}" placeholder="bv. 845,20"></label>
    <div class="uitleg">Geldt tot er een nieuwere koers is opgehaald. Handig zonder internet, of voor iets dat de koersbron niet kent.</div></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }].concat(z ? [{ label: 'Weghalen', value: 'weg', kind: 'danger' }] : [], [{ label: 'Bewaren', value: 'ok', check: f => A.getal(f.p) > 0 ? '' : 'Vul een koers in.' }]), { focus: true }).done;
  if (r.value === 'weg') delete data.zelf[k];
  else if (r.value === 'ok') data.zelf[k] = { p: A.getal(r.form.p), t: Date.now() };
  else return;
  save(); render();
}

async function bewerkAandeel(a) {
  const r = await sheet('Aandeel bewerken', `<div style="display:flex;flex-direction:column;gap:12px">${nieuwVelden(a)}
    <label class="f">Symbool${a.bron === 'cg' ? ' (crypto, vast)' : ''}<input class="in" name="symbool" value="${esc(a.bron === 'zelf' ? '' : a.symbool || '')}" ${a.bron === 'cg' ? 'disabled' : ''} autocomplete="off" spellcheck="false" placeholder="leeg = zelf bijhouden"></label></div>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() ? 'Geef het een naam.' : f.symbool && f.symbool.trim() && !A.geldig(f.symbool.trim()) ? 'Dat symbool klopt niet.' : '' }]).done;
  if (r.value !== 'ok') return;
  const oud = A.sleutel(a), f = r.form;
  Object.assign(a, { naam: f.naam.trim(), valuta: f.valuta, soort: f.soort });
  if (a.bron !== 'cg') { const sym = (f.symbool || '').trim().toUpperCase(); a.symbool = sym; a.bron = sym ? 'yahoo' : 'zelf'; }
  if (oud !== A.sleutel(a) && data.zelf[oud]) { data.zelf[A.sleutel(a)] = data.zelf[oud]; delete data.zelf[oud]; }
  save(); render();
  if (oud !== A.sleutel(a) && a.bron === 'yahoo') ververs(true);
}

async function meer(a) {
  const r = await sheet(a.naam || a.symbool, '', [{ label: 'Bewerken', value: 'bewerk', kind: 'q' }, { label: 'Weghalen', value: 'weg', kind: 'danger' }, { label: 'Sluiten', value: null, kind: 'q' }]).done;
  if (r.value === 'bewerk') bewerkAandeel(a);
  if (r.value === 'weg' && await bevestig(`${esc(a.naam || a.symbool)} met alle aan- en verkopen weghalen?`, 'Weghalen', true)) {
    data.posities = data.posities.filter(x => x !== a);
    delete data.zelf[A.sleutel(a)];
    save(); naarLijst(); toast('Weggehaald');
  }
}

async function instellingen() {
  const route = B.route();
  const uitleg = route === 'app' ? 'In de app haalt W2 Apps de koersen zelf op bij <b>Yahoo Finance</b> (tot ±15 minuten vertraagd).'
    : route === 'station' ? 'Via het tussenstation van Wouter, met jouw code. De koersen komen van <b>Yahoo Finance</b> (tot ±15 minuten vertraagd).'
      : 'Voor aandelen, ETF\'s en indexen is een koersbron nodig: de nieuwste app (Instellingen › Updates) of een code van Wouter (Instellingen › Claude). Zonder koersbron kun je de koers zelf invullen.';
  const r = await sheet('Aandelen', `<div style="display:flex;flex-direction:column;gap:14px">
    <div><b>Koersen</b><div class="uitleg">${uitleg} Crypto komt van CoinGecko en wisselkoersen van de ECB; die werken altijd.</div></div>
    <div class="toggle"><div class="grow"><b>Bedragen verbergen</b><div class="muted small">Als iemand meekijkt. Koersen en procenten blijven zichtbaar.</div></div><button type="button" class="sw${data.verberg ? ' on' : ''}" id="verberg" aria-label="Bedragen verbergen"></button></div>
    <div><b>Privé</b><div class="uitleg">Je portefeuille staat alleen op deze telefoon en gaat mee in je eigen back-up (Instellingen › Back-up). Er gaat niets naar Samen of naar een andere telefoon. Bij het ophalen van koersen gaan alleen de symbolen (bv. ASML.AS) naar de koersbron, nooit aantallen of bedragen.</div></div></div>`,
  [{ label: 'Alles wissen', value: 'wis', kind: 'danger' }, { label: 'Sluiten', value: null, kind: 'q' }]);
  $('#verberg', r.el).onclick = e => { data.verberg = !data.verberg; e.currentTarget.classList.toggle('on', data.verberg); save(); render(); };
  const x = await r.done;
  if (x.value === 'wis' && await bevestig('Je hele portefeuille en volglijst van deze telefoon wissen? Dit kan niet ongedaan worden (behalve met een back-up).', 'Wissen', true)) {
    data = heel({ tab: view.tab }); save();
    Object.keys(cache.q).forEach(k => delete cache.q[k]); bewaarCache();
    render(); toast('Gewist');
  }
}

// ------------------------------------------------------------------ knoppen
app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const wat = b.dataset.a, d = huidig();
  if (b.tagName === 'A') e.preventDefault();
  const acties = {
    open: () => { view.periode = 'dag'; location.hash = b.dataset.h; scrollTo(0, 0); },
    toevoegen: () => toevoegen(view.tab === 'volg' ? 'volg' : 'portefeuille'),
    oog: () => { data.verberg = !data.verberg; save(); render(); },
    verdeling: () => { data.verdeling = b.dataset.v; save(); render(); },
    instellingen,
    periode: () => { view.periode = b.dataset.v; $$('[data-a=periode]').forEach(x => x.classList.toggle('on', x === b)); if (d) laadGrafiek(d.a); },
    opnieuw: () => d && laadGrafiek(d.a),
    koop: () => d && (d.soort === 'p' ? transactie(d.a, 'koop') : d.soort === 'v' ? transactie(Object.assign({ transacties: [] }, d.a), 'koop', { erbij: true, prijs: (koersVan(d.a) || {}).p, uitVolg: d.a }) : kies(d.a, 'portefeuille')),
    verkoop: () => d && transactie(d.a, 'verkoop'),
    dividend: () => d && transactie(d.a, 'dividend'),
    koers: () => d && koersInvullen(d.a),
    meer: () => d && meer(d.a),
    tx: () => { const t = d && d.a.transacties.find(x => x.id === b.dataset.id); if (t) transactie(d.a, t.soort, { tx: t }); },
    volg: () => { if (d) { data.volg.push(Object.assign({ id: uid() }, d.a)); save(); toast('Op je volglijst'); render(); } },
    ontvolg: () => { if (d) { data.volg = data.volg.filter(x => x !== d.a); save(); naarLijst(); toast('Niet meer op je volglijst'); } }
  };
  if (acties[wat]) acties[wat]();
});
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-v]');
  if (!b || view.tab === b.dataset.v) return;
  view.tab = data.tab = b.dataset.v; save(); render();
  if (view.tab === 'markt' && marktItems().some(a => !cache.q[A.sleutel(a)] || Date.now() - cache.q[A.sleutel(a)].opgehaald > 60000)) ververs(true);
});
$('#fab').onclick = () => toevoegen(view.tab === 'volg' ? 'volg' : 'portefeuille');
$('#ververs').onclick = () => { grafCache.clear(); ververs(false); const d = huidig(); if (d && d.a.bron !== 'zelf') laadGrafiek(d.a); };
$('#gear').onclick = instellingen;
// Terug in een detail: naar de lijst (eigen stap), niet meteen naar het startscherm.
$('#back').addEventListener('click', e => { if (huidig()) { e.preventDefault(); naarLijst(); } });
window.UIback = () => { if (huidig()) { naarLijst(); return true; } return false; };
addEventListener('hashchange', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - cache.laatst > 60000) ververs(true); });
setInterval(() => { if (!document.hidden && Date.now() - cache.laatst > 55000) ververs(true); }, 60000);

render();
if (Date.now() - cache.laatst > 60000) ververs(true);
