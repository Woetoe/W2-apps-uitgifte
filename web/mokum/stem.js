/* Mokum bij Nacht — echte stemmen: de telefoon leest voor wat iemand zegt. Alleen als er een Nederlandse stem op het toestel staat; anders hoor je het oude gebrabbel.
   In de Android-app is er één stem (W2Native.spreek); in de browser krijgt iedereen zijn eigen toonhoogte en tempo. */
const TOON = { ed: [.85, .98], daan: [1.05, 1.1], henk: [.75, .95], arie: [.7, 1.08], cor: [.65, .85], zanten: [.6, .88], yusuf: [.95, 1.08], annie: [1.25, .88], toos: [1.3, 1.1], riet: [1.15, 1.05], samira: [1.2, 1.12], ludo: [.8, .92], tel: [1.25, .9], jij: [1.1, 1.1], sem: [1.05, 1.2], sjaan: [1.1, 1], koster: [.7, .85], rijk: [.8, 1.05] };
export const stem = {
  aan: true, laatste: 0,
  nl() { if (!window.speechSynthesis) return null; const l = speechSynthesis.getVoices().filter(v => /^nl([-_]|$)/i.test(v.lang)); return l.find(v => /nl[-_]NL/i.test(v.lang)) || l[0] || null; },
  kan() { return !!(window.W2Native && W2Native.spreek) || !!this.nl(); },
  /** Geeft true als er echt gesproken wordt. */
  zeg(tekst, wie) {
    if (!this.aan || !tekst || /^woef/i.test(tekst)) return false; const t = String(tekst).replace(/[“”"]/g, '').replace(/€\s?(\d+)/g, '$1 euro');
    try { if (window.W2Native && W2Native.spreek) { W2Native.spreek(t); return true; } const v = this.nl(); if (!v) return false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), [h, r] = TOON[wie] || [.8 + (String(wie || '').length * 37 % 60) / 100, 1.05]; u.voice = v; u.lang = v.lang; u.pitch = h; u.rate = r; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  },
  stop() { try { if (window.W2Native && W2Native.spreekStop) W2Native.spreekStop(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* er sprak niemand: niet erg */ } }
};
if (window.speechSynthesis && speechSynthesis.getVoices) speechSynthesis.getVoices();   // sommige browsers laden de stemmen pas na de eerste vraag
