// Ontwikkeling alleen voor de ontwikkelaar (Wouter). De taken staan versleuteld in taken.dicht.js en gaan alleen open
// met de ontwikkelaarscode, die één keer op Wouters telefoon is ingevuld (Instellingen › 7× op het versienummer tikken).
// Zonder code is er geen Ontwikkeling: geen kaart op het overzicht, geen 🛠-lijst in Taken, geen regel in Instellingen.
// Ook in node te gebruiken (tests/ontwikkeling.test.js, tools/ontwikkeling/versleutel.js).
(function (root) {
  'use strict';
  const C = (root.crypto && root.crypto.subtle) ? root.crypto : require('crypto').webcrypto;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const SLEUTEL = 'ontwikkelaar';   // W2D-sleutel met de code op dit apparaat

  const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const toB64 = u8 => typeof Buffer !== 'undefined' ? Buffer.from(u8).toString('base64') : btoa(String.fromCharCode.apply(null, Array.from(u8)));
  const fromB64 = s => typeof Buffer !== 'undefined' ? new Uint8Array(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), ch => ch.charCodeAt(0));

  async function sleutel(code, salt) {
    const basis = await C.subtle.importKey('raw', enc.encode(norm(code)), 'HKDF', false, ['deriveKey']);
    return C.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('w2-ontwikkeling') }, basis, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  /** Inhoud (object) versleutelen met de code → {v, salt, iv, data}. */
  async function dicht(inhoud, code) {
    const salt = C.getRandomValues(new Uint8Array(16)), iv = C.getRandomValues(new Uint8Array(12));
    const ct = await C.subtle.encrypt({ name: 'AES-GCM', iv }, await sleutel(code, salt), enc.encode(JSON.stringify(inhoud)));
    return { v: 1, salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(ct)) };
  }

  /** Openen; gooit een fout bij een verkeerde code. */
  async function open(blob, code) {
    const pt = await C.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(blob.iv) }, await sleutel(code, fromB64(blob.salt)), fromB64(blob.data));
    return JSON.parse(dec.decode(pt));
  }

  /** In de app: met de code op dit apparaat de taken openen (window.W2Taken). Geen of foute code → null. */
  async function laad() {
    if (root.W2Taken) return root.W2Taken;
    const D = root.W2D, code = D && D.get(SLEUTEL, '');
    if (!code || !root.W2TakenDicht) return null;
    try { root.W2Taken = await open(root.W2TakenDicht, code); return root.W2Taken; } catch (e) { return null; }
  }

  /** Code invullen op dit apparaat. true als hij klopt (dan bewaard), anders niets bewaard. */
  async function zet(code) {
    if (!root.W2TakenDicht || !norm(code)) return false;
    try { root.W2Taken = await open(root.W2TakenDicht, code); } catch (e) { return false; }
    root.W2D.set(SLEUTEL, norm(code));
    return true;
  }
  function uit() { root.W2D.set(SLEUTEL, ''); delete root.W2Taken; }

  /** Onderblad om de code in te vullen (Instellingen, Ontwikkeling). */
  async function vraag() {
    const UI = root.UI;
    const r = await UI.sheet('Ontwikkelaar', '<div class="muted">Alleen voor de ontwikkelaar van W2 Apps. Vul je ontwikkelaarscode in.</div><label class="f">Code<input class="in" name="c" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX"></label>',
      [{ label: 'Annuleren', value: null, kind: 'q' }, { label: 'Openen', value: 'ok' }], { focus: true }).done;
    if (r.value !== 'ok') return false;
    const ok = await zet(r.form.c);
    UI.toast(ok ? 'Ontwikkeling staat aan op deze telefoon.' : 'Die code klopt niet.', 3000);
    return ok;
  }

  const api = { dicht, open, laad, zet, uit, vraag, norm, SLEUTEL };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.W2Ontw = api;
})(typeof window !== 'undefined' ? window : globalThis);
