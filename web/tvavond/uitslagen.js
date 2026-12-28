/* W2 Apps — uitslagen van de Proeverij (Tv-avond): bewaren, en als kaart laten zien in Bierkeuze en de Wijnkelder.
   Opslag W2D 'proeverij': [{ d: 'YYYY-MM-DD', wat: 'bier'|'wijn'|'anders', n: aantal proevers, glas: [{ naam, c, s: [smaken] }] }], nieuwste eerst.
   Van de tv komt hij via het account op je telefoon. */
(function (root) {
  'use strict';
  const KEY = 'proeverij', MAX = 20, c1 = c => (c == null ? '–' : Number(c).toFixed(1).replace('.', ','));
  function bewaar(D, u) { D.set(KEY, [u].concat(D.get(KEY, []) || []).slice(0, MAX)); }
  /** Kaart met de laatste uitslag van dit soort en een knop om (weer) blind te proeven. */
  function kaart(D, wat, esc) {
    const l = (D.get(KEY, []) || []).filter(u => u && u.wat === wat && Array.isArray(u.glas)), u = l[0], naam = wat === 'wijn' ? 'wijnen' : 'bieren';
    return `<a class="card proevk" href="../tvavond/index.html#proeverij" style="display:block;color:inherit;text-decoration:none"><b>🙈 Blind proeven</b>${u ? `<div class="muted small" style="margin:2px 0 6px">${esc(D.date.nice(u.d))}, met ${Number(u.n) || 1} ${u.n === 1 ? 'proever' : 'proevers'}</div>${u.glas.slice(0, 3).map((g, i) => `<div style="display:flex;gap:8px"><span>${i ? i + 1 : '🏆'}</span><span style="flex:1">${esc(g.naam)}</span><b>${c1(g.c)}</b></div>`).join('')}` : `<div class="muted small">Zet een paar ${naam} klaar en geef elk op je eigen telefoon een cijfer, zonder te weten wat je drinkt.</div>`}</a>`;
  }
  root.TVUitslag = { KEY, bewaar, kaart };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TVUitslag;
})(typeof window !== 'undefined' ? window : globalThis);
