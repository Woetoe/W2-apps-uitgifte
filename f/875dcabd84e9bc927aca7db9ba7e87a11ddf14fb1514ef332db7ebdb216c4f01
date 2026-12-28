/* W2 Apps — Pesten: het kaartspel, regels en computer (december 2026).

   Kaart = getal: spel × 54 + 0..53. 0..51: kleur = floor(n/13) (0 ♠, 1 ♥, 2 ♦, 3 ♣), waarde = n%13 + 1 (1 = aas, 11 = boer); 52 en 53 = joker.
   Regels (naar de meest gespeelde huisregels; de keuzes staan in opt):
   - Ieder zeven kaarten. Leg een kaart van dezelfde kleur of dezelfde waarde op. Kun of wil je niet, dan pak je er een; past die, dan mag hij meteen op.
   - 2: de volgende pakt er 2. Joker: de volgende pakt er 5; mag altijd, en daarna is elke kaart goed.
     Heb je zelf een 2 of een joker, dan leg je die erop en gaat het hele stapeltje door (opt.stapelen).
   - 7 kleven: leg nog een kaart. 8 wacht: de volgende slaat over. Aas draai: de andere kant op (met z'n tweeën: jij mag nog eens).
   - Boer: mag altijd (behalve als je moet pakken), en je kiest de kleur waarmee het verdergaat. Heer: nog een keer (opt.heer).
   - Laatste kaart: zeg het vóór je je op één na laatste kaart legt, anders pak je er 2 (opt.roepen).
   - Je mag niet eindigen met een pestkaart (opt.uit).
   Stand M: { spelers, hand: [[kaart]], stok, stapel, beurt, richting, pak (te pakken kaarten), kleur (gekozen, of null),
     vrij (na een joker mag alles), gepakt (net gepakte kaart die nog op mag), kleeft, roept, over, winnaar, laatste, stand: gewonnen potjes, seq }
   In node te testen. */
