/* W2 Apps — Bierkeuze: beheer door Tessa (in de pagina window.BierBeheer; los te testen in node: tests/bier-beheer.test.js).

   Idee: de kennis van Tessa is leidend, niet die van de app of van Claude. Wat anderen aanpassen (smaakprofiel van een
   gerecht, 👍/👎, ingesproken feedback, bierprofielen, scoring) telt meteen voor henzelf, maar voor iedereen pas als
   Tessa het goedkeurt. Wat langs haar moet, stelt ze zelf in (standaard alles).

   Hoe het veilig blijft zonder accounts: Tessa's telefoon heeft een eigen sleutelpaar (ECDSA P-256). De publieke helft
   staat in de app (BEHEER.sleutel hieronder). Elk besluit van Tessa wordt ondertekend en in Firebase gezet onder /b/k.
   Iedereen mag daar schrijven, maar de app telt alleen wat met haar sleutel ondertekend is. Een besluit gooit nooit
   iets weg en kan niet overschreven worden (regels: alleen nieuw); het nieuwste besluit per onderwerp telt (tt).

   Voorstellen (iedereen, zonder naam, per telefoon):
     /b/g/<gerecht>/<apparaat>   aangepast smaakprofiel van een gerecht      (bestond al)
     /b/e/<gerecht--bier>/<app>  👍/👎 van een bier bij een gerecht          (bestond al; nu met notitie n)
     /b/p/<bier>/<apparaat>      bierprofiel (aangepast, of nieuw bier van een foto)
     /b/s/<apparaat>             scoring van die telefoon/groep
     /b/n/<apparaat>/<id>        ingesproken feedback als tekst
   Besluiten van Tessa: /b/k/<id> = { d: JSON-tekst, s: handtekening (base64), t: servertijd }
     d = { v: 1, tt, soort: 'regels'|'g'|'e'|'bier'|'stijl'|'scoring'|'notitie', sleutel, besluit: 'ok'|'af', voor, … } */
