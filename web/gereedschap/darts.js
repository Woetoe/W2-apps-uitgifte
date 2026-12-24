// gereedschap: darts. Negen spellen, tegen elkaar of tegen de computer (het rekenwerk staat in dartspel.js en reken.js).
'use strict';
GS.darts = { naam: 'Darts', groep: 'Spel en sport', pad: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>', open(host) {
  const S = window.DartSpel, O = opslag('darts', { namen: ['Speler 1', 'Speler 2'], start: 501, dubbel: true, st: null, oud: [] }), s = O.lees();
  const ST = opslag('dartstand', { l: [] });
  s.spelers = s.spelers || s.namen.map(naam => ({ naam, bot: null })); s.spel = s.spel || '501'; s.opt = s.opt || {}; s.legs = s.legs == null ? 3 : s.legs;
  let in_ = '', m = 1, wacht = 0, bezig = false, worp = [], zoek = '';
  const bewaar = () => O.zet(s), g = () => S.SPEL[s.spel], is501 = () => s.spel === '501', wieNu = () => s.st.spelers[s.st.beurt];
  const klaarNu = () => (s.st.spel ? !!s.st.uit : !!s.st.klaar);
  const botNaam = b => `${S.NIVEAU[b].e} Computer`;

  // ---------------------------------------------------------------- kiezen
  function spelers() {
    const max = is501() ? 6 : g().max; while (s.spelers.length > max) s.spelers.pop();
    return `<h2>Wie doen mee?</h2><div class="list">${s.spelers.map((x, i) => (x.bot == null ? `<input class="in" data-naam="${i}" maxlength="18" value="${esc(x.naam)}" aria-label="Naam van speler ${i + 1}">`
      : `<select class="in" data-bot="${i}" aria-label="Hoe goed gooit de computer?">${S.NIVEAU.map((n, k) => `<option value="${k}" ${k === x.bot ? 'selected' : ''}>${n.e} Computer: ${n.naam}</option>`).join('')}</select>`)).join('')}</div>
      <div class="btns"><button class="btn q" type="button" data-erbij ${s.spelers.length >= max ? 'disabled' : ''}>Speler erbij</button><button class="btn q" type="button" data-pc ${s.spelers.length >= max&& max > 2 ? 'disabled' : ''}>Tegen de computer</button><button class="btn q" type="button" data-eraf ${s.spelers.length < 2 ? 'disabled' : ''}>Laatste weg</button></div>`;
  }
  function kies() {
    W2.awake(false); stil();
    const uitleg = is501() ? 'Je begint op 501 en gooit jezelf terug naar precies nul. Tik na je beurt in hoeveel je met drie pijlen hebt gegooid, of voer ze één voor één in.' : g().uitleg;
    const o = is501() ? `<h2>Vanaf</h2>${kiesChips('start', [101, 301, 501, 701].map(n => [n, n]), s.start)}<h2>Uitgooien</h2>${kiesChips('dub', [['1', 'Met een dubbel'], ['0', 'Maakt niet uit']], s.dubbel ? '1' : '0')}<h2>Wie wint?</h2>${kiesChips('legs', [[1, 'Eerste leg'], [2, '2 legs'], [3, '3 legs'], [5, '5 legs'], [0, 'Eindeloos']], s.legs)}`
      : Object.entries(g().opties).map(([k, x]) => `<h2>${x.naam}</h2><div class="chips">${x.keuze.map(([v, t]) => `<button type="button" data-o="${k}" data-v="${v}" class="${S.metStd(s.spel, s.opt[s.spel])[k] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`).join('');
    host.innerHTML = `<div class="dsp">${[['501', { naam: '501', e: '🎯', zin: 'De klassieker: precies op nul uitkomen.' }], ...Object.entries(S.SPEL)].map(([k, x]) => `<button type="button" data-spel="${k}" class="${k === s.spel ? 'on' : ''}"><i>${x.e}</i><span><b>${x.naam}</b><small>${x.zin}</small></span></button>`).join('')}</div>
      <div class="card" id="gekozen">${uitleg}</div>${o}${spelers()}
      <button class="btn wide" type="button" data-begin>Game on!</button><h2>Uitgooien opzoeken</h2><div class="card"><input class="in num" id="zk" inputmode="numeric" maxlength="3" placeholder="Hoeveel moet je nog? Bijvoorbeeld 121" value="${esc(zoek)}" aria-label="Hoeveel moet je nog"><div class="mid" id="zu" style="margin-top:10px;min-height:28px">${zoekUit()}</div></div>${stand()}`;
  }
  const zoekUit = () => { const n = +zoek; if (!zoek) return '<span class="muted">Dan zie je welke pijlen je nodig hebt.</span>'; const u = R.uitgooi(n); return u ? `<b style="font-size:20px">${u.join(' · ')}</b>` : `<span class="muted">${n > 170 ? 'Boven de 170 kan het niet in één beurt.' : 'Dat kan niet in één beurt.'}</span>`; };
  /** Eigen cijfers per naam, alleen op deze telefoon. */
  function stand() {
    const l = ST.lees().l; if (!l.length) return '';
    const per = {}; l.forEach(p => p.s.forEach((x, i) => { if (x.pc) return; const q = per[x.n] = per[x.n] || { n: 0, w: 0, gem: 0, n180: 0, uit: 0 }; q.n++; if (p.w.includes(i) && p.s.length > 1) q.w++; q.gem = Math.max(q.gem, x.gem || 0); q.n180 += x.n180 || 0; q.uit = Math.max(q.uit, x.uit || 0); }));
    return `<h2>Jullie cijfers</h2><div class="list">${Object.entries(per).sort((a, b) => b[1].w - a[1].w || b[1].n - a[1].n).slice(0, 8).map(([n, q]) => `<div class="card"><b>${esc(n)}</b><div class="muted">${q.n} ${q.n === 1 ? 'potje' : 'potjes'}, ${q.w} gewonnen${q.gem ? ` · beste gemiddelde ${R.nl(q.gem, 1)}` : ''}${q.n180 ? ` · ${q.n180}× 180` : ''}${q.uit ? ` · hoogste uitgooi ${q.uit}` : ''}</div></div>`).join('')}</div>
      <h2>Laatste potjes</h2><div class="card">${l.slice(0, 6).map(p => `<div class="check" style="cursor:default"><span class="t">${esc(p.sp)}<small class="muted" style="display:block">${new Date(p.d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}</small></span><b>${p.s.map((x, i) => `${p.w.includes(i) && p.s.length > 1 ? '🏆 ' : ''}${esc(x.n)} ${x.p}`).join('<br>')}</b></div>`).join('')}</div>`;
  }
  function legVast(w) {
    const st = s.st, l = ST.lees().l;
    l.unshift({ d: Date.now(), sp: st.spel ? S.SPEL[st.spel].naam : String(st.start), w, s: st.spelers.map(x => (st.spel ? { n: x.naam, pc: x.bot != null, p: x.punten } : { n: x.naam, pc: x.bot != null, p: x.legs, gem: Math.round(R.dartsGem(x) * 10) / 10, n180: x.n180, uit: x.uit })) });
    ST.zet({ l: l.slice(0, 100) });
  }

  // ---------------------------------------------------------------- het dartbord
  /** De ringen zijn breder dan echt, zodat je er met een vinger op kunt tikken. */
  function bord(d) {
    const P = (r, a) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`, stuk = Math.PI / 20;
    const vak = (i, a, b, mm) => { const h = i * Math.PI / 10, n = S.BORD[i], doel = d && d.n === n && d.m === mm; return `<path data-p="${n},${mm}" class="${doel ? 'doel' : ''}" d="M${P(a, h - stuk)}L${P(b, h - stuk)}A${b} ${b} 0 0 1 ${P(b, h + stuk)}L${P(a, h + stuk)}A${a} ${a} 0 0 0 ${P(a, h - stuk)}Z" fill="${mm === 1 ? (i % 2 ? '#efe6cf' : '#23242c') : i % 2 ? '#2f8a4e' : '#c8372d'}"/>`; };
    const l = []; S.BORD.forEach((n, i) => { l.push(vak(i, 80, 97, 2), vak(i, 63, 80, 1), vak(i, 46, 63, 3), vak(i, 21, 46, 1)); }); l.sort((a, b) => a.includes('"doel"') - b.includes('"doel"'));
    return `<svg class="dbord" viewBox="-116 -116 232 232" role="group" aria-label="Dartbord: tik waar de pijl zit"><circle r="115" fill="#101117" data-p="0,1"/>${l.join('')}<circle r="21" data-p="25,1" class="${d && d.n === 25 && d.m === 1 ? 'doel' : ''}" fill="#2f8a4e"/><circle r="10" data-p="25,2" class="${d && d.n === 25 && d.m === 2 ? 'doel' : ''}" fill="#c8372d"/>${S.BORD.map((n, i) => `<text x="${(106 * Math.sin(i * Math.PI / 10)).toFixed(1)}" y="${(-106 * Math.cos(i * Math.PI / 10) + 4.5).toFixed(1)}">${n}</text>`).join('')}</svg>`;
  }
  const knoppen = () => `<div class="seg">${[[1, 'Enkel'], [2, 'Dubbel'], [3, 'Triple']].map(([k, t]) => `<button type="button" data-m="${k}" class="${m === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="rek" style="grid-template-columns:repeat(5,1fr)">${Array.from({ length: 20 }, (_, i) => `<button type="button" data-n="${i + 1}">${i + 1}</button>`).join('')}</div>`;
  const invoer = () => `${s.toets ? knoppen() : bord(st501() ? doel501() : S.doel(s.st))}<div class="btns"><button class="btn q" type="button" data-p="0,1">Mis</button>${s.toets ? '<button class="btn q" type="button" data-p="25,1">25</button><button class="btn q" type="button" data-p="25,2">Bull</button>' : ''}<button class="btn q" type="button" data-inv>${s.toets ? 'Dartbord' : 'Knoppen'}</button></div>`;

  // ---------------------------------------------------------------- het potje
  const st501 = () => !s.st.spel, som = l => l.reduce((a, p) => a + S.waarde(p), 0);
  const hulp = () => { const p = wieNu(), u = s.st.dubbel ? R.uitgooi(p.rest - som(worp)) : null; return u && u.length <= 3 - worp.length ? u : null; };
  function doel501() { const u = hulp(), t = u ? u[0] : 'T20'; return t === 'Bull' ? { n: 25, m: 2 } : { n: +t.replace(/\D/g, ''), m: { T: 3, D: 2 }[t[0]] || 1 }; }
  const pijltjes = l => `<div class="pijlen">${[0, 1, 2].map(i => `<b class="${l[i] ? 'er' : ''}">${l[i] ? S.naam(l[i]) : '·'}</b>`).join('')}</div>`;
  const kaart = (x, i, groot, klein) => `<div class="p${i === s.st.beurt && !klaarNu() ? ' aan' : ''}"><span>${x.bot != null ? botNaam(x.bot) : esc(x.naam)}</span><b>${groot}</b>${klein.map(k => `<small>${k || '&nbsp;'}</small>`).join('')}</div>`;
  function kaarten() {
    const st = s.st;
    if (st501()) return st.spelers.map((x, i) => kaart(x, i, x.rest - (i === st.beurt ? som(worp) : 0), [x.laatst === 'dood' ? 'Dood' : x.laatst == null ? '' : 'Gooide ' + x.laatst, `${st.tot === 1 ? '' : `${x.legs}${st.tot ? ' van ' + st.tot : ''} ${x.legs === 1 && !st.tot ? 'leg' : 'legs'} · `}gem. ${R.nl(R.dartsGem(x), 1)}`])).join('');
    return st.spelers.map((x, i) => kaart(x, i, st.spel === 'ox' ? (i ? '⭕' : '❌') : st.spel === 'killer' ? `<i>${'❤️'.repeat(x.punten) || '☠️'}</i>` : x.punten, [S.SPEL[st.spel].regel(st, x)])).join('');
  }
  /** Het lijstje bij Cricket en het veld bij Drie op een rij. */
  function extra() {
    const st = s.st;
    if (st.spel === 'cricket') return `<div class="card krijt"><table><tr><th></th>${st.spelers.map((x, i) => `<th class="${i === st.beurt && !st.uit ? 'aan' : ''}"><span>${x.bot != null ? S.NIVEAU[x.bot].e + ' Computer' : esc(x.naam)}</span>${st.o.punten ? `<b>${x.punten}</b>` : ''}</th>`).join('')}</tr>${S.CR.map((n, k) => `<tr class="${st.spelers.every(x => x.dicht[k] > 2) ? 'weg' : ''}"><th>${n === 25 ? 'Bull' : n}</th>${st.spelers.map(x => `<td aria-label="${x.dicht[k]} keer">${['', '╱', '╳', '⊗'][x.dicht[k]]}</td>`).join('')}</tr>`).join('')}</table></div>`;
    if (st.spel === 'ox') return `<div class="oxo">${st.vak.map((n, i) => `<div class="${['', 'x', 'o'][st.van[i] + 1]}">${st.van[i] < 0 ? (n === 25 ? 'Bull' : n) : st.van[i] ? '⭕' : '❌'}</div>`).join('')}</div>`;
    return '';
  }
  const totaal = () => `<div class="mega" style="font-size:60px" id="in">${in_ || '0'}</div><div class="chips" style="justify-content:center">${[26, 41, 45, 60, 85, 100, 140, 180].map(n => `<button type="button" data-snel="${n}">${n}</button>`).join('')}</div>
    <div class="rek" style="grid-template-columns:repeat(3,1fr)">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].map(t => `<button type="button" data-t="${t}" class="${t === 'OK' ? 'is' : t === '⌫' ? 'op' : ''}">${t}</button>`).join('')}</div>`;
  function einde() {
    const st = s.st, w = st501() ? [st.klaar - 1] : st.uit, n = w.map(i => (st.spelers[i].bot != null ? 'De computer' : esc(st.spelers[i].naam)));
    const zin = st.spelers.length < 2 ? (w.length ? `Klaar! ${st501() ? 'Uitgegooid' : st.spelers[0].punten + (st.spel === 'rondje' ? ' vakken in ' + st.spelers[0].pijlen + ' pijlen' : ' punten')}` : 'Afgelopen: je punten zijn op') : n.length > 1 ? `Gelijk: ${n.join(' en ')}` : `${n[0]} wint!`;
    return `<div class="card acc mid"><div style="font-size:44px">${w.length ? '🏆' : '🎯'}</div><b style="font:800 26px var(--f-display)">${zin}</b>${st501() ? st.spelers.map(x => `<div class="muted">${x.bot != null ? 'Computer' : esc(x.naam)}: ${x.legs} ${x.legs === 1 ? 'leg' : 'legs'}, gemiddeld ${R.nl(R.dartsGem(x), 1)}${x.n180 ? `, ${x.n180}× 180` : ''}${x.uit ? `, hoogste uitgooi ${x.uit}` : ''}</div>`).join('') : ''}</div>
      <div class="btns"><button class="btn q" type="button" data-klaar>Ander spel</button><button class="btn" type="button" data-weer>Nog een potje</button></div>`;
  }
  function spel() {
    const st = s.st, af = klaarNu(), p = wieNu(), pc = !af && p.bot != null, l = st501() ? worp : st.worp, u = st501() && !af ? hulp() : null;
    const wat = af ? '' : pc ? `<span class="muted">De computer gooit…</span>` : u ? `Uitgooien: <b>${u.join(' · ')}</b>` : st.wat ? `<b>${esc(st.wat)}</b>` : `<span class="muted">${esc(p.naam)} gooit</span>`;
    const vorig = !st501() && st.vorig ? `<div class="muted small mid">${esc(st.spelers[st.vorig.wie].bot != null ? 'Computer' : st.spelers[st.vorig.wie].naam)} gooide ${st.vorig.worp.map(S.naam).join(' · ')}</div>` : '';
    host.innerHTML = `${st.spel === 'cricket' ? '' : `<div class="dp">${kaarten()}</div>`}${extra()}${af ? einde() : `${/^(cricket|ox)$/.test(st.spel) && !pc && !st.wat ? '' : `<div class="mid">${wat}</div>`}${pc || !st501() || s.per ? pijltjes(l) : ''}${pc ? '' : st501() ? `<div class="seg">${[['0', 'Hele beurt'], ['1', 'Pijl voor pijl']].map(([k, t]) => `<button type="button" data-per="${k}" class="${(s.per ? '1' : '0') === k ? 'on' : ''}">${t}</button>`).join('')}</div>${s.per ? invoer() : totaal()}` : invoer()}${vorig}`}
      <div class="btns"><button class="btn q" type="button" data-terug ${s.oud.length || worp.length && !pc ? '' : 'disabled'}>${st501() && !s.per ? 'Beurt' : 'Pijl'} terug</button>${af ? '' : '<button class="btn q" type="button" data-stop>Stoppen</button>'}</div>`;
  }
  function stil() { clearTimeout(wacht); wacht = 0; }
  /** Tekenen, en is de computer aan de beurt, dan gooit hij na even wachten. */
  function verder() { stil(); spel(); if (!klaarNu() && wieNu().bot != null) wacht = setTimeout(botStap, 800); }
  let plan = null;
  function botStap() {
    const x = wieNu(); tril(8); geluid.piep(300, .03, 0, .1);
    if (!st501()) { zet(S.pijl(s.st, S.botPijl(S.doel(s.st), x.bot))); return; }
    if (!plan) plan = S.botBeurt(x.rest, s.st.dubbel, x.bot, R.uitgooi);
    if (worp.length < plan.worp.length) { worp.push(plan.worp[worp.length]); spel(); wacht = setTimeout(botStap, worp.length < plan.worp.length ? 600 : 1100); return; }
    const b = plan; plan = null; beurt(b.dood ? 0 : b.score, b.pijlen, b.dood);
  }
  function zet(n) {
    s.st = n; if (n.uit) { legVast(n.uit); geluid.alarm(); tril([200, 100, 200]); }
    bewaar(); verder();
  }
  /** Bewaar de stand voor "terug" (alleen vóór een worp van een mens). */
  const onthoud = () => { s.oud = s.oud.concat(JSON.stringify(s.st)).slice(-90); };
  function beurt(score, n, dood) {
    const wie = wieNu(), r = R.dartsBeurt(s.st, score, n, dood); if (wie.bot == null) onthoud();
    s.st = r.st; in_ = ''; worp = []; m = 1; const nm = wie.bot != null ? 'de computer' : wie.naam;
    if (r.wat === 'klaar') { s.st.klaar = s.st.beurt + 1; legVast([s.st.beurt]); geluid.alarm(); }
    else if (r.wat === 'leg') { toast(`🎯 Leg voor ${nm}!`, 3500); geluid.alarm(); } else if (r.wat === 'dood') toast('Dood: de punten tellen niet.'); else if (score === 180) { toast('Honderdtachtig! 🎯🎯🎯', 3500); geluid.alarm(); }
    bewaar(); verder();
  }
  async function pijlen(score) {
    const u = R.uitgooi(score), min = s.st.dubbel && u ? u.length : score > 120 ? 3 : score > 60 ? 2 : 1;
    if (min === 3) return 3;
    return (await sheet('Uitgegooid!', '<div>Met hoeveel pijlen?</div>', [1, 2, 3].filter(n => n >= min).map(n => ({ label: String(n), value: n }))).done).value;
  }
  async function gooi(score) {
    const wie = wieNu(); if (bezig) return;
    if (R.dartsBeurt(s.st, score, 3).wat === 'fout') { in_ = ''; spel(); toast(score === wie.rest ? `${score} kun je niet met een dubbel uitgooien.` : `${score} kan niet met drie pijlen.`); return; }
    let n = 3; if (score === wie.rest) { bezig = true; n = await pijlen(score); bezig = false; if (!n) return; }
    beurt(score, n);
  }
  function los(p) {
    if (!S.mag(p)) { toast('Een triple bull bestaat niet.'); return; }
    tril(10); m = 1;
    if (!st501()) { onthoud(); zet(S.pijl(s.st, p)); return; }
    worp.push(p); const over = wieNu().rest - som(worp), d = s.st.dubbel, dood = over < 0 || (d && (over === 1 || (over === 0 && p.m !== 2)));
    if (dood || over === 0 || worp.length > 2) beurt(dood ? 0 : som(worp), worp.length, dood); else spel();
  }
  function begin() {
    const l = s.spelers.map((x, i) => ({ naam: x.naam.trim() || 'Speler ' + (i + 1), bot: x.bot }));
    if (is501()) { s.st = R.dartsNieuw(l.map(x => x.naam), s.start, s.dubbel, s.legs); l.forEach((x, i) => { s.st.spelers[i].bot = x.bot; }); }
    else {
      if (l.length < g().min) { toast('Voor dit spel heb je minstens twee spelers nodig. Je kunt ook tegen de computer.'); return; }
      s.st = S.nieuw(s.spel, l, s.opt[s.spel], () => R.loot(1e6) / 1e6);
    }
    s.oud = []; in_ = ''; worp = []; plan = null; m = 1; W2.awake(true); scrollTo(0, 0); bewaar(); verder();
  }
  const weg = () => { stil(); s.st = null; s.oud = []; worp = []; plan = null; kies(); scrollTo(0, 0); };
  function terug() { stil(); plan = null; in_ = ''; if (worp.length && wieNu().bot == null) worp.pop(); else { worp = []; if (s.oud.length) { if (klaarNu()) { const l = ST.lees().l; ST.zet({ l: l.slice(1) }); } s.st = JSON.parse(s.oud.pop()); } } }
  host.oninput = e => { if (e.target.dataset.naam) { s.spelers[+e.target.dataset.naam].naam = e.target.value; bewaar(); } else if (e.target.id === 'zk') { zoek = e.target.value.replace(/\D/g, ''); $('#zu', host).innerHTML = zoekUit(); } };
  host.onchange = e => { if (e.target.dataset.bot) { s.spelers[+e.target.dataset.bot].bot = +e.target.value; bewaar(); } };
  /** Knoppen op het keuzescherm en in het spel: data-naam van de knop, en wat hij doet. */
  const DOE = {
    spel(v) { s.spel = v; }, start(v) { s.start = +v; }, dub(v) { s.dubbel = v === '1'; }, legs(v) { s.legs = +v; }, o(v, d) { s.opt[s.spel] = Object.assign({}, s.opt[s.spel], { [v]: +d.v }); },
    erbij() { s.spelers.push({ naam: 'Speler ' + (s.spelers.length + 1), bot: null }); }, eraf() { s.spelers.pop(); }, pc() { const l = s.spelers; if (l.length === 2 && /^Speler 2$/.test(l[1].naam) || l.length >= (is501() ? 6 : g().max)) l.pop(); l.push({ naam: 'Computer', bot: 1 }); }
  };
  host.onclick = async e => {
    const q = x => e.target.closest(x), kn = q('button,[data-p]'); if (!kn) return; const d = kn.dataset;
    if (!s.st) {
      if ('begin' in d) { begin(); return; }
      const k = Object.keys(DOE).find(x => x in d); if (k) { DOE[k](d[k], d); bewaar(); kies(); if (k === 'spel') $('#gekozen', host).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } return;
    }
    if ('klaar' in d) { weg(); bewaar(); return; } if ('weer' in d) { begin(); return; }
    if ('terug' in d) { terug(); bewaar(); verder(); return; }
    if ('stop' in d) { if (await bevestig('Dit potje stoppen?', 'Stoppen')) { weg(); bewaar(); } return; }
    if (klaarNu() || wieNu().bot != null) return;
    if (d.p) { const [n, k] = d.p.split(',').map(Number); los({ n, m: k }); } else if (d.n) los({ n: +d.n, m });
    else if (d.m) { m = +d.m; spel(); } else if ('inv' in d) { s.toets = !s.toets; bewaar(); spel(); } else if (d.per) { s.per = d.per === '1'; in_ = ''; worp = []; bewaar(); spel(); }
    else if (d.snel) gooi(+d.snel);
    else if (d.t === 'OK') gooi(+(in_ || 0)); else if (d.t) { in_ = d.t === '⌫' ? in_.slice(0, -1) : (in_ + d.t).replace(/^0+/, '').slice(0, 3); $('#in', host).textContent = in_ || '0'; }
  };
  if (s.st) { W2.awake(true); verder(); } else kies();
  return () => { stil(); W2.awake(false); };
} };
