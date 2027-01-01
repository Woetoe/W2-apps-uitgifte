/* Mokum bij Nacht — samen rijden: tot zes telefoons in dezelfde stad, met de verbinding van W2 Apps (dichtbij of via internet).
   Een telefoon deelt de stad en geeft door waar iedereen is. Via internet komt dat een paar keer per seconde; ertussenin wordt doorgerekend. */
import * as T from './three.js';
import { vloer as hoogte, WATERPEIL } from './stad.js';
import { bouwScooter } from './wagen.js';
import { bouwBoot } from './vaar.js';
import { bouwWagen } from './autorit.js';
import { doek, plaat } from './gevel.js';
import { MAX, SPEL, VERF, schoneNaam, schoneKleur, pakPlek, leesPlek, voorspel, leesRace, plaats, uitslag } from './samenregels.js';

export function bouwSamen(h) {
  const NET = h.NET, kan = !!(NET && NET.multiAvailable && NET.multiAvailable()), ander = new Map(), plek = new Map(), gevonden = new Map(), sleutel = Math.random().toString(36).slice(2, 10);
  let rol = null, stand = 'uit', fout = '', ik = 0, vorigT = 0, vorigP = '', race = null, gastheer = '';
  const zend = m => { if (rol) NET.send({ ...m, game: SPEL }); }, naar = (id, m) => NET.sendTo(id, { ...m, game: SPEL });
  const mij = () => ({ n: schoneNaam(h.naam()), k: h.kleur(), h: h.helm() });
  const bord = (naam, k) => { const [c, x] = doek(384, 96); x.fillStyle = '#1a1030d0'; x.beginPath(); x.roundRect(4, 4, 376, 88, 30); x.fill(); x.lineWidth = 7; x.strokeStyle = k; x.stroke(); x.fillStyle = '#fff4e4'; x.font = '800 50px "Bricolage Grotesque", Arial, sans-serif'; x.textAlign = 'center'; x.fillText(naam, 192, 66, 340); const s = new T.Sprite(new T.SpriteMaterial({ map: plaat(c), fog: false, toneMapped: false, depthWrite: false })); s.scale.set(1.9, .475, 1); return s; };
  function zetAnder(i, o) {   // iemand erbij, of iemand met een nieuwe kleur
    let a = ander.get(i); const n = schoneNaam(o.n), k = schoneKleur(o.k, VERF[i % VERF.length]), helm = schoneKleur(o.h, '#f4e9d8'); if (!a) { const s = bouwScooter(h.GL); h.wereld.add(s.g); s.g.visible = false; a = { s, p: null, t: 0, x: 0, z: 0, yaw: 0, v: 0, hang: 0, rol: 0, boot: null }; ander.set(i, a); } else if (a.n === n && a.k === k && a.helm === helm) return a;
    if (a.bord) { h.wereld.remove(a.bord); a.bord.material.map.dispose(); a.bord.material.dispose(); } Object.assign(a, { n, k, helm, vlag: VERF[i % VERF.length] }); a.s.kleur(k); a.s.helm(helm); a.bord = bord(n, a.vlag); a.bord.visible = false; h.wereld.add(a.bord); return a;
  }
  function weg(i) { const a = ander.get(i); if (!a) return; h.wereld.remove(a.s.g); h.wereld.remove(a.bord); if (a.boot) h.wereld.remove(a.boot.g); if (a.auto) h.wereld.remove(a.auto.g); a.bord.material.map.dispose(); ander.delete(i); if (race) race.binnen.delete(i); }
  const leeg = () => { for (const i of [...ander.keys()]) weg(i); plek.clear(); };
  const wie = () => ({ t: 'wie', l: [[0, mij()], ...[...ander].map(([i, a]) => [i, { n: a.n, k: a.k, h: a.helm }])] });
  const krijgPlek = (i, l) => { const a = ander.get(i), p = leesPlek(l); if (!a || !p) return; const eerst = !a.p; if (eerst || Math.hypot(p.x - a.x, p.z - a.z) > 28) Object.assign(a, { x: p.x, z: p.z, yaw: p.yaw }); a.p = p; a.t = performance.now(); if (eerst) h.anders(); };
  function doeRace(m, van) { const r = leesRace(m); if (!r) return; race = { binnen: new Map(), van }; for (const a of ander.values()) if (a.p) { a.p.r = 0; a.p.d = 9999; } if (!h.race(r, ik)) { race = null; h.roep(`${van} racet zonder jou`, 2); } h.anders(); }
  function klaar(i, s) { if (!race || !Number.isFinite(s) || s <= 0 || s > 3600) return; race.binnen.set(i, s); const l = uitslag([...race.binnen].map(([j, t]) => [j === ik ? 'Jij' : ander.get(j) ? ander.get(j).n : '?', t])), n = ander.size + 1; h.uitslag(l, race.binnen.size >= n, i === ik); }

  // berichten bij wie de stad deelt: alles gaat door naar de anderen
  const GAST = {
    hoi(m, id) { let i = [...plek].find(([, q]) => q.s === m.s && m.s); i = i ? i[1].i : 0; if (!i) { for (let j = 1; j < MAX && !i; j++) if (![...plek.values()].some(q => q.i === j)) i = j; } if (!i) { naar(id, { t: 'vol' }); setTimeout(() => NET.disconnect(id), 500); return; } for (const [o, q] of plek) if (q.i === i) plek.delete(o); const nieuw = !ander.has(i); plek.set(id, { i, s: String(m.s).slice(0, 12) }); zetAnder(i, m); naar(id, { t: 'jij', i }); zend(wie()); vorigP = ''; if (nieuw) h.roep(`${ander.get(i).n} rijdt mee!`, 2); h.anders(); },
    p(m, id, i) { krijgPlek(i, m.l); }, toet(m, id, i) { zend({ t: 'toet', i, w: m.w }); toet(i, m.w); },
    race(m, id, i) { zend({ t: 'race', p: m.p, s: m.s, van: ander.get(i).n }); doeRace(m, ander.get(i).n); }, klaar(m, id, i) { zend({ t: 'klaar', i, s: m.s }); klaar(i, m.s); }, dag(m, id) { eruit(id); }
  };
  const MEE = {
    jij(m) { if (Number.isInteger(m.i) && m.i > 0 && m.i < MAX) { ik = m.i; if (stand !== 'samen') h.roep(`Je rijdt bij ${gastheer || 'de ander'}!`, 2); stand = 'samen'; vorigP = ''; h.anders(); } },
    wie(m) { if (!Array.isArray(m.l)) return; const er = new Set(); for (const q of m.l.slice(0, MAX)) if (Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < MAX && q[1] && q[0] !== ik) { const nieuw = !ander.has(q[0]); zetAnder(q[0], q[1]); er.add(q[0]); if (nieuw && q[0] && stand === 'samen') h.roep(`${ander.get(q[0]).n} rijdt mee!`, 1.6); } for (const i of [...ander.keys()]) if (!er.has(i)) weg(i); if (ander.get(0)) gastheer = ander.get(0).n; h.anders(); },
    a(m) { if (Array.isArray(m.l)) for (const q of m.l.slice(0, MAX)) if (Array.isArray(q) && q[0] !== ik) krijgPlek(q[0], q[1]); }, toet(m) { if (m.i !== ik) toet(m.i, m.w); }, race(m) { doeRace(m, schoneNaam(m.van)); }, klaar(m) { if (m.i !== ik) klaar(m.i, m.s); }, vol() { fout = 'Deze stad zit vol: er kunnen zes koeriers in.'; stop(); }, dag() { fout = 'De ander is gestopt.'; stop(); }
  };
  const toet = (i, w) => { const a = ander.get(i); if (a && Math.hypot(a.x - h.st.x, a.z - h.st.z) < 70) h.toeter(typeof w === 'string' ? w.slice(0, 12) : ''); };
  function eruit(id) { const q = plek.get(id); if (!q) return; const a = ander.get(q.i); plek.delete(id); if (a) h.roep(`${a.n} is weg`, 1.6); weg(q.i); zend(wie()); h.anders(); }

  const EV = {
    hosting() { if (rol === 'gast') stand = 'samen'; }, searching() { if (rol === 'mee') stand = 'zoeken'; }, found(e) { gevonden.set(e.id, schoneNaam(e.name)); }, lost(e) { gevonden.delete(e.id); }, connecting(e) { if (rol === 'mee') { stand = 'verbinden'; if (e.name) gastheer = schoneNaam(e.name); } },
    connected(e) { if (rol !== 'mee') return; if (e.name) gastheer = schoneNaam(e.name); fout = ''; gevonden.clear(); NET.send({ t: 'hoi', s: sleutel, ...mij(), game: SPEL }); },
    disconnected(e) { if (rol === 'gast') eruit(e.id); else { stand = 'kwijt'; for (const a of ander.values()) { a.s.g.visible = a.bord.visible = false; a.p = null; if (a.boot) a.boot.g.visible = false; if (a.auto) a.auto.g.visible = false; } h.roep('Verbinding kwijt', 1.6); } },
    error(e) { fout = NET.explain(e); if (stand !== 'samen') { stand = 'uit'; rol = null; } }, stopped() { if (rol) { rol = null; stand = 'uit'; leeg(); } },
    message(e) { let m; try { m = JSON.parse(e.data); } catch (f) { return true; } if (!m || m.game !== SPEL) return true; const L = rol === 'gast' ? GAST : MEE; if (!Object.prototype.hasOwnProperty.call(L, m.t)) return true; if (rol === 'gast') { const q = plek.get(e.id); if (!q && m.t !== 'hoi') return true; L[m.t](m, e.id, q && q.i); } else L[m.t](m); return true; }
  };
  if (kan) NET.on(e => { if (!rol || !Object.prototype.hasOwnProperty.call(EV, e.type)) return; if (EV[e.type](e) !== true) h.anders(); });
  function stop() { if (rol) { try { zend({ t: 'dag' }); } catch (e) { /* de verbinding was al weg */ } } const was = rol; rol = null; stand = 'uit'; race = null; leeg(); gevonden.clear(); if (was) setTimeout(() => { if (!rol) NET.stop(); }, was === 'gast' ? 400 : 150); h.anders(); }

  setInterval(() => {   // waar ik ben, een paar keer per seconde en alleen als er iets te melden is
    if (!rol || stand !== 'samen' || rol === 'gast' && !ander.size) return; const nu = performance.now(), snel = NET.via && NET.via() === 'near' ? 140 : 330; if (nu - vorigT < snel - 20) return;
    const e = pakPlek(h.plek()); if (rol === 'mee') { const s = e.join(); if (s === vorigP && nu - vorigT < 4000) return; vorigP = s; vorigT = nu; zend({ t: 'p', l: e }); return; }
    const l = [[0, e], ...[...ander].filter(([, a]) => a.p).map(([i, a]) => [i, pakPlek(a.p)])], s = JSON.stringify(l); if (s === vorigP && nu - vorigT < 4000) return; vorigP = s; vorigT = nu; zend({ t: 'a', l });
  }, 70);

  return {
    kan, gevonden, ander, get rol() { return rol; }, get stand() { return stand; }, get fout() { return fout; }, get gastheer() { return gastheer; }, get race() { return race; }, stop,
    deel() { fout = ''; rol = 'gast'; ik = 0; stand = 'klaarzetten'; NET.hostMulti(schoneNaam(h.naam())); }, zoek() { fout = ''; rol = 'mee'; stand = 'zoeken'; gevonden.clear(); NET.joinMulti(schoneNaam(h.naam())); }, verbind(id) { stand = 'verbinden'; gastheer = gevonden.get(id) || ''; NET.connect(id); },
    nieuwUiterlijk() { if (stand !== 'samen') return; if (rol === 'gast') zend(wie()); else zend({ t: 'hoi', s: sleutel, ...mij() }); },
    startRace(p, s) { const m = { t: 'race', p: p.map(q => q.map(Math.round)), s: pakPlek(s), van: schoneNaam(h.naam()) }; if (rol === 'gast') { zend(m); doeRace(m, 'Je'); } else zend(m); }, toeter(w) { if (stand === 'samen') zend(rol === 'gast' ? { t: 'toet', i: 0, w } : { t: 'toet', w }); },
    binnen(s) { zend(rol === 'gast' ? { t: 'klaar', i: 0, s } : { t: 'klaar', s }); klaar(ik, s); }, plaats: (r, d) => plaats(r, d, [...ander].filter(([i, a]) => a.p && !(race && race.binnen.has(i))).map(([, a]) => a.p)) + (race ? race.binnen.size : 0),
    /** Elk beeldje: de anderen vloeiend naar waar ze nu ongeveer zijn. */
    stap(dt) {
      const nu = performance.now(); for (const a of ander.values()) {
        const p = a.p, oud = p ? (nu - a.t) / 1000 : 99, zie = !!p && p.m !== 2 && oud < 25; a.zie = zie; a.s.g.visible = zie && p.m === 0; a.bord.visible = zie; if (a.boot) a.boot.g.visible = zie && p.m === 1; if (a.auto) a.auto.g.visible = zie && p.m > 2; if (!zie) continue;
        const [X, Z] = voorspel(p, oud), k = 1 - Math.exp(-dt * 5.5), dy = Math.atan2(Math.sin(p.yaw - a.yaw), Math.cos(p.yaw - a.yaw)); a.x += (X - a.x) * k; a.z += (Z - a.z) * k; a.yaw += dy * (1 - Math.exp(-dt * 7)); const v = oud > 1.1 ? 0 : p.v; a.v += (v - a.v) * k; a.hang += (Math.max(-.45, Math.min(.45, -dy * a.v * .09)) - a.hang) * k; a.rol += a.v * dt / .24;
        if (p.m === 1) { if (!a.boot) { a.boot = bouwBoot(h.GL); h.wereld.add(a.boot.g); } a.boot.g.position.set(a.x, WATERPEIL + Math.sin(nu / 700 + a.x) * .04, a.z); a.boot.g.rotation.y = a.yaw; a.bord.position.set(a.x, WATERPEIL + 3.4, a.z); continue; }
        const ver = Math.max(1, Math.min(5, Math.hypot(a.x - h.st.x, a.z - h.st.z) / 14)), y = hoogte(a.x, a.z); if (p.m > 2) { if (!a.auto) { a.auto = bouwWagen(h.lak, h.GL, h.vlek); h.wereld.add(a.auto.g); } const s = `${p.m}${a.k}`; if (a.autoS !== s) { a.autoS = s; a.auto.kies(p.m - 3, a.k); } a.auto.stap(dt, { x: a.x, z: a.z, y, vy: 0, yaw: a.yaw, v: a.v, hang: -a.hang * .1 }, { duik: 0, stuur: 0 }); a.bord.position.set(a.x, y + 2.3 + ver * .25, a.z); a.bord.scale.set(1.5 * ver, .375 * ver, 1); continue; }
        a.s.g.position.set(a.x, y, a.z); a.s.g.rotation.y = a.yaw; a.s.romp.rotation.z = a.hang; for (const w of a.s.wielen) w.rotation.x = a.rol % 6.283; a.bord.position.set(a.x, y + 2.2 + ver * .25, a.z); a.bord.scale.set(1.5 * ver, .375 * ver, 1);
      }
    }
  };
}
