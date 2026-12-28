/* W2 Apps — judo: trainingsschema naar het examen. Verdeelt wat je nog moet leren over de weken tot je examen.
   Alleen rekenen, geen scherm (tests/judo.test.js). Datums zijn 'YYYY-MM-DD'. */
(function (root) {
  'use strict';
  const FASEN = {
    leren: { naam: 'Leren', emoji: '🌱', uitleg: 'Nieuwe technieken goed in beweging krijgen.' },
    verdiepen: { naam: 'Verdiepen', emoji: '🔧', uitleg: 'Meer richtingen, ook links, en vanuit een echte situatie.' },
    examen: { naam: 'Examenvorm', emoji: '🎯', uitleg: 'Doe elke week een proefexamen en werk weg wat nog hapert.' },
    rust: { naam: 'Laatste week', emoji: '🧘', uitleg: 'Licht trainen: kata doorlopen, termen herhalen, uitgerust naar je examen.' }
  };
  const p2 = n => String(n).padStart(2, '0');
  const lees = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const schrijf = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const plus = (s, n) => { const d = lees(s); d.setDate(d.getDate() + n); return schrijf(d); };
  const maandag = s => plus(s, -((lees(s).getDay() + 6) % 7));
  const STANDAARD = 12, MAX = 104;

  /** Aantal weken van nu tot en met de week van het examen (zonder datum: 12). */
  function aantalWeken(vandaag, examen) {
    if (!examen || examen < vandaag) return STANDAARD;
    const d = Math.round((lees(maandag(examen)) - lees(maandag(vandaag))) / 864e5 / 7) + 1;
    return Math.max(1, Math.min(MAX, d));
  }
  /** Fase per week: rust = laatste week, daarvoor ± een vijfde examenvorm, en de rest leren en verdiepen. */
  function fasen(n) {
    if (n === 1) return ['examen'];
    const ex = Math.max(1, Math.min(6, Math.round(n * .2))), rest = n - 1 - ex, leren = Math.ceil(rest * .65);
    return Array.from({ length: n }, (_, i) => i === n - 1 ? 'rust' : i >= rest ? 'examen' : i < leren ? 'leren' : 'verdiepen');
  }
  /** Een lijst gelijkmatig over weken verdelen: elk onderdeel komt één keer. */
  function spreid(weken, lijst) {
    if (weken.length) lijst.forEach((k, i) => { const w = weken[Math.floor(i * weken.length / lijst.length)]; if (!w.k.includes(k)) w.k.push(k); });
  }
  /**
   * Maakt het schema. items: [{ k, blok, s }] (s = stand 0–3), in de volgorde van het examen.
   * Leren: alles wat nog niet zit. Verdiepen: alles wat nog niet sterk is. Examenvorm: nog eens wat nog niet zit. Laatste week: kata.
   */
  function maak(o) {
    const n = aantalWeken(o.vandaag, o.examen), f = fasen(n), begin = maandag(o.vandaag);
    const weken = f.map((fase, i) => ({ ma: plus(begin, i * 7), fase, k: [], af: {} }));
    const van = fase => weken.filter(w => w.fase === fase);
    ['tachi', 'ne', 'kata'].forEach(blok => {
      const l = o.items.filter(x => x.blok === blok);
      const open = l.filter(x => x.s < 2).sort((a, b) => a.s - b.s).map(x => x.k), nietSterk = l.filter(x => x.s < 3).map(x => x.k);
      spreid(van('leren'), open);
      spreid(van('verdiepen'), nietSterk);
      spreid(van('examen'), open.length || !van('leren').length ? open : nietSterk);
      if (blok === 'kata') spreid(van('rust'), l.map(x => x.k));
    });
    return { gemaakt: o.vandaag, examen: o.examen || '', programma: o.programma || '', weken };
  }
  /** De week waar we nu in zitten, of null. */
  const dezeWeek = (plan, vandaag) => (plan && plan.weken || []).find(w => w.ma === maandag(vandaag)) || null;
  /** Past het schema nog bij je examen (datum, dan, en niet afgelopen)? */
  const klopt = (plan, o) => !!plan && plan.examen === (o.examen || '') && plan.programma === (o.programma || '') && !!dezeWeek(plan, o.vandaag);

  const api = { FASEN, maandag, plus, aantalWeken, fasen, maak, dezeWeek, klopt };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JudoSchema = api;
})(typeof window !== 'undefined' ? window : globalThis);
