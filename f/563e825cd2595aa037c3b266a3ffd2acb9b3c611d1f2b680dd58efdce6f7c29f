/* W2 Apps — Hardlopen: het scherm Statistieken en het scherm van één run (met vergelijken). Alleen HTML maken;
   pagina.js zet het neer en regelt de knoppen. Rekenen doet stats.js. */
(function (root) {
  'use strict';
  const S = root.W2RunStats, { esc } = root.UI;
  const NU = '#6fa832', ANDER = '#3987e5';
  const ZONEKLEUR = ['#3f5c2a', '#5c8a34', '#7fb544', '#a7e35a', '#dcf7b8'];
  const komma = (n, d) => n.toFixed(d).replace('.', ',');
  const datum = (t, o) => new Date(t).toLocaleDateString('nl-NL', o || { day: 'numeric', month: 'short' });
  const naam = r => `${datum(S.ms(r.datum))}${r.km ? ' · ' + String(r.km).replace('.', ',') + ' km' : ''}`;
  const uren = min => (min >= 60 ? `${Math.floor(min / 60)} u ${Math.round(min % 60)} min` : `${Math.round(min)} min`);

  // ---------------------------------------------------------------- grafieken
  let teller = 0;
  const grafieken = {};
  const W = 340, L = 42, R = 8, T = 10, B = 24;
  const as = (y, tekst) => `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${tekst}</text>`;
  function kader(inhoud, punten, H, titel, legenda, hint) {
    const id = 'g' + (++teller);
    grafieken[id] = punten;
    return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titel)}">${inhoud}<line class="cur" y1="${T}" y2="${H - B}" stroke="var(--muted)" opacity="0"/></svg>${legenda || ''}<div class="tip" aria-live="polite">${hint}</div></div>`;
  }
  /** Lijnen: series = [{ naam, kleur, punten: [{ x, y, t }] }] (y null = gat). o: { titel, y (tekst bij de as), x, om (laag = boven), stip } */
  function lijnen(series, o) {
    const H = 170, alle = series.flatMap(s => s.punten.filter(p => p.y != null));
    if (alle.length < 2) return '';
    const xs = alle.map(p => p.x), x0 = Math.min(...xs), x1 = Math.max(...xs) === x0 ? x0 + 1 : Math.max(...xs);
    let y0 = Math.min(...alle.map(p => p.y)), y1 = Math.max(...alle.map(p => p.y));
    const lucht = (y1 - y0) * .08 || Math.abs(y1) * .05 || 1; y0 -= lucht; y1 += lucht;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => { const d = (y - y0) / (y1 - y0); return T + (o.om ? d : 1 - d) * (H - T - B); };
    let g = '';
    [0, 1, 2, 3].forEach(i => { const v = y0 + (y1 - y0) * i / 3; g += as(Y(v), o.y(v)); });
    [x0, (x0 + x1) / 2, x1].forEach((x, i) => { g += `<text x="${X(x)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}" font-size="11" fill="var(--muted)">${o.x(x)}</text>`; });
    const raak = [];
    series.forEach(s => {
      let pad = '', los = true;
      s.punten.forEach(p => {
        if (p.y == null) { los = true; return; }
        pad += (los ? 'M' : 'L') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); los = false;
        raak.push({ x: X(p.x), t: p.t });
      });
      g += `<path d="${pad}" fill="none" stroke="${s.kleur}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (o.stip) s.punten.forEach(p => { if (p.y != null) g += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4" fill="${s.kleur}" stroke="var(--panel)" stroke-width="2"/>`; });
    });
    const leg = series.length > 1 ? `<div class="leg">${series.map(s => `<span><i style="background:${s.kleur}"></i>${esc(s.naam)}</span>`).join('')}</div>` : '';
    return kader(g, raak, H, o.titel, leg, 'Tik op de grafiek voor de waarde');
  }
  function staven(rij, titel) {
    const H = 160, max = Math.max(1, ...rij.map(r => r.y)), bw = (W - L - R) / rij.length, Y = y => T + (1 - y / max) * (H - T - B);
    let g = [0, .5, 1].map(d => as(Y(max * d), komma(max * d, max < 6 ? 1 : 0))).join('');
    const raak = rij.map((r, i) => {
      const x = L + i * bw + 2, w = bw - 4, h = Y(0) - Y(r.y), k = Math.min(4, h, w / 2);
      if (h > 0) g += `<path d="M${x} ${Y(0)}V${Y(r.y) + k}q0 ${-k} ${k} ${-k}H${x + w - k}q${k} 0 ${k} ${k}V${Y(0)}z" fill="${NU}"/>`;
      if (i % 3 === rij.length % 3 || rij.length < 7) g += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--muted)">${r.label}</text>`;
      return { x: x + w / 2, t: r.t };
    });
    return kader(g, raak, H, titel, '', 'Tik op een week voor de waarde');
  }
  /** De waarde onder je vinger. */
  function wijs(e) {
    const c = e.target.closest('[data-chart]'), pts = c && grafieken[c.dataset.chart];
    if (!pts || !pts.length) return;
    const b = c.querySelector('svg').getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W;
    const dicht = pts.reduce((a, p) => (Math.abs(p.x - x) < Math.abs(a.x - x) ? p : a));
    const cur = c.querySelector('.cur');
    cur.setAttribute('x1', dicht.x); cur.setAttribute('x2', dicht.x); cur.setAttribute('opacity', '1');
    // Bij twee lijnen: van elke lijn de waarde op deze plek.
    const tel = {};
    pts.forEach(p => { const k = p.t.split(':')[0]; if (!tel[k] || Math.abs(p.x - dicht.x) < Math.abs(tel[k].x - dicht.x)) tel[k] = p; });
    const twee = c.querySelector('.leg') ? Object.values(tel) : [dicht];
    c.querySelector('.tip').innerHTML = twee.map(p => `<b>${esc(p.t)}</b>`).join('<br>');
  }

  // ---------------------------------------------------------------- bouwstenen
  const tegel = (w, l) => `<div><b>${w}</b><span>${l}</span></div>`;
  /** Rijen om te vergelijken: [label, waarde, minder is beter (true/false/null = geen oordeel), hoe tonen, hoe het verschil tonen]. */
  const RIJEN = [
    ['Afstand', r => r.km, null, v => komma(v, 2) + ' km', d => komma(d, 2) + ' km'],
    ['Tijd', r => r.min, null, v => S.mmss(v * 60), d => S.mmss(d * 60)],
    ['Tempo per km', S.tempo, true, v => S.mmss(v), d => S.mmss(d)],
    ['Hartslag', r => r.hart, true, v => Math.round(v), d => Math.round(d)],
    ['Hoogste hartslag', r => r.hartMax, null, v => Math.round(v), d => Math.round(d)],
    ['Meter per hartslag', S.perSlag, false, v => komma(v, 2), d => komma(d, 2)],
    ['Stappen per minuut', S.cadans, null, v => Math.round(v), d => Math.round(d)],
    ['Paslengte', S.paslengte, null, v => komma(v, 2) + ' m', d => komma(d, 2) + ' m'],
    ['Hoogtemeters', r => r.stijg, null, v => Math.round(v) + ' m', d => Math.round(d) + ' m'],
    ['Calorieën', r => r.kcal, null, v => Math.round(v), d => Math.round(d)]
  ];
  function tabel(a, b, kopA, kopB) {
    const rijen = RIJEN.map(([l, f, minder, toon, verschil]) => {
      const x = f(a) || 0, y = f(b) || 0;
      if (!x || !y) return '';
      const d = verschil(Math.abs(x - y)), gelijk = d === verschil(0), beter = minder != null && !gelijk && (x < y) === minder;
      return `<tr><th scope="row">${l}</th><td>${toon(x)}</td><td>${toon(y)}</td><td class="${beter ? 'goed' : ''}">${gelijk ? 'gelijk' : (x < y ? '−' : '+') + d + (beter ? ' ✓' : '')}</td></tr>`;
    }).join('');
    return `<table class="vgl"><thead><tr><th></th><th scope="col">${esc(kopA)}</th><th scope="col">${esc(kopB)}</th><th scope="col">Verschil</th></tr></thead><tbody>${rijen}</tbody></table>`;
  }

  /** Het verloop van een run als punten per afstand; tempo iets gladgestreken (over ± een minuut). */
  function verloop(r, wat, kop) {
    if (!S.heeftVerloop(r)) return [];
    const { s, m, h } = r.reeks, breed = Math.max(1, Math.round(30 / s));
    let af = 0;
    return m.map((stuk, i) => {
      af += stuk;
      let y = null;
      if (wat === 'hart') y = (h && h[i]) || null;
      else {
        const deel = m.slice(Math.max(0, i - breed), i + breed + 1), v = deel.reduce((a, b) => a + b, 0) / (deel.length * s);
        if (v >= .8) y = 1000 / v;
      }
      const w = y == null ? '' : wat === 'hart' ? Math.round(y) + ' slagen' : S.mmss(y) + ' /km';
      return { x: af / 1000, y, t: `${kop}: ${w} bij ${komma(af / 1000, 1)} km` };
    });
  }
  function verloopGrafiek(wat, a, b, naamB) {
    const reeksen = [{ naam: 'Deze run', kleur: NU, punten: verloop(a, wat, 'Deze run') }];
    if (b && b.reeks) reeksen.push({ naam: naamB, kleur: ANDER, punten: verloop(b, wat, naamB) });
    return lijnen(reeksen.filter(s => s.punten.some(p => p.y != null)), {
      titel: wat === 'hart' ? 'Hartslag per kilometer' : 'Tempo per kilometer', om: wat !== 'hart',
      y: wat === 'hart' ? v => Math.round(v) : v => S.mmss(v), x: v => komma(v, 1) + ' km'
    });
  }
  function zoneBlok(sec, max) {
    const tot = sec.reduce((a, b) => a + b, 0);
    if (!tot) return '';
    return `<div class="zones">${S.ZONES.map((z, i) => {
      const van = Math.round(z.van * max), tot2 = i < 4 ? Math.round(S.ZONES[i + 1].van * max) - 1 : null;
      return `<div class="zone"><span>${z.naam}<small>${i === 0 ? 'tot ' + (tot2 + 1) : tot2 ? van + '–' + tot2 : 'vanaf ' + van}</small></span><i><b style="width:${sec[i] / tot * 100}%;background:${ZONEKLEUR[i]}"></b></i><span class="w">${S.mmss(sec[i])}<small>${Math.round(sec[i] / tot * 100)}%</small></span></div>`;
    }).join('')}</div><button class="link" data-act="hartmax" type="button">Berekend met een maximale hartslag van ${max}. Aanpassen</button>`;
  }

  // ---------------------------------------------------------------- de route, en hartslag en tempo samen
  /** Plek voor de kaart; pagina.js tekent hem. Zonder route: wat je kunt doen. */
  function kaartPlek(r) {
    if (!r.horloge || (!r.gps && !root.W2RunRoute.heeft(r.id))) return '';
    if (!root.W2RunRoute.heeft(r.id)) return `<h2>Route</h2><div class="card"><p class="small" style="margin:0 0 12px">Je ${esc(r.bron || 'horloge')} heeft een route bij deze run. Android vraagt daar apart toestemming voor. Kies <b>alle routes</b>, dan komt de kaart er voortaan vanzelf bij.</p><button class="btn wide" data-act="route" type="button">🗺️ Route ophalen</button></div>`;
    const kan = [S.heeftVerloop(r) && ['tempo', 'Tempo'], r.reeks && r.reeks.h && ['hart', 'Hartslag'], S.heeftBeide(r) && ['slag', 'Samen']].filter(Boolean);
    return `<h2>Route</h2><div class="card">${kan.length > 1 ? `<div class="seg" id="kaartseg" style="margin-bottom:12px">${kan.map(([k, n]) => `<button type="button" data-kleur="${k}">${n}</button>`).join('')}</div>` : ''}<div class="kaart" id="kaart"><canvas aria-label="Kaart met je route"></canvas><button type="button" class="groot" data-act="kaartgroot" aria-label="Kaart groot">⛶</button><small class="bron">© OpenMapTiles, © OpenStreetMap</small></div><div id="kaartleg"></div></div>`;
  }
  /** Hartslag en tempo samen: welke hartslag hoort bij welk tempo, en houd je dat vol? */
  function samenBlok(r, b, naamB) {
    if (!S.heeftBeide(r)) return '';
    const punten = (x, kop) => S.hartBijTempo(x).map(v => ({ x: v.van + 7.5, y: v.hart, t: `${kop}: ${Math.round(v.hart)} slagen bij ${S.mmss(v.van)}–${S.mmss(v.tot)} /km` }));
    const reeksen = [{ naam: 'Deze run', kleur: NU, punten: punten(r, 'Deze run') }];
    if (b && b.reeks && S.heeftBeide(b)) reeksen.push({ naam: naamB, kleur: ANDER, punten: punten(b, naamB) });
    const g = reeksen[0].punten.length > 1 ? lijnen(reeksen.filter(s => s.punten.length), { titel: 'Hartslag bij elk tempo', stip: true, y: v => Math.round(v), x: v => S.mmss(v) }) : '', d = S.helften(r);
    if (!g && !(d && d.slag1 && d.slag2)) return '';
    let h = '<h2>Hartslag en tempo samen</h2><div class="card">';
    if (g) h += `<p class="muted small" style="margin:0 0 8px">Je hartslag bij elk tempo (min per km; links is sneller).${reeksen[1] && reeksen[1].punten.length ? ' Een lagere lijn betekent: hetzelfde tempo met minder moeite.' : ''}</p>${g}`;
    if (d && d.slag1 && d.slag2) h += `<table class="vgl"><thead><tr><th></th><th scope="col">1e helft</th><th scope="col">2e helft</th></tr></thead><tbody><tr><th scope="row">Tempo per km</th><td>${S.mmss(d.tempo1)}</td><td>${S.mmss(d.tempo2)}</td></tr><tr><th scope="row">Hartslag</th><td>${Math.round(d.hart1)}</td><td>${Math.round(d.hart2)}</td></tr><tr><th scope="row">Meter per hartslag</th><td>${komma(d.slag1, 2)}</td><td>${komma(d.slag2, 2)}</td></tr></tbody></table>`;
    return h + '</div>';
  }
  /** Over alle runs: is je hartslag bij hetzelfde tempo lager geworden? */
  function zelfdeTempoBlok(log, nu) {
    const l = S.zelfdeTempo(log, nu); if (!l.length) return '';
    const rij = x => { const a = Math.round(x.nu), b = Math.round(x.toen), beter = x.toen && a < b; return `<tr><th scope="row">${S.mmss(x.van)}–${S.mmss(x.tot)}</th><td class="${beter ? 'goed' : ''}">${a}${beter ? ' ✓' : ''}</td><td>${x.toen ? b : '–'}</td></tr>`; };
    return `<h2>Hartslag bij hetzelfde tempo</h2><div class="card"><table class="vgl"><thead><tr><th scope="col">Tempo per km</th><th scope="col">Laatste 4 weken</th><th scope="col">4 weken ervoor</th></tr></thead><tbody>${l.map(rij).join('')}</tbody></table><p class="muted small" style="margin:10px 0 0">Loop je hetzelfde tempo met een lagere hartslag, dan kan dat wijzen op een betere conditie. Warmte, heuvels en vermoeidheid tellen ook mee.</p></div>`;
  }

  // ---------------------------------------------------------------- één run
  /** met = id van een run, 'gem' (gemiddelde van vergelijkbare runs) of '' (vanzelf kiezen). */
  function run(log, r, met, max) {
    const net = S.lijkend(log, r).slice(0, 5), vorig = S.vorige(log, r);
    const anderen = S.opTijd(log).reverse().filter(x => x !== r && x.km && x.min);
    if (!met) met = net.length ? net[0].id : vorig ? vorig.id : '';
    const ander = met === 'gem' ? S.gemiddelde(net) : log.find(x => x.id === met);
    const naamB = met === 'gem' ? 'Gemiddeld' : ander ? naam(ander) : '';
    const t = S.tempo(r), tegels = [];
    if (r.km) tegels.push(tegel(String(r.km).replace('.', ','), 'km'));
    if (r.min) tegels.push(tegel(S.mmss(r.min * 60), 'tijd'));
    if (t) tegels.push(tegel(S.mmss(t), 'per km'));
    if (r.hart) tegels.push(tegel(r.hart, 'hartslag gemiddeld'), tegel(r.hartMax, 'hoogste hartslag'));
    if (S.perSlag(r)) tegels.push(tegel(komma(S.perSlag(r), 2), 'meter per hartslag'));
    if (S.cadans(r)) tegels.push(tegel(Math.round(S.cadans(r)), 'stappen per minuut'));
    if (r.stijg) tegels.push(tegel(r.stijg, 'hoogtemeters'));
    if (r.kcal) tegels.push(tegel(r.kcal, 'kcal'));
    const valtOp = S.opvallend(log, r), sp = S.splits(r), zs = S.zones(r, max);
    let h = `<div class="btns"><button class="btn q" data-act="terug" type="button">Terug</button><button class="btn q" data-act="wijzig" type="button">Aanpassen</button></div>
      <h2>${esc(datum(S.ms(r.datum), { weekday: 'long', day: 'numeric', month: 'long' }))}<small>${esc(r.training || '')}</small></h2>
      ${r.notitie ? `<p class="muted" style="margin:0">${esc(r.notitie)}</p>` : ''}<div class="stat">${tegels.join('')}</div>`;
    h += kaartPlek(r);
    if (valtOp.length) h += `<h2>Wat opvalt</h2><div class="card"><ul class="op">${valtOp.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    if (ander && t) {
      h += `<h2>Vergelijken</h2><div class="card"><label class="f">Met<select class="in" data-met>${net.length > 1 ? `<option value="gem"${met === 'gem' ? ' selected' : ''}>Gemiddelde van ${net.length} vergelijkbare runs</option>` : ''}${anderen.map(x => `<option value="${esc(x.id)}"${x.id === met ? ' selected' : ''}>${esc(naam(x))}${x === net[0] ? ' (vergelijkbaar)' : x === vorig ? ' (vorige)' : ''}</option>`).join('')}</select></label>${tabel(r, ander, 'Deze', met === 'gem' ? 'Gemiddeld' : datum(S.ms(ander.datum)))}</div>`;
    }
    const gt = verloopGrafiek('tempo', r, ander, naamB), gh = verloopGrafiek('hart', r, ander, naamB);
    if (gt) h += `<h2>Tempo onderweg<small>hoger is sneller</small></h2><div class="card">${gt}</div>`;
    if (gh) h += `<h2>Hartslag onderweg</h2><div class="card">${gh}</div>`;
    h += samenBlok(r, ander, naamB);
    if (sp.length > 1) {
      const heel = sp.filter(x => x.m >= 999), snel = Math.min(...heel.map(x => x.tempo)), traag = Math.max(...sp.map(x => x.tempo));
      h += `<h2>Per kilometer</h2><div class="card"><table class="vgl split"><thead><tr><th scope="col">Km</th><th scope="col">Tempo</th><th></th><th scope="col">Hartslag</th></tr></thead><tbody>${sp.map(x => `<tr><th scope="row">${x.m >= 999 ? x.km : komma((x.km - 1) + x.m / 1000, 1)}</th><td>${S.mmss(x.tempo)}${x.m >= 999 && x.tempo === snel ? ' ⚡' : ''}</td><td class="balk"><i style="width:${Math.round(Math.min(1, snel / x.tempo) * 100 - Math.max(0, (traag / snel - 1) * 10))}%"></i></td><td>${x.hart || ''}</td></tr>`).join('')}</tbody></table></div>`;
    }
    if (zs) h += `<h2>Hartslagzones</h2><div class="card">${zoneBlok(zs, max)}</div>`;
    if (r.horloge && !r.hart) h += `<p class="muted small">Bij deze run gaf je ${esc(r.bron || 'horloge')} geen hartslag door. Kijk in Health Connect of ${esc(r.bron || 'je horloge')} hartslag mag delen en W2 Apps hem mag lezen, en tik daarna in je logboek op Nu ophalen.</p>`;
    if (!r.horloge && !r.reeks) h += '<p class="muted small">Kilometertijden, zones en grafieken staan er alleen bij runs van je horloge.</p>';
    return h;
  }

  // ---------------------------------------------------------------- statistieken over alles
  const TRENDS = {
    tempo: { naam: 'Tempo', f: S.tempo, om: true, toon: v => S.mmss(v), eenheid: ' /km', uitleg: 'Hoger in de grafiek is sneller.' },
    slag: { naam: 'Conditie', f: S.perSlag, toon: v => komma(v, 2), eenheid: ' meter per hartslag', uitleg: 'Hoe ver je komt op één hartslag. Gaat de lijn omhoog, dan word je fitter.' },
    hart: { naam: 'Hartslag', f: r => r.hart, toon: v => Math.round(v), eenheid: ' slagen', uitleg: 'Gemiddelde hartslag per run.' },
    pas: { naam: 'Pas', f: S.cadans, toon: v => Math.round(v), eenheid: ' stappen per minuut', uitleg: 'Hoeveel stappen je per minuut zet.' }
  };
  function statistiek(log, trend, max, nu) {
    if (!log.some(r => r.km && r.min)) return '<div class="empty"><b>Nog geen statistieken</b>Zodra er een run met afstand en tijd in je logboek staat, zie je hier je records, trends en vergelijkingen.</div>';
    const wk = S.weken(log, 12, nu), mv = S.maandVergelijk(log, nu), bel = S.belasting(log, nu), rec = S.records(log), vs = S.voorspel(log, nu);
    let h = `<h2>Kilometers per week</h2><div class="card">${staven(wk.map(w => ({ y: w.km, label: datum(w.start, { day: 'numeric', month: 'numeric' }), t: `Week van ${datum(w.start)}: ${komma(w.km, 1)} km, ${w.runs}×` })), 'Kilometers per week')}`;
    if (bel) {
      const oordeel = bel.keer > 1.5 ? 'Dat is veel meer dan je gewend bent. Bouw rustig op om blessures te voorkomen.' : bel.keer > 1.2 ? 'Iets meer dan je gewend bent.' : bel.keer < .5 ? 'Een rustige week.' : 'Ongeveer wat je gewend bent.';
      h += `<p class="small" style="margin:10px 0 0">${bel.keer > 1.5 ? '⚠️ ' : ''}Laatste 7 dagen <b>${komma(bel.week, 1)} km</b>, normaal <b>${komma(bel.gewend, 1)} km</b> per week. ${oordeel}</p>`;
    }
    h += '</div>';
    const kan = Object.entries(TRENDS).map(([k, x]) => [k, x, S.opTijd(log).filter(r => x.f(r)).slice(-30)]).filter(x => x[2].length > 1);
    if (kan.length) {
      const [k, x, runs] = kan.find(y => y[0] === trend) || kan[0];
      h += `<h2>Vooruitgang</h2><div class="card"><div class="seg" style="margin-bottom:12px">${kan.map(([k2, x2]) => `<button type="button" data-trend="${k2}" class="${k2 === k ? 'on' : ''}">${x2.naam}</button>`).join('')}</div>${lijnen([{ naam: x.naam, kleur: NU, punten: runs.map(r => ({ x: S.ms(r.datum), y: x.f(r), t: `${naam(r)}: ${x.toon(x.f(r))}${x.eenheid}` })) }], { titel: x.naam + ' per run', om: x.om, stip: true, y: x.toon, x: v => datum(v) })}<p class="muted small" style="margin:8px 0 0">${x.uitleg}</p></div>`;
    }
    if (mv.nu.runs && mv.toen.runs) {
      const rij = (l, f, toon, minder) => { const a = f(mv.nu), b = f(mv.toen); if (!a || !b) return ''; const ta = toon(a), tb = toon(b), beter = minder != null && ta !== tb && (a < b) === minder; return `<tr><th scope="row">${l}</th><td class="${beter ? 'goed' : ''}">${ta}${beter ? ' ✓' : ''}</td><td>${tb}</td></tr>`; };
      h += `<h2>Laatste 4 weken</h2><div class="card"><table class="vgl"><thead><tr><th></th><th scope="col">Nu</th><th scope="col">4 weken ervoor</th></tr></thead><tbody>${rij('Runs', x => x.runs, v => v, null)}${rij('Afstand', x => x.km, v => komma(v, 1) + ' km', null)}${rij('Tijd', x => x.min, uren, null)}${rij('Tempo per km', x => x.tempo, S.mmss, true)}${rij('Hartslag', x => x.hart, Math.round, null)}${rij('Meter per hartslag', x => x.perSlag, v => komma(v, 2), false)}</tbody></table></div>`;
    }
    h += zelfdeTempoBlok(log, nu);
    const recent = log.filter(r => S.ms(r.datum) >= nu - 28 * 864e5).map(r => S.zones(r, max)).filter(Boolean);
    if (recent.length) h += `<h2>Hartslagzones<small>laatste 4 weken</small></h2><div class="card">${zoneBlok(recent.reduce((a, z) => a.map((v, i) => v + z[i]), [0, 0, 0, 0, 0]), max)}</div>`;
    const afst = m => (m === 21097 ? 'Halve marathon' : m === 42195 ? 'Marathon' : m / 1000 + ' km');
    const recRij = (l, w, r) => `<button class="row" type="button" ${r ? `data-run="${esc(r.id)}"` : 'disabled'}><span class="grow"><b>${l}</b><span class="sub">${r ? esc(naam(r)) : ''}</span></span><span class="end"><b>${w}</b></span></button>`;
    h += `<h2>Records</h2><div class="list">${rec.afstand.map(x => recRij('Snelste ' + afst(x.m).toLowerCase(), S.mmss(x.sec), x.run)).join('')}${rec.langste ? recRij('Langste run', komma(rec.langste.km, 1) + ' km', rec.langste) : ''}${rec.week ? `<div class="row"><span class="grow"><b>Beste week</b><span class="sub">Week van ${datum(rec.week.start)}</span></span><span class="end"><b>${komma(rec.week.km, 1)} km</b></span></div>` : ''}</div>`;
    if (vs.length) h += `<h2>Wat je nu zou kunnen lopen</h2><div class="card"><div class="stat">${vs.map(x => tegel(S.mmss(x.sec), afst(x.m))).join('')}</div><p class="muted small" style="margin:10px 0 0">Een schatting uit je beste stuk van de laatste 60 dagen. Hoe verder de afstand, hoe onzekerder.</p></div>`;
    return h;
  }

  /** Voor een nieuw scherm: de punten van de vorige grafieken vergeten. */
  function schoon() { Object.keys(grafieken).forEach(k => delete grafieken[k]); }
  root.W2RunSchermen = { run, statistiek, wijs, schoon };
})(window);
