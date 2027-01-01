/* Mokum bij Nacht — bijzondere opdrachten naast het bezorgen: een race, iemand achterop, een achtervolging en iets terugvinden.
   Alle gereedschap (kaart, geluid, tekst in beeld) komt binnen als `h` vanuit spel.js. */
import * as T from './three.js';
import { D, soort, langs, veld, lezen, verder, bereikbaar, vloer as hoogte, rijbaan } from './stad.js';
import { bouwScooter } from './wagen.js';
import { figuur, zitter, hond } from './markt.js';

export const SOORTEN = [
  { id: 'race', naam: 'Race tegen Sem', onder: 'vijf poorten, wie er het eerst is' },
  { id: 'rit', naam: 'Scootertaxi', onder: 'iemand achterop, en rustig rijden' },
  { id: 'jacht', naam: 'Achtervolging', onder: 'haal de tassendief in' },
  { id: 'zoek', naam: 'Zoekactie', onder: 'een weggelopen hond' }
];
export const KLANT = [
  { wie: 'Mevrouw Visser', o: { jas: '#8a3a5a', haar: '#e4e0d8', knot: 1, bril: 1 }, in: 'Naar mijn zus. En ik heb slagroomgebak bij me, dus geen gekke dingen.', mee: ['Zo, dat waait lekker.', 'Vroeger reed ik zelf ook. Zonder rem.', 'Denk aan de slagroom!'], uit: 'Heel gebleven! Jij mag vaker komen.', kapot: 'Dit was een taart. Nu is het soep.' },
  { wie: 'Bram', o: { jas: '#2a3a5a', haar: '#5a3a22', baard: '#5a3a22' }, in: 'Sollicitatie! Over tien minuten! Mijn haar moet goed blijven!', mee: ['Wat is mijn slechtste eigenschap? Te laat komen?', 'Rustig, rustig. Ik oefen mijn handdruk.', 'Zit mijn das recht? Heb ik een das om?'], uit: 'Ruikt naar benzine, zit als gegoten. Bedankt!', kapot: 'Ik zeg wel dat ik kapper ben.' },
  { wie: 'Fatima', o: { jas: '#b8862a', haar: '#1c1414', lang: 1, huid: '#b07a50' }, in: 'Ik moet zingen, straks. Hou het rustig, anders zing ik vals.', mee: ['Do, re, mi... au, een drempel.', 'Mooie stad hè, zo in het donker.', 'La la laaa! Dat was expres.'], uit: 'Kom je kijken? Je staat op de lijst!', kapot: 'Mijn hoge noot ligt nog bij die drempel.' },
  { wie: 'Opa Jaap', o: { jas: '#5a5038', haar: '#c8c4bc', hoed: '#4a4a42' }, in: 'Achterop! Dat is veertig jaar geleden. Vooruit met de geit.', mee: ['Hier stond vroeger een bioscoop. Of een paard.', 'Harder mag ook, hoor. Nee, toch niet.', 'Zwaai eens, dat is mijn overbuurman.'], uit: 'Mooier dan de tram. Hier, voor een kroket.', kapot: 'Mijn gebit ligt nog in de bocht.' }
];
const HOND = ['Flip', 'Moos', 'Tosti', 'Dirkje', 'Stamppot'];
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), kiesUit = l => l[Math.floor(Math.random() * l.length)], ver = (a, b, c, d) => Math.hypot(a - c, b - d);
/** Een plek op straat waar je echt kunt komen, tussen min en max meter van (x, z). */
export function plekBij(x, z, min, max, stoep = false) { const l = stoep ? D.stoepen : D.rij; for (let i = 0; i < 700; i++) { const w = l[Math.floor(Math.random() * l.length)], [a, b] = langs(w, Math.random() * w.L), d = ver(a, b, x, z); if (d < min || d > max || soort(a, b, 1.1) !== 'weg' || !bereikbaar(a, b) || !stoep && !rijbaan(a, b)) continue; return [a, b]; } return null; }
/** Een andere scooter: rijdt over het veld f, blijft uit muren en komt weer los als hij vastzit. */
export function rijdMee(c, f, v, dt) {
  const n = f && verder(f, c.x, c.z, 3) || [c.x + Math.sin(c.yaw), c.z + Math.cos(c.yaw)], d = Math.atan2(n[0] - c.x, n[1] - c.z) - c.yaw, y = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += klem(y, -3.4 * dt, 3.4 * dt); c.hang += (klem(-y * c.v * .05, -.45, .45) - c.hang) * Math.min(1, dt * 6);
  c.v += klem(v * (Math.abs(y) > .9 ? .4 : Math.abs(y) > .4 ? .75 : 1) - c.v, -14 * dt, 7 * dt); const a = c.x + Math.sin(c.yaw) * c.v * dt, b = c.z + Math.cos(c.yaw) * c.v * dt; if (soort(a, b, .5) === 'weg') { c.x = a; c.z = b; c.vast = Math.max(0, c.vast - dt); } else { if (soort(a, c.z, .5) === 'weg') c.x = a; else if (soort(c.x, b, .5) === 'weg') c.z = b; c.v *= .92; c.vast += dt; if (c.vast > 1.2 && f) { const q = verder(f, c.x, c.z, 2); if (q) { c.x = q[0]; c.z = q[1]; } c.vast = 0; } }
}
/** Vijf poorten voor een race, elk een flink stuk van de vorige. */
export function raceRoute(x, z) { const p = []; const kop = z > -1500; for (let i = 0; i < 5; i++) { let q = null; for (let k = 0; k < 25 && !q; k++) { const c = plekBij(x, z, 90, 230); if (c && p.every(o => ver(o[0], o[1], c[0], c[1]) > 70) && c[1] > -1500 === kop) q = c; } if (!q) break; p.push(q); [x, z] = q; } return p; }
const nieuwBeest = () => ({ x: 0, z: 0, yaw: 0, v: 0, hang: 0, vast: 0, rol: 0 });
export function toonScooter(s, c, dt) { s.g.position.set(c.x, hoogte(c.x, c.z), c.z); s.g.rotation.y = c.yaw; s.romp.rotation.z = c.hang; c.rol += c.v * dt / .24; for (const w of s.wielen) w.rotation.x = c.rol % 6.283; }