(function (root) {
  'use strict';

  /** Wie de kennis beheert. sleutel = publieke sleutel (SPKI, base64) van haar telefoon; leeg = nog niet ingesteld. */
  const BEHEER = { naam: 'Tessa', sleutel: '' };

  const SOORTEN = { g: 'Smaakprofielen van gerechten', e: '👍/👎 en ingesproken feedback', bier: 'Bieren en hun smaakprofiel', scoring: 'De scoring (gewichten, zeshoek, drempels, aroma\'s)' };
  const STANDAARD_LANGS = { g: true, e: true, bier: true, scoring: true };
  const PROFIEL_VELDEN = ['abv', 'body', 'koolzuur', 'zoet', 'zuur', 'zout', 'pikant', 'vet', 'bitter'];

  const subtle = () => (root.crypto && root.crypto.subtle) || (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle);
  const b64 = buf => { let s = ''; new Uint8Array(buf).forEach(b => { s += String.fromCharCode(b); }); return (typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64')); };
  const unb64 = t => { const s = typeof atob === 'function' ? atob(t) : Buffer.from(t, 'base64').toString('binary'); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const ALG = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
  const enc = t => new TextEncoder().encode(t);
  const sleutelNorm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  const bierSleutel = b => b && b.bierId ? 'b-' + sleutelNorm(b.bierId) : 'n-' + sleutelNorm(b && b.naam);

  // ---------------------------------------------------------------- sleutels en handtekeningen
  async function maakSleutel() {
    const kp = await subtle().generateKey(ALG, true, ['sign', 'verify']);
    const pub = b64(await subtle().exportKey('spki', kp.publicKey));
    const priv = await subtle().exportKey('jwk', kp.privateKey);
    return { pub, priv };
  }
  async function onderteken(priv, d) {
    const key = await subtle().importKey('jwk', priv, ALG, false, ['sign']);
    const tekst = JSON.stringify(d);
    return { d: tekst, s: b64(await subtle().sign(SIG, key, enc(tekst))) };
  }
  const pubCache = {};
  async function klopt(pub, entry) {
    if (!pub || !entry || typeof entry.d !== 'string' || typeof entry.s !== 'string') return false;
    try {
      const key = pubCache[pub] || (pubCache[pub] = await subtle().importKey('spki', unb64(pub), ALG, false, ['verify']));
      return await subtle().verify(SIG, key, unb64(entry.s), enc(entry.d));
    } catch (e) { return false; }
  }
  /** Ruwe /b/k → alleen de ondertekende besluiten, ontleed, oudste eerst. */
  async function geldig(rawK, pub) {
    const out = [];
    for (const [id, e] of Object.entries(rawK || {})) {
      if (!(await klopt(pub, e))) continue;
      let d; try { d = JSON.parse(e.d); } catch (x) { continue; }
      if (!d || d.v !== 1 || !d.soort || typeof d.tt !== 'number') continue;
      out.push(Object.assign({ id }, d));
    }
    return out.sort((a, b) => a.tt - b.tt);
  }

  // ---------------------------------------------------------------- kennis = het nieuwste besluit per onderwerp
  // Per soort besluit: wat een goedkeuring (ok) of afwijzing met de kennis doet.
  const KENNIS = {
    g(k, d, sl, ok) { if (ok && d.d) k.g[sl] = { gerecht: sl, basis: d.basis || '', d: d.d, kenPlus: d.kp || [], kenMin: d.km || [], tekst: d.tekst || '' }; else delete k.g[sl]; },
    e(k, d, sl, ok) { if (ok && (d.o === 1 || d.o === -1)) k.e[sl] = { bier: d.bier, stijl: d.stijl || '', gerecht: d.gerecht, gerechtNaam: d.gnaam || '', basis: d.basis || '', oordeel: d.o, w: 3, tessa: true }; else delete k.e[sl]; },
    bier(k, d, sl, ok) { if (ok && d.profiel) k.bier[sl] = { naam: d.naam, stijl: d.stijl, bierId: d.bierId || '', profiel: d.profiel }; else delete k.bier[sl]; },
    stijl(k, d, sl, ok) { if (ok && d.profiel) k.stijl[sl] = d.profiel; else delete k.stijl[sl]; },
    scoring(k, d, sl, ok) { if (sl === 'officieel') k.scoring = ok && d.inst ? d.inst : null; },
  };

  function kennis(besluiten) {
    const k = { langs: Object.assign({}, STANDAARD_LANGS), g: {}, e: {}, bier: {}, stijl: {}, scoring: null, besluit: {}, aantal: 0, laatst: 0 };
    (besluiten || []).forEach(d => {
      const sl = String(d.sleutel || '');
      k.besluit[d.soort + ':' + sl] = { besluit: d.besluit, voor: +d.voor || 0, tt: d.tt };
      k.laatst = Math.max(k.laatst, d.tt);
      if (d.soort === 'regels' && d.langs) { Object.keys(STANDAARD_LANGS).forEach(x => { if (typeof d.langs[x] === 'boolean') k.langs[x] = d.langs[x]; }); return; }
      const zet = Object.prototype.hasOwnProperty.call(KENNIS, d.soort) && KENNIS[d.soort];
      if (zet) zet(k, d, sl, d.besluit === 'ok');
    });
    k.aantal = Object.keys(k.g).length + Object.keys(k.e).length + Object.keys(k.bier).length + Object.keys(k.stijl).length + (k.scoring ? 1 : 0);
    return k;
  }

  /** Wat de app voor iedereen meetelt: per soort de goedgekeurde kennis, of (als het niet langs Tessa hoeft) de ruwe bijdragen. */
  function voorScoring(ied, kn) {
    const leeg = { g: [], e: [], mensen: 0 };
    ied = ied || leeg; kn = kn || kennis([]);
    const g = kn.langs.g ? Object.values(kn.g).map(x => Object.assign({ tessa: true }, x)) : (ied.g || []);
    const e = kn.langs.e ? Object.values(kn.e) : (ied.e || []);
    return { g, e, mensen: kn.langs.g && kn.langs.e ? 0 : ied.mensen || 0, tessa: kn.aantal };
  }

  /** Bibliotheek bijwerken met Tessa's bieren en stijlen (in BierData, in het geheugen). */
  function bibliotheek(BD, kn) {
    if (!BD || !kn) return;
    Object.entries(kn.stijl || {}).forEach(([id, p]) => { if (BD.STIJL[id]) BD.STIJL[id].p = Object.assign({}, BD.STIJL[id].p, p, { aroma: Object.assign({}, p.aroma || {}) }); });
    Object.values(kn.bier || {}).forEach(b => {
      const p = Object.assign({}, b.profiel, { aroma: Object.assign({}, (b.profiel && b.profiel.aroma) || {}) });
      let x = b.bierId ? BD.BIEREN.find(y => y.id === b.bierId) : BD.BIEREN.find(y => sleutelNorm(y.naam) === sleutelNorm(b.naam));
      if (x) { x.p = p; x.a = null; if (b.stijl && BD.STIJL[b.stijl]) x.stijl = b.stijl; x.tessa = true; }
      else if (b.naam && BD.STIJL[b.stijl]) BD.BIEREN.push({ id: 'k-' + sleutelNorm(b.naam), naam: b.naam, stijl: b.stijl, p, a: null, alias: [], tessa: true });
    });
  }
  /** Profiel van Tessa voor dit bier (uit de kast of de kaart), of null. */
  function bierVanTessa(kn, b) {
    if (!kn || !b) return null;
    return (b.bierId && kn.bier['b-' + sleutelNorm(b.bierId)]) || kn.bier['n-' + sleutelNorm(b.naam)] || null;
  }

  // ---------------------------------------------------------------- voorstellen
  const compact = p => { const o = {}; PROFIEL_VELDEN.forEach(f => { if (p && p[f] != null) o[f] = Math.round(+p[f] * 10) / 10; }); o.aroma = Object.assign({}, (p && p.aroma) || {}); return o; };
  const naarVoorstelBier = b => ({ naam: String(b.naam || '').slice(0, 58), stijl: String(b.stijl || '').slice(0, 30), id: String(b.bierId || '').slice(0, 30), p: compact(b.profiel), nieuw: b.nieuw ? 1 : 0 });
  const naarVoorstelScoring = inst => ({ inst: JSON.stringify(inst || {}).slice(0, 6000) });
  const naarNotitie = n => ({ tekst: String(n.tekst || '').slice(0, 480), bier: String(n.bier || '').slice(0, 58), gerecht: String(n.gerecht || '').slice(0, 78) });

  /** Wachtrij voor Tessa uit de ruwe /b en de kennis. Elk item: {soort, sleutel, t, n, …}. Al beslist (na het laatste voorstel) = weg. */
  function wachtrij(raw, kn) {
    raw = raw || {}; kn = kn || kennis([]);
    const al = (soort, sleutel, t) => { const b = kn.besluit[soort + ':' + sleutel]; return b && b.voor >= t; };
    const uit = [];
    const per = v => Object.entries(v || {}).filter(([, x]) => x && typeof x === 'object');
    per(raw.g).forEach(([gerecht, devs]) => {
      const l = per(devs).map(([dev, x]) => Object.assign({ dev }, x)).filter(x => x.d);
      if (!l.length) return;
      const t = Math.max(...l.map(x => +x.t || 0));
      if (al('g', gerecht, t)) return;
      const d = {};
      ['i', 'zoet', 'zuur', 'zout', 'pikant', 'vet', 'bitter'].forEach(f => { const gem = l.reduce((s, x) => s + (+(x.d || {})[f] || 0), 0) / l.length; const st = gem >= 0 ? Math.floor(gem + 0.5) : -Math.floor(-gem + 0.5); if (st) d[f] = st; });
      const telt = k => { const m = {}; l.forEach(x => (Array.isArray(x[k]) ? x[k] : Object.values(x[k] || {})).forEach(y => { m[y] = (m[y] || 0) + 1; })); return Object.keys(m).filter(y => m[y] * 2 >= l.length); };
      uit.push({ soort: 'g', sleutel: gerecht, t, n: l.length, basis: l.map(x => x.basis).find(Boolean) || '', d, kp: telt('kp'), km: telt('km') });
    });
    per(raw.e).forEach(([paar, devs]) => {
      const l = per(devs).map(([dev, x]) => Object.assign({ dev }, x)).filter(x => x.o === 1 || x.o === -1);
      if (!l.length) return;
      const t = Math.max(...l.map(x => +x.t || 0));
      if (al('e', paar, t)) return;
      const plus = l.filter(x => x.o > 0).length, min = l.length - plus, laatste = l.slice().sort((a, b) => (b.t || 0) - (a.t || 0))[0];
      uit.push({ soort: 'e', sleutel: paar, t, n: l.length, plus, min, bier: laatste.bier, stijl: laatste.stijl || '', gerecht: laatste.gerecht || '', gnaam: laatste.gnaam || '', basis: laatste.basis || '', notities: l.map(x => x.n).filter(Boolean) });
    });
    per(raw.p).forEach(([sl, devs]) => {
      const l = per(devs).map(([dev, x]) => Object.assign({ dev }, x)).filter(x => x.p && x.naam);
      if (!l.length) return;
      const t = Math.max(...l.map(x => +x.t || 0));
      if (al('bier', sl, t)) return;
      const laatste = l.slice().sort((a, b) => (b.t || 0) - (a.t || 0))[0];
      uit.push({ soort: 'bier', sleutel: sl, t, n: l.length, naam: laatste.naam, stijl: laatste.stijl, bierId: laatste.id || '', profiel: laatste.p, nieuw: !!laatste.nieuw });
    });
    per(raw.s).forEach(([dev, x]) => {
      if (!x.inst) return;
      const t = +x.t || 0, sl = 'van-' + dev;
      if (al('scoring', sl, t)) return;
      let inst = null; try { inst = JSON.parse(x.inst); } catch (e) { return; }
      if (!inst || !Object.keys(inst).length) return;
      uit.push({ soort: 'scoring', sleutel: sl, t, n: 1, inst });
    });
    per(raw.n).forEach(([dev, notes]) => per(notes).forEach(([id, x]) => {
      if (!x.tekst) return;
      const t = +x.t || 0, sl = dev + '-' + id;
      if (al('notitie', sl, t)) return;
      uit.push({ soort: 'notitie', sleutel: sl, t, n: 1, tekst: x.tekst, bier: x.bier || '', gerecht: x.gerecht || '' });
    }));
    return uit.sort((a, b) => b.t - a.t);
  }

  /** Besluit (nog niet ondertekend). extra = wat er goedgekeurd wordt (profiel, d, inst…). */
  /** Wat er per soort voorstel in een goedkeuring komt. */
  const BESLUIT_VELDEN = new Map([
    ['g', item => ({ d: item.d, kp: item.kp || [], km: item.km || [], basis: item.basis || '', tekst: item.tekst || '' })],
    ['e', item => ({ bier: item.bier, stijl: item.stijl, gerecht: item.gerecht, gnaam: item.gnaam, basis: item.basis, o: item.plus >= item.min ? 1 : -1 })],
    ['bier', item => ({ naam: item.naam, stijl: item.stijl, bierId: item.bierId || '', profiel: item.profiel })],
    ['scoring', item => ({ inst: item.inst })]
  ]);
  function besluit(item, ok, extra, nu) {
    const d = { v: 1, tt: nu || Date.now(), soort: item.soort, sleutel: item.sleutel, besluit: ok ? 'ok' : 'af', voor: item.t || 0 };
    if (!ok) return d;
    const velden = BESLUIT_VELDEN.get(item.soort);
    return Object.assign(d, velden ? velden(item) : {}, extra || {});
  }
  /** Scoring goedkeuren = officieel voor iedereen (sleutel 'officieel'), en het voorstel afvinken. */
  const scoringOfficieel = (inst, nu) => ({ v: 1, tt: nu || Date.now(), soort: 'scoring', sleutel: 'officieel', besluit: 'ok', voor: 0, inst });
  const regelsBesluit = (langs, nu) => ({ v: 1, tt: nu || Date.now(), soort: 'regels', sleutel: 'regels', besluit: 'ok', voor: 0, langs });

  const api = { BEHEER, SOORTEN, STANDAARD_LANGS, sleutelNorm, bierSleutel, maakSleutel, onderteken, klopt, geldig, kennis, voorScoring, bibliotheek, bierVanTessa,
    compact, naarVoorstelBier, naarVoorstelScoring, naarNotitie, wachtrij, besluit, scoringOfficieel, regelsBesluit };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BierBeheer = api;
})(typeof window !== 'undefined' ? window : this);
