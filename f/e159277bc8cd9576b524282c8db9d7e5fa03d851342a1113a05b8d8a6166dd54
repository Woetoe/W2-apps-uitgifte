/* W2 Apps — Royal Lounge Castle: sfeermuziek per zaal en de nummers van de jukebox.

   Alles wordt ter plekke gemaakt met Web Audio (geen geluidsbestanden: de webversie laadt niets van buiten).
   Elke stijl is een korte lus van akkoorden, een melodietje en wat geluidjes (vogels in de tuin, druppels in de kerker).
   Telefoons laten pas geluid toe na een tik: start() mag je dus vaak aanroepen, het begint zodra het mag.

   window.W2KasteelMuziek.maak() → { speel(stijl), stop(), aan(bool), isAan(), volume(v), STIJLEN, NUMMERS } */
(function (root) {
  'use strict';

  // noten als halve tonen vanaf A4 (440 Hz)
  const hz = n => 440 * Math.pow(2, n / 12);
  const A = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const noot = s => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) return null; return A[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12; };

  // Een stijl: tempo (tellen per minuut), akkoorden (één per maat van 4 tellen), melodie (noot of '-' per halve tel),
  // klank van de melodie, en extra's: drum (disco), vogels, druppels, wind, bel.
  const STIJLEN = {
    hal: { naam: 'Grote Hal', bpm: 70, klank: 'sine', mel: 'E5 - G5 - A5 - - - G5 - E5 - D5 - - - C5 - D5 - E5 - G5 - E5 - - - - - - - - -', ak: [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']], zacht: .8 },
    taverne: { naam: 'Taverne', bpm: 116, klank: 'triangle', mel: 'D5 E5 F#5 D5 A5 - F#5 - G5 F#5 E5 D5 E5 - A4 - D5 E5 F#5 G5 A5 - B5 A5 G5 F#5 E5 C#5 D5 - - -', ak: [['D3', 'F#3', 'A3'], ['G3', 'B3', 'D4'], ['D3', 'F#3', 'A3'], ['A3', 'C#4', 'E4']], plok: 1 },
    tuin: { naam: 'Kasteeltuin', bpm: 80, klank: 'sine', mel: 'G5 - - - E5 - D5 - - - C5 - - - - - D5 - E5 - - - G5 - A5 - - - G5 - - -', ak: [['C4', 'G4'], ['F3', 'C4'], ['A3', 'E4'], ['G3', 'D4']], vogels: 1, zacht: .7 },
    kerker: { naam: 'Kerker', bpm: 50, klank: 'sine', mel: 'A3 - - - - - C4 - - - B3 - - - - - A3 - - - - - E3 - - - - - - - - -', ak: [['A2', 'E3'], ['A2', 'E3'], ['F2', 'C3'], ['E2', 'B2']], druppels: 1, zacht: .9 },
    troon: { naam: 'Troonzaal', bpm: 84, klank: 'square', mel: 'C5 - C5 E5 G5 - - - E5 - G5 - C6 - - - B5 - G5 - A5 - F5 - G5 - - - - - - -', ak: [['C3', 'G3', 'C4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['C3', 'G3', 'C4']], zacht: .45 },
    speelzaal: { naam: 'Speelzaal', bpm: 132, klank: 'square', mel: 'E5 G5 B5 G5 E5 G5 B5 - D5 F#5 A5 F#5 D5 - - - C5 E5 G5 E5 C5 E5 G5 - B4 D5 F#5 D5 B4 - - -', ak: [['E3', 'B3'], ['D3', 'A3'], ['C3', 'G3'], ['B2', 'F#3']], zacht: .35 },
    arcade: { naam: 'Arcadehal', bpm: 140, klank: 'square', mel: 'C5 E5 G5 C6 - G5 E5 - D5 F5 A5 D6 - A5 F5 - E5 G5 B5 E6 - B5 G5 - F5 A5 C6 A5 G5 - - -', ak: [['C3', 'G3'], ['D3', 'A3'], ['E3', 'B3'], ['F3', 'C4']], zacht: .3 },
    toren: { naam: 'Toren', bpm: 60, klank: 'sine', mel: 'E6 - - - - - B5 - - - - - G5 - - - A5 - - - - - E5 - - - - - - - - -', ak: [['E3', 'B3', 'G4'], ['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['B2', 'F#3', 'D4']], wind: 1, bel: 1, zacht: .7 },
    feest: { naam: 'Feestavond', bpm: 120, klank: 'sawtooth', mel: 'A4 - A4 C5 - A4 G4 - A4 - A4 C5 - E5 D5 - C5 - C5 E5 - C5 B4 - A4 - G4 A4 - - - -', ak: [['A2', 'E3', 'A3'], ['F2', 'C3', 'F3'], ['C3', 'G3', 'C4'], ['G2', 'D3', 'G3']], drum: 1, zacht: .35 },
    kamer: { naam: 'Lounge', bpm: 76, klank: 'triangle', mel: 'B4 - D5 - F#5 - - - E5 - D5 - B4 - - - A4 - B4 - D5 - - - C#5 - - - - - - -', ak: [['G3', 'B3', 'D4', 'F#4'], ['E3', 'G3', 'B3', 'D4'], ['C3', 'E3', 'G3', 'B3'], ['D3', 'F#3', 'A3', 'C#4']], zacht: .7 },
    ridder: { naam: 'Ridderlied', bpm: 96, klank: 'triangle', mel: 'D5 - D5 F5 A5 - A5 - G5 F5 E5 - D5 - - - C5 - E5 - G5 - F5 E5 D5 - - - - - - -', ak: [['D3', 'A3'], ['C3', 'G3'], ['Bb2', 'F3'], ['A2', 'E3']], plok: 1 },
    rustig: { naam: 'Rustig', bpm: 56, klank: 'sine', mel: 'C5 - - - E5 - - - D5 - - - G4 - - - A4 - - - C5 - - - B4 - - - - - - -', ak: [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']], zacht: .8 }
  };
  // nummers van de jukebox in je kamer (index = /kas/kamer/<jij>/j)
  const NUMMERS = ['kamer', 'feest', 'ridder', 'speelzaal', 'rustig'];

  function maak() {
    let ctx = null, uit = null, aan = true, vol = .14, stijl = null, klok = null, volgende = 0, stap = 0;
    const AC = root.AudioContext || root.webkitAudioContext;

    function zorg() {
      if (!AC) return false;
      if (!ctx) {
        try { ctx = new AC(); } catch (e) { return false; }
        uit = ctx.createGain(); uit.gain.value = aan ? vol : 0; uit.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    function toon(f, t, duur, type, sterkte, aanslag) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      const a = aanslag || .02;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(sterkte, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + duur);
      o.connect(g); g.connect(uit); o.start(t); o.stop(t + duur + .05);
    }
    function ruis(t, duur, sterkte, hoog) {
      const n = Math.floor(ctx.sampleRate * duur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = b; f.type = hoog ? 'highpass' : 'lowpass'; f.frequency.value = hoog ? 6000 : 500; g.gain.value = sterkte;
      s.connect(f); f.connect(g); g.connect(uit); s.start(t);
    }
    // Scheetjes (idee van Robin): vijf soorten, een lage brom die trilt en wegzakt.
    const SCHEET = [
      { naam: 'pruttel', f: 95, f2: 70, d: .55, type: 'sawtooth', lfo: 24, diep: 22 },
      { naam: 'toeter', f: 190, f2: 140, d: .3, type: 'square', lfo: 45, diep: 12 },
      { naam: 'sluiper', f: 75, f2: 58, d: 1.3, type: 'sawtooth', lfo: 11, diep: 8, zacht: .5 },
      { naam: 'donder', f: 55, f2: 38, d: .9, type: 'sawtooth', lfo: 32, diep: 26, ruis: 1 },
      { naam: 'ballon', f: 120, f2: 300, d: .45, type: 'square', lfo: 60, diep: 40 }
    ];
    function scheet(n) {
      const p = SCHEET[((n | 0) % SCHEET.length + SCHEET.length) % SCHEET.length], t = ctx.currentTime + .02, st = .9 * (p.zacht || 1);
      const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = p.type; o.frequency.setValueAtTime(p.f, t); o.frequency.exponentialRampToValueAtTime(p.f2, t + p.d);
      l.type = 'sine'; l.frequency.value = p.lfo; lg.gain.value = p.diep; l.connect(lg); lg.connect(o.frequency);
      f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 6;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(st, t + .03); g.gain.setValueAtTime(st * .8, t + p.d * .7); g.gain.exponentialRampToValueAtTime(.001, t + p.d);
      o.connect(f); f.connect(g); g.connect(uit); o.start(t); l.start(t); o.stop(t + p.d + .05); l.stop(t + p.d + .05);
      if (p.ruis) ruis(t, p.d, .4, false);
      return p.naam;
    }
    /** De zweep: twee keer een zoef en dan een droge knal, gelijk met de beweging (KNAL en SLAG in teken-poppetje.js). */
    function zweep() {
      for (const k of [.9, 2.4]) {
        const t = ctx.currentTime + k;
        toon(260, t - .22, .2, 'sine', .05);
        ruis(t, .07, 1.1, true); ruis(t, .16, .7, false);
      }
      return 'zweep';
    }
    // één halve tel inplannen
    function plan(t) {
      const S = STIJLEN[stijl]; if (!S) return;
      const halve = 30 / S.bpm, mel = S.mel.split(' '), z = S.zacht || .6;
      const i = stap % mel.length;
      // akkoord op de eerste tel van elke maat (8 halve tellen)
      if (stap % 8 === 0) {
        const ak = S.ak[Math.floor(stap / 8) % S.ak.length];
        for (const n of ak) { const x = noot(n); if (x != null) toon(hz(x), t, halve * 8, 'sine', .05 * z, .25); }
      }
      if (S.plok && stap % 2 === 1) { const ak = S.ak[Math.floor(stap / 8) % S.ak.length]; const x = noot(ak[(stap >> 1) % ak.length]); if (x != null) toon(hz(x + 12), t, halve * 1.2, 'triangle', .035 * z); }
      const m = noot(mel[i]);
      if (m != null) { let d = 1; while (mel[(i + d) % mel.length] === '-' && d < 8) d++; toon(hz(m), t, halve * d * .95, S.klank, .07 * z); }
      if (S.drum) { if (stap % 2 === 0) toon(60, t, .18, 'sine', .25); if (stap % 4 === 2) ruis(t, .12, .12, false); ruis(t + halve / 2, .04, .05, true); }
      if (S.vogels && Math.random() < .07) { const f0 = 2200 + Math.random() * 1500; for (let k = 0; k < 3; k++) toon(f0 + k * 180, t + k * .07, .06, 'sine', .03); }
      if (S.druppels && Math.random() < .08) toon(900 + Math.random() * 900, t, .12, 'sine', .05);
      if (S.wind && stap % 16 === 0) ruis(t, halve * 14, .015, false);
      if (S.bel && stap % 32 === 0) toon(hz(noot('E6')), t, 3, 'sine', .03);
    }
    function tik() {
      if (!ctx || !stijl) return;
      const S = STIJLEN[stijl], halve = 30 / S.bpm;
      if (volgende < ctx.currentTime) volgende = ctx.currentTime + .05;
      while (volgende < ctx.currentTime + .35) { plan(volgende); volgende += halve; stap++; }
    }
    function speel(s) {
      if (!STIJLEN[s]) s = 'hal';
      if (s === stijl && klok) { zorg(); return; }
      stijl = s; stap = 0; volgende = 0;
      if (!aan) return;
      if (!zorg()) return;
      if (!klok) klok = setInterval(tik, 120);
    }
    function stop() { clearInterval(klok); klok = null; stijl = null; }
    return {
      speel, stop,
      /** Even weg (pagina op de achtergrond): stil zonder de stijl te vergeten. */
      pauze(p) { if (!ctx) return; if (p) ctx.suspend().catch(() => {}); else if (aan) ctx.resume().catch(() => {}); },
      aan(v) {
        aan = !!v;
        if (uit) uit.gain.value = aan ? vol : 0;
        if (aan && stijl) { const s = stijl; stijl = null; speel(s); }
        if (!aan) { clearInterval(klok); klok = null; }
      },
      isAan: () => aan,
      /** Na een tik op het scherm: nu mag het geluid beginnen. */
      wek() { if (aan && stijl) { zorg(); if (!klok) klok = setInterval(tik, 120); } },
      volume(v) { vol = Math.max(0, Math.min(.5, +v || 0)); if (uit) uit.gain.value = aan ? vol : 0; },
      stijl: () => stijl,
      /** Los geluidje ('zweep', of 'scheet' met n = welke van de vijf, anders willekeurig). Geeft de naam terug, of '' als het stil blijft. */
      geluid(soort, n) {
        if (!aan || (soort !== 'scheet' && soort !== 'zweep') || !zorg()) return '';
        try { return soort === 'zweep' ? zweep() : scheet(n == null ? Math.floor(Math.random() * SCHEET.length) : n); } catch (e) { return ''; }
      },
      SCHEET: SCHEET.map(x => x.naam)
    };
  }

  root.W2KasteelMuziek = { maak, STIJLEN, NUMMERS };
})(typeof window !== 'undefined' ? window : globalThis);
