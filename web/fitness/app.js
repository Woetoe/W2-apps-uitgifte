/* W2 Apps — Fitness: de schermen. Rekenwerk in logica.js (window.Fit), opslag in opslag.js (window.FitDB). */
(function () {
  'use strict';
  const { esc, $, $$, icon, sheet, confirm, toast } = UI;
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
  const open = (soort, id) => { scherm = { soort, id, van: tab }; history.pushState(null, '', '#' + soort + '=' + encodeURIComponent(id)); scrollTo(0, 0); render(); };
  window.UIback = () => { if (scherm) { history.back(); return true; } if (tab !== 'overzicht') { naarTab('overzicht'); return true; } return false; };
  addEventListener('popstate', () => { leesHash(); render(); });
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
  function lijn(series, o) {
    o = o || {};
    const id = 'c' + (++chartN), W = 340, H = o.h || 180, L = 38, R = 8, T = 10, B = 24;
    const pts = series.flatMap(s => s.punten);
    if (!pts.length) return `<div class="leeg">${esc(o.leeg || 'Nog geen gegevens in deze periode.')}</div>`;
    let x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x));
    let y0 = o.y0 != null ? Math.min(o.y0, ...pts.map(p => p.y)) : Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
    if (x0 === x1) { x0 -= F.DAG; x1 += F.DAG; }
    if (y0 === y1) { y0 -= Math.max(1, Math.abs(y0) * 0.05); y1 += Math.max(1, Math.abs(y1) * 0.05); }
    const pad = (y1 - y0) * 0.08; y0 -= o.y0 === 0 ? 0 : pad; y1 += pad;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
    let g = '';
    for (let i = 0; i <= 3; i++) {
      const v = y0 + (y1 - y0) * i / 3, yy = Y(v);
      g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-width="1"/><text x="${L - 5}" y="${yy + 4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${F.fmt(v, Math.abs(y1 - y0) < 0.6 ? 2 : Math.abs(y1 - y0) < 6 ? 1 : 0)}${o.suffix || ''}</text>`;
    }
    const xl = [x0, (x0 + x1) / 2, x1];
    const kort = x1 - x0 < 2.5 * F.DAG;
    xl.forEach((x, i) => { g += `<text x="${X(x)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}" font-size="10.5" fill="var(--muted)">${kort ? datum(x, { day: 'numeric', month: 'short' }) + ' ' + tijd(x) : datum(x, { day: 'numeric', month: 'short' })}</text>`; });
    const alle = [];
    series.forEach((s, si) => {
      const kl = s.kleur || KLEUR[si % KLEUR.length], ps = s.punten.slice().sort((a, b) => a.x - b.x);
      if (s.lijn !== false && ps.length > 1) g += `<polyline fill="none" stroke="${kl}" stroke-width="${s.dik || 2.5}" stroke-linejoin="round" stroke-linecap="round" ${s.streep ? 'stroke-dasharray="5 4"' : ''} points="${ps.map(p => X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join(' ')}"/>`;
      if (s.stip !== false) ps.forEach(p => { g += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${s.r || 3.6}" fill="${p.leeg ? 'var(--panel)' : kl}" stroke="${kl}" stroke-width="2"/>`; });
      ps.forEach(p => alle.push({ x: X(p.x), y: Y(p.y), t: p.t || (s.naam ? s.naam + ': ' : '') + F.fmt(p.y) + (o.suffix || '') + ' · ' + datum(p.x) }));
    });
    charts[id] = alle;
    const leg = series.length > 1 || o.legenda ? `<div class="leg">${series.map((s, si) => `<span><i style="background:${s.kleur || KLEUR[si % KLEUR.length]}"></i>${esc(s.naam || '')}</span>`).join('')}</div>` : '';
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
      if (scherm.soort === 'training') return trainingScherm(scherm.id);
      if (scherm.soort === 'detail') return detailScherm(scherm.id);
      if (scherm.soort === 'oef') return oefScherm(scherm.id);
      if (scherm.soort === 'schema') return schemaScherm(scherm.id);
      if (scherm.soort === 'dag') return dagScherm(scherm.id);
      if (scherm.soort === 'medailles') return medailleScherm();
      if (scherm.soort === 'vergelijk') return vergelijkScherm();
      if (scherm.soort === 'tips') return tipsScherm();
    }
    $('#terug').setAttribute('href', '../index.html'); $('#terug').onclick = null;
    $('#titel').textContent = titels[tab];
    ({ overzicht, trainingen, progressie, lichaam, inzichten })[tab]();
  }

  // ================================================================= OVERZICHT (dashboard)
  function overzicht() {
    const d = F.dashboard(trs(), mets(), nu(), dagen()), a = actief();
    const pr = d.prs.slice(0, 4);
    let h = a ? `<button class="go" type="button" data-open-t="${a.id}"><span class="e">⏱️</span><span>Verder met ${esc(a.naam)}<small>Gestart ${tijd(a.start)} · ${(a.oefeningen || []).length} oefening(en)</small></span></button>`
      : `<button class="go" type="button" id="start"><span class="e">🏋️</span><span>Training starten<small>Push, Pull, Legs of je eigen schema</small></span></button>`;
    h += `<div class="stats">
      <div class="stat"><span>Deze week</span><b>${d.week.n}</b><small>training${d.week.n === 1 ? '' : 'en'} · ${minuten(d.week.duur)}</small></div>
      <div class="stat"><span>Deze maand</span><b>${d.maand.n}</b><small>${minuten(d.maand.duur)}</small></div>
      <div class="stat"><span>Frequentie</span><b>${F.fmt(d.freq, 1)}×</b><small>per week (4 wkn)</small></div>
      <div class="stat"><span>Volume week</span><b>${F.fmt(d.week.ton / 1000, 1)} t</b><small>${d.week.sets} sets</small></div>
      <div class="stat"><span>Gewicht</span><b>${d.gewicht ? F.fmt(d.gewicht, 1) : '–'}</b><small>${d.gewicht ? 'kg · ' + datum(d.gewichtDatum, { day: 'numeric', month: 'short' }) : 'nog niet gemeten'}</small></div>
      <div class="stat"><span>Gem. 7 dagen</span><b>${d.gewichtGem ? F.fmt(d.gewichtGem, 1) : '–'}</b><small>${d.gewichtN ? d.gewichtN + ' meting' + (d.gewichtN === 1 ? '' : 'en') : 'kg'}</small></div>
    </div>`;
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
    return `<button class="row" type="button" data-${t.klaar ? 'detail' : 'open-t'}="${t.id}"><span class="ico">${t.klaar ? '🏋️' : '⏱️'}</span><span class="grow"><b>${esc(t.naam)}${t.klaar ? '' : ' · bezig'}</b><span class="sub">${datum(t.start)} · ${F.duur(t) ? minuten(F.duur(t)) : tijd(t.start)} · ${s.sets} sets · ${F.fmt(s.ton, 0)} kg</span></span></button>`;
  }
  main.addEventListener('click', e => {
    const t = e.target.closest('[data-open-t]'); if (t) return open('training', t.dataset.openT);
    const d = e.target.closest('[data-detail]'); if (d) return open('detail', d.dataset.detail);
    const o = e.target.closest('[data-oef]'); if (o) return open('oef', o.dataset.oef);
    const sc = e.target.closest('[data-scherm]'); if (sc) return open(sc.dataset.scherm, sc.dataset.id || '1');
  });

  // ================================================================= training starten
  function startSheet() {
    const a = actief();
    if (a) return open('training', a.id);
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
        ${sch.map(x => `<button class="row" type="button" data-bron="s:${x.id}"><span class="ico">📋</span><span class="grow"><b>Oefeningen uit ${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>`).join('')}</div>` : `<label class="f">Naam of type<input class="in" id="stn" value="${esc(naam)}" maxlength="40"></label>
        <div class="chips">${namen.map(n => `<button class="chip ${n === naam ? 'on' : ''}" type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
        <div class="list" style="margin-top:6px">
          ${vorige ? `<button class="row" type="button" data-bron="vorige"><span class="ico">🔁</span><span class="grow"><b>Zelfde als vorige ${esc(naam)}</b><span class="sub">${datum(vorige.start)} · ${(vorige.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>` : ''}
          ${sch.map(x => `<button class="row" type="button" data-bron="s:${x.id}"><span class="ico">📋</span><span class="grow"><b>Schema: ${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>`).join('')}
          <button class="row" type="button" data-bron="leeg"><span class="ico">＋</span><span class="grow"><b>Lege training</b><span class="sub">Zelf oefeningen toevoegen</span></span></button>
        </div>`;
      const sn = $('#stn', s.el); if (sn) sn.oninput = e => { naam = e.target.value; };
    };
    teken();
    s.el.addEventListener('click', e => {
      const c = e.target.closest('[data-n]'); if (c) { naam = c.dataset.n; teken(); return; }
      const b = e.target.closest('[data-bron]'); if (!b) return;
      if (dag) {
        // samenvoegen met de training van vandaag: naam blijft, oefeningen erbij
        const t = Object.assign({}, dag); delete t.id;
        if (b.dataset.bron.startsWith('s:')) F.voegSchemaToe(t, DB.get('schemas', b.dataset.bron.slice(2)), uid, alle);
        t.klaar = false;
        DB.put('trainingen', dag.id, t);
        s.close(null); bezigId = null;
        return open('training', dag.id);
      }
      naam = ($('#stn', s.el).value || '').trim() || 'Training';
      let bron = null;
      if (b.dataset.bron === 'vorige') bron = alle.slice().reverse().find(t => t.naam === naam && t.klaar);
      else if (b.dataset.bron.startsWith('s:')) { bron = DB.get('schemas', b.dataset.bron.slice(2)); if (bron) naam = bron.naam || naam; }   // de naam van je schema blijft staan
      const t = F.nieuweTraining(naam, bron, uid, nu());
      if (bron && b.dataset.bron.startsWith('s:')) t.schema = b.dataset.bron.slice(2);
      const id = uid();
      DB.put('trainingen', id, t);
      window.W2Doe && W2Doe.verdien('training', id);
      s.close(null);
      open('training', id);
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

  function trainingScherm(id) {
    const t = DB.get('trainingen', id);
    if (!t) { scherm = null; return render(); }
    if (bezigId !== id) {
      bezig = JSON.parse(JSON.stringify(t)); delete bezig.id; bezigId = id;
      const anderen = trs().filter(x => x.id !== id && x.start < t.start);
      recVoor = F.records(anderen, mets()).huidig;
    }
    const b = bezig;
    $('#titel').textContent = b.naam || 'Training';
    const rir = rirAan();
    const bw = F.gewichtOp(mets(), b.start);
    const mt = DB.get('metingen', 'mt-' + id);
    const dk = F.dagKey(b.start), dc = DB.get('dagen', dk);
    const dcTxt = dc ? [dc.alg != null ? 'algemeen ' + F.STAND[dc.alg] + ' vermoeid' : '', Object.keys(dc.pijn || {}).length ? 'spierpijn: ' + plekkenTekst(dc.pijn) : '', Object.keys(dc.moe || {}).length ? 'moe: ' + plekkenTekst(dc.moe) : ''].filter(Boolean).join(' · ') || 'ingevuld: niets aan de hand' : '';
    let h = `<div class="card acc" style="display:flex;align-items:center;gap:10px">
      <div style="flex:1"><b>${esc(b.naam)}</b><div class="klok" id="klok"></div>${(b.extra || []).length ? `<div class="muted small">met oefeningen uit ${esc(b.extra.join(', '))}</div>` : ''}</div>
      <button class="btn q" type="button" id="tijden" style="min-height:40px">${icon('timer')}</button>
      ${b.klaar ? `<button class="btn" type="button" id="klaar">Klaar</button>` : `<button class="btn" type="button" id="afronden">Afronden</button>`}
    </div>
    <div class="card" style="display:flex;gap:10px;align-items:flex-end">
      <label class="f" style="flex:1;margin:0">Lichaamsgewicht (kg)<input class="in" id="bw" inputmode="decimal" placeholder="${bw ? inv(bw) : 'bv. 82,4'}" value="${mt ? inv(mt.kg) : ''}"></label>
      <button class="btn q" type="button" data-scherm="dag" data-id="${dk}" style="min-height:48px">🩺 Dagcheck${dc ? ' ✓' : ''}</button>
    </div>
    ${dc ? `<div class="muted small" style="margin:-4px 4px 0">Dagcheck ${dk === vandaag() ? 'vandaag' : datum(b.start)}: ${esc(dcTxt)}</div>` : `<div class="muted small" style="margin:-4px 4px 0">Spierpijn en vermoeidheid vul je één keer per dag in bij de dagcheck.</div>`}
    <div class="list" id="oefs">${b.oefeningen.map((o, oi) => oefKaart(o, oi, rir, bw)).join('')}</div>
    <div class="btns" style="margin-top:0"><button class="btn q" type="button" id="addoef">${icon('plus')}Oefening</button><button class="btn q" type="button" id="addschema">📋 Uit ander schema</button></div>
    <details class="card"><summary>Notitie <small>hoe ging het?</small></summary>
      <label class="f" style="margin-top:12px">Notitie<textarea class="in" id="notitie" placeholder="Hoe ging het?">${esc(b.notitie || '')}</textarea></label>
    </details>
    <button class="btn danger wide" type="button" id="weg">${icon('trash')}Training verwijderen</button>`;
    main.innerHTML = h;
    const klok = () => { const e = $('#klok'); if (e) e.textContent = datum(b.start) + ' · ' + tijd(b.start) + (b.eind ? '–' + tijd(b.eind) + ' · ' + minuten(b.eind - b.start) : ' · ' + minuten(nu() - b.start) + ' bezig'); };
    klok(); if (!b.eind) render.klok = setInterval(klok, 20000);
    trainingEvents(id, rir, bw);
  }
  function oefKaart(o, oi, rir, bw) {
    const vorig = F.vorigeKeer(trs().filter(t => t.id !== bezigId), o.naam, bezig.start);
    const romTxt = { vol: 'Volledige ROM', deel: 'Gedeeltelijke ROM', aangepast: 'Aangepaste ROM' }[o.rom || 'vol'];
    return `<div class="oef" data-oi="${oi}">
      <div class="kop"><b>${esc(o.naam)}</b><button class="ib2" type="button" data-oefmenu="${oi}" aria-label="Opties">${icon('more')}</button></div>
      <div class="meta">${o.spier ? `<span class="pill acc">${esc(SP[o.spier])}${o.sub ? ' · ' + esc(F.subNaam(o.sub, eigenSubs())) : ''}</span>` : '<span class="pill warn">spiergroep?</span>'}${(o.spier2 || []).map(g => `<span class="pill">${esc(SP[g])} ½</span>`).join('')}${o.uit ? `<span class="pill">uit ${esc(o.uit)}</span>` : ''}
        <span class="pill ${o.rom && o.rom !== 'vol' ? 'warn' : ''}">${romTxt}${o.romNote ? ': ' + esc(o.romNote) : ''}</span>${o.lg ? '<span class="pill">+ lichaamsgewicht</span>' : ''}${o.rust ? `<span class="pill">rust ${esc(o.rust)}</span>` : ''}</div>
      ${vorig ? `<div class="vb">Vorige keer (${datum(vorig.t, { day: 'numeric', month: 'short' })}): ${vorig.oef.sets.filter(F.geldigeSet).map(s => F.setSec(s) && !F.setReps(s) ? (F.num(s.kg) ? F.fmt(F.num(s.kg)) + ' kg ' : '') + F.tijdTekst(F.setSec(s)) : F.fmt(F.num(s.kg)) + '×' + F.num(s.reps)).join(' · ')}</div>` : ''}
      <div class="sets ${rir ? 'rir' : ''}" style="margin-top:8px">
        <div class="set hd"><span>Set</span><span>kg</span><span>${o.tijd ? 'Tijd' : 'Herh.'}</span>${rir && !o.tijd ? '<span>RIR</span>' : rir ? '<span></span>' : ''}<span></span></div>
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
    if (F.telt(o) && recVoor && F.setSec(s) > 0 && !(F.setReps(s) > 0)) {
      const r = recVoor.oef[F.sleutel(o.naam)], n = F.setSec(s);
      if (r && r.sec && n > r.sec) return { soort: 'sec', tekst: `${o.naam}: langste tijd ooit, ${F.tijdTekst(n)} (was ${F.tijdTekst(r.sec)})` };
      return null;
    }
    if (!F.telt(o) || !recVoor || !(F.setReps(s) > 0)) return null;
    const r = recVoor.oef[F.sleutel(o.naam)]; if (!r) return null;
    const n = F.setReps(s), k = F.last(o, s.kg, bw), e = F.e1rm(k, n, rirAan() ? s.rir : 0);
    const kk = String(Math.round(k * 10) / 10);
    if (n === 1 && k > (r.max1 || 0) && r.max1) return { soort: 'max1', tekst: `${o.naam}: echte max ${kg(k)} (was ${kg(r.max1)})` };
    if (k > r.kg) return { soort: 'kg', tekst: `${o.naam}: zwaarste gewicht ooit, ${kg(k)} × ${n} (was ${kg(r.kg)})` };
    if (e != null && e > r.e1 + 1e-9) return { soort: 'e1', tekst: `${o.naam}: geschatte 1RM ${F.fmt(e, 1)} kg (was ${F.fmt(r.e1, 1)})` };
    if (r.reps[kk] != null && n > r.reps[kk]) return { soort: 'reps', tekst: `${o.naam}: ${n}× ${kg(k)} (was ${r.reps[kk]}×)` };
    if (r.repsSet && n > r.repsSet) return { soort: 'repsSet', tekst: `${o.naam}: ${n} herhalingen in één set (was ${r.repsSet})` };
    return null;
  }
  const isPR = (o, s, bw) => !!prVan(o, s, bw);
  const gevierd = {};
  let feestT = null;
  function setRij(o, s, oi, si, rir, bw) {
    const vb = s.vb || {}, p = techPills(s);
    return `<div class="set" data-si="${si}"><span class="nr ${isPR(o, s, bw) ? 'pr' : ''}">${si + 1}</span>
      <input inputmode="decimal" data-f="kg" value="${esc(inv(s.kg))}" placeholder="${vb.kg != null && vb.kg !== '' ? esc(inv(vb.kg)) : 'kg'}" aria-label="Gewicht set ${si + 1}">
      ${o.tijd ? `<input inputmode="decimal" data-f="sec" value="${F.setSec(s) ? esc(F.tijdTekst(F.setSec(s))) : ''}" placeholder="${vb.sec ? esc(F.tijdTekst(vb.sec)) : 'm:ss'}" aria-label="Tijd set ${si + 1} (minuten:seconden)">`
        : `<input inputmode="numeric" data-f="reps" value="${esc(inv(s.reps))}" placeholder="${vb.reps != null && vb.reps !== '' ? esc(vb.reps) : 'herh.'}" aria-label="Herhalingen set ${si + 1}">`}
      ${rir ? (o.tijd ? '<span></span>' : `<input inputmode="numeric" data-f="rir" value="${esc(inv(s.rir))}" placeholder="0" aria-label="RIR set ${si + 1}">`) : ''}
      <button class="more ${p.length ? 'has' : ''}" type="button" data-setmenu="${si}" aria-label="Technieken set ${si + 1}">${icon('more')}</button>
      ${p.length ? `<div class="tech">${p.map(x => `<span class="pill">${esc(x)}</span>`).join('')}</div>` : ''}</div>`;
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
    main.onclick = async e => {
      const t = e.target;
      const as = t.closest('[data-addset]');
      if (as) {
        const o = b.oefeningen[+as.dataset.addset], l = o.sets[o.sets.length - 1];
        o.sets.push({ kg: l ? (l.kg !== '' ? l.kg : '') : '', reps: '', vb: l && l.vb ? l.vb : undefined });
        bewaar(true); render();
        const ins = $$(`[data-oi="${as.dataset.addset}"] .set:last-child input[data-f="${o.tijd ? 'sec' : 'reps'}"]`); if (ins[0]) ins[0].focus();
        return;
      }
      const sm = t.closest('[data-setmenu]'); if (sm) return setMenu(+sm.closest('[data-oi]').dataset.oi, +sm.dataset.setmenu);
      const om = t.closest('[data-oefmenu]'); if (om) return oefMenu(+om.dataset.oefmenu);
      if (t.closest('#addoef')) return oefToevoegen();
      if (t.closest('#addschema')) return uitSchema();
      if (t.closest('#tijden')) return tijdenSheet();
      if (t.closest('#afronden')) return afronden(id);
      if (t.closest('#klaar')) { bewaar(true); bezig = null; bezigId = null; history.replaceState(null, '', '#detail=' + encodeURIComponent(id)); scherm = { soort: 'detail', id, van: scherm ? scherm.van : tab }; return render(); }
      if (t.closest('#weg')) {
        if (await confirm('Deze training helemaal verwijderen?', 'Verwijderen', true)) { clearTimeout(opslaanT); DB.del('trainingen', id); DB.del('metingen', 'mt-' + id); bezig = null; bezigId = null; scherm = null; history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; render(); }
      }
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
  function koppelSpierVelden(el, o) {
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
    const sh = sheet('Uit ander schema', `<p class="muted small" style="margin:0 0 8px">De oefeningen komen bij deze training. Het blijft één training met de naam ${esc(bezig.naam)}.</p><div class="list">${sch.map(x => `<button class="row" type="button" data-s="${x.id}"><span class="ico">📋</span><span class="grow"><b>${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam + ' ' + o.sets + '×').join(' · ') || 'leeg'}</span></span></button>`).join('')}</div>`, [{ label: 'Annuleren', value: null, kind: 'q' }]);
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
      if (r.value === 'weg') { if (await confirm(`${esc(o.naam)} met alle sets verwijderen?`, 'Verwijderen', true)) { bezig.oefeningen.splice(oi, 1); bewaar(true); render(); } return; }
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
    if (!b.oefeningen.some(o => o.sets.some(F.geldigeSet))) { if (!await confirm('Er staan nog geen sets met herhalingen in. Toch afronden?', 'Afronden')) return; }
    else if (leeg && !await confirm(`${leeg} lege set(s) zonder herhalingen worden weggelaten. Afronden?`, 'Afronden')) return;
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
      try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
    }
    setTimeout(medailleCheck, 600);
  }

  // ================================================================= training bekijken (afgerond)
  function detailScherm(id) {
    const t = DB.get('trainingen', id);
    if (!t) { scherm = null; return render(); }
    if (!t.klaar) { scherm.soort = 'training'; return render(); }
    $('#titel').textContent = t.naam || 'Training';
    const bw = F.gewichtOp(mets(), t.start), s = F.sessie(t, bw);
    const ev = F.records(trs(), mets()).events.filter(e => e.training === id);
    const prSet = new Set(ev.map(e => F.sleutel(e.oef || '')));
    const rir = rirAan();
    const moe = Object.entries(t.moe || {}).map(([g, v]) => `<span class="chip ${v === 'moe' ? 'moe' : 'uit'}">${esc(SP[g])} <small>${v}</small></span>`).join('');
    const pijn = Object.entries(t.pijn || {}).filter(([, v]) => v !== '' && v != null).map(([g, v]) => `<span class="chip">${esc(SP[g])} <small>${v}/10</small></span>`).join('');
    const pijnNa = Object.entries(t.pijnNa || {}).filter(([, v]) => v !== '' && v != null).map(([g, v]) => `<span class="chip">${esc(SP[g])} <small>${v}/10</small></span>`).join('');
    let h = `<div class="muted">${datum(t.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${tijd(t.start)}–${t.eind ? tijd(t.eind) : '?'}</div>
    <div class="stats">
      <div class="stat"><span>Duur</span><b>${F.duur(t) ? minuten(F.duur(t)) : '–'}</b></div>
      <div class="stat"><span>Volume</span><b>${F.fmt(s.ton, 0)}</b><small>kg</small></div>
      <div class="stat"><span>Sets · herh.</span><b>${s.sets}</b><small>${s.reps} herhalingen</small></div>
    </div>
    ${ev.length ? `<div class="card pr-lijst">${ev.map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)}</small></div>`).join('')}</div>` : ''}
    ${(() => { const dc = DB.get('dagen', F.dagKey(t.start)); return dc ? `<button class="row" type="button" data-scherm="dag" data-id="${F.dagKey(t.start)}"><span class="ico">🩺</span><span class="grow"><b>Dagcheck</b><span class="sub">${esc([dc.alg != null ? 'algemeen ' + F.STAND[dc.alg] + ' vermoeid' : '', Object.keys(dc.pijn || {}).length ? 'spierpijn: ' + plekkenTekst(dc.pijn) : '', Object.keys(dc.moe || {}).length ? 'moe: ' + plekkenTekst(dc.moe) : ''].filter(Boolean).join(' · ') || 'niets aan de hand')}</span></span></button>` : ''; })()}
    ${t.alg || moe || pijn || bw ? `<div class="card"><div>${bw ? 'Lichaamsgewicht: <b>' + F.fmt(bw, 1) + ' kg</b>' : ''}${t.alg ? (bw ? ' · ' : '') + 'algemeen: <b>' + esc(t.alg) + '</b>' : ''}</div>${moe ? `<div class="mh">Vóór de training</div><div class="chips" style="margin-top:8px">${moe}</div>` : ''}${pijn ? `<div class="mh">Spierpijn vóór</div><div class="chips" style="margin-top:8px">${pijn}</div>` : ''}${pijnNa ? `<div class="mh">Spierpijn na</div><div class="chips" style="margin-top:8px">${pijnNa}</div>` : ''}</div>` : ''}
    <div class="list">${(t.oefeningen || []).map(o => {
      const po = s.perOef[F.sleutel(o.naam)] || {};
      return `<div class="oef"><div class="kop"><b>${esc(o.naam)}</b>${prSet.has(F.sleutel(o.naam)) ? '🏆' : ''}<button class="ib2" type="button" data-oef="${esc(o.naam)}" aria-label="Historie">${icon('open')}</button></div>
        <div class="meta">${o.spier ? `<span class="pill acc">${esc(SP[o.spier])}${o.sub ? ' · ' + esc(F.subNaam(o.sub, eigenSubs())) : ''}</span>` : ''}${(o.spier2 || []).map(g => `<span class="pill">${esc(SP[g])} ½</span>`).join('')}${o.uit ? `<span class="pill">uit ${esc(o.uit)}</span>` : ''}${F.telt(o) ? '' : `<span class="ok-badge">${o.rom === 'deel' ? 'Gedeeltelijke' : 'Aangepaste'} ROM: telt niet voor progressie</span>`}${o.romNote ? `<span class="pill">${esc(o.romNote)}</span>` : ''}${o.rust ? `<span class="pill">rust ${esc(o.rust)}</span>` : ''}</div>
        <div class="sets-ro">${o.sets.map(x => `<span>${setTekst(o, x, F.num(x.kg))}${rir && x.rir !== '' && x.rir != null ? ` <small>RIR ${x.rir}</small>` : ''}${techPills(x).length ? ` <small>${esc(techPills(x).join(' · '))}</small>` : ''}</span>`).join('')}</div>
        <div class="vb" style="margin-top:6px">${po.e1 ? 'Beste e1RM ' + F.fmt(po.e1, 1) + ' kg · ' : ''}volume ${F.fmt(po.ton || 0, 0)} kg${o.notitie ? ' · 📝 ' + esc(o.notitie) : ''}</div></div>`;
    }).join('')}</div>
    ${t.notitie ? `<div class="card">📝 ${esc(t.notitie)}</div>` : ''}
    <div class="btns"><button class="btn" type="button" id="herhaal">🔁 Opnieuw doen</button><button class="btn q" type="button" id="aanpassen">${icon('edit')}Aanpassen</button></div>
    <div class="btns"><button class="btn q" type="button" id="schema">📋 Bewaar als schema</button><button class="btn danger" type="button" id="weg">${icon('trash')}Verwijderen</button></div>
    ${(t.hist || []).length ? `<details class="card"><summary>Eerdere versies <small>${t.hist.length}</small></summary><div class="list" style="margin-top:10px">${t.hist.map((v, i) => `<button class="row" type="button" data-terug="${i}"><span class="grow"><b>Versie van ${datum(v.bewaard)} ${tijd(v.bewaard)}</b><span class="sub">${(v.oefeningen || []).length} oefeningen · ${F.sessie(v, bw).sets} sets · tik om terug te zetten</span></span></button>`).join('')}</div></details>` : ''}`;
    main.innerHTML = h;
    main.oninput = null;
    main.onclick = async e => {
      const x = e.target;
      if (x.closest('#herhaal')) {
        if (actief()) { toast('Rond eerst je lopende training af'); return open('training', actief().id); }
        const nid = uid(); DB.put('trainingen', nid, F.nieuweTraining(t.naam, t, uid, nu()));
        history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; return open('training', nid);
      }
      if (x.closest('#aanpassen')) {
        if (!await confirm('Je past een opgeslagen training aan. De huidige versie blijft bewaard onder Eerdere versies, zodat je hem kunt terugzetten.', 'Aanpassen')) return;
        const kopie = JSON.parse(JSON.stringify(t)); delete kopie.id; delete kopie.hist; kopie.bewaard = nu();
        const nieuw = Object.assign({}, t, { hist: [kopie].concat(t.hist || []).slice(0, 5) });
        DB.put('trainingen', id, nieuw);
        bezigId = null; scherm = { soort: 'training', id, van: scherm.van }; history.replaceState(null, '', '#training=' + encodeURIComponent(id)); return render();
      }
      if (x.closest('#schema')) {
        const r = await sheet('Bewaar als schema', `<label class="f">Naam<input class="in" name="naam" value="${esc(t.naam)}"></label><p class="muted small" style="margin:0">De oefeningen, spiergroepen, ROM en het aantal sets. Gewichten vul je elke keer zelf in.</p>`, [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok' }]).done;
        if (r.value === 'ok') { DB.put('schemas', uid(), Object.assign(F.schemaUit(t), { naam: r.form.naam.trim() || t.naam })); toast('Schema bewaard bij Trainingen'); }
        return;
      }
      if (x.closest('#weg')) {
        if (await confirm('Deze training verwijderen? Je records en grafieken worden opnieuw berekend.', 'Verwijderen', true)) { DB.del('trainingen', id); DB.del('metingen', 'mt-' + id); history.back(); }
        return;
      }
      const tr = x.closest('[data-terug]');
      if (tr) {
        const i = +tr.dataset.terug, v = t.hist[i];
        if (!await confirm(`Versie van ${datum(v.bewaard)} ${tijd(v.bewaard)} terugzetten? De huidige versie gaat naar Eerdere versies.`, 'Terugzetten')) return;
        const huidig = JSON.parse(JSON.stringify(t)); delete huidig.id; delete huidig.hist; huidig.bewaard = nu();
        const rest = t.hist.filter((_, j) => j !== i);
        const terug = Object.assign({}, v); delete terug.bewaard;
        DB.put('trainingen', id, Object.assign(terug, { hist: [huidig].concat(rest).slice(0, 5) }));
        toast('Teruggezet'); return render();
      }
    };
  }

  // ================================================================= TRAININGEN (historie en schema's)
  function trainingen() {
    const alle = trs().reverse(), a = actief();
    let h = a ? `<button class="go" type="button" data-open-t="${a.id}"><span class="e">⏱️</span><span>Verder met ${esc(a.naam)}<small>Gestart ${tijd(a.start)}</small></span></button>` : `<button class="go" type="button" id="start"><span class="e">🏋️</span><span>Training starten</span></button>`;
    const sch = schemas();
    h += `<h2>Schema's <small>${sch.length}</small></h2><div class="list">${sch.map(x => `<button class="row" type="button" data-schema="${x.id}"><span class="ico">📋</span><span class="grow"><b>${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam + ' ' + o.sets + '×').join(' · ') || 'nog leeg'}</span></span></button>`).join('')}
      <button class="btn q wide" type="button" id="nieuwschema">${icon('plus')}Nieuw schema</button></div>`;
    h += `<h2>Historie <small>${alle.length} trainingen</small></h2>`;
    if (!alle.length) h += '<div class="empty"><b>Nog geen trainingen</b>Je volledige trainingsgeschiedenis komt hier, per maand.</div>';
    let mnd = '';
    alle.forEach(t => {
      const m = datum(t.start, { month: 'long', year: 'numeric' });
      if (m !== mnd) { const n = alle.filter(x => datum(x.start, { month: 'long', year: 'numeric' }) === m).length; h += `<div class="mh">${esc(m)} · ${n}</div>`; mnd = m; }
      h += trainingRij(t);
    });
    main.innerHTML = `<div class="list">${h}</div>`;
    main.oninput = null; main.onclick = null;
    const st = $('#start'); if (st) st.onclick = startSheet;
    $('#nieuwschema').onclick = () => { const id = uid(); DB.put('schemas', id, { naam: 'Nieuw schema', oefeningen: [] }); open('schema', id); };
    $$('[data-schema]').forEach(b => { b.onclick = () => open('schema', b.dataset.schema); });
  }

  function schemaScherm(id) {
    const s = DB.get('schemas', id);
    if (!s) { scherm = null; return render(); }
    $('#titel').textContent = 'Schema';
    main.innerHTML = `<label class="f">Naam<input class="in" id="sn" value="${esc(s.naam)}" maxlength="40"></label>
      <div class="list">${(s.oefeningen || []).map((o, i) => `<div class="row" style="cursor:default"><span class="grow" data-pas="${i}" role="button" tabindex="0" title="Aanpassen" style="cursor:pointer"><b>${esc(o.naam)} <span class="muted small">✎</span></b><span class="sub">${esc(SP[o.spier] || 'geen spiergroep')}${o.sub ? ' · ' + esc(F.subNaam(o.sub, eigenSubs())) : ''}${(o.spier2 || []).length ? ' · ½ ' + o.spier2.map(g => SP[g]).join(', ') : ''}${o.rom && o.rom !== 'vol' ? ' · ' + o.rom + ' ROM' : ''}</span></span>
        <button class="ib2" type="button" data-s="${i}" data-d="-1">−</button><b style="min-width:34px;text-align:center">${o.sets}×</b><button class="ib2" type="button" data-s="${i}" data-d="1">+</button>
        <button class="ib2" type="button" data-up="${i}" ${i ? '' : 'disabled'}>↑</button><button class="ib2" type="button" data-x="${i}">${icon('x')}</button></div>`).join('')}</div>
      <button class="btn q wide" type="button" id="so">${icon('plus')}Oefening</button>
      <div class="btns"><button class="btn" type="button" id="sstart">🏋️ Start met dit schema</button></div>
      <button class="btn danger wide" type="button" id="sweg">${icon('trash')}Schema verwijderen</button>`;
    const bewaarS = () => DB.put('schemas', id, Object.assign({}, s, { id: undefined }));
    $('#sn').onchange = e => { s.naam = e.target.value.trim() || s.naam; bewaarS(); };
    main.oninput = null;
    main.onclick = async e => {
      const t = e.target, os = s.oefeningen;
      const d = t.closest('[data-d]'); if (d) { const o = os[+d.dataset.s]; o.sets = Math.min(12, Math.max(1, o.sets + +d.dataset.d)); bewaarS(); return render(); }
      const u = t.closest('[data-up]'); if (u) { const i = +u.dataset.up; [os[i - 1], os[i]] = [os[i], os[i - 1]]; bewaarS(); return render(); }
      const x = t.closest('[data-x]'); if (x) { os.splice(+x.dataset.x, 1); bewaarS(); return render(); }
      const pas = t.closest('[data-pas]');
      if (pas) {
        // Oefening aanpassen: naam, spiergroep, subcategorie, indirect, ROM en sets. Oude trainingen blijven zoals ze waren.
        const i = +pas.dataset.pas, o = os[i];
        const sh = sheet('Oefening aanpassen', `<label class="f">Naam<input class="in" name="naam" maxlength="60" value="${esc(o.naam)}"></label><div id="sv">${spierVelden(o)}</div><label class="f">Sets<input class="in" name="sets" inputmode="numeric" value="${esc(o.sets)}"></label><p class="muted small" style="margin:0">Geldt voor dit schema vanaf je volgende training. Trainingen die je al deed blijven zoals ze waren.</p>`,
          [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef een naam' }]);
        const extra = koppelSpierVelden(sh.el, o);
        const r = await sh.done; if (r.value !== 'ok') return;
        const xx = extra();
        const nw = F.pasSchemaOefAan(s, i, { naam: r.form.naam, spier: r.form.spier, sub: subOk(r.form.spier, r.form.sub), spier2: xx.spier2, rom: r.form.rom, romNote: r.form.romNote.trim(), lg: xx.lg, tijd: xx.tijd, sets: r.form.sets });
        s.oefeningen = nw.oefeningen;
        bewaarS(); toast('Oefening aangepast'); return render();
      }
      if (t.closest('#so')) {
        const bekend = F.oefeningen(trs());
        const sh = sheet('Oefening in schema', `<label class="f">Naam<input class="in" name="naam" list="oefl2" autocomplete="off" maxlength="60"></label><datalist id="oefl2">${bekend.map(b => `<option value="${esc(b.naam)}">`).join('')}</datalist><div id="sv">${spierVelden({ rom: 'vol' })}</div><label class="f">Sets<input class="in" name="sets" inputmode="numeric" value="3"></label>`,
          [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef een naam' }], { focus: true });
        const extra = koppelSpierVelden(sh.el, {});
        const ni = $('[name=naam]', sh.el);
        ni.addEventListener('change', () => { const k = bekend.find(b => F.sleutel(b.naam) === F.sleutel(ni.value)) || Object.assign({ rom: 'vol' }, F.gokSpier(ni.value)); $('#sv', sh.el).innerHTML = spierVelden(k); });
        const r = await sh.done; if (r.value !== 'ok') return;
        const xx = extra();
        os.push({ naam: r.form.naam.trim(), spier: r.form.spier, sub: subOk(r.form.spier, r.form.sub), spier2: xx.spier2.filter(g => g !== r.form.spier), rom: r.form.rom, romNote: r.form.romNote.trim(), lg: xx.lg, tijd: xx.tijd || undefined, sets: Math.min(12, Math.max(1, Math.round(F.num(r.form.sets)) || 3)) });
        bewaarS(); return render();
      }
      if (t.closest('#sstart')) {
        const dag = F.trainingVanDag(trs(), nu());
        if (dag) {
          // vandaag al getraind: oefeningen erbij, één training per dag
          const x = Object.assign({}, dag); delete x.id;
          F.voegSchemaToe(x, s, uid, trs()); x.klaar = false;
          DB.put('trainingen', dag.id, x); bezigId = null;
          toast('Toegevoegd aan je training van vandaag');
          history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; return open('training', dag.id);
        }
        const nid = uid(); DB.put('trainingen', nid, Object.assign(F.nieuweTraining(s.naam, s, uid, nu()), { schema: id }));
        history.replaceState(null, '', '#trainingen'); tab = 'trainingen'; return open('training', nid);
      }
      if (t.closest('#sweg') && await confirm(`Schema ${esc(s.naam)} verwijderen? Je trainingen blijven staan.`, 'Verwijderen', true)) { DB.del('schemas', id); history.back(); }
    };
  }

  // ================================================================= PROGRESSIE
  function progressie() {
    const v = vanaf(), alle = trs(), m = mets();
    let h = periodeChips() + `<div class="seg" id="pm">${[['oef', 'Oefening'], ['spier', 'Spieren'], ['type', 'Types'], ['week', 'Weken'], ['pr', 'Records']].map(([k, n]) => `<button type="button" data-m="${k}" class="${progModus === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (!alle.length) h += '<div class="empty"><b>Nog niets te tonen</b>Na je eerste trainingen zie je hier per oefening, spiergroep, type en week hoe je vooruitgaat.</div>';
    else if (progModus === 'oef') {
      const p = F.alleProgressie(alle, m, v);
      const meer = p.filter(x => x.n > 1), een = p.filter(x => x.n === 1);
      const rec = F.records(alle, m).huidig.oef;
      h += `<div class="card">${meer.length ? meer.map(progRij).join('') : '<div class="leeg">Doe een oefening minstens twee keer (volledige ROM) om groei te zien.</div>'}</div>`;
      if (een.length) h += `<div class="mh">Eén keer gedaan in deze periode</div><div class="card">${een.map(x => `<div class="prog" data-oef="${esc(x.naam)}"><div class="g"><b>${esc(x.naam)}</b><small>e1RM ${F.fmt(x.e1.naar, 1)} kg</small></div></div>`).join('')}</div>`;
      const nietVol = F.oefeningen(alle).filter(o => !rec[F.sleutel(o.naam)]);
      if (nietVol.length) h += `<div class="mh">Alleen met gedeeltelijke of aangepaste ROM</div><div class="card">${nietVol.map(o => `<div class="prog" data-oef="${esc(o.naam)}"><div class="g"><b>${esc(o.naam)}</b><small>telt niet voor progressie; historie bekijken</small></div></div>`).join('')}</div>`;
    } else if (progModus === 'spier') h += spierProgressie(v);
    else if (progModus === 'type') {
      const ty = F.perType(alle, m, v);
      h += ty.map((x, i) => `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font:800 17px var(--f-display)">${esc(x.naam)}</b><span class="muted small">${x.n}×</span> ${pctHtml(x.pct)}</div>
        ${lijn([{ naam: 'Volume', kleur: KLEUR[i % KLEUR.length], punten: x.punten.map(p => ({ x: p.t, y: p.ton, t: datum(p.t) + ': ' + F.fmt(p.ton, 0) + ' kg · ' + p.sets + ' sets' + (p.duur ? ' · ' + minuten(p.duur) : '') })) }], { suffix: '', h: 150, titel: 'Volume ' + x.naam })}</div>`).join('') || '<div class="leeg">Geen trainingen in deze periode.</div>';
    } else if (progModus === 'week') h += weekProgressie(v);
    else h += recordsLijst();
    main.innerHTML = h;
    main.oninput = null; main.onclick = null;
    $('#pm').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { progModus = b.dataset.m; render(); } };
    const ss = $('#spsel'); if (ss) ss.onchange = e => { D.set('fit-spier', e.target.value); render(); };
  }
  function spierProgressie(v) {
    const weken = F.perPeriode(trs(), mets(), 'week', v);
    const g = D.get('fit-spier', 'borst');
    const n = weken.length || 1;
    const rij = F.SPIEREN.map(([k, naam]) => {
      const s = weken.reduce((a, w) => { const x = w.perSpier[k]; if (x) { a.sets += x.sets; a.ind += x.ind; a.reps += x.reps; a.ton += x.ton; } a.f += w.freq[k] || 0; return a; }, { sets: 0, ind: 0, reps: 0, ton: 0, f: 0 });
      return { k, naam, sets: s.sets / n, ind: s.ind / 2 / n, reps: s.reps / n, ton: s.ton / n, f: s.f / n };
    }).filter(r => r.sets || r.ind);
    const deze = weken[weken.length - 1], vorige = weken[weken.length - 2];
    const vgl = (w, k) => w && w.perSpier[k] ? w.perSpier[k].sets + w.perSpier[k].ind / 2 : 0;
    let h = `<h2>Sets per week <small>gemiddeld, licht = indirect (½)</small></h2><div class="card">${rij.length ? hbars(rij.map(r => ({ label: r.naam, v: r.sets, ind: r.ind }))) : '<div class="leeg">Geen sets in deze periode.</div>'}</div>`;
    h += `<div class="card"><table class="tabel"><tr><th>Spiergroep</th><th class="r">Herh./wk</th><th class="r">kg/wk</th><th class="r">×/wk</th><th class="r">Sets nu / vorige wk</th></tr>${rij.map(r => `<tr><td>${esc(r.naam)}</td><td class="r">${F.fmt(r.reps, 0)}</td><td class="r">${F.fmt(r.ton, 0)}</td><td class="r">${F.fmt(r.f, 1)}</td><td class="r">${F.fmt(vgl(deze, r.k), 1)} / ${F.fmt(vgl(vorige, r.k), 1)}</td></tr>`).join('')}</table></div>`;
    h += `<h2>Per spiergroep door de tijd</h2><select class="in" id="spsel">${F.SPIEREN.map(([k, naam]) => `<option value="${k}" ${k === g ? 'selected' : ''}>${naam}</option>`).join('')}</select>`;
    h += `<div class="card">${staaf(weken.map(w => ({ label: 'wk ' + F.weekNr(new Date(w.k).getTime()), waarde: w.perSpier[g] ? w.perSpier[g].sets : 0, deel: w.perSpier[g] ? w.perSpier[g].ind / 2 : 0, t: 'Week van ' + datum(new Date(w.k).getTime(), { day: 'numeric', month: 'short' }) + ': ' + F.fmt(w.perSpier[g] ? w.perSpier[g].sets : 0) + ' sets direct, ' + F.fmt(w.perSpier[g] ? w.perSpier[g].ind / 2 : 0, 1) + ' indirect' })), { titel: 'Sets per week' })}</div>`;
    const subs = F.subsVan(g, eigenSubs()).map(([k, naam]) => ({ k, naam, sets: weken.reduce((a, w) => a + (w.perSub[k] ? w.perSub[k].sets : 0), 0) / n }));
    const zonder = rij.find(r => r.k === g);
    const subTot = subs.reduce((a, x) => a + x.sets, 0);
    h += `<div class="card"><b>Subcategorieën ${esc(SP[g])}</b> <small class="muted">sets per week</small>${subs.some(x => x.sets) ? hbars(subs.map(x => ({ label: x.naam, v: x.sets }))) + (zonder && zonder.sets - subTot > 0.05 ? `<div class="muted small" style="margin-top:6px">${F.fmt(zonder.sets - subTot, 1)} sets per week zonder subcategorie.</div>` : '') : '<div class="leeg">Nog geen oefeningen met een subcategorie. Kies er een bij de oefening (⋯), dan zie je hier welke delen je traint.</div>'}</div>`;
    const oefs = F.oefeningen(trs()).filter(o => o.spier === g);
    const prog = oefs.map(o => F.progressie(trs(), mets(), o.naam, v)).filter(p => p && p.n > 1 && p.e1.pct != null);
    h += `<div class="card"><b>Beste prestaties ${esc(SP[g])}</b>${prog.length ? prog.map(progRij).join('') : '<div class="leeg">Nog geen oefening met groei in deze periode.</div>'}</div>`;
    return h;
  }
  function weekProgressie(v) {
    const weken = F.perPeriode(trs(), mets(), 'week', v), maanden = F.perPeriode(trs(), mets(), 'maand', v);
    const lw = weken[weken.length - 1], vw = weken[weken.length - 2], lm = maanden[maanden.length - 1], vm = maanden[maanden.length - 2];
    const vgl = (a, b, f, e) => `<div class="stat"><span>${e}</span><b>${a ? F.fmt(f(a), 0) : '–'}</b><small>${b ? 'was ' + F.fmt(f(b), 0) + ' · ' : ''}${a && b ? pctHtml(F.pct(f(b), f(a)), 0) : ''}</small></div>`;
    let h = `<h2>Laatste week vs de week ervoor</h2><div class="stats">${vgl(lw, vw, w => w.ton, 'Volume (kg)')}${vgl(lw, vw, w => w.sets, 'Sets')}${vgl(lw, vw, w => w.trainingen, 'Trainingen')}</div>`;
    h += `<h2>Laatste maand vs de maand ervoor</h2><div class="stats">${vgl(lm, vm, w => w.ton, 'Volume (kg)')}${vgl(lm, vm, w => w.sets, 'Sets')}${vgl(lm, vm, w => w.trainingen, 'Trainingen')}</div>`;
    const lbl = w => 'wk ' + F.weekNr(new Date(w.k).getTime());
    h += `<h2>Volume per week</h2><div class="card">${staaf(weken.map(w => ({ label: lbl(w), waarde: Math.round(w.ton), t: 'Week van ' + datum(new Date(w.k).getTime(), { day: 'numeric', month: 'short' }) + ': ' + F.fmt(w.ton, 0) + ' kg, ' + w.sets + ' sets, ' + w.trainingen + ' trainingen' })))}</div>`;
    h += `<h2>Sets en trainingen per week</h2><div class="card">${lijn([{ naam: 'Sets', punten: weken.map(w => ({ x: new Date(w.k).getTime(), y: w.sets, t: lbl(w) + ': ' + w.sets + ' sets' })) }, { naam: 'Herhalingen ÷ 10', kleur: 'var(--c2)', punten: weken.map(w => ({ x: new Date(w.k).getTime(), y: w.reps / 10, t: lbl(w) + ': ' + w.reps + ' herhalingen' })) }], { y0: 0 })}</div>`;
    const dagen = [0, 1, 2, 3, 4, 5, 6].map(d => weken.reduce((s, w) => s + (w.dagen[d] || 0), 0));
    const mx = Math.max(...dagen) || 1;
    h += `<h2>Verdeling over de week <small>sets per dag</small></h2><div class="card"><div class="weekdag">${['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d, i) => `<div><span>${dagen[i] || ''}</span><i style="height:${dagen[i] / mx * 80}%"></i>${d}</div>`).join('')}</div></div>`;
    return h;
  }
  function recordsLijst() {
    const r = F.records(trs(), mets());
    const oef = Object.values(r.huidig.oef).sort((a, b) => a.naam.localeCompare(b.naam));
    let h = `<h2>Huidige records <small>volledige ROM</small></h2><div class="card"><table class="tabel"><tr><th>Oefening</th><th class="r">Zwaarst</th><th class="r">Echte max</th><th class="r">e1RM</th><th class="r">Volume</th></tr>${oef.map(o => `<tr data-oef="${esc(o.naam)}" style="cursor:pointer"><td>${esc(o.naam)}</td><td class="r">${kg(o.kg)}</td><td class="r">${o.max1 ? kg(o.max1) : '–'}</td><td class="r">${F.fmt(o.e1, 1)}</td><td class="r">${F.fmt(o.volOef, 0)}</td></tr>`).join('')}</table>
      <div class="muted small" style="margin-top:8px">Hoogste volume in één training: <b>${F.fmt(r.huidig.sessie || 0, 0)} kg</b> · in één week: <b>${F.fmt(r.huidig.week || 0, 0)} kg</b></div></div>`;
    const sp = Object.entries(r.huidig.spier).sort((a, b) => b[1] - a[1]);
    if (sp.length) h += `<h2>Beste per spiergroep <small>volume in één training</small></h2><div class="card">${hbars(sp.map(([g, v]) => ({ label: SP[g], v: v / 1000, suffix: ' t' })))}</div>`;
    h += `<h2>Alle verbeteringen <small>${r.events.length}</small></h2><div class="card pr-lijst">${r.events.slice().reverse().map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)} · ${datum(e.t, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>`).join('') || '<div class="leeg" style="border:0">Nog geen records verbeterd.</div>'}</div>`;
    return h;
  }

  // ---------------------------------------------------------------- één oefening
  function oefScherm(naam) {
    $('#titel').textContent = naam;
    const alle = trs(), m = mets(), v = vanaf();
    const h0 = F.historie(alle, m, naam);
    const p = F.progressie(alle, m, naam, v);
    const rec = F.records(alle, m);
    const r = rec.huidig.oef[F.sleutel(naam)];
    const ev = rec.events.filter(e => F.sleutel(e.oef || '') === F.sleutel(naam));
    const rir = rirAan();
    const punten = h0.filter(x => x.t >= v);
    const tel = punten.filter(x => x.telt);
    let h = periodeChips();
    if (p && p.n > 1) {
      const kaart = (titel, x, eenheid, dec) => `<div class="stat"><span>${titel}</span><b>${pctHtml(x.pct)}</b><small>${x.van != null ? F.fmt(x.van, dec) + ' → ' + F.fmt(x.naar, dec) + ' ' + eenheid : ''}${x.abs != null ? ' (' + absTekst(x.abs, '', dec) + ')' : ''}</small></div>`;
      h += `<div class="stats s2">${kaart('Geschatte 1RM', p.e1, 'kg', 1)}${kaart('Zwaarste gewicht', p.kg, 'kg')}
        ${p.reps ? `<div class="stat"><span>Herhalingen bij ${F.fmt(p.reps.kg)} kg</span><b>${pctHtml(p.reps.pct, 0)}</b><small>${p.reps.van} → ${p.reps.naar} (${absTekst(p.reps.abs, '', 0)})</small></div>` : '<div class="stat"><span>Herhalingen bij zelfde gewicht</span><b>–</b><small>geen gelijk gewicht in begin en eind</small></div>'}
        ${kaart('Volume per training', p.ton, 'kg', 0)}${kaart('Relatieve kracht', p.rel, '× lichaamsgewicht', 2)}
        <div class="stat"><span>Trainingen</span><b>${p.n}</b><small>${datum(p.van, { day: 'numeric', month: 'short' })} – ${datum(p.tot, { day: 'numeric', month: 'short' })}</small></div></div>
        <p class="muted small" style="margin:0">${p.n >= 6 ? 'Begin = beste van je eerste twee trainingen in deze periode, nu = beste van je laatste twee' : 'Begin = je eerste training in deze periode, nu = je laatste'}. Alleen volledige ROM.</p>`;
    } else if (!tel.length) h += `<div class="notice">${punten.length ? 'Deze oefening deed je in deze periode alleen met gedeeltelijke of aangepaste ROM: dat telt niet als krachtprogressie.' : 'Geen trainingen met deze oefening in deze periode.'}</div>`;
    if (tel.length) {
      h += `<h2>Geschatte 1RM en zwaarste gewicht</h2><div class="card">${lijn([
        { naam: 'e1RM', punten: tel.filter(x => x.e1).map(x => ({ x: x.t, y: x.e1, t: datum(x.t) + ': e1RM ' + F.fmt(x.e1, 1) + ' kg' })) },
        { naam: 'Zwaarste set', kleur: 'var(--c2)', punten: tel.map(x => ({ x: x.t, y: x.topKg, t: datum(x.t) + ': zwaarst ' + kg(x.topKg) })) }], { suffix: '' })}</div>`;
      h += `<h2>Volume per training</h2><div class="card">${staaf(tel.map(x => ({ label: datum(x.t, { day: 'numeric', month: 'numeric' }), waarde: Math.round(x.ton), t: datum(x.t) + ': ' + F.fmt(x.ton, 0) + ' kg · ' + x.sets + ' sets · ' + x.reps + ' herh.' })))}</div>`;
      if (tel.some(x => x.rel)) h += `<h2>Relatieve kracht <small>e1RM ÷ lichaamsgewicht</small></h2><div class="card">${lijn([{ naam: 'Relatief', kleur: 'var(--c3)', punten: tel.filter(x => x.rel).map(x => ({ x: x.t, y: x.rel, t: datum(x.t) + ': ' + F.fmt(x.rel, 2) + '× (' + F.fmt(x.bw, 1) + ' kg)' })) }], { suffix: '×' })}</div>`;
      if (rir) { const rr = tel.map(x => { const vals = x.oef.flatMap(o => o.sets).map(s => s.rir).filter(z => z !== '' && z != null).map(Number); return vals.length ? { x: x.t, y: F.gem(vals) } : null; }).filter(Boolean); if (rr.length) h += `<h2>RIR door de tijd <small>gemiddeld per training</small></h2><div class="card">${lijn([{ naam: 'RIR', kleur: 'var(--c4)', punten: rr.map(q => ({ x: q.x, y: q.y, t: datum(q.x) + ': gem. RIR ' + F.fmt(q.y, 1) })) }], { y0: 0 })}</div>`; }
    }
    if (r) h += `<h2>Records</h2><div class="stats"><div class="stat"><span>Zwaarst</span><b>${F.fmt(r.kg)}</b><small>kg</small></div><div class="stat"><span>Echte max</span><b>${r.max1 ? F.fmt(r.max1) : '–'}</b><small>${r.max1 ? 'kg × 1' : 'nog geen set van 1'}</small></div><div class="stat"><span>e1RM</span><b>${F.fmt(r.e1, 1)}</b><small>kg</small></div>
      <div class="stat"><span>Volume</span><b>${F.fmt(r.volOef, 0)}</b><small>kg in één training</small></div><div class="stat"><span>Meeste herh.</span><b>${r.repsSet || '–'}</b><small>in één set · ${r.repsOef || 0} per training</small></div><div class="stat"><span>Per kilo</span><b>${r.rel ? F.fmt(r.rel, 2) + '×' : '–'}</b><small>e1RM ÷ lichaamsgewicht</small></div></div>
      ${r.sec ? `<div class="card"><b>Langste tijd: ${F.tijdTekst(r.sec)}</b>${Object.keys(r.secs || {}).length > 1 ? `<div class="sets-ro">${Object.entries(r.secs).sort((a, b) => +b[0] - +a[0]).map(([k, n]) => `<span>${+k ? F.fmt(+k) + ' kg · ' : ''}${F.tijdTekst(n)}</span>`).join('')}</div>` : ''}</div>` : ''}
      <div class="card"><b>Meeste herhalingen per gewicht</b><div class="sets-ro">${Object.entries(r.reps).sort((a, b) => +b[0] - +a[0]).map(([k, n]) => `<span>${F.fmt(+k)} kg × ${n}</span>`).join('')}</div></div>
      ${ev.length ? `<div class="card pr-lijst">${ev.slice().reverse().map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)} · ${datum(e.t)}</small></div>`).join('')}</div>` : ''}`;
    h += `<h2>Volledige historie <small>${h0.length}×</small></h2><div class="list">${h0.slice().reverse().map(x => `<div class="oef" data-detail="${x.id}" style="cursor:pointer"><div class="kop"><b style="font-size:15px">${datum(x.t, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(x.training)}</b>${x.telt ? '' : `<span class="ok-badge">${x.rom} ROM</span>`}</div>
      <div class="sets-ro">${x.oef.flatMap(o => o.sets.filter(F.geldigeSet).map(s => `<span>${setTekst(o, s, F.last(o, s.kg, x.bw))}${rir && s.rir !== '' && s.rir != null ? ' <small>RIR ' + s.rir + '</small>' : ''}${techPills(s).length ? ' <small>' + esc(techPills(s).join(' · ')) + '</small>' : ''}</span>`)).join('')}</div>
      <div class="vb" style="margin-top:5px">${x.e1 ? 'e1RM ' + F.fmt(x.e1, 1) + ' kg · ' : ''}${F.fmt(x.ton, 0)} kg volume${x.oef[0].romNote ? ' · ' + esc(x.oef[0].romNote) : ''}${x.oef[0].notitie ? ' · 📝 ' + esc(x.oef[0].notitie) : ''}</div></div>`).join('')}</div>`;
    main.innerHTML = h;
    main.oninput = null; main.onclick = null;
  }

  // ================================================================= LICHAAM
  function lichaam() {
    const m = F.metingenOp(mets()), v = vanaf();
    const inP = m.filter(x => x.datum >= v);
    const wk = F.gewichtGemiddelden(inP, 'week'), mnd = F.gewichtGemiddelden(inP, 'maand');
    const laatst = m[m.length - 1];
    let h = `<div class="card acc"><b>Gewicht invoeren</b>
      <div class="grid2" style="margin-top:10px"><label class="f">Kilogram<input class="in" id="lkg" inputmode="decimal" placeholder="${laatst ? inv(laatst.kg) : 'bv. 82,4'}"></label><label class="f">Wanneer<input class="in" type="datetime-local" id="ldt" value="${dtLocal(nu())}"></label></div>
      <details style="margin-top:10px"><summary class="muted" style="cursor:pointer;font-weight:700">Omvang meten (optioneel, cm)</summary><div class="grid2" style="margin-top:10px">${[['taille', 'Taille'], ['borst', 'Borst'], ['arm', 'Arm'], ['been', 'Been'], ['heup', 'Heup']].map(([k, n]) => `<label class="f">${n}<input class="in" data-om="${k}" inputmode="decimal"></label>`).join('')}</div></details>
      <button class="btn wide" type="button" id="lsave" style="margin-top:12px">Opslaan</button></div>`;
    h += periodeChips();
    if (!m.length) h += '<div class="empty"><b>Nog geen metingen</b>Vul hierboven je gewicht in, of bij een training onder Vóór de training.</div>';
    else {
      const bwP = inP.length > 1 ? F.pct(inP[0].kg, inP[inP.length - 1].kg) : null;
      const w7 = m.filter(x => x.datum > nu() - 7 * F.DAG);
      h += `<div class="stats"><div class="stat"><span>Nu</span><b>${F.fmt(laatst.kg, 1)}</b><small>${datum(laatst.datum, { day: 'numeric', month: 'short' })}</small></div>
        <div class="stat"><span>Gem. 7 dagen</span><b>${w7.length ? F.fmt(F.gem(w7.map(x => x.kg)), 1) : '–'}</b><small>${w7.length} meting${w7.length === 1 ? '' : 'en'}</small></div>
        <div class="stat"><span>Periode</span><b>${pctHtml(bwP)}</b><small>${inP.length > 1 ? absTekst(inP[inP.length - 1].kg - inP[0].kg, 'kg', 1) : ''}</small></div></div>`;
      h += `<h2>Gewicht <small>stip = dagmeting, lijn = weekgemiddelde</small></h2><div class="card">${lijn([
        { naam: 'Dagmeting', kleur: 'var(--muted)', lijn: false, r: 3, punten: inP.map(x => ({ x: x.datum, y: x.kg, t: datum(x.datum) + ' ' + tijd(x.datum) + ': ' + F.fmt(x.kg, 1) + ' kg' })) },
        { naam: 'Weekgemiddelde', punten: wk.map(w => ({ x: w.t, y: w.kg, t: 'Week ' + F.weekNr(new Date(w.k).getTime()) + ': gem. ' + F.fmt(w.kg, 1) + ' kg (' + w.n + '×, ' + F.fmt(w.min, 1) + '–' + F.fmt(w.max, 1) + ')' })) }], { suffix: '', titel: 'Gewicht' })}</div>`;
      h += `<div class="card"><table class="tabel"><tr><th>Week</th><th class="r">Gem.</th><th class="r">Schommeling</th><th class="r">Verschil</th></tr>${wk.slice(-8).reverse().map((w, i, a) => `<tr><td>wk ${F.weekNr(new Date(w.k).getTime())} <span class="muted small">${datum(new Date(w.k).getTime(), { day: 'numeric', month: 'short' })}</span></td><td class="r"><b>${F.fmt(w.kg, 1)}</b></td><td class="r">${F.fmt(w.min, 1)}–${F.fmt(w.max, 1)}</td><td class="r">${a[i + 1] ? absTekst(w.kg - a[i + 1].kg, '', 1) : ''}</td></tr>`).join('')}</table></div>`;
      if (mnd.length > 1) h += `<div class="card"><table class="tabel"><tr><th>Maand</th><th class="r">Gemiddeld</th><th class="r">Metingen</th></tr>${mnd.slice().reverse().map(x => `<tr><td>${datum(new Date(x.k + '-01').getTime(), { month: 'long', year: 'numeric' })}</td><td class="r"><b>${F.fmt(x.kg, 1)}</b></td><td class="r">${x.n}</td></tr>`).join('')}</table></div>`;
      // kracht tegen gewicht
      const top = F.oefeningen(trs()).find(o => F.progressie(trs(), mets(), o.naam, v) && F.progressie(trs(), mets(), o.naam, v).n > 1);
      if (top && inP.length > 1) {
        const p = F.progressie(trs(), mets(), top.naam, v), b0 = inP[0].kg, e0 = p.punten.find(x => x.e1).e1;
        h += `<h2>Kracht tegenover gewicht <small>% sinds begin periode</small></h2><div class="card">${lijn([
          { naam: 'Lichaamsgewicht', kleur: 'var(--c2)', punten: inP.map(x => ({ x: x.datum, y: (x.kg / b0 - 1) * 100, t: datum(x.datum) + ': ' + F.pctTekst((x.kg / b0 - 1) * 100) + ' gewicht' })) },
          { naam: 'e1RM ' + top.naam, punten: p.punten.filter(x => x.e1).map(x => ({ x: x.t, y: (x.e1 / e0 - 1) * 100, t: datum(x.t) + ': ' + F.pctTekst((x.e1 / e0 - 1) * 100) + ' e1RM' })) }], { suffix: '%' })}</div>`;
      }
      const rel = F.alleProgressie(trs(), mets(), 0).filter(p => p.rel.naar).slice(0, 8);
      if (rel.length) h += `<h2>Relatieve kracht nu <small>e1RM ÷ lichaamsgewicht</small></h2><div class="card">${hbars(rel.map(p => ({ label: p.naam, v: p.rel.naar, suffix: '×' })))}</div>`;
      const om = m.filter(x => ['taille', 'borst', 'arm', 'been', 'heup'].some(k => F.num(x[k]) > 0));
      if (om.length) {
        const ks = [['taille', 'Taille'], ['borst', 'Borst'], ['arm', 'Arm'], ['been', 'Been'], ['heup', 'Heup']].filter(([k]) => om.some(x => F.num(x[k]) > 0));
        h += `<h2>Omvang <small>cm</small></h2><div class="card">${lijn(ks.map(([k, n], i) => ({ naam: n, kleur: KLEUR[i % KLEUR.length], punten: om.filter(x => F.num(x[k]) > 0 && x.datum >= v).map(x => ({ x: x.datum, y: F.num(x[k]), t: datum(x.datum) + ': ' + n.toLowerCase() + ' ' + F.fmt(F.num(x[k]), 1) + ' cm' })) })), { legenda: true })}</div>`;
      }
      h += `<h2>Alle metingen</h2><div class="card"><table class="tabel">${m.slice().reverse().slice(0, 60).map(x => `<tr><td>${datum(x.datum)} <span class="muted small">${tijd(x.datum)}</span>${x.training ? ' <span class="muted small">· training</span>' : ''}</td><td class="r"><b>${F.fmt(x.kg, 1)} kg</b>${['taille', 'borst', 'arm', 'been', 'heup'].filter(k => F.num(x[k])).map(k => `<br><small class="muted">${k} ${F.fmt(F.num(x[k]), 1)}</small>`).join('')}</td><td class="r"><button class="ib2" type="button" data-mweg="${x.id}" aria-label="Verwijderen">${icon('trash')}</button></td></tr>`).join('')}</table></div>`;
    }
    main.innerHTML = h;
    main.oninput = null;
    main.onclick = async e => {
      const w = e.target.closest('[data-mweg]');
      if (w && await confirm('Deze meting verwijderen?', 'Verwijderen', true)) { DB.del('metingen', w.dataset.mweg); }
    };
    $('#lsave').onclick = () => {
      const k = F.num($('#lkg').value), t = new Date($('#ldt').value).getTime();
      const om = {}; $$('[data-om]').forEach(i => { const x = F.num(i.value); if (x > 0) om[i.dataset.om] = Math.round(x * 10) / 10; });
      if (!(k > 20 && k < 400)) return toast('Vul je gewicht in kilogram in, bv. 82,4');
      DB.put('metingen', uid(), Object.assign({ datum: isFinite(t) ? t : nu(), kg: Math.round(k * 10) / 10 }, om));
      toast('Opgeslagen');
    };
  }

  // ================================================================= INZICHTEN (verbanden, herstel, spierpijn)
  function inzichten() {
    const v = vanaf(), alle = trs(), dg = dagen();
    let h = tipsKaart(true) + periodeChips();
    const vb = F.verbanden(alle, mets(), v, dg);
    if (!vb.length) h += '<div class="empty"><b>Nog geen inzichten</b>Na je eerste training verschijnen hier verbanden tussen kracht, volume, gewicht, vermoeidheid en spierpijn.</div>';
    h += vb.map(x => `<div class="card inz"><b>${esc(x.titel)}</b>${esc(x.tekst)}<small>Samenhang in jouw gegevens, geen oorzaak-gevolg. ${x.n ? 'Op basis van ' + x.n + ' gegeven' + (x.n === 1 ? '' : 's') + '.' : ''}</small></div>`).join('');
    const hs = F.herstel(alle, dg);
    const d1 = x => x != null ? F.fmt(x, 1) + ' d' : '–';
    h += `<h2>Herstel per spiergroep</h2><div class="card"><table class="tabel"><tr><th>Spiergroep</th><th class="r">Laatst</th><th class="r">Niet moe</th><th class="r">Gemiddeld</th><th class="r">Erg moe</th></tr>${hs.filter(x => x.laatst).map(x => `<tr><td>${esc(x.naam)}</td><td class="r">${Math.floor((nu() - x.laatst) / F.DAG)} d</td><td class="r">${d1(x.uitgerust)}</td><td class="r">${d1(x.gemiddeld)}</td><td class="r">${d1(x.moe)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Nog geen spiergroep getraind.</td></tr>'}</table>
      <div class="muted small" style="margin-top:8px">Gemiddeld aantal dagen sinds de vorige training van die spiergroep, op de dagen dat je bij de dagcheck geen, gemiddelde of veel vermoeidheid invulde.</div></div>`;
    const g = D.get('fit-pijn', 'borst');
    const pr = F.pijnReeks(alle, g, v, dg);
    const tip = (p, w, soort) => datum(p.t) + ': ' + F.STAND[w] + ' ' + soort;
    h += `<h2>Spierpijn en vermoeidheid door de tijd</h2><select class="in" id="pg">${F.SPIEREN.map(([k, n]) => `<option value="${k}" ${k === g ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div class="card">${lijn([{ naam: 'Spierpijn', punten: pr.filter(p => p.pijn != null).map(p => ({ x: p.t, y: p.pijn, t: tip(p, p.pijn, 'spierpijn') })) }, { naam: 'Vermoeidheid', kleur: 'var(--c2)', streep: true, punten: pr.filter(p => p.moe != null).map(p => ({ x: p.t, y: p.moe, t: tip(p, p.moe, 'vermoeid') })) }], { y0: 0, legenda: true, leeg: 'Nog niets ingevuld voor ' + SP[g].toLowerCase() + '. Vul dagelijks de dagcheck in.' })}
      <div class="muted small">0 = geen, 1 = gemiddeld, 2 = veel</div></div>`;
    const hx = hs.find(x => x.spier === g);
    if (hx && hx.pijn.length) h += `<div class="card"><b>Spierpijn tegen dagen rust</b>${lijn([{ naam: 'Spierpijn', kleur: 'var(--c3)', lijn: false, punten: hx.pijn.map(p => ({ x: p.t, y: p.pijn, t: p.dagen + ' dagen na de vorige training: ' + F.STAND[p.pijn] })) }], { y0: 0 })}</div>`;
    const st = F.dagStaten(alle, dg), ks = Object.keys(st).sort().reverse().slice(0, 14);
    h += `<h2>Dagchecks <small>laatste 14</small></h2><button class="btn q wide" type="button" data-scherm="dag" data-id="${vandaag()}">🩺 Dagcheck van vandaag${DB.get('dagen', vandaag()) ? ' (ingevuld)' : ''}</button>
      <div class="card">${ks.length ? `<table class="tabel">${ks.map(k => { const x = st[k]; return `<tr data-scherm="dag" data-id="${k}" style="cursor:pointer"><td>${datum(F.dagMs(k))}${x.oud ? '<br><span class="muted small">uit training</span>' : ''}</td><td>${x.alg != null ? `<span class="pill ${x.alg === 2 ? 'warn' : x.alg === 1 ? '' : 'acc'}">${F.STAND[x.alg]} vermoeid</span> ` : ''}${F.SPIEREN.map(([gg, n]) => { const p = F.groepStand(x.pijn, gg), m2 = F.groepStand(x.moe, gg); return p || m2 ? `<span class="pill ${Math.max(p || 0, m2 || 0) === 2 ? 'warn' : ''}">${esc(n)}${p ? ' pijn ' + F.STAND[p] : ''}${m2 ? ' moe ' + F.STAND[m2] : ''}</span>` : ''; }).join(' ')}</td></tr>`; }).join('')}</table>` : '<div class="leeg">Nog geen dagchecks. Vul elke dag in waar je spierpijn hebt en hoe vermoeid je bent, ook op rustdagen.</div>'}</div>`;
    main.innerHTML = h;
    main.oninput = null; main.onclick = null;
    $('#pg').onchange = e => { D.set('fit-pijn', e.target.value); render(); };
  }

  // ================================================================= INSTELLINGEN
  function instellingen() {
    const s = DB.status;
    const sh = sheet('Fitness-instellingen', `
      <div class="toggle"><span class="grow"><b>RIR invullen</b><br><small class="muted">Herhalingen over per set. Uit = elke set tot technisch falen (RIR 0).</small></span><button type="button" class="sw ${rirAan() ? 'on' : ''}" id="srir" aria-label="RIR"></button></div>
      <div class="toggle"><span class="grow"><b>Tips over je schema</b><br><small class="muted">Frequentie, sets per spiergroep, rust en balans.</small></span><button type="button" class="sw ${instel().tipsSchema ? 'on' : ''}" data-zet="tipsSchema" aria-label="Tips over je schema"></button></div>
      <div class="toggle"><span class="grow"><b>Tips over progressie</b><br><small class="muted">Stilstand, daling en wanneer je het gewicht kunt verhogen.</small></span><button type="button" class="sw ${instel().tipsProg ? 'on' : ''}" data-zet="tipsProg" aria-label="Tips over progressie"></button></div>
      <div class="toggle"><span class="grow"><b>Medailles delen met je Samen-groepen</b><br><small class="muted">Wie in je groepen zit, ziet welke medaille je haalde.</small></span><button type="button" class="sw ${instel().delenMed ? 'on' : ''}" data-zet="delenMed" aria-label="Medailles delen"></button></div>
      <div class="toggle"><span class="grow"><b>Krachtcijfers delen met je Samen-groepen</b><br><small class="muted">Voor de ranglijst bij Hoe sterk ben je? (bankdrukken, squat, deadlift …).</small></span><button type="button" class="sw ${instel().delenKracht ? 'on' : ''}" data-zet="delenKracht" aria-label="Krachtcijfers delen"></button></div>
      <label class="f">Geslacht <small class="muted">(voor de vergelijking met krachtstandaarden)</small><div class="seg" id="sgs">${[['man', 'Man'], ['vrouw', 'Vrouw']].map(([k, n]) => `<button type="button" data-gs="${k}" class="${instel().geslacht === k ? 'on' : ''}">${n}</button>`).join('')}</div></label>
      <button class="btn q wide" type="button" id="ssubs">Eigen subcategorieën</button>
      <label class="f">Weergave<div class="seg" id="sth">${[['auto', 'Automatisch'], ['donker', 'Donker'], ['licht', 'Licht']].map(([k, n]) => `<button type="button" data-t="${k}" class="${thema() === k ? 'on' : ''}">${n}</button>`).join('')}</div></label>
      <button class="btn q wide" type="button" id="sxls">${icon('download')}Exporteren naar Excel</button>
      <button class="btn q wide" type="button" id="simp">📋 Logboek plakken (importeren)</button>
      <div class="card"><b>Jouw fitnesscode</b><p class="muted small" style="margin:4px 0 10px">Dit is je account. Alles staat versleuteld in je eigen database (Firebase); met deze code zie je hetzelfde in de webversie op je iPhone of laptop, of op een nieuwe telefoon. Deel hem met niemand.</p>
        <div class="codebox">${esc(DB.prettyCode(DB.code))}</div>
        <div class="btns"><button class="btn q" type="button" id="scopy">${icon('copy')}Kopiëren</button><button class="btn q" type="button" id="skoppel">Andere code</button></div>
        <div class="muted small" style="margin-top:8px">Opslag: ${s.status === 'live' ? '✅ verbonden' : s.status === 'offline' ? '📴 geen internet' : esc(s.msg || 'verbinden…')}${s.wacht ? ' · ' + s.wacht + ' wijziging(en) wachten' : ''}${s.lastSync ? ' · laatst ' + tijd(s.lastSync) : ''}</div></div>
      <details class="card"><summary>Hoe rekent de app?</summary><div class="small" style="line-height:1.55;margin-top:8px">
        <p><b>Geschatte 1RM</b> met de formule van Wathan (in vergelijkend onderzoek een van de nauwkeurigste): 1RM = gewicht × 100 ÷ (48,8 + 53,8 × e<sup>−0,075 × herhalingen</sup>). Met RIR aan tellen de herhalingen over mee. Alleen sets tot 12 herhalingen; 1 herhaling = het gewicht zelf.</p>
        <p><b>ROM:</b> alleen volledige ROM telt voor records, 1RM en progressie. Gedeeltelijke en aangepaste ROM zie je in de historie en tellen mee in je volume.</p>
        <p><b>Volume</b> = gewicht × herhalingen (drop-set-stappen tellen mee). Cheat en half reps tellen niet. Een indirect getrainde spiergroep krijgt een halve set. Sets op tijd (bv. plank) tellen als set, niet in volume of 1RM; daar is het record de langste tijd.</p>
        <p><b>Progressie:</b> begin = beste van je eerste training in de periode (vanaf 6 trainingen: de eerste twee), nu = beste van je laatste. Records: je eerste keer is de beginstand.</p>
        <p><b>Verbanden</b> zijn samenhang in jouw gegevens, geen oorzaak. Ze verschijnen vanaf het eerste datapunt, met het aantal erbij.</p>
        <p><b>Dagcheck:</b> één keer per dag, ook op rustdagen: spierpijn en vermoeidheid per spiergroep of subcategorie (geen, gemiddeld, veel). Meerdere sessies op één dag tellen als één training.</p>
        <p><b>Tips</b> volgen het gangbare onderzoek: per spiergroep ongeveer 2× per week en ±10–20 harde sets per week. Het blijven tips: jij beslist.</p>
        <p><b>Vergelijken:</b> krachtstandaarden van Strength Level (miljoenen gelogde lifts), per geslacht en lichaamsgewicht. 'Normale mens' = hun niveau Beginner (ongeveer iemand die niet traint maar de oefening goed kan doen), 'sporter' = de middelste van de mensen die trainen.</p></div></details>`,
    [{ label: 'Sluiten', value: null, kind: 'q' }]);
    sh.el.addEventListener('click', async e => {
      if (e.target.closest('#srir')) { const on = !rirAan(); DB.put('instel', 'cfg', Object.assign({}, instel(), { rir: on })); e.target.closest('#srir').classList.toggle('on', on); bezigId = null; render(); return; }
      const z = e.target.closest('[data-zet]'); if (z) { const k = z.dataset.zet, on = !instel()[k]; zetInstel({ [k]: on }); z.classList.toggle('on', on); if (k === 'delenKracht') { D.set('fit-kracht-gedeeld', ''); krachtDelen(true); } render(); return; }
      const gs = e.target.closest('[data-gs]'); if (gs) { zetInstel({ geslacht: gs.dataset.gs }); $$('#sgs [data-gs]', sh.el).forEach(b => b.classList.toggle('on', b === gs)); render(); return; }
      if (e.target.closest('#ssubs')) { sh.close(null); return eigenSubsSheet(); }
      const t = e.target.closest('[data-t]'); if (t) { zetThema(t.dataset.t); $$('#sth [data-t]', sh.el).forEach(b => b.classList.toggle('on', b === t)); return; }
      if (e.target.closest('#scopy')) { try { await navigator.clipboard.writeText(DB.prettyCode(DB.code)); toast('Code gekopieerd'); } catch (x) { toast('Houd de code ingedrukt om te kopiëren'); } return; }
      if (e.target.closest('#sxls')) { sh.close(null); return exporteer(); }
      if (e.target.closest('#simp')) { sh.close(null); return importeer(); }
      if (e.target.closest('#skoppel')) { sh.close(null); return andereCode(); }
    });
  }
  async function andereCode() {
    const r = await sheet('Code van een ander apparaat', `<p class="muted" style="margin:0">Plak de fitnesscode van je telefoon (Fitness › tandwiel). Daarna zie je hier dezelfde trainingen. Wat op dit apparaat stond onder de huidige code blijft in Firebase bewaard bij die code.</p><input class="in" name="code" placeholder="ABCD-EFGH-JKLM-NPQR" autocomplete="off" autocapitalize="characters"><p class="muted small" style="margin:0">Huidige code: ${esc(DB.prettyCode(DB.code))}</p>`,
      [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Koppelen', value: 'ok' }], { focus: true }).done;
    if (r.value !== 'ok') return;
    try { toast('Bezig…', 8000); const n = await DB.koppel(r.form.code); toast(n + ' training' + (n === 1 ? '' : 'en') + ' gevonden'); bezigId = null; render(); }
    catch (e) {
      if (e.leeg && await confirm('Bij deze code staat nog niets. Toch deze code gebruiken (bv. om opnieuw te beginnen)?', 'Gebruiken')) { await DB.koppel(r.form.code, { leegMag: true }); render(); }
      else if (!e.leeg) toast(e.message, 4000);
    }
  }
  // Logboek uit je notities plakken (idee van Robin): eerst laten zien wat er herkend is, pas daarna bewaren.
  async function importeer(vorige) {
    const FI = window.FitImport; if (!FI) return toast('Importeren is er nog niet');
    const r1 = await sheet('Logboek plakken', `<p class="muted small" style="margin:0">Plak je trainingen uit je notities. Per oefening een regel met de naam, daaronder per keer een regel als <b>4/10 91,4: 7x91,3 - 6x91,3 - 13x71,3</b> (datum, je gewicht of ?, dan herhalingen x kg). Een kopje "Day 1" wordt de naam van de training, "dropset 5x50" hoort bij de set ervoor. Na een kopje <b>Measurements</b> lezen we metingen: een datum op een eigen regel, daaronder Weight, Waist, Chest, Arm, Thigh of Hip.</p>
      <textarea class="in" name="tekst" rows="10" placeholder="Day 1&#10;Incline bench&#10;4/10 91,4: 7x91,3 - 6x91,3&#10;11/10 ?: 8x91,3 - 6x91,3">${esc(vorige || '')}</textarea>
      <p class="muted small" style="margin:0">Je ziet eerst wat er herkend is. Dagen waarop je al een training hebt, worden overgeslagen.</p>`,
      [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Lezen', value: 'ok' }], { focus: true }).done;
    if (!r1 || r1.value !== 'ok') return;
    const tekst = String(r1.form.tekst || '');
    const g = FI.lees(tekst, { nu: nu() });
    if (!g.trainingen.length && !g.metingen.length) { toast('Daar herkende ik niets in. Staat er een datum als 4/10 en sets als 7x91,3?', 4500); return importeer(tekst); }
    const proef = FI.maakKlaar(g, { Fit: F, bestaand: trs(), metBestaand: mets() });
    const sets = proef.trainingen.reduce((a, x) => a + x.t.oefeningen.reduce((b, o) => b + o.sets.length, 0), 0);
    const namen = Object.entries(g.namen).sort((a, b) => b[1] - a[1]);
    const dj = { day: 'numeric', month: 'short', year: 'numeric' }, van = g.trainingen.length ? datum(F.dagMs(g.trainingen[0].dag), dj) + ' t/m ' + datum(F.dagMs(g.trainingen[g.trainingen.length - 1].dag), dj) : '';
    const r2 = await sheet('Wat er herkend is', `
      <div class="card" style="margin:0"><b>${proef.trainingen.length} training${proef.trainingen.length === 1 ? '' : 'en'}</b>${van ? ' · ' + esc(van) : ''} · ${sets} sets<br><b>${proef.metingen.length} meting${proef.metingen.length === 1 ? '' : 'en'}</b> (gewicht${proef.metingen.some(x => Object.keys(x.m).length > 2) ? ' en omvang' : ''})
        ${proef.dubbel.length ? `<br><span class="muted small">${proef.dubbel.length} dag(en) overgeslagen: daar heb je al een training.</span>` : ''}
        ${proef.zonderKg.length ? `<br><span class="muted small">${proef.zonderKg.length} meting(en) zonder gewicht overgeslagen (Fitness rekent met je gewicht).</span>` : ''}</div>
      ${namen.length ? `<p class="muted small" style="margin:10px 0 4px">Oefeningen: pas een naam aan als dat nodig is (bv. "Singles" → "Preacher curl single"). Twee keer dezelfde naam wordt één oefening.</p>
      <div class="list">${namen.map(([n, k], i) => `<label class="f" style="margin:0"><span class="muted small">${esc(n)} · ${k}×</span><input class="in" name="n${i}" value="${esc(n)}" autocomplete="off"></label>`).join('')}</div>` : ''}
      ${g.overgeslagen.length ? `<details class="card" style="margin-top:10px"><summary>Niet ingelezen (${g.overgeslagen.length} regels)</summary><div class="small muted" style="margin-top:6px;line-height:1.5;white-space:pre-wrap">${esc(g.overgeslagen.slice(0, 300).join('\n'))}${g.overgeslagen.length > 300 ? '\n…' : ''}</div></details>` : ''}`,
      [{ label: 'Terug', value: 'terug', kind: 'q' }, { label: 'Importeren', value: 'ok' }]).done;
    if (r2 && r2.value === 'terug') return importeer(tekst);
    if (!r2 || r2.value !== 'ok') return;
    const hernoem = {};
    namen.forEach(([n], i) => { const v = String((r2.form || {})['n' + i] || '').trim(); if (v && v !== n) hernoem[n] = v.slice(0, 50); });
    const k = FI.maakKlaar(g, { Fit: F, uid, hernoem, bestaand: trs(), metBestaand: mets() });
    k.trainingen.forEach(x => DB.put('trainingen', x.id, x.t));
    k.metingen.forEach(x => DB.put('metingen', x.id, x.m));
    toast(k.trainingen.length + ' training' + (k.trainingen.length === 1 ? '' : 'en') + ' en ' + k.metingen.length + ' meting' + (k.metingen.length === 1 ? '' : 'en') + ' geïmporteerd', 4000);
    render();
  }
  async function exporteer() {
    if (!trs().length && !mets().length) return toast('Nog niets om te exporteren');
    try {
      const bladen = F.exportRijen(trs(), mets(), rirAan(), dagen());
      const bew = medBewaard(), med = [['Medaille', 'Soort', 'Wat', 'Behaald op']];
      FM.medailles(trs(), mets(), dagen(), { koppel: instel().koppel }).filter(m => m.heb).forEach(m => med.push([m.e + ' ' + m.naam, FM.SOORTEN[m.soort], m.uitleg, bew[m.id] ? new Date(bew[m.id]) : '']));
      bladen.push({ naam: 'Medailles', rijen: med });
      const u8 = XLSXW.maak(bladen);
      let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
      const st = await D.saveAs('Fitness ' + F.dagKey(nu()) + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', btoa(s));
      if (st === 'ok') toast('Excel-bestand bewaard');
      else if (st === 'error') toast('Bewaren lukte niet', 4000);
    } catch (e) { toast('Exporteren lukte niet: ' + (e.message || e), 4000); }
  }

  // ================================================================= UPDATE 2: dagcheck, tips, medailles, vergelijken
  /** 'Borst (veel), Lats (gemiddeld)' uit een plek-kaart {plek:0..2}; plekken met 'geen' worden weggelaten. */
  function plekkenTekst(map) {
    const l = Object.entries(map || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => (k.includes('.') ? F.subNaam(k, eigenSubs()) : SP[k] || k) + ' (' + F.STAND[v] + ')');
    return l.length ? l.join(', ') : 'nergens';
  }
  function dagKaart(d) {
    const vd = vandaag(), echt = DB.get('dagen', vd);
    let sub = 'Waar heb je spierpijn, hoe vermoeid ben je? Ook op rustdagen.';
    if (echt) sub = [echt.alg != null ? 'Algemeen ' + F.STAND[echt.alg] + ' vermoeid' : '', Object.keys(echt.pijn || {}).length ? 'spierpijn: ' + plekkenTekst(echt.pijn) : '', Object.keys(echt.moe || {}).length ? 'moe: ' + plekkenTekst(echt.moe) : ''].filter(Boolean).join(' · ') || 'Niets aan de hand';
    return `<h2>Dagcheck <small>${echt ? 'vandaag ingevuld' : 'nog niet ingevuld'}</small></h2>
      <button class="row ${echt ? '' : 'accrow'}" type="button" data-scherm="dag" data-id="${vd}"><span class="ico">🩺</span><span class="grow"><b>${echt ? 'Dagcheck van vandaag' : 'Dagcheck invullen'}</b><span class="sub">${esc(sub)}</span></span></button>
      ${!echt && d && !d.vandaag ? `<div class="muted small" style="margin:4px 4px 0">Laatste: ${datum(F.dagMs(d.datum))}${d.pijn.length ? ' · spierpijn ' + esc(d.pijn.map(x => x.naam).join(', ')) : ''}</div>` : ''}`;
  }
  const tipsOpties = () => ({ schema: instel().tipsSchema !== false, prog: instel().tipsProg !== false, nu: nu() });
  function tipsKaart(groot) {
    const o = tipsOpties();
    if (!o.schema && !o.prog) return '';
    const t = FM.tips(trs(), mets(), dagen(), o);
    if (!t.length) return groot ? '' : '';
    const n = groot ? 3 : 2;
    return `<h2>Tips <small>${t.length}</small></h2><div class="card tips">${t.slice(0, n).map(x => `<div class="tip-r e${x.ernst}"><span>${x.e}</span><div><b>${esc(x.titel)}</b>${esc(x.tekst)}</div></div>`).join('')}
      ${t.length > n || groot ? `<button class="btn q wide" type="button" data-scherm="tips" data-id="1" style="margin-top:8px">Alle tips${t.length > n ? ' (' + t.length + ')' : ''} en instellingen</button>` : ''}</div>`;
  }
  function tipsScherm() {
    $('#titel').textContent = 'Tips';
    const o = tipsOpties();
    const t = FM.tips(trs(), mets(), dagen(), Object.assign({}, o, { schema: true, prog: true }));
    const blok = (soort, titel, aan, sleutel) => {
      const l = t.filter(x => x.soort === soort);
      return `<div class="toggle" style="margin-top:14px"><span class="grow"><b>${titel}</b></span><button type="button" class="sw ${aan ? 'on' : ''}" data-zet="${sleutel}" aria-label="${titel}"></button></div>
        ${aan ? (l.length ? `<div class="card tips">${l.map(x => `<div class="tip-r e${x.ernst}"><span>${x.e}</span><div><b>${esc(x.titel)}</b>${esc(x.tekst)}</div></div>`).join('')}</div>` : '<div class="leeg">Geen tips: hier ziet het er goed uit.</div>') : '<div class="muted small">Uitgezet.</div>'}`;
    };
    main.innerHTML = `<p class="muted" style="margin:0">Tips uit je eigen trainingen, op basis van het gangbare onderzoek naar spiergroei en herstel. Het blijven tips: jij beslist.</p>
      ${blok('schema', 'Over je schema: frequentie, sets, rust en balans', o.schema, 'tipsSchema')}
      ${blok('prog', 'Over progressie: stilstand, daling en gewicht verhogen', o.prog, 'tipsProg')}
      <details class="card" style="margin-top:14px"><summary>Waar komen de tips vandaan?</summary><div class="small" style="line-height:1.55;margin-top:8px">
        <p>Per spiergroep ongeveer 2× per week trainen geeft meer groei dan 1× bij hetzelfde aantal sets (Schoenfeld e.a., 2016). Rond de 10–20 harde sets per week per spiergroep is een goed bereik; daarboven levert het weinig extra op (Schoenfeld e.a., 2017). Tussen zware trainingen van dezelfde spiergroep is ±48 uur meestal genoeg herstel.</p>
        <p>Gewicht verhogen: haal je twee keer op rij 12 of meer herhalingen op je zwaarste gewicht, dan stelt de app 2,5–5% meer voor. Stilstand: drie trainingen geen hogere geschatte 1RM bij gelijk volume. Daling: je laatste twee trainingen meer dan 5% onder je beste van kort daarvoor.</p></div></details>`;
    main.oninput = null;
    main.onclick = e => { const z = e.target.closest('[data-zet]'); if (z) { zetInstel({ [z.dataset.zet]: !instel()[z.dataset.zet] }); render(); } };
  }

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
  function figuur(regio, map, titel) {
    const romp = `<circle cx="100" cy="26" r="16" class="huid"/><rect x="93" y="40" width="14" height="10" class="huid"/>
      <path class="huid" d="M76,240 L94,240 L92,312 L80,312 Z M124,240 L106,240 L108,312 L120,312 Z"/><circle cx="52" cy="166" r="7" class="huid"/><circle cx="148" cy="166" r="7" class="huid"/>`;
    return `<figure class="lijf"><svg viewBox="40 0 120 320" role="img" aria-label="${esc(titel)}">${romp}${regio.map(([g, d]) => { const v = F.groepStand(map, g); return `<path class="zone z${v == null ? 'x' : v}" data-zone="${g}" d="${d}"><title>${esc(SP[g])}</title></path>`; }).join('')}</svg><figcaption>${esc(titel)}</figcaption></figure>`;
  }
  function dagScherm(datumKey) {
    const dk = /^\d{4}-\d\d-\d\d$/.test(datumKey) ? datumKey : vandaag();
    const t = F.dagMs(dk);
    const dc = Object.assign({ datum: dk, pijn: {}, moe: {}, alg: null }, DB.get('dagen', dk) || {});
    delete dc.id;
    $('#titel').textContent = 'Dagcheck';
    const map = dagModus === 'pijn' ? dc.pijn : dc.moe;
    const eerder = F.dagKey(t - F.DAG), later = F.dagKey(t + F.DAG);
    const trainDag = trs().filter(x => F.dagKey(x.start) === dk);
    main.innerHTML = `<div class="datumnav"><button class="ib2" type="button" data-naar="${eerder}" aria-label="Vorige dag">‹</button><b>${dk === vandaag() ? 'Vandaag' : datum(t, { weekday: 'long', day: 'numeric', month: 'long' })}</b><button class="ib2" type="button" data-naar="${later}" ${later > vandaag() ? 'disabled' : ''} aria-label="Volgende dag">›</button></div>
      ${trainDag.length ? `<div class="muted small" style="text-align:center">Getraind: ${esc(trainDag.map(x => x.naam).join(', '))}</div>` : '<div class="muted small" style="text-align:center">Rustdag</div>'}
      <div class="card"><b>Algemeen: hoe vermoeid ben je?</b><div class="seg" id="dalg" style="margin-top:8px">${F.STAND.map((n, i) => `<button type="button" data-alg="${i}" class="${dc.alg === i ? 'on' : ''}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('')}</div></div>
      <div class="seg" id="dmod">${[['pijn', '😣 Spierpijn'], ['moe', '🔋 Vermoeidheid']].map(([k, n]) => `<button type="button" data-mod="${k}" class="${dagModus === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="lijven">${figuur(VOOR, map, 'Voorkant')}${figuur(ACHTER, map, 'Achterkant')}</div>
      <div class="legenda"><span><i class="zx"></i>niet ingevuld</span><span><i class="z0"></i>geen</span><span><i class="z1"></i>gemiddeld</span><span><i class="z2"></i>veel</span></div>
      <p class="muted small" style="text-align:center;margin:4px 0 10px">Tik op een spier voor ${dagModus === 'pijn' ? 'spierpijn' : 'vermoeidheid'}, en zoom in op de subcategorieën (bv. lats of onderkant borst).</p>
      <div class="chips">${F.SPIEREN.map(([g, n]) => { const p = F.groepStand(dc.pijn, g), m2 = F.groepStand(dc.moe, g); return `<button type="button" class="chip ${(dagModus === 'pijn' ? p : m2) === 2 ? 'moe' : (dagModus === 'pijn' ? p : m2) === 1 ? 'mid' : (dagModus === 'pijn' ? p : m2) === 0 ? 'uit' : ''}" data-zone="${g}">${esc(n)}</button>`; }).join('')}</div>
      <div class="btns"><button class="btn q" type="button" id="dgoed">👍 Niets aan de hand</button>${DB.get('dagen', dk) ? `<button class="btn danger" type="button" id="dweg">${icon('trash')}Wissen</button>` : ''}</div>`;
    const bewaarDag = () => { const x = Object.assign({}, dc, { t: nu() }); if (x.alg == null) delete x.alg; DB.put('dagen', dk, x); };
    main.oninput = null;
    main.onclick = async e => {
      const n2 = e.target.closest('[data-naar]'); if (n2) { scherm.id = n2.dataset.naar; history.replaceState(null, '', '#dag=' + n2.dataset.naar); return render(); }
      const a = e.target.closest('[data-alg]'); if (a) { const v = +a.dataset.alg; dc.alg = dc.alg === v ? null : v; bewaarDag(); return render(); }
      const md = e.target.closest('[data-mod]'); if (md) { dagModus = md.dataset.mod; return render(); }
      const z = e.target.closest('[data-zone]'); if (z) return zoneSheet(dk, z.dataset.zone);
      if (e.target.closest('#dgoed')) { dc.alg = 0; dc.pijn = {}; dc.moe = {}; bewaarDag(); toast('Dagcheck bewaard'); setTimeout(medailleCheck, 800); return render(); }
      if (e.target.closest('#dweg') && await confirm('Dagcheck van deze dag wissen?', 'Wissen', true)) { DB.del('dagen', dk); render(); }
    };
  }
  function zoneSheet(dk, g) {
    const dc = Object.assign({ datum: dk, pijn: {}, moe: {}, alg: null }, DB.get('dagen', dk) || {}); delete dc.id;
    const rijen = [[g, 'Hele spiergroep']].concat(F.subsVan(g, eigenSubs()));
    const sectie = (soort, titel) => `<div class="mh" style="margin-top:6px">${titel}</div>${rijen.map(([k, n]) => { const v = (dc[soort] || {})[k]; return `<div class="zrij"><span>${esc(n)}</span><div class="seg mini">${F.STAND.map((s, i) => `<button type="button" data-s="${soort}" data-k="${esc(k)}" data-v="${i}" class="${v === i ? 'on z' + i : ''}">${s}</button>`).join('')}</div></div>`; }).join('')}`;
    const teken = () => sectie('pijn', '😣 Spierpijn') + sectie('moe', '🔋 Vermoeidheid');
    const sh = sheet(SP[g], `<div id="zs">${teken()}</div><p class="muted small" style="margin:6px 0 0">Nog een keer tikken haalt het weg. Een subcategorie telt mee voor de hele spiergroep.</p>`, [{ label: 'Klaar', value: 1 }]);
    sh.el.addEventListener('click', e => {
      const b = e.target.closest('[data-s][data-k]'); if (!b) return;
      const soort = b.dataset.s, k = b.dataset.k, v = +b.dataset.v;
      dc[soort] = Object.assign({}, dc[soort] || {});
      if (dc[soort][k] === v) delete dc[soort][k]; else dc[soort][k] = v;
      const x = Object.assign({}, dc, { t: nu() }); if (x.alg == null) delete x.alg;
      DB.put('dagen', dk, x);
      $('#zs', sh.el).innerHTML = teken();
    });
    sh.done.then(() => { render(); setTimeout(medailleCheck, 800); });
  }
  function eigenSubsSheet() {
    const eigen = JSON.parse(JSON.stringify(eigenSubs()));
    const teken = () => F.SPIEREN.map(([g, n]) => `<div class="mh">${esc(n)}</div><div class="chips" style="margin:6px 0">${(F.SUBS[g] || []).map(([, x]) => `<span class="chip" style="opacity:.7">${esc(x)}</span>`).join('')}${(eigen[g] || []).map(([k, x]) => `<button type="button" class="chip on" data-weg="${g}|${esc(k)}">${esc(x)} ✕</button>`).join('')}<button type="button" class="chip" data-bij="${g}">＋</button></div>`).join('');
    const sh = sheet('Eigen subcategorieën', `<p class="muted small" style="margin:0 0 8px">De vaste lijst staat erin; voeg per spiergroep je eigen toe. Ze verschijnen bij oefeningen en in de dagcheck.</p><div id="es">${teken()}</div>`, [{ label: 'Klaar', value: 1 }]);
    sh.el.addEventListener('click', async e => {
      const w = e.target.closest('[data-weg]');
      if (w) { const [g, k] = w.dataset.weg.split('|'); eigen[g] = (eigen[g] || []).filter(x => x[0] !== k); zetInstel({ subs: eigen }); $('#es', sh.el).innerHTML = teken(); return; }
      const b = e.target.closest('[data-bij]'); if (!b) return;
      const g = b.dataset.bij;
      const r = await sheet('Subcategorie bij ' + SP[g], '<input class="in" name="n" maxlength="40" placeholder="bv. Onderkant lats">', [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.n.trim() ? '' : 'Geef een naam' }], { focus: true }).done;
      if (r.value !== 'ok') return;
      eigen[g] = (eigen[g] || []).concat([['e-' + uid().slice(-8).toLowerCase().replace(/[^a-z0-9]/g, 'x'), r.form.n.trim()]]);
      zetInstel({ subs: eigen }); $('#es', sh.el).innerHTML = teken();
    });
  }

  // ---------------------------------------------------------------- feestje (records, medailles)
  function feest(emoji, titel, regels, o) {
    o = o || {};
    const kl = ['#ff6a3d', '#ffc83d', '#4fd18b', '#5b9bff', '#c58cff', '#ff5d8f'];
    const conf = Array.from({ length: o.kort ? 26 : 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${kl[i % kl.length]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.4).toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 360)}deg)"></i>`).join('');
    const el = document.createElement('div');
    el.className = 'feest' + (o.kort ? ' kort' : '');
    el.innerHTML = `<div class="conf">${conf}</div><div class="fkaart" role="dialog" aria-label="${esc(titel)}"><div class="fe">${emoji}</div><b>${esc(titel)}</b>${o.intro ? `<p class="muted small" style="margin:6px 0 0">${esc(o.intro)}</p>` : ''}
      <div class="fl">${regels.map((r, i) => `<div>${esc(r)}${o.labels && o.labels[i] ? `<small>${esc(o.labels[i])}</small>` : ''}</div>`).join('')}</div>${o.html || ''}
      <div class="btns" style="margin-top:12px">${o.naar ? `<button class="btn q" type="button" data-f="naar">${esc(o.knop || 'Bekijken')}</button>` : ''}<button class="btn" type="button" data-f="ok">Top!</button></div></div>`;
    document.body.appendChild(el);
    const weg = () => { el.classList.add('weg'); setTimeout(() => el.remove(), 250); };
    el.addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { weg(); if (f.dataset.f === 'naar') open(o.naar, '1'); } else if (e.target === el) weg(); });
    if (o.kort) setTimeout(() => { if (el.isConnected) weg(); }, 4200);
    try { navigator.vibrate && navigator.vibrate([60, 40, 60, 40, 140]); } catch (e) {}
  }

  // ---------------------------------------------------------------- medailles
  const medBewaard = () => Object.fromEntries(DB.lijst('medailles').map(m => [m.id, m.t || 1]));
  const medLijst = () => FM.medailles(trs(), mets(), dagen(), { koppel: instel().koppel, nu: nu() });
  let medT = null;
  const medailleLater = () => { clearTimeout(medT); medT = setTimeout(medailleCheck, 2500); };
  /** Nieuw behaalde medailles: bewaren, kasteelpunten, delen met je Samen-groepen en een feestje. */
  function medailleCheck() {
    const st = DB.status;
    if (typen || !st || !(st.synced || (st.status === 'offline' && st.lastSync))) return;
    const bew = medBewaard(), nieuw = FM.nieuweMedailles(medLijst(), bew);
    if (nieuw.length) {
      const eersteKeer = !Object.keys(bew).length && nieuw.length > 3;
      nieuw.forEach(m => {
        DB.put('medailles', m.id, { t: nu() });
        try { window.W2Doe && W2Doe.verdien('medaille', m.id, instel().delenMed ? { m: m.id } : undefined).catch(() => {}); } catch (e) {}
        if (instel().delenMed && FG && FG.aan()) FG.medaille({ id: m.id, e: m.e, naam: m.naam, op: nu() }).catch(() => {});
      });
      const regels = nieuw.slice(0, 8).map(m => m.e + ' ' + m.naam + ': ' + m.uitleg);
      if (nieuw.length > 8) regels.push('… en nog ' + (nieuw.length - 8) + ' meer');
      feest(nieuw.length === 1 ? nieuw[0].e : '🏅', nieuw.length === 1 ? 'Medaille: ' + nieuw[0].naam : nieuw.length + ' nieuwe medailles!', regels,
        { naar: 'medailles', knop: 'Alle medailles', intro: eersteKeer ? 'Met je trainingen tot nu toe heb je deze al verdiend. Elke medaille geeft 1 kasteelpunt.' : 'Elke medaille: +1 kasteelpunt 🏰' });
    }
    krachtDelen();
  }
  function medailleKaart() {
    const l = medLijst(), bew = medBewaard(), heb = l.filter(m => m.heb);
    const laatst = heb.filter(m => bew[m.id]).sort((a, b) => bew[b.id] - bew[a.id]).slice(0, 4);
    const bijna = l.filter(m => !m.heb && !m.verborgen && m.nu > 0).sort((a, b) => b.nu / b.doel - a.nu / a.doel)[0];
    return `<h2>Medailles <small>${heb.length} van ${l.length}</small></h2><button class="row medrow" type="button" data-scherm="medailles" data-id="1"><span class="grow">
      <span class="medmini">${(laatst.length ? laatst : heb.slice(-4)).map(m => `<i title="${esc(m.naam)}">${m.e}</i>`).join('') || '<i style="opacity:.4">🏅</i>'}</span>
      ${bijna ? `<span class="sub">Bijna: ${esc(bijna.naam)} (${F.fmt(bijna.nu, 0)} van ${F.fmt(bijna.doel, 0)})<span class="balk"><i style="width:${Math.round(bijna.nu / bijna.doel * 100)}%"></i></span></span>` : '<span class="sub">Bekijk alle medailles</span>'}</span></button>`;
  }
  function medailleScherm() {
    $('#titel').textContent = 'Medailles';
    const l = medLijst(), bew = medBewaard(), heb = l.filter(m => m.heb).length;
    let h = `<div class="stats"><div class="stat"><span>Behaald</span><b>${heb}</b><small>van ${l.length}</small></div><div class="stat"><span>Kasteelpunten</span><b>${heb}</b><small>uit medailles</small></div><div class="stat"><span>Verborgen</span><b>${l.filter(m => m.verborgen && m.heb).length}/${l.filter(m => m.verborgen).length}</b><small>gevonden</small></div></div>`;
    h += `<div id="medgroep"></div>`;
    Object.entries(FM.SOORTEN).forEach(([s, naam]) => {
      const ms = l.filter(m => m.soort === s);
      h += `<h2>${esc(naam)} <small>${ms.filter(m => m.heb).length} van ${ms.length}</small></h2><div class="medgrid">${ms.map(m => {
        if (m.verborgen && !m.heb) return `<div class="med nee"><span class="me">❓</span><b>Verborgen</b><small>Ontdek hem zelf</small></div>`;
        return `<div class="med ${m.heb ? 'ja' : 'nee'}"><span class="me">${m.e}</span><b>${esc(m.naam)}</b><small>${esc(m.uitleg)}</small>${m.heb ? `<em>${bew[m.id] ? datum(bew[m.id], { day: 'numeric', month: 'short', year: 'numeric' }) : 'behaald'}</em>` : m.doel > 1 ? `<span class="balk"><i style="width:${Math.round(m.nu / m.doel * 100)}%"></i></span><em>${F.fmt(m.nu, 0)} / ${F.fmt(m.doel, 0)}</em>` : ''}</div>`;
      }).join('')}</div>`;
    });
    h += `<p class="muted small">Elke medaille geeft 1 kasteelpunt in Royal Lounge Castle (met een speler: naam en avatar) en telt mee voor de badges Sporter, Atleet, Krachtpatser en Olympiër. In het kasteel ziet iedereen welke medailles je haalde (bij je badges).</p>`;
    main.innerHTML = h;
    main.oninput = null; main.onclick = null;
    if (FG && FG.aan()) {
      const box = $('#medgroep');
      box.innerHTML = '<div class="muted small">Medailles uit je Samen-groepen ophalen…</div>';
      FG.medailles().then(lijst => {
        if (!box.isConnected) return;
        const anderen = lijst.filter(x => !x.ik).slice(0, 12);
        box.innerHTML = `<h2>In je Samen-groepen</h2><div class="card pr-lijst">${anderen.length ? anderen.map(x => `<div>${esc(x.e || '🏅')} <b>${esc(x.wie)}</b> haalde ${esc(x.naam)}<small>${datum(x.op || x.t)} · ${esc(x.groep)}</small></div>`).join('') : '<div class="leeg" style="border:0">Nog niemand anders in je groepen heeft een medaille gedeeld.</div>'}</div>`;
      }).catch(() => { if (box.isConnected) box.innerHTML = ''; });
    }
  }

  // ---------------------------------------------------------------- hoe sterk ben je?
  function krachtLifts() {
    const v = FM.vergelijk(trs(), mets(), { geslacht: instel().geslacht, koppel: instel().koppel, nu: nu() });
    const l = {};
    v.forEach(x => { if (x.e1 && x.rel) l[x.lift] = { e1: Math.round(x.e1 * 10) / 10, max: x.max || 0, rel: Math.round(x.rel * 1000) / 1000 }; });
    return l;
  }
  /** Krachtcijfers delen met je Samen-groepen (alleen als je dat aanzette, en alleen als ze veranderd zijn). */
  function krachtDelen(meteen) {
    if (!FG || !FG.aan()) return;
    const aan = !!instel().delenKracht;
    const l = aan ? krachtLifts() : {}, tekst = JSON.stringify([l, instel().geslacht]);
    if (D.get('fit-kracht-gedeeld', '') === tekst && !meteen) return;
    if (!aan && !D.get('fit-kracht-gedeeld', '')) return;
    FG.kracht(l, instel().geslacht).then(n => { if (n) D.set('fit-kracht-gedeeld', tekst); }).catch(() => {});
  }
  function vergelijkScherm() {
    $('#titel').textContent = 'Hoe sterk ben je?';
    const ins = instel();
    if (!ins.geslacht) {
      main.innerHTML = `<div class="card"><b>Eerst één vraag</b><p class="muted" style="margin:6px 0 10px">Krachtstandaarden verschillen per geslacht. Met welke wil je je vergelijken?</p><div class="seg">${[['man', 'Man'], ['vrouw', 'Vrouw']].map(([k, n]) => `<button type="button" data-gs="${k}">${n}</button>`).join('')}</div></div>`;
      main.onclick = e => { const b = e.target.closest('[data-gs]'); if (b) { zetInstel({ geslacht: b.dataset.gs }); render(); } };
      return;
    }
    const v = FM.vergelijk(trs(), mets(), { geslacht: ins.geslacht, koppel: ins.koppel, nu: nu() });
    const bw = v[0] ? v[0].bw : 0, wie = ins.geslacht === 'vrouw' ? 'vrouw' : 'man';
    let h = `<p class="muted" style="margin:0">Vergeleken met ${wie === 'vrouw' ? 'vrouwen' : 'mannen'} van ${bw ? F.fmt(bw, 1) + ' kg' : 'jouw gewicht'}. <b>Normale mens</b> = iemand die niet traint maar de oefening goed kan doen; <b>sporter</b> = de middelste van de mensen die trainen.</p>`;
    if (!bw) h += `<div class="notice">Vul eerst je lichaamsgewicht in (Lichaam), dan kan de app je vergelijken.</div>`;
    v.forEach(x => {
      const std = x.std, max = std ? std[4] * 1.12 : 1, pos = kgw => Math.max(0, Math.min(100, kgw / max * 100));
      h += `<div class="card vgl"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font:800 17px var(--f-display)">${esc(x.liftNaam)}</b><button class="chip" type="button" data-koppel="${x.lift}">${x.oef ? esc(x.oef) : 'Kies oefening'}</button></div>`;
      if (!x.oef) h += `<div class="muted small" style="margin-top:6px">Nog geen oefening herkend (bv. ‘${esc(FM.LIFT[x.lift].voorbeeld)}’). Tik op Kies oefening om er zelf een te koppelen.</div>`;
      else if (!x.e1 && !x.max) h += `<div class="muted small" style="margin-top:6px">Nog geen set tot 12 herhalingen met volledige ROM.</div>`;
      if (std && (x.e1 || x.max)) {
        h += `<div class="stats s2" style="margin-top:8px"><div class="stat"><span>Geschatte 1RM${x.oud ? ' (ouder dan 3 mnd)' : ''}</span><b>${x.e1 ? kg(x.e1) : '–'}</b><small>${x.plekE1 ? 'sterker dan ±' + x.plekE1.pct + '% van wie traint · ' + esc(x.plekE1.niveau) : ''}</small></div>
          <div class="stat"><span>Echte max</span><b>${x.max ? kg(x.max) : '–'}</b><small>${x.plekMax ? 'sterker dan ±' + x.plekMax.pct + '% · ' + esc(x.plekMax.niveau) : 'nog geen set van 1 herhaling'}</small></div></div>
          <div class="niveaubalk">${std.map((s, i) => `<span class="nv" style="left:${pos(s)}%"><i></i><small>${['B', 'N', 'G', 'A', 'E'][i]}</small></span>`).join('')}
            <span class="mk normaal" style="left:${pos(x.normaal)}%" title="Normale mens">🚶</span><span class="mk sporter" style="left:${pos(x.sporter)}%" title="Sporter">🏃</span>
            ${x.e1 ? `<span class="mk jij" style="left:${pos(x.e1)}%" title="Jij (geschat)">⭐</span>` : ''}${x.max ? `<span class="mk max" style="left:${pos(x.max)}%" title="Jij (echte max)">🔺</span>` : ''}</div>
          <div class="small" style="margin-top:8px;line-height:1.5">${x.e1 ? `Je geschatte 1RM is <b>${F.fmt(x.xNormaal, 1)}×</b> die van een normale ${wie} (${kg(x.normaal)}) en <b>${F.fmt(x.xSporter, 2)}×</b> die van een gemiddelde sporter (${kg(x.sporter)}).` : ''} ${x.rel ? `Dat is ${F.fmt(x.rel, 2)}× je lichaamsgewicht.` : ''}</div>`;
      }
      h += `</div>`;
    });
    h += `<div class="legenda" style="justify-content:flex-start"><span>🚶 normale mens</span><span>🏃 sporter</span><span>⭐ jij, geschat</span><span>🔺 jij, echte max</span><span>B N G A E = beginner … elite</span></div>`;
    h += `<h2>Met je Samen-groepen</h2><div id="w2rang">${FG && FG.aan() ? '' : '<div class="leeg">Zit je in een Samen-groep, dan zie je hier een ranglijst met de mensen uit je groepen (per kilo lichaamsgewicht).</div>'}</div>`;
    h += `<p class="muted small">Bron krachtstandaarden: Strength Level (strengthlevel.com), per geslacht en lichaamsgewicht, opgehaald december 2026. De geschatte 1RM is je beste van de laatste 3 maanden (formule van Wathan, volledige ROM); de echte max is je zwaarste set van 1 herhaling.</p>`;
    main.innerHTML = h;
    main.oninput = null;
    main.onclick = async e => {
      const k = e.target.closest('[data-koppel]');
      if (k) {
        const lift = k.dataset.koppel, oefs = F.oefeningen(trs());
        const sh = sheet('Welke oefening is ' + FM.LIFT[lift].naam + '?', `<div class="list">${oefs.map(o => `<button class="row" type="button" data-o="${esc(o.naam)}"><span class="grow"><b>${esc(o.naam)}</b><span class="sub">${o.n}× gedaan</span></span></button>`).join('') || '<div class="leeg">Nog geen oefeningen.</div>'}<button class="row" type="button" data-o=""><span class="grow"><b>Automatisch herkennen</b></span></button></div>`, [{ label: 'Annuleren', value: null, kind: 'q' }]);
        sh.el.addEventListener('click', ev => { const b = ev.target.closest('[data-o]'); if (!b) return; const kp = Object.assign({}, instel().koppel); if (b.dataset.o) kp[lift] = b.dataset.o; else delete kp[lift]; zetInstel({ koppel: kp }); sh.close(null); render(); });
        return;
      }
      if (e.target.closest('#rdeel')) { zetInstel({ delenKracht: true }); D.set('fit-kracht-gedeeld', ''); krachtDelen(true); toast('Je krachtcijfers gaan naar je Samen-groepen'); setTimeout(render, 1500); }
    };
    if (FG && FG.aan()) {
      const box = $('#w2rang');
      box.innerHTML = '<div class="muted small">Ophalen…</div>';
      FG.krachten().then(deel => {
        if (!box.isConnected) return;
        if (!ins.delenKracht) deel = deel.filter(p => !p.ik).concat([{ naam: 'Jij', ik: true, geslacht: ins.geslacht, lifts: krachtLifts() }]);
        const lifts = FM.LIFTS.filter(l => FM.ranglijst(deel, l.id).length > 1);
        box.innerHTML = (ins.delenKracht ? '' : `<div class="notice">Je eigen cijfers zie alleen jij hier. <button class="btn q" type="button" id="rdeel" style="margin-top:8px">Mijn cijfers delen met mijn groepen</button></div>`) +
          (lifts.length ? lifts.map(l => `<div class="card"><b>${esc(l.naam)}</b> <small class="muted">e1RM per kilo lichaamsgewicht</small><table class="tabel" style="margin-top:6px">${FM.ranglijst(deel, l.id).map((p, i) => `<tr${p.ik ? ' style="font-weight:800"' : ''}><td>${i + 1}. ${esc(p.naam)}${p.geslacht === 'vrouw' ? ' ♀' : ''}</td><td class="r">${F.fmt(p.rel, 2)}×</td><td class="r">${F.fmt(p.e1, 1)} kg</td><td class="r">${p.max ? 'max ' + F.fmt(p.max) : ''}</td></tr>`).join('')}</table></div>`).join('')
            : '<div class="leeg">Nog niemand anders in je groepen deelt krachtcijfers. Zet het aan in Fitness › tandwiel › Krachtcijfers delen.</div>');
      }).catch(() => { if (box.isConnected) box.innerHTML = '<div class="leeg">Ophalen lukte niet. Geen internet?</div>'; });
    }
  }

  // ---------------------------------------------------------------- start
  render();
  DB.start().then(() => { syncDot(); render(); medailleLater(); }).catch(e => { console.error(e); toast('Opslag starten lukte niet: ' + e.message, 4000); });
  addEventListener('pageshow', e => { if (e.persisted) render(); });
})();
