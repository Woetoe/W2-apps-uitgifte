/* W2 Apps — blok "Dagelijkse challenges" bovenaan de afdeling Spellen (app én webversie).
   Zonder het spel te openen zie je: welke challenges er vandaag zijn, of jij al gespeeld hebt, wie er leidt en
   het scorebord (vandaag, gisteren, 7 dagen) met ieders avatar. Meedoen = eerst je speler maken (naam + avatar).

   Laden ná speler/avatar.js en speler/speler.js. window.W2Dag.mount(el). Leest alleen wat de spellen zelf
   bewaren (localStorage 'wereldprik', 'kunstkamer' en 'dagwoord') en de highscorelijsten (W2Scores). */
(function () {
  'use strict';
  const AV = () => window.W2AVATAR, SP = () => window.W2Speler, SC = () => window.W2Scores;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lees = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  // Paden: het blok staat op het startscherm (basis '') of op de pagina De Dagelijkse Dosis (basis '../').
  let BASIS = '', TERUG = '?terug=' + encodeURIComponent('../index.html#spellen'), SPELER_URL = 'speler/index.html' + TERUG;
  function zetBasis(b) {
    BASIS = b || '';
    TERUG = '?terug=' + encodeURIComponent(BASIS ? '../vandaag/index.html' : '../index.html#spellen');
    SPELER_URL = BASIS + 'speler/index.html' + TERUG;
  }
  // Tab "Totaal" en de Totaalstand: alle challenges bij elkaar opgeteld
  const TOTAAL = { titel: 'Totaal', emoji: '🏆', kleur: '#8f7bff' };
  const MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const TOP_KAART = 3, TOP_BORD = 10;   // op de kaart de top 3, in het scorebord de top 10 (en dan "toon iedereen")
  const mooi = d => { const [, m, dd] = d.split('-').map(Number); return dd + ' ' + MAAND[m - 1]; };
  const dagGetal = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

  const CSS = `
.w2dag{display:flex;flex-direction:column;gap:10px;margin-bottom:6px}
.w2dag-h{display:flex;align-items:center;gap:10px;margin-top:2px}
.w2dag-h h2{flex:1;margin:0!important;font:800 20px/1.2 var(--f-display,system-ui)}
.w2dag-ik{display:flex;align-items:center;gap:7px;text-decoration:none;color:var(--text,#f2efe8);background:var(--panel,#1d202c);border:1px solid var(--line,#30344a);border-radius:999px;padding:3px 11px 3px 3px;font-weight:700;font-size:14px;max-width:52%}
.w2dag-ik svg{flex:none;border-radius:50%}
.w2dag-ik span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.w2dag-trofee{flex:none;position:relative;width:38px;height:38px;border-radius:50%;border:1px solid var(--line,#30344a);background:var(--panel,#1d202c);color:inherit;font-size:20px;line-height:1;display:grid;place-items:center;cursor:pointer;padding:0}
.w2dag-trofee small{position:absolute;top:-6px;right:-8px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ffc83d;color:#2a1a00;font:800 11px/20px var(--f-body,system-ui)}
.w2dag-join{display:flex;gap:14px;align-items:center;text-decoration:none;color:#14161f;background:linear-gradient(120deg,#ffc83d,#ff7eb6 60%,#8f7bff);border-radius:20px;padding:14px 16px}
.w2dag-join .avs{display:flex;flex:none}
.w2dag-join .avs svg{border-radius:14px;border:2px solid #14161f;margin-left:-14px;background:#14161f}
.w2dag-join .avs svg:first-child{margin-left:0}
.w2dag-join b{display:block;font:800 18px/1.15 var(--f-display,system-ui)}
.w2dag-join span span{display:block;font-size:14px;font-weight:600;opacity:.85;margin-top:2px}
.w2dag-k{background:var(--panel,#1d202c);border:1px solid var(--line,#30344a);border-radius:20px;overflow:hidden;position:relative}
.w2dag-k::before{content:"";position:absolute;inset:0 auto 0 0;width:5px;background:var(--c)}
.w2dag-top{display:flex;align-items:center;gap:12px;padding:12px 14px 10px 18px;text-decoration:none;color:inherit}
.w2dag-top .em{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:color-mix(in srgb,var(--c) 22%,#262a3b)}
.w2dag-top .tx{flex:1;min-width:0}
.w2dag-top .tx b{display:block;font:800 18px/1.15 var(--f-display,system-ui)}
.w2dag-top .tx small{display:block;color:var(--muted,#a3a6b9);font-size:13px;font-weight:600}
.w2dag-st{flex:none;text-align:right}
.w2dag-st b{display:block;font:800 24px/1 var(--f-display,system-ui);color:var(--c)}
.w2dag-st small{display:block;font-size:11.5px;color:var(--muted,#a3a6b9);font-weight:700;margin-top:2px}
.w2dag-st em{font-style:normal;display:inline-block;background:var(--c);color:#14161f;font-weight:800;font-size:14px;border-radius:12px;padding:8px 13px}
.w2dag-st em.uit{background:#2a2f44;color:var(--muted,#a3a6b9);font-size:12.5px;padding:6px 10px}
.w2dag-lead{display:flex;align-items:center;gap:10px;width:100%;border:0;border-top:1px solid var(--line,#30344a);background:rgba(0,0,0,.14);color:inherit;padding:8px 14px 8px 18px;font:inherit;text-align:left;cursor:pointer}
.w2dag-lead svg{flex:none;border-radius:10px}
.w2dag-lead .t{flex:1;min-width:0;font-size:14px;color:var(--muted,#a3a6b9);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.w2dag-lead .t b{color:var(--text,#f2efe8)}
.w2dag-lead .m{flex:none;font-weight:800;font-size:13px;color:var(--c)}
.w2dag-pod{display:block;width:100%;border:0;border-top:1px solid var(--line,#30344a);background:rgba(0,0,0,.14);color:inherit;padding:6px 14px 8px 18px;font:inherit;text-align:left;cursor:pointer}
.w2dag-pr{display:flex;align-items:center;gap:9px;padding:3px 0}
.w2dag-pr .p{flex:none;width:24px;text-align:center;font:800 15px var(--f-display,system-ui);color:var(--muted,#a3a6b9)}
.w2dag-pr svg{flex:none;border-radius:9px}
.w2dag-pr .n{flex:1;min-width:0;font-size:14.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.w2dag-pr .x{flex:none;font-size:12.5px;color:var(--muted,#a3a6b9)}
.w2dag-pr .s{flex:none;min-width:40px;text-align:right;font:800 16px var(--f-display,system-ui);color:var(--c)}
.w2dag-pr.ik .n{color:var(--c)}
.w2dag-pod .sep{display:block;text-align:center;color:var(--muted,#a3a6b9);font-size:12px;line-height:1;padding:1px 0}
.w2dag-pod .m{display:block;text-align:right;font-weight:800;font-size:13px;color:var(--c);padding-top:4px}
.w2bord-meer{border:1px dashed var(--line,#30344a);background:none;color:var(--c,#ffc83d);border-radius:16px;padding:12px;font:inherit;font-weight:800;cursor:pointer}
.w2bord-sep{margin:0;text-align:center;color:var(--muted,#a3a6b9);font-size:18px;line-height:.6}
.w2dag-totk{width:100%;border:0;background:none;font:inherit;text-align:left;cursor:pointer}
.w2dag-note{font-size:12.5px;color:var(--muted,#a3a6b9);margin:-2px 4px 0}
.w2bord-scrim{position:fixed;inset:0;z-index:50;background:rgba(5,6,12,.6);opacity:0;transition:opacity .18s}
.w2bord-scrim.on{opacity:1}
.w2bord{position:fixed;left:0;right:0;bottom:0;z-index:51;max-height:92vh;display:flex;flex-direction:column;background:var(--bg,#14161f);border-top:1px solid var(--line,#30344a);border-radius:24px 24px 0 0;transform:translateY(100%);transition:transform .22s ease;max-width:560px;margin:0 auto;color:var(--text,#f2efe8)}
.w2bord.on{transform:none}
.w2bord-h{display:flex;align-items:center;gap:10px;padding:14px 16px 8px}
.w2bord-h h3{flex:1;margin:0;font:800 22px/1.1 var(--f-display,system-ui)}
.w2bord-x{width:40px;height:40px;border-radius:12px;border:0;background:var(--panel,#1d202c);color:inherit;font-size:20px;cursor:pointer}
.w2bord-seg{display:flex;gap:6px;padding:0 16px 8px;flex-wrap:wrap}
.w2bord-seg button{border:1px solid var(--line,#30344a);background:var(--panel,#1d202c);color:var(--muted,#a3a6b9);border-radius:999px;padding:7px 12px;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer}
.w2bord-seg button[aria-pressed=true]{background:var(--c,#ffc83d);color:#14161f;border-color:transparent}
.w2bord-l{overflow-y:auto;padding:4px 16px calc(env(safe-area-inset-bottom,0px) + 20px);display:flex;flex-direction:column;gap:8px}
.w2bord-win{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 35%,#1d202c),#1d202c);border:1px solid color-mix(in srgb,var(--c) 50%,#30344a);border-radius:18px;padding:12px 14px}
.w2bord-win svg{flex:none;border-radius:18px}
.w2bord-win small{display:block;color:var(--muted,#a3a6b9);font-weight:700;font-size:12.5px;text-transform:uppercase;letter-spacing:.05em}
.w2bord-win b{display:block;font:800 22px/1.15 var(--f-display,system-ui)}
.w2bord-win span{font-size:14px;color:var(--muted,#a3a6b9)}
.w2bord-r{display:flex;align-items:center;gap:12px;background:var(--panel,#1d202c);border:1px solid var(--line,#30344a);border-radius:16px;padding:8px 12px}
.w2bord-r.ik{border-color:var(--c,#ffc83d);background:color-mix(in srgb,var(--c) 10%,#1d202c)}
.w2bord-r .p{flex:none;width:28px;text-align:center;font:800 18px var(--f-display,system-ui);color:var(--muted,#a3a6b9)}
.w2bord-r svg{flex:none;border-radius:12px}
.w2bord-r .n{flex:1;min-width:0}
.w2bord-r .n b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.w2bord-r .n span{display:block;font-size:13px;color:var(--muted,#a3a6b9);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.w2bord-r .s{flex:none;font:800 22px var(--f-display,system-ui);color:var(--c,#ffc83d)}
.w2bord-leeg{color:var(--muted,#a3a6b9);text-align:center;padding:26px 10px}
.w2bord-leeg a{color:var(--c,#ffc83d);font-weight:700}
`;
  function zetCss() {
    if (document.getElementById('w2dag-css')) return;
    const st = document.createElement('style'); st.id = 'w2dag-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- wat de spellen zelf bewaren
  function status(spel, vd) {
    const H = SC(), van = H ? H.mijn(spel, vd) : null;
    if (spel === 'wereldprik') return statusWereldprik(vd);
    if (spel === 'kunstkamer') return statusKunstkamer(vd, van);
    if (spel === 'dagwoord') return statusDagwoord(vd);
    return { sub: '', klaar: !!van, score: van ? van.s : null, open: true };
  }
  function statusWereldprik(vd) {
    const S = lees('wereldprik') || {}, r = (S.dagen || {})[vd];
    const nr = dagGetal(vd) - dagGetal('2026-12-04') + 1;
    return { sub: 'Wereldprik · #' + nr, klaar: !!(r && r.klaar), score: r && r.klaar ? r.totaal : null, bezig: !!(r && !r.klaar && (r.uit || []).some(Boolean)), open: true };
  }
  function statusKunstkamer(vd, van) {
    const P = lees('kunstkamer') || {};
    const done = Object.entries(P.stars || {}).filter(([n, m]) => +n !== 15 && (m & 1)).length;
    const hs = (P.daily && P.daily.hs && P.daily.hs.day === vd && P.daily.hs) || {};
    const open = done >= 3;
    return { sub: open ? 'Kunstkamer · voor iedereen hetzelfde level' : 'Kunstkamer', klaar: !!hs.klaar || !!van, score: kunstkamerScore(hs, van), bezig: !!hs.bezig, open, slot: open ? '' : 'Haal eerst 3 levels' };
  }
  const kunstkamerScore = (hs, van) => (hs.klaar ? hs.s : van ? van.s : null);
  function statusDagwoord(vd) {
    const S = lees('dagwoord') || {}, r = (S.dagen || {})[vd];
    const nr = dagGetal(vd) - dagGetal('2026-12-05') + 1;
    const klaar = !!(r && r.klaar);
    return { sub: '5 letters, 6 beurten · #' + nr, klaar, score: klaar ? (r.geraden ? r.gokken.length + '/6' : 'X/6') : null, bezig: !!(r && !r.klaar && (r.gokken || []).length), open: true };
  }
  /** Woord van de dag als highscore: 600 voor 1 beurt … 100 voor 6, niet geraden 0; uitleg = de blokjes. */
  function dagwoordScore(r) { return r.geraden ? (7 - r.gokken.length) * 100 : 0; }

  const wereldprikBlokje = u => { const p = u ? u.p : 0; return p >= 90 ? '🟩' : p >= 70 ? '🟨' : p >= 40 ? '🟧' : '🟥'; };
  // Uitslagen van Wereldprik die nog niet gemeld zijn (bv. gespeeld vóór deze versie, of zonder internet)
  function inhalen() {
    const H = SC(); if (!H) return Promise.resolve();
    const vd = H.vandaag(), klus = [];
    const nogMelden = (spel, dagen, meld) => {
      for (let i = 0; i < 7; i++) {
        const d = H.plusDagen(vd, -i), r = (dagen || {})[d];
        if (r && r.klaar && !r.laat && !H.mijn(spel, d)) klus.push(meld(d, r));
      }
    };
    nogMelden('wereldprik', (lees('wereldprik') || {}).dagen, (d, r) => H.meld('wereldprik', d, r.totaal, (r.uit || []).map(wereldprikBlokje).join('')));
    nogMelden('dagwoord', (lees('dagwoord') || {}).dagen, (d, r) => H.meld('dagwoord', d, dagwoordScore(r), (r.geraden ? r.gokken.length : 'X') + '/6'));
    return Promise.all(klus).then(() => H.inhalen()).catch(() => {});
  }

  // ---------------------------------------------------------------- blok
  const standTekst = () => `<span class="t">${navigator.onLine === false ? 'Geen internet: stand volgt' : 'Stand nu niet op te halen'}</span>`;
  const spelersTekst = n => n + ' ' + (n === 1 ? 'speler' : 'spelers');
  /** Rechts op de kaart van een challenge: op slot, je score, of spelen/verder. */
  function kaartRechts(st) {
    if (!st.open) return `<em class="uit">${esc(st.slot)}</em>`;
    if (st.klaar) return `<b>${st.score != null ? st.score : '✓'}</b><small>${st.score != null ? 'jouw score' : 'gespeeld'}</small>`;
    return `<em>${st.bezig ? 'Verder' : 'Spelen'} ›</em>`;
  }
  /** Wie er vandaag bovenaan staat bij een challenge (of waarom dat er nog niet is). */
  function kaartLead(A, L) {
    if (L === undefined) return '<span class="t">Stand ophalen…</span>';
    if (L === null) return standTekst();
    if (!L.length) return '<span class="t">Nog niemand vandaag. Wie wint hem?</span>';
    const top = L[0], mij = L.find(m => m.ik);
    return `${A.svg(top.av, 30)}<span class="t">👑 <b>${esc(top.naam)}</b> ${top.s}${mij && !top.ik ? ' · jij #' + mij.plek : ''} · ${spelersTekst(L.length)}</span>`;
  }
  function spelKaart(A, spel, g, st, L) {
    const href = BASIS + (st.open ? g.href : g.href.split('#')[0]);
    return `<div class="w2dag-k" style="--c:${esc(g.kleur)}">
        <a class="w2dag-top" href="${esc(href)}"><span class="em">${esc(g.emoji)}</span><span class="tx"><b>${esc(g.titel)}</b><small>${esc(st.sub)}</small></span><span class="w2dag-st">${kaartRechts(st)}</span></a>
        ${kaartPodium(A, spel, g, L) || `<button class="w2dag-lead" type="button" data-bord="${spel}">${kaartLead(A, L)}<span class="m">Scorebord ›</span></button>`}</div>`;
  }
  /** Top 3 van vandaag meteen op de kaart (plus jezelf als je lager staat); doortikken = het hele scorebord. Leeg als er nog geen stand is. */
  function kaartPodium(A, spel, g, L) {
    if (!L || !L.length) return '';
    const pr = m => `<span class="w2dag-pr${m.ik ? ' ik' : ''}"><span class="p">${medaille(m.plek)}</span>${A.svg(m.av, 26)}<span class="n">${esc(m.naam)}${m.ik ? ' (jij)' : ''}</span>${spel === 'dagwoord' && m.x ? `<span class="x">${esc(m.x)}</span>` : ''}<span class="s">${m.s}</span></span>`;
    const mi = L.findIndex(m => m.ik);
    const meer = L.length > TOP_KAART ? `Alle ${L.length} spelers ›` : `${L.length} ${L.length === 1 ? 'speler' : 'spelers'} · Scorebord ›`;
    return `<button class="w2dag-pod" type="button" data-bord="${spel}" aria-label="Scorebord ${esc(g.titel)}: ${L.length} ${L.length === 1 ? 'speler' : 'spelers'}">${L.slice(0, TOP_KAART).map(pr).join('')}${mi >= TOP_KAART ? (mi > TOP_KAART ? '<span class="sep">⋯</span>' : '') + pr(L[mi]) : ''}<span class="m">${meer}</span></button>`;
  }
  /** Totaalstand van vandaag uit de lijsten per challenge: { totLead, totPlek } (jouw plek, 0 = niet meegedaan). */
  function totaalLead(A, Ls) {
    if (Ls.some(L => L === undefined)) return { totLead: '<span class="t">Stand ophalen…</span>', totPlek: 0 };
    if (Ls.some(L => L === null)) return { totLead: standTekst(), totPlek: 0 };
    const T = {};
    Ls.forEach(L => L.forEach(m => { const p = T[m.id] || (T[m.id] = { naam: m.naam, av: m.av, s: 0, ik: m.ik, t: 0 }); p.s += m.s; if (m.t > p.t) { p.t = m.t; p.naam = m.naam; p.av = m.av; } }));
    const R = Object.values(T).sort((a, b) => b.s - a.s || a.naam.localeCompare(b.naam));
    if (!R.length) return { totLead: '<span class="t">Nog niemand vandaag. Wie pakt de meeste punten?</span>', totPlek: 0 };
    const top = R[0], mi = R.findIndex(m => m.ik), mijPlek = mi < 0 ? 0 : R.findIndex(m => m.s === R[mi].s) + 1;
    return { totLead: `${A.svg(top.av, 30)}<span class="t">👑 <b>${esc(top.naam)}</b> ${top.s}${mijPlek > 1 ? ' · jij #' + mijPlek : ''} · ${spelersTekst(R.length)}</span>`, totPlek: mijPlek };
  }
  /** Kop van het blok; de highscorelijst (totaalstand van alle challenges) zit als icoontje naast je avatar. */
  function dagKop(A, ik, totLead, totPlek) {
    const trofee = `<button class="w2dag-trofee" type="button" data-bord="totaal" aria-label="Highscorelijst: totaalstand van vandaag${totPlek ? ', jij staat ' + totPlek + 'e' : ''}" title="${esc(totLead.replace(/<[^>]*>/g, '').trim())}">🏆${totPlek ? `<small>#${totPlek}</small>` : ''}</button>`;
    return `<div class="w2dag-h"><h2>Dagelijkse challenges</h2>${trofee}${ik ? `<a class="w2dag-ik" href="${SPELER_URL}" aria-label="Jouw speler aanpassen">${A.svg(ik.av, 30)}<span>${esc(ik.naam)}</span></a>` : ''}</div>`;
  }
  const wachtNote = H => `<p class="w2dag-note">${H.regelsOntbreken() ? '⚠️ De highscorelijst staat nog niet aan in de database (regels).' : '⏳ ' + H.aantalWacht() + ' uitslag(en) gaan mee zodra er internet is.'}</p>`;
  let host = null;
  const lijsten = {};   // spel → lijst van vandaag (of null bij fout)
  function teken() {
    if (!host) return;
    const H = SC(), A = AV(), ik = SP() && SP().get();
    if (!H || !A) { host.innerHTML = ''; return; }
    const vd = H.vandaag();
    const join = ik ? '' : `<a class="w2dag-join" href="${SPELER_URL}"><span class="avs">${[A.chaos(), A.random(), A.chaos()].map(a => A.svg(a, 46)).join('')}</span><span><b>Doe mee met de highscores</b><span>Maak je speler: naam + avatar, zo gek als je wilt. Dan ziet iedereen elke dag wie wint.</span></span></a>`;
    const kaarten = Object.entries(H.SPELLEN).map(([spel, g]) => spelKaart(A, spel, g, status(spel, vd), lijsten[spel])).join('');
    // Totaalstand van vandaag: alle challenges opgeteld, uit de lijsten die we toch al hebben
    const { totLead, totPlek } = totaalLead(A, Object.keys(H.SPELLEN).map(k => lijsten[k]));
    const kop = dagKop(A, ik, totLead, totPlek);
    const note = ik && H.aantalWacht() ? wachtNote(H) : '';
    host.innerHTML = `<section class="w2dag" aria-label="Dagelijkse challenges">${kop}${join}${kaarten}${note}</section>`;
  }

  async function ververs() {
    const H = SC(); if (!H || !host) return;
    await inhalen();
    await Promise.all(Object.keys(H.SPELLEN).map(async spel => {
      try { lijsten[spel] = await H.haal(spel, H.vandaag()); } catch (e) { lijsten[spel] = null; }
    }));
    teken();
  }

  // ---------------------------------------------------------------- scorebord
  let bord = null;
  function openBord(spel) {
    const H = SC(); if (!H) return;
    bord = { spel, periode: 'vandaag', alles: false };
    const scrim = document.createElement('div'); scrim.className = 'w2bord-scrim';
    const el = document.createElement('div'); el.className = 'w2bord'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Scorebord');
    document.body.append(scrim, el);
    bord.el = el; bord.scrim = scrim;
    requestAnimationFrame(() => { scrim.classList.add('on'); el.classList.add('on'); });
    scrim.onclick = sluitBord;
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.x != null) return sluitBord();
      bord.alles = b.dataset.alles != null;   // "Toon alle … spelers"; een ander tabblad begint weer bij de top 10
      if (b.dataset.spel) bord.spel = b.dataset.spel;
      if (b.dataset.per) bord.periode = b.dataset.per;
      tekenBord();
    });
    bord.vorigeTerug = window.__w2back;
    window.__w2back = () => { sluitBord(); return true; };
    tekenBord();
  }
  function sluitBord() {
    if (!bord) return;
    const { el, scrim } = bord;
    window.__w2back = bord.vorigeTerug;
    bord = null;
    el.classList.remove('on'); scrim.classList.remove('on');
    setTimeout(() => { el.remove(); scrim.remove(); }, 230);
  }
  const PERIODES = [['vandaag', 'Vandaag'], ['gisteren', 'Gisteren'], ['week', '7 dagen'], ['altijd', 'Altijd']];
  /** Scorebord: totaal van één dag (vandaag of gisteren). */
  async function bordDagTotaal(c) {
    const { H, per, vd, gist, leeg, meedoen, winKaart, verdeling, rij, lijst } = c;
    const dag = per === 'gisteren' ? gist : vd;
    const L = await H.totaal(dag, dag, { vers: per === 'vandaag' });
    let win = '';
    if (per === 'vandaag') {
      const G = await H.totaal(gist, gist).catch(() => []);
      if (G.length) win = winKaart(G[0], 'Totaalwinnaar van gisteren', G[0].totaal);
    } else if (L.length) win = winKaart(L[0], 'Totaalwinnaar van ' + mooi(dag), L[0].totaal);
    let html = win + (lijst(L, m => rij(m, m.plek, verdeling(m), m.totaal)) || `<p class="w2bord-leeg">${leeg}${meedoen}</p>`);
    if (L.length) html += `<p class="w2dag-note" style="text-align:center">Alle ${Object.keys(H.SPELLEN).length} challenges van de dag bij elkaar opgeteld. Wie er één overslaat, krijgt daar 0.</p>`;
    return html;
  }
  /** Scorebord: meerdere dagen (week of altijd). */
  async function bordMeerdagen(c) {
    const { H, spel, per, vd, tot, leeg, meedoen, verdeling, rij, lijst } = c;
    // meerdere dagen: 7 dagen of sinds het begin; Totaal = alle challenges, anders alleen deze
    const van = per === 'week' ? H.plusDagen(vd, -6) : null;
    const W = await H.totaal(van, vd, tot ? {} : { spellen: [spel] });
    let html = lijst(W, m => {
      const dagen = m.dagen + (m.dagen === 1 ? ' dag' : ' dagen') + (m.winst ? ' · 👑 ' + m.winst + '×' : '');
      const sub = tot ? [verdeling(m), dagen] : dagen;
      return rij(m, m.plek, sub, m.totaal);
    }) || `<p class="w2bord-leeg">${leeg}${meedoen}</p>`;
    if (W.length && tot) html += `<p class="w2dag-note" style="text-align:center">👑 telt elke challenge die je op een dag won.</p>`;
    return html;
  }
  /** Scorebord: één challenge, deze week. */
  async function bordWeek(c) {
    const { H, spel, vd, leeg, meedoen, rij, lijst } = c;
    const W = await H.week(spel, vd);
    return W.length ? lijst(W, (m, i) => rij(m, i + 1, m.dagen + '× gespeeld' + (m.winst ? ' · 👑 ' + m.winst + '× gewonnen' : ''), m.totaal))
      : `<p class="w2bord-leeg">${leeg}${meedoen}</p>`;
  }
  /** Scorebord: één challenge, één dag. */
  async function bordDag(c) {
    const { H, spel, per, vd, gist, leeg, meedoen, winKaart, rij, lijst } = c;
    const dag = per === 'gisteren' ? gist : vd;
    const L = await H.haal(spel, dag, { vers: per === 'vandaag' });
    let win = '';
    if (per === 'vandaag') {
      const G = await H.haal(spel, gist).catch(() => []);
      if (G.length) win = winKaart(G[0], 'Winnaar van gisteren', G[0].s);
    } else if (L.length) win = winKaart(L[0], 'Winnaar van ' + mooi(dag), L[0].s);
    let html = win + (lijst(L, m => rij(m, m.plek, m.x, m.s)) || `<p class="w2bord-leeg">${leeg}${meedoen}</p>`);
    if (per === 'vandaag' && L.length) html += `<p class="w2dag-note" style="text-align:center">Alleen de eerste poging van de dag telt. Morgen om middernacht begint een nieuwe.</p>`;
    return html;
  }
  async function tekenBord() {
    if (!bord) return;
    const H = SC(), A = AV(), tot = bord.spel === 'totaal', g = tot ? TOTAAL : H.SPELLEN[bord.spel], vd = H.vandaag(), gist = H.plusDagen(vd, -1);
    const per = bord.periode, spel = bord.spel, my = bord;
    bord.el.style.setProperty('--c', g.kleur);
    const tabs = [['totaal', TOTAAL]].concat(Object.entries(H.SPELLEN));
    const kop = `<div class="w2bord-h"><h3>Scorebord</h3><button class="w2bord-x" type="button" data-x aria-label="Sluiten">✕</button></div>
      <div class="w2bord-seg">${tabs.map(([k, x]) => `<button type="button" data-spel="${k}" aria-pressed="${k === spel}">${esc(x.emoji)} ${esc(x.titel)}</button>`).join('')}</div>
      <div class="w2bord-seg">${PERIODES.map(([k, t]) => `<button type="button" data-per="${k}" aria-pressed="${k === per}">${t}</button>`).join('')}</div>`;
    bord.el.innerHTML = kop + '<div class="w2bord-l"><p class="w2bord-leeg">Ophalen…</p></div>';
    let html;
    try {
      html = await bordInhoud({ H, spel, per, vd, gist, tot }, A);
    } catch (e) {
      html = `<p class="w2bord-leeg">${navigator.onLine === false ? 'Geen internet. Het scorebord komt zodra je weer online bent.' : 'Het scorebord is nu niet op te halen.'}</p>`;
    }
    if (bord !== my || !bord || bord.periode !== per || bord.spel !== spel) return;
    const l = bord.el.querySelector('.w2bord-l'); if (l) l.innerHTML = html;
  }
  const medaille = p => (p === 1 ? '🥇' : p === 2 ? '🥈' : p === 3 ? '🥉' : p);
  const BORD_LEEG = { vandaag: 'Nog niemand heeft vandaag gespeeld. Wie wint hem?', gisteren: 'Gisteren speelde niemand.', week: 'Deze week heeft nog niemand gespeeld.', altijd: 'Er heeft nog niemand gespeeld.' };
  /** Top 10; sta jij lager, dan kom je er los onder. Knop eronder = iedereen (alles = die knop is ingedrukt). */
  function bordLijst(L, maak, alles) {
    if (alles || L.length <= TOP_BORD + 1) return L.map(maak).join('');
    const mi = L.findIndex(m => m.ik);
    return L.slice(0, TOP_BORD).map(maak).join('') + (mi >= TOP_BORD ? (mi > TOP_BORD ? '<p class="w2bord-sep">⋯</p>' : '') + maak(L[mi], mi) : '')
      + `<button type="button" class="w2bord-meer" data-alles>Toon alle ${L.length} spelers</button>`;
  }
  /** De lijst van het scorebord voor de gekozen challenge en periode (c: { H, spel, per, vd, gist, tot }). */
  function bordInhoud(c, A) {
    const { H, per, tot } = c;
    const ik = SP().get();
    c.meedoen = ik ? '' : ` <a href="${SPELER_URL}">Maak je speler</a> om erbij te komen.`;
    c.leeg = BORD_LEEG[per];
    c.lijst = (L, maak) => bordLijst(L, maak, !!(bord && bord.alles));
    c.winKaart = (m, wanneer, punten) => `<div class="w2bord-win">${A.svg(m.av, 64)}<div><small>${wanneer}</small><b>${esc(m.naam)}${m.ik ? ' (jij!)' : ''}</b><span>${punten} punten</span></div></div>`;
    // per challenge wat iemand haalde: "🌍 812 · 🖼️ 640 · 🔤 400"
    c.verdeling = m => Object.entries(H.SPELLEN).filter(([k]) => m.per[k] != null).map(([k, x]) => x.emoji + ' ' + m.per[k]).join(' · ');
    c.rij = (m, plek, sub, score) => `<div class="w2bord-r${m.ik ? ' ik' : ''}"><span class="p">${medaille(plek)}</span>${A.svg(m.av, 44)}<span class="n"><b>${esc(m.naam)}${m.ik ? ' (jij)' : ''}</b>${[].concat(sub || []).filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}</span><span class="s">${score}</span></div>`;
    if (tot && (per === 'vandaag' || per === 'gisteren')) return bordDagTotaal(c);
    if (tot || per === 'altijd') return bordMeerdagen(c);
    return per === 'week' ? bordWeek(c) : bordDag(c);
  }

  function mount(el, opts) {
    if (!el) return;
    zetBasis(opts && opts.basis);
    zetCss();
    host = el;
    el.addEventListener('click', e => { const b = e.target.closest('[data-bord]'); if (b) openBord(b.dataset.bord); });
    teken();
    ververs();
    window.addEventListener('online', ververs);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { teken(); ververs(); } });
  }

  // ---------------------------------------------------------------- De Dagelijkse Dosis
  // Alles wat elke dag nieuw is: de challenges met highscores, plus Raad het woord en Wist je dat?
  const EXTRA = {
    raadwoord: { titel: 'Raad het woord', emoji: '📅', href: 'raadwoord/index.html', kleur: '#c7372f' },
    wistjedat: { titel: 'Wist je dat?', emoji: '💡', href: 'wistjedat/index.html', kleur: '#e8c26a' }
  };
  /** Alle dagelijkse dingen met of je ze vandaag al gedaan hebt: [{id, titel, emoji, href, kleur, klaar, open}] */
  function dagelijks(vd) {
    const H = SC(), uit = [];
    vd = vd || (H ? H.vandaag() : new Date().toISOString().slice(0, 10));
    if (H) for (const [id, g] of Object.entries(H.SPELLEN)) { const st = status(id, vd); uit.push({ id, titel: g.titel, emoji: g.emoji, href: g.href, kleur: g.kleur, klaar: st.klaar, open: st.open, score: st.score, highscore: true }); }
    const wj = lees('wistjedat') || {};
    uit.push(raadwoordVandaag(vd));
    uit.push(Object.assign({ id: 'wistjedat', klaar: wj.laatsteDag === vd, open: true }, EXTRA.wistjedat));
    // wie een huisdier heeft in de Royal Lounge Castle, moet hem elke dag verzorgen
    const dier = huisdierVandaag(vd);
    if (dier) uit.push(dier);
    return uit;
  }
  function raadwoordVandaag(vd) {
    const r = ((lees('raadwoord') || {}).dagen || {})[vd];
    const klaar = !!(r && r.klaar);
    return Object.assign({ id: 'raadwoord', klaar, open: true, score: klaar ? (r.goed ? '✅' : '❌') : null }, EXTRA.raadwoord);
  }
  function huisdierVandaag(vd) {
    const dier = (lees('w2-kasteel') || {}).dier;
    if (!dier || !/^[a-z0-9]{16}$/.test(dier.kamer || '')) return null;
    return { id: 'huisdier', titel: 'Huisdier verzorgen', emoji: '🐾', href: 'kasteel/index.html#k-' + dier.kamer, kleur: '#a77bff', klaar: dier.klaar === vd, open: true, sub: String(dier.naam || 'Je huisdier').slice(0, 30) };
  }
  const TCSS = `
.w2dosis{display:flex;flex-direction:column;gap:12px;text-decoration:none;color:#1a1208;border-radius:24px;padding:16px 16px 14px;margin-bottom:8px;position:relative;overflow:hidden;
  background:radial-gradient(120% 140% at 100% 0%,#ff7eb6 0%,transparent 55%),linear-gradient(135deg,#ffd24a,#ffa23d 55%,#ff7a59);box-shadow:0 12px 30px #0006}
.w2dosis::after{content:"";position:absolute;right:-30px;top:-40px;width:150px;height:150px;border-radius:50%;background:radial-gradient(#fff6,transparent 65%)}
.w2dosis-h{display:flex;align-items:center;gap:12px;position:relative;z-index:1}
.w2dosis-h .zon{flex:none;font-size:34px;line-height:1}
.w2dosis-h b{display:block;font:800 23px/1.1 var(--f-display,system-ui)}
.w2dosis-h span{display:block;font-size:14px;font-weight:700;opacity:.8}
.w2dosis-h i{margin-left:auto;font-style:normal;font-size:26px;font-weight:800}
.w2dosis-r{display:flex;gap:8px;position:relative;z-index:1}
.w2dosis-r span{flex:1;aspect-ratio:1;max-width:58px;border-radius:16px;background:#fff8;display:grid;place-items:center;font-size:24px;position:relative}
.w2dosis-r span.ok{background:#fff}
.w2dosis-r span.ok::after{content:"✓";position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;background:#1f9d55;color:#fff;font:800 13px/20px system-ui;text-align:center;border:2px solid #fff}
.w2dosis-bar{height:8px;border-radius:4px;background:#0002;position:relative;z-index:1;overflow:hidden}
.w2dosis-bar i{display:block;height:100%;background:#1a1208;border-radius:4px}
.w2dosis-t{font-size:13.5px;font-weight:800;position:relative;z-index:1}`;
  let thost = null;
  function tekenTeaser() {
    if (!thost) return;
    const L = dagelijks(), n = L.filter(x => x.klaar).length;
    const tekst = n === L.length ? 'Alles gedaan vandaag. Morgen weer nieuw!' : n === 0 ? L.length + ' dingen die vandaag nieuw zijn' : n + ' van ' + L.length + ' gedaan vandaag';
    thost.innerHTML = `<a class="w2dosis" href="vandaag/index.html" aria-label="De Dagelijkse Dosis: ${tekst}">
      <div class="w2dosis-h"><span class="zon">☀️</span><div><b>De Dagelijkse Dosis</b><span>Puzzels, woorden en een weetje: elke dag nieuw</span></div><i>›</i></div>
      <div class="w2dosis-r">${L.map(x => `<span class="${x.klaar ? 'ok' : ''}" title="${esc(x.titel)}">${esc(x.emoji)}</span>`).join('')}</div>
      <div class="w2dosis-bar"><i style="width:${Math.round(100 * n / L.length)}%"></i></div>
      <div class="w2dosis-t">${tekst}</div></a>`;
  }
  /** Het blok op het startscherm: één kaart die naar De Dagelijkse Dosis gaat. */
  function teaser(el) {
    if (!el) return;
    if (!document.getElementById('w2dosis-css')) { const st = document.createElement('style'); st.id = 'w2dosis-css'; st.textContent = TCSS; document.head.appendChild(st); }
    thost = el;
    tekenTeaser();
    // ook uitslagen die nog niet gemeld zijn meteen meesturen
    inhalen();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tekenTeaser(); });
    window.addEventListener('pageshow', tekenTeaser);
  }

  window.W2Dag = { mount, ververs, openBord, teaser, dagelijks };
})();
