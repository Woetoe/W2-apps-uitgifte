/* W2 Apps — Voorraadkast: oude Samen-lijsten overzetten en de geschiedenis (pagina Inzicht).
   Hoort bij kast.js (die laadt dit bestand in Node zelf; in de app staat het vóór kast.js). */
(function (root) {
  // Uit kast.js (via maak).
  let N, cap, CATS, plekVoor, subVoor, isoVan, dagenTot, plusDagen;

  // ---------------------------------------------------------------- eenmalig overzetten: gewone Samen-lijsten "Vriezer" / "Voorraadkast"
  /** Welke Samen-lijst zet je over, en naar welke plek ('' = de plek die bij het product past)? null = niet overzetten. */
  function lijstNaarPlek(naam) {
    const n = N(naam);
    if (/^(de )?(vriezer|diepvries|vriezer inhoud|in de vriezer)$/.test(n)) return 'vriezer';
    if (/^(de )?(voorraadkast|voorraad|voorraadlijst)$/.test(n)) return '';
    return null;
  }
  /** Items van zo'n lijst → voorraaditems met een vaste id ('sl' + id van het lijstitem): op twee telefoons tegelijk komt er nooit iets dubbel.
      Alleen wat open staat (niet afgevinkt), en niet wat al in de voorraad staat. Invoerdatum = de dag dat het op de lijst kwam. */
  function uitSamenLijst(lijstItems, bestaande, plek, vandaag) {
    const al = new Set((bestaande || []).filter(it => it.aantal > 0).map(it => N(it.naam)));
    const ids = new Set((bestaande || []).map(it => it.id));
    const uit = [];
    for (const i of lijstItems || []) {
      if (!staatOpen(i)) continue;
      const id = 'sl' + String(i.id).replace(/[^A-Za-z0-9_-]/g, '');
      const naam = cap(String(i.tekst).trim().replace(/\s+/g, ' ').slice(0, 60));
      if (ids.has(id) || al.has(N(naam))) continue;
      al.add(N(naam)); ids.add(id);
      uit.push(uitLijstItem(i, { id, naam, plek, vandaag }));
    }
    return uit;
  }
  /** Staat dit lijstitem nog open (niet afgevinkt, niet "niet nodig", met tekst)? */
  const staatOpen = i => !!i && !i.ok && i.status !== 'nietnodig' && !!String(i.tekst || '').trim();
  /** Eén open item van een Samen-lijst als voorraaditem (k = { id, naam, plek, vandaag }). */
  function uitLijstItem(i, k) {
    const { id, naam, vandaag } = k;
    const a = String(i.aantal || '').trim(), getal = /^\d+\s*x?$/i.test(a) ? parseInt(a, 10) : null;
    const cat0 = CATS.includes(i.cat) ? i.cat : 'overig';
    const waar = k.plek || plekVoor(cat0, naam);
    const it = { id, naam, cat: waar === 'vriezer' ? 'diepvries' : cat0, plek: waar, sub: subVoor(naam, waar, cat0), aantal: getal > 0 ? Math.min(999, getal) : 1, in: lijstDag(i, vandaag), gebruikt: vandaag, t: Date.now() };
    lijstExtra(i, it, a && !getal ? a : '');
    return it;
  }
  /** Hoeveelheid (als het aantal geen getal was), notitie en zelfgemaakt (een maaltijd in de vriezer). */
  function lijstExtra(i, it, hoeveel) {
    if (hoeveel) it.hoeveelheid = hoeveel.slice(0, 20);
    if (i.notitie) it.notitie = String(i.notitie).slice(0, 200);
    if (it.plek === 'vriezer' && it.sub === 'maaltijd') it.zelf = true;
  }

  /** De dag dat het op de lijst kwam (nooit later dan vandaag). */
  function lijstDag(i, vandaag) {
    const inDag = i.gemaakt ? isoVan(new Date(i.gemaakt)) : vandaag;
    return inDag > vandaag ? vandaag : inDag;
  }

  // ---------------------------------------------------------------- geschiedenis (wat raakt op, wat wordt vergeten)
  /** logs = {apparaat: [{d, a: 'erbij'|'op'|'weg'|'open', n, x, p}]}. Geeft inzicht voor de pagina Inzicht. */
  function inzicht(logs, items, vandaag) {
    const alle = [].concat(...Object.values(logs || {}).map(l => Array.isArray(l) ? l : [])).filter(e => e && e.d && e.n && dagenTot(e.d, vandaag) >= -365);
    const per = new Map();
    for (const e of alle) {
      const k = N(e.n);
      if (!per.has(k)) per.set(k, { naam: e.n, erbij: [], op: 0, weg: 0, open: 0 });
      const p = per.get(k);
      if (e.a === 'erbij') p.erbij.push(e.d); else if (e.a === 'op') p.op++; else if (e.a === 'weg') p.weg++; else if (e.a === 'open') p.open++;
    }
    const rij = [...per.values()];
    rij.forEach(p => {
      p.erbij.sort();
      const dagen = [...new Set(p.erbij)];
      p.keer = dagen.length;
      p.interval = dagen.length >= 2 ? Math.max(1, Math.round(dagenTot(dagen[dagen.length - 1], dagen[0]) / (dagen.length - 1))) : null;
      p.laatst = dagen[dagen.length - 1] || '';
      p.volgende = p.interval && p.laatst ? plusDagen(p.laatst, p.interval) : '';
    });
    const nu = new Set((items || []).filter(it => it.aantal > 0).map(it => N(it.naam)));
    const totOp = rij.reduce((s, p) => s + p.op, 0), totWeg = rij.reduce((s, p) => s + p.weg, 0);
    return {
      vaakOp: rij.filter(p => p.op >= 2).sort((a, b) => b.op - a.op).slice(0, 8),
      vergeten: rij.filter(p => p.weg >= 1).sort((a, b) => b.weg - a.weg).slice(0, 8),
      vast: rij.filter(p => p.keer >= 3).sort((a, b) => b.keer - a.keer).slice(0, 10),
      binnenkort: rij.filter(p => p.volgende && p.keer >= 3 && !nu.has(N(p.naam)) && dagenTot(p.volgende, vandaag) <= 3).sort((a, b) => a.volgende < b.volgende ? -1 : 1).slice(0, 8),
      zelden: (items || []).filter(it => it.aantal > 0 && it.plek !== 'overig' && it.plek !== 'drank').map(it => ({ item: it, dagen: -dagenTot(it.gebruikt || it.in || vandaag, vandaag) }))
        .filter(x => x.dagen >= 60).sort((a, b) => b.dagen - a.dagen).slice(0, 8),
      opgemaakt: totOp, weggegooid: totWeg, events: alle.length
    };
  }

  /** Krijgt de hulpjes van kast.js en geeft de functies terug. */
  function maak(kern) {
    ({ N, cap, CATS, plekVoor, subVoor, isoVan, dagenTot, plusDagen } = kern);
    return { lijstNaarPlek, uitSamenLijst, inzicht };
  }

  if (typeof module === 'object' && module.exports) module.exports = maak;
  else root.W2VoorraadLijst = maak;
})(typeof window !== 'undefined' ? window : this);
