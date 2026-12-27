// wereldprik: wat er op de kaart staat: rivieren en een scherpe kust (sinds 26 dec geen getekende bomen en bergen meer). Wordt vóór pagina-bol.js geladen.
// De gegevens komen uit rivieren.js en oevers.js, gemaakt met tools/wereldprik/maak-kaart.py.
/* exported WPKaart -- gebruikt door de andere scripts van deze pagina (en door de tests) */
'use strict';
const WPKaart = (() => {
  const RAD = Math.PI / 180, ZEE = '#15396b', MEER = '#1d4f8a', KUST = '#cfe4ff';

  // ---------------------------------------------------------------- gegevens uitpakken
  // Een lijn (rivier, kust, oever): elk punt als richting vanuit het midden van de aarde (snel te draaien),
  // met het midden en de straal van de hele lijn, zodat we kunnen overslaan wat niet in beeld is.
  function pakLijn(r, van) {
    const n = (r.length - van) / 2, p = new Float32Array(n * 3); let lon = 0, lat = 0, mx = 0, my = 0, mz = 0, vlak = 0;
    for (let i = 0; i < n; i++) {
      const lon0 = lon, lat0 = lat; lon += r[van + i * 2]; lat += r[van + 1 + i * 2]; if (i) vlak += lon0 * lat - lon * lat0;
      const l = lon / 200 * RAD, f = lat / 200 * RAD, c = Math.cos(f);
      mx += p[i * 3] = c * Math.cos(l); my += p[i * 3 + 1] = c * Math.sin(l); mz += p[i * 3 + 2] = Math.sin(f);
    }
    const len = Math.hypot(mx, my, mz) || 1, m = [mx / len, my / len, mz / len]; let verst = 1;
    for (let i = 0; i < n; i++) verst = Math.min(verst, p[i * 3] * m[0] + p[i * 3 + 1] * m[1] + p[i * 3 + 2] * m[2]);
    return { p, m, om: Math.sign(vlak), straal: Math.acos(Math.max(-1, Math.min(1, verst))) };
  }
  // Dezelfde lijn met minder punten: van ver zie je de kleinste bochtjes toch niet, en dan hoeft de telefoon ze niet te tekenen.
  // STAPPEN = de kleinste afstand tussen twee punten (in stappen van 1/200 graad); elke versie wordt één keer gemaakt.
  const STAPPEN = [0, 3, 6, 12, 24, 48];
  function dunner(r, trap) {
    if (!trap) return r.p;
    r.dun = r.dun || [];
    if (r.dun[trap]) return r.dun[trap];
    const { p } = r, min2 = (STAPPEN[trap] / 200 * RAD) ** 2, uit = []; let x = 9, y = 9, z = 9;
    for (let i = 0; i < p.length; i += 3) {
      const laatste = i + 3 >= p.length, d = (p[i] - x) ** 2 + (p[i + 1] - y) ** 2 + (p[i + 2] - z) ** 2;
      if (d < min2 && !laatste) continue;
      x = p[i]; y = p[i + 1]; z = p[i + 2]; uit.push(x, y, z);
    }
    return (r.dun[trap] = new Float32Array(uit));
  }
  /** Welke versie bij deze grootte past: punten hooguit zo'n `px` beeldpunten uit elkaar. */
  function trapBij(R, px) { let t = 0; while (t + 1 < STAPPEN.length && STAPPEN[t + 1] / 200 * RAD * R <= px) t++; return t; }
  const pakRivieren = lijst => lijst.map(r => Object.assign(pakLijn(r, 1), { rang: r[0] }));
  const pakOevers = bron => ({ land: bron.land.map(r => pakLijn(r, 0)), meren: bron.meren.map(r => pakLijn(r, 0)) });

  // ---------------------------------------------------------------- het beeld: waar valt een punt?
  function blik(st, R, cx, cy) {
    const l = st.lon * RAD, f = st.lat * RAD, sl = Math.sin(l), cl = Math.cos(l), sf = Math.sin(f), cf = Math.cos(f);
    const verst = Math.hypot(Math.max(cx, st.w - cx), Math.max(cy, st.h - cy)) + 20;
    return { R, cx, cy, o: [-sl, cl], n: [-sf * cl, -sf * sl, cf], u: [cf * cl, cf * sl, sf], hoek: verst >= R ? Math.PI / 2 : Math.asin(verst / R) };
  }

  const inBeeld = (r, b) => r.m[0] * b.u[0] + r.m[1] * b.u[1] + r.m[2] * b.u[2] >= Math.cos(Math.min(Math.PI, b.hoek + r.straal));

  // ---------------------------------------------------------------- scherpe kust en meren (als je inzoomt)
  // Ringen als één pad. Punten achter de horizon gaan naar de rand van de bol: die ligt dan ver buiten beeld.
  // Een werelddeel dat precies aan de achterkant ligt, komt zo rondom de hele rand te liggen en zou dan alles omkeren (land wordt
  // zee). Dat zie je aan de draairichting: die is dan andersom dan op de kaart. Een extra vlak eroverheen keert het weer terug.
  const omgekeerd = (om, rond) => Math.abs(rond) > Math.PI && Math.sign(rond) !== om;
  function ringPad(pad, ringen, b, grof) {
    const { o, n, u, R, cx, cy } = b, dichtbij = Math.cos(Math.min(Math.PI, b.hoek + 0.06)), trap = trapBij(R, grof ? 2 : 1);
    for (const r of ringen) {
      if (r.straal * R < 0.5 || !inBeeld(r, b)) continue;      // kleiner dan een beeldpunt: niet te zien
      const p = dunner(r, trap); const groot = r.straal > 0.6; let eerste = true, over = 0, bx = 0, by = 0, hoek = 0, hoek0 = 0, rond = 0;
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i], y = p[i + 1], z = p[i + 2], voor = x * u[0] + y * u[1] + z * u[2];
        if (voor < dichtbij && over++ % 6) continue;      // buiten beeld hoeft het niet precies
        let a = x * o[0] + y * o[1], c = x * n[0] + y * n[1] + z * n[2];
        if (groot) {
          const h = Math.atan2(c, a);
          if (eerste) hoek0 = h; else { const d = h - hoek; rond += d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; }
          hoek = h;
        }
        if (voor < 0) { const h = Math.hypot(a, c) || 1; a /= h; c /= h; }
        if (eerste) { bx = cx + R * a; by = cy - R * c; pad.moveTo(bx, by); eerste = false; } else pad.lineTo(cx + R * a, cy - R * c);
      }
      if (groot && !eerste) { const d = hoek0 - hoek; rond += d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; }
      if (!eerste) pad.lineTo(bx, by);      // zelf sluiten: closePath wordt bij duizenden eilandjes heel traag
      if (groot && omgekeerd(r.om, rond)) pad.rect(-50, -50, cx * 2 + 1e4, cy * 2 + 1e4);
    }
  }
  const KUSTVANAF = 2.2;
  function tekenOevers(ctx, oevers, st, beweegt, b) {
    const zee = new Path2D(), meer = new Path2D();
    zee.rect(-50, -50, st.w + 100, st.h + 100); ringPad(zee, oevers.land, b, beweegt); ringPad(meer, oevers.meren, b, beweegt);
    ctx.save(); const sterk = Math.min(1, (st.zoom - KUSTVANAF) / 6); ctx.globalAlpha = 0.25 + 0.7 * sterk;
    ctx.fillStyle = ZEE; ctx.fill(zee, 'evenodd'); ctx.fillStyle = MEER; ctx.fill(meer, 'evenodd');
    // kleine eilanden zijn op de foto maar een vlekje: die krijgen een eigen kleur
    const klein = st.zoom >= 9 ? oevers.land.filter(r => r.straal < 0.006 && inBeeld(r, b)) : [];
    if (klein.length) { const e = new Path2D(); ringPad(e, klein, b, false); ctx.globalAlpha = 0.7 * Math.min(1, (st.zoom - 9) / 9); ctx.fillStyle = '#8a9a5c'; ctx.fill(e); }
    // een dunne lichte lijn langs het water: zo zie je elke baai en elk eiland meteen
    ctx.globalAlpha = 0.25 + 0.4 * sterk; ctx.strokeStyle = KUST; ctx.lineWidth = 0.8 + 0.4 * sterk; ctx.stroke(zee); ctx.globalAlpha *= 0.6; ctx.stroke(meer);
    ctx.restore();
  }

  // ---------------------------------------------------------------- rivieren
  // Tot welke rang (0 = Amazone, 11 = beek) je rivieren ziet: van ver alleen de grote, dichtbij steeds meer.
  const rangBij = zoom => Math.min(11, Math.floor(2.6 + 1.6 * Math.log2(Math.max(1, zoom))));
  function lijn(ctx, r, b, trap) {
    const p = dunner(r, trap), { o, n, u, R, cx, cy } = b; let pen = false;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2];
      if (x * u[0] + y * u[1] + z * u[2] <= 0.02) { pen = false; continue; }
      const sx = cx + R * (x * o[0] + y * o[1]), sy = cy - R * (x * n[0] + y * n[1] + z * n[2]);
      if (pen) ctx.lineTo(sx, sy); else { ctx.moveTo(sx, sy); pen = true; }
    }
  }
  function tekenRivieren(ctx, rivieren, st, beweegt, b) {
    const max = rangBij(st.zoom), groepen = new Map(), trap = trapBij(b.R, beweegt ? 2 : 1);
    for (const r of rivieren) {
      if (r.rang > max) break;                              // de lijst staat op volgorde van groot naar klein
      if (!inBeeld(r, b)) continue;
      if (!groepen.has(r.rang)) groepen.set(r.rang, []);
      groepen.get(r.rang).push(r);
    }
    // een rang met ,5 is het stuk door een meer: dat krijgt de kleur van het meer
    const lagen = [...groepen].reverse().map(([rang, rs]) => ({ rs, meer: rang % 1 > 0, dik: Math.min(3, 0.6 + (max - Math.floor(rang)) * 0.28 + Math.min(0.8, st.zoom / 40)) }));
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    // eerst een donkere rand (dan zie je hem ook op licht zand), dan het water; van ver rustiger
    ctx.globalAlpha = Math.min(1, 0.55 + st.zoom / 12);
    for (const rand of [true, false]) for (const l of lagen) {
      if (rand && l.meer) continue;
      ctx.strokeStyle = rand ? '#0a254a88' : l.meer ? MEER : '#5aa2e0'; ctx.lineWidth = l.dik + (rand ? 1 : 0);
      ctx.beginPath(); for (const r of l.rs) lijn(ctx, r, b, trap); ctx.stroke();
    }
    ctx.restore();
  }

  // Eén keer uitpakken; tekent niets zolang de gegevens er nog niet zijn.
  let rivieren = null, oevers = null;
  function teken(ctx, st, beweegt, R, cx, cy) {
    if (!rivieren && window.WP_RIVIEREN) { rivieren = pakRivieren(window.WP_RIVIEREN); window.WP_RIVIEREN = null; }
    if (!oevers && window.WP_OEVERS) { oevers = pakOevers(window.WP_OEVERS); window.WP_OEVERS = null; }
    const b = blik(st, R, cx, cy);
    if (oevers && st.zoom >= KUSTVANAF) tekenOevers(ctx, oevers, st, beweegt, b);
    if (rivieren) tekenRivieren(ctx, rivieren, st, beweegt, b);
  }
  return { dunner, trapBij, pakRivieren, pakOevers, rangBij, blik, ringPad, teken };
})();
if (typeof module !== 'undefined') module.exports = WPKaart;
