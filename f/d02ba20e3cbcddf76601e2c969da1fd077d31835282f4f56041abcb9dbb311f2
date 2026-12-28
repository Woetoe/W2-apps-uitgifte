/* W2 Apps — Tv-avond: Wat kijken we? Iedereen veegt op de eigen telefoon ja of nee; de eerste titel die iedereen wil is de match.
   Jullie eigen kijklijst uit Filmscore komt eerst (geheugen.kijklijst), daarna de vaste lijst hieronder. Waar iets te zien is wisselt te vaak, dus dat staat er niet bij. */
(function (root) {
  'use strict';
  const T = root.TVK || require('./kern.js');
  const SFEER = { lach: ['😂', 'Lachen'], span: ['😱', 'Spanning'], hart: ['❤️', 'Gevoel'], fan: ['🚀', 'Andere werelden'], fam: ['🍿', 'Voor iedereen'], nl: ['🇳🇱', 'Nederlands'] };
  // titel|jaar|f(ilm) of s(erie)|sfeer|zinnetje
  const LIJST = `Back to the Future|1985|f|lach fan fam|Een tiener, een auto en een tijdmachine die te goed werkt.
The Grand Budapest Hotel|2014|f|lach|Een conciërge, een piccolo en een gestolen schilderij.
Knives Out|2019|f|span lach|Een rijke schrijver is dood en iedereen in huis liegt.
Parasite|2019|f|span|Een arm gezin nestelt zich stukje bij beetje in een rijk huis.
Inception|2010|f|span fan|Inbreken in een droom, in een droom, in een droom.
The Matrix|1999|f|span fan|Wat als de wereld om je heen niet echt is?
Jurassic Park|1993|f|span fan fam|Een pretpark met dinosaurussen. Wat kan er misgaan?
Forrest Gump|1994|f|hart lach|Een bijzonder leven, verteld op een bankje bij de bushalte.
Titanic|1997|f|hart|Liefde op een schip waarvan je weet hoe het afloopt.
The Truman Show|1998|f|hart lach|Zijn hele leven is een tv-programma, en alleen hij weet het niet.
Intouchables|2011|f|hart lach|Een verlamde miljonair en zijn eigenwijze verzorger.
Le fabuleux destin d'Amélie Poulain|2001|f|hart lach|Een serveerster in Parijs maakt stiekem anderen gelukkig.
The Shawshank Redemption|1994|f|hart|Hoop en vriendschap achter tralies.
Gladiator|2000|f|span|Van generaal tot slaaf tot de arena.
Mad Max: Fury Road|2015|f|span fan|Eén lange achtervolging door de woestijn.
The Martian|2015|f|span fan|Achtergelaten op Mars, met aardappels.
Interstellar|2014|f|hart fan|Een vader zoekt een nieuwe wereld en verliest de tijd.
Arrival|2016|f|hart fan|Hoe praat je met wezens die niet denken zoals wij?
La La Land|2016|f|hart|Een pianist en een actrice in de stad van de dromen.
Whiplash|2014|f|span|Een jonge drummer en de strengste leraar ooit.
The Usual Suspects|1995|f|span|Vijf verdachten, één naam waar iedereen bang voor is.
Se7en|1995|f|span|Twee rechercheurs en zeven zonden.
Get Out|2017|f|span|Een weekend bij de schoonouders. Er klopt iets niet.
A Quiet Place|2018|f|span|Maak geen geluid.
The Sixth Sense|1999|f|span|Een jongen ziet wat anderen niet zien.
Ocean's Eleven|2001|f|span lach|Elf man, drie casino's, één avond.
Catch Me If You Can|2002|f|span lach|Hij is piloot, dokter en advocaat. En net twintig.
The Princess Bride|1987|f|lach fam|Zwaardvechten, reuzen en ware liefde.
Paddington 2|2017|f|lach fam|Een beer, een prentenboek en een gevangenis vol marmelade.
Up|2009|f|hart fam|Een oude man, een jongen en duizenden ballonnen.
Coco|2017|f|hart fam|Een jongen met een gitaar belandt in het land van de doden.
Ratatouille|2007|f|lach fam|Een rat die beter kookt dan de chef.
Shrek|2001|f|lach fam|Een moeras, een ezel en een sprookje op zijn kop.
Spirited Away|2001|f|fan fam|Een meisje moet werken in een badhuis voor geesten.
Home Alone|1990|f|lach fam|Acht jaar, alleen thuis en twee inbrekers.
Groundhog Day|1993|f|lach hart|Elke dag dezelfde dag.
Hot Fuzz|2007|f|lach span|De beste agent van Londen in het rustigste dorp.
The Hangover|2009|f|lach|Niemand weet meer wat er gisteren gebeurde.
Notting Hill|1999|f|hart lach|Een boekhandelaar morst op een filmster.
About Time|2013|f|hart lach|Hij kan terug in de tijd, en oefent op de liefde.
Mission: Impossible - Fallout|2018|f|span|Rennen, vallen, vliegen.
Casino Royale|2006|f|span|Bond aan de pokertafel.
Dune|2021|f|fan|Zand, macht en hele grote wormen.
Mamma Mia!|2008|f|lach hart fam|Een bruiloft, drie vaders en veel meezingers.
Zwartboek|2006|f|span nl|Een zangeres in het verzet, tussen vriend en vijand.
Alles is Liefde|2007|f|lach hart nl|Amsterdam rond Sinterklaas, vol misverstanden.
Soldaat van Oranje|1977|f|span nl|Een groep studenten en de oorlog.
Abeltje|1998|f|fam nl|Een lift die door het dak gaat en niet meer stopt.
Minoes|2001|f|lach fam nl|Een kat die een dame werd, en alles hoort op de daken.
Breaking Bad|2008|s|span|Een scheikundeleraar kiest een andere loopbaan.
Stranger Things|2016|s|span fan|Een jongen verdwijnt en er is iets mis met het lab.
The Office|2005|s|lach|De ergste baas van Amerika, gevolgd door een camera.
Friends|1994|s|lach|Zes vrienden, één bank in een koffiehuis.
Fleabag|2016|s|lach hart|Ze praat tegen jou, want met de rest gaat het mis.
Ted Lasso|2020|s|lach hart|Een Amerikaan die niets van voetbal weet wordt trainer.
Sherlock|2010|s|span|De bekendste speurder, nu met een smartphone.
Chernobyl|2019|s|span|De nacht dat de reactor ontplofte, en wat er verzwegen werd.
The Crown|2016|s|hart|Achter de deuren van het paleis.
Peaky Blinders|2013|s|span|Een familie met petten in Birmingham.
Game of Thrones|2011|s|span fan|Iedereen wil de troon.
La casa de papel|2017|s|span|Inbreken bij de plek waar het geld gemaakt wordt.
Black Mirror|2011|s|span fan|Losse verhalen over techniek die net te ver gaat.
Brooklyn Nine-Nine|2013|s|lach|Een politiebureau waar vooral gelachen wordt.
Only Murders in the Building|2021|s|lach span|Drie buren maken een podcast over een moord in hun flat.
Avatar: The Last Airbender|2005|s|fan fam|Een jongen die vier elementen moet leren beheersen.
Undercover|2019|s|span nl|Twee agenten op een camping, naast een drugsbaas.
Penoza|2010|s|span nl|Na de dood van haar man blijkt waar het geld vandaan kwam.
Toren C|2008|s|lach nl|Een kantoortoren vol vreemde collega's.
Flikken Maastricht|2007|s|span nl|Wolfs en Van Dongen lossen het op.`.split('\n').map((x, i) => { const [t, j, s, m, z] = x.split('|'); return { id: 'v' + i, t, j: +j, s, m: m.split(' '), z }; });

  /** De eigen kijklijst van Filmscore → dezelfde vorm (alleen wat nog gekeken moet worden). */
  const eigen = l => (l || []).filter(x => x && x.titel && x.status === 'kijk').slice(0, 25).map(x => ({ id: 'e' + (x.id || x.titel), t: T.schoon(x.titel, 80), j: parseInt(x.jaar, 10) || '', s: x.soort === 'series' ? 's' : 'f', m: [], z: 'Van jullie kijklijst', eigen: true, imdb: x.c && x.c.imdb, rt: x.c && x.c.rt }));
  function nieuw(spelers, keuze, rnd, nu, geheugen) {
    const S = T.basis('kijken', spelers, rnd), soort = x => keuze.soort === 'a' || !keuze.soort || x.s === keuze.soort, af = (geheugen && geheugen.kijken) || [];
    const mijn = T.schud(eigen(geheugen && geheugen.kijklijst).filter(soort), S.rnd), al = new Set(mijn.map(x => x.t.toLowerCase())), rest = T.schud(LIJST.filter(x => soort(x) && (!SFEER[keuze.sfeer] || x.m.includes(keuze.sfeer)) && !al.has(x.t.toLowerCase())), S.rnd).sort((a, b) => af.includes(a.id) - af.includes(b.id));
    Object.assign(S, { l: mijn.concat(rest), stem: spelers.map(() => []), match: null, gehad: [], gezien: id => { if (geheugen) geheugen.kijken = (geheugen.kijken || []).filter(x => x !== id).concat(id).slice(-60); } }); T.naar(S, 'veeg', 0, nu); return S;
  }
  const wie = S => S.sp.map((_, p) => p).filter(p => !S.weg.includes(p));
  function act(S, p, a, nu) { if (S.fase !== 'veeg' || !T.plek(S, p) || !a || a.i !== S.stem[p].length || a.i >= S.l.length || (a.j !== 0 && a.j !== 1)) return false; S.stem[p].push(a.j); if (S.gezien) S.gezien(S.l[a.i].id); return check(S, nu) || true; }
  function check(S, nu) {
    if (S.fase !== 'veeg') return false; const m = wie(S); if (!m.length) return false;
    const i = S.l.findIndex((_, n) => !S.gehad.includes(n) && m.every(p => S.stem[p][n] === 1)); if (i >= 0) { S.match = i; S.gehad.push(i); return T.naar(S, 'match', 0, nu); }
    return m.every(p => S.stem[p].length >= S.l.length) ? T.naar(S, 'op', 0, nu) : false;
  }
  function door(S, nu) { if (S.fase !== 'match') return false; T.naar(S, 'veeg', 0, nu); check(S, nu); return true; }
  function klaar(S, nu) { S.klaar = true; return T.naar(S, 'klaar', 0, nu); }
  const bijna = S => S.l.map((x, i) => [x, S.stem.filter(s => s[i] === 1).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  function kijk(S, p) {
    const k = { fase: S.fase, sp: S.sp, van: S.l.length, ver: S.stem.map(s => s.length), ja: S.stem.map(s => s.filter(Boolean).length), ik: p };
    if (/^(match|klaar)$/.test(S.fase) && S.match != null) k.film = S.l[S.match]; if (S.fase === 'op') k.bijna = bijna(S);
    if (p != null && S.fase === 'veeg') { k.i = S.stem[p].length; k.film = S.l[k.i] || null; k.straks = S.l[k.i + 1] || null; } return k;
  }
  const VLAK = { lach: '#b8641f', span: '#5b2333', hart: '#9b3a5a', fan: '#2f4f8c', fam: '#2f7a55', nl: '#b5541d' };
  function affiche(f, X, extra) { return `<div class="affiche ${extra || ''}" style="--v:${VLAK[f.m[0]] || '#4b3a78'}"><span class="soort">${f.s === 's' ? 'Serie' : 'Film'}${f.j ? ' · ' + f.j : ''}</span><b>${X.esc(f.t)}</b><p>${X.esc(f.z)}</p><span class="sf">${f.m.map(m => SFEER[m][0]).join(' ') || '⭐'}</span></div>`; }
  function tv(k, X) {
    if (k.fase === 'veeg') return `<div class="tvkop"><b>🍿 Wat kijken we?</b></div><div class="midden kaart"><h1>Veeg maar!</h1><p class="lead">Naar rechts is ja, naar links is nee. Zodra jullie allemaal ja zeggen tegen dezelfde titel, verschijnt hij hier.</p><div class="lopers">${k.sp.map((n, p) => `<div><span class="chip" style="--c:${X.kl(p)}">${X.esc(n)}</span><i><u style="width:${Math.round(100 * k.ver[p] / k.van)}%;background:${X.kl(p)}"></u></i><small>${k.ver[p]} bekeken, ${k.ja[p]} keer ja</small></div>`).join('')}</div></div>`;
    if (k.fase === 'op') return `<div class="tvkop"><b>🍿 Wat kijken we?</b></div><div class="midden kaart"><h1>Geen match, wel bijna</h1>${k.bijna.length ? k.bijna.map(([f, n]) => `<div class="regel"><span class="g">${X.esc(f.t)}<small>${f.s === 's' ? 'serie' : 'film'}${f.j ? ', ' + f.j : ''}</small></span><b>${n}×</b></div>`).join('') : '<p class="lead">Niemand wilde iets. Misschien een spelletje?</p>'}</div>${X.einde()}`;
    const f = k.film; return `<div class="zoomvak match">${affiche(f, X)}<div class="g"><p class="oog">Het is een match</p><h1>${X.esc(f.t)}</h1><p class="lead">${X.esc(f.z)}</p><div id="cijfers" data-film="${X.esc(f.t)}" data-jaar="${f.j}">${f.imdb != null ? `<span class="chip">IMDb <b>${String(f.imdb).replace('.', ',')}</b></span>` : ''}${f.rt != null ? `<span class="chip">Rotten Tomatoes <b>${f.rt}%</b></span>` : ''}</div>${k.fase === 'klaar' ? '<p class="lead">Veel plezier! Zeg de titel tegen de microfoon van je afstandsbediening om te zien waar hij te kijken is.</p>' : ''}</div></div>${k.fase === 'klaar' ? X.einde() : `<div class="rij"><button class="btn" data-a="kiesdit" data-tv-eerst>Deze wordt het</button><button class="btn quiet" data-a="door">Verder vegen</button></div>`}`;
  }
  function tel(k, X) {
    if (k.fase === 'veeg') return k.film ? `<div class="stapel" data-veeg="${k.i}">${k.straks ? affiche(k.straks, X, 'onder') : ''}${affiche(k.film, X, 'boven')}</div><div class="rij"><button class="btn quiet hoog" data-z='{"i":${k.i},"j":0}' data-kant="l">✕ Nee</button><button class="btn hoog" data-z='{"i":${k.i},"j":1}' data-kant="r">♥ Ja</button></div>` : X.klaar('Jij hebt alles gezien.');
    return k.film ? `<div class="uitslag goed"><b>🍿</b><span>Match!</span></div>${affiche(k.film, X)}` : '<p class="midden muted groot">Kijk naar de tv.</p>';
  }
  const zeg = k => (k.fase === 'match' ? 'Het is een match! ' + k.film.t + '.' : k.fase === 'klaar' && k.film ? 'Veel plezier!' : '');
  root.TVM.kijken = { id: 'kijken', naam: 'Wat kijken we?', em: '🍿', kleur: '#8c2f3a', kort: 'Veeg allebei op je telefoon. De tv laat zien waar jullie het over eens zijn', min: 1, max: 8, mobiel: true, opties: [{ k: 'soort', naam: 'Wat zoeken jullie?', w: [['a', 'Maakt niet uit'], ['f', 'Een film'], ['s', 'Een serie']], std: 'a' }, { k: 'sfeer', naam: 'Waar hebben jullie zin in?', w: [['', 'Alles']].concat(Object.keys(SFEER).map(s => [s, SFEER[s].join(' ')])), std: '' }], nieuw, act, tijd: () => false, door, klaar, check, kijk, tv, tel, zeg, LIJST, eigen };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TVM.kijken;
})(typeof window !== 'undefined' ? window : globalThis);
