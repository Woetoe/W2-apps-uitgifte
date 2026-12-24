/* W2 Apps — jullie lijsten op het tabblad Samen (app en webversie): kleine tegels met het aantal dat nog open staat, tussen
   de onderdelen onder de kopjes van indeling.js (Boodschappen bij Eten & drinken, enz.). Waar een lijst staat kies je bij
   Lijst aanpassen (veld groep); anders raadt groepVan het. Onderaan de extra groepen, en bovenaan een seintje bij oude lijsten die nu in de Voorraadkast staan. Gegevens: dash-samen (sync.js, summary).
   Oude lijst = een gewone Samen-lijst "Vriezer" of "Voorraadkast"; de Voorraadkast neemt die één keer over
   (voorraad/kast-lijst.js, zelfde namen; tests/samen-tegels.test.js bewaakt dat) en merkt de items met inVoorraad. */
(function (root) {
  'use strict';
  const HOUDEN = 'lijst-houden';   // ids van oude lijsten die je toch wilt laten staan (alleen op dit apparaat)
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const kleur = (k, anders) => (/^#[0-9a-f]{3,8}$/i.test(String(k || '')) ? k : anders);
  const plat = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const OUD = /^(de )?(vriezer|diepvries|vriezer inhoud|in de vriezer|voorraadkast|voorraad|voorraadlijst)$/;

  /** '' = gewone lijst · 'over' = alles staat al in de Voorraadkast (mag weg) · 'nog' = hoort daar, maar er staan nog dingen los op. */
  function oud(l, houden) {
    if (!OUD.test(plat(l.naam)) || (houden || []).includes(l.id)) return '';
    return (l.over || 0) >= (l.open || 0) ? 'over' : 'nog';
  }
  /** Boodschappen eerst, dan to-do's, dan de rest; oude lijsten achteraan. Binnen een soort blijft jullie eigen volgorde. */
  function orde(lijsten) {
    const rang = l => (OUD.test(plat(l.naam)) ? 3 : l.soort === 'boodschappen' ? 0 : l.soort === 'todo' ? 1 : 2);
    return (lijsten || []).map((l, i) => ({ l, i })).sort((a, b) => rang(a.l) - rang(b.l) || a.i - b.i).map(x => x.l);
  }
  // Gewone lijst: het woord dat de groep koos (zelfde als in samen/pagina.js).
  const WOORD = { aanwezig: ['aanwezig', 'niets meer aanwezig'], open: ['open', 'alles af'], halen: ['te halen', 'niets te halen'] };
  /** Wat er in woorden bij een lijst hoort (voor wie de tegel laat voorlezen). */
  function sub(l) {
    const laat = l.laat ? `, ${l.laat} te laat` : '', nieuw = l.nieuw ? `, ${l.nieuw} nieuw` : '';
    if (l.soort === 'boodschappen') return (l.open ? `${l.open} te halen` : 'alles in huis') + nieuw;
    const w = l.soort === 'lijst' ? WOORD[l.woord] || ['op de lijst', 'lijst is leeg'] : WOORD.open;
    return (l.open ? `${l.open} ${w[0]}` : w[1]) + laat + nieuw;
  }
  /** Getal op de tegel: rood = te laat, roze = nieuw van de ander, geel = te doen of te halen, grijs = gewone lijst. */
  function teller(l) {
    if (!l.open) return '';
    const k = l.laat ? 'laat' : l.nieuw ? 'nieuw' : l.soort === 'lijst' ? 'stil' : 'doen';
    return `<i class="lt-n ${k}" aria-hidden="true">${l.open > 99 ? '99+' : l.open}</i>`;
  }
  const tegel = (href, em, naam, kl, uitleg, n) => `<a class="lt" href="${esc(href)}" style="--c:${kleur(kl, '#ff7eb6')}" aria-label="${esc(naam + (uitleg ? ', ' + uitleg : ''))}"><span class="big em">${esc(em)}</span>${n || ''}<b>${esc(naam)}</b></a>`;

  // Lijnsymbool bij het plaatje van een lijst (zelfde stijl als indeling.js), voor wie Rustig koos.
  const SYM = {
    '🛒': 'M7 21a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M18 21a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M2 3h2.2l2.6 12a2 2 0 0 0 2 1.5h9.6a2 2 0 0 0 1.9-1.5L22 7.5H5.2',
    '✅': 'M3 6l1.6 1.6 3-3.2 M3 12.5l1.6 1.6 3-3.2 M3 19l1.6 1.6 3-3.2 M12 6.5h9 M12 13h9 M12 19.5h9',
    '🏠': 'M3 11.5L12 4l9 7.5 M5.5 9.5V20h13V9.5 M10 20v-6h4v6',
    '🎁': 'M3 8h18v4.5H3z M5 12.5V21h14v-8.5 M12 8v13 M12 8C10.5 4 7.5 3 7 5.3S9 8 12 8c3 0 5.5-.5 5-2.7S13.5 4 12 8',
    '🧳': 'M6 7h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M9 7V3h6v4 M9 11.500v4.5 M15 11.500v4.5',
    '🍽': 'M5 2v5.5a3 3 0 0 0 6 0V2 M8 2v20 M19 22V2c-3 1.5-4 5-4 11h4',
    '🎉': 'M9 9l6 6-12 6z M13 3c1.5 1 2 2.5 1.5 4 M21 11c-1.5-1-3-1-4.5 0 M19 3l-3 4 M8.5 4h.01 M20.5 16h.01',
    '📝': 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M9 8h6 M9 12h6 M9 16h3',
    '🧹': 'M20.5 3.500L13 11 M9.5 9.500l5 5 M10 10C7 11.5 5.5 15 3 16l5 5c1-2.5 4.5-4 6-7 M6.5 18.500l2-2',
    '🐾': 'M12 12.500c-3 0-5.5 3-5.5 5.3 0 2.7 2.7 2.2 5.5 2.200s5.5.5 5.5-2.200c0-2.3-2.5-5.3-5.5-5.300z M4.5 11.500v.5 M9 5.500v1 M15 5.500v1 M19.5 11.500v.5',
    '🌱': 'M12 21v-8 M12 13C12 8 8.5 5.5 3 5.5 3 10.5 6.5 13 12 13z M12 15.500c0-4 3-6 9-6 0 4-3.5 6-9 6z',
    '💡': 'M9 18.500h6 M10.5 22h3 M9 15c-2-1.3-3.2-3.5-3.2-6a6.2 6.2 0 0 1 12.4 0c0 2.5-1.2 4.7-3.2 6z'
  };
  const teken = em => { const d = SYM[String(em || '').replace(/\uFE0F/g, '')]; return d ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>` : ''; };

  /** Onder welk kopje een lijst staat: jullie eigen keuze, of anders wat bij de soort en de naam past. */
  const KOPJES = { eten: 'Eten & drinken', plan: 'Plannen & delen', thuis: 'Thuis & hobby' };
  function groepVan(l) {
    if (Object.keys(KOPJES).includes(l.groep)) return l.groep;
    const n = plat(l.naam);
    if (OUD.test(n) || l.soort === 'boodschappen' || /eten|drink|recept|menu|bier|wijn|kook|snack/.test(n)) return 'eten';
    if (/klus|huis|tuin|plant|gevonden|spullen|schoonma|inboedel|dier|hond|kat|verzamel|boek|film/.test(n)) return 'thuis';
    return 'plan';
  }
  /** Tegel van een lijst: het lijnsymbool op de kleur van het kopje, of het eigen plaatje (keuze Symbolen). */
  function lijstTegel(l, hier) {   // hier: op de Samen-pagina zelf
    const g = groepVan(l), sym = teken(l.emoji || '📝');
    return tegel((hier ? '' : 'samen/index.html') + '#l=' + l.id, l.emoji || '📝', l.naam, l.kleur, sub(l), (sym ? `<span class="ig-sym ig-${g}">${sym}</span>` : '') + teller(l)).replace('class="lt"', `class="lt lijst${sym ? ' heeft-sym' : ''}"`);
  }

  const namen = l => { const n = l.map(x => x.naam); return n.length < 2 ? n[0] || '' : n.slice(0, -1).join(', ') + ' en ' + n[n.length - 1]; };
  /** Eén regel onder de tegels als er oude lijsten zijn. */
  function seintje(lijsten, houden) {
    const o = lijsten.filter(l => oud(l, houden));
    if (!o.length) return '';
    return `<a class="lt-oud" href="samen/index.html#opruimen"><span>${esc(namen(o))} ${o.length === 1 ? 'hoort' : 'horen'} nu in de Voorraadkast</span><b>Opruimen ›</b></a>`;
  }
  /** Tegels per kopje: { eten: html, plan: html, thuis: html, oud: html }. */
  function perKopje(lijsten) {
    const uit = { eten: '', plan: '', thuis: '', oud: '' };   // oud: dubbel met de Voorraadkast, achteraan bij Eten & drinken
    orde(lijsten).forEach(l => { uit[!l.groep && OUD.test(plat(l.naam)) ? 'oud' : groepVan(l)] += lijstTegel(l); });
    return uit;
  }
  /** De kopjes met tegels voor de Samen-pagina zelf (ook van een extra groep). kosten = adres van Kosten delen in deze groep. */
  function kopjes(lijsten, kosten) {
    const per = { eten: '', plan: '', thuis: '' };
    orde(lijsten).forEach(l => { per[groepVan(l)] += lijstTegel(l, true); });
    per.plan += tegel(kosten, '💶', 'Kosten delen', '#4fd1a5', 'wie betaalde wat, en wie krijgt nog geld',
      '<span class="ig-sym ig-plan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6.500A7.500 7.500 0 1 0 18 17.500 M3 10h9 M3 14h9"/></svg></span>').replace('class="lt"', 'class="lt lijst heeft-sym"');
    const sym = (g, d) => `<span class="ig-sym ig-${g}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></span>`, naar = m => kosten.replace('kosten/', m + '/');
    per.plan += tegel(naar('prikker'), '📅', 'Prikker', '#8fb8ff', 'een datum prikken of stemmen', sym('plan', 'M8 2v4 M16 2v4 M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8 M3 10h18 M16 20l2 2 4-4')).replace('class="lt"', 'class="lt lijst heeft-sym"');
    per.eten += tegel(naar('uiteten'), '🍽️', 'Uit eten', '#ff9d7a', 'restaurants waar jullie heen willen', sym('eten', 'M3 2v7c0 1.100.9 2 2 2h4a2 2 0 0 0 2-2V2 M7 2v20 M21 15V2a5 5 0 0 0-5 5v6c0 1.100.9 2 2 2h3zm0 0v7')).replace('class="lt"', 'class="lt lijst heeft-sym"');
    return Object.entries(per).filter(([, h]) => h).map(([g, h]) => `<section class="lt-kop"><h2>${KOPJES[g]}</h2><div class="lt-r">${h}</div></section>`).join('');
  }
  /** Extra groepen, elk met een eigen code: gs = [{ slot, naam, emoji, sm, mij, gekoppeld }]. */
  function groepen(gs) {
    const plus = tegel('samen/index.html#groep', '➕', 'Nieuwe groep', '#4a5070', 'samen met iemand anders');
    if (!gs.length) return '<a class="alle" href="samen/index.html#groep">+ Groep met iemand anders ›</a>';
    return `<section class="ig-kaart lt-blok"><h2>Andere groepen</h2><div class="lt-r">${gs.map(g => {
      const met = (g.sm.leden || []).filter(n => n !== g.mij), ls = g.sm.lijsten || [], som = v => ls.reduce((n, l) => n + (l[v] || 0), 0);
      const uitleg = !g.gekoppeld ? 'nog niet gekoppeld' : (met.length ? 'met ' + met.join(' & ') : 'nog niemand gekoppeld') + ', lijsten en kosten';
      return tegel('samen/index.html?r=' + encodeURIComponent(g.slot), g.emoji || '🍻', g.naam, '#4fd1a5', uitleg, teller({ open: som('open'), laat: som('laat'), nieuw: som('nieuw'), soort: 'lijst' }));
    }).join('')}${plus}</div></section>`;
  }
  /** Link naar alle lijsten, met wie je deelt. */
  function deelRegel(sm, mij) {
    const met = (sm.leden || []).filter(n => n !== mij);
    return `<a class="alle" href="samen/index.html">${met.length ? `Gedeeld met ${esc(met.join(' & '))} · beheren ›` : 'Uitnodigen en beheren ›'}</a>`;
  }
  /** Lijsten in de kopjes zetten (vooraan), seintje of koppelkaart bovenaan, groepen onderaan. hero = zolang je niet gekoppeld bent. */
  function plaats(S, D, hero) {
    const doc = root.document, p = doc.getElementById('p-samen'), boven = doc.getElementById('samenwrap');
    if (!p || !boven) return;
    if (!p.querySelector('.ig-groep')) {   // de kopjes komen van indeling.js, dat in de webversie later laadt
      if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', () => plaats(S, D, hero), { once: true });
      return;
    }
    const gs = S && S.groepen ? S.groepen().slice(1).map(g => { const r = S.ruimte(g.slot); return { ...g, gekoppeld: !!r.cfg, mij: r.cfg && r.cfg.me ? r.cfg.me.naam : '', sm: D.get('dash-samen@' + g.slot, null) || {} }; }) : [];
    const aan = !!(S && S.cfg), sm = (aan && D.get('dash-samen', null)) || {}, tegels = perKopje(sm.lijsten);
    boven.innerHTML = aan ? seintje(orde(sm.lijsten), D.get(HOUDEN, [])) : hero;
    p.querySelectorAll('.ig-groep .lt').forEach(x => x.remove());
    Object.entries(tegels).forEach(([g, h]) => { const t = p.querySelector(`.ig-groep[data-g="${g === 'oud' ? 'eten' : g}"] .tiles`); if (t && h) t.insertAdjacentHTML(g === 'oud' ? 'beforeend' : 'afterbegin', h); });
    let onder = doc.getElementById('samenonder');
    if (!onder) { onder = doc.createElement('div'); onder.id = 'samenonder'; [...p.querySelectorAll('.ig-groep')].pop().after(onder); }
    onder.innerHTML = groepen(gs) + (aan ? deelRegel(sm, S.cfg.me ? S.cfg.me.naam : '') : '');
  }

  const api = { HOUDEN, KOPJES, SYM, oud, orde, sub, teller, namen, groepVan, lijstTegel, perKopje, kopjes, seintje, groepen, deelRegel, plaats };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.W2Tegels = api;
})(typeof window !== 'undefined' ? window : globalThis);