(function (root) {
  'use strict';
  const TEKEN = ['♠', '♥', '♦', '♣'], KLEUR = ['schoppen', 'harten', 'ruiten', 'klaveren'];
  const WAARDE = { 1: 'aas', 11: 'boer', 12: 'vrouw', 13: 'heer' }, KORT = { 1: 'A', 11: 'B', 12: 'V', 13: 'H' };
  const n54 = k => k % 54, joker = k => n54(k) >= 52;
  const kleur = k => (joker(k) ? -1 : Math.floor(n54(k) / 13)), waarde = k => (joker(k) ? 0 : n54(k) % 13 + 1);
  /** Nummer van een kaart: kleur 0..3, waarde 1..13. */
  const nr = (kl, w) => kl * 13 + w - 1;
  const rood = k => kleur(k) === 1 || kleur(k) === 2 || n54(k) === 53;
  const naam = k => (joker(k) ? 'joker' : KLEUR[kleur(k)] + ' ' + (WAARDE[waarde(k)] || waarde(k)));
  const kort = k => (joker(k) ? '★' : (KORT[waarde(k)] || String(waarde(k))) + TEKEN[kleur(k)]);
  /** Hoeveel moet de volgende pakken door deze kaart? */
  const straf = k => (joker(k) ? 5 : waarde(k) === 2 ? 2 : 0);
  const isPest = (k, opt) => joker(k) || [1, 2, 7, 8, 11].includes(waarde(k)) || (!!opt.heer && waarde(k) === 13);
  const OPT = { stapelen: true, roepen: true, uit: true, heer: false };
  const DEEL = 7, MAX = 8;

  const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  function schud(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sorteer = h => h.sort((a, b) => kleur(a) - kleur(b) || waarde(a) - waarde(b) || a - b);
  function nieuwSpel(spelers, opt, o) {
    const r = (o && o.rnd) || Math.random, n = spelers.length, O = Object.assign({}, OPT, opt);
    const stok = schud(Array.from({ length: 54 * (n > 4 ? 2 : 1) }, (_, i) => i), r);
    const hand = spelers.map(() => sorteer(stok.splice(0, DEEL)));
    const i = stok.findIndex(k => !isPest(k, O));   // beginnen met een gewone kaart
    const stapel = stok.splice(i, 1);
    return {
      v: 1, gid: uid(), seq: 0, opt: O, spelers: spelers.map(s => Object.assign({}, s)), hand, stok, stapel,
      beurt: o && o.begin != null ? o.begin % n : Math.floor(r() * n), richting: 1, pak: 0, kleur: null, vrij: false,
      gepakt: null, kleeft: false, roept: false, over: false, winnaar: null, laatste: null, stand: (o && o.stand) || spelers.map(() => 0)
    };
  }
  const top = M => M.stapel[M.stapel.length - 1];
  /** Welke kleur moet er op? (-1 = alles mag) */
  const vraag = M => (M.vrij ? -1 : M.kleur != null ? M.kleur : kleur(top(M)));
  /** Waarom mag kaart k nu niet? '' = hij mag. */
  function waarom(M, p, k) {
    const h = M.hand[p];
    if (M.gepakt != null && k !== M.gepakt) return 'Je mag nu alleen de kaart leggen die je net pakte';
    if (M.pak > 0 && !(M.opt.stapelen && straf(k))) return 'Je moet ' + M.pak + ' kaarten pakken';
    if (h.length === 1 && M.opt.uit && isPest(k, M.opt)) return 'Je mag niet eindigen met een pestkaart';
    if (M.pak > 0 || joker(k) || M.vrij || waarde(k) === 11) return '';
    if (kleur(k) === vraag(M)) return '';
    if (M.kleur == null && waarde(k) === waarde(top(M))) return '';
    return 'Deze kaart past niet op ' + (M.kleur != null ? KLEUR[M.kleur] : naam(top(M)));
  }
  const mag = (M, p, k) => M.hand[p].includes(k) && !waarom(M, p, k);
  const keuzes = (M, p) => M.hand[p].filter(k => mag(M, p, k));

  /** n kaarten van de stok naar p; is de stok op, dan gaat de stapel (zonder de bovenste) er geschud onder. Geeft de gepakte kaarten. */
  function pakken(M, p, n, r) {
    const uit = [];
    while (uit.length < n) {
      if (!M.stok.length) { M.stok = schud(M.stapel.splice(0, M.stapel.length - 1), r); if (!M.stok.length) break; }
      uit.push(M.stok.pop());
    }
    M.hand[p].push(...uit); sorteer(M.hand[p]);
    return uit;
  }
  function verder(M, stappen) {
    const n = M.spelers.length;
    M.beurt = ((M.beurt + M.richting * stappen) % n + n) % n;
    M.gepakt = null; M.kleeft = false; M.roept = false;
  }
  /** Zelfde speler nog een keer. */
  function nogEens(M) { M.gepakt = null; M.roept = false; }
  /** Wat een gelegde kaart doet met de beurt. */
  function werking(M, k, l) {
    const w = waarde(k), n = M.spelers.length;
    if (straf(k)) { M.pak += straf(k); l.wat = 'pak'; l.pak = M.pak; return verder(M, 1); }
    if (w === 7) { l.wat = 'kleef'; nogEens(M); M.kleeft = true; return; }
    if (w === 8) { l.wat = 'wacht'; l.over = ((M.beurt + M.richting) % n + n) % n; return verder(M, 2); }
    if (w === 1) { l.wat = 'draai'; M.richting = -M.richting; if (n > 2) return verder(M, 1); M.kleeft = false; return nogEens(M); }
    if (w === 13 && M.opt.heer) { l.wat = 'nog'; M.kleeft = false; return nogEens(M); }
    verder(M, 1);
  }
  function leg(M, p, a, r) {
    const k = a.kaart, h = M.hand[p];
    if (!mag(M, p, k)) return false;
    if (waarde(k) === 11 && !(a.kleur >= 0 && a.kleur <= 3)) return false;
    h.splice(h.indexOf(k), 1);
    M.stapel.push(k);
    const l = { k: 'leg', p, kaart: k, n: M.seq + 1 };
    M.kleur = null; M.vrij = joker(k);
    if (waarde(k) === 11) { M.kleur = a.kleur; l.kleur = a.kleur; }
    M.laatste = l;
    if (!h.length) { M.over = true; M.winnaar = p; M.stand[p]++; M.gepakt = null; M.kleeft = false; return true; }
    if (h.length === 1) {
      if (M.opt.roepen && !(M.roept || a.roep)) { l.vergeten = pakken(M, p, 2, r).length; } else l.laatste = true;
    }
    werking(M, k, l);
    return true;
  }
  function pak(M, p, r) {
    if (M.gepakt != null) return false;
    const strafje = M.pak, uit = pakken(M, p, strafje || 1, r);
    M.pak = 0;
    M.laatste = { k: 'pak', p, aantal: uit.length, straf: !!strafje, n: M.seq + 1 };
    if (!strafje && uit.length && mag(M, p, uit[0])) { M.gepakt = uit[0]; return true; }
    verder(M, 1);
    return true;
  }
  /** Een actie van p: {k:'leg', kaart, kleur?, roep?} | {k:'pak'} | {k:'pas'} (net gepakte kaart houden) | {k:'roep'} */
  function doe(M, p, a, rnd) {
    if (!M || M.over || !a || p !== M.beurt) return false;
    const r = rnd || Math.random;
    let ok = false;
    if (a.k === 'leg') ok = leg(M, p, a, r);
    else if (a.k === 'pak') ok = pak(M, p, r);
    else if (a.k === 'pas' && M.gepakt != null) { M.laatste = { k: 'pas', p, n: M.seq + 1 }; verder(M, 1); ok = true; }
    else if (a.k === 'roep' && !M.roept && M.hand[p].length === 2) { M.roept = true; ok = true; }
    if (ok) M.seq++;
    return ok;
  }
  /** Wat speler p te zien krijgt: van de anderen en van de stok alleen de aantallen. */
  function kijk(M, p) {
    const dicht = n => Array(n).fill(-1);
    return Object.assign({}, M, {
      hand: M.hand.map((h, i) => (i === p || M.over ? h : dicht(h.length))), stok: dicht(M.stok.length), stapel: M.stapel.slice(-4),
      gepakt: M.gepakt != null && p !== M.beurt ? -1 : M.gepakt
    });
  }

  // ------------------------------------------------------------------ de computer
  function besteKleur(h, weg) {
    const t = [0, 0, 0, 0];
    h.forEach(k => { if (k !== weg && !joker(k)) t[kleur(k)] += waarde(k) === 11 ? 0.2 : 1; });
    return t.indexOf(Math.max(...t));
  }
  /** Hoe graag wil de computer kaart k nu kwijt? */
  function wens(M, p, k, level) {
    const n = M.spelers.length, h = M.hand[p], w = waarde(k), rest = h.filter(x => x !== k);
    const volgt = M.hand[((p + M.richting) % n + n) % n].length;
    let s = rest.filter(x => kleur(x) === kleur(k)).length * 1.2;           // in een kleur blijven waar je er meer van hebt
    if (straf(k)) s += volgt <= 3 ? 9 : rest.length <= 3 ? 4 : -2;          // pesten als het telt
    if (w === 8 || w === 1) s += volgt <= 2 ? 6 : 1;
    if (w === 11) s += rest.length <= 3 ? 2 : -5;                            // boer bewaren
    if (w === 7) s += rest.some(x => kleur(x) === kleur(k)) ? 5 : -4;
    if (level === 'strong' && M.opt.uit) {
      const gewoon = rest.filter(x => !isPest(x, M.opt)).length;
      if (!gewoon) s -= 8;                                                    // een gewone kaart overhouden om mee uit te komen
      else if (isPest(k, M.opt) && rest.length <= 4) s += 3;                  // op tijd van je pestkaarten af
    }
    return s;
  }
  function computer(M, p, level, rnd) {
    const r = rnd || Math.random, l = keuzes(M, p);
    if (!l.length) return M.gepakt != null ? { k: 'pas' } : { k: 'pak' };
    const ruis = { easy: 14, normal: 6, strong: 0.2 }[level] || 6;
    let best = l[0], bw = -Infinity;
    for (const k of l) { const w = wens(M, p, k, level) + r() * ruis; if (w > bw) { bw = w; best = k; } }
    const roep = level !== 'easy' || r() < 0.6;
    const kl = level === 'easy' ? Math.floor(r() * 4) : besteKleur(M.hand[p], best);
    return { k: 'leg', kaart: best, kleur: waarde(best) === 11 ? kl : undefined, roep };
  }

  const api = { TEKEN, KLEUR, KORT, OPT, DEEL, MAX, joker, kleur, waarde, rood, naam, kort, nr, straf, isPest, nieuwSpel, top, vraag, waarom, mag, keuzes, doe, kijk, computer };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PESTEN = api;
})(typeof window !== 'undefined' ? window : globalThis);
