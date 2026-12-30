/* W2 Apps — Hardlopen: runs van een horloge (Garmin of Fitbit) in het logboek zetten. Alleen rekenwerk (geen scherm), zodat de
   tests het kunnen controleren.

   Een run van het horloge: { id, bron, start, eind (ms), sec, m, hart, hartMax }.
   In het logboek krijgt een run er dan bij: horloge (het id), bron (Garmin of Fitbit), van (start in ms), hart, hartMax, stijg, stappen, kcal en reeks (zie stats.js).
   gezien = { id: start }: alles wat al eens binnenkwam. Zo komt een run die je zelf weggooide niet terug. */
(function (root) {
  'use strict';
  const S = typeof module === 'object' && module.exports ? require('./stats.js') : root.W2RunStats;
  const MIN = 60e3, DAG = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const dag = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const rond = n => Math.round(n * 100) / 100;
  const scheelt = (a, b) => Math.abs(a - b) / Math.max(a, b);

  /** De velden voor het logboek. */
  function velden(g) {
    const r = { horloge: g.id, van: g.start, datum: dag(g.start), km: g.m > 0 ? rond(g.m / 1000) : 0, min: rond((g.sec || 0) / 60) };
    if (g.hart) { r.hart = g.hart; r.hartMax = g.hartMax || g.hart; }
    ['stijg', 'stappen', 'kcal'].forEach(k => { if (g[k]) r[k] = g[k]; });
    if (g.bron) r.bron = g.bron;
    if (g.gps) r.gps = 1;   // het horloge gaf ook een route door
    const reeks = S.maakReeks(g);
    if (reeks) r.reeks = reeks;
    return r;
  }

  const overlapt = (a, b) => a.van < b.van + (b.min || 0) * MIN && b.van < a.van + (a.min || 0) * MIN;

  /** Is run r uit het logboek (zelf gelopen met de trainer of ingetypt) dezelfde als de horloge-velden v? */
  function zelfde(r, v) {
    if (r.horloge || r.datum !== v.datum) return false;
    // Met de trainer gelopen: dan weten we wanneer, en moeten de tijden overlappen.
    if (r.van) return overlapt(r, v);
    if (r.km && v.km) return scheelt(r.km, v.km) <= .1;
    return !!r.min && !!v.min && scheelt(r.min, v.min) <= .15;
  }

  /** Horloge-velden bij een bestaande run zetten; wat je zelf invulde blijft staan. oudKm = wat de app tot native 33 van deze run
      maakte (te kort): staat dat er nog precies zo, dan komt de betere afstand ervoor in de plaats. */
  function vulAan(r, v, oudKm) {
    if (oudKm && r.km === oudKm && v.km) r.km = v.km;
    r.horloge = v.horloge;
    r.van = v.van;
    // Zonder eigen afstand ook de tijd van het horloge: anders klopt het tempo niet.
    if (!r.km && v.km) { r.km = v.km; if (v.min) r.min = v.min; }
    if (!r.min) r.min = v.min;
    ['bron', 'hart', 'hartMax', 'stijg', 'stappen', 'kcal', 'reeks', 'gps'].forEach(k => { if (v[k]) r[k] = v[k]; });
    return r;
  }

  /** Nieuwe runs verwerken in log en gezien (die veranderen mee). Geeft { nieuw: [runs], aangevuld }. */
  function verwerk(log, gezien, runs, maakId) {
    const nieuw = [];
    let aangevuld = 0;
    runs.slice().sort((a, b) => a.start - b.start).forEach(g => {
      if (!g || !g.id || !(g.sec >= MIN / 1000)) return;
      const v = velden(g);
      // Al eens binnengekomen (ook als het horloge hem opnieuw instuurt met een ander id): hooguit aanvullen.
      const oud = Object.keys(gezien).find(k => k === g.id || Math.abs(gezien[k] - g.start) < 2 * MIN);
      gezien[g.id] = g.start;
      const bestaand = log.find(r => (oud && r.horloge === oud) || r.horloge === g.id);
      if (bestaand) {
        if (bestaand.bron !== v.bron) return;   // van horloge gewisseld: de run die er al stond telt
        const voor = JSON.stringify(bestaand);
        vulAan(bestaand, v, g.mOud > 0 ? rond(g.mOud / 1000) : 0);
        if (JSON.stringify(bestaand) !== voor) aangevuld++;
        return;
      }
      if (oud) return;   // zelf weggegooid
      if (log.some(r => r.horloge && r.bron !== v.bron && overlapt(r, v))) return;
      const eigen = log.find(r => zelfde(r, v));
      if (eigen) { vulAan(eigen, v); aangevuld++; return; }
      const r = Object.assign({ id: maakId(), t: g.eind || g.start, gevoel: 0, notitie: '', training: '' }, v);
      log.push(r);
      nieuw.push(r);
    });
    return { nieuw, aangevuld };
  }

  /** Ids die niet opnieuw gelezen hoeven te worden: afstand, hartslag en verloop zijn er, of de run is ouder dan twee dagen.
      opnieuw = alles nog een keer lezen (de app telt beter, of je tikte zelf op Nu ophalen). */
  function bekend(log, gezien, nu, opnieuw) {
    if (opnieuw) return Object.keys(gezien).filter(id => !log.some(r => r.horloge === id));
    return Object.keys(gezien).filter(id => {
      const r = log.find(x => x.horloge === id);
      return !r || (r.km && r.hart && r.reeks) || gezien[id] < nu - 2 * DAG;
    });
  }

  /** Health Connect geeft hooguit 30 dagen terug; ouder hoeven we niet te onthouden. */
  function opruimen(gezien, nu) {
    Object.keys(gezien).forEach(id => { if (gezien[id] < nu - 60 * DAG) delete gezien[id]; });
  }

  /** Net met de trainer gelopen en het horloge was eerder: de run r van de trainer bij die horloge-run zetten. Geeft die run of null. */
  function bijHorloge(log, r) {
    const g = log.find(x => x.horloge && zelfde(r, x));
    if (!g) return null;
    if (r.gevoel) g.gevoel = r.gevoel;
    if (r.notitie) g.notitie = r.notitie;
    if (r.training) g.training = r.training;
    if (r.km) g.km = r.km;
    return g;
  }

  const api = { velden, zelfde, verwerk, bekend, opruimen, bijHorloge };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.W2Horloge = api;
})(typeof window !== 'undefined' ? window : globalThis);