export function bouwOpdracht(h) {
  const { st, wereld, lijf } = h; let nu = null, sem = null, klantM = null, zitM = null, dier = null; const poort = new T.Group(), poortMat = new T.MeshBasicMaterial({ color: 0x4fd1ff, transparent: true, opacity: .9 }); poort.add(new T.Mesh(new T.TorusGeometry(2.6, .16, 10, 40, Math.PI), poortMat)); for (const s of [-1, 1]) poort.add(new T.Mesh(new T.CylinderGeometry(.16, .16, 1.2, 10).translate(s * 2.6, -.6, 0), poortMat)); poort.visible = false; wereld.add(poort);
  const maakSem = k => { if (!sem) { sem = bouwScooter(h.GL); wereld.add(sem.g); } sem.kleur(k); sem.helm(k === '#1c1c22' ? '#1c1c22' : '#f47a1e'); sem.g.visible = true; };
  const zetVorm = (oud, geo) => { if (oud) { wereld.remove(oud); speler0.remove(oud); oud.geometry.dispose(); } const m = new T.Mesh(geo, lijf); m.castShadow = true; return m; }, speler0 = h.speler.romp;
  const doel = (x, z) => { nu.x = x; nu.z = z; nu.f = veld(x, z); h.doel(x, z, nu.f); };
  const weg = () => { if (sem) sem.g.visible = false; if (klantM) klantM.visible = false; if (zitM) zitM.visible = false; h.speler.bak.visible = true; if (dier) dier.visible = false; poort.visible = false; h.balk(null); nu = null; };
  const klaar = (geld, tekst) => { weg(); h.klaar(geld, tekst); }, mis = tekst => { weg(); h.mis(tekst); };
  const START = {
    race() {
      const p = raceRoute(st.x, st.z); if (p.length < 3) return false;
      const velden = p.map(q => veld(q[0], q[1])); maakSem('#1f8ad8'); const c = nieuwBeest(), s = Math.sin(st.yaw), k = Math.cos(st.yaw); Object.assign(c, { x: st.x + k * 1.5, z: st.z - s * 1.5, yaw: st.yaw }); if (soort(c.x, c.z, .5) !== 'weg') Object.assign(c, { x: st.x, z: st.z }); nu = { soort: 'race', p, velden, i: 0, c, j: 0, tel: 3.2, tekst: 'Race tegen Sem' }; doel(...p[0]); h.praat('Sem', kiesUit(['Vijf poorten. Verliezer trakteert op patat.', 'Ik rijd dit met mijn ogen dicht. Nou ja, met één oog.', 'Mooie scooter. Van achteren ga je hem niet zien.']), 4, 'sem'); return true;
    },
    vrienden(o) { const c = Math.cos(o.s.yaw), k = Math.sin(o.s.yaw), z = [0, 1.5, -1.5, 3, -3, 4.5][o.ik] || 0, x1 = o.s.x + c * z, z1 = o.s.z - k * z, ok = soort(x1, z1, .5) === 'weg'; Object.assign(st, { x: ok ? x1 : o.s.x, z: ok ? z1 : o.s.z, yaw: o.s.yaw, vx: 0, vz: 0, v: 0 }); h.start(); nu = { soort: 'vrienden', p: o.p, velden: o.p.map(q => veld(q[0], q[1])), i: 0, tel: 4, sec: 0, d: 9999, tekst: 'Race met z\'n allen' }; doel(...o.p[0]); return true; },
    rit() { const q = plekBij(st.x, st.z, 30, 190, true); if (!q) return false; const k = kiesUit(KLANT); klantM = zetVorm(klantM, figuur(k.o)); wereld.add(klantM); klantM.position.set(q[0], hoogte(...q), q[1]); klantM.visible = true; nu = { soort: 'rit', k, fase: 0, rust: 100, zeg: 0, tekst: `Haal ${k.wie} op` }; doel(...q); return true; },
    jacht() { const q = plekBij(st.x, st.z, 38, 75); if (!q) return false; maakSem('#1c1c22'); const c = nieuwBeest(); Object.assign(c, { x: q[0], z: q[1], v: 6 }); nu = { soort: 'jacht', c, t: 95, bij: 0, ft: 0, tekst: 'Haal de tassendief in' }; h.praat('Mevrouw Visser', 'Mijn tas! Die zwarte scooter! Daar zit mijn hele leven in, en een half broodje.', 5, 'annie'); h.sirene(true); return true; },
    zoek() { const q = plekBij(st.x, st.z, 60, 220, true); if (!q) return false; let d = null; for (let i = 0; i < 30 && !d; i++) d = plekBij(q[0], q[1], 12, 50, true); if (!d) return false; const naam = kiesUit(HOND); if (!dier) { dier = new T.Mesh(hond(), lijf); dier.castShadow = true; wereld.add(dier); } dier.position.set(d[0], hoogte(...d), d[1]); dier.visible = true; nu = { soort: 'zoek', naam, d, t: 130, piep: 0, warm: 0, tekst: `Zoek ${naam}, ergens rond de gele cirkel` }; doel(...q); h.praat('Buurvrouw', `${naam} is weg! Klein, bruin en doof als het hem uitkomt. Hij blaft als je dichtbij komt.`, 6, 'riet'); return true; }
  };
  const STAP = {
    vrienden(q, dt) {
      if (q.tel > 0) { const o = Math.ceil(q.tel); q.tel -= dt; st.vx *= .8; st.vz *= .8; if (Math.ceil(q.tel) !== o) { h.roep(q.tel > 0 ? String(Math.ceil(q.tel)) : 'Rijden!', .8); h.piep(q.tel > 0 ? 440 : 880); } return; }
      q.sec += dt; q.d = lezen(q.velden[q.i], st.x, st.z); q.tekst = `Poort ${q.i + 1} van ${q.p.length} · je ligt ${h.plaats(q.i, q.d)}e`; if (ver(st.x, st.z, q.x, q.z) < 6.5) { h.piep(700 + q.i * 90); h.tril(40); if (++q.i === q.p.length) { const s = q.sec; klaar(25, 'Binnen!'); h.binnen(s); return; } doel(...q.p[q.i]); }
    },
    race(q, dt) {
      if (q.tel > 0) { const o = Math.ceil(q.tel); q.tel -= dt; st.vx *= .8; st.vz *= .8; if (Math.ceil(q.tel) !== o) { h.roep(q.tel > 0 ? String(Math.ceil(q.tel)) : 'Rijden!', .8); h.piep(q.tel > 0 ? 440 : 880); } toonScooter(sem, q.c, dt); return; }
      if (q.j < q.p.length) { const f = q.velden[q.j], rest = lezen(f, q.c.x, q.c.z) + q.p.slice(q.j).length * 150, mijn = lezen(q.velden[q.i], st.x, st.z) + q.p.slice(q.i).length * 150, snel = klem(10.2 + h.rang() * .75 + (rest > mijn ? 1.6 : -1.5), 7, 17); rijdMee(q.c, f, snel, dt); if (ver(q.c.x, q.c.z, ...q.p[q.j]) < 6 && ++q.j === q.p.length) { mis('Sem was er eerder. Volgende keer beter!'); return; } }
      toonScooter(sem, q.c, dt); const d = ver(st.x, st.z, q.x, q.z); q.eerst = q.i !== q.j ? q.i > q.j : lezen(q.velden[q.i], st.x, st.z) < lezen(q.velden[q.j], q.c.x, q.c.z); q.tekst = `Poort ${q.i + 1} van ${q.p.length} · je ligt ${q.eerst ? 'voor' : 'achter'}`;
      if (d < 6.5) { h.piep(700 + q.i * 90); h.tril(40); if (++q.i === q.p.length) { klaar(35 + h.rang() * 12, 'Gewonnen van Sem!'); return; } doel(...q.p[q.i]); }
    },
    rit(q, dt) {
      const d = ver(st.x, st.z, q.x, q.z), stil = Math.hypot(st.vx, st.vz) < 3.2; if (!q.fase) { klantM.rotation.y = Math.atan2(st.x - q.x, st.z - q.z); if (d < 6 && stil) { q.fase = 1; klantM.visible = false; zitM = zetVorm(zitM, zitter(q.k.o)); zitM.position.set(0, .37, -.62); zitM.visible = true; speler0.add(zitM); h.speler.bak.visible = false; const e = plekBij(st.x, st.z, 260, 560, true) || plekBij(st.x, st.z, 120, 400, true); if (!e) { mis('Die straat bestaat niet meer.'); return; } doel(...e); q.L0 = lezen(q.f, st.x, st.z); q.t = Math.round(22 + q.L0 / 9); q.zeg = 6; h.praat(q.k.wie, q.k.in, 5, q.k.wie); } else if (d < 9 && !stil) q.tekst = 'Stop bij de klant'; else q.tekst = `Haal ${q.k.wie} op`; return; }
      q.t -= dt; const s = h.schok(); if (s > .12 && !q.bots) { q.rust = Math.max(0, q.rust - s * 38); q.bots = .5; h.praat(q.k.wie, kiesUit(['Au!', 'Hé! Ik zit hier ook nog!', 'Was dat een fietser?', 'Mijn heup!']), 1.8, q.k.wie); } q.bots = Math.max(0, (q.bots || 0) - dt); q.zeg -= dt; if (q.zeg < 0) { q.zeg = 11; h.praat(q.k.wie, q.k.mee[q.n = ((q.n || 0) + 1) % q.k.mee.length], 3.5, q.k.wie); }
      h.balk(q.rust / 100); q.tekst = `Breng ${q.k.wie} weg · stop bij de gele zuil`; if (q.t <= 0) { mis('Te laat. Je klant is overgestapt op de tram.'); return; } if (d < 7 && stil) { const goed = q.rust > 45, k = q.k; klaar(Math.round(14 + h.rang() * 7 + q.rust * .22), goed ? 'Mooi gereden!' : 'Nou, je bent er'); h.praat(k.wie, goed ? k.uit : k.kapot, 5, k.wie); }
    },
    jacht(q, dt) {
      q.t -= dt; q.ft -= dt; const c = q.c, d = ver(st.x, st.z, c.x, c.z); if (!q.vlucht || ver(c.x, c.z, ...q.vlucht) < 14) { for (let i = 0; i < 12; i++) { const e = plekBij(c.x, c.z, 110, 330); if (e && ver(e[0], e[1], st.x, st.z) > ver(c.x, c.z, e[0], e[1]) * .8) { q.vlucht = e; break; } q.vlucht = e || q.vlucht; } if (q.vlucht) q.vf = veld(...q.vlucht); } rijdMee(c, q.vf, klem(9.6 + h.rang() * .6 + (d < 16 ? 1.8 : 0) - (d > 60 ? 3 : 0) - Math.max(0, 40 - q.t) * .06, 6, 15), dt); toonScooter(sem, c, dt); if (q.ft < 0) { q.ft = .9; nu.x = c.x; nu.z = c.z; nu.f = veld(c.x, c.z, 460); h.doel(c.x, c.z, nu.f); }
      h.doel(c.x, c.z); q.bij = d < 4.2 ? q.bij + dt : Math.max(0, q.bij - dt * .4); h.balk(q.bij / 1.8); q.tekst = d < 4.2 ? 'Blijf naast hem!' : `Haal hem in · nog ${Math.round(d)} m`; if (q.bij > 1.8) { h.sirene(false); klaar(40 + h.rang() * 14, 'Tas terug!'); h.praat('Mevrouw Visser', 'Alles zit er nog in! Zelfs het broodje. Wil jij het?', 5, 'annie'); } else if (q.t <= 0 || d > 230) { h.sirene(false); mis('Hij is ontsnapt.'); }
    },
    zoek(q, dt, t) {
      q.t -= dt; q.piep -= dt; const d = ver(st.x, st.z, ...q.d); dier.rotation.y = Math.atan2(st.x - q.d[0], st.z - q.d[1]); dier.position.y = hoogte(...q.d) + (d < 14 ? Math.abs(Math.sin(t * 7)) * .12 : 0); if (d < 60 && q.piep < 0) { q.piep = klem(d / 14, .7, 3.6); h.blaf(klem(1.1 - d / 60, .1, 1)); }
      const warm = d < 14 ? 'Heet! Hij is vlakbij' : d < 26 ? 'Warm' : d < 45 ? 'Lauw' : d < 80 ? 'Koud' : ''; q.tekst = warm ? `${warm} · zoek ${q.naam}` : `Zoek ${q.naam}, rond de gele zuil`; if (d < 3.6 && Math.hypot(st.vx, st.vz) < 7) { h.blaf(1); const n = q.naam; klaar(30 + h.rang() * 10, 'Gevonden!'); h.praat('Buurvrouw', `${n}! Waar zát je? Bij de kroketten, natuurlijk.`, 5, 'riet'); } else if (q.t <= 0) mis(`${q.naam} is zelf naar huis gelopen.`);
    }
  };
  return {
    get nu() { return nu; }, poort,
    start(soort1, o) { if (nu) weg(); if (!START[soort1](o)) { nu = null; return null; } return nu; }, stop: () => { if (nu) { h.sirene(false); weg(); } },
    stap(dt, t) { if (!nu) return; STAP[nu.soort](nu, dt, t); if (nu && (nu.soort === 'race' || nu.soort === 'vrienden')) { poort.visible = true; poort.position.set(nu.x, hoogte(nu.x, nu.z) + 1.2, nu.z); poort.rotation.y = Math.atan2(st.x - nu.x, st.z - nu.z); } }
  };
}
