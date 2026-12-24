// gereedschap: rekenen, tellen en kiezen (rekenmachine, eenheden, rekening delen, scorebord, darts, kiezer).
'use strict';

// ---------------------------------------------------------------- rekenmachine
GS.rekenmachine = { naam: 'Rekenmachine', groep: 'Rekenen en tellen', pad: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>', open(host) {
  const O = opslag('reken', { l: [] }), s = O.lees(); let som = '', vers = false;
  const T = ['C', '( )', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '⌫', '0', ',', '='];
  const mooi = x => R.nl(x, 10), uitslag = () => { try { return mooi(R.reken(som)); } catch (e) { return ''; } };
  host.innerHTML = `<div class="uitk"><div class="som" id="som"></div><div class="uit" id="uit"></div></div><div class="rek">${T.map(t => `<button type="button" data-t="${t}" class="${t === '=' ? 'is' : /[\d,]/.test(t) ? '' : 'op'}">${t}</button>`).join('')}</div><div id="ges"></div>`;
  function scherm() {
    $('#som', host).textContent = som; $('#uit', host).textContent = som ? uitslag() : '0';
    $('#ges', host).innerHTML = s.l.length ? `<h2>Eerder</h2><div class="list" style="margin-top:12px">${s.l.map(x => `<button class="row" type="button" data-oud="${esc(x[1])}"><span class="grow"><span class="sub">${esc(x[0])}</span><b>${esc(x[1])}</b></span></button>`).join('')}</div>` : '';
  }
  function druk(t) {
    if (t === 'C') som = '';
    else if (t === '⌫') som = vers ? '' : som.slice(0, -1);
    else if (t === '=') {
      let u; try { u = R.reken(som); } catch (e) { if (som) toast(e.message === 'nul' ? 'Delen door nul kan niet.' : 'Deze som klopt nog niet.'); return; }
      s.l = [[som, mooi(u)], ...s.l].slice(0, 8); O.zet(s); som = mooi(u); vers = true; return;
    } else if (t === '( )') { if (vers) som = ''; const open = (som.match(/\(/g) || []).length - (som.match(/\)/g) || []).length; som += open > 0 && /[\d)%]$/.test(som) ? ')' : '('; }
    else if (/[\d,]/.test(t)) { if (vers) som = ''; if (t !== ',' || !/,\d*$/.test(som)) som += t; }
    else if (t === '−' || som) som = (t === '%' ? som : som.replace(/[+×÷−]$/, '')) + t;
    vers = false; som = som.slice(0, 120);
  }
  host.onclick = e => { const t = e.target.closest('[data-t]'), o = e.target.closest('[data-oud]'); if (t) { druk(t.dataset.t); tril(8); } else if (o) { som = o.dataset.oud; vers = true; } else return; scherm(); };
  const toets = e => { const k = { Enter: '=', '*': '×', '/': '÷', '-': '−', Backspace: '⌫', '.': ',', c: 'C' }[e.key] || e.key; if (T.includes(k)) { e.preventDefault(); druk(k); scherm(); } else if (k === '(' || k === ')') { som += k; scherm(); } };
  document.addEventListener('keydown', toets); scherm();
  return () => document.removeEventListener('keydown', toets);
} };

