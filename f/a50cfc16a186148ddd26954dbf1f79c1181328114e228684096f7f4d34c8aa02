/* W2 Apps — Fitness: de schermen. Rekenwerk in logica.js (window.Fit), opslag in opslag.js (window.FitDB). */
(function () {
  'use strict';
  const { esc, $, $$, icon, sheet, confirm, toast } = UI;
  const F = window.Fit, DB = window.FitDB, D = window.W2D;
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
  const instel = () => Object.assign({ rir: false }, DB.get('instel', 'cfg') || {});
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
  let scherm = null;    // {soort:'training'|'detail'|'oef'|'schema', id}
  let periode = D.get('fit-periode', '3m');
  let progModus = 'oef';
  const naarTab = t => { tab = t; scherm = null; history.replaceState(null, '', '#' + t); scrollTo(0, 0); render(); };
  const open = (soort, id) => { scherm = { soort, id, van: tab }; history.pushState(null, '', '#' + soort + '=' + encodeURIComponent(id)); scrollTo(0, 0); render(); };
  window.UIback = () => { if (scherm) { history.back(); return true; } if (tab !== 'overzicht') { naarTab('overzicht'); return true; } return false; };
  addEventListener('popstate', () => { leesHash(); render(); });
  function leesHash() {
    const h = location.hash.slice(1), m = /^(training|detail|oef|schema)=(.+)$/.exec(h);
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
  DB.on(w => { syncDot(); if (w === 'data' && !typen) { clearTimeout(renderT); renderT = setTimeout(render, 120); } });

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
    }
    $('#terug').setAttribute('href', '../index.html'); $('#terug').onclick = null;
    $('#titel').textContent = titels[tab];
    ({ overzicht, trainingen, progressie, lichaam, inzichten })[tab]();
  }

  // ================================================================= OVERZICHT (dashboard)
  function overzicht() {
    const d = F.dashboard(trs(), mets(), nu()), a = actief();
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
    h += `<h2>Krachtprogressie <small>laatste 4 weken</small></h2><div class="card">${d.progressie.length ? d.progressie.map(p => progRij(p)).join('') : '<div class="leeg">Zodra je een oefening twee keer deed, zie je hier hoeveel sterker je werd.</div>'}</div>`;
    h += `<h2>Persoonlijke records</h2><div class="card pr-lijst">${pr.length ? pr.map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)} · ${datum(e.t)}</small></div>`).join('') : '<div class="leeg" style="border:0">Je eerste training is je beginstand; daarna zie je hier elk nieuw record.</div>'}</div>`;
    h += `<h2>Meest getraind <small>deze week, sets</small></h2><div class="card">${d.spieren.length ? hbars(d.spieren.map(s => ({ label: s.naam, v: s.sets }))) : '<div class="leeg">Nog niets deze week.</div>'}</div>`;
    if (d.moe) {
      const moe = Object.entries(d.moe.per).filter(([, v]) => v === 'moe').map(([g]) => SP[g]);
      h += `<h2>Vermoeidheid en spierpijn <small>${datum(d.moe.t)}</small></h2><div class="card">
        <div>${d.moe.alg ? 'Algemeen: <b>' + esc(d.moe.alg) + '</b>' : '<span class="muted">Algemeen niet ingevuld</span>'}${moe.length ? ' · moe: ' + esc(moe.join(', ')) : ''}</div>
        ${d.pijn.length ? `<div class="chips" style="margin-top:10px">${d.pijn.map(p => `<span class="chip">${esc(p.naam)} <small>${p.v}/10</small></span>`).join('')}</div>` : '<div class="muted small" style="margin-top:6px">Geen spierpijn ingevuld.</div>'}
      </div>`;
    }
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
  });

  // ================================================================= training starten
  function startSheet() {
    const a = actief();
    if (a) return open('training', a.id);
    const alle = trs();
    const namen = [...new Set(F.TYPES.concat(alle.map(t => t.naam).filter(Boolean)))];
    let naam = alle.length ? alle[alle.length - 1].naam : 'Push';
    const sch = schemas();
    const s = sheet('Training starten', '<div id="st"></div>', [{ label: 'Annuleren', value: null, kind: 'q' }]);
    const teken = () => {
      const vorige = alle.slice().reverse().find(t => t.naam === naam && t.klaar);
      $('#st', s.el).innerHTML = `<label class="f">Naam of type<input class="in" id="stn" value="${esc(naam)}" maxlength="40"></label>
        <div class="chips">${namen.map(n => `<button class="chip ${n === naam ? 'on' : ''}" type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
        <div class="list" style="margin-top:6px">
          ${vorige ? `<button class="row" type="button" data-bron="vorige"><span class="ico">🔁</span><span class="grow"><b>Zelfde als vorige ${esc(naam)}</b><span class="sub">${datum(vorige.start)} · ${(vorige.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>` : ''}
          ${sch.map(x => `<button class="row" type="button" data-bron="s:${x.id}"><span class="ico">📋</span><span class="grow"><b>Schema: ${esc(x.naam)}</b><span class="sub">${(x.oefeningen || []).map(o => o.naam).join(', ')}</span></span></button>`).join('')}
          <button class="row" type="button" data-bron="leeg"><span class="ico">＋</span><span class="grow"><b>Lege training</b><span class="sub">Zelf oefeningen toevoegen</span></span></button>
        </div>`;
      $('#stn', s.el).oninput = e => { naam = e.target.value; };
    };
    teken();
    s.el.addEventListener('click', e => {
      const c = e.target.closest('[data-n]'); if (c) { naam = c.dataset.n; teken(); return; }
      const b = e.target.closest('[data-bron]'); if (!b) return;
      naam = ($('#stn', s.el).value || '').trim() || 'Training';
      let bron = null;
      if (b.dataset.bron === 'vorige') bron = alle.slice().reverse().find(t => t.naam === naam && t.klaar);
      else if (b.dataset.bron.startsWith('s:')) bron = DB.get('schemas', b.dataset.bron.slice(2));
      const t = F.nieuweTraining(naam, bron, uid, nu());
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
    const moeN = Object.values(b.moe || {}).filter(v => v === 'moe').length, pijnN = Object.values(b.pijn || {}).filter(v => v !== '' && v != null && +v > 0).length;
    let h = `<div class="card acc" style="display:flex;align-items:center;gap:10px">
      <div style="flex:1"><b>${esc(b.naam)}</b><div class="klok" id="klok"></div></div>
      <button class="btn q" type="button" id="tijden" style="min-height:40px">${icon('timer')}</button>
      ${b.klaar ? `<button class="btn" type="button" id="klaar">Klaar</button>` : `<button class="btn" type="button" id="afronden">Afronden</button>`}
    </div>
    <details class="card" ${!b.oefeningen.length && !b.klaar ? 'open' : ''}><summary>Vóór de training <small>${mt ? F.fmt(mt.kg, 1) + ' kg' : 'gewicht'}${b.alg ? ' · ' + esc(b.alg) : ''}${moeN ? ' · ' + moeN + ' moe' : ''}${pijnN ? ' · spierpijn ' + pijnN : ''}</small></summary>
      <div class="grid2" style="margin-top:10px">
        <label class="f">Lichaamsgewicht (kg)<input class="in" id="bw" inputmode="decimal" placeholder="${bw ? inv(bw) : 'bv. 82,4'}" value="${mt ? inv(mt.kg) : ''}"></label>
        <label class="f">Algemeen<div class="seg" id="alg"><button type="button" data-a="uitgerust" class="${b.alg === 'uitgerust' ? 'on' : ''}">Uitgerust</button><button type="button" data-a="moe" class="${b.alg === 'moe' ? 'on' : ''}">Moe</button></div></label>
      </div>
      <div class="mh" style="margin-top:14px">Spiergroepen: tik voor uitgerust of moe</div>
      <div class="chips" id="moe" style="margin-top:10px">${F.SPIEREN.map(([g, n]) => { const v = (b.moe || {})[g]; return `<button type="button" class="chip ${v === 'moe' ? 'moe' : v === 'uitgerust' ? 'uit' : ''}" data-g="${g}">${esc(n)}${v ? ' <small>' + (v === 'moe' ? 'moe' : 'uitgerust') + '</small>' : ''}</button>`; }).join('')}</div>
      <div class="mh" style="margin-top:14px">Spierpijn vóór (0 = geen, 10 = zeer ernstig)</div>
      ${pijnGrid('pijn', b.pijn || {})}
    </details>
    <div class="list" id="oefs">${b.oefeningen.map((o, oi) => oefKaart(o, oi, rir, bw)).join('')}</div>
    <button class="btn q wide" type="button" id="addoef">${icon('plus')}Oefening toevoegen</button>
    <details class="card"><summary>Na de training <small>spierpijn, notitie</small></summary>
      <div class="mh" style="margin-top:10px">Spierpijn na (optioneel)</div>
      ${pijnGrid('pijnNa', b.pijnNa || {})}
      <label class="f" style="margin-top:12px">Notitie<textarea class="in" id="notitie" placeholder="Hoe ging het?">${esc(b.notitie || '')}</textarea></label>
    </details>
    <button class="btn danger wide" type="button" id="weg">${icon('trash')}Training verwijderen</button>`;
    main.innerHTML = h;
    const klok = () => { const e = $('#klok'); if (e) e.textContent = datum(b.start) + ' · ' + tijd(b.start) + (b.eind ? '–' + tijd(b.eind) + ' · ' + minuten(b.eind - b.start) : ' · ' + minuten(nu() - b.start) + ' bezig'); };
    klok(); if (!b.eind) render.klok = setInterval(klok, 20000);
    trainingEvents(id, rir, bw);
  }
  function pijnGrid(veld, waarden) {
    return `<div class="spgrid" data-pijn="${veld}">${F.SPIEREN.map(([g, n]) => { const v = waarden[g]; const leeg = v === '' || v == null; const p = leeg ? 0 : +v; return `<div class="sp p${leeg ? 0 : p === 0 ? 1 : p <= 4 ? 2 : p <= 6 ? 3 : 4}" data-g="${g}"><span>${esc(n)}</span><button type="button" data-d="-1" aria-label="minder">−</button><b>${leeg ? '·' : p}</b><button type="button" data-d="1" aria-label="meer">+</button></div>`; }).join('')}</div>`;
  }
  function oefKaart(o, oi, rir, bw) {
    const vorig = F.vorigeKeer(trs().filter(t => t.id !== bezigId), o.naam, bezig.start);
    const romTxt = { vol: 'Volledige ROM', deel: 'Gedeeltelijke ROM', aangepast: 'Aangepaste ROM' }[o.rom || 'vol'];
    return `<div class="oef" data-oi="${oi}">
      <div class="kop"><b>${esc(o.naam)}</b><button class="ib2" type="button" data-oefmenu="${oi}" aria-label="Opties">${icon('more')}</button></div>
      <div class="meta">${o.spier ? `<span class="pill acc">${esc(SP[o.spier])}</span>` : '<span class="pill warn">spiergroep?</span>'}${(o.spier2 || []).map(g => `<span class="pill">${esc(SP[g])} ½</span>`).join('')}
        <span class="pill ${o.rom && o.rom !== 'vol' ? 'warn' : ''}">${romTxt}${o.romNote ? ': ' + esc(o.romNote) : ''}</span>${o.lg ? '<span class="pill">+ lichaamsgewicht</span>' : ''}${o.rust ? `<span class="pill">rust ${esc(o.rust)}</span>` : ''}</div>
      ${vorig ? `<div class="vb">Vorige keer (${datum(vorig.t, { day: 'numeric', month: 'short' })}): ${vorig.oef.sets.filter(F.geldigeSet).map(s => F.fmt(F.num(s.kg)) + '×' + F.num(s.reps)).join(' · ')}</div>` : ''}
      <div class="sets ${rir ? 'rir' : ''}" style="margin-top:8px">
        <div class="set hd"><span>Set</span><span>kg</span><span>Herh.</span>${rir ? '<span>RIR</span>' : ''}<span></span></div>
        ${(o.sets || []).map((s, si) => setRij(o, s, oi, si, rir, bw)).join('')}
      </div>
      <div class="addset"><button class="btn q" type="button" data-addset="${oi}">${icon('plus')}Set</button></div>
      ${o.notitie ? `<div class="vb" style="margin-top:6px">📝 ${esc(o.notitie)}</div>` : ''}
    </div>`;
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
  function isPR(o, s, bw) {
    if (!F.telt(o) || !recVoor || !(F.setReps(s) > 0)) return false;
    const r = recVoor.oef[F.sleutel(o.naam)]; if (!r) return false;
    const k = F.last(o, s.kg, bw), e = F.e1rm(k, F.setReps(s), rirAan() ? s.rir : 0);
    const kk = String(Math.round(k * 10) / 10);
    return k > r.kg || (e != null && e > r.e1 + 1e-9) || (r.reps[kk] != null && F.setReps(s) > r.reps[kk]);
  }
  function setRij(o, s, oi, si, rir, bw) {
    const vb = s.vb || {}, p = techPills(s);
    return `<div class="set" data-si="${si}"><span class="nr ${isPR(o, s, bw) ? 'pr' : ''}">${si + 1}</span>
      <input inputmode="decimal" data-f="kg" value="${esc(inv(s.kg))}" placeholder="${vb.kg != null && vb.kg !== '' ? esc(inv(vb.kg)) : 'kg'}" aria-label="Gewicht set ${si + 1}">
      <input inputmode="numeric" data-f="reps" value="${esc(inv(s.reps))}" placeholder="${vb.reps != null && vb.reps !== '' ? esc(vb.reps) : 'herh.'}" aria-label="Herhalingen set ${si + 1}">
      ${rir ? `<input inputmode="numeric" data-f="rir" value="${esc(inv(s.rir))}" placeholder="0" aria-label="RIR set ${si + 1}">` : ''}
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
        s[inp.dataset.f] = inp.value.trim();
        const nr = $('.nr', inp.closest('.set')); nr.classList.toggle('pr', isPR(b.oefeningen[oi], s, bw));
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
      const a = t.closest('#alg [data-a]'); if (a) { b.alg = b.alg === a.dataset.a ? '' : a.dataset.a; bewaar(true); return render(); }
      const g = t.closest('#moe [data-g]');
      if (g) { b.moe = b.moe || {}; const v = b.moe[g.dataset.g]; b.moe[g.dataset.g] = !v ? 'uitgerust' : v === 'uitgerust' ? 'moe' : ''; if (!b.moe[g.dataset.g]) delete b.moe[g.dataset.g]; bewaar(true); return render(); }
      const pd = t.closest('[data-pijn] [data-d]');
      if (pd) {
        const veld = pd.closest('[data-pijn]').dataset.pijn, gg = pd.closest('[data-g]').dataset.g;
        b[veld] = b[veld] || {};
        const cur = b[veld][gg], leeg = cur === '' || cur == null;
        let v = leeg ? (+pd.dataset.d > 0 ? 0 : null) : +cur + +pd.dataset.d;
        if (v == null || v < 0) delete b[veld][gg]; else b[veld][gg] = Math.min(10, v);
        const box = pd.closest('.sp'), nv = b[veld][gg];
        $('b', box).textContent = nv == null ? '·' : nv;
        box.className = 'sp p' + (nv == null ? 0 : nv === 0 ? 1 : nv <= 4 ? 2 : nv <= 6 ? 3 : 4);
        bewaar();
        return;
      }
      const as = t.closest('[data-addset]');
      if (as) {
        const o = b.oefeningen[+as.dataset.addset], l = o.sets[o.sets.length - 1];
        o.sets.push({ kg: l ? (l.kg !== '' ? l.kg : '') : '', reps: '', vb: l && l.vb ? l.vb : undefined });
        bewaar(true); render();
        const ins = $$(`[data-oi="${as.dataset.addset}"] .set:last-child input[data-f="reps"]`); if (ins[0]) ins[0].focus();
        return;
      }
      const sm = t.closest('[data-setmenu]'); if (sm) return setMenu(+sm.closest('[data-oi]').dataset.oi, +sm.dataset.setmenu);
      const om = t.closest('[data-oefmenu]'); if (om) return oefMenu(+om.dataset.oefmenu);
      if (t.closest('#addoef')) return oefToevoegen();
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
      <div class="f"><span class="muted small" style="font-weight:600">Indirect (telt als halve set)</span><div class="chips" data-ind>${F.SPIEREN.map(([g, n]) => `<button type="button" class="chip ${(o.spier2 || []).includes(g) ? 'on' : ''}" data-g="${g}">${n}</button>`).join('')}</div></div>
      <label class="f">ROM (bewegingsuitslag)<select class="in" name="rom">${[['vol', 'Volledig: telt voor records en progressie'], ['deel', 'Gedeeltelijk: telt niet mee'], ['aangepast', 'Aangepast: telt niet mee']].map(([v, n]) => `<option value="${v}" ${(o.rom || 'vol') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="f">Uitleg ROM / techniek<input class="in" name="romNote" value="${esc(o.romNote || '')}" placeholder="bv. tot 90 graden, pin op stand 4"></label>
      <div class="toggle"><span class="grow">Lichaamsgewicht telt mee<br><small class="muted">bij dips, optrekken: gewicht = je lichaamsgewicht + extra kg</small></span><button type="button" class="sw ${o.lg ? 'on' : ''}" data-lg aria-label="Lichaamsgewicht telt mee"></button></div>`;
  }
  function koppelSpierVelden(el, o) {
    el.addEventListener('click', e => {
      const c = e.target.closest('[data-ind] [data-g]'); if (c) { c.classList.toggle('on'); return; }
      const sw = e.target.closest('[data-lg]'); if (sw) sw.classList.toggle('on');
    });
    return () => ({ spier2: $$('[data-ind] .chip.on', el).map(c => c.dataset.g), lg: $('[data-lg]', el).classList.contains('on') });
  }
  function oefToevoegen() {
    const bekend = F.oefeningen(trs());
    const o = { naam: '', spier: '', spier2: [], rom: 'vol', lg: false };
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
      bezig.oefeningen.push({ id: uid(), naam: f.naam.trim(), spier: f.spier, spier2: x.spier2.filter(g => g !== f.spier), rom: f.rom, romNote: f.romNote.trim(), lg: x.lg, notitie: '',
        sets: Array.from({ length: n }, (_, i) => { const v = vb[i] || vb[vb.length - 1]; return v ? { kg: '', reps: '', vb: { kg: v.kg, reps: v.reps } } : { kg: '', reps: '' }; }) });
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
      Object.assign(o, { naam: f.naam.trim() || o.naam, spier: f.spier, spier2: x.spier2.filter(g => g !== f.spier), rom: f.rom, romNote: f.romNote.trim(), lg: x.lg, rust: f.rust.trim(), notitie: f.notitie.trim() });
      if (!o.rust) delete o.rust;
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
    sheet(ev.length ? '🏆 Nieuwe records!' : 'Training opgeslagen', `<div class="stats s2"><div class="stat"><span>Duur</span><b>${minuten(b.eind - b.start)}</b></div><div class="stat"><span>Volume</span><b>${F.fmt(s.ton, 0)} kg</b><small>${s.sets} sets · ${s.reps} herh.</small></div></div>
      ${ev.length ? `<div class="pr-lijst">${ev.map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)}</small></div>`).join('')}</div>` : '<p class="muted">Geen nieuw record deze keer. Alles staat in je historie.</p>'}`,
    [{ label: 'Mooi', value: 1 }]);
    try { navigator.vibrate && navigator.vibrate(ev.length ? [60, 40, 60, 40, 120] : 40); } catch (e) {}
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
    ${t.alg || moe || pijn || bw ? `<div class="card"><div>${bw ? 'Lichaamsgewicht: <b>' + F.fmt(bw, 1) + ' kg</b>' : ''}${t.alg ? (bw ? ' · ' : '') + 'algemeen: <b>' + esc(t.alg) + '</b>' : ''}</div>${moe ? `<div class="mh">Vóór de training</div><div class="chips" style="margin-top:8px">${moe}</div>` : ''}${pijn ? `<div class="mh">Spierpijn vóór</div><div class="chips" style="margin-top:8px">${pijn}</div>` : ''}${pijnNa ? `<div class="mh">Spierpijn na</div><div class="chips" style="margin-top:8px">${pijnNa}</div>` : ''}</div>` : ''}
    <div class="list">${(t.oefeningen || []).map(o => {
      const po = s.perOef[F.sleutel(o.naam)] || {};
      return `<div class="oef"><div class="kop"><b>${esc(o.naam)}</b>${prSet.has(F.sleutel(o.naam)) ? '🏆' : ''}<button class="ib2" type="button" data-oef="${esc(o.naam)}" aria-label="Historie">${icon('open')}</button></div>
        <div class="meta">${o.spier ? `<span class="pill acc">${esc(SP[o.spier])}</span>` : ''}${(o.spier2 || []).map(g => `<span class="pill">${esc(SP[g])} ½</span>`).join('')}${F.telt(o) ? '' : `<span class="ok-badge">${o.rom === 'deel' ? 'Gedeeltelijke' : 'Aangepaste'} ROM: telt niet voor progressie</span>`}${o.romNote ? `<span class="pill">${esc(o.romNote)}</span>` : ''}${o.rust ? `<span class="pill">rust ${esc(o.rust)}</span>` : ''}</div>
        <div class="sets-ro">${o.sets.map(x => `<span>${F.fmt(F.num(x.kg))}${o.lg ? '+lg' : ''} × ${F.num(x.reps)}${rir && x.rir !== '' && x.rir != null ? ` <small>RIR ${x.rir}</small>` : ''}${techPills(x).length ? ` <small>${esc(techPills(x).join(' · '))}</small>` : ''}</span>`).join('')}</div>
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
      <div class="list">${(s.oefeningen || []).map((o, i) => `<div class="row" style="cursor:default"><span class="grow"><b>${esc(o.naam)}</b><span class="sub">${esc(SP[o.spier] || 'geen spiergroep')}${(o.spier2 || []).length ? ' · ½ ' + o.spier2.map(g => SP[g]).join(', ') : ''}${o.rom && o.rom !== 'vol' ? ' · ' + o.rom + ' ROM' : ''}</span></span>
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
      if (t.closest('#so')) {
        const bekend = F.oefeningen(trs());
        const sh = sheet('Oefening in schema', `<label class="f">Naam<input class="in" name="naam" list="oefl2" autocomplete="off" maxlength="60"></label><datalist id="oefl2">${bekend.map(b => `<option value="${esc(b.naam)}">`).join('')}</datalist><div id="sv">${spierVelden({ rom: 'vol' })}</div><label class="f">Sets<input class="in" name="sets" inputmode="numeric" value="3"></label>`,
          [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Toevoegen', value: 'ok', check: f => f.naam.trim() ? '' : 'Geef een naam' }], { focus: true });
        const extra = koppelSpierVelden(sh.el, {});
        const ni = $('[name=naam]', sh.el);
        ni.addEventListener('change', () => { const k = bekend.find(b => F.sleutel(b.naam) === F.sleutel(ni.value)) || Object.assign({ rom: 'vol' }, F.gokSpier(ni.value)); $('#sv', sh.el).innerHTML = spierVelden(k); });
        const r = await sh.done; if (r.value !== 'ok') return;
        const xx = extra();
        os.push({ naam: r.form.naam.trim(), spier: r.form.spier, spier2: xx.spier2.filter(g => g !== r.form.spier), rom: r.form.rom, romNote: r.form.romNote.trim(), lg: xx.lg, sets: Math.min(12, Math.max(1, Math.round(F.num(r.form.sets)) || 3)) });
        bewaarS(); return render();
      }
      if (t.closest('#sstart')) {
        if (actief()) { toast('Rond eerst je lopende training af'); return; }
        const nid = uid(); DB.put('trainingen', nid, F.nieuweTraining(s.naam, s, uid, nu()));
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
    let h = `<h2>Huidige records <small>volledige ROM</small></h2><div class="card"><table class="tabel"><tr><th>Oefening</th><th class="r">Zwaarst</th><th class="r">e1RM</th><th class="r">Volume</th></tr>${oef.map(o => `<tr data-oef="${esc(o.naam)}" style="cursor:pointer"><td>${esc(o.naam)}</td><td class="r">${kg(o.kg)}</td><td class="r">${F.fmt(o.e1, 1)}</td><td class="r">${F.fmt(o.volOef, 0)}</td></tr>`).join('')}</table>
      <div class="muted small" style="margin-top:8px">Hoogste volume in één training: <b>${F.fmt(r.huidig.sessie || 0, 0)} kg</b></div></div>`;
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
    if (r) h += `<h2>Records</h2><div class="stats"><div class="stat"><span>Zwaarst</span><b>${F.fmt(r.kg)}</b><small>kg</small></div><div class="stat"><span>e1RM</span><b>${F.fmt(r.e1, 1)}</b><small>kg</small></div><div class="stat"><span>Volume</span><b>${F.fmt(r.volOef, 0)}</b><small>kg in één training</small></div></div>
      <div class="card"><b>Meeste herhalingen per gewicht</b><div class="sets-ro">${Object.entries(r.reps).sort((a, b) => +b[0] - +a[0]).map(([k, n]) => `<span>${F.fmt(+k)} kg × ${n}</span>`).join('')}</div></div>
      ${ev.length ? `<div class="card pr-lijst">${ev.slice().reverse().map(e => `<div>🏆 ${esc(F.prTekst(e))}<small>${esc(e.label)} · ${datum(e.t)}</small></div>`).join('')}</div>` : ''}`;
    h += `<h2>Volledige historie <small>${h0.length}×</small></h2><div class="list">${h0.slice().reverse().map(x => `<div class="oef" data-detail="${x.id}" style="cursor:pointer"><div class="kop"><b style="font-size:15px">${datum(x.t, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(x.training)}</b>${x.telt ? '' : `<span class="ok-badge">${x.rom} ROM</span>`}</div>
      <div class="sets-ro">${x.oef.flatMap(o => o.sets.filter(F.geldigeSet).map(s => `<span>${F.fmt(F.last(o, s.kg, x.bw))} × ${F.num(s.reps)}${rir && s.rir !== '' && s.rir != null ? ' <small>RIR ' + s.rir + '</small>' : ''}${techPills(s).length ? ' <small>' + esc(techPills(s).join(' · ')) + '</small>' : ''}</span>`)).join('')}</div>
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
    const v = vanaf(), alle = trs();
    let h = periodeChips();
    const vb = F.verbanden(alle, mets(), v);
    if (!vb.length) h += '<div class="empty"><b>Nog geen inzichten</b>Na je eerste training verschijnen hier verbanden tussen kracht, volume, gewicht, vermoeidheid en spierpijn.</div>';
    h += vb.map(x => `<div class="card inz"><b>${esc(x.titel)}</b>${esc(x.tekst)}<small>Samenhang in jouw gegevens, geen oorzaak-gevolg. ${x.n ? 'Op basis van ' + x.n + ' gegeven' + (x.n === 1 ? '' : 's') + '.' : ''}</small></div>`).join('');
    const hs = F.herstel(alle);
    h += `<h2>Herstel per spiergroep</h2><div class="card"><table class="tabel"><tr><th>Spiergroep</th><th class="r">Laatst getraind</th><th class="r">Uitgerust na</th><th class="r">Moe na</th></tr>${hs.filter(x => x.laatst).map(x => `<tr><td>${esc(x.naam)}</td><td class="r">${Math.floor((nu() - x.laatst) / F.DAG)} d geleden</td><td class="r">${x.uitgerust != null ? F.fmt(x.uitgerust, 1) + ' d' : '–'}</td><td class="r">${x.moe != null ? F.fmt(x.moe, 1) + ' d' : '–'}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Nog geen spiergroep getraind.</td></tr>'}</table>
      <div class="muted small" style="margin-top:8px">Gemiddeld aantal dagen sinds de vorige training van die spiergroep, op het moment dat je hem uitgerust of moe noemde.</div></div>`;
    const g = D.get('fit-pijn', 'borst');
    const pr = F.pijnReeks(alle, g, v);
    h += `<h2>Spierpijn door de tijd</h2><select class="in" id="pg">${F.SPIEREN.map(([k, n]) => `<option value="${k}" ${k === g ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div class="card">${lijn([{ naam: 'Vóór training', punten: pr.filter(p => p.voor != null).map(p => ({ x: p.t, y: p.voor, t: datum(p.t) + ': ' + p.voor + '/10 vóór (' + F.PIJN[p.voor] + ')' })) }, { naam: 'Na training', kleur: 'var(--c2)', streep: true, punten: pr.filter(p => p.na != null).map(p => ({ x: p.t, y: p.na, t: datum(p.t) + ': ' + p.na + '/10 na (' + F.PIJN[p.na] + ')' })) }], { y0: 0, legenda: true, leeg: 'Nog geen spierpijn ingevuld voor ' + SP[g].toLowerCase() + '.' })}</div>`;
    const hx = hs.find(x => x.spier === g);
    if (hx && hx.pijn.length) h += `<div class="card">${lijn([{ naam: 'Spierpijn tegen dagen rust', kleur: 'var(--c3)', lijn: false, punten: hx.pijn.map(p => ({ x: p.t, y: p.pijn, t: F.fmt(p.dagen, 1) + ' dagen na de vorige training: ' + p.pijn + '/10' })) }], { y0: 0 })}</div>`;
    const recent = alle.slice(-12).reverse().filter(t => t.alg || Object.keys(t.moe || {}).length);
    h += `<h2>Vermoeidheid vóór je trainingen</h2><div class="card">${recent.length ? `<table class="tabel">${recent.map(t => `<tr><td>${datum(t.start)}<br><span class="muted small">${esc(t.naam)}</span></td><td>${t.alg ? `<span class="pill ${t.alg === 'moe' ? 'warn' : 'acc'}">${esc(t.alg)}</span> ` : ''}${Object.entries(t.moe || {}).filter(([, s]) => s === 'moe').map(([k]) => `<span class="pill warn">${esc(SP[k])} moe</span>`).join(' ')}</td></tr>`).join('')}</table>` : '<div class="leeg">Geef bij een training aan of je uitgerust of moe bent (per spiergroep), dan zie je het hier.</div>'}</div>`;
    main.innerHTML = h;
    main.oninput = null; main.onclick = null;
    $('#pg').onchange = e => { D.set('fit-pijn', e.target.value); render(); };
  }

  // ================================================================= INSTELLINGEN
  function instellingen() {
    const s = DB.status;
    const sh = sheet('Fitness-instellingen', `
      <div class="toggle"><span class="grow"><b>RIR invullen</b><br><small class="muted">Herhalingen over per set. Uit = elke set tot technisch falen (RIR 0).</small></span><button type="button" class="sw ${rirAan() ? 'on' : ''}" id="srir" aria-label="RIR"></button></div>
      <label class="f">Weergave<div class="seg" id="sth">${[['auto', 'Automatisch'], ['donker', 'Donker'], ['licht', 'Licht']].map(([k, n]) => `<button type="button" data-t="${k}" class="${thema() === k ? 'on' : ''}">${n}</button>`).join('')}</div></label>
      <button class="btn q wide" type="button" id="sxls">${icon('download')}Exporteren naar Excel</button>
      <div class="card"><b>Jouw fitnesscode</b><p class="muted small" style="margin:4px 0 10px">Dit is je account. Alles staat versleuteld in je eigen database (Firebase); met deze code zie je hetzelfde in de webversie op je iPhone of laptop, of op een nieuwe telefoon. Deel hem met niemand.</p>
        <div class="codebox">${esc(DB.prettyCode(DB.code))}</div>
        <div class="btns"><button class="btn q" type="button" id="scopy">${icon('copy')}Kopiëren</button><button class="btn q" type="button" id="skoppel">Andere code</button></div>
        <div class="muted small" style="margin-top:8px">Opslag: ${s.status === 'live' ? '✅ verbonden' : s.status === 'offline' ? '📴 geen internet' : esc(s.msg || 'verbinden…')}${s.wacht ? ' · ' + s.wacht + ' wijziging(en) wachten' : ''}${s.lastSync ? ' · laatst ' + tijd(s.lastSync) : ''}</div></div>
      <details class="card"><summary>Hoe rekent de app?</summary><div class="small" style="line-height:1.55;margin-top:8px">
        <p><b>Geschatte 1RM</b> met de formule van Wathan (in vergelijkend onderzoek een van de nauwkeurigste): 1RM = gewicht × 100 ÷ (48,8 + 53,8 × e<sup>−0,075 × herhalingen</sup>). Met RIR aan tellen de herhalingen over mee. Alleen sets tot 12 herhalingen; 1 herhaling = het gewicht zelf.</p>
        <p><b>ROM:</b> alleen volledige ROM telt voor records, 1RM en progressie. Gedeeltelijke en aangepaste ROM zie je in de historie en tellen mee in je volume.</p>
        <p><b>Volume</b> = gewicht × herhalingen (drop-set-stappen tellen mee). Cheat en half reps tellen niet. Een indirect getrainde spiergroep krijgt een halve set.</p>
        <p><b>Progressie:</b> begin = beste van je eerste training in de periode (vanaf 6 trainingen: de eerste twee), nu = beste van je laatste. Records: je eerste keer is de beginstand.</p>
        <p><b>Verbanden</b> zijn samenhang in jouw gegevens, geen oorzaak. Ze verschijnen vanaf het eerste datapunt, met het aantal erbij.</p></div></details>`,
    [{ label: 'Sluiten', value: null, kind: 'q' }]);
    sh.el.addEventListener('click', async e => {
      if (e.target.closest('#srir')) { const on = !rirAan(); DB.put('instel', 'cfg', Object.assign({}, instel(), { rir: on })); e.target.closest('#srir').classList.toggle('on', on); bezigId = null; render(); return; }
      const t = e.target.closest('[data-t]'); if (t) { zetThema(t.dataset.t); $$('#sth [data-t]', sh.el).forEach(b => b.classList.toggle('on', b === t)); return; }
      if (e.target.closest('#scopy')) { try { await navigator.clipboard.writeText(DB.prettyCode(DB.code)); toast('Code gekopieerd'); } catch (x) { toast('Houd de code ingedrukt om te kopiëren'); } return; }
      if (e.target.closest('#sxls')) { sh.close(null); return exporteer(); }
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
  async function exporteer() {
    if (!trs().length && !mets().length) return toast('Nog niets om te exporteren');
    try {
      const u8 = XLSXW.maak(F.exportRijen(trs(), mets(), rirAan()));
      let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
      const st = await D.saveAs('Fitness ' + F.dagKey(nu()) + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', btoa(s));
      if (st === 'ok') toast('Excel-bestand bewaard');
      else if (st === 'error') toast('Bewaren lukte niet', 4000);
    } catch (e) { toast('Exporteren lukte niet: ' + (e.message || e), 4000); }
  }

  // ---------------------------------------------------------------- start
  render();
  DB.start().then(() => { syncDot(); render(); }).catch(e => { console.error(e); toast('Opslag starten lukte niet: ' + e.message, 4000); });
  addEventListener('pageshow', e => { if (e.persisted) render(); });
})();
