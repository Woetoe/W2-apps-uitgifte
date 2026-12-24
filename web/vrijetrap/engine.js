/* Vrije Trap — de baan van de bal, de muur, de keeper en de uitslag (24 december 2026).
   Alles in meters en seconden. Het doel staat op de doellijn z = 0, van x = -3,66 tot 3,66 en 2,44 hoog;
   de bal ligt ervoor (z < 0) en vliegt naar +z. x is naar rechts gezien vanaf de bal, y omhoog.
   De bal voelt zwaartekracht, luchtweerstand (met wind) en het Magnus-effect van de spin (effect).
   Puur rekenwerk, zonder pagina: in node te testen (tests/vrijetrap.test.js). In de browser: window.VrijeTrap. */
(function (root) {
  'use strict';
  const G = 9.81, R = 0.11, DT = 1 / 240;
  const LUCHT = 0.0133;      // ½·ρ·Cd·A / m van een voetbal, per meter
  const MAGNUS = 0.0042;     // zijwaartse versnelling per (rad/s · m/s)
  const DOEL = { b: 3.66, h: 2.44, paal: 0.06, diep: 1.8 };
  const MUUR = { af: 9.15, man: 0.55, hoog: 1.82, dik: 0.18, sprong: 0.38, sprongDuur: 0.62 };
  const KEEPER = { z: -0.6, dik: 0.24, lang: 2.3, stap: 1.1, hoofd: 1.9 };
  const AFSTAND = [16, 35];

  // ---------------------------------------------------------------- kleine hulpjes
  const klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const lengte = (x, y, z) => Math.sqrt(x * x + y * y + (z || 0) * (z || 0));
  /** Vaste reeks toevalsgetallen uit een getal (mulberry32): dezelfde trap geeft dezelfde muur en keeper. */
  function toeval(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const normaal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

  // ---------------------------------------------------------------- een nieuwe vrije trap
  /** Moeilijkheid 0 (level 1) tot 1 (level 20). */
  const zwaarte = level => (klem(level | 0 || 1, 1, 20) - 1) / 19;

  /** Waar de bal ligt: afstand tot het midden van het doel en de hoek (graden, + = rechts). */
  function plek(r, level, keuze) {
    const m = zwaarte(level);
    const dMax = Math.min(AFSTAND[1], 21 + m * 14), hMax = 14 + m * 24;
    const afstand = keuze.afstand != null ? klem(+keuze.afstand, AFSTAND[0], AFSTAND[1]) : AFSTAND[0] + r() * (dMax - AFSTAND[0]);
    const hoek = keuze.hoek != null ? klem(+keuze.hoek, -40, 40) : (r() * 2 - 1) * hMax;
    const h = hoek * Math.PI / 180;
    return { afstand, hoek, bal: { x: afstand * Math.sin(h), z: -afstand * Math.cos(h) } };
  }

  /** De muur: op 9,15 m van de bal, haaks op de lijn naar het doel, dekt de korte hoek af. */
  function maakMuur(r, bal, aantal, springt) {
    if (!aantal) return null;
    const d = lengte(bal.x, bal.z), ux = -bal.x / d, uz = -bal.z / d, px = uz, pz = -ux;
    const kant = Math.abs(bal.x) > 1 ? Math.sign(bal.x) : (r() < 0.5 ? -1 : 1);
    // waar de lijn van de bal naar een punt op de doellijn de muur kruist (zijwaarts, langs p)
    const kruis = x => { const dx = x - bal.x, dz = -bal.z, s = dx * ux + dz * uz; return MUUR.af * (dx * px + dz * pz) / s; };
    const buiten = kruis(kant * (DOEL.b + 0.3 + r() * 0.4)), binnen = Math.sign(kruis(0) - buiten) || -kant;
    const mannen = [];
    for (let i = 0; i < aantal; i++) mannen.push(buiten + binnen * (MUUR.man / 2 + i * MUUR.man) + (r() - 0.5) * 0.12);
    return { x: bal.x + ux * MUUR.af, z: bal.z + uz * MUUR.af, ux, uz, px, pz, mannen, springt: !!springt };
  }

  function maakKeeper(r, m, bal, aan) {
    if (!aan) return null;
    const kant = Math.abs(bal.x) > 1 ? Math.sign(bal.x) : (r() < 0.5 ? -1 : 1);
    return {
      x: -kant * (0.25 + r() * 0.75),
      reactie: 0.48 - m * 0.26 + r() * 0.05,
      snelheid: 4.6 + m * 3.6,
      fout: 0.75 - m * 0.55,
      ruis: { x: normaal(r), y: normaal(r) }
    };
  }

  function maakWind(r, m, aan) {
    if (!aan) return { x: 0, z: 0 };
    const kracht = r() * (1 + m * 5), hoek = r() * Math.PI * 2;
    return { x: kracht * Math.cos(hoek), z: kracht * Math.sin(hoek) };
  }

  /** Een willekeurige vrije trap. keuze (Training): { afstand, hoek, muur: aantal (0 = geen), keeper: false, wind: false }. */
  function nieuweTrap(seed, level, keuze) {
    keuze = keuze || {};
    const r = toeval(seed), lv = klem(level | 0 || 1, 1, 20), m = zwaarte(lv);
    const p = plek(r, lv, keuze);
    const standaard = klem((p.afstand < 22 ? 4 : p.afstand < 28 ? 3 : 2) + (m > 0.3 ? 1 : 0) + (r() < 0.4 ? 1 : 0), 2, 6);
    const aantal = keuze.muur != null ? klem(keuze.muur | 0, 0, 6) : standaard;
    const springt = r() < Math.min(0.6, 0.1 + m * 0.5);
    return {
      seed: seed >>> 0, level: lv, afstand: p.afstand, hoek: p.hoek, bal: p.bal,
      muur: maakMuur(r, p.bal, aantal, springt),
      keeper: maakKeeper(r, m, p.bal, keuze.keeper !== false),
      wind: maakWind(r, m, keuze.wind !== false)
    };
  }

  // ---------------------------------------------------------------- de vlucht
  /** Versnelling van de bal in de lucht: zwaartekracht, luchtweerstand tegen de wind in en Magnus (ω × v). */
  function versnel(b, w) {
    const rx = b.vx - w.x, ry = b.vy, rz = b.vz - w.z, s = lengte(rx, ry, rz), o = b.spin;
    return {
      x: -LUCHT * s * rx + MAGNUS * (o.y * b.vz - o.z * b.vy),
      y: -G - LUCHT * s * ry + MAGNUS * (o.z * b.vx - o.x * b.vz),
      z: -LUCHT * s * rz + MAGNUS * (o.x * b.vy - o.y * b.vx)
    };
  }
  /** Eén stapje in de lucht of over het gras. */
  function stap(b, w, dt) {
    if (b.y > R + 0.005 || b.vy > 0.05) {
      const a = versnel(b, w);
      b.vx += a.x * dt; b.vy += a.y * dt; b.vz += a.z * dt;
    } else {
      const f = Math.max(0, 1 - 1.6 * dt); b.vx *= f; b.vz *= f;   // rollen
    }
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    const d = Math.max(0, 1 - 0.12 * dt); b.spin.x *= d; b.spin.y *= d; b.spin.z *= d;
    b.draai += lengte(b.spin.x, b.spin.y, b.spin.z) * dt + lengte(b.vx, b.vz) * dt / R * 0.15;
    if (b.y < R) {
      b.y = R;
      if (b.vy < 0) { b.vy = -b.vy * 0.5; if (b.vy < 0.6) b.vy = 0; b.vx *= 0.82; b.vz *= 0.82; b.spin.y *= 0.5; }
    }
  }

  /** De bal bij de aftrap: { yaw (rad, + = rechts), elev (rad), v (m/s), spin: { x, y, z } (rad/s) }. */
  function startBal(trap, s) {
    const c = Math.cos(s.elev), d = lengte(trap.bal.x, trap.bal.z);
    // yaw is ten opzichte van de lijn van de bal naar het midden van het doel
    const ux = -trap.bal.x / d, uz = -trap.bal.z / d, cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
    const hx = ux * cy + uz * sy, hz = uz * cy - ux * sy;
    return { x: trap.bal.x, y: R, z: trap.bal.z, vx: s.v * c * hx, vy: s.v * Math.sin(s.elev), vz: s.v * c * hz, spin: { x: s.spin.x || 0, y: s.spin.y || 0, z: s.spin.z || 0 }, draai: 0 };
  }

  /** Alleen de vlucht (geen muur, keeper, gras of paal): waar de bal door het vlak z = vlakZ gaat, of null. */
  function vlucht(trap, s, wind, vlakZ) {
    const b = startBal(trap, s), z0 = vlakZ == null ? 0 : vlakZ, w = wind || { x: 0, z: 0 }, dt = DT, d = 1 - 0.12 * dt;
    for (let t = 0; t < 6; t += dt) {
      const vz = b.z, vx = b.x, vy = b.y;
      const a = versnel(b, w);
      b.vx += a.x * dt; b.vy += a.y * dt; b.vz += a.z * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      b.spin.x *= d; b.spin.y *= d; b.spin.z *= d;
      if (b.z >= z0) { const f = (z0 - vz) / (b.z - vz || 1); return { x: vx + (b.x - vx) * f, y: vy + (b.y - vy) * f, t: t + dt * f }; }
      if (b.y < -3 || b.vz <= 0) return null;
    }
    return null;
  }

  /** Effect uit de boog van een veeg (zijwaartse afwijking / lengte, + = naar rechts uitgebogen). Rechts uitbuigen = naar links krullen. */
  function effectUitBoog(boog) {
    const a = Math.abs(+boog || 0);
    if (a < 0.035) return 0;
    return -Math.sign(boog) * Math.min(60, (a - 0.035) * 260);
  }

  /** Hoogtehoek waarmee de bal (zonder wind) op hoogte doelY door de doellijn gaat; te zacht = valt kort. */
  function hoogteHoek(trap, s, doelY) {
    const h = e => { const k = vlucht(trap, { yaw: s.yaw, elev: e, v: s.v, spin: s.spin }, null, 0); return k ? k.y : -Infinity; };
    let vorige = -0.06, hv = h(vorige), beste = vorige, hb = hv;
    for (let e = -0.01; e <= 0.81; e += 0.05) {
      const he = h(e);
      if (he > hb) { hb = he; beste = e; }
      if (hv <= doelY && he >= doelY) {
        let a = vorige, b = e;
        for (let i = 0; i < 12; i++) { const mid = (a + b) / 2; if (h(mid) < doelY) a = mid; else b = mid; }
        return (a + b) / 2;
      }
      if (he < hv - 0.5 && hv > -Infinity) break;   // voorbij de verste boog: hoger mikken helpt niet meer
      vorige = e; hv = he;
    }
    return hb > -Infinity ? beste : 0.62;
  }

  /** Van "waar wil je hem hebben" naar een schot: mik op (x, y) in het doelvlak met snelheid v en effect uit boog.
      Het effect en de zwaartekracht worden meegerekend, de wind niet (die moet je zelf inschatten). */
  function schot(trap, k) {
    const v = klem(+k.v || 20, 8, 36), spin = { x: 0, y: effectUitBoog(k.boog), z: 0 };
    const doelX = klem(+k.x || 0, -15, 15), doelY = klem(k.y == null ? 1 : +k.y, R, 8);
    const d = lengte(trap.bal.x, trap.bal.z), ux = -trap.bal.x / d, uz = -trap.bal.z / d;
    // richting naar het mikpunt, ten opzichte van de lijn naar het midden
    let yaw = Math.atan2((doelX - trap.bal.x) * uz - (0 - trap.bal.z) * ux, (doelX - trap.bal.x) * ux + (0 - trap.bal.z) * uz);
    let elev = 0.1;
    for (let i = 0; i < 4; i++) {
      elev = hoogteHoek(trap, { yaw, v, spin }, doelY);
      const kr = vlucht(trap, { yaw, elev, v, spin }, null, 0);
      if (!kr) break;
      const fout = doelX - kr.x;
      if (Math.abs(fout) < 0.02) break;
      yaw += Math.atan2(fout * Math.abs(uz), lengte(doelX - trap.bal.x, trap.bal.z));
    }
    return { yaw, elev, v, spin, doel: { x: doelX, y: doelY } };
  }

  // ---------------------------------------------------------------- de veeg
  /** Uit de punten van een veeg ({ x, y, t } in pixels en seconden, y naar beneden) en de schermhoogte:
      { lengte (deel van het scherm), duur, snelheid (m/s), boog, geldig }. Sneller vegen = harder. */
  function veeg(punten, hoogte) {
    const n = punten.length, H = Math.max(200, hoogte || 800);
    if (n < 2) return { geldig: false };
    const a = punten[0], z = punten[n - 1], dx = z.x - a.x, dy = z.y - a.y, L = lengte(dx, dy);
    // stilhouden voor het vegen of na het mikken telt niet mee voor de snelheid
    const weg = punten.find(p => lengte(p.x - a.x, p.y - a.y) > 0.02 * H) || z;
    const aan = punten.find(p => lengte(p.x - z.x, p.y - z.y) <= 0.02 * H) || z;
    const duur = Math.max(0.06, aan.t - weg.t + 0.02);
    let boog = 0;
    for (const p of punten) { const af = (dx * (p.y - a.y) - dy * (p.x - a.x)) / (L || 1); if (Math.abs(af) > Math.abs(boog)) boog = af; }
    // y naar beneden: dx·py − dy·px is positief voor een punt rechts van een veeg omhoog
    const deel = L / H, snel = deel / duur;
    return { geldig: deel > 0.05 && dy < -0.03 * H, lengte: deel, duur, boog: L ? boog / L : 0, snelheid: klem(8.5 + 8.2 * snel, 11, 34), dx, dy };
  }

  // ---------------------------------------------------------------- botsingen
  /** Paal of lat geraakt? Dan de richting van de botsing (normaal) en wat het was. */
  function frame(b) {
    if (Math.abs(b.z) > R + DOEL.paal + 0.05) return null;
    const pr = R + DOEL.paal, py = DOEL.h + DOEL.paal, px = DOEL.b + DOEL.paal;
    for (const k of [-1, 1]) {
      const dx = b.x - k * px, dz = b.z, d = lengte(dx, dz);
      if (d < pr && b.y < py + DOEL.paal) return { nx: dx / d, ny: 0, nz: dz / d, soort: 'paal' };
    }
    const dy = b.y - py, d = lengte(dy, b.z);
    if (d < pr && Math.abs(b.x) < px) return { nx: 0, ny: dy / d, nz: b.z / d, soort: 'lat' };
    return null;
  }
  function kaats(b, n, e) {
    const vn = b.vx * n.nx + b.vy * n.ny + b.vz * n.nz;
    if (vn >= 0) return false;
    b.vx -= (1 + e) * vn * n.nx; b.vy -= (1 + e) * vn * n.ny; b.vz -= (1 + e) * vn * n.nz;
    b.spin.y *= 0.4;
    return true;
  }
  /** Hoe hoog de muur op tijd t gesprongen is. */
  const sprong = (muur, t) => (muur && muur.springt ? MUUR.sprong * Math.sin(Math.PI * klem((t - 0.12) / MUUR.sprongDuur, 0, 1)) : 0);
  /** Raakt de bal de muur? (koppen zijn smaller dan schouders, dus tussen de koppen kan hij net door) */
  function raaktMuur(muur, b, t) {
    if (!muur) return false;
    const rx = b.x - muur.x, rz = b.z - muur.z, s = rx * muur.ux + rz * muur.uz;
    if (Math.abs(s) > MUUR.dik + R || b.vx * muur.ux + b.vz * muur.uz <= 0) return false;
    const q = rx * muur.px + rz * muur.pz, j = sprong(muur, t);
    if (b.y - R > MUUR.hoog + j || b.y + R < j) return false;
    const kop = b.y > MUUR.hoog - 0.26 + j, breed = kop ? 0.12 + R : MUUR.man / 2 + R * 0.6;
    return muur.mannen.some(m => Math.abs(q - m) < breed);
  }

  // ---------------------------------------------------------------- de keeper
  /** Waar de keeper denkt dat de bal komt (de echte baan plus zijn eigen inschattingsfout). */
  function keeperDoel(trap, s) {
    const k = trap.keeper, kr = vlucht(trap, s, trap.wind, KEEPER.z) || { x: 0, y: 1, t: 2 };
    const misleid = 1 + Math.abs(s.spin.y) / 40;
    return { x: klem(kr.x + k.ruis.x * k.fout * misleid, -DOEL.b - 0.3, DOEL.b + 0.3), y: klem(kr.y + k.ruis.y * k.fout * 0.6, 0.15, DOEL.h + 0.2) };
  }
  function nieuweKeeper(trap) {
    const k = trap.keeper;
    return k && { fx: k.x, fy: 0, hx: k.x, hy: KEEPER.hoofd, doel: null, start: k.reactie, liggen: 0 };
  }
  /** Keeper een stapje verder: na zijn reactietijd duiken de handen naar het doel, de voeten zetten af. */
  function keeperStap(kp, trap, t, blind) {
    if (!kp || !kp.doel || t < kp.start + (blind ? 0.08 : 0)) return;
    const k = trap.keeper, v = k.snelheid * DT;
    let dx = kp.doel.x - kp.hx, dy = kp.doel.y - kp.hy, d = lengte(dx, dy);
    if (d > 1e-4) { const f = Math.min(1, v / d); kp.hx += dx * f; kp.hy += dy * f; }
    // voeten: naar het doel toe, hooguit een stap (ook omhoog als hij hoog moet)
    const ax = kp.doel.x - k.x, ay = kp.doel.y, ad = lengte(ax, ay) || 1, st = Math.min(KEEPER.stap, Math.max(0, ad - 1.2));
    dx = k.x + ax / ad * st - kp.fx; dy = Math.max(0, ay / ad * st * 0.7) - kp.fy; d = lengte(dx, dy);
    if (d > 1e-4) { const f = Math.min(1, v * 0.6 / d); kp.fx += dx * f; kp.fy += dy * f; }
    dx = kp.hx - kp.fx; dy = kp.hy - kp.fy; d = lengte(dx, dy);
    if (d > KEEPER.lang) { kp.hx = kp.fx + dx * KEEPER.lang / d; kp.hy = kp.fy + dy * KEEPER.lang / d; }
  }
  /** Afstand van de bal tot het lijf van de keeper (een staaf van voeten naar handen). */
  function keeperAfstand(kp, b) {
    const ax = kp.hx - kp.fx, ay = kp.hy - kp.fy, l2 = ax * ax + ay * ay || 1;
    const u = klem(((b.x - kp.fx) * ax + (b.y - kp.fy) * ay) / l2, 0, 1);
    return { d: lengte(b.x - (kp.fx + ax * u), b.y - (kp.fy + ay * u), b.z - KEEPER.z), u };
  }

  // ---------------------------------------------------------------- de hele trap
  function beeld(t, b, kp, trap) {
    return { t, x: b.x, y: b.y, z: b.z, r: b.draai, j: sprong(trap.muur, t), k: kp ? [kp.fx, kp.fy, kp.hx, kp.hy] : null };
  }
  /** Wat er in een stapje gebeurt met muur, keeper, paal/lat en de doellijn. */
  function botsingen(st, trap, t) {
    const b = st.b, kp = st.kp;
    if (!st.muurGeraakt && raaktMuur(trap.muur, b, t)) {
      kaats(b, { nx: -trap.muur.ux, ny: 0, nz: -trap.muur.uz }, 0.35); b.vy = Math.abs(b.vy) * 0.5 + 1;
      st.muurGeraakt = true; st.ev.push({ t, soort: 'muur', x: b.x, y: b.y, z: b.z });
    }
    if (kp && !st.gered && b.z > KEEPER.z - 0.6 && b.z < KEEPER.z + 0.6) {
      const a = keeperAfstand(kp, b);
      if (a.d < KEEPER.dik + R) redding(st, a, t);
    }
    const f = frame(b);
    if (f && kaats(b, f, 0.62)) st.ev.push({ t, soort: f.soort, x: b.x, y: b.y, z: b.z });
  }
  function redding(st, a, t) {
    const b = st.b, kp = st.kp, v = lengte(b.vx, b.vy, b.vz);
    st.gered = true;
    if (v < 17 && a.u > 0.55) { st.vast = true; b.vx = b.vy = b.vz = 0; }
    else { b.vz = -Math.abs(b.vz) * 0.3; b.vx = (b.x - kp.fx) * 1.6 + b.vx * 0.3; b.vy = Math.abs(b.vy) * 0.4 + 2.5; }
    st.ev.push({ t, soort: 'redding', vast: !!st.vast, x: b.x, y: b.y, z: b.z });
  }
  /** Over de doellijn? Doelpunt of ernaast (of eroverheen). */
  function doellijn(st, t) {
    const b = st.b;
    if (st.lijn || b.z < R) return;
    st.lijn = true;
    if (Math.abs(b.x) < DOEL.b && b.y < DOEL.h) { st.goal = true; st.ev.push({ t, soort: 'goal', x: b.x, y: b.y, z: b.z }); st.kruis = { x: b.x, y: b.y, t }; }
    else st.ev.push({ t, soort: 'naast', x: b.x, y: b.y, z: b.z });
    st.eind = t + (st.goal ? 1.2 : 1.0);
  }
  /** In het net: het net vangt de bal af (en bolt; dat tekent de pagina). */
  function inNet(b) {
    if (b.z > DOEL.diep - 0.2 && b.vz > 0) { b.vz *= -0.12; b.vx *= 0.35; b.vy *= 0.35; }
    if (Math.abs(b.x) > DOEL.b - R && Math.sign(b.vx) === Math.sign(b.x)) b.vx *= -0.2;
    if (b.y > DOEL.h - R && b.vy > 0) b.vy *= -0.2;
  }

  /** Neem de vrije trap: alles van de aftrap tot het eind. Geeft { uitslag, beelden, ev, kruis, mooi, ... }.
      uitslag: 'goal' (doelpunt), 'mis' (naast, over of te zacht), 'redding', 'paal' (paal of lat), 'muur'. */
  function simuleer(trap, s, opties) {
    opties = opties || {};
    const b = startBal(trap, s), kp = opties.zonderKeeper ? null : nieuweKeeper(trap);
    const st = { b, kp, ev: [], beelden: [], eind: 4.5 };
    if (kp) kp.doel = keeperDoel(trap, s);
    const blind = !!(trap.muur && vluchtHoogteBijMuur(trap, s) > MUUR.hoog - 0.2);
    let t = 0, i = 0;
    st.beelden.push(beeld(0, b, kp, trap));
    while (t < st.eind && t < 5) {
      t += DT; i++;
      stapAlles(st, trap, t, blind);
      if (i % 2 === 0) st.beelden.push(beeld(t, b, kp, trap));
    }
    return uitslagVan(trap, s, st);
  }
  /** Eén tijdstapje van alles: bal (of in de handen van de keeper), keeper, botsingen, doellijn en net. */
  function stapAlles(st, trap, t, blind) {
    const b = st.b, kp = st.kp;
    if (!st.vast) stap(b, trap.wind, DT);
    keeperStap(kp, trap, t, blind);
    if (st.vast) { b.x = kp.hx; b.y = kp.hy; b.z = KEEPER.z + 0.15; } else botsingen(st, trap, t);
    doellijn(st, t);
    if (st.goal) inNet(b);
    if (!st.lijn && eindeZonderLijn(st, t)) st.eind = Math.min(st.eind, t + 0.9);
  }
  /** De bal komt niet meer bij het doel (ligt stil, rolt terug of is gevangen). */
  function eindeZonderLijn(st, t) {
    const b = st.b;
    if (st.vast) return true;
    if (st.eindeGezet) return false;
    const stil = b.y <= R + 0.01 && b.vy === 0 && lengte(b.vx, b.vz) < 2.5, terug = b.vz < 0 && st.ev.length > 0 && t > 0.3;
    if (stil || terug) { st.eindeGezet = true; return true; }
    return false;
  }
  function vluchtHoogteBijMuur(trap, s) {
    const m = trap.muur, b = startBal(trap, s);
    for (let t = 0; t < 3; t += 1 / 120) {
      stap(b, { x: 0, z: 0 }, 1 / 120);
      if ((b.x - m.x) * m.ux + (b.z - m.z) * m.uz >= 0) return b.y;
    }
    return 0;
  }
  /** Hoe ver de bal uit de rechte lijn is gekruld (meters), tot de doellijn. */
  function krul(trap, beelden) {
    const eind = beelden.find(p => p.z >= 0) || beelden[beelden.length - 1], a = trap.bal;
    const dx = eind.x - a.x, dz = eind.z - a.z, L = lengte(dx, dz) || 1;
    let m = 0;
    for (const p of beelden) { if (p.z > eind.z) break; m = Math.max(m, Math.abs((p.x - a.x) * dz - (p.z - a.z) * dx) / L); }
    return m;
  }
  /** Wat telt: een doelpunt, anders het eerste dat de bal tegenhield (lat telt als paal), anders mis. */
  function soortUitslag(st) {
    if (st.goal) return 'goal';
    const eerste = st.ev.find(e => ['muur', 'redding', 'paal', 'lat'].includes(e.soort));
    if (!eerste) return 'mis';
    return eerste.soort === 'lat' ? 'paal' : eerste.soort;
  }
  /** In de kruising: dicht bij paal én lat. */
  const inKruising = kruis => !!kruis && Math.abs(kruis.x) > DOEL.b - 1.0 && kruis.y > DOEL.h - 0.75;
  /** Met effect: zichtbaar gekruld (of flink gedraaid en een beetje gekruld). */
  const metEffect = (k, s) => k >= 0.45 || (Math.abs(s.spin.y) >= 30 && k >= 0.25);
  function uitslagVan(trap, s, st) {
    const uitslag = soortUitslag(st), kruis = st.kruis || null, k = krul(trap, st.beelden), goal = uitslag === 'goal';
    const viaPaal = goal && st.ev.some(e => e.soort === 'paal' || e.soort === 'lat');
    const kruising = inKruising(kruis), effect = goal && metEffect(k, s);
    const mooi = kruising || viaPaal || (effect && k >= 0.9);
    return { uitslag, beelden: st.beelden, ev: st.ev, kruis, krul: k, viaPaal, kruising, effect, kort: uitslag === 'mis' && !st.lijn, mooi, duur: st.beelden[st.beelden.length - 1].t, schot: s };
  }

  // ---------------------------------------------------------------- punten en spelvormen
  /** Punten voor een doelpunt: basis plus extraatjes, keer de combo (hooguit ×5). */
  function punten(sim, trap, combo) {
    if (sim.uitslag !== 'goal') return { totaal: 0, delen: [] };
    const delen = [['Doelpunt', 100]];
    if (sim.kruising) delen.push(['In de kruising', 50]);
    if (sim.effect) delen.push(['Met effect', 30]);
    if (sim.viaPaal) delen.push(['Via paal of lat', 40]);
    if (trap.afstand >= 25) delen.push(['Van ver', Math.round((trap.afstand - 20) * 6)]);
    const x = klem(combo | 0 || 1, 1, 5), basis = delen.reduce((t, d) => t + d[1], 0);
    return { totaal: basis * x, basis, keer: x, delen };
  }

  /** Eindeloos: 3 levens; elke misser kost er één; elke 5 doelpunten een leven erbij (hooguit 5); elke 3 doelpunten een level hoger. */
  function eindeloos() { return { levens: 3, goals: 0, trappen: 0, combo: 0, besteCombo: 0, score: 0, level: 1, klaar: false }; }
  function naTrap(st, uitslag, pt) {
    const n = Object.assign({}, st);
    n.trappen++;
    if (uitslag === 'goal') {
      n.goals++; n.combo++; n.besteCombo = Math.max(n.besteCombo, n.combo); n.score += pt || 0;
      if (n.goals % 5 === 0 && n.levens < 5) n.levens++;
    } else { n.combo = 0; n.levens--; }
    n.level = Math.min(20, 1 + Math.floor(n.goals / 3));
    n.klaar = n.levens <= 0;
    return n;
  }

  /** Toernooi: vijf rondes van vijf trappen; haal genoeg doelpunten om door te gaan. */
  const TOERNOOI = [
    { naam: 'Groepsfase', level: 2, trappen: 5, nodig: 2 },
    { naam: 'Achtste finale', level: 4, trappen: 5, nodig: 2 },
    { naam: 'Kwartfinale', level: 6, trappen: 5, nodig: 3 },
    { naam: 'Halve finale', level: 9, trappen: 5, nodig: 3 },
    { naam: 'Finale', level: 12, trappen: 5, nodig: 3 }
  ];
  /** Hoe staat de ronde ervoor: 'door', 'uit' of 'bezig'. */
  function rondeStand(ronde, goals, gedaan) {
    if (goals >= ronde.nodig) return 'door';
    if (goals + (ronde.trappen - gedaan) < ronde.nodig) return 'uit';
    return 'bezig';
  }

  // ---------------------------------------------------------------- de camera (achter de bal)
  /** Camera achter de bal, kijkend naar het doel. w × h in pixels. Geeft { zie(x,y,z) → [sx, sy, diepte], doelvlak(sx, sy) → {x, y} }. */
  function camera(trap, w, h, extra) {
    extra = extra || {};
    const d = lengte(trap.bal.x, trap.bal.z), ux = -trap.bal.x / d, uz = -trap.bal.z / d;
    const terug = extra.terug == null ? 4.2 : extra.terug, hoog = extra.hoog == null ? 2.4 : extra.hoog;
    const c = { x: trap.bal.x - ux * terug, y: hoog, z: trap.bal.z - uz * terug };
    const doelHoogte = 0.9, af = d + terug, pitch = Math.atan2(doelHoogte - hoog, af) - (extra.omlaag || 0);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const fw = { x: ux * cp, y: sp, z: uz * cp }, rt = { x: uz, y: 0, z: -ux }, up = { x: -sp * ux, y: cp, z: -sp * uz };
    const f = (extra.f || 1) * Math.min(h * 0.86 * (1 + (d - 16) * 0.018), w * 2.4);
    const cx = w / 2, cy = h * (extra.midden || 0.4);
    function zie(x, y, z) {
      const rx = x - c.x, ry = y - c.y, rz = z - c.z, dz = rx * fw.x + ry * fw.y + rz * fw.z;
      return [cx + f * (rx * rt.x + rz * rt.z) / dz, cy - f * (rx * up.x + ry * up.y + rz * up.z) / dz, dz];
    }
    /** Schermpunt → punt in het vlak van de doellijn (z = 0). */
    function doelvlak(sx, sy) {
      const a = (sx - cx) / f, bb = -(sy - cy) / f;
      const rx = fw.x + rt.x * a + up.x * bb, ry = fw.y + up.y * bb, rz = fw.z + rt.z * a + up.z * bb;
      if (rz <= 1e-6) return { x: 0, y: 8 };
      const k = (0 - c.z) / rz;
      return { x: c.x + rx * k, y: c.y + ry * k };
    }
    return { pos: c, fw, rt, up, f, cx, cy, w, h, zie, doelvlak };
  }

  const api = { G, R, DT, DOEL, MUUR, KEEPER, AFSTAND, toeval, nieuweTrap, startBal, vlucht, schot, effectUitBoog, hoogteHoek, veeg, simuleer, frame, raaktMuur, sprong, punten, eindeloos, naTrap, TOERNOOI, rondeStand, camera, zwaarte };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VrijeTrap = api;
})(typeof window !== 'undefined' ? window : globalThis);
