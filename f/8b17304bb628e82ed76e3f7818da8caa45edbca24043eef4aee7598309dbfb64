/* Mokum bij Nacht — waar je voor spaart: alles van de scooterzaak. Alleen gegevens en rekenregels; het spel (spel.js) laat het zien en horen.
   soort = welk vakje het vult. Van motor en remmen koop je de volgende stap, de rest kies je. */
export const SPUL = [
  { id: 'k-roze', soort: 'kleur', naam: 'Roze', prijs: 0, k: '#ff3f7a' }, { id: 'k-rood', soort: 'kleur', naam: 'Brandweerrood', prijs: 40, k: '#d8261c' }, { id: 'k-blauw', soort: 'kleur', naam: 'Grachtenblauw', prijs: 40, k: '#1f5fb8' },
  { id: 'k-mint', soort: 'kleur', naam: 'Mint', prijs: 60, k: '#5fc8a8' }, { id: 'k-geel', soort: 'kleur', naam: 'Kaasgeel', prijs: 60, k: '#f2b51e' }, { id: 'k-zwart', soort: 'kleur', naam: 'Nachtzwart', prijs: 120, k: '#1c1c22' }, { id: 'k-goud', soort: 'kleur', naam: 'Goud', prijs: 600, k: '#d8a52a' },
  { id: 'h-wit', soort: 'helm', naam: 'Crème helm', prijs: 0, k: '#f4e9d8' }, { id: 'h-zwart', soort: 'helm', naam: 'Zwarte helm', prijs: 35, k: '#202024' }, { id: 'h-oranje', soort: 'helm', naam: 'Oranje helm', prijs: 35, k: '#f47a1e' }, { id: 'h-groen', soort: 'helm', naam: 'Groene helm', prijs: 35, k: '#3a7a4a' }, { id: 'h-goud', soort: 'helm', naam: 'Gouden helm', prijs: 350, k: '#d8a52a' },
  { id: 't-gewoon', soort: 'toeter', naam: 'Gewone toeter', prijs: 0 }, { id: 't-bel', soort: 'toeter', naam: 'Fietsbel', prijs: 20 }, { id: 't-eend', soort: 'toeter', naam: 'Eend', prijs: 45 }, { id: 't-schip', soort: 'toeter', naam: 'Scheepshoorn', prijs: 90 }, { id: 't-deun', soort: 'toeter', naam: 'Draaiorgeltje', prijs: 150 },
  { id: 'm-1', soort: 'motor', naam: 'Motor, stap 1', prijs: 80, uitleg: 'trekt sneller op' }, { id: 'm-2', soort: 'motor', naam: 'Motor, stap 2', prijs: 220, uitleg: 'trekt sneller op, en 5 km/u harder' }, { id: 'm-3', soort: 'motor', naam: 'Motor, stap 3', prijs: 500, uitleg: 'trekt sneller op, en 10 km/u harder' },
  { id: 'r-1', soort: 'rem', naam: 'Betere remmen', prijs: 70, uitleg: 'je staat eerder stil' }, { id: 'r-2', soort: 'rem', naam: 'Racebanden', prijs: 180, uitleg: 'je staat nog eerder stil, en glijden geeft meer turbo' },
  { id: 'b-1', soort: 'boot', naam: 'Je eigen boot', prijs: 400, uitleg: 'overal aan boord waar je bij het water kunt, niet alleen bij een steiger' }
];
export const KOPJES = { motor: 'Motor', rem: 'Remmen en banden', kleur: 'Kleur van je scooter', helm: 'Helm', toeter: 'Toeter', boot: 'Boot' };
const STAP = ['motor', 'rem', 'boot'], GRATIS = SPUL.filter(s => !s.prijs).map(s => s.id);
/** Maakt van wat er bewaard was altijd een geldige garage. */
export function garage(oud) {
  const o = oud && typeof oud === 'object' ? oud : {}, heeft = new Set([...GRATIS, ...(Array.isArray(o.heeft) ? o.heeft : []).filter(id => SPUL.some(s => s.id === id))]), kies = {};
  for (const soort of ['kleur', 'helm', 'toeter']) { const id = o.kies && o.kies[soort]; kies[soort] = heeft.has(id) && SPUL.some(s => s.id === id && s.soort === soort) ? id : GRATIS.find(g => SPUL.find(s => s.id === g).soort === soort); }
  const G = { heeft, kies, bewaar: () => ({ heeft: [...heeft].filter(id => !GRATIS.includes(id)), kies: { ...kies } }), ding: soort => SPUL.find(s => s.id === kies[soort]), stap: soort => SPUL.filter(s => s.soort === soort && heeft.has(s.id)).length,
    /** Wat er in de winkel staat: van motor, remmen en boot alleen de volgende stap. */
    lijst: soort => STAP.includes(soort) ? SPUL.filter(s => s.soort === soort && !heeft.has(s.id)).slice(0, 1) : SPUL.filter(s => s.soort === soort),
    /** Kopen of kiezen. Geeft { ok, geld } terug. */
    neem(id, geld) { const s = SPUL.find(q => q.id === id); if (!s) return { ok: false, geld }; if (!heeft.has(id)) { if (STAP.includes(s.soort) && G.lijst(s.soort)[0] !== s || geld < s.prijs) return { ok: false, geld }; heeft.add(id); geld -= s.prijs; } if (!STAP.includes(s.soort)) kies[s.soort] = id; return { ok: true, geld }; },
    /** Wat het met het rijden doet: extra trekkracht, topsnelheid (m/s), remkracht en turbo. */
    kracht() { const m = G.stap('motor'), r = G.stap('rem'); return { trek: 1 + m * .16, top: [0, 0, 1.4, 2.8][m], rem: 1 + r * .22, turbo: r > 1 ? 1.35 : 1 }; } };
  return G;
}
