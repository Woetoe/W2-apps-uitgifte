/* W2 Apps — Hardlopen: rekenwerk voor de statistieken (geen scherm, zodat de tests het kunnen controleren).

   Een run uit het logboek: { id, datum, km, min, hart, hartMax, stijg, stappen, kcal, van, reeks }.
   reeks = { s, m, h }: per stapje van s seconden de meters en de hartslag (null = niet gemeten). Alleen runs van een
   horloge hebben een reeks; zonder reeks vallen kilometertijden, zones en grafieken gewoon weg. */
(function (root) {
  'use strict';
  const DAG = 864e5;
  const som = a => a.reduce((s, x) => s + (x || 0), 0);
  const gem = a => (a.length ? som(a) / a.length : 0);
  const rond = (n, d) => { const f = 10 ** (d || 0); return Math.round(n * f) / f; };
  const ms = datum => { const [j, m, d] = datum.split('-').map(Number); return new Date(j, m - 1, d, 12).getTime(); };
  const maandag = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7, 12).getTime(); };
  const mmss = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  /** Op volgorde van lopen, oudste eerst. */
  const opTijd = log => log.slice().sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : (a.van || a.t || 0) - (b.van || b.t || 0)));
  const eerder = (log, r) => { const l = opTijd(log); return l.slice(0, l.indexOf(r)); };

  /** De reeks van een run van het horloge klein maken voor het logboek. Zonder bruikbare afstand per stapje blijft m weg. */
  function maakReeks(g) {
    const x = g.reeks;
    if (!x || !x.s) return null;
    const uit = { s: x.s };
    if (x.v && (x.grof || !x.m)) {
      // De afstand kwam in grote brokken: de snelheid geeft het verloop, de totale afstand de schaal.
      const m = x.v.map(v => (v || 0) * x.s), tot = som(m);
      if (tot > 0) uit.m = m.map(v => rond(v * (g.m > 0 ? g.m / tot : 1), 1));
    } else if (x.m && !x.grof) uit.m = x.m;
    if (x.h) uit.h = x.h;
    return uit.m || uit.h ? uit : null;
  }

  const heeftVerloop = r => !!(r.reeks && r.reeks.m);
  /** Stilstaan (minder dan 0,5 meter per seconde) telt niet mee in kilometertijden. */
  const loopt = (r, i) => r.reeks.m[i] / r.reeks.s >= .5;

  const tempo = r => (r.km && r.min ? r.min * 60 / r.km : 0);
  /** Meter per hartslag: hoe ver je komt op één slag. Hoger = fitter. */
  const perSlag = r => (r.km && r.min && r.hart ? r.km * 1000 / (r.min * r.hart) : 0);
  const cadans = r => (r.stappen && r.min ? r.stappen / r.min : 0);
  const paslengte = r => (r.stappen && r.km ? r.km * 1000 / r.stappen : 0);

  /** Tijd en hartslag per kilometer; het laatste stuk is korter (m < 1000). */
  function splits(r) {
    if (!heeftVerloop(r)) return [];
    const { s, m, h } = r.reeks, uit = [];
    let nu = { m: 0, sec: 0, slag: 0, hsec: 0 };
    const klaar = () => { uit.push({ km: uit.length + 1, m: Math.round(nu.m), sec: nu.sec, tempo: nu.sec / nu.m * 1000, hart: nu.hsec ? Math.round(nu.slag / nu.hsec) : 0 }); nu = { m: 0, sec: 0, slag: 0, hsec: 0 }; };
    m.forEach((stuk, i) => {
      if (!loopt(r, i)) return;
      let rest = stuk;
      while (rest > 0) {
        const deel = Math.min(rest, 1000 - nu.m), sec = deel / stuk * s;
        nu.m += deel; nu.sec += sec;
        if (h && h[i]) { nu.slag += h[i] * sec; nu.hsec += sec; }
        rest -= deel;
        if (nu.m >= 1000 - 1e-6) klaar();
      }
    });
    if (nu.m >= 100) klaar();
    return uit;
  }

  /** Snelste tijd (sec) over deze afstand in één run, met stilstaan erbij. 0 = de run is te kort. */
  function beste(r, meter) {
    if (!(r.km * 1000 >= meter * .995)) return 0;
    // Geen verloop: je gemiddelde tempo haalde je in elk geval.
    if (!heeftVerloop(r)) return r.min ? tempo(r) * meter / 1000 : 0;
    const { s, m } = r.reeks;
    let best = Infinity, tot = 0, a = 0;
    for (let b = 0; b < m.length; b++) {
      tot += m[b];
      while (tot - m[a] >= meter) { tot -= m[a]; a++; }
      if (tot < meter) continue;
      // Het teveel gaat eraf bij het langzaamste uiteinde.
      const over = tot - meter, traag = Math.min(m[a], m[b]) || Math.max(m[a], m[b]);
      best = Math.min(best, (b - a + 1) * s - Math.min(1, over / traag) * s);
    }
    return best < Infinity ? best : r.min ? tempo(r) * meter / 1000 : 0;
  }

  const ZONES = [
    { naam: 'Heel rustig', van: 0 }, { naam: 'Rustig', van: .6 }, { naam: 'Stevig', van: .7 }, { naam: 'Zwaar', van: .8 }, { naam: 'Maximaal', van: .9 }
  ];
  /** Seconden per hartslagzone bij deze maximale hartslag, of null zonder meting. */
  function zones(r, max) {
    if (!r.reeks || !r.reeks.h || !max) return null;
    const uit = ZONES.map(() => 0);
    r.reeks.h.forEach(h => { if (h) uit[ZONES.reduce((z, x, i) => (h >= x.van * max ? i : z), 0)] += r.reeks.s; });
    return uit;
  }
  /** Hoogste hartslag die we ooit zagen; een betere schatting hebben we niet zonder dat je hem zelf invult. */
  const hoogsteHart = log => Math.max(0, ...log.map(r => r.hartMax || 0));

  /** Eerste en tweede helft: { tempo1, tempo2, zakt } waarbij zakt = hoeveel procent minder ver per hartslag. Null als het niet kan. */
  function helften(r) {
    if (!heeftVerloop(r)) return null;
    const ix = r.reeks.m.map((_, i) => i).filter(i => loopt(r, i));
    if (ix.length * r.reeks.s < 600) return null;
    const deel = lijst => {
      const m = som(lijst.map(i => r.reeks.m[i])), h = r.reeks.h ? lijst.map(i => r.reeks.h[i]).filter(Boolean) : [];
      return { tempo: lijst.length * r.reeks.s / m * 1000, hart: h.length ? gem(h) : 0, slag: h.length ? m / (lijst.length * r.reeks.s / 60 * gem(h)) : 0 };
    };
    const a = deel(ix.slice(0, ix.length >> 1)), b = deel(ix.slice(ix.length >> 1));
    return { tempo1: a.tempo, tempo2: b.tempo, hart1: a.hart, hart2: b.hart, slag1: a.slag, slag2: b.slag, zakt: a.slag && b.slag ? (a.slag - b.slag) / a.slag * 100 : null };
  }

  // ---------------------------------------------------------------- hartslag en snelheid samen
  const heeftBeide = r => heeftVerloop(r) && !!r.reeks.h && r.reeks.h.some(Boolean);
  /** Per stapje een gladgestreken waarde (over ± een minuut): 'tempo' (sec per km), 'hart' of 'slag' (meter per hartslag). null = stilstaan of niet gemeten. */
  function langs(r, wat) {
    const x = r.reeks || {}, n = (x.m || x.h || []).length, breed = Math.max(1, Math.round(30 / (x.s || 10)));
    return Array.from({ length: n }, (_, i) => {
      const a = Math.max(0, i - breed), b = i + breed + 1, m = x.m ? x.m.slice(a, b) : [], h = (x.h || []).slice(a, b).filter(Boolean);
      const v = m.length ? som(m) / (m.length * x.s) : 0, hart = h.length ? gem(h) : 0;
      if (wat === 'hart') return hart || null;
      if (v < .8) return null;
      return wat === 'slag' ? (hart ? v * 60 / hart : null) : 1000 / v;
    });
  }
  /** Tijd en hartslag per tempo: { '330': { sec, slag } } met vakken van `vak` seconden per km. De eerste 3 minuten tellen
      niet mee: dan moet je hart nog op gang komen. Wandelen (langzamer dan 10 min per km) ook niet. */
  function perTempo(r, vak) {
    const uit = {};
    if (!heeftBeide(r)) return uit;
    const t = langs(r, 'tempo'), h = langs(r, 'hart'), s = r.reeks.s;
    t.forEach((x, i) => {
      if (i * s < 180 || !x || x > 600 || !h[i] || !loopt(r, i)) return;
      const k = Math.floor(x / vak) * vak, o = uit[k] = uit[k] || { sec: 0, slag: 0 };
      o.sec += s; o.slag += h[i] * s;
    });
    return uit;
  }
  /** Hartslag bij elk tempo in deze run: [{ van, tot, sec, hart }], snelste eerst; een tempo telt vanaf een minuut. */
  const hartBijTempo = r => Object.entries(perTempo(r, 15)).filter(([, o]) => o.sec >= 60).map(([k, o]) => ({ van: +k, tot: +k + 15, sec: o.sec, hart: o.slag / o.sec })).sort((a, b) => a.van - b.van);
  /** Zelfde tempo, andere hartslag? Laatste 4 weken naast de 4 ervoor: [{ van, tot, nu, toen (0 = te weinig gelopen) }]. */
  function zelfdeTempo(log, nu) {
    const tel = runs => runs.reduce((a, r) => { Object.entries(perTempo(r, 30)).forEach(([k, o]) => { const x = a[k] = a[k] || { sec: 0, slag: 0 }; x.sec += o.sec; x.slag += o.slag; }); return a; }, {});
    const a = tel(tussen(log, 0, 27, nu)), b = tel(tussen(log, 28, 55, nu)), goed = o => (o && o.sec >= 300 ? o.slag / o.sec : 0);
    return Object.keys(a).filter(k => goed(a[k])).map(k => ({ van: +k, tot: +k + 30, nu: goed(a[k]), toen: goed(b[k]) })).sort((x, y) => x.van - y.van);
  }

  /** Eerdere runs die op deze lijken: afstand hooguit 15% anders. Nieuwste eerst. */
  function lijkend(log, r) {
    if (!r.km || !r.min) return [];
    return eerder(log, r).filter(x => x.km && x.min && Math.abs(x.km - r.km) <= r.km * .15).reverse();
  }
  const vorige = (log, r) => eerder(log, r).filter(x => x.km && x.min).pop() || null;

  /** Gemiddelde van een paar runs, als één run om mee te vergelijken. */
  function gemiddelde(runs) {
    const g = k => { const a = runs.map(x => x[k]).filter(Boolean); return a.length ? gem(a) : 0; };
    return { km: g('km'), min: som(runs.map(x => x.min)) / som(runs.map(x => x.km)) * g('km'), hart: g('hart'), hartMax: g('hartMax'), stijg: g('stijg'), kcal: g('kcal'), stappen: g('stappen') };
  }

  /** Records: per afstand { m, sec, run }, plus langste run en beste week. */
  function records(log) {
    const uit = { afstand: [], langste: null, week: null };
    [1000, 3000, 5000, 10000, 21097].forEach(m => {
      let top = null;
      log.forEach(r => { const sec = beste(r, m); if (sec && (!top || sec < top.sec)) top = { m, sec, run: r }; });
      if (top) uit.afstand.push(top);
    });
    log.forEach(r => { if (r.km && (!uit.langste || r.km > uit.langste.km)) uit.langste = r; });
    const per = {};
    log.forEach(r => { const w = maandag(ms(r.datum)); per[w] = (per[w] || 0) + (r.km || 0); });
    Object.keys(per).forEach(w => { if (per[w] > 0 && (!uit.week || per[w] > uit.week.km)) uit.week = { start: +w, km: rond(per[w], 1) }; });
    return uit;
  }

  /** De laatste n weken (ook lege), oudste eerst. */
  function weken(log, n, nu) {
    const uit = [], start = new Date(maandag(nu));
    for (let i = n - 1; i >= 0; i--) {
      const van = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 7 * i, 12).getTime();
      const in7 = log.filter(r => maandag(ms(r.datum)) === van);
      uit.push({ start: van, runs: in7.length, km: rond(som(in7.map(r => r.km)), 1), min: som(in7.map(r => r.min)) });
    }
    return uit;
  }

  /** De runs van dagen geleden tot en met tot dagen geleden (0 = vandaag). */
  const tussen = (log, van, tot, nu) => log.filter(r => { const d = Math.round((ms(r.datum.slice(0, 10)) - ms(dagVan(nu))) / -DAG); return d >= van && d <= tot; });
  const dagVan = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  function samen(runs) {
    const met = runs.filter(r => r.km && r.min), hart = met.filter(r => r.hart);
    return {
      runs: runs.length, km: rond(som(runs.map(r => r.km)), 1), min: som(runs.map(r => r.min)),
      tempo: met.length ? som(met.map(r => r.min)) * 60 / som(met.map(r => r.km)) : 0,
      hart: hart.length ? som(hart.map(r => r.hart * r.min)) / som(hart.map(r => r.min)) : 0,
      perSlag: hart.length ? som(hart.map(r => r.km)) * 1000 / som(hart.map(r => r.hart * r.min)) : 0
    };
  }
  /** De laatste vier weken naast de vier ervoor. */
  const maandVergelijk = (log, nu) => ({ nu: samen(tussen(log, 0, 27, nu)), toen: samen(tussen(log, 28, 55, nu)) });

  /** Deze zeven dagen tegen het gemiddelde per week in de vier weken ervoor. Null zolang er te weinig is om te vergelijken. */
  function belasting(log, nu) {
    const week = som(tussen(log, 0, 6, nu).map(r => r.km)), voor = tussen(log, 7, 34, nu), gewend = som(voor.map(r => r.km)) / 4;
    if (voor.length < 4 || !gewend) return null;
    return { week: rond(week, 1), gewend: rond(gewend, 1), keer: week / gewend };
  }

  /** Verwachte tijden (formule van Riegel) uit je beste stuk van de laatste 60 dagen; hooguit vier keer zo ver als je liep. */
  function voorspel(log, nu) {
    const recent = tussen(log, 0, 59, nu), uit = [];
    [5000, 10000, 21097, 42195].forEach(doel => {
      let top = null;
      recent.forEach(r => [3000, 5000, 10000, r.km * 1000].forEach(m => {
        if (m < 3000 || doel > m * 4) return;
        const sec = beste(r, m);
        if (!sec) return;
        const t = sec * (doel / m) ** 1.06;
        if (!top || t < top.sec) top = { m: doel, sec: t, run: r };
      }));
      if (top) uit.push(top);
    });
    return uit;
  }

  const kmTekst = km => String(rond(km, 1)).replace('.', ',') + ' km';
  /** Wat opvalt aan deze run, in gewone zinnen. */
  function opvallend(log, r) {
    const uit = [], t = tempo(r), net = lijkend(log, r);
    if (!t) return uit;
    if (net.length >= 2) {
      const sneller = net.filter(x => tempo(x) < t).length;
      if (!sneller) uit.push(`Je snelste van de ${net.length + 1} runs rond ${kmTekst(r.km)}.`);
      else uit.push(`Nummer ${sneller + 1} in tempo van je ${net.length + 1} runs rond ${kmTekst(r.km)}.`);
    }
    if (net.length) {
      const g = gemiddelde(net.slice(0, 5)), wat = net.length === 1 ? 'je vorige run rond deze afstand' : `je laatste ${Math.min(5, net.length)} runs rond deze afstand`;
      const dt = Math.round(t - tempo(g));
      if (r.hart && g.hart) {
        const dh = Math.round(r.hart - g.hart);
        if (dt <= -3 && dh <= 0) uit.push(`${-dt} seconden per km sneller dan ${wat}, met ${dh ? -dh + ' slagen lagere' : 'dezelfde'} hartslag. Dat kan wijzen op een betere conditie.`);
        else if (dt >= 3 && dh >= 3) uit.push(`${dt} seconden per km langzamer dan ${wat}, met een hogere hartslag. Dat kan komen door vermoeidheid, warmte of heuvels.`);
        else if (dt <= -3) uit.push(`${-dt} seconden per km sneller dan ${wat}, met ${dh} ${dh === 1 ? 'slag' : 'slagen'} hogere hartslag.`);
        else if (dh <= -3) uit.push(`Je hartslag was ${-dh} slagen lager dan bij ${wat}${dt < 3 ? ', bij hetzelfde tempo' : ', maar je liep ook ' + dt + ' seconden per km langzamer'}.`);
      } else if (Math.abs(dt) >= 3) uit.push(`${Math.abs(dt)} seconden per km ${dt < 0 ? 'sneller' : 'langzamer'} dan ${wat}.`);
    }
    const h = helften(r);
    if (h) {
      const d = Math.round(h.tempo2 - h.tempo1);
      if (d <= -5) uit.push(`Je tweede helft was ${-d} seconden per km sneller dan de eerste: goed ingedeeld.`);
      else if (d >= 15) uit.push(`Je tweede helft was ${d} seconden per km langzamer. Rustiger beginnen kan helpen.`);
      if (h.zakt != null && h.zakt >= 8) uit.push(`In de tweede helft kwam je per hartslag ${Math.round(h.zakt)}% minder ver. Bij rustige duurlopen wordt dat minder als je uithoudingsvermogen groeit.`);
    }
    const voor = eerder(log, r);
    [1000, 5000, 10000].forEach(m => {
      const nu = beste(r, m), oud = voor.map(x => beste(x, m)).filter(Boolean);
      if (nu && oud.length && nu < Math.min(...oud) - .5) uit.push(`Nieuw record op ${m / 1000} km: ${mmss(nu)} (was ${mmss(Math.min(...oud))}).`);
    });
    if (voor.length >= 2 && r.km > Math.max(...voor.map(x => x.km || 0))) uit.push('Je langste run tot nu toe.');
    return uit;
  }

  const api = { mmss, ms, dagVan, opTijd, maakReeks, heeftVerloop, tempo, perSlag, cadans, paslengte, splits, beste, ZONES, zones, hoogsteHart, heeftBeide, langs, hartBijTempo, zelfdeTempo, helften, lijkend, vorige, gemiddelde, records, weken, samen, maandVergelijk, belasting, voorspel, opvallend };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.W2RunStats = api;
})(typeof window !== 'undefined' ? window : globalThis);
