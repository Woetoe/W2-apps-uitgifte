// gereedschap: datums, korting en prijzen, klussen en het stemapparaat. Het rekenwerk staat in rekenmeer.js.
'use strict';

// ---------------------------------------------------------------- datums
GS.datum = { naam: 'Datums', groep: 'Rekenen', pad: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8.5 15.5l2.2 2.2 4.8-4.8"/>', open(host) {
  const nu = new Date(), van = new Date(nu - nu.getTimezoneOffset() * 60000).toISOString().slice(0, 10); let wat = 'tussen', a = van, b = M.plus(van, 1, 'maand'), n = '100', eenheid = 'dag', kant = 1;
  const goed = x => /^\d{4}-\d\d-\d\d$/.test(x) && +x.slice(0, 4) > 1000, mooi = x => new Date(x + 'T12:00:00Z').toLocaleDateString('nl-NL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const w = (x, een, meer) => (x ? `${x} ${x === 1 ? een : meer}` : ''), veld = (id, t, v) => `<label class="f">${t}<input class="in" type="date" id="${id}" value="${v}"></label>`;
  function scherm() {
    host.innerHTML = `<div class="seg">${[['tussen', 'Hoe lang ertussen'], ['plus', 'Datum uitrekenen']].map(([k, t]) => `<button type="button" data-wat="${k}" class="${wat === k ? 'on' : ''}">${t}</button>`).join('')}</div>${wat === 'tussen' ? `<div class="grid2">${veld('a', 'Van', a)}${veld('b', 'Tot', b)}</div>`
      : `${veld('a', 'Vanaf', a)}${kiesChips('kant', [[1, 'Erbij'], [-1, 'Eraf']], kant)}<input class="in num" id="n" inputmode="numeric" maxlength="6" value="${esc(n)}" aria-label="Hoeveel" style="font-size:24px;font-weight:700">${kiesChips('een', [['dag', 'dagen'], ['week', 'weken'], ['maand', 'maanden'], ['jaar', 'jaar']], eenheid)}`}<div class="card acc mid" id="u" aria-live="polite"></div>`;
    reken();
  }
  function reken() {
    const u = $('#u', host); if (!goed(a) || (wat === 'tussen' ? !goed(b) : !/^\d+$/.test(n))) { u.textContent = 'Vul alles in.'; return; }
    if (wat === 'plus') { const d = M.plus(a, +n * kant, eenheid); u.innerHTML = goed(d) ? `<b style="font:800 24px/1.2 var(--f-display)">${mooi(d)}</b><div class="muted">week ${M.weekNr(d)}</div>` : 'Zo ver kan ik niet tellen.'; return; }
    const t = M.tussen(a, b); u.innerHTML = `<div class="mega" style="font-size:56px">${R.nl(t.dagen, 0)}</div><div>${t.dagen === 1 ? 'dag' : 'dagen'}${t.om ? ' terug' : ''}</div><div class="muted" style="margin-top:8px">${[[w(t.jaar, 'jaar', 'jaar'), w(t.maand, 'maand', 'maanden'), w(t.dag, 'dag', 'dagen')].filter(Boolean).join(', '), `${w(t.weken, 'week', 'weken') || '0 weken'}${t.rest ? ' en ' + w(t.rest, 'dag', 'dagen') : ''}`, `${R.nl(t.werk, 0)} doordeweekse dagen (feestdagen niet afgetrokken)`].filter(Boolean).join('<br>')}</div><div class="muted small" style="margin-top:8px">${mooi(a)}, week ${M.weekNr(a)}<br>${mooi(b)}, week ${M.weekNr(b)}</div>`;
  }
  host.oninput = e => { const v = e.target.value; if (e.target.id === 'a') a = v; else if (e.target.id === 'b') b = v; else if (e.target.id === 'n') n = v.trim(); reken(); };
  host.onclick = e => { const kn = e.target.closest('button'); if (!kn) return; const d = kn.dataset; if (d.wat) wat = d.wat; else if (d.kant) kant = +d.kant; else if (d.een) eenheid = d.een; else return; scherm(); };
  scherm();
} };