// ---------------------------------------------------------------- eenheden
GS.eenheden = { naam: 'Eenheden', groep: 'Rekenen en tellen', pad: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>', open(host) {
  const O = opslag('eenheden', { soort: 'lengte', x: '1', per: {} }); const s = O.lees();
  const nu = () => s.per[s.soort] || [R.EENHEDEN[s.soort].van, R.EENHEDEN[s.soort].naar];
  const fmt = v => R.nl(v, Math.abs(v) >= 100 ? 1 : Math.abs(v) >= 1 ? 3 : 6);
  function scherm() {
    const [a, b] = nu(), L = R.EENHEDEN[s.soort].l, kies = (n, w) => `<select class="in" name="${n}">${Object.entries(L).map(([k, x]) => `<option value="${k}" ${k === w ? 'selected' : ''}>${esc(x[0])}</option>`).join('')}</select>`;
    host.innerHTML = `${kiesChips('soort', Object.entries(R.EENHEDEN).map(([k, x]) => [k, x.naam]), s.soort)}
      <div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="grid2"><input class="in num" id="x" inputmode="decimal" value="${esc(s.x)}" aria-label="Hoeveel">${kies('van', a)}</div><button class="btn q" type="button" data-om>Omdraaien</button><div class="grid2"><b id="u" class="num" style="font:800 28px/1.1 var(--f-display);align-self:center;overflow-wrap:anywhere"></b>${kies('naar', b)}</div></div><div class="card" id="al"></div>`;
    reken();
  }
  function reken() {
    const x = R.getal(s.x), [a, b] = nu(), L = R.EENHEDEN[s.soort].l;
    $('#u', host).textContent = Number.isNaN(x) ? '–' : fmt(R.omreken(s.soort, x, a, b));
    $('#al', host).innerHTML = Number.isNaN(x) ? 'Vul een getal in.' : Object.entries(L).filter(([k]) => k !== a).map(([k, l]) => `<div class="check" style="cursor:default"><span class="t">${esc(l[0])}</span><b class="num">${fmt(R.omreken(s.soort, x, a, k))}</b></div>`).join('');
  }
  host.oninput = e => { if (e.target.id === 'x') { s.x = e.target.value.slice(0, 20); O.zet(s); reken(); } };
  host.onchange = e => { const [a, b] = nu(); if (e.target.name === 'van') s.per[s.soort] = [e.target.value, b]; else if (e.target.name === 'naar') s.per[s.soort] = [a, e.target.value]; else return; O.zet(s); reken(); };
  host.onclick = e => { const c = e.target.closest('[data-soort]'); if (c) s.soort = c.dataset.soort; else if (e.target.closest('[data-om]')) s.per[s.soort] = nu().slice().reverse(); else return; O.zet(s); scherm(); };
  if (!R.EENHEDEN[s.soort]) s.soort = 'lengte';
  scherm();
} };

// ---------------------------------------------------------------- rekening delen
GS.fooi = { naam: 'Rekening delen', groep: 'Rekenen en tellen', pad: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', open(host) {
  const O = opslag('fooi', { fooi: 5, n: 2, stap: 0 }), s = O.lees(); let bedrag = '';
  const eur = x => x.toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
  function scherm() {
    host.innerHTML = `<label class="f">Bedrag op de bon<input class="in num" id="b" inputmode="decimal" placeholder="0,00" value="${esc(bedrag)}" style="font-size:26px;font-weight:700"></label>
      <h2>Fooi</h2>${kiesChips('fooi', [0, 5, 10, 15, 20].map(p => [p, p ? p + '%' : 'Geen']), s.fooi)}<div class="card">${plusMin('n', String(s.n), s.n === 1 ? 'persoon' : 'personen')}</div>
      <h2>Afronden per persoon</h2>${kiesChips('stap', [[0, 'Niet'], [.5, 'Op 50 cent'], [1, 'Op hele euro’s']], s.stap)}<div class="card acc mid" id="u"></div>`;
    reken();
  }
  function reken() {
    const b = R.getal(bedrag);
    if (!(b > 0)) { $('#u', host).textContent = 'Vul het bedrag van de bon in.'; return; }
    const u = R.deelRekening(b, s.fooi, s.n, s.stap);
    $('#u', host).innerHTML = `<div class="muted">Ieder betaalt</div><div class="mega" style="font-size:52px">${eur(u.perPersoon)}</div><div class="muted">Samen ${eur(u.totaal)}, waarvan ${eur(u.fooi)} fooi</div>`;
  }
  host.oninput = e => { if (e.target.id === 'b') { bedrag = e.target.value; reken(); } };
  host.onclick = e => {
    const f = e.target.closest('[data-fooi]'), t = e.target.closest('[data-stap]'), p = e.target.closest('[data-plus],[data-min]');
    if (f) s.fooi = +f.dataset.fooi; else if (t) s.stap = +t.dataset.stap; else if (p) s.n = R.klem(s.n + (p.dataset.plus ? 1 : -1), 1, 50); else return;
    O.zet(s); scherm();
  };
  scherm();
} };

