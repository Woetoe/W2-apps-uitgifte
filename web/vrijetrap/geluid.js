/* Vrije Trap — geluidjes via WebAudio (zelf gemaakt, niets van buiten) en trillen. window.VrijeTrapGeluid.
   aan() / trilAan() zeggen of het mag; de pagina zet ze uit Instellingen van het spel. */
(function (root) {
  'use strict';
  let ac = null, ruis = null;
  const mag = { geluid: true, tril: true };

  function context() {
    const A = root.AudioContext || root.webkitAudioContext;
    if (!A) return null;
    if (!ac) ac = new A();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  /** Een seconde witte ruis, één keer gemaakt (voor publiek, plof en net). */
  function ruisBuffer(c) {
    if (ruis) return ruis;
    ruis = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = ruis.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ruis;
  }
  /** Toon: f = [van, naar] (Hz), duur, sterkte en x = { soort (golfvorm), wacht (vertraging) }. */
  function toon(f, duur, hard, x) {
    const c = context(); if (!c) return;
    x = x || {};
    const t = c.currentTime + (x.wacht || 0), o = c.createOscillator(), g = c.createGain();
    o.type = x.soort || 'sine'; o.frequency.setValueAtTime(f[0], t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f[1]), t + duur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hard, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + duur + 0.05);
  }
  /** Gefilterde ruis: band = [frequentie, Q], tijd = [aanzwellen, uitsterven] (s), sterkte, vertraging. */
  function geruis(band, tijd, hard, wacht) {
    const c = context(); if (!c) return;
    const op = tijd[0], af = tijd[1], t = c.currentTime + (wacht || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruisBuffer(c); s.loop = true; f.type = 'bandpass'; f.frequency.value = band[0]; f.Q.value = band[1];
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hard, t + op); g.gain.exponentialRampToValueAtTime(0.0001, t + op + af);
    s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + op + af + 0.1);
  }
  const veilig = f => (...a) => { if (!mag.geluid) return; try { f(...a); } catch (e) { if (root.W2 && root.W2.stil) root.W2.stil(e, 'geluid'); } };

  const G = {
    trap: veilig(() => { toon([160, 45], 0.16, 0.5); geruis([2500, 0.8], [0.003, 0.05], 0.25); }),
    paal: veilig(() => { toon([950, 900], 0.7, 0.18, { soort: 'triangle' }); toon([1430, 1400], 0.5, 0.1, { soort: 'triangle' }); toon([2300, 2250], 0.3, 0.05); geruis([400, 0.6], [0.3, 1.0], 0.12, 0.1); }),
    plof: veilig(() => { geruis([220, 0.9], [0.005, 0.16], 0.5); toon([110, 60], 0.14, 0.25); }),
    handen: veilig(() => { geruis([900, 0.7], [0.004, 0.12], 0.35); toon([180, 90], 0.1, 0.2); geruis([600, 0.5], [0.25, 1.2], 0.13, 0.05); }),
    net: veilig(() => geruis([1400, 0.6], [0.01, 0.35], 0.2)),
    goal: veilig(() => {
      geruis([1100, 0.45], [0.12, 2.6], 0.35); geruis([500, 0.5], [0.2, 2.4], 0.25);
      [523, 659, 784, 1047].forEach((f, i) => toon([f, f], 0.32, 0.06, { soort: 'triangle', wacht: 0.05 + i * 0.09 }));
    }),
    oei: veilig(() => { geruis([480, 0.7], [0.3, 1.1], 0.2); toon([420, 260], 0.6, 0.04, { soort: 'triangle', wacht: 0.05 }); }),
    fluit: veilig(() => { toon([2600, 2550], 0.18, 0.08, { soort: 'square' }); toon([2600, 2500], 0.35, 0.08, { soort: 'square', wacht: 0.22 }); }),
    klik: veilig(() => toon([700, 700], 0.05, 0.05, { soort: 'triangle' }))
  };
  /** Trillen (als het mag en kan). */
  G.tril = p => { if (!mag.tril) return; try { if (root.navigator && root.navigator.vibrate) root.navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
  G.zet = (geluid, tril) => { mag.geluid = !!geluid; mag.tril = !!tril; };
  root.VrijeTrapGeluid = G;
})(typeof window !== 'undefined' ? window : globalThis);
