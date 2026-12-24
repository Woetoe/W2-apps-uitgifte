// gereedschap: spel en sport (toernooi, scoreblad, judoklok). Het rekenwerk staat in rekenmeer.js.
'use strict';
/* exported M, namenLijst */
const M = window.RekenMeer;
/** Lijst met namen die je kunt aanpassen, met erbij en eraf. */
const namenLijst = (l, max, wat) => `<div class="list">${l.map((n, i) => `<input class="in" data-naam="${i}" maxlength="18" value="${esc(n)}" aria-label="Naam ${i + 1}">`).join('')}</div><div class="btns"><button class="btn q" type="button" data-erbij ${l.length >= max ? 'disabled' : ''}>${wat} erbij</button><button class="btn q" type="button" data-eraf ${l.length < 3 ? 'disabled' : ''}>Laatste weg</button></div>`;

// ---------------------------------------------------------------- toernooi
GS.toernooi = { naam: 'Toernooi', groep: 'Spel en sport', pad: '<path d="M4 5h5v5h5M4 15h5v-5M14 10h6M4 19h5"/>', open(host) {
  const O = opslag('toernooi', { namen: ['Speler 1', 'Speler 2', 'Speler 3', 'Speler 4'], soort: 'poule', win: 3, t: null }), s = O.lees(); let tab = 'partijen';
  const nm = i => (i == null ? '<span class="muted">Nog niet bekend</span>' : i < 0 ? '<span class="muted">Vrij</span>' : esc(s.t.namen[i]));
  function kies() {
    host.innerHTML = `<h2>Hoe spelen jullie?</h2>${kiesChips('soort', [['poule', 'Iedereen tegen iedereen'], ['schema', 'Afvallen']], s.soort)}${s.soort === 'poule' ? `<h2>Punten voor winst</h2>${kiesChips('win', [[2, '2'], [3, '3']], s.win)}` : ''}
      <h2>Wie doen mee?</h2>${namenLijst(s.namen, 16, 'Speler')}<button class="btn wide" type="button" data-begin>Loten en beginnen</button><p class="muted small mid" style="margin:0">Voor darts, tafeltennis, FIFA, bordspellen, noem maar op.</p>`;
  }
  function poule() {
    const t = s.t, r = M.poule(t.namen.length), l = M.ranglijst(t.namen.length, t.w, t.win), tot = r.flat().length, n = Object.keys(t.w).length;
    const klaar = n === tot, top = `<div class="card${klaar ? ' acc mid' : ' mid'}">${klaar ? `🏆 <b>${nm(l[0].i)} wint!</b>` : `${n} van ${tot} partijen gespeeld`}</div><div class="seg">${[['partijen', 'Partijen'], ['stand', 'Stand']].map(([k, x]) => `<button type="button" data-tab="${k}" class="${tab === k ? 'on' : ''}">${x}</button>`).join('')}</div>`;
    if (tab === 'stand') return top + `<div class="card tst"><table><tr><th></th><th></th><th>G</th><th>W</th><th>+/−</th><th>P</th></tr>${l.map((x, i) => `<tr><th>${i + 1}</th><td>${nm(x.i)}</td><td>${x.g}</td><td>${x.w}</td><td>${x.voor - x.tegen > 0 ? '+' : ''}${x.voor - x.tegen}</td><th>${x.p}</th></tr>`).join('')}</table></div>`;
    return top + r.map((x, i) => `<h2>Ronde ${i + 1}</h2><div class="list">${x.map(([a, b]) => { const u = t.w[a + '-' + b]; return `<button class="row" type="button" data-partij="${a}-${b}"><span class="grow"><b>${nm(a)}</b><b>${nm(b)}</b></span><span class="end num" style="font-size:19px;font-weight:800;color:var(--text)">${u ? u[0] + '<br>' + u[1] : '<span class="muted" style="font-size:14px">Uitslag</span>'}</span></button>`; }).join('')}</div>`).join('');
  }
  function schema() {
    const r = M.schema(s.t.namen.length, s.t.w), w = r[r.length - 1][0].w;
    return `<div class="card${w != null ? ' acc' : ''} mid">${w != null ? `🏆 <b>${nm(w)} wint het toernooi!</b>` : 'Tik op wie er wint. Nog eens tikken haalt het weg.'}</div>` + r.map((x, i) => `<h2>${M.rondeNaam(i, r.length)}</h2><div class="list">${x.map((p, k) => `<div class="duel">${[p.a, p.b].map((q, z) => `<button type="button" data-duel="${i}-${k}" data-z="${z}" class="${p.w != null && p.w === q ? 'on' : ''}" ${p.a == null || p.b == null || p.a < 0 || p.b < 0 ? 'disabled' : ''}>${nm(q)}</button>`).join('')}</div>`).join('')}</div>`).join('');
  }
  function spel() { host.innerHTML = (s.t.soort === 'poule' ? poule() : schema()) + '<button class="btn danger wide" type="button" data-stop>Nieuw toernooi</button>'; }
  async function uitslag(k) {
    const [a, b] = k.split('-').map(Number), u = s.t.w[k] || ['', ''], v = (n, i, w) => `<label class="f">${nm(i)}<input class="in num" name="${n}" inputmode="numeric" maxlength="4" value="${w}" style="font-size:24px;text-align:center"></label>`;
    const ok = f => (/^\d+$/.test(f.a) && /^\d+$/.test(f.b) ? '' : 'Vul bij allebei een getal in.');
    const r = await sheet('Uitslag', `<div class="grid2">${v('a', a, u[0])}${v('b', b, u[1])}</div>`, [{ label: s.t.w[k] ? 'Wissen' : 'Annuleren', value: s.t.w[k] ? 'weg' : null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: ok }], { focus: true }).done;
    if (r.value === 'ok') s.t.w[k] = [+r.form.a, +r.form.b]; else if (r.value === 'weg') delete s.t.w[k]; else return;
    O.zet(s); spel();
  }
  /** Een andere winnaar in een eerdere ronde: wat daarna kwam klopt dan niet meer. */
  function duel(k, z) { const w = s.t.w, [r, i] = k.split('-').map(Number); if (w[k] === z) delete w[k]; else w[k] = z; for (let q = r + 1, j = i >> 1; q < 6; q++, j >>= 1) delete w[q + '-' + j]; }
  host.oninput = e => { if (e.target.dataset.naam) { s.namen[+e.target.dataset.naam] = e.target.value; O.zet(s); } };
  host.onclick = async e => {
    const kn = e.target.closest('button'); if (!kn) return; const d = kn.dataset;
    if (d.soort) s.soort = d.soort; else if (d.win) s.win = +d.win; else if ('erbij' in d) s.namen.push('Speler ' + (s.namen.length + 1)); else if ('eraf' in d) s.namen.pop();
    else if ('begin' in d) { s.t = { soort: s.soort, win: s.win, w: {}, namen: M.teams(s.namen.map((x, i) => x.trim() || 'Speler ' + (i + 1)), 1, R.loot)[0] }; tab = 'partijen'; scrollTo(0, 0); }
    else if (d.tab) tab = d.tab; else if (d.partij) { uitslag(d.partij); return; } else if (d.duel) duel(d.duel, +d.z);
    else if ('stop' in d) { if (!(await bevestig('Dit toernooi weggooien?', 'Weggooien', true))) return; s.t = null; scrollTo(0, 0); } else return;
    O.zet(s); if (s.t) spel(); else kies();
  };
  if (s.t) spel(); else kies();
} };