// ---------------------------------------------------------------- scorebord
GS.scorebord = { naam: 'Scorebord', groep: 'Rekenen en tellen', pad: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M7 9.5v5M16 9.5h2v2.5h-2v2.5h2"/>', open(host) {
  const KL = ['#1f5fa8', '#b3372a', '#1f7a45', '#8a5a00', '#6b3fa0', '#0f6f78', '#a02f6b', '#4a5568'];
  const O = opslag('scorebord', { l: [{ n: 'Wij', p: 0 }, { n: 'Zij', p: 0 }], stap: 1 }), s = O.lees();
  function scherm() {
    host.innerHTML = `<div class="stand">${s.l.map((x, i) => `<div class="s" style="--k:${KL[i % 8]}"><input data-naam="${i}" maxlength="18" value="${esc(x.n)}" aria-label="Naam"><b>${x.p}</b><div><button type="button" data-min="${i}" aria-label="Eraf">−</button><button type="button" data-plus="${i}" aria-label="Erbij">+</button></div></div>`).join('')}</div>
      <h2>Punten per tik</h2>${kiesChips('stap', [1, 2, 5, 10].map(n => [n, n]), s.stap)}<div class="btns"><button class="btn q" type="button" data-erbij ${s.l.length > 7 ? 'disabled' : ''}>Speler erbij</button><button class="btn q" type="button" data-eraf ${s.l.length < 2 ? 'disabled' : ''}>Laatste weg</button></div><button class="btn danger wide" type="button" data-nul>Alles op nul</button>`;
  }
  host.oninput = e => { if (e.target.dataset.naam) { s.l[+e.target.dataset.naam].n = e.target.value; O.zet(s); } };
  host.onclick = async e => {
    const p = e.target.closest('[data-plus],[data-min]'), t = e.target.closest('[data-stap]');
    if (p) { const x = s.l[+(p.dataset.plus || p.dataset.min)]; x.p = R.klem(x.p + (p.dataset.plus ? 1 : -1) * s.stap, -9999, 9999); tril(10); }
    else if (t) s.stap = +t.dataset.stap;
    else if (e.target.closest('[data-erbij]')) s.l.push({ n: 'Speler ' + (s.l.length + 1), p: 0 });
    else if (e.target.closest('[data-eraf]')) s.l.pop();
    else if (e.target.closest('[data-nul]')) { if (!(await bevestig('Alle punten op nul zetten?', 'Op nul'))) return; s.l.forEach(x => { x.p = 0; }); }
    else return;
    O.zet(s); scherm();
  };
  W2.awake(true); scherm();
  return () => W2.awake(false);
} };

