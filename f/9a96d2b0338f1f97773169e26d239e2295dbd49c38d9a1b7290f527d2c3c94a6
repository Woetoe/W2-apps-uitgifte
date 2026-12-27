/* W2 Apps — Fitness: de schermen. Rekenwerk in logica.js (window.Fit), opslag in opslag.js (window.FitDB). */
'use strict';
// Namen die in de andere scripts van deze pagina staan (zelfde pagina, gedeelde scope):
/* global dagKaart, dagScherm, feest, instellingen, inzichten, lichaam, medailleCheck, medailleKaart,
   medailleScherm, oefScherm, progressie, schemaScherm, tipsKaart, tipsScherm, trainingen, vergelijkScherm, weegUitAdres -- namen uit de andere scripts van deze pagina */
/* exported ACHTER, dagModus, FG, lijn, medBewaard, medLijst, periodeChips, progModus, staaf, tipsOpties, vanaf,
   VOOR, zetInstel */
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const F = window.Fit, DB = window.FitDB, D = window.W2D, FM = window.FitMeer, FG = window.FitGroep;
const main = $('#main');
const SP = F.SPIER;
const KLEUR = ['var(--acc)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--up)'];

$('#terug').innerHTML = icon('back');
$('#instel').innerHTML = icon('gear');

// ---------------------------------------------------------------- thema (per apparaat)
const thema = () => D.get('fit-thema', 'auto');
const zetThema = t => { D.set('fit-thema', t); document.documentElement.setAttribute('data-thema', t); };
zetThema(thema());

// ---------------------------------------------------------------- gegevens
const trs = () => F.trainingenOp(DB.lijst('trainingen'));
const mets = () => DB.lijst('metingen');
const schemas = () => DB.lijst('schemas').sort((a, b) => (a.naam || '').localeCompare(b.naam || ''));
const instel = () => Object.assign({ rir: false, tipsSchema: true, tipsProg: true, geslacht: '', koppel: {}, subs: {}, delenMed: true, delenKracht: false }, DB.get('instel', 'cfg') || {});
const zetInstel = x => DB.put('instel', 'cfg', Object.assign({}, instel(), x));
const dagen = () => DB.lijst('dagen');
const eigenSubs = () => instel().subs || {};
const vandaag = () => F.dagKey(nu());
const rirAan = () => !!instel().rir;
const uid = () => D.uid();
const nu = () => Date.now();
const kg = n => F.fmt(n) + ' kg';
const datum = (t, o) => new Date(t).toLocaleDateString('nl-NL', o || { weekday: 'short', day: 'numeric', month: 'short' });
const tijd = t => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
const minuten = ms => { const m = Math.round(ms / 60000); return m >= 60 ? Math.floor(m / 60) + 'u ' + String(m % 60).padStart(2, '0') : m + ' min'; };
const pctHtml = (p, dec) => p == null ? '<span class="muted">–</span>' : `<span class="${p > 0.05 ? 'up' : p < -0.05 ? 'down' : ''}">${F.pctTekst(p, dec)}</span>`;
const absTekst = (a, eenheid, dec) => a == null ? '' : (a > 0 ? '+' : a < 0 ? '−' : '±') + F.fmt(Math.abs(a), dec) + (eenheid ? ' ' + eenheid : '');
const inv = v => v === '' || v == null ? '' : String(v).replace('.', ',');
const actief = () => trs().find(t => !t.klaar);

// ---------------------------------------------------------------- navigatie
const TABS = ['overzicht', 'trainingen', 'progressie', 'lichaam', 'inzichten'];
let tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overzicht';
let scherm = null;    // {soort:'training'|'detail'|'oef'|'schema'|'dag'|'medailles'|'vergelijk'|'tips', id}
let periode = D.get('fit-periode', '3m');
let progModus = 'oef';
const naarTab = t => { tab = t; scherm = null; history.replaceState(null, '', '#' + t); scrollTo(0, 0); render(); };
const openScherm = (soort, id) => { scherm = { soort, id, van: tab }; history.pushState(null, '', '#' + soort + '=' + encodeURIComponent(id)); scrollTo(0, 0); render(); };
window.UIback = () => { if (scherm) { history.back(); return true; } if (tab !== 'overzicht') { naarTab('overzicht'); return true; } return false; };
addEventListener('popstate', () => { weegUitAdres(); leesHash(); render(); });   // ook als de Opdracht een al geopende pagina een nieuw #gewicht= geeft
function leesHash() {
  const h = location.hash.slice(1), m = /^(training|detail|oef|schema|dag|medailles|vergelijk|tips)=(.+)$/.exec(h);
  if (m) scherm = { soort: m[1], id: decodeURIComponent(m[2]), van: scherm ? scherm.van : tab };
  else { scherm = null; if (TABS.includes(h)) tab = h; }
}
leesHash();
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) naarTab(b.dataset.v); });
$('#instel').onclick = instellingen;

// ---------------------------------------------------------------- opslagstatus
function syncDot() {
  const s = DB.status, el = $('#sync');
  el.className = 'sync ' + s.status;
  el.title = s.status === 'live' ? (s.wacht ? s.wacht + ' wijziging(en) onderweg' : 'Opgeslagen in Firebase') : s.status === 'offline' ? 'Geen internet: ' + s.wacht + ' wijziging(en) gaan mee zodra er verbinding is' : s.msg || 'Verbinden…';
}
let renderT = null, typen = false;
DB.on(w => { syncDot(); if (w === 'data' && !typen) { clearTimeout(renderT); renderT = setTimeout(render, 120); } if (w === 'data' || w === 'sync') medailleLater(); });