// ---------------------------------------------------------------- scoreblad: punten per ronde
GS.scoreblad = { naam: 'Scoreblad', groep: 'Spel en sport', pad: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 8h14M12 8v13M8 12h1M15 12h1M8 16h1M15 16h1"/>', open(host) {
  const O = opslag('scoreblad', { namen: ['Speler 1', 'Speler 2', 'Speler 3'], hoog: true, r: [], bezig: false }), s = O.lees();
  const tot = i => s.r.reduce((a, x) => a + (x[i] || 0), 0);
  function kies() { host.innerHTML = `<h2>Wie wint?</h2>${kiesChips('hoog', [['1', 'De meeste punten'], ['0', 'De minste punten']], s.hoog ? '1' : '0')}<h2>Wie doen mee?</h2>${namenLijst(s.namen, 8, 'Speler')}<button class="btn wide" type="button" data-begin>Beginnen</button><p class="muted small mid" style="margin:0">Voor kaartspellen en bordspellen waarbij je elke ronde punten opschrijft.</p>`; }
  function blad() {
    const t = s.namen.map((x, i) => tot(i)), best = s.hoog ? Math.max(...t) : Math.min(...t), kop = i => (s.r.length && t[i] === best ? '👑 ' : '');
    host.innerHTML = `<div class="card tst rond"><table><tr><th></th>${s.namen.map(n => `<th>${esc(n)}</th>`).join('')}</tr><tr class="tot"><th>Totaal</th>${t.map((x, i) => `<th>${kop(i)}${x}</th>`).join('')}</tr>${s.r.map((x, k) => `<tr data-r="${k}"><th>${k + 1}</th>${s.namen.map((n, i) => `<td>${x[i]}</td>`).join('')}</tr>`).reverse().join('')}</table></div>
      <button class="btn wide" type="button" data-ronde>Ronde ${s.r.length + 1} invullen</button>${s.r.length ? '<p class="muted small mid" style="margin:0">Tik op een ronde om hem te verbeteren.</p>' : ''}<button class="btn danger wide" type="button" data-stop>Nieuw blad</button>`;
  }
  async function ronde(k) {
    const oud = s.r[k], g = v => Math.trunc(R.getal(String(v).replace('−', '-') || '0'));
    const r = await sheet('Ronde ' + (k + 1), `<div class="list">${s.namen.map((n, i) => `<label class="f">${esc(n)}<input class="in num" name="p${i}" inputmode="text" maxlength="6" value="${oud ? oud[i] : ''}" placeholder="0"></label>`).join('')}</div>`,
      [{ label: oud ? 'Ronde weg' : 'Annuleren', value: oud ? 'weg' : null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: f => (s.namen.some((n, i) => Number.isNaN(g(f['p' + i]))) ? 'Vul alleen getallen in. Minpunten mogen ook.' : '') }], { focus: true }).done;
    if (r.value === 'ok') s.r[k] = s.namen.map((n, i) => g(r.form['p' + i])); else if (r.value === 'weg') s.r.splice(k, 1); else return;
    O.zet(s); blad();
  }
  host.oninput = e => { if (e.target.dataset.naam) { s.namen[+e.target.dataset.naam] = e.target.value; O.zet(s); } };
  host.onclick = async e => {
    const rij = e.target.closest('[data-r]'); if (rij) { ronde(+rij.dataset.r); return; }
    const kn = e.target.closest('button'); if (!kn) return; const d = kn.dataset;
    if (d.hoog) s.hoog = d.hoog === '1'; else if ('erbij' in d) s.namen.push('Speler ' + (s.namen.length + 1)); else if ('eraf' in d) s.namen.pop();
    else if ('begin' in d) { s.namen = s.namen.map((x, i) => x.trim() || 'Speler ' + (i + 1)); s.bezig = true; s.r = []; } else if ('ronde' in d) { ronde(s.r.length); return; }
    else if ('stop' in d) { if (s.r.length && !(await bevestig('Dit blad weggooien?', 'Weggooien', true))) return; s.bezig = false; s.r = []; } else return;
    O.zet(s); if (s.bezig) blad(); else kies();
  };
  if (s.bezig) blad(); else kies();
} };