// ---------------------------------------------------------------- darts
GS.darts = { naam: 'Dartsteller', groep: 'Rekenen en tellen', pad: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>', open(host) {
  const O = opslag('darts', { namen: ['Speler 1', 'Speler 2'], start: 501, dubbel: true, st: null, oud: [] }), s = O.lees(); let in_ = '';
  const bewaar = () => O.zet(s);
  function kies() {
    W2.awake(false);
    host.innerHTML = `<h2>Vanaf</h2>${kiesChips('start', [301, 501, 701].map(n => [n, n]), s.start)}<h2>Uitgooien</h2>${kiesChips('dub', [['1', 'Met een dubbel'], ['0', 'Maakt niet uit']], s.dubbel ? '1' : '0')}
      <h2>Wie doen mee?</h2><div class="list">${s.namen.map((n, i) => `<input class="in" data-naam="${i}" maxlength="18" value="${esc(n)}" aria-label="Naam van speler ${i + 1}">`).join('')}</div><div class="btns"><button class="btn q" type="button" data-erbij ${s.namen.length > 5 ? 'disabled' : ''}>Speler erbij</button><button class="btn q" type="button" data-eraf ${s.namen.length < 2 ? 'disabled' : ''}>Laatste weg</button></div>
      <button class="btn wide" type="button" data-begin>Game on!</button>`;
  }
  function spel() {
    const st = s.st, p = st.spelers[st.beurt], uit = st.dubbel ? R.uitgooi(p.rest) : null;
    host.innerHTML = `<div class="dp">${st.spelers.map((x, i) => `<div class="p${i === st.beurt ? ' aan' : ''}"><span>${esc(x.naam)}</span><b>${x.rest}</b><small>${x.laatst === 'dood' ? 'Dood' : x.laatst == null ? '&nbsp;' : 'Gooide ' + x.laatst}</small><small>${x.legs} ${x.legs === 1 ? 'leg' : 'legs'} · gem. ${R.nl(R.dartsGem(x), 1)}</small></div>`).join('')}</div>
      <div class="mid">${uit ? `Uitgooien: <b>${uit.join(' · ')}</b>` : `<span class="muted">${esc(p.naam)} gooit</span>`}</div><div class="mega" style="font-size:60px" id="in">${in_ || '0'}</div>
      <div class="chips" style="justify-content:center">${[26, 41, 45, 60, 85, 100, 140, 180].map(n => `<button type="button" data-snel="${n}">${n}</button>`).join('')}</div>
      <div class="rek" style="grid-template-columns:repeat(3,1fr)">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].map(t => `<button type="button" data-t="${t}" class="${t === 'OK' ? 'is' : t === '⌫' ? 'op' : ''}">${t}</button>`).join('')}</div>
      <div class="btns"><button class="btn q" type="button" data-terug ${s.oud.length ? '' : 'disabled'}>Beurt terug</button><button class="btn q" type="button" data-stop>Stoppen</button></div>`;
  }
  async function pijlen(score) {
    const u = R.uitgooi(score), min = s.st.dubbel && u ? u.length : score > 120 ? 3 : score > 60 ? 2 : 1;
    if (min === 3) return 3;
    const r = await sheet('Uitgegooid!', '<div>Met hoeveel pijlen?</div>', [1, 2, 3].filter(n => n >= min).map(n => ({ label: String(n), value: n }))).done;
    return r.value;
  }
  async function gooi(score) {
    const wie = s.st.spelers[s.st.beurt];
    if (R.dartsBeurt(s.st, score, 3).wat === 'fout') { in_ = ''; spel(); return toast(score === wie.rest ? `${score} kun je niet met een dubbel uitgooien.` : `${score} kan niet met drie pijlen.`); }
    let n = 3; if (score === wie.rest) { n = await pijlen(score); if (!n) return; }
    const r = R.dartsBeurt(s.st, score, n);
    s.oud = s.oud.concat(JSON.stringify(s.st)).slice(-60); s.st = r.st; in_ = ''; bewaar(); spel();
    if (r.wat === 'leg') { toast(`🎯 Leg voor ${wie.naam}!`, 3500); geluid.alarm(); } else if (r.wat === 'dood') toast('Dood: de punten tellen niet.'); else if (score === 180) { toast('Honderdtachtig! 🎯🎯🎯', 3500); geluid.alarm(); }
  }
  host.oninput = e => { if (e.target.dataset.naam) { s.namen[+e.target.dataset.naam] = e.target.value; bewaar(); } };
  host.onclick = async e => {
    const q = x => e.target.closest(x), a = q('[data-start]'), d = q('[data-dub]'), t = q('[data-t]'), n = q('[data-snel]');
    if (a) { s.start = +a.dataset.start; kies(); } else if (d) { s.dubbel = d.dataset.dub === '1'; kies(); }
    else if (q('[data-erbij]')) { s.namen.push('Speler ' + (s.namen.length + 1)); kies(); } else if (q('[data-eraf]')) { s.namen.pop(); kies(); }
    else if (q('[data-begin]')) { s.st = R.dartsNieuw(s.namen.map((x, i) => x.trim() || 'Speler ' + (i + 1)), s.start, s.dubbel); s.oud = []; in_ = ''; W2.awake(true); spel(); }
    else if (n) return gooi(+n.dataset.snel);
    else if (t) { const k = t.dataset.t; if (k === 'OK') return gooi(+(in_ || 0)); in_ = k === '⌫' ? in_.slice(0, -1) : (in_ + k).replace(/^0+/, '').slice(0, 3); $('#in', host).textContent = in_ || '0'; return; }
    else if (q('[data-terug]')) { s.st = JSON.parse(s.oud.pop()); in_ = ''; spel(); }
    else if (q('[data-stop]')) { if (!(await bevestig('Dit potje stoppen?', 'Stoppen'))) return; s.st = null; s.oud = []; kies(); }
    else return;
    bewaar();
  };
  if (s.st) { W2.awake(true); spel(); } else kies();
  return () => W2.awake(false);
} };

