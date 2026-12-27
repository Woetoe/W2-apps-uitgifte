/* Retrokelder — Blokkenval: vallende blokken van vier. Maak volle rijen, dan verdwijnen ze.
   Eigen kleuren en eigen telling; elke 10 rijen gaat het een niveau omhoog en vallen ze sneller. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const BW = 10, BH = 20, C = 9, PANEEL = 44;
  const VORMEN = {
    I: { k: '#47d7ff', m: ['....', '####', '....', '....'] },
    O: { k: '#ffd23f', m: ['##', '##'] },
    T: { k: '#c06bff', m: ['.#.', '###', '...'] },
    S: { k: '#5ee06a', m: ['.##', '##.', '...'] },
    Z: { k: '#ff5b6b', m: ['##.', '.##', '...'] },
    J: { k: '#4f7bff', m: ['#..', '###', '...'] },
    L: { k: '#ff9b3d', m: ['..#', '###', '...'] }
  };
  const SOORTEN = Object.keys(VORMEN);
  /** Grijze rijen die je bij het Blokkenduel van de ander krijgt ('X' op het bord, zie duel/blokken.js). */
  const GRIJS = { k: '#7c7f92' };
  /** Alle vier standen van een vorm als lijst [x, y]. */
  const STANDEN = {};
  for (const [id, v] of Object.entries(VORMEN)) {
    let m = v.m.map(r => r.split('').map(t => t === '#'));
    STANDEN[id] = [];
    for (let i = 0; i < 4; i++) {
      const cel = [];
      m.forEach((r, y) => r.forEach((b, x) => { if (b) cel.push([x, y]); }));
      STANDEN[id].push(cel);
      const n = m.length; m = m.map((r, y) => r.map((b, x) => m[n - 1 - x][y]));
    }
  }
  const PUNTEN = [0, 100, 300, 500, 800];
  /** Hoe lang (in tikken) de punten in beeld blijven: kort bij gewone rijen, lang bij vier tegelijk. */
  const FLITS = 40, FLITS4 = 90;
  const REGENBOOG = ['#ff5b6b', '#ff9b3d', '#ffd23f', '#5ee06a', '#47d7ff', '#4f7bff', '#c06bff'];
  /** Tikken per rij omlaag op een niveau. */
  const val = lv => [48, 40, 33, 27, 22, 17, 13, 10, 8, 6, 5, 5, 4, 4, 3, 3, 2][Math.min(lv - 1, 16)];

  /** Het volgende blok uit de zak (alle zeven soorten door elkaar). Er zitten er altijd genoeg in om er drie te laten zien. */
  function zak(s) {
    while (s.zak.length < 4) {
      const n = SOORTEN.slice(); for (let i = n.length - 1; i > 0; i--) { const j = s.rnd.int(i + 1); [n[i], n[j]] = [n[j], n[i]]; }
      s.zak = n.concat(s.zak);
    }
    return s.zak.pop();
  }
  const cellen = (st) => STANDEN[st.v][st.r].map(([x, y]) => [x + st.x, y + st.y]);
  const past = (s, st) => cellen(st).every(([x, y]) => x >= 0 && x < BW && y < BH && (y < 0 || !s.bord[y][x]));
  function nieuwStuk(s) {
    const v = s.volgende; s.volgende = zak(s);
    s.stuk = { v, r: 0, x: v === 'O' ? 4 : 3, y: v === 'I' ? -1 : 0 };
    s.vallen = 0; s.lig = 0; s.schuif = 0;
    if (!past(s, s.stuk)) { s.over = true; s.ev.push('boem'); }
  }
  function vastzetten(s) {
    for (const [x, y] of cellen(s.stuk)) { if (y < 0) { s.over = true; s.ev.push('boem'); return; } s.bord[y][x] = s.stuk.v; }
    const vol = [];
    for (let y = 0; y < BH; y++) if (s.bord[y].every(Boolean)) vol.push(y);
    if (vol.length) {
      const erbij = PUNTEN[vol.length] * s.level;
      s.score += erbij; s.rijen += vol.length;
      // vier rijen tegelijk: langer wegknipperen in regenboogkleuren, het veld flitst en VIER RIJEN! in beeld
      s.weg = { rijen: vol, t: vol.length === 4 ? 24 : 14 }; s.ev.push(vol.length === 4 ? 'bonus' : 'lijn');
      s.flits = { n: vol.length, p: erbij, t: vol.length === 4 ? FLITS4 : FLITS };
      const lv = 1 + Math.floor(s.rijen / 10); if (lv > s.level) { s.level = lv; s.ev.push('level'); }
    } else s.ev.push('tik');
    s.stuk = null;
  }
  function beweeg(s, dx, dy) { const t = Object.assign({}, s.stuk, { x: s.stuk.x + dx, y: s.stuk.y + dy }); if (past(s, t)) { s.stuk = t; if (s.lig && dx) s.schuif++; return true; } return false; }
  function draai(s, rich) {
    const r = (s.stuk.r + rich + 4) % 4;
    for (const dx of [0, -1, 1, -2, 2]) for (const dy of [0, -1]) {
      const t = Object.assign({}, s.stuk, { r, x: s.stuk.x + dx, y: s.stuk.y + dy });
      if (past(s, t)) { s.stuk = t; if (s.lig) s.schuif++; s.ev.push('draai'); return true; }
    }
    return false;
  }
  function spook(s) { let t = Object.assign({}, s.stuk); while (past(s, Object.assign({}, t, { y: t.y + 1 }))) t.y++; return t; }

  /** Volle rijen knipperen even en gaan dan weg. true = nog aan het knipperen. */
  function rijenWeg(s) {
    if (!s.weg) return false;
    if (--s.weg.t > 0) return true;
    for (const y of s.weg.rijen) { s.bord.splice(y, 1); s.bord.unshift(Array(BW).fill(null)); }
    s.weg = null;
    return false;
  }
  /** Drukte je tijdens het wegknipperen of net vóór een nieuw blok? Dat geldt dan voor het nieuwe blok (behalve laten vallen). */
  function onthoud(s, druk) { for (const k of ['l', 'r', 'a']) if (druk[k]) s.straks = Object.assign(s.straks || {}, { [k]: true }); }
  /** Links/rechts: één stap bij indrukken, na 10 tikken vanzelf herhalen. */
  function schuiven(s, inv, druk) {
    for (const [k, dx] of [['l', -1], ['r', 1]]) {
      if (!inv[k]) { s.herhaal[k] = 0; if (druk[k] && beweeg(s, dx, 0)) s.ev.push('schuif'); continue; }      // heel kort getikt telt ook
      const h = ++s.herhaal[k];
      if ((h === 1 || (h > 10 && h % 3 === 0)) && beweeg(s, dx, 0)) s.ev.push('schuif');
    }
  }
  /** Eén rij zakken als het tijd is (sneller met ↓, dat levert een punt per rij op). */
  function vallen(s, snel) {
    if (++s.vallen < (snel ? Math.min(2, val(s.level)) : val(s.level))) return;
    s.vallen = 0;
    if (beweeg(s, 0, 1)) { if (snel) s.score += 1; s.lig = 0; }
  }
  function blok(c, x, y, kl, alfa) {
    if (y < 0) return;
    c.globalAlpha = alfa || 1;
    c.fillStyle = kl; c.fillRect(x * C, y * C, C - 1, C - 1);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x * C, y * C, C - 1, 1); c.fillRect(x * C, y * C, 1, C - 1);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x * C, y * C + C - 2, C - 1, 1);
    c.globalAlpha = 1;
  }
  /** Een blok in het paneel, met het midden op (mx, my) en vakjes van g pixels. */
  function kleinBlok(c, v, mx, my, g) {
    const st = STANDEN[v][0], xs = st.map(p => p[0]), ys = st.map(p => p[1]);
    const x0 = mx - (Math.min(...xs) + Math.max(...xs) + 1) * g / 2, y0 = my - (Math.min(...ys) + Math.max(...ys) + 1) * g / 2;
    c.fillStyle = VORMEN[v].k; for (const [x, y] of st) c.fillRect(x0 + x * g, y0 + y * g, g - 1, g - 1);
  }
  /** Kleur van een vakje op het bord: wit knipperend als de rij weggaat. */
  const rijKleur = (s, x, y) => {
    if (s.weg && s.weg.rijen.includes(y)) {
      if (s.weg.rijen.length === 4) return REGENBOOG[(x + y + s.weg.t) % REGENBOOG.length];
      if (s.weg.t % 4 < 2) return '#ffffff';
    }
    return (VORMEN[s.bord[y][x]] || GRIJS).k;
  };
  const spel = {
    id: 'blokken', naam: 'Blokkenval', e: '🧱', k: '#47d7ff', b: BW * C + PANEEL, h: BH * C,
    zin: 'Vallende blokken: maak volle rijen voordat de put volloopt.',
    uitleg: ['← en → schuiven, ↓ laat hem sneller vallen.', 'Draai draait het blok, Val (of ▲) laat hem in één keer vallen.', 'Of met je vinger op het veld: opzij slepen, tikken om te draaien, snel omlaag vegen om te laten vallen.', 'Volle rij = weg. Vier rijen tegelijk levert het meest op.', 'Elke 10 rijen een niveau hoger: dan vallen ze sneller.'],
    knop: { pad: 'kruis', a: 'Draai', b: 'Val', tik: 'a', blok: C, hint: 'OF SLEEP EN TIK OP HET VELD' }, houd: true,
    maak(zaad) {
      const s = { score: 0, levens: 1, level: 1, over: false, ev: [], rnd: K.rng(zaad), bord: Array.from({ length: BH }, () => Array(BW).fill(null)),
        zak: [], volgende: null, stuk: null, flits: null, rijen: 0, vallen: 0, lig: 0, schuif: 0, weg: null, straks: null, herhaal: { l: 0, r: 0 } };
      s.volgende = zak(s); nieuwStuk(s);
      return s;
    },
    stap(s, inv) {
      s.ev = [];
      if (s.flits && --s.flits.t <= 0) s.flits = null;
      if (s.over) return;
      if (rijenWeg(s)) { onthoud(s, inv.druk); return; }
      if (!s.stuk) { onthoud(s, inv.druk); nieuwStuk(s); return; }
      const druk = s.straks ? Object.assign({}, s.straks, inv.druk) : inv.druk; s.straks = null;
      schuiven(s, inv, druk);
      if (druk.a) draai(s, 1);
      if (inv.druk.b || inv.druk.u) {
        const t = spook(s); s.score += 2 * (t.y - s.stuk.y); s.stuk = t; vastzetten(s); return;
      }
      vallen(s, inv.d);
      // ligt hij op iets? dan na een halve seconde (of te veel geschuif) vast
      const opGrond = !past(s, Object.assign({}, s.stuk, { y: s.stuk.y + 1 }));
      if (opGrond) { if (++s.lig > 30 || s.schuif > 15) vastzetten(s); } else s.lig = 0;
    },
    teken(c, s) {
      c.fillStyle = '#07070f'; c.fillRect(0, 0, spel.b, spel.h);
      c.fillStyle = '#10101e'; c.fillRect(0, 0, BW * C, BH * C);
      c.fillStyle = '#16162a';
      for (let x = 1; x < BW; x++) c.fillRect(x * C, 0, 1, BH * C);
      for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (s.bord[y][x]) blok(c, x, y, rijKleur(s, x, y));
      if (s.stuk && !s.over) {
        for (const [x, y] of cellen(spook(s))) { c.strokeStyle = VORMEN[s.stuk.v].k; c.globalAlpha = .45; c.strokeRect(x * C + .5, y * C + .5, C - 2, C - 2); c.globalAlpha = 1; }
        for (const [x, y] of cellen(s.stuk)) blok(c, x, y, VORMEN[s.stuk.v].k);
      }
      // punten van de laatste rijen; bij vier tegelijk een flits over het veld en grote letters
      if (s.flits) {
        const f = s.flits, W = BW * C;
        if (f.n === 4) {
          const t = FLITS4 - f.t;   // tikken sinds de vier rijen
          if (t < 18) { c.globalAlpha = (18 - t) / 18 * .55; c.fillStyle = t % 6 < 3 ? '#ffffff' : REGENBOOG[(t / 3 | 0) % REGENBOOG.length]; c.fillRect(0, 0, W, BH * C); c.globalAlpha = 1; }
          c.strokeStyle = REGENBOOG[(t >> 2) % REGENBOOG.length]; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, BH * C - 2); c.lineWidth = 1;
          const k = REGENBOOG[(t >> 2) % REGENBOOG.length], op = Math.max(0, 6 - t) * 2;
          c.fillStyle = 'rgba(7,7,15,.78)'; c.fillRect(0, 46 + op, W, 56);
          K.tekst(c, 'VIER', W / 2, 50 + op, k, 3, true);
          K.tekst(c, 'RIJEN!', W / 2, 68 + op, k, 2, true);
          K.tekst(c, '+' + f.p, W / 2, 84 + op, '#ffffff', 2, true);
        } else if (f.t > 0) {
          K.tekst(c, '+' + f.p, W / 2, 70 - (FLITS - f.t) / 2, f.t % 4 < 2 && f.t < 10 ? 'rgba(255,255,255,0)' : '#ffd23f', 1, true);
        }
      }
      // paneel: volgende, rijen, niveau
      const px = BW * C + 4;
      K.tekst(c, 'VOLGENDE', px + 20, 4, '#8f8fb3', 1, true);
      c.fillStyle = '#10101e'; c.fillRect(px, 12, 40, 74);
      kleinBlok(c, s.volgende, px + 20, 26, 7);
      // daaronder klein de twee erna
      for (const [n, y] of [[1, 51], [2, 71]]) { const v = s.zak[s.zak.length - n]; if (v) { c.globalAlpha = n === 1 ? .8 : .55; kleinBlok(c, v, px + 20, y, 5); c.globalAlpha = 1; } }
      K.tekst(c, 'RIJEN', px + 20, 98, '#8f8fb3', 1, true); K.tekst(c, s.rijen, px + 20, 106, '#fff', 2, true);
      K.tekst(c, 'NIVEAU', px + 20, 126, '#8f8fb3', 1, true); K.tekst(c, s.level, px + 20, 134, '#fff', 2, true);
    }
  };
  spel._STANDEN = STANDEN; spel._kleur = v => (VORMEN[v] || GRIJS).k;
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