// ---------------------------------------------------------------- korting, voordeligst, btw
GS.prijs = { naam: 'Korting en prijs', groep: 'Rekenen', pad: '<path d="M4 4h7l9 9-7 7-9-9z"/><path d="M8.5 8.5h.01" stroke-width="3"/><path d="M11 15l4-3"/>', open(host) {
  let wat = 'korting', pct = 20, btw = 21; const v = { p: '', van: '', naar: '', b: '' }, l = [{ p: '', n: '' }, { p: '', n: '' }], eur = x => x.toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
  const in_ = (id, t, x, ph) => `<label class="f">${t}<input class="in num" id="${id}" inputmode="decimal" placeholder="${ph || '0,00'}" value="${esc(x)}" style="font-size:20px;font-weight:700"></label>`;
  function scherm() {
    host.innerHTML = `<div class="chips">${[['korting', 'Korting'], ['pct', 'Hoeveel procent'], ['best', 'Voordeligst'], ['btw', 'Btw']].map(([k, t]) => `<button type="button" data-wat="${k}" class="${wat === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${wat === 'korting' ? `${in_('p', 'Gewone prijs', v.p)}${kiesChips('pct', [10, 15, 20, 25, 30, 40, 50, 60, 70].map(x => [x, x + '%']), pct)}` : wat === 'pct' ? `<div class="grid2">${in_('van', 'Van', v.van)}${in_('naar', 'Naar', v.naar)}</div>` : wat === 'btw' ? `${in_('b', 'Bedrag', v.b)}${kiesChips('btw', [[21, '21%'], [9, '9%']], btw)}`
        : `${l.map((x, i) => `<div class="card"><b>${'ABCDEF'[i]}</b><div class="grid2" style="margin-top:6px">${in_('p' + i, 'Prijs', x.p)}${in_('n' + i, 'Hoeveel erin zit', x.n, 'gram, ml, stuks')}</div></div>`).join('')}${l.length < 6 ? '<button class="btn q" type="button" data-erbij>Nog een erbij</button>' : ''}`}<div class="card acc mid" id="u" aria-live="polite"></div>`;
    reken();
  }
  const groot = (t, s) => `<div class="mega" style="font-size:50px">${t}</div><div class="muted">${s}</div>`;
  function reken() {
    const g = k => R.getal(v[k]), leeg = 'Vul de bedragen in.'; let h = leeg;
    if (wat === 'korting' && g('p') >= 0) { const u = M.PRIJS.korting(g('p'), pct); h = groot(eur(u.nieuw), `Je bespaart ${eur(u.af)}`); }
    else if (wat === 'pct') { const u = M.PRIJS.procent(g('van'), g('naar')); if (Number.isFinite(u)) h = groot(R.nl(Math.abs(u), 1) + '%', u < 0 ? 'eraf' : u ? 'erbij' : 'geen verschil'); }
    else if (wat === 'btw' && g('b') >= 0) { const a = M.PRIJS.btwEraf(g('b'), btw), b = M.PRIJS.btwErbij(g('b'), btw); h = `<div>Zonder btw: <b>${eur(a.zonder)}</b> <span class="muted">(btw ${eur(a.btw)})</span></div><div>Met btw erbij: <b>${eur(b.met)}</b> <span class="muted">(btw ${eur(b.btw)})</span></div>`; }
    else if (wat === 'best') { const u = M.PRIJS.beste(l.map(x => ({ p: R.getal(x.p), n: R.getal(x.n) }))), ok = u.filter(x => Number.isFinite(x.per)); h = ok.length < 2 ? 'Vul minstens twee pakken in, met dezelfde maat (allebei gram, of allebei stuks).' : u.map((x, i) => (Number.isFinite(x.per) ? `<div>${x.beste ? '🏆 ' : ''}<b>${'ABCDEF'[i]}</b>: ${eur(x.per * (l.some(q => R.getal(q.n) >= 50) ? 1000 : 1))} per ${l.some(q => R.getal(q.n) >= 50) ? '1000' : 'stuk'}${x.beste ? '' : ` <span class="muted">(${R.nl(x.meer, 0)}% duurder)</span>`}</div>` : '')).join(''); }
    $('#u', host).innerHTML = h;
  }
  host.oninput = e => { const id = e.target.id; if (id in v) v[id] = e.target.value; else if (/^[pn]\d$/.test(id)) l[+id[1]][id[0]] = e.target.value; reken(); };
  host.onclick = e => { const kn = e.target.closest('button'); if (!kn) return; const d = kn.dataset; if (d.wat) wat = d.wat; else if (d.pct) pct = +d.pct; else if (d.btw) btw = +d.btw; else if ('erbij' in d) l.push({ p: '', n: '' }); else return; scherm(); };
  scherm();
} };

// ---------------------------------------------------------------- klussen
GS.klus = { naam: 'Klussen', groep: 'Rekenen', pad: '<rect x="4" y="4" width="13" height="5" rx="1.5"/><path d="M17 6.5h3V12h-8v3M10.5 15h3v6h-3z"/>', open(host) {
  const SOORT = {
    verf: { naam: 'Verf', v: [['omtrek', 'Muren samen', 'm breed', 14], ['hoogte', 'Hoogte', 'm', 2.6], ['open', 'Ramen en deuren', 'm²', 4], ['lagen', 'Lagen', '', 2], ['dekt', 'Eén liter dekt', 'm²', 8]], uit: u => [R.nl(omh(u.liter, .5), 1) + ' liter', `${R.nl(u.m2, 1)} m² per laag. Op de pot staat hoeveel m² een liter dekt.`] },
    behang: { naam: 'Behang', v: [['omtrek', 'Muren samen', 'm breed', 14], ['hoogte', 'Hoogte', 'm', 2.6], ['patroon', 'Patroon herhaalt om de', 'm', 0], ['breed', 'Rol breed', 'm', .53], ['lang', 'Rol lang', 'm', 10.05]], uit: u => (u.per ? [`${u.rollen} ${u.rollen === 1 ? 'rol' : 'rollen'}`, `${u.banen} banen, ${u.per} uit elke rol. Ramen en deuren zijn niet afgetrokken: dat is je reserve.`] : ['Past niet', 'Een baan is langer dan de rol.']) },
    vloer: { naam: 'Vloer', v: [['lengte', 'Lengte', 'm', 5], ['breedte', 'Breedte', 'm', 4], ['extra', 'Zaagverlies', '%', 8], ['pak', 'In een pak zit', 'm²', 2.2]], uit: u => [`${u.pakken} ${u.pakken === 1 ? 'pak' : 'pakken'}`, `De vloer is ${R.nl(u.m2, 1)} m², met zaagverlies ${R.nl(u.nodig, 1)} m². Leg je visgraat, reken dan 15%.`] },
    tegels: { naam: 'Tegels', v: [['lengte', 'Lengte', 'm', 2.5], ['breedte', 'Breedte of hoogte', 'm', 2], ['tl', 'Tegel lang', 'cm', 60], ['tb', 'Tegel breed', 'cm', 30], ['voeg', 'Voeg', 'cm', .3], ['extra', 'Extra voor breuk', '%', 10]], uit: u => [`${u.tegels} tegels`, `Voor ${R.nl(u.m2, 1)} m².`] },
    beton: { naam: 'Beton', v: [['lengte', 'Lengte', 'm', 1], ['breedte', 'Breedte', 'm', 1], ['dik', 'Dikte', 'cm', 10]], uit: u => [`${u.zakken} ${u.zakken === 1 ? 'zak' : 'zakken'}`, `Zakken van 25 kg, voor ${R.nl(u.m3, 2)} m³.`] }
  };
  const O = opslag('klus', { soort: 'verf', v: {} }), s = O.lees(), omh = (x, st) => Math.ceil(x / st - 1e-9) * st; if (!SOORT[s.soort]) s.soort = 'verf';
  const waarde = (k, std) => { const x = (s.v[s.soort] || {})[k]; return x == null ? String(std).replace('.', ',') : x; };
  function scherm() {
    const S = SOORT[s.soort]; host.innerHTML = `${kiesChips('soort', Object.entries(SOORT).map(([k, x]) => [k, x.naam]), s.soort)}<div class="card acc mid" id="u" aria-live="polite"></div><div class="card">${S.v.map(([k, t, e, d]) => `<label class="kv"><span>${t}</span><input class="in num" data-k="${k}" inputmode="decimal" maxlength="8" value="${esc(waarde(k, d))}"><small>${e}</small></label>`).join('')}</div>`; reken();
  }
  function reken() {
    const S = SOORT[s.soort], v = {}; let fout = false; S.v.forEach(([k, , , d]) => { v[k] = R.getal(waarde(k, d)); if (!(v[k] >= 0) || (!v[k] && !['open', 'patroon', 'extra', 'voeg'].includes(k))) fout = true; });
    const [a, b] = fout ? ['–', 'Vul overal een getal in.'] : S.uit(M.KLUS[s.soort](v)); $('#u', host).innerHTML = `<div class="mega" style="font-size:44px">${a}</div><div class="muted">${b}</div>`;
  }
  host.oninput = e => { const k = e.target.dataset.k; if (!k) return; s.v[s.soort] = Object.assign({}, s.v[s.soort], { [k]: e.target.value }); O.zet(s); reken(); };
  host.onclick = e => { const c = e.target.closest('[data-soort]'); if (c) { s.soort = c.dataset.soort; O.zet(s); scherm(); } };
  scherm();
} };

// ---------------------------------------------------------------- stemapparaat
GS.stemmen = { naam: 'Stemapparaat', groep: 'Meten', pad: '<path d="M8 3v7a4 4 0 0 0 8 0V3M12 14v7"/>', open(host) {
  const O = opslag('stemmen', { wat: 'gitaar' }), s = O.lees(); let stream = null, stop = null, weg = false, toon = null, mik = -1;
  const snaar = nr => { const n = M.noot(M.hertz(nr)); return n.naam + n.octaaf; };
  function scherm() {
    const S = M.SNAREN[s.wat];
    host.innerHTML = `${kiesChips('wat', [...Object.entries(M.SNAREN).map(([k, x]) => [k, x.naam]), ['alles', 'Alle tonen']], s.wat)}<div class="stemw" id="sw"><div class="mega" id="nt">–</div><div class="wijs"><i id="wz"></i></div><div class="mid" id="zg" style="min-height:26px" aria-live="polite">${stream ? 'Speel een snaar aan' : ''}</div></div>
      ${S ? `<div class="snaren">${S.l.map(nr => `<button type="button" data-nr="${nr}">${snaar(nr)}</button>`).join('')}</div><p class="muted small mid" style="margin:0">Tik op een snaar om te horen hoe hij hoort te klinken.</p>` : ''}${stream ? '' : '<button class="btn wide" type="button" data-luister>Luisteren aanzetten</button>'}`;
  }
  async function begin() {
    try {
      if (!navigator.mediaDevices) throw new Error('geen');
      const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); if (weg) { st.getTracks().forEach(t => t.stop()); return; } stream = st;
    } catch (e) { if (!weg) toast(foutTekst(e, 'microfoon'), 5000); return; }
    const ac = geluid.klaar(), an = ac.createAnalyser(), bron = ac.createMediaStreamSource(stream), b = new Float32Array(4096); an.fftSize = 4096; bron.connect(an); W2.awake(true); scherm();
    let laatst = 0, l = [], stil = 0;
    const lus = elkeTik(nu => {
      if (nu - laatst < 90 || toon) return; laatst = nu; an.getFloatTimeDomainData(b); const hz = M.toonhoogte(b, ac.sampleRate);
      if (!hz) { if (++stil > 12 && l.length) { l = []; wijs(0); } return; } stil = 0; l = l.concat(hz).slice(-5); wijs(l.slice().sort((x, y) => x - y)[l.length >> 1]);
    });
    stop = () => { lus(); bron.disconnect(); stream.getTracks().forEach(t => t.stop()); W2.awake(false); };
  }
  function wijs(hz) {
    const S = M.SNAREN[s.wat], nt = $('#nt', host); if (!nt) return;
    if (!hz) { nt.textContent = '–'; $('#zg', host).textContent = 'Speel een snaar aan'; $('#sw', host).className = 'stemw'; $('#wz', host).style.left = '50%'; return; }
    let nr = M.noot(hz).nr; if (S) nr = S.l.slice().sort((a, b) => Math.abs(1200 * Math.log2(hz / M.hertz(a))) - Math.abs(1200 * Math.log2(hz / M.hertz(b))))[0];
    const c = Math.round(1200 * Math.log2(hz / M.hertz(nr))), goed = Math.abs(c) < 6; if (goed && mik !== nr) { mik = nr; tril(20); } else if (!goed) mik = -1;
    nt.textContent = snaar(nr); $('#wz', host).style.left = 50 + R.klem(c, -50, 50) * .9 + '%'; $('#sw', host).className = 'stemw' + (goed ? ' goed' : '');
    $('#zg', host).textContent = goed ? 'Goed zo!' : c < 0 ? 'Te laag: draai strakker' : 'Te hoog: draai losser';
    $$('[data-nr]', host).forEach(x => x.classList.toggle('on', +x.dataset.nr === nr));
  }
  /** Laat de snaar horen: een toon met een paar boventonen die uitsterft. */
  function speel(nr) {
    const ac = geluid.klaar(); if (!ac) return; if (toon) toon.forEach(o => { try { o.stop(); } catch (e) { /* was al klaar */ } }); const t = ac.currentTime;
    toon = [1, 2, 3, 4].map((k, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = M.hertz(nr) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime([.3, .2, .1, .05][i], t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + 2.4 / Math.sqrt(k)); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 2.5); return o; });
    const dit = toon; toon[0].onended = () => { if (toon === dit) toon = null; };
  }
  host.onclick = e => { const kn = e.target.closest('button'); if (!kn) return; const d = kn.dataset; if (d.wat) { s.wat = d.wat; O.zet(s); scherm(); } else if (d.nr) speel(+d.nr); else if ('luister' in d) begin(); };
  scherm();
  return () => { weg = true; if (stop) stop(); if (toon) toon.forEach(o => { try { o.stop(); } catch (e) { /* was al klaar */ } }); };
} };
