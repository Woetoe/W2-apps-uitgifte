/* Kroonrijk — de computertegenstander. Hij speelt volgens dezelfde regels als jij: zelfde prijzen, zelfde opdrachten,
   geen gratis spullen (alleen op Sterk halen zijn knechten een derde meer op, dat staat er in het menu bij).
   Hij weet wel waar je slot staat. denk(S) aanroepen na elke rekenstap. */
(function (root) {
  'use strict';
  const node = typeof module === 'object' && module.exports;
  const K = node ? require('./engine.js') : root.Kroonrijk;
  const R = K.R, { TIK, GEBOUW, EENHEID, NIVEAU } = R;

  /** Overzicht van wat speler p heeft. */
  function overzicht(S, p) {
    const o = { S, p, sp: S.sp[p], N: NIVEAU[S.sp[p].ai.n], kn: [], leger: [], geb: {}, bouw: [], slot: null, volk: 0, max: K.maxVolk(S, p) };
    for (const e of S.e) {
      if (e.p !== p) continue;
      if (e.k === 'u') { if (e.t === 'knecht') o.kn.push(e); else if (K.soldaat(e)) o.leger.push(e); o.volk++; continue; }
      if (e.af >= 0) o.bouw.push(e);
      (o.geb[e.t] = o.geb[e.t] || []).push(e);
      if (e.t === 'slot') o.slot = e;
      o.volk += e.rij.filter(q => EENHEID[q.t]).length;
    }
    o.tel = t => (o.geb[t] || []).length;
    o.klaar = t => (o.geb[t] || []).filter(g => g.af < 0);
    return o;
  }
  const doe = (o, c) => K.doe(o.S, o.p, c);
  const isVrij = u => u.o.s === 'niets';
  const werkt = u => { const w = u.o.s === 'breng' || u.o.s === 'bouw' ? u.o.na : u.o; return !w ? null : w.s === 'haal' ? w.r : w.s === 'akker' ? 'v' : null; };

  // ---------------------------------------------------------------- knechten aan het werk
  /** De gewenste verdeling, bijgestuurd op de voorraad: waar al veel van ligt, daar gaan er minder heen. */
  function verdeling(o) {
    const w = basisVerdeling(o); let som = 0;
    for (const r in w) { const n = o.sp[r]; w[r] *= n > 700 ? 0.25 : n > 350 ? 0.6 : n < 60 && w[r] ? 1.25 : 1; som += w[r]; }
    for (const r in w) w[r] /= som;
    return w;
  }
  function basisVerdeling(o) {
    const n = o.kn.length, ver = o.sp.tijdperk > 1;
    if (n < 7) return { v: 0.65, h: 0.35, g: 0, s: 0 };
    return o.S.sp[o.p].tijdperk > 1 || o.klaar('schietbaan').length ? { v: 0.48, h: 0.22, g: 0.25, s: ver ? 0.05 : 0 } : { v: 0.46, h: 0.36, g: 0.18, s: 0 };
  }
  function werkVerdelen(o) {
    const telling = { v: 0, h: 0, g: 0, s: 0 }, vrij = [];
    for (const u of o.kn) { const w = werkt(u); if (w) telling[w]++; else if (isVrij(u)) vrij.push(u); }
    const wens = verdeling(o), n = o.kn.length;
    const tekort = r => wens[r] * n - telling[r];
    if (!vrij.length && o.S.t % 200 < 10) {                               // af en toe iemand van het ene naar het andere werk
      const rs = ['v', 'h', 'g', 's'].sort((a, b) => tekort(b) - tekort(a));
      if (tekort(rs[0]) > 1 && tekort(rs[3]) < -1) { const u = o.kn.find(k => werkt(k) === rs[3] && k.dn === 0 && k.o.s !== 'bouw'); if (u) { vrij.push(u); telling[rs[3]]--; } }
    }
    for (const u of vrij) for (const r of ['v', 'h', 'g', 's'].sort((a, b) => tekort(b) - tekort(a))) if (aanHetWerk(o, u, r)) { telling[r]++; break; }
  }
  function aanHetWerk(o, u, r) {
    const S = o.S, sx = o.slot.x + 1, sy = o.slot.y + 1;
    if (r === 'v') {
      const a = (o.geb.akker || []).find(g => g.af < 0 && K.akkerVrij(S, g) && !g.straks);
      const b = K.zoekBron(S, sx, sy, 'v', 9);
      if (b) return !doe(o, { c: 'haal', ids: [u.id], x: b[0], y: b[1] });
      return a ? !doe(o, { c: 'help', ids: [u.id], g: a.id }) : false;
    }
    let best = null, bd = 1e9;                                            // de bron het dichtst bij een inleverpunt
    for (const g of S.e) if (g.k === 'g' && g.p === o.p && g.af < 0 && GEBOUW[g.t].breng) { const b = K.zoekBron(S, g.x + 1, g.y + 1, r, 13); if (b) { const d = K.afst(b[0] + 0.5, b[1] + 0.5, g) + K.afst(u.x, u.y, g) * 0.15; if (d < bd) { bd = d; best = b; } } }
    return best ? !doe(o, { c: 'haal', ids: [u.id], x: best[0], y: best[1] }) : false;
  }

  // ---------------------------------------------------------------- bouwen
  /** Een plek voor een gebouw rond (x, y), met een vakje ruimte eromheen zodat niemand vast komt te staan. */
  function plek(o, t, x, y, van, tot) {
    const S = o.S, w = GEBOUW[t].w, n = S.n;
    let best = null, bd = 1e9;
    for (let b = y - tot; b <= y + tot; b++) for (let a = x - tot; a <= x + tot; a++) {
      const d = (a + w / 2 - x) * (a + w / 2 - x) + (b + w / 2 - y) * (b + w / 2 - y) + ((a * 7 + b * 13) % 5) * 0.6;
      if (d >= bd || d < van * van || K.magBouwen(S, o.p, t, a, b)) continue;
      let ruim = true;
      for (let v = b - 1; v <= b + w && ruim; v++) for (let u = a - 1; u <= a + w && ruim; u++) if (u < 0 || v < 0 || u >= n || v >= n || S._.blok[v * n + u] || (S._.geb[v * n + u] && t !== 'akker')) ruim = false;
      if (ruim) { bd = d; best = [a, b]; }
    }
    return best;
  }
  function bouwers(o, k, x, y) { return o.kn.filter(u => u.o.s !== 'bouw').sort((a, b) => ((a.x - x) * (a.x - x) + (a.y - y) * (a.y - y)) - ((b.x - x) * (b.x - x) + (b.y - y) * (b.y - y)) || a.id - b.id).slice(0, k).map(u => u.id); }
  function zetNeer(o, t, x, y, van, tot, k) {
    if (!K.kanBetalen(o.sp, GEBOUW[t].p)) return false;
    const q = plek(o, t, x, y, van, tot); if (!q) return false;
    return !doe(o, { c: 'bouw', ids: bouwers(o, k, q[0], q[1]), t, x: q[0], y: q[1] });
  }
  /** Het volgende dat hij wil bouwen: { t, … } of null. Daar spaart hij voor. */
  function wens(o) {
    const kn = o.kn.length, sx = o.slot.x + 1, sy = o.slot.y + 1;
    if (o.volk + 3 >= o.max && o.max < R.MAXVOLK && !o.bouw.some(g => g.t === 'huis')) return { t: 'huis', van: 4, tot: 11, k: 1 };
    const bes = K.zoekBron(o.S, sx, sy, 'v', 9), vollen = o.kn.filter(u => werkt(u) === 'v').length;
    if (!bes && o.tel('akker') < Math.min(13, Math.ceil(kn * 0.5)) && o.bouw.filter(g => g.t === 'akker').length < 2 && o.tel('akker') <= vollen + 1) return { t: 'akker', van: 2, tot: 9, k: 1 };
    const s = schuurPlek(o); if (s) return s;
    if (kn >= 7 && !o.tel('kazerne')) return { t: 'kazerne', van: 5, tot: 12, k: 2 };
    if (kn >= 9 && !o.tel('schietbaan') && o.klaar('kazerne').length) return { t: 'schietbaan', van: 5, tot: 12, k: 2 };
    if (o.sp.tijdperk > 1 && !o.tel('stal')) return { t: 'stal', van: 5, tot: 13, k: 3 };
    if (o.sp.tijdperk > 1 && o.sp.ai.n !== 'makkelijk' && !o.tel('smederij') && o.tel('stal')) return { t: 'smederij', van: 5, tot: 12, k: 2 };
    if (o.sp.tijdperk > 2 && !o.tel('werkplaats')) return { t: 'werkplaats', van: 5, tot: 13, k: 3 };
    if (o.sp.tijdperk > 3 && o.tel('kroontoren') < 1 && o.sp.s >= 220) return { t: 'kroontoren', van: 4, tot: 9, k: 3 };
    if (o.sp.tijdperk > 1 && o.sp.ai.n !== 'makkelijk' && o.tel('toren') < (o.sp.ai.n === 'sterk' ? 3 : 1) && o.sp.s >= 110) return { t: 'toren', van: 4, tot: 9, k: 2 };
    if (o.sp.ai.n === 'sterk' && kn >= 16 && o.tel('kazerne') < 2 && o.sp.h > 180) return { t: 'kazerne', van: 5, tot: 13, k: 2 };
    return null;
  }
  /** Staat er een schuur bij het hout en het goud waar gewerkt wordt? */
  function schuurPlek(o) {
    if (o.kn.length < 6 || o.tel('schuur') >= 4 || o.bouw.some(g => g.t === 'schuur')) return null;
    for (const r of ['h', 'g']) {
      const wie = o.kn.filter(u => u.o.s === 'haal' && u.o.r === r); if (wie.length < 2) continue;
      const u = wie[0], x = u.o.x, y = u.o.y;
      if (!o.S.e.some(g => g.k === 'g' && g.p === o.p && GEBOUW[g.t].breng && K.afst(x + 0.5, y + 0.5, g) < 4.5)) return { t: 'schuur', x, y, van: 1, tot: 5, k: 1 };
    }
    return null;
  }
  function bouwen(o) {
    // een gebouw dat niemand meer afmaakt
    for (const g of o.bouw) if (!o.kn.some(u => u.o.s === 'bouw' && u.o.g === g.id)) doe(o, { c: 'help', ids: bouwers(o, 1, g.x, g.y), g: g.id });
    const w = wens(o); if (!w) return null;
    const ok = zetNeer(o, w.t, w.x == null ? o.slot.x + 1 : w.x, w.y == null ? o.slot.y + 1 : w.y, w.van, w.tot, w.k);
    return ok || w.t === 'schuur' ? null : GEBOUW[w.t].p;
  }

  // ---------------------------------------------------------------- opleiden
  const genoeg = (o, p, spaar) => Object.keys(p).every(r => o.sp[r] - p[r] >= ((spaar && spaar[r]) || 0));
  function opleiden(o, spaar) {
    if (!o.slot.rij.length && o.kn.length < o.N.knechten && o.sp.v >= 50) doe(o, { c: 'maak', g: o.slot.id, t: 'knecht' });
    const nu = o.sp.tijdperk, T = nu < o.N.top ? R.TIJDPERK[nu + 1] : null;
    let extra = spaar;
    if (T && o.kn.length >= o.N.op + (nu - 1) * 2 && T.nodig.some(t => o.klaar(t).length) && !o.slot.rij.some(q => q.t === 'tijdperk')) { if (o.leger.length >= nu * 4 && doe(o, { c: 'tijdperk', g: o.slot.id })) extra = Object.assign({}, spaar, T.p); }
    if (nu > 1 && o.sp.ai.n !== 'makkelijk') { held(o, extra); smeden(o, extra); }
    if (o.leger.length >= o.N.leger) return;
    if (o.leger.length < Math.max(4, o.N.slim ? tegenLeger(o) * 0.7 : 0) && o.S.t > 1500) extra = null;                 // eerst iets om zich mee te verdedigen
    const kan = [];
    for (const t of ['kazerne', 'schietbaan', 'stal', 'werkplaats']) for (const g of o.klaar(t)) if (g.rij.length < 2) for (const e of GEBOUW[t].maakt) if (EENHEID[e].tijdperk <= o.sp.tijdperk && genoeg(o, EENHEID[e].p, extra)) kan.push([g, e]);
    if (!kan.length) return;
    const ridders = o.S.e.filter(e => e.k === 'u' && e.p !== o.p && e.t === 'ridder').length, heb = t => o.leger.filter(u => u.t === t).length;
    const doel = { hellebaardier: 1 + ridders * 0.8, gardist: 3, schutter: nu > 2 ? 1.5 : 3, ridder: nu > 3 ? 2.5 : 4, kruisboog: 3, stormram: 0.8, katapult: 0.9, griffioen: 3 };
    kan.sort((a, b) => heb(a[1]) / doel[a[1]] - heb(b[1]) / doel[b[1]] || a[0].id - b[0].id);
    doe(o, { c: 'maak', g: kan[0][0].id, t: kan[0][1] });
  }

  function held(o, extra) { if (o.leger.length < 5 || !K.magHeld(o.S, o.p) || o.slot.rij.length > 1) return; const t = R.HELDEN[(o.S.z0 + o.p + o.sp.tel.weg) % 3]; if (genoeg(o, EENHEID[t].p, extra)) doe(o, { c: 'maak', g: o.slot.id, t }); }
  function smeden(o, extra) {
    const g = o.klaar('smederij')[0]; if (!g || g.rij.length || o.leger.length < 6) return;
    for (const t of ['gereed', 'zwaard', 'harnas', 'pijl'].sort((a, b) => o.sp.tech[a] - o.sp.tech[b])) { const it = K.item(o.S, o.p, t); if (it && genoeg(o, it.p, extra)) { doe(o, { c: 'smeed', g: g.id, t }); return; } }
  }

  // ---------------------------------------------------------------- krachten: van de held en van het volk
  function krachten(o) {
    const S = o.S, h = o.leger.find(u => EENHEID[u.t].kracht), bij = (u, r, f) => S.e.filter(e => e.k === 'u' && f(e) && (e.x - u.x) * (e.x - u.x) + (e.y - u.y) * (e.y - u.y) < r * r);
    if (h && (h.kr || 0) <= S.t) {
      const strijd = bij(h, 6, e => K.vijand(S, o.p, e.p) && K.soldaat(e)).length, r = EENHEID[h.t].kracht.straal;
      if (h.t === 'tovenares' ? bij(h, r, e => e.p === o.p && e.hp < EENHEID[e.t].hp * 0.65).length >= 3 : strijd >= 3 && (h.t === 'nar' || bij(h, r, e => e.p === o.p && K.soldaat(e)).length >= 4)) doe(o, { c: 'kracht', g: h.id });
    }
    if (o.sp.ai.n === 'makkelijk' || o.sp.vk > S.t || S.t < 2400) return;
    if (o.sp.volk === 'hof' && o.sp.v > 260) doe(o, { c: 'volk' });
    if (o.sp.volk === 'zwart' && o.sp.g > 90) doe(o, { c: 'volk' });
  }
  /** Molratten vallen het liefst van onderaf aan: een deel van de groep graaft naar een plek vlak bij de vijand. */
  function tunnel(o, ids) {
    const S = o.S; if (o.sp.volk !== 'mol' || o.sp.ai.n === 'makkelijk' || ids.length < 6) return;
    const u = K.pak(S, ids[0]), d = dichtsteVijand(o, u.x, u.y); if (!d) return;
    for (let k = 0; k < 12; k++) { const v = K.vrijeVak(S, o.p, d.x + Math.floor(K.toeval(S) * 20) - 9, d.y + Math.floor(K.toeval(S) * 20) - 9); if (v && !doe(o, { c: 'volk', ids: ids.slice(0, 8), x: v[0] + 0.5, y: v[1] + 0.5 })) return; }
  }

  // ---------------------------------------------------------------- vechten
  function dichtsteVijand(o, x, y) {
    let best = null, bd = 1e9;
    for (const e of o.S.e) if (e.k === 'g' && e.p !== o.p && !o.S.sp[e.p].uit && e.t !== 'akker' && !GEBOUW[e.t].wal) { const d = K.afst(x, y, e) + (e.t === 'slot' ? -6 : 0) + (e.p === 0 ? -4 : 0); if (d < bd) { bd = d; best = e; } }
    return best;
  }
  function val(o, ids) {
    const u = K.pak(o.S, ids[0]), d = dichtsteVijand(o, u.x, u.y);
    if (d) doe(o, { c: 'ga', ids, x: d.x + 0.5, y: d.y + GEBOUW[d.t].w + 0.5, aanval: true });
  }
  /** Het grootste leger van een ander (alleen de sterke computer houdt daar rekening mee). */
  function tegenLeger(o) { const t = o.S.sp.map(() => 0); for (const e of o.S.e) if (e.k === 'u' && e.p !== o.p && K.soldaat(e) && !o.S.sp[e.p].wild) t[e.p]++; return Math.max(...t); }
  function vechten(o) {
    const S = o.S, ai = o.sp.ai, sx = o.slot.x + 1.5, sy = o.slot.y + 1.5;
    const thuis = u => (u.x - sx) * (u.x - sx) + (u.y - sy) * (u.y - sy) < 200;
    const klaar = o.leger.filter(isVrij), al = o.sp.alarm;
    if (al && S.t - al.t < 50 && (al.x - sx) * (al.x - sx) + (al.y - sy) * (al.y - sy) < 400) { const ids = klaar.filter(thuis).map(u => u.id); if (ids.length) doe(o, { c: 'ga', ids, x: al.x, y: al.y, aanval: true }); return; }
    const weg = klaar.filter(u => !thuis(u)).map(u => u.id);
    if (weg.length) val(o, weg);                                          // wie al bij de vijand staat gaat door
    const hier = klaar.filter(thuis), groep = Math.min(o.N.max, o.N.groep + ai.golf * o.N.groei);
    if (S.t >= o.N.eerste * TIK && S.t >= ai.straks && hier.length >= groep && (!o.N.slim || hier.length >= tegenLeger(o) * 1.25 || hier.length > 24)) { ai.golf++; ai.straks = S.t + o.N.pauze * TIK; const ids = hier.map(u => u.id); tunnel(o, ids); val(o, ids); return; }
    if (S.t > 1200 && hier.length && S.vd.length && !o.leger.some(u => u.o.s === 'ga')) { const v = S.vd.find(q => q.s !== 'gevangene' && (q.x - sx) * (q.x - sx) + (q.y - sy) * (q.y - sy) < 400); if (v) doe(o, { c: 'ga', ids: [hier[0].id], x: v.x, y: v.y }); }
  }

  function denkSpeler(S, p) {
    const o = overzicht(S, p);
    if (!o.slot) return;
    werkVerdelen(o);
    const spaar = bouwen(o);
    opleiden(o, spaar);
    krachten(o);
    vechten(o);
  }
  function denk(S) {
    if (S.uit) return;
    S.sp.forEach((sp, p) => { if (sp.ai && !sp.uit && (S.t + p * 5) % (NIVEAU[sp.ai.n].denk * TIK) === 0) denkSpeler(S, p); });
  }
  const api = { denk, denkSpeler, overzicht };
  if (node) module.exports = api; else root.KComputer = api;
})(typeof window !== 'undefined' ? window : globalThis);
