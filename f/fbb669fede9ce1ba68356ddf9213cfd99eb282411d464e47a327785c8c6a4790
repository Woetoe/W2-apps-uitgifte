/* Retrokelder — Ruimterotsen: een klein ruimteschip tussen zwevende rotsen. Schiet ze kapot:
   grote rotsen breken in middelgrote, die weer in kleine. Alles loopt door aan de randen. Lijntjes, zoals vroeger. */
(function (root) {
  'use strict';
  const K = root.W2RetroKern || require('./kern.js');
  const W = 180, H = 200;
  const MAAT = { 3: { r: 15, p: 20, v: .5 }, 2: { r: 8, p: 50, v: .8 }, 1: { r: 4, p: 100, v: 1.1 } };
  const wrapX = x => (x + W) % W, wrapY = y => (y + H) % H;
  const afst = (a, b) => { let dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); dx = Math.min(dx, W - dx); dy = Math.min(dy, H - dy); return Math.hypot(dx, dy); };

  function rots(s, maat, x, y) {
    const m = MAAT[maat], a = s.rnd() * Math.PI * 2, v = m.v * (.6 + s.rnd() * .8) * (1 + s.golf * .05), n = 9 + s.rnd.int(3);
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, maat, r: m.r, draai: (s.rnd() - .5) * .04, hoek: 0, vorm: Array.from({ length: n }, () => .72 + s.rnd() * .36) };
  }
  function golf(s) {
    s.rotsen = [];
    for (let i = 0; i < Math.min(3 + s.golf, 9); i++) {
      let x, y; do { x = s.rnd() * W; y = s.rnd() * H; } while (Math.hypot(x - W / 2, y - H / 2) < 50);
      s.rotsen.push(rots(s, 3, x, y));
    }
  }
  function schip(s) { s.sc = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, veilig: 120, gas: false }; }

  /** Rotsen, vonken en kogels zweven altijd door (aan de rand kom je aan de overkant). */
  function zweef(s) {
    for (const r of s.rotsen) { r.x = wrapX(r.x + r.vx); r.y = wrapY(r.y + r.vy); r.hoek += r.draai; }
    for (const v of s.vonken) { v.x += v.vx; v.y += v.vy; v.t--; }
    s.vonken = s.vonken.filter(v => v.t > 0);
    for (const k of s.kogels) { k.x = wrapX(k.x + k.vx); k.y = wrapY(k.y + k.vy); k.t--; }
  }
  /** Kogels die een rots raken: punten, vonken, en een grote rots breekt in twee kleinere. */
  function raakRotsen(s) {
    for (const k of s.kogels) for (const r of s.rotsen) {
      if (k.t <= 0 || r.weg || afst(k, r) > r.r) continue;
      k.t = 0; r.weg = true; s.score += MAAT[r.maat].p; s.ev.push(r.maat === 3 ? 'knal' : 'raak');
      for (let i = 0; i < 6; i++) { const a = s.rnd() * 6.3; s.vonken.push({ x: r.x, y: r.y, vx: Math.cos(a) * (.5 + s.rnd()), vy: Math.sin(a) * (.5 + s.rnd()), t: 20 + s.rnd.int(15) }); }
      if (r.maat > 1) for (let i = 0; i < 2; i++) s.rotsen.push(rots(s, r.maat - 1, r.x, r.y));
    }
    s.kogels = s.kogels.filter(k => k.t > 0);
    s.rotsen = s.rotsen.filter(r => !r.weg);
  }
  /** Het schip: draaien, gas geven (met een topsnelheid en wat wrijving), schieten en de noodsprong. */
  function vlieg(s, sc, inv) {
    if (inv.l) sc.a -= .075; if (inv.r) sc.a += .075;
    sc.gas = inv.u;
    if (inv.u) { sc.vx += Math.cos(sc.a) * .05; sc.vy += Math.sin(sc.a) * .05; if (s.tik % 6 === 0) s.ev.push('gas'); }
    const v = Math.hypot(sc.vx, sc.vy); if (v > 2.6) { sc.vx *= 2.6 / v; sc.vy *= 2.6 / v; }
    sc.vx *= .992; sc.vy *= .992;
    sc.x = wrapX(sc.x + sc.vx); sc.y = wrapY(sc.y + sc.vy);
  }
  function stuur(s, sc, inv) {
    vlieg(s, sc, inv);
    schietEnSpring(s, sc, inv);
  }
  function schietEnSpring(s, sc, inv) {
    if (s.herlaad) s.herlaad--;
    if ((inv.druk.a || (inv.a && !s.herlaad)) && s.kogels.length < 4 && !s.herlaad) {
      s.kogels.push({ x: sc.x + Math.cos(sc.a) * 7, y: sc.y + Math.sin(sc.a) * 7, vx: Math.cos(sc.a) * 3.8 + sc.vx, vy: Math.sin(sc.a) * 3.8 + sc.vy, t: 45 });
      s.herlaad = 9; s.ev.push('schiet');
    }
    if (s.sprongT) s.sprongT--;
    if (inv.druk.b && !s.sprongT) { sc.x = s.rnd() * W; sc.y = s.rnd() * H; sc.vx = sc.vy = 0; s.sprongT = 60; sc.veilig = Math.max(sc.veilig, 20); s.ev.push('sprong'); }
  }
  /** Na een tijdje veilig: tegen een rots aan is een leven kwijt, met een regen van vonken. */
  function botsing(s, sc) {
    if (sc.veilig) sc.veilig--;
    else for (const r of s.rotsen) if (afst(sc, r) < r.r + 4) {
      s.levens--; s.dood = 100; s.ev.push('boem');
      for (let i = 0; i < 14; i++) { const a = s.rnd() * 6.3; s.vonken.push({ x: sc.x, y: sc.y, vx: Math.cos(a) * (.3 + s.rnd() * 1.4), vy: Math.sin(a) * (.3 + s.rnd() * 1.4), t: 40 + s.rnd.int(30), lijn: 1 }); }
      break;
    }
  }
  const ROTS_KLEUR = { 3: '#c9d1dc', 2: '#ffb347' };
  /** Een lijntekening, ook nog eens aan de overkant zodat hij netjes over de rand gaat. */
  function pad(c, punten, x, y, kleur, dicht) {
    for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      c.beginPath(); punten.forEach(([px, py], i) => (i ? c.lineTo : c.moveTo).call(c, x + px + ox, y + py + oy)); if (dicht) c.closePath();
      c.strokeStyle = kleur; c.stroke();
    }
  }
  /** Kogels (met een vaag spoortje) en vonken. */
  function tekenStipjes(c, s) {
    for (const k of s.kogels) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(k.x), Math.round(k.y), 1, 1); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(Math.round(k.x - k.vx / 3), Math.round(k.y - k.vy / 3), 1, 1); }
    for (const v of s.vonken) { c.fillStyle = v.lijn ? '#7dff6a' : '#ffd23f'; c.fillRect(Math.round(v.x), Math.round(v.y), 1, 1); }
  }
  function tekenSchip(c, s) {
    const sc = s.sc, rot = (x, y) => [Math.cos(sc.a) * x - Math.sin(sc.a) * y, Math.sin(sc.a) * x + Math.cos(sc.a) * y];
    pad(c, [rot(7, 0), rot(-5, -5), rot(-3, 0), rot(-5, 5)], sc.x, sc.y, '#7dff6a', true);
    if (sc.gas && s.tik % 4 < 2) pad(c, [rot(-4, -2), rot(-9, 0), rot(-4, 2)], sc.x, sc.y, '#ff8a2a', false);
  }
  const spel = {
    id: 'rotsen', naam: 'Ruimterotsen', e: '☄️', k: '#c9d1dc', b: W, h: H,
    zin: 'Een ruimteschip tussen zwevende rotsen: schiet ze aan stukken.',
    uitleg: ['Joystick zoals vroeger: links en rechts draaien, omhoog geeft gas (je glijdt door).', 'De rode knop schiet; joystick omlaag zet je ergens anders neer (spannend!).', 'Groot 20, middel 50, klein 100 punten.', 'Elke 10.000 punten een extra schip.'],
    knop: { stick: '8', d: 'b', a: 'Vuur', hint: '◀▶ DRAAI · ▲ GAS · ▼ SPRONG' }, houd: true,
    maak(zaad) {
      const s = { score: 0, levens: 3, level: 1, over: false, ev: [], rnd: K.rng(zaad), golf: 1, kogels: [], vonken: [], dood: 0, wacht: 0, herlaad: 0, sprongT: 0, extra: 10000, tik: 0 };
      golf(s); schip(s);
      return s;
    },
    stap(s, inv) {
      s.ev = []; s.tik++;
      if (s.over) return;
      zweef(s);
      raakRotsen(s);
      if (s.score >= s.extra) { s.levens++; s.extra += 10000; s.ev.push('bonus'); }
      if (!s.rotsen.length) { if (++s.wacht > 90) { s.golf++; s.level = s.golf; s.wacht = 0; golf(s); s.ev.push('level'); } }
      if (s.dood) {
        if (--s.dood === 0) {
          if (s.levens <= 0) { s.over = true; return; }
          s.dood = 1;   // wachten tot het midden vrij is
          if (s.rotsen.every(r => Math.hypot(r.x - W / 2, r.y - H / 2) > r.r + 30)) { s.dood = 0; schip(s); }
        }
        return;
      }
      const sc = s.sc;
      stuur(s, sc, inv);
      botsing(s, sc);
    },
    teken(c, s) {
      c.fillStyle = '#03030a'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 30; i++) { c.fillStyle = '#20203a'; c.fillRect((i * 61) % W, (i * 37) % H, 1, 1); }
      c.lineWidth = 1; c.lineJoin = 'round';
      for (const r of s.rotsen) pad(c, r.vorm.map((f, i) => { const a = r.hoek + i / r.vorm.length * Math.PI * 2; return [Math.cos(a) * r.r * f, Math.sin(a) * r.r * f]; }), r.x, r.y, ROTS_KLEUR[r.maat] || '#ff7eb6', true);
      tekenStipjes(c, s);
      if (!s.dood && (!s.sc.veilig || s.tik % 10 < 6)) tekenSchip(c, s);
      if (!s.rotsen.length && s.wacht) K.tekst(c, 'GOLF ' + (s.golf + 1), W / 2, 90, '#7dff6a', 2, true);
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = spel;
  if (root.W2Retro) { root.W2Retro.SPEL[spel.id] = spel; root.W2Retro.VOLGORDE.push(spel.id); }
})(typeof window !== 'undefined' ? window : globalThis);
