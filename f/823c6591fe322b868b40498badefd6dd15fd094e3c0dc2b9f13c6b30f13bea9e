/* W2 Apps — judo: termen leren. Rekenregels voor de begrippentrainer (tests/judo.test.js).
   Drie manieren: h = herkennen (omdraaikaart), a = andersom (Nederlands → Japans aantikken), i = indelen (wat voor type is het?).
   Per term en per manier een bakje 0–5: goed = een bakje hoger en later terug, fout = terug naar bakje 1. */
(function (root) {
  'use strict';
  const WACHT = [0, 1, 3, 7, 16, 35], VAST = 3, MANIEREN = ['h', 'a', 'i'];
  const dag = (s, n) => { const [y, m, d] = s.split('-').map(Number), x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };
  const norm = s => String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');

  /** De hele lijst zoals jij hem ziet: ingebouwd met jouw aanpassingen, zonder wat je weghaalde, plus je eigen termen. */
  function lijst(vast, d) {
    d = d || {};
    return vast.filter(t => !(d.weg || {})[t.id]).map(t => (d.pas || {})[t.id] ? { ...t, ...d.pas[t.id] } : t)
      .concat((d.eigen || []).map(t => ({ ...t, eigen: true })));
  }
  /** Term bij een naam uit de exameneisen ("uit kesa-gatame" → kesa-gatame). */
  function zoek(termen, naam) {
    const n = norm(String(naam).replace(/^uit /, ''));
    return n ? termen.find(t => norm(t.jp) === n || (t.alias && norm(t.alias) === n)) || null : null;
  }
  const bak = (d, id, m) => (((d.bak || {})[id] || {})[m] || [0, ''])[0];
  const terug = (d, id, m) => (((d.bak || {})[id] || {})[m] || [0, ''])[1];
  const gezien = (d, id, m) => !!((d.bak || {})[id] || {})[m];

  /** Antwoord verwerken. */
  function antwoord(d, id, m, goed, vandaag) {
    const b = goed ? Math.min(5, bak(d, id, m) + 1) : 1;
    d.bak = d.bak || {}; d.bak[id] = d.bak[id] || {};
    d.bak[id][m] = [b, dag(vandaag, goed ? WACHT[b] : 0)];
    return b;
  }
  /** Hoe goed ken je hem? 0 = nieuw, 1 = bezig, 2 = zit erin (in alle drie de manieren bakje 3 of hoger). */
  function stand(d, id) {
    if (!(d.bak || {})[id]) return 0;
    return MANIEREN.every(m => bak(d, id, m) >= VAST) ? 2 : 1;
  }
  function telling(termen, d) { const c = [0, 0, 0]; termen.forEach(t => c[stand(d, t.id)]++); return c; }

  const schud = (l, rnd) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /** Vragen voor een ronde: eerst wat aan herhaling toe is, dan nieuw, dan de rest. manier 'mix' = door elkaar. */
  function ronde(termen, d, manier, n, vandaag, rnd) {
    rnd = rnd || Math.random;
    const ms = manier === 'mix' ? MANIEREN : [manier];
    const alle = schud([].concat(...termen.map(t => ms.map(m => ({ t, m })))), rnd);
    const rang = x => !gezien(d, x.t.id, x.m) ? 1 : terug(d, x.t.id, x.m) <= vandaag ? 0 : 2;
    alle.sort((a, b) => rang(a) - rang(b) || bak(d, a.t.id, a.m) - bak(d, b.t.id, b.m));
    const uit = [], al = new Set();
    for (const x of alle) { if (uit.length >= n) break; if (al.has(x.t.id)) continue; al.add(x.t.id); uit.push(x); }
    return uit;
  }
  /** Vier Japanse termen waaruit je kiest: liefst uit dezelfde soort, anders wordt het te makkelijk. */
  function keuzes(t, termen, rnd) {
    rnd = rnd || Math.random;
    const kan = termen.filter(x => x.id !== t.id && norm(x.jp) !== norm(t.jp) && x.nl !== t.nl);
    const zelfde = schud(kan.filter(x => x.s === t.s), rnd), rest = schud(kan.filter(x => x.s !== t.s), rnd);
    return schud([t].concat(zelfde.concat(rest).slice(0, 3)), rnd);
  }
  /** Knoppen bij indelen: technieken altijd alle tien typen op een vaste plek, andere woorden vier soorten. */
  function indeling(t, soorten, rnd) {
    rnd = rnd || Math.random;
    const tech = Object.keys(soorten).filter(k => soorten[k].t);
    if (tech.includes(t.s)) return tech;
    const rest = Object.keys(soorten).filter(k => !soorten[k].t && k !== t.s);
    return schud([t.s].concat(schud(rest, rnd).slice(0, 3)), rnd);
  }
  /** Goed ingedeeld? Een overname of kanteling die officieel bij een andere groep hoort, telt bij allebei. */
  const deeltGoed = (t, k) => k === t.s || (!!t.ook && k === t.ook);

  const api = { WACHT, VAST, MANIEREN, norm, lijst, zoek, bak, antwoord, stand, telling, ronde, keuzes, indeling, deeltGoed };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JudoLeer = api;
})(typeof window !== 'undefined' ? window : globalThis);