// ---------------------------------------------------------------- judoklok
GS.judoklok = { naam: 'Judoklok', groep: 'Spel en sport', pad: '<path d="M4 6l8 4 8-4M12 10v4M12 14l-6 6M12 14l6 6"/><circle cx="12" cy="12" r="2.4"/>', open(host) {
  const O = opslag('judoklok', { min: 4, golden: true, yuko: true }); let c = O.lees(), j = null, vol = null, stop = null, oud = [], gepiept = 0;
  const KNOP = [['ippon', 'Ippon'], ['waza', 'Waza-ari'], ['yuko', 'Yuko'], ['shido', 'Shido']], WIE = ['Wit', 'Blauw'];
  function kies() {
    host.innerHTML = `<h2>Wedstrijdtijd</h2>${kiesChips('min', [2, 3, 4, 5].map(n => [n, n + ' min']), c.min)}<h2>Gelijk na de tijd?</h2>${kiesChips('golden', [['1', 'Golden score'], ['0', 'Gelijk is gelijk']], c.golden ? '1' : '0')}<h2>Yuko</h2>${kiesChips('yuko', [['1', 'Telt mee'], ['0', 'Telt niet mee']], c.yuko ? '1' : '0')}
      <button class="btn wide" type="button" data-start>Tafel klaarzetten</button><div class="card muted small">De houdgreep telt zelf: 5 seconden is yuko, 10 is waza-ari en 20 is ippon. Twee keer waza-ari is ippon, drie keer shido is verloren. Je telefoon werkt het fijnst als hij op zijn kant ligt.</div>`;
  }
  const doe = n => { if (n === j) return; oud = oud.concat(JSON.stringify(j)).slice(-40); j = n; teken(Date.now(), true); };
  function begin() {
    j = M.judo(c.min, c.golden, c.yuko); oud = []; gepiept = 0; vol = document.createElement('div'); vol.className = 'vol jk';
    vol.innerHTML = `<div class="jkanten">${WIE.map((n, i) => `<div class="jkant k${i}"><b>${n}</b><div class="jscore" data-s="${i}"></div><div class="jknop">${KNOP.filter(x => c.yuko || x[0] !== 'yuko').map(([k, t]) => `<button type="button" data-wat="${k}" data-i="${i}">${t}</button>`).join('')}</div><button type="button" class="jhoud" data-houd="${i}">Osaekomi</button></div>`).join('')}</div>
      <button type="button" class="jtijd" data-klok><b></b><small></small></button><div class="btns"><button class="btn q" type="button" data-uit>Stoppen</button><button class="btn q" type="button" data-terug>Terug</button><button class="btn q" type="button" data-op>Nieuwe partij</button></div>`;
    document.body.appendChild(vol); W2.awake(true); if (W2.draaien) W2.draaien(true);
    vol.addEventListener('click', async e => {
      const kn = e.target.closest('button'); if (!kn) return; const d = kn.dataset, nu = Date.now(); tril(12);
      if (d.wat) doe(M.judoScore(j, +d.i, d.wat, 1, nu)); else if (d.houd) { gepiept = 0; doe(M.judoHoud(j, +d.houd, nu)); } else if ('klok' in d) { geluid.piep(j.sinds ? 420 : 700, .12, 0, .2); doe(M.judoKlok(j, nu)); }
      else if ('terug' in d) { if (oud.length) { const v = JSON.parse(oud.pop()), t = M.judoTijd(j, nu); if (v.gs === j.gs && !v.houd) { v.al = t; v.sinds = j.sinds ? nu : 0; } else if (v.sinds) { v.al = M.judoTijd(v, nu); v.sinds = nu; } j = v; teken(nu, true); } }
      else if ('op' in d) { if (j.uit || !M.judoTijd(j, nu) || await bevestig('Nieuwe partij beginnen?', 'Nieuwe partij')) { j = M.judo(c.min, c.golden, c.yuko); oud = []; teken(Date.now(), true); } }
      else if ('uit' in d && (j.uit || !M.judoTijd(j, nu) || await bevestig('Partij stoppen?', 'Stoppen'))) weg();
    });
    teken(Date.now(), true); stop = elkeTik(t => teken(t));
  }
  const zet = (el, h) => { if (el._oud !== h) { el._oud = h; el.innerHTML = h; } };
  function teken(nu) {
    const was = j; j = M.judoKijk(j, nu); if (j !== was) { geluid.alarm(); tril([300, 100, 300]); }
    const h = j.houd, t = h ? M.houdTijd(j, nu) : 0, rest = j.gs ? M.judoTijd(j, nu) : Math.max(0, j.ms - M.judoTijd(j, nu));
    if (h) for (const g of [j.yuko ? 5000 : 0, 10000]) if (g && t >= g && gepiept < g) { gepiept = g; geluid.piep(900, .15, 0, .25); }
    vol.querySelectorAll('[data-s]').forEach(el => { const k = j.k[+el.dataset.s]; zet(el, `<span class="g">${k.ippon ? 'IPPON' : k.waza > 1 ? 'IPPON' : `${k.waza}<i>W</i>${j.yuko ? ` ${k.yuko}<i>Y</i>` : ''}`}</span><span class="sh">${k.shido > 2 ? '<em class="r"></em>' : '<em></em>'.repeat(k.shido)}</span>`); el.parentNode.classList.toggle('wint', !!j.uit && j.uit.w === +el.dataset.s); });
    vol.querySelectorAll('[data-houd]').forEach(b => { const ik = h && h.i === +b.dataset.houd; zet(b, ik ? `<b>${Math.floor(t / 1000)}</b> Toketa` : h ? 'Toch deze kant' : 'Osaekomi'); b.classList.toggle('aan', !!ik); });
    const kl = vol.querySelector('.jtijd'); zet(kl.firstChild, j.uit ? (j.uit.w < 0 ? 'Gelijk' : WIE[j.uit.w] + ' wint') : R.klok(rest, !j.gs));
    zet(kl.lastChild, j.uit ? j.uit.hoe : (j.gs ? 'Golden score · ' : '') + (j.sinds ? 'tik voor matte' : 'tik voor hajime')); kl.className = 'jtijd' + (j.uit ? ' af' : j.sinds ? ' aan' : '');
    vol.querySelector('[data-terug]').disabled = !oud.length;
  }
  function weg() { if (stop) stop(); stop = null; if (vol) vol.remove(); vol = null; W2.awake(false); if (W2.draaien) W2.draaien(false); }
  host.onclick = e => { const kn = e.target.closest('button'); if (!kn) return; const d = kn.dataset; if ('start' in d) { begin(); return; } if (d.min) c.min = +d.min; else if (d.golden) c.golden = d.golden === '1'; else if (d.yuko) c.yuko = d.yuko === '1'; else return; O.zet(c); kies(); };
  kies();
  return Object.assign(weg, { terug: () => { if (!vol) return false; vol.querySelector('[data-uit]').click(); return true; } });
} };