// ---------------------------------------------------------------- grafieken (SVG, zonder iets van buiten)
let chartN = 0;
const charts = {};
/** series: [{naam, kleur, punten:[{x, y, t:tooltip}], stip, lijn, streep}] */
/** Het bereik van de grafiek [x0, x1, y0, y1], met wat ruimte boven en onder. */
function bereik(pts, o) {
  let x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x));
  let y0 = o.y0 != null ? Math.min(o.y0, ...pts.map(p => p.y)) : Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
  if (x0 === x1) { x0 -= F.DAG; x1 += F.DAG; }
  if (y0 === y1) { y0 -= Math.max(1, Math.abs(y0) * 0.05); y1 += Math.max(1, Math.abs(y1) * 0.05); }
  const pad = (y1 - y0) * 0.08; y0 -= o.y0 === 0 ? 0 : pad; y1 += pad;
  return [x0, x1, y0, y1];
}
function decimalen(span) {
  const s = Math.abs(span);
  if (s < 0.6) return 2;
  return s < 6 ? 1 : 0;
}
const asDatum = (x, kort) => (kort ? datum(x, { day: 'numeric', month: 'short' }) + ' ' + tijd(x) : datum(x, { day: 'numeric', month: 'short' }));
const serieKleur = (s, si) => s.kleur || KLEUR[si % KLEUR.length];
/** Eén lijn met stippen; de punten gaan ook in 'alle' (voor de waarde onder je vinger). */
function serieSVG(s, si, X, Y, alle, o) {
  const kl = serieKleur(s, si), ps = s.punten.slice().sort((a, b) => a.x - b.x);
  let g = '';
  if (s.lijn !== false && ps.length > 1) g += `<polyline fill="none" stroke="${kl}" stroke-width="${s.dik || 2.5}" stroke-linejoin="round" stroke-linecap="round" ${s.streep ? 'stroke-dasharray="5 4"' : ''} points="${ps.map(p => X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join(' ')}"/>`;
  if (s.stip !== false) ps.forEach(p => { g += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${s.r || 3.6}" fill="${p.leeg ? 'var(--panel)' : kl}" stroke="${kl}" stroke-width="2"/>`; });
  ps.forEach(p => alle.push({ x: X(p.x), y: Y(p.y), t: p.t || (s.naam ? s.naam + ': ' : '') + F.fmt(p.y) + (o.suffix || '') + ' · ' + datum(p.x) }));
  return g;
}
function lijn(series, o) {
  o = o || {};
  const id = 'c' + (++chartN), W = 340, H = o.h || 180, L = 38, R = 8, T = 10, B = 24;
  const pts = series.flatMap(s => s.punten);
  if (!pts.length) return `<div class="leeg">${esc(o.leeg || 'Nog geen gegevens in deze periode.')}</div>`;
  const [x0, x1, y0, y1] = bereik(pts, o);
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  let g = '';
  for (let i = 0; i <= 3; i++) {
    const v = y0 + (y1 - y0) * i / 3, yy = Y(v);
    g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-width="1"/><text x="${L - 5}" y="${yy + 4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${F.fmt(v, decimalen(y1 - y0))}${o.suffix || ''}</text>`;
  }
  const xl = [x0, (x0 + x1) / 2, x1];
  const kort = x1 - x0 < 2.5 * F.DAG;
  xl.forEach((x, i) => { g += `<text x="${X(x)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}" font-size="10.5" fill="var(--muted)">${asDatum(x, kort)}</text>`; });
  const alle = [];
  series.forEach((s, si) => { g += serieSVG(s, si, X, Y, alle, o); });
  charts[id] = alle;
  const leg = series.length > 1 || o.legenda ? `<div class="leg">${series.map((s, si) => `<span><i style="background:${serieKleur(s, si)}"></i>${esc(s.naam || '')}</span>`).join('')}</div>` : '';
  return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.titel || 'grafiek')}">${g}<line class="cur" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="var(--muted)" stroke-dasharray="3 3" opacity="0"/></svg>${leg}<div class="tip">Tik op de grafiek voor de waarde</div></div>`;
}
/** Staafjes per periode: [{label, waarde, deel (lichter, bv. indirect), t}] */
function staaf(rij, o) {
  o = o || {};
  if (!rij.length) return `<div class="leeg">${esc(o.leeg || 'Nog geen gegevens in deze periode.')}</div>`;
  const id = 'c' + (++chartN), W = 340, H = o.h || 170, L = 38, R = 6, T = 10, B = 24;
  const max = Math.max(...rij.map(r => r.waarde + (r.deel || 0))) || 1, bw = (W - L - R) / rij.length;
  const Y = y => T + (1 - y / max) * (H - T - B);
  let g = '';
  for (let i = 0; i <= 3; i++) { const v = max * i / 3, yy = Y(v); g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="var(--line)"/><text x="${L - 5}" y="${yy + 4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${F.fmt(v, max < 6 ? 1 : 0)}</text>`; }
  const alle = [];
  const stap = Math.ceil(rij.length / 6);
  rij.forEach((r, i) => {
    const x = L + i * bw + bw * 0.15, w = bw * 0.7;
    g += `<rect x="${x}" y="${Y(r.waarde)}" width="${w}" height="${Y(0) - Y(r.waarde)}" rx="3" fill="var(--acc)"/>`;
    if (r.deel) g += `<rect x="${x}" y="${Y(r.waarde + r.deel)}" width="${w}" height="${Y(0) - Y(r.deel)}" rx="3" fill="var(--acc)" opacity=".38"/>`;
    if (i % stap === 0) g += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${esc(r.label)}</text>`;
    alle.push({ x: x + w / 2, y: Y(r.waarde + (r.deel || 0)), t: r.t || r.label + ': ' + F.fmt(r.waarde) });
  });
  charts[id] = alle;
  return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.titel || 'grafiek')}">${g}<line class="cur" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="var(--muted)" stroke-dasharray="3 3" opacity="0"/></svg>${o.legenda || ''}<div class="tip">Tik op een staaf voor de waarde</div></div>`;
}
main.addEventListener('click', e => {
  const c = e.target.closest('[data-chart]'); if (!c) return;
  const svg = $('svg', c), pts = charts[c.dataset.chart]; if (!svg || !pts || !pts.length) return;
  const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340;
  const p = pts.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
  const cur = $('.cur', c); cur.setAttribute('x1', p.x); cur.setAttribute('x2', p.x); cur.setAttribute('opacity', '1');
  $('.tip', c).innerHTML = '<b>' + esc(p.t) + '</b>';
});
const periodeChips = () => `<div class="scroll-x" data-periode>${Object.entries(F.PERIODES).map(([k, [naam]]) => `<button class="chip ${k === periode ? 'on' : ''}" data-p="${k}" type="button">${naam}</button>`).join('')}</div>`;
main.addEventListener('click', e => { const b = e.target.closest('[data-periode] [data-p]'); if (b) { periode = b.dataset.p; D.set('fit-periode', periode); render(); } });
const vanaf = () => F.sinds(periode);

// ---------------------------------------------------------------- render
/** De schermen boven de tabs (training, details, oefening, schema, dagcheck, ...). */
const SCHERMEN = {
  training: id => trainingScherm(id), detail: id => detailScherm(id), oef: id => oefScherm(id), schema: id => schemaScherm(id),
  dag: id => dagScherm(id), medailles: () => medailleScherm(), vergelijk: () => vergelijkScherm(), tips: () => tipsScherm(),
};
function render() {
  chartN = 0; Object.keys(charts).forEach(k => delete charts[k]);
  clearInterval(render.klok);
  main.onclick = null; main.oninput = null;
  $$('#nav [data-v]').forEach(b => b.classList.toggle('on', !scherm && b.dataset.v === tab));
  $('#nav').hidden = !!(scherm && scherm.soort === 'training');
  syncDot();
  const titels = { overzicht: 'Fitness', trainingen: 'Trainingen', progressie: 'Progressie', lichaam: 'Lichaam', inzichten: 'Inzichten' };
  if (scherm) {
    $('#terug').removeAttribute('href'); $('#terug').onclick = e => { e.preventDefault(); history.back(); };
    if (Object.prototype.hasOwnProperty.call(SCHERMEN, scherm.soort)) return SCHERMEN[scherm.soort](scherm.id);
  }
  $('#terug').setAttribute('href', '../index.html'); $('#terug').onclick = null;
  $('#titel').textContent = titels[tab];
  ({ overzicht, trainingen, progressie, lichaam, inzichten })[tab]();
}

// ================================================================= OVERZICHT (dashboard)
/** Bovenaan het overzicht: verder met de lopende training, of een nieuwe starten. */
function startKnop(a) {
  return a ? `<button class="go" type="button" data-open-t="${esc(a.id)}"><span class="e">⏱️</span><span>Verder met ${esc(a.naam)}<small>Gestart ${tijd(a.start)} · ${(a.oefeningen || []).length} oefening(en)</small></span></button>`
    : `<button class="go" type="button" id="start"><span class="e">🏋️</span><span>Training starten<small>Push, Pull, Legs of je eigen schema</small></span></button>`;
}
/** De zes tegels: deze week, deze maand, frequentie, volume, gewicht en het gemiddelde van 7 dagen. */
function statsHTML(d) {
  return `<div class="stats">
      <div class="stat"><span>Deze week</span><b>${d.week.n}</b><small>training${d.week.n === 1 ? '' : 'en'} · ${minuten(d.week.duur)}</small></div>
      <div class="stat"><span>Deze maand</span><b>${d.maand.n}</b><small>${minuten(d.maand.duur)}</small></div>
      <div class="stat"><span>Frequentie</span><b>${F.fmt(d.freq, 1)}×</b><small>per week (4 wkn)</small></div>
      <div class="stat"><span>Volume week</span><b>${F.fmt(d.week.ton / 1000, 1)} t</b><small>${d.week.sets} sets</small></div>
      <div class="stat"><span>Gewicht</span><b>${d.gewicht ? F.fmt(d.gewicht, 1) : '–'}</b><small>${d.gewicht ? 'kg · ' + datum(d.gewichtDatum, { day: 'numeric', month: 'short' }) : 'nog niet gemeten'}</small></div>
      <div class="stat"><span>Gem. 7 dagen</span><b>${d.gewichtGem ? F.fmt(d.gewichtGem, 1) : '–'}</b><small>${d.gewichtN ? d.gewichtN + ' meting' + (d.gewichtN === 1 ? '' : 'en') : 'kg'}</small></div>
    </div>`;
}
function overzicht() {
  const d = F.dashboard(trs(), mets(), nu(), dagen()), a = actief();
  const pr = d.prs.slice(0, 4);
  let h = startKnop(a);
  h += statsHTML(d);
  h += dagKaart(d.dag);
  h += tipsKaart();
  h += `<h2>Krachtprogressie <small>laatste 4 weken</small></h2><div class="card">${d.progressie.length ? d.progressie.map(p => progRij(p)).join('') : '<div class="leeg">Zodra je een oefening twee keer deed, zie je hier hoeveel sterker je werd.</div>'}</div>`;
  h += `<h2>Persoonlijke records</h2><div class="card pr-lijst">${pr.length ? pr.map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)} · ${datum(e.t)}</small></div>`).join('') : '<div class="leeg" style="border:0">Je eerste training is je beginstand; daarna zie je hier elk nieuw record.</div>'}</div>`;
  h += medailleKaart();
  h += `<h2>Meest getraind <small>deze week, sets</small></h2><div class="card">${d.spieren.length ? hbars(d.spieren.map(s => ({ label: s.naam, v: s.sets }))) : '<div class="leeg">Nog niets deze week.</div>'}</div>`;
  h += `<button class="row" type="button" data-scherm="vergelijk" style="margin-top:12px"><span class="ico">🌍</span><span class="grow"><b>Hoe sterk ben je?</b><span class="sub">Vergelijk je met een normale mens, een gemiddelde sporter en je Samen-groepen</span></span></button>`;
  h += `<h2>Recente trainingen</h2><div class="list">${d.recent.length ? d.recent.map(trainingRij).join('') : '<div class="empty"><b>Nog geen trainingen</b>Tik op Training starten. Alles wordt bewaard in je eigen database, ook zonder internet.</div>'}</div>`;
  main.innerHTML = h;
  const st = $('#start'); if (st) st.onclick = startSheet;
}
function progRij(p) {
  return `<div class="prog" data-oef="${esc(p.naam)}"><div class="g"><b>${esc(p.naam)}</b><small>e1RM ${F.fmt(p.e1.van, 1)} → ${F.fmt(p.e1.naar, 1)} kg · ${p.n} trainingen</small></div><div class="p">${pctHtml(p.e1.pct)}<small>${absTekst(p.e1.abs, 'kg', 1)}</small></div></div>`;
}
function hbars(rij) {
  const max = Math.max(...rij.map(r => r.v + (r.ind || 0))) || 1;
  return rij.map(r => `<div class="hbar"><span>${esc(r.label)}</span><div class="t"><i style="width:${r.v / max * 100}%"></i>${r.ind ? `<i class="ind" style="width:${r.ind / max * 100}%"></i>` : ''}</div><em>${F.fmt(r.v + (r.ind || 0), 1)}${r.suffix || ''}</em></div>`).join('');
}
function trainingRij(t) {
  const s = F.sessie(t, F.gewichtOp(mets(), t.start));
  return `<button class="row" type="button" data-${t.klaar ? 'detail' : 'open-t'}="${esc(t.id)}"><span class="ico">${t.klaar ? '🏋️' : '⏱️'}</span><span class="grow"><b>${esc(t.naam)}${t.klaar ? '' : ' · bezig'}</b><span class="sub">${datum(t.start)} · ${F.duur(t) ? minuten(F.duur(t)) : tijd(t.start)} · ${s.sets} sets · ${F.fmt(s.ton, 0)} kg</span></span></button>`;
}
main.addEventListener('click', e => {
  const t = e.target.closest('[data-open-t]'); if (t) return openScherm('training', t.dataset.openT);
  const d = e.target.closest('[data-detail]'); if (d) return openScherm('detail', d.dataset.detail);
  const o = e.target.closest('[data-oef]'); if (o) return openScherm('oef', o.dataset.oef);
  const sc = e.target.closest('[data-scherm]'); if (sc) return openScherm(sc.dataset.scherm, sc.dataset.id || '1');
});

// ================================================================= training starten
/** Samenvoegen met de training van vandaag: naam blijft, oefeningen (uit een schema) erbij. */
function bijDagTraining(dag, bronId, alle, s) {
  const t = Object.assign({}, dag); delete t.id;
  if (bronId.startsWith('s:')) F.voegSchemaToe(t, DB.get('schemas', bronId.slice(2)), uid, alle);
  t.klaar = false;
  DB.put('trainingen', dag.id, t);
  s.close(null); bezigId = null;
  return openScherm('training', dag.id);
}
/** Waar een nieuwe training mee begint: de vorige met dezelfde naam, een schema, of niets. */
function startBron(bronId, alle, naam) {
  if (bronId === 'vorige') return alle.slice().reverse().find(t => t.naam === naam && t.klaar);
  if (bronId.startsWith('s:')) return DB.get('schemas', bronId.slice(2));
  return null;
}
/** Een nieuwe training uit de gekozen bron; bij een schema krijgt hij de naam van het schema. */
function nieuweUitBron(bronId, alle, naam) {
  const bron = startBron(bronId, alle, naam), uitSchema = Boolean(bron) && bronId.startsWith('s:');
  const t = F.nieuweTraining(uitSchema ? bron.naam || naam : naam, bron, uid, nu());
  if (uitSchema) t.schema = bronId.slice(2);
  return t;
}
function startSheet() {
  const a = actief();
  if (a) return openScherm('training', a.id);
  const alle = trs();
  const namen = [...new Set(F.TYPES.concat(alle.map(t => t.naam).filter(Boolean)))];
  let naam = alle.length ? alle[alle.length - 1].naam : 'Push';
  const sch = schemas();
  const dag = F.trainingVanDag(alle, nu());
  const s = sheet(dag ? 'Verder trainen' : 'Training starten', '<div id="st"></div>', [{ label: 'Annuleren', value: null, kind: 'q' }]);
  const teken = () => {
    const vorige = alle.slice().reverse().find(t => t.naam === naam && t.klaar);
    $('#st', s.el).innerHTML = dag ? `<div class="notice" style="margin-bottom:10px">Je hebt vandaag al getraind (<b>${esc(dag.naam)}</b>). Wat je kiest komt bij die training: één training per dag, met dezelfde naam.</div>
        <div class="list"><button class="row" type="button" data-bron="leeg"><span class="ico">▶️</span><span class="grow"><b>Verder met ${esc(dag.naam)}</b><span class="sub">Zelf oefeningen toevoegen</span></span></button>
        ${sch.map(x => `<button class="row" type="button" data-bron="s:${esc(x.id)}"><span class="ico">📋</span><span class="grow"><b>Oefeningen uit ${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>`).join('')}</div>` : `<label class="f">Naam of type<input class="in" id="stn" value="${esc(naam)}" maxlength="40"></label>
        <div class="chips">${namen.map(n => `<button class="chip ${n === naam ? 'on' : ''}" type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
        <div class="list" style="margin-top:6px">
          ${vorige ? `<button class="row" type="button" data-bron="vorige"><span class="ico">🔁</span><span class="grow"><b>Zelfde als vorige ${esc(naam)}</b><span class="sub">${datum(vorige.start)} · ${(vorige.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>` : ''}
          ${sch.map(x => `<button class="row" type="button" data-bron="s:${esc(x.id)}"><span class="ico">📋</span><span class="grow"><b>Schema: ${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>`).join('')}
          <button class="row" type="button" data-bron="leeg"><span class="ico">＋</span><span class="grow"><b>Lege training</b><span class="sub">Zelf oefeningen toevoegen</span></span></button>
        </div>`;
    const sn = $('#stn', s.el); if (sn) sn.oninput = e => { naam = e.target.value; };
  };
  teken();
  s.el.addEventListener('click', e => {
    const c = e.target.closest('[data-n]'); if (c) { naam = c.dataset.n; teken(); return; }
    const b = e.target.closest('[data-bron]'); if (!b) return;
    if (dag) return bijDagTraining(dag, b.dataset.bron, alle, s);
    naam = ($('#stn', s.el).value || '').trim() || 'Training';
    const t = nieuweUitBron(b.dataset.bron, alle, naam);
    const id = uid();
    DB.put('trainingen', id, t);
    window.W2Doe && W2Doe.verdien('training', id);
    s.close(null);
    openScherm('training', id);
  });
}

// ================================================================= training invullen
let bezig = null, bezigId = null, opslaanT = null, recVoor = null;
function bewaar(nuMeteen) {
  clearTimeout(opslaanT);
  const doe = () => { if (bezig && bezigId) DB.put('trainingen', bezigId, bezig); typen = false; };
  if (nuMeteen) doe(); else { typen = true; opslaanT = setTimeout(doe, 700); }
}
addEventListener('pagehide', () => { if (opslaanT) bewaar(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && opslaanT) bewaar(true); });

/** Wat je bij de dagcheck invulde, in één regel (of '' als er niets bijzonders is). */
function dagcheckTekst(dc, alg = 'algemeen') {
  return [dc.alg != null ? alg + ' ' + F.STAND[dc.alg] + ' vermoeid' : '', Object.keys(dc.pijn || {}).length ? 'spierpijn: ' + plekkenTekst(dc.pijn) : '', Object.keys(dc.moe || {}).length ? 'moe: ' + plekkenTekst(dc.moe) : ''].filter(Boolean).join(' · ');
}
function dagcheckRegel(dc, dk, start) {
  if (!dc) return `<div class="muted small" style="margin:-4px 4px 0">Spierpijn en vermoeidheid vul je één keer per dag in bij de dagcheck.</div>`;
  return `<div class="muted small" style="margin:-4px 4px 0">Dagcheck ${dk === vandaag() ? 'vandaag' : datum(start)}: ${esc(dagcheckTekst(dc) || 'ingevuld: niets aan de hand')}</div>`;
}
/** Bovenkaart van een training: naam, klok, tijden en Klaar of Afronden. */
function trainingKop(b) {
  return `<div class="card acc" style="display:flex;align-items:center;gap:10px">
      <div style="flex:1"><b>${esc(b.naam)}</b><div class="klok" id="klok"></div>${(b.extra || []).length ? `<div class="muted small">met oefeningen uit ${esc(b.extra.join(', '))}</div>` : ''}</div>
      <button class="btn q" type="button" id="tijden" style="min-height:40px">${icon('timer')}</button>
      ${b.klaar ? `<button class="btn" type="button" id="klaar">Klaar</button>` : `<button class="btn" type="button" id="afronden">Afronden</button>`}
    </div>`;
}
function klokTekst(b) {
  return datum(b.start) + ' · ' + tijd(b.start) + (b.eind ? '–' + tijd(b.eind) + ' · ' + minuten(b.eind - b.start) : ' · ' + minuten(nu() - b.start) + ' bezig');
}
/** Begin (of wissel) van de training die je bewerkt: een kopie, en je records van vóór deze training. */
function neemBezig(t, id) {
  bezig = JSON.parse(JSON.stringify(t)); delete bezig.id; bezigId = id;
  const anderen = trs().filter(x => x.id !== id && x.start < t.start);
  recVoor = F.records(anderen, mets()).huidig;
}
function trainingScherm(id) {
  const t = DB.get('trainingen', id);
  if (!t) { scherm = null; return render(); }
  if (bezigId !== id) neemBezig(t, id);
  const b = bezig;
  $('#titel').textContent = b.naam || 'Training';
  const rir = rirAan();
  const bw = F.gewichtOp(mets(), b.start);
  const mt = DB.get('metingen', 'mt-' + id);
  const dk = F.dagKey(b.start), dc = DB.get('dagen', dk);
  let h = `${trainingKop(b)}
    <div class="card" style="display:flex;gap:10px;align-items:flex-end">
      <label class="f" style="flex:1;margin:0">Lichaamsgewicht (kg)<input class="in" id="bw" inputmode="decimal" placeholder="${bw ? inv(bw) : 'bv. 82,4'}" value="${mt ? inv(mt.kg) : ''}"></label>
      <button class="btn q" type="button" data-scherm="dag" data-id="${dk}" style="min-height:48px">🩺 Dagcheck${dc ? ' ✓' : ''}</button>
    </div>
    ${dagcheckRegel(dc, dk, b.start)}
    <div class="list" id="oefs">${b.oefeningen.map((o, oi) => oefKaart(o, oi, rir, bw)).join('')}</div>
    <div class="btns" style="margin-top:0"><button class="btn q" type="button" id="addoef">${icon('plus')}Oefening</button><button class="btn q" type="button" id="addschema">📋 Uit ander schema</button></div>
    <details class="card"><summary>Notitie <small>hoe ging het?</small></summary>
      <label class="f" style="margin-top:12px">Notitie<textarea class="in" id="notitie" placeholder="Hoe ging het?">${esc(b.notitie || '')}</textarea></label>
    </details>
    <button class="btn danger wide" type="button" id="weg">${icon('trash')}Training verwijderen</button>`;
  main.innerHTML = h;
  const klok = () => { const e = $('#klok'); if (e) e.textContent = klokTekst(b); };
  klok(); if (!b.eind) render.klok = setInterval(klok, 20000);
  trainingEvents(id, rir, bw);
}
/** Spiergroep (met deel), halve spiergroepen en uit welk schema; zonder spiergroep: 'zonder'. */
function spierPills(o, zonder) {
  const hoofd = o.spier ? `<span class="pill acc">${esc(SP[o.spier])}${o.sub ? ' · ' + esc(F.subNaam(o.sub, eigenSubs())) : ''}</span>` : zonder;
  return hoofd + (o.spier2 || []).map(g => `<span class="pill">${esc(SP[g])} ½</span>`).join('') + (o.uit ? `<span class="pill">uit ${esc(o.uit)}</span>` : '');
}
const rustPill = o => (o.rust ? `<span class="pill">rust ${esc(o.rust)}</span>` : '');
function rirKop(rir, o) {
  if (!rir) return '';
  return o.tijd ? '<span></span>' : '<span>RIR</span>';
}
/** Een set van de vorige keer: '80×5', of bij een tijdoefening '10 kg 1:30'. */
function vorigeSet(s) {
  if (F.setSec(s) && !F.setReps(s)) return (F.num(s.kg) ? F.fmt(F.num(s.kg)) + ' kg ' : '') + F.tijdTekst(F.setSec(s));
  return F.fmt(F.num(s.kg)) + '×' + F.num(s.reps);
}
const ROM_TEKST = { vol: 'Volledige ROM', deel: 'Gedeeltelijke ROM', aangepast: 'Aangepaste ROM' };
function vorigeKeer(vorig) {
  if (!vorig) return '';
  return `<div class="vb">Vorige keer (${datum(vorig.t, { day: 'numeric', month: 'short' })}): ${vorig.oef.sets.filter(F.geldigeSet).map(vorigeSet).join(' · ')}</div>`;
}
function oefKaart(o, oi, rir, bw) {
  const vorig = F.vorigeKeer(trs().filter(t => t.id !== bezigId), o.naam, bezig.start);
  const romTxt = ROM_TEKST[o.rom || 'vol'];
  return `<div class="oef" data-oi="${oi}">
      <div class="kop"><b>${esc(o.naam)}</b><button class="ib2" type="button" data-oefmenu="${oi}" aria-label="Opties">${icon('more')}</button></div>
      <div class="meta">${spierPills(o, '<span class="pill warn">spiergroep?</span>')}
        <span class="pill ${o.rom && o.rom !== 'vol' ? 'warn' : ''}">${romTxt}${o.romNote ? ': ' + esc(o.romNote) : ''}</span>${o.lg ? '<span class="pill">+ lichaamsgewicht</span>' : ''}${rustPill(o)}</div>
      ${vorigeKeer(vorig)}
      <div class="sets ${rir ? 'rir' : ''}" style="margin-top:8px">
        <div class="set hd"><span>Set</span><span>kg</span><span>${o.tijd ? 'Tijd' : 'Herh.'}</span>${rirKop(rir, o)}<span></span></div>
        ${(o.sets || []).map((s, si) => setRij(o, s, oi, si, rir, bw)).join('')}
      </div>
      <div class="addset"><button class="btn q" type="button" data-addset="${oi}">${icon('plus')}Set</button></div>
      ${o.notitie ? `<div class="vb" style="margin-top:6px">📝 ${esc(o.notitie)}</div>` : ''}
    </div>`;
}
/** Eén set als tekst: '80 × 5', of bij een tijd-set '1:20' (met kg als er gewicht bij was). */
function setTekst(o, s, kgWaarde) {
  if (F.setSec(s) && !F.setReps(s)) return (F.num(s.kg) ? F.fmt(kgWaarde) + ' kg · ' : '') + F.tijdTekst(F.setSec(s));
  return F.fmt(kgWaarde) + (o.lg && kgWaarde === F.num(s.kg) ? '+lg' : '') + ' × ' + F.num(s.reps);
}
function techPills(s) {
  const p = [];
  if (s.tempo) p.push('⏱ ' + s.tempo);
  if (s.drop && s.drop.length) p.push('Drop: ' + s.drop.map(d => F.fmt(F.num(d.kg)) + '×' + F.num(d.reps)).join(' → '));
  if (F.num(s.cheat)) p.push(F.num(s.cheat) + ' cheat');
  if (F.num(s.pauze)) p.push(F.num(s.pauze) + ' pause');
  if (F.num(s.half)) p.push(F.num(s.half) + ' half' + (s.halfDeel ? ' (' + s.halfDeel + ')' : ''));
  if (s.notitie) p.push('📝 ' + s.notitie);
  return p;
}
/** Is deze set een nieuw record (ten opzichte van alles vóór deze training)? Geeft { soort, tekst } of null. */
function prVan(o, s, bw) {
  if (!F.telt(o) || !recVoor) return null;
  const r = recVoor.oef[F.sleutel(o.naam)];
  if (F.setSec(s) > 0 && !(F.setReps(s) > 0)) return tijdPR(o, s, r);
  if (!(F.setReps(s) > 0) || !r) return null;
  return repsPR(o, s, bw, r);
}
/** Record bij een tijdoefening: langer volgehouden dan ooit. */
function tijdPR(o, s, r) {
  const n = F.setSec(s);
  if (r && r.sec && n > r.sec) return { soort: 'sec', tekst: `${o.naam}: langste tijd ooit, ${F.tijdTekst(n)} (was ${F.tijdTekst(r.sec)})` };
  return null;
}
/** Record bij gewicht en herhalingen: echte max, zwaarste gewicht, 1RM, meer herhalingen. */
function repsPR(o, s, bw, r) {
  const n = F.setReps(s), k = F.last(o, s.kg, bw), e = F.e1rm(k, n, rirAan() ? s.rir : 0);
  if (n === 1 && k > (r.max1 || 0) && r.max1) return { soort: 'max1', tekst: `${o.naam}: echte max ${kg(k)} (was ${kg(r.max1)})` };
  if (k > r.kg) return { soort: 'kg', tekst: `${o.naam}: zwaarste gewicht ooit, ${kg(k)} × ${n} (was ${kg(r.kg)})` };
  if (e != null && e > r.e1 + 1e-9) return { soort: 'e1', tekst: `${o.naam}: geschatte 1RM ${F.fmt(e, 1)} kg (was ${F.fmt(r.e1, 1)})` };
  return herhPR(o, n, k, r);
}
/** Record in herhalingen: meer keer dit gewicht, of meer herhalingen in één set. */
function herhPR(o, n, k, r) {
  const kk = String(Math.round(k * 10) / 10);
  if (r.reps[kk] != null && n > r.reps[kk]) return { soort: 'reps', tekst: `${o.naam}: ${n}× ${kg(k)} (was ${r.reps[kk]}×)` };
  if (r.repsSet && n > r.repsSet) return { soort: 'repsSet', tekst: `${o.naam}: ${n} herhalingen in één set (was ${r.repsSet})` };
  return null;
}
const isPR = (o, s, bw) => !!prVan(o, s, bw);
const gevierd = {};
let feestT = null;
const heeft = v => v != null && v !== '';
const tijdVak = (s, vb, si) => `<input inputmode="decimal" data-f="sec" value="${F.setSec(s) ? esc(F.tijdTekst(F.setSec(s))) : ''}" placeholder="${vb.sec ? esc(F.tijdTekst(vb.sec)) : 'm:ss'}" aria-label="Tijd set ${si + 1} (minuten:seconden)">`;
function rirVak(rir, o, s, si) {
  if (!rir) return '';
  return o.tijd ? '<span></span>' : `<input inputmode="numeric" data-f="rir" value="${esc(inv(s.rir))}" placeholder="0" aria-label="RIR set ${si + 1}">`;
}
function setRij(o, s, oi, si, rir, bw) {
  const vb = s.vb || {}, p = techPills(s);
  return `<div class="set" data-si="${si}"><span class="nr ${isPR(o, s, bw) ? 'pr' : ''}">${si + 1}</span>
      <input inputmode="decimal" data-f="kg" value="${esc(inv(s.kg))}" placeholder="${heeft(vb.kg) ? esc(inv(vb.kg)) : 'kg'}" aria-label="Gewicht set ${si + 1}">
      ${o.tijd ? tijdVak(s, vb, si) : `<input inputmode="numeric" data-f="reps" value="${esc(inv(s.reps))}" placeholder="${heeft(vb.reps) ? esc(vb.reps) : 'herh.'}" aria-label="Herhalingen set ${si + 1}">`}
      ${rirVak(rir, o, s, si)}
      <button class="more ${p.length ? 'has' : ''}" type="button" data-setmenu="${si}" aria-label="Technieken set ${si + 1}">${icon('more')}</button>
      ${p.length ? `<div class="tech">${p.map(x => `<span class="pill">${esc(x)}</span>`).join('')}</div>` : ''}</div>`;
}

/** Een nieuwe lege set: het gewicht van de vorige staat er al in, de herhalingen niet. */
function nieuweSet(l) {
  if (!l) return { kg: '', reps: '', vb: undefined };
  return { kg: l.kg !== '' ? l.kg : '', reps: '', vb: l.vb ? l.vb : undefined };
}
function trainingEvents(id, rir, bw) {
  const b = bezig;
  main.oninput = e => {
    const inp = e.target;
    if (inp.dataset.f) {
      const oi = +inp.closest('[data-oi]').dataset.oi, si = +inp.closest('[data-si]').dataset.si;
      const s = b.oefeningen[oi].sets[si];
      if (inp.dataset.f === 'sec') { const v = F.secUit(inp.value); if (v) s.sec = v; else delete s.sec; }
      else s[inp.dataset.f] = inp.value.trim();
      const pr = prVan(b.oefeningen[oi], s, bw);
      const nr = $('.nr', inp.closest('.set')); nr.classList.toggle('pr', !!pr);
      const sk = id + ':' + (b.oefeningen[oi].id || oi) + ':' + si;
      clearTimeout(feestT);
      if (pr && !gevierd[sk]) feestT = setTimeout(() => {
        const nu2 = prVan(b.oefeningen[oi], s, bw); if (!nu2 || gevierd[sk]) return;
        gevierd[sk] = 1; feest('🏆', 'Nieuw record!', [nu2.tekst], { kort: true });
      }, 1300);
      bewaar();
    } else if (inp.id === 'notitie') { b.notitie = inp.value; bewaar(); }
    else if (inp.id === 'bw') {
      typen = true;
      clearTimeout(inp._t);
      inp._t = setTimeout(() => {
        const v = F.num(inp.value);
        if (v > 20 && v < 400) DB.put('metingen', 'mt-' + id, Object.assign({}, DB.get('metingen', 'mt-' + id) || {}, { datum: b.start, kg: Math.round(v * 10) / 10, training: id }));
        else if (!inp.value.trim()) DB.del('metingen', 'mt-' + id);
        typen = false;
      }, 700);
    }
  };
  const setErbij = oi => {
    const o = b.oefeningen[oi], l = o.sets[o.sets.length - 1];
    o.sets.push(nieuweSet(l));
    bewaar(true); render();
    const ins = $$(`[data-oi="${oi}"] .set:last-child input[data-f="${o.tijd ? 'sec' : 'reps'}"]`); if (ins[0]) ins[0].focus();
  };
  const KNOP = {
    addoef: () => oefToevoegen(), addschema: () => uitSchema(), tijden: () => tijdenSheet(), afronden: () => afronden(id),
    klaar: () => { bewaar(true); bezig = null; bezigId = null; history.replaceState(null, '', '#detail=' + encodeURIComponent(id)); scherm = { soort: 'detail', id, van: scherm ? scherm.van : tab }; return render(); },
    weg: async () => {
      if (await bevestig('Deze training helemaal verwijderen?', 'Verwijderen', true)) { clearTimeout(opslaanT); DB.del('trainingen', id); DB.del('metingen', 'mt-' + id); bezig = null; bezigId = null; scherm = null; history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; render(); }
    },
  };
  main.onclick = async e => {
    const t = e.target;
    const as = t.closest('[data-addset]'); if (as) return setErbij(+as.dataset.addset);
    const sm = t.closest('[data-setmenu]'); if (sm) return setMenu(+sm.closest('[data-oi]').dataset.oi, +sm.dataset.setmenu);
    const om = t.closest('[data-oefmenu]'); if (om) return oefMenu(+om.dataset.oefmenu);
    const k = t.closest('#addoef, #addschema, #tijden, #afronden, #klaar, #weg');
    if (k) return KNOP[k.id]();
  };
}

function setMenu(oi, si) {
  const o = bezig.oefeningen[oi], s = o.sets[si];
  const drops = (s.drop || []).map(d => F.fmt(F.num(d.kg)) + 'x' + F.num(d.reps)).join(', ');
  const sh = sheet(`${o.naam} · set ${si + 1}`, `
      <label class="f">Tempo (concentrisch-pauze-excentrisch)<input class="in" name="tempo" value="${esc(s.tempo || '')}" placeholder="bv. 2-0-3" maxlength="12"></label>
      <label class="f">Drop set: gewicht × herhalingen per stap<input class="in" name="drop" value="${esc(drops)}" placeholder="bv. 80x6, 60x5"></label>
      <div class="grid2">
        <label class="f">Cheat reps<input class="in" name="cheat" inputmode="numeric" value="${esc(inv(s.cheat || ''))}" placeholder="0"></label>
        <label class="f">Pause reps<input class="in" name="pauze" inputmode="numeric" value="${esc(inv(s.pauze || ''))}" placeholder="0"></label>
        <label class="f">Half reps<input class="in" name="half" inputmode="numeric" value="${esc(inv(s.half || ''))}" placeholder="0"></label>
        <label class="f">Deel van de ROM<select class="in" name="halfDeel">${['', 'onderste deel', 'midden', 'bovenste deel'].map(x => `<option ${x === (s.halfDeel || '') ? 'selected' : ''} value="${x}">${x || '–'}</option>`).join('')}</select></label>
      </div>
      <label class="f">Notitie bij deze set<input class="in" name="notitie" value="${esc(s.notitie || '')}" placeholder="bv. linkerschouder voelde het"></label>
      <p class="muted small" style="margin:0">Cheat en half reps tellen niet als herhaling. Drop-set-stappen tellen wel mee in je volume, niet in je 1RM.</p>`,
  [{ label: 'Set verwijderen', value: 'weg', kind: 'danger' }, { label: 'Opslaan', value: 'ok' }]);
  sh.done.then(r => {
    if (r.value === 'weg') { o.sets.splice(si, 1); bewaar(true); return render(); }
    if (r.value !== 'ok') return;
    const f = r.form;
    s.tempo = f.tempo.trim();
    s.drop = f.drop.split(/[,;]/).map(x => /([\d.,]+)\s*[x×*]\s*(\d+)/i.exec(x)).filter(Boolean).map(m => ({ kg: F.num(m[1]), reps: +m[2] }));
    ['cheat', 'pauze', 'half'].forEach(k => { s[k] = F.num(f[k]) || ''; });
    s.halfDeel = f.halfDeel; s.notitie = f.notitie.trim();
    ['tempo', 'halfDeel', 'notitie', 'cheat', 'pauze', 'half'].forEach(k => { if (!s[k]) delete s[k]; });
    if (!s.drop.length) delete s.drop;
    bewaar(true); render();
  });
}

function spierVelden(o) {
  return `<label class="f">Spiergroep (direct)<select class="in" name="spier"><option value="">Kies…</option>${F.SPIEREN.map(([g, n]) => `<option value="${g}" ${o.spier === g ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="f">Subcategorie <small class="muted">(optioneel)</small><select class="in" name="sub">${subOpties(o.spier, o.sub)}</select></label>
      <div class="f"><span class="muted small" style="font-weight:600">Indirect (telt als halve set)</span><div class="chips" data-ind>${F.SPIEREN.map(([g, n]) => `<button type="button" class="chip ${(o.spier2 || []).includes(g) ? 'on' : ''}" data-g="${g}">${n}</button>`).join('')}</div></div>
      <label class="f">ROM (bewegingsuitslag)<select class="in" name="rom">${[['vol', 'Volledig: telt voor records en progressie'], ['deel', 'Gedeeltelijk: telt niet mee'], ['aangepast', 'Aangepast: telt niet mee']].map(([v, n]) => `<option value="${v}" ${(o.rom || 'vol') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="f">Uitleg ROM / techniek<input class="in" name="romNote" value="${esc(o.romNote || '')}" placeholder="bv. tot 90 graden, pin op stand 4"></label>
      <div class="toggle"><span class="grow">Lichaamsgewicht telt mee<br><small class="muted">bij dips, optrekken: gewicht = je lichaamsgewicht + extra kg</small></span><button type="button" class="sw ${o.lg ? 'on' : ''}" data-lg aria-label="Lichaamsgewicht telt mee"></button></div>
      <div class="toggle"><span class="grow">Sets op tijd<br><small class="muted">bv. plank of hangen: per set een tijd (1:20) in plaats van herhalingen</small></span><button type="button" class="sw ${o.tijd ? 'on' : ''}" data-tijd aria-label="Sets op tijd"></button></div>`;
}
function subOpties(g, sub) {
  return `<option value="">${g ? 'Hele spiergroep' : 'Kies eerst een spiergroep'}</option>` + (g ? F.subsVan(g, eigenSubs()).map(([k, n]) => `<option value="${esc(k)}" ${k === sub ? 'selected' : ''}>${esc(n)}</option>`).join('') : '');
}
function koppelSpierVelden(el) {
  el.addEventListener('change', e => { if (e.target.name === 'spier') { const ss = $('[name=sub]', el); if (ss) ss.innerHTML = subOpties(e.target.value, ''); } });
  el.addEventListener('click', e => {
    const c = e.target.closest('[data-ind] [data-g]'); if (c) { c.classList.toggle('on'); return; }
    const sw = e.target.closest('[data-lg], [data-tijd]'); if (sw) sw.classList.toggle('on');
  });
  return () => ({ spier2: $$('[data-ind] .chip.on', el).map(c => c.dataset.g), lg: $('[data-lg]', el).classList.contains('on'), tijd: !!($('[data-tijd]', el) && $('[data-tijd]', el).classList.contains('on')) });
}
const subOk = (g, sub) => sub && F.groepVan(sub) === g ? sub : '';
/** Oefeningen uit een ander schema bij deze training (telt als één training op deze dag). */
function uitSchema() {
  const sch = schemas();
  if (!sch.length) return toast('Nog geen schema’s: bewaar eerst een training als schema of maak er een bij Trainingen');
  const sh = sheet('Uit ander schema', `<p class="muted small" style="margin:0 0 8px">De oefeningen komen bij deze training. Het blijft één training met de naam ${esc(bezig.naam)}.</p><div class="list">${sch.map(x => `<button class="row" type="button" data-s="${esc(x.id)}"><span class="ico">📋</span><span class="grow"><b>${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam + ' ' + o.sets + '×').join(' · ') || 'leeg'}</span></span></button>`).join('')}</div>`, [{ label: 'Annuleren', value: null, kind: 'q' }]);
  sh.el.addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    F.voegSchemaToe(bezig, DB.get('schemas', b.dataset.s), uid, trs().filter(t => t.id !== bezigId));
    sh.close(null); bewaar(true); render();
    toast('Oefeningen toegevoegd');
  });
}
function oefToevoegen() {
  const bekend = F.oefeningen(trs());
  const o = { naam: '', spier: '', sub: '', spier2: [], rom: 'vol', lg: false };
  const sh = sheet('Oefening toevoegen', `
      <label class="f">Naam<input class="in" name="naam" list="oefl" autocomplete="off" placeholder="bv. Bench press" maxlength="60"></label>
      <datalist id="oefl">${bekend.map(x => `<option value="${esc(x.naam)}">`).join('')}</datalist>
      <div class="scroll-x">${bekend.slice(0, 12).map(x => `<button type="button" class="chip" data-kies="${esc(x.naam)}">${esc(x.naam)}</button>`).join('')}</div>
      <div id="sv">${spierVelden(o)}</div>
      <label class="f">Aantal sets<input class="in" name="sets" inputmode="numeric" value="3"></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef de oefening een naam' }], { focus: true });
  let extra = koppelSpierVelden(sh.el, o);
  const vul = naam => {
    const k = bekend.find(x => F.sleutel(x.naam) === F.sleutel(naam)) || Object.assign({ rom: 'vol', lg: false }, F.gokSpier(naam));
    $('#sv', sh.el).innerHTML = spierVelden(k);
  };
  const ni = $('[name=naam]', sh.el);
  ni.addEventListener('change', () => vul(ni.value));
  ni.addEventListener('input', () => { if (!$('[name=spier]', sh.el).value || bekend.some(x => F.sleutel(x.naam) === F.sleutel(ni.value))) vul(ni.value); });
  sh.el.addEventListener('click', e => { const k = e.target.closest('[data-kies]'); if (k) { ni.value = k.dataset.kies; vul(ni.value); } });
  sh.done.then(r => {
    if (r.value !== 'ok') return;
    const f = r.form, x = extra();
    const n = Math.min(12, Math.max(1, Math.round(F.num(f.sets)) || 3));
    const vorig = F.vorigeKeer(trs(), f.naam);
    const vb = vorig ? vorig.oef.sets.filter(F.geldigeSet) : [];
    bezig.oefeningen.push({ id: uid(), naam: f.naam.trim(), spier: f.spier, sub: subOk(f.spier, f.sub), spier2: x.spier2.filter(g => g !== f.spier), rom: f.rom, romNote: f.romNote.trim(), lg: x.lg, tijd: x.tijd || undefined, notitie: '',
      sets: Array.from({ length: n }, (_, i) => { const v = vb[i] || vb[vb.length - 1]; return v ? { kg: '', reps: '', vb: Object.assign({ kg: v.kg, reps: v.reps }, F.setSec(v) ? { sec: F.setSec(v) } : {}) } : { kg: '', reps: '' }; }) });
    bewaar(true); render();
    scrollTo(0, document.body.scrollHeight);
  });
}
function oefMenu(oi) {
  const o = bezig.oefeningen[oi];
  const sh = sheet(o.naam, `<label class="f">Naam<input class="in" name="naam" value="${esc(o.naam)}" maxlength="60"></label>${spierVelden(o)}
      <label class="f">Rusttijd tussen sets (optioneel)<input class="in" name="rust" value="${esc(o.rust || '')}" placeholder="bv. 2 min"></label>
      <label class="f">Notitie over uitvoering en techniek<textarea class="in" name="notitie">${esc(o.notitie || '')}</textarea></label>
      <div class="btns" style="margin-top:0"><button class="btn q" type="button" data-mv="-1" ${oi === 0 ? 'disabled' : ''}>↑ Omhoog</button><button class="btn q" type="button" data-mv="1" ${oi === bezig.oefeningen.length - 1 ? 'disabled' : ''}>↓ Omlaag</button></div>`,
  [{ label: 'Verwijderen', value: 'weg', kind: 'danger' }, { label: 'Opslaan', value: 'ok' }]);
  const extra = koppelSpierVelden(sh.el, o);
  sh.el.addEventListener('click', e => {
    const m = e.target.closest('[data-mv]'); if (!m) return;
    const j = oi + +m.dataset.mv; const arr = bezig.oefeningen; [arr[oi], arr[j]] = [arr[j], arr[oi]];
    bewaar(true); sh.close('mv'); render();
  });
  sh.done.then(async r => {
    if (r.value === 'weg') { if (await bevestig(`${esc(o.naam)} met alle sets verwijderen?`, 'Verwijderen', true)) { bezig.oefeningen.splice(oi, 1); bewaar(true); render(); } return; }
    if (r.value !== 'ok') return;
    const f = r.form, x = extra();
    Object.assign(o, { naam: f.naam.trim() || o.naam, spier: f.spier, sub: subOk(f.spier, f.sub), spier2: x.spier2.filter(g => g !== f.spier), rom: f.rom, romNote: f.romNote.trim(), lg: x.lg, tijd: x.tijd, rust: f.rust.trim(), notitie: f.notitie.trim() });
    if (!o.tijd) delete o.tijd;
    if (!o.rust) delete o.rust;
    if (!o.sub) delete o.sub;
    bewaar(true); render();
  });
}
const dtLocal = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
function tijdenSheet() {
  const b = bezig;
  sheet('Naam en tijden', `<label class="f">Naam of type<input class="in" name="naam" value="${esc(b.naam)}" maxlength="40"></label>
      <label class="f">Start<input class="in" type="datetime-local" name="start" value="${dtLocal(b.start)}"></label>
      <label class="f">Eind ${b.eind ? '' : '<small>(komt vanzelf bij Afronden)</small>'}<input class="in" type="datetime-local" name="eind" value="${b.eind ? dtLocal(b.eind) : ''}"></label>`,
  [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Opslaan', value: 'ok' }]).done.then(r => {
    if (r.value !== 'ok') return;
    const s = new Date(r.form.start).getTime(), e = r.form.eind ? new Date(r.form.eind).getTime() : 0;
    if (isFinite(s)) b.start = s;
    if (e && isFinite(e)) { if (e <= b.start) return toast('Het eind ligt vóór de start'); b.eind = e; }
    b.naam = r.form.naam.trim() || b.naam;
    const mt = DB.get('metingen', 'mt-' + bezigId); if (mt) DB.put('metingen', mt.id, Object.assign({}, mt, { datum: b.start }));
    bewaar(true); render();
  });
}
async function afronden(id) {
  const b = bezig;
  const leeg = b.oefeningen.reduce((n, o) => n + o.sets.filter(s => !F.geldigeSet(s)).length, 0);
  if (!b.oefeningen.some(o => o.sets.some(F.geldigeSet))) { if (!await bevestig('Er staan nog geen sets met herhalingen in. Toch afronden?', 'Afronden')) return; }
  else if (leeg && !await bevestig(`${leeg} lege set(s) zonder herhalingen worden weggelaten. Afronden?`, 'Afronden')) return;
  b.oefeningen.forEach(o => { o.sets = o.sets.filter(F.geldigeSet).map(s => { const c = Object.assign({}, s); delete c.vb; return c; }); });
  b.oefeningen = b.oefeningen.filter(o => o.sets.length);
  b.eind = b.eind || nu(); b.klaar = true;
  bewaar(true);
  const ev = F.records(trs(), mets()).events.filter(e => e.training === id);
  const s = F.sessie(b, F.gewichtOp(mets(), b.start));
  bezig = null; bezigId = null;
  history.replaceState(null, '', '#detail=' + encodeURIComponent(id)); scherm = { soort: 'detail', id, van: 'overzicht' }; render();
  const stats = `<div class="stats s2"><div class="stat"><span>Duur</span><b>${minuten(b.eind - b.start)}</b></div><div class="stat"><span>Volume</span><b>${F.fmt(s.ton, 0)} kg</b><small>${s.sets} sets · ${s.reps} herh.</small></div></div>`;
  if (ev.length) feest('🏆', ev.length === 1 ? 'Nieuw record!' : ev.length + ' nieuwe records!', ev.map(e => F.prTekst(e)), { html: stats, labels: ev.map(e => e.label) });
  else {
    sheet('Training opgeslagen', stats + '<p class="muted">Geen nieuw record deze keer. Alles staat in je historie.</p>', [{ label: 'Mooi', value: 1 }]);
    try { navigator.vibrate && navigator.vibrate(40); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ }
  }
  setTimeout(medailleCheck, 600);
}

// ================================================================= training bekijken (afgerond)
/** Eén oefening van een afgeronde training: spieren, sets en beste e1RM. */
function romBadge(o) {
  if (F.telt(o)) return '';
  return `<span class="ok-badge">${o.rom === 'deel' ? 'Gedeeltelijke' : 'Aangepaste'} ROM: telt niet voor progressie</span>`;
}
/** Een set om te lezen: gewicht en herhalingen, met RIR en technieken. */
function setLees(o, x, rir) {
  const tp = techPills(x);
  return `<span>${setTekst(o, x, F.num(x.kg))}${rir && heeft(x.rir) ? ` <small>RIR ${x.rir}</small>` : ''}${tp.length ? ` <small>${esc(tp.join(' · '))}</small>` : ''}</span>`;
}
function detailOef(o, s, prSet, rir) {
  const po = s.perOef[F.sleutel(o.naam)] || {};
  return `<div class="oef"><div class="kop"><b>${esc(o.naam)}</b>${prSet.has(F.sleutel(o.naam)) ? '🏆' : ''}<button class="ib2" type="button" data-oef="${esc(o.naam)}" aria-label="Historie">${icon('open')}</button></div>
        <div class="meta">${spierPills(o, '')}${romBadge(o)}${o.romNote ? `<span class="pill">${esc(o.romNote)}</span>` : ''}${rustPill(o)}</div>
        <div class="sets-ro">${o.sets.map(x => setLees(o, x, rir)).join('')}</div>
        <div class="vb" style="margin-top:6px">${po.e1 ? 'Beste e1RM ' + F.fmt(po.e1, 1) + ' kg · ' : ''}volume ${F.fmt(po.ton || 0, 0)} kg${o.notitie ? ' · 📝 ' + esc(o.notitie) : ''}</div></div>`;
}
/** Een eerdere versie van een training terugzetten; de huidige gaat naar Eerdere versies. */
async function versieTerug(t, id, i) {
  const v = t.hist[i];
  if (!await bevestig(`Versie van ${datum(v.bewaard)} ${tijd(v.bewaard)} terugzetten? De huidige versie gaat naar Eerdere versies.`, 'Terugzetten')) return;
  const huidig = JSON.parse(JSON.stringify(t)); delete huidig.id; delete huidig.hist; huidig.bewaard = nu();
  const rest = t.hist.filter((_, j) => j !== i);
  const terug = Object.assign({}, v); delete terug.bewaard;
  DB.put('trainingen', id, Object.assign(terug, { hist: [huidig].concat(rest).slice(0, 5) }));
  toast('Teruggezet'); return render();
}
function dagcheckRij(start) {
  const dc = DB.get('dagen', F.dagKey(start));
  if (!dc) return '';
  return `<button class="row" type="button" data-scherm="dag" data-id="${F.dagKey(start)}"><span class="ico">🩺</span><span class="grow"><b>Dagcheck</b><span class="sub">${esc(dagcheckTekst(dc) || 'niets aan de hand')}</span></span></button>`;
}
const pijnChips = p => Object.entries(p || {}).filter(([, v]) => v !== '' && v != null).map(([g, v]) => `<span class="chip">${esc(SP[g])} <small>${v}/10</small></span>`).join('');
const chipsBlok = (kop, chips) => (chips ? `<div class="mh">${kop}</div><div class="chips" style="margin-top:8px">${chips}</div>` : '');
/** Lichaamsgewicht, hoe je je voelde, en moeheid en spierpijn vóór en na. */
function lijfKaart(t, bw) {
  const moe = Object.entries(t.moe || {}).map(([g, v]) => `<span class="chip ${v === 'moe' ? 'moe' : 'uit'}">${esc(SP[g])} <small>${v}</small></span>`).join('');
  const pijn = pijnChips(t.pijn), pijnNa = pijnChips(t.pijnNa);
  if (!(t.alg || moe || pijn || bw)) return '';
  return `<div class="card"><div>${bw ? 'Lichaamsgewicht: <b>' + F.fmt(bw, 1) + ' kg</b>' : ''}${t.alg ? (bw ? ' · ' : '') + 'algemeen: <b>' + esc(t.alg) + '</b>' : ''}</div>${chipsBlok('Vóór de training', moe)}${chipsBlok('Spierpijn vóór', pijn)}${chipsBlok('Spierpijn na', pijnNa)}</div>`;
}
function versiesKaart(t, bw) {
  if (!(t.hist || []).length) return '';
  return `<details class="card"><summary>Eerdere versies <small>${t.hist.length}</small></summary><div class="list" style="margin-top:10px">${t.hist.map((v, i) => `<button class="row" type="button" data-terug="${i}"><span class="grow"><b>Versie van ${datum(v.bewaard)} ${tijd(v.bewaard)}</b><span class="sub">${(v.oefeningen || []).length} oefeningen · ${F.sessie(v, bw).sets} sets · tik om terug te zetten</span></span></button>`).join('')}</div></details>`;
}
function detailScherm(id) {
  const t = DB.get('trainingen', id);
  if (!t) { scherm = null; return render(); }
  if (!t.klaar) { scherm.soort = 'training'; return render(); }
  $('#titel').textContent = t.naam || 'Training';
  const bw = F.gewichtOp(mets(), t.start), s = F.sessie(t, bw);
  const ev = F.records(trs(), mets()).events.filter(e => e.training === id);
  const prSet = new Set(ev.map(e => F.sleutel(e.oef || '')));
  const rir = rirAan();
  let h = `<div class="muted">${datum(t.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${tijd(t.start)}–${t.eind ? tijd(t.eind) : '?'}</div>
    <div class="stats">
      <div class="stat"><span>Duur</span><b>${F.duur(t) ? minuten(F.duur(t)) : '–'}</b></div>
      <div class="stat"><span>Volume</span><b>${F.fmt(s.ton, 0)}</b><small>kg</small></div>
      <div class="stat"><span>Sets · herh.</span><b>${s.sets}</b><small>${s.reps} herhalingen</small></div>
    </div>
    ${ev.length ? `<div class="card pr-lijst">${ev.map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)}</small></div>`).join('')}</div>` : ''}
    ${dagcheckRij(t.start)}
    ${lijfKaart(t, bw)}
    <div class="list">${(t.oefeningen || []).map(o => detailOef(o, s, prSet, rir)).join('')}</div>
    ${t.notitie ? `<div class="card">📝 ${esc(t.notitie)}</div>` : ''}
    <div class="btns"><button class="btn" type="button" id="herhaal">🔁 Opnieuw doen</button><button class="btn q" type="button" id="aanpassen">${icon('edit')}Aanpassen</button></div>
    <div class="btns"><button class="btn q" type="button" id="schema">📋 Bewaar als schema</button><button class="btn danger" type="button" id="weg">${icon('trash')}Verwijderen</button></div>
    ${versiesKaart(t, bw)}`;
  main.innerHTML = h;
  main.oninput = null;
  main.onclick = async e => {
    const x = e.target;
    const k = x.closest('#herhaal, #aanpassen, #schema, #weg');
    if (k) return DETAIL_KNOP[k.id](t, id);
    const tr = x.closest('[data-terug]');
    if (tr) return versieTerug(t, id, +tr.dataset.terug);
  };
}
/** De knoppen onder een afgeronde training. */
const DETAIL_KNOP = {
  herhaal(t) {
    if (actief()) { toast('Rond eerst je lopende training af'); return openScherm('training', actief().id); }
    const nid = uid(); DB.put('trainingen', nid, F.nieuweTraining(t.naam, t, uid, nu()));
    history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; return openScherm('training', nid);
  },
  async aanpassen(t, id) {
    if (!await bevestig('Je past een opgeslagen training aan. De huidige versie blijft bewaard onder Eerdere versies, zodat je hem kunt terugzetten.', 'Aanpassen')) return;
    const kopie = JSON.parse(JSON.stringify(t)); delete kopie.id; delete kopie.hist; kopie.bewaard = nu();
    const nieuw = Object.assign({}, t, { hist: [kopie].concat(t.hist || []).slice(0, 5) });
    DB.put('trainingen', id, nieuw);
    bezigId = null; scherm = { soort: 'training', id, van: scherm.van }; history.replaceState(null, '', '#training=' + encodeURIComponent(id)); return render();
  },
  async schema(t) {
    const r = await sheet('Bewaar als schema', `<label class="f">Naam<input class="in" name="naam" value="${esc(t.naam)}"></label><p class="muted small" style="margin:0">De oefeningen, spiergroepen, ROM en het aantal sets. Gewichten vul je elke keer zelf in.</p>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
    if (r.value === 'ok') { DB.put('schemas', uid(), Object.assign(F.schemaUit(t), { naam: r.form.naam.trim() || t.naam })); toast('Schema bewaard bij Trainingen'); }
  },
  async weg(t, id) {
    if (await bevestig('Deze training verwijderen? Je records en grafieken worden opnieuw berekend.', 'Verwijderen', true)) { DB.del('trainingen', id); DB.del('metingen', 'mt-' + id); history.back(); }
  },
};








// ================================================================= UPDATE 2: dagcheck, tips, medailles, vergelijken
/** 'Borst (veel), Lats (gemiddeld)' uit een plek-kaart {plek:0..2}; plekken met 'geen' worden weggelaten. */
function plekkenTekst(map) {
  const l = Object.entries(map || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => (k.includes('.') ? F.subNaam(k, eigenSubs()) : SP[k] || k) + ' (' + F.STAND[v] + ')');
  return l.length ? l.join(', ') : 'nergens';
}
const tipsOpties = () => ({ schema: instel().tipsSchema !== false, prog: instel().tipsProg !== false, nu: nu() });

// ---------------------------------------------------------------- dagcheck met lichaamsfiguur
let dagModus = 'pijn';
const VOOR = [
  ['trapezius', 'M93,46 L74,58 L92,58 Z'], ['trapezius', 'M107,46 L126,58 L108,58 Z'],
  ['schouders', 'M50,70 a14,12 0 1,0 28,0 a14,12 0 1,0 -28,0'], ['schouders', 'M122,70 a14,12 0 1,0 28,0 a14,12 0 1,0 -28,0'],
  ['borst', 'M99,60 L80,60 Q70,72 74,88 Q86,98 99,94 Z'], ['borst', 'M101,60 L120,60 Q130,72 126,88 Q114,98 101,94 Z'],
  ['biceps', 'M49,100 a9,17 0 1,0 18,0 a9,17 0 1,0 -18,0'], ['biceps', 'M133,100 a9,17 0 1,0 18,0 a9,17 0 1,0 -18,0'],
  ['onderarmen', 'M44,138 a8,19 0 1,0 16,0 a8,19 0 1,0 -16,0'], ['onderarmen', 'M140,138 a8,19 0 1,0 16,0 a8,19 0 1,0 -16,0'],
  ['buik', 'M84,98 L116,98 L118,150 Q100,160 82,150 Z'],
  ['quadriceps', 'M84,158 L70,170 L72,228 L90,234 L93,206 L86,166 Z'], ['quadriceps', 'M116,158 L130,170 L128,228 L110,234 L107,206 L114,166 Z'],
  ['heup', 'M98,160 L87,165 L93,206 L99,206 Z'], ['heup', 'M102,160 L113,165 L107,206 L101,206 Z'],
  ['kuiten', 'M71,276 a9,26 0 1,0 18,0 a9,26 0 1,0 -18,0'], ['kuiten', 'M111,276 a9,26 0 1,0 18,0 a9,26 0 1,0 -18,0']
];
const ACHTER = [
  ['rug', 'M100,92 L78,72 Q66,104 80,142 L100,152 Z'], ['rug', 'M100,92 L122,72 Q134,104 120,142 L100,152 Z'],
  ['trapezius', 'M100,42 L72,62 L100,106 L128,62 Z'],
  ['schouders', 'M50,70 a14,12 0 1,0 28,0 a14,12 0 1,0 -28,0'], ['schouders', 'M122,70 a14,12 0 1,0 28,0 a14,12 0 1,0 -28,0'],
  ['triceps', 'M49,100 a9,17 0 1,0 18,0 a9,17 0 1,0 -18,0'], ['triceps', 'M133,100 a9,17 0 1,0 18,0 a9,17 0 1,0 -18,0'],
  ['onderarmen', 'M44,138 a8,19 0 1,0 16,0 a8,19 0 1,0 -16,0'], ['onderarmen', 'M140,138 a8,19 0 1,0 16,0 a8,19 0 1,0 -16,0'],
  ['billen', 'M76,170 a13,14 0 1,0 26,0 a13,14 0 1,0 -26,0'], ['billen', 'M98,170 a13,14 0 1,0 26,0 a13,14 0 1,0 -26,0'],
  ['hamstrings', 'M76,186 L98,186 L95,236 L76,234 Z'], ['hamstrings', 'M124,186 L102,186 L105,236 L124,234 Z'],
  ['kuiten', 'M71,278 a10,27 0 1,0 20,0 a10,27 0 1,0 -20,0'], ['kuiten', 'M109,278 a10,27 0 1,0 20,0 a10,27 0 1,0 -20,0']
];


// ---------------------------------------------------------------- medailles
const medBewaard = () => Object.fromEntries(DB.lijst('medailles').map(m => [m.id, m.t || 1]));
const medLijst = () => FM.medailles(trs(), mets(), dagen(), { koppel: instel().koppel, nu: nu() });
let medT = null;
const medailleLater = () => { clearTimeout(medT); medT = setTimeout(medailleCheck, 2500); };


// ---------------------------------------------------------------- start
weegUitAdres();   // #gewicht=… van een Opdracht op de iPhone (weegschaal)
render();
DB.start().then(() => { syncDot(); render(); medailleLater(); }).catch(e => { console.error(e); toast('Opslag starten lukte niet: ' + e.message, 4000); });
addEventListener('pageshow', e => { if (e.persisted) render(); });