// ---------------------------------------------------------------- kiezer: munt, dobbelstenen, naam
GS.kiezer = { naam: 'Kiezer', groep: 'Rekenen en tellen', pad: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="3"/>', open(host) {
  const O = opslag('kiezer', { wat: 'munt', n: 2, namen: '' }), s = O.lees(); let uit = '', bezig = 0;
  const OGEN = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const steen = n => `<svg viewBox="0 0 60 60" role="img" aria-label="${n}"><rect x="2" y="2" width="56" height="56" rx="12" fill="#f2efe8"/>${OGEN[n].map(i => `<circle cx="${15 + i % 3 * 15}" cy="${15 + Math.floor(i / 3) * 15}" r="5" fill="#14161f"/>`).join('')}</svg>`;
  const namen = () => s.namen.split(/[\n,]/).map(x => x.trim()).filter(Boolean);
  function trek() {
    if (s.wat === 'munt') return `<div class="mega" style="font-size:64px">${R.loot(2) ? 'Kop' : 'Munt'}</div>`;
    if (s.wat === 'steen') { const l = Array.from({ length: s.n }, () => R.loot(6) + 1); return `<div class="steen">${l.map(steen).join('')}</div>${l.length > 1 ? `<div class="mid" style="margin-top:12px">Samen <b>${l.reduce((a, b) => a + b)}</b></div>` : ''}`; }
    const l = namen(); return `<div class="mega" style="font-size:44px;overflow-wrap:anywhere">${esc(l[R.loot(l.length)])}</div>`;
  }
  function scherm() {
    host.innerHTML = `<div class="seg">${[['munt', 'Kop of munt'], ['steen', 'Dobbelen'], ['naam', 'Naam']].map(([k, t]) => `<button type="button" data-wat="${k}" class="${s.wat === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="card" id="uit" style="min-height:150px;display:grid;place-content:center" aria-live="polite">${uit || '<span class="muted">Tik op de knop</span>'}</div><button class="btn wide" type="button" data-trek>${{ munt: 'Gooi', steen: 'Gooi', naam: 'Kies iemand' }[s.wat]}</button>
      ${s.wat === 'steen' ? `<div class="card">${plusMin('n', String(s.n), s.n === 1 ? 'dobbelsteen' : 'dobbelstenen')}</div>` : ''}${s.wat === 'naam' ? `<label class="f">Namen (één per regel)<textarea class="in" id="nm" placeholder="Flip&#10;Tessa">${esc(s.namen)}</textarea></label>` : ''}`;
  }
  host.oninput = e => { if (e.target.id === 'nm') { s.namen = e.target.value.slice(0, 2000); O.zet(s); } };
  host.onclick = e => {
    const w = e.target.closest('[data-wat]'), p = e.target.closest('[data-plus],[data-min]');
    if (w) { s.wat = w.dataset.wat; uit = ''; } else if (p) { s.n = R.klem(s.n + (p.dataset.plus ? 1 : -1), 1, 8); uit = ''; }
    else if (e.target.closest('[data-trek]')) {
      if (s.wat === 'naam' && namen().length < 2) return toast('Vul minstens twee namen in.');
      let k = 0; clearInterval(bezig); tril(20);
      bezig = setInterval(() => { uit = trek(); $('#uit', host).innerHTML = uit; if (++k > 7) { clearInterval(bezig); tril(40); } }, 70); return;
    } else return;
    clearInterval(bezig); O.zet(s); scherm();
  };
  scherm();
  return () => clearInterval(bezig);
} };
