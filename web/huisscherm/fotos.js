/* W2 Apps — Huisscherm: foto's van je telefoon naar de tv. Alles gaat versleuteld en in stukjes over de spelverbinding (W2Groep); er blijft
   niets op internet staan. De tv bewaart ze zelf (IndexedDB), hooguit MAX. Het in- en uitpakken is los te testen: tests/huisscherm.test.js. */
(function (root) {
  'use strict';
  const STUK = 24000, MAX = 60, GROOTST = 1500000;
  const knip = (id, tekst) => { const n = Math.ceil(tekst.length / STUK); return Array.from({ length: n }, (_, i) => ({ t: 'foto', id, i, n, d: tekst.slice(i * STUK, (i + 1) * STUK) })); };
  /** Stukjes verzamelen; neem(plek, bericht) geeft de hele foto (data-url) zodra alles er is, 'fout' bij onzin, anders null. */
  function doos() {
    const m = new Map();
    return function neem(plek, b) {
      if (!b || typeof b.id !== 'string' || typeof b.d !== 'string' || !(b.n > 0 && b.n * STUK <= GROOTST + STUK) || !(b.i >= 0 && b.i < b.n) || b.d.length > STUK) return 'fout';
      const k = plek + ':' + b.id; if (!m.has(k)) { if (m.size > 6) m.clear(); m.set(k, Array(b.n)); } const l = m.get(k); if (l.length !== b.n) return 'fout'; l[b.i] = b.d; for (let i = 0; i < l.length; i++) if (l[i] == null) return null; m.delete(k); const t = l.join(''); return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(t) ? t : 'fout';
    };
  }
  root.TVFoto = { STUK, MAX, knip, doos };
  if (typeof module !== 'undefined' && module.exports) { module.exports = root.TVFoto; return; }

  // ---------------------------------------------------------------- bewaren op de tv
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, nee) => { const r = indexedDB.open('w2tv-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => nee(r.error); }));
  const doe = async (soort, f) => { const d = await db(); return new Promise((ok, nee) => { const t = d.transaction('f', soort), r = f(t.objectStore('f')); t.oncomplete = () => ok(r && r.result); t.onerror = () => nee(t.error); }); };
  Object.assign(root.TVFoto, {
    alle: () => doe('readonly', s => s.getAll()), wis: () => doe('readwrite', s => s.clear()), weg: id => doe('readwrite', s => s.delete(id)),
    async bewaar(url) { const l = await this.alle(); for (const x of l.sort((a, b) => a.t - b.t).slice(0, Math.max(0, l.length - MAX + 1))) await this.weg(x.id); await doe('readwrite', s => s.put({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), t: Date.now(), url })); },
    /** Foto verkleinen tot wat een tv laat zien. */
    async klein(file) { const u = URL.createObjectURL(file); try { const im = new Image(); im.src = u; await im.decode(); const s = Math.min(1, 1280 / im.naturalWidth, 960 / im.naturalHeight), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); let k = 0.8, t = c.toDataURL('image/jpeg', k); while (t.length > GROOTST && k > 0.3) { k -= 0.15; t = c.toDataURL('image/jpeg', k); } return t; } finally { URL.revokeObjectURL(u); } }
  });
})(typeof window !== 'undefined' ? window : globalThis);
