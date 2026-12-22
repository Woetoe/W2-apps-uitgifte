/* W2 Apps — spelen via internet, deel 2 (hoort bij inet.js): de stand van de kamer beoordelen, wie host is,
   de berichten op volgorde doorgeven, slapen en wakker worden en de klokken. inet.js voegt deze functies bij
   zijn NET-tabel; elke functie krijgt cs mee, de gedeelde stand van create. Laden direct na inet.js. */
(function (root) {
  'use strict';

  let T = null, cleanCode = null;   // komen van inet.js (zie maak)
  const RONDE = {
    // ---------------------------------------------------------------- de stand beoordelen
    refresh(cs) {
      const { evaluate } = cs;
      cs.chain = cs.chain.then(evaluate).catch(e => { if (root.console) root.console.error(e); });
      return cs.chain;
    },
    /** Schakel omlaag: het spel hoort "verbinding kwijt"; de ronde gaat omhoog zodat de ander dat ook hoort. */
    drop(cs, s, pid, l, evs) {
      const { env } = cs;
      if (l.up) { l.up = false; evs.push({ type: 'disconnected', id: pid }); }
      l.g++; l.ready = null; l.downAt = env.now();
      s.dirty = true;
    },
    // De stand van de kamer beoordelen, in vier stappen: (1) aanwezigheid ontsleutelen, (2) per speler de
    // schakel bijwerken (host: spelers toelaten; gast: de host volgen), (3) berichten afleveren, (4) melden.
    async evaluate(cs) {
      const { aanwezigen, beoordeling, bezorg, env, gastRonde, hostRonde, ontsleutelAanwezigheid, pump, verzamelBerichten } = cs;
      const s = cs.S;
      if (!s || !s.key) return;
      const now = env.now(), evs = [];
      if (!(await ontsleutelAanwezigheid(s))) return;
      const P = aanwezigen(s);
      const b = beoordeling(s, P, evs);
      if (s.role === 'host') hostRonde(s, P, now, evs, b);
      else if (gastRonde(s, P, now, evs, b)) return;
      if (!(await bezorg(s, verzamelBerichten(s, P), evs))) return;
      if (s.dirty) pump();
      geefDoor(cs, s, evs);
    },
    // 1. aanwezigheid ontsleutelen (alleen wat veranderd is). Tijdens het wachten kan er nieuws binnenkomen;
    //    daarom net zo lang tot alles wat er nu staat ontsleuteld is, en daarna in één keer beoordelen.
    //    Geeft false als er intussen een andere kamer is (dan stoppen).
    async ontsleutelAanwezigheid(cs, s) {
      const { unseal } = cs;
      for (let again = true; again;) {
        again = false;
        for (const pid of Object.keys(s.tree.p)) {
          const node = s.tree.p[pid];
          if (!node || typeof node.v !== 'string') continue;
          const c = s.dec.get(pid);
          if (c && c.v === node.v) continue;
          const v = node.v;
          let obj = null;
          try { obj = await unseal(s.key, v); } catch (e) { obj = null; }
          if (cs.S !== s) return false;
          s.dec.set(pid, { v, obj });
          again = true;
        }
      }
      return true;
    },
    /** Wie er is: pid → { o: ontsleutelde aanwezigheid, t: servertijd }. Ruimt ook oude ontsleutelingen op. */
    aanwezigen(cs, s) {
      const P = {};
      for (const pid of Object.keys(s.tree.p)) {
        const node = s.tree.p[pid], c = s.dec.get(pid);
        if (node && c && c.v === node.v && c.obj && typeof c.obj === 'object') P[pid] = { o: c.obj, t: typeof node.t === 'number' ? node.t : 0 };
      }
      for (const pid of [...s.dec.keys()]) if (!s.tree.p[pid]) s.dec.delete(pid);
      return P;
    },
    // 2. mijn eigen teken van leven terug van de server: vanaf dan is te beoordelen wie er nog is.
    //    Geeft fresh (is pid er nog: true/false, null = nog niet te zeggen), theirs (wat pid over mij zegt)
    //    en step (de regels voor één schakel; true als hij staat).
    beoordeling(cs, s, P, evs) {
      const { stapSchakel } = cs;
      const me = s.pid;
      const myT = (s.tree.p[me] && typeof s.tree.p[me].t === 'number' && s.tree.p[me].t) || 0;
      if (s.needEcho && myT > s.echoBase) s.needEcho = false;
      const judge = !s.needEcho && myT > 0;
      const fresh = pid => {
        const p = P[pid];
        if (!p) return false;
        if (!judge) return null;
        return myT - p.t < (p.o.z ? T.staleAsleep : T.stale);
      };
      const theirs = pid => {
        const p = P[pid], k = p && p.o.k && p.o.k[me];
        return Array.isArray(k) ? { g: +k[0] || 0, ready: k[1] == null ? null : +k[1] } : { g: -1, ready: null };
      };
      const step = pid => stapSchakel(s, pid, P[pid], theirs(pid), fresh(pid), evs);
      return { judge, fresh, theirs, step };
    },
    /** De regels voor één schakel; geeft true als hij (nog) staat. */
    stapSchakel(cs, s, pid, p, th, f, evs) {
      const { drop } = cs;
      const l = s.links.get(pid);
      if (p) l.name = String(p.o.n || l.name || '');
      // de ander heeft een hogere ronde: overnemen
      if (th.g > l.g) {
        if (l.up) { l.up = false; evs.push({ type: 'disconnected', id: pid }); }
        l.g = th.g; l.ready = null; s.dirty = true;
      }
      if (f === null) return l.up;
      // zelfde ronde en de ander is er: ik ben klaar, mijn berichten tellen vanaf hier
      if (f && l.g > 0 && th.g === l.g && l.ready == null) { l.ready = s.seq + 1; s.dirty = true; }
      const should = !!f && l.g > 0 && th.g === l.g && l.ready != null && th.ready != null;
      if (l.up && !should) drop(s, pid, l, evs);
      else if (!l.up && should) {
        l.up = true; l.next = Math.max(th.ready, +p.o.s0 || 1); l.pe = p.o.e || 0; l.downAt = 0; s.everUp = true;
        evs.push({ type: 'connected', id: pid, name: l.name });
      }
      return l.up;
    },
    /** Host: nieuwe spelers toelaten en bestaande schakels bijwerken of opruimen. */
    hostRonde(cs, s, P, now, evs, b) {
      const { link, magErbij } = cs;
      const anyUp = () => [...s.links.values()].some(l => l.up);
      const busy = () => [...s.links.values()].some(l => !l.up && !l.downAt && now - l.since < T.handshake);
      for (const pid of Object.keys(P)) {
        if (!magErbij(s, P, pid, b, anyUp, busy)) continue;
        if (!s.multi) for (const [old, lo] of [...s.links]) if (!lo.up) s.links.delete(old);   // oude, verbroken schakel maakt plaats
        const l = link(s, pid, P[pid].o.n);
        l.g = Math.max(1, b.theirs(pid).g + 1);
        s.dirty = true;
        evs.push({ type: 'connecting', id: pid, name: l.name });
        l.said = true;
      }
      for (const [pid, l] of [...s.links]) {
        const gone = !P[pid];
        const up = gone ? false : b.step(pid);
        if (gone || (!up && b.fresh(pid) === false && (!l.downAt || now - l.downAt > T.forget) && now - l.since > T.handshake)) {
          // weg (afgemeld) of nooit echt aangekomen / te lang weg: opruimen
          if (l.up) evs.push({ type: 'disconnected', id: pid });
          const never = !l.downAt && !l.up;
          s.links.delete(pid); s.dirty = true;
          if (never && s.open && !anyUp()) evs.push({ type: 'hosting' });   // spel staat weer gewoon open
        }
      }
    },
    /** Host: mag deze aanwezige speler nu een schakel krijgen? */
    magErbij(cs, s, P, pid, b, anyUp, busy) {
      if (pid === s.pid || P[pid].o.h || s.ban.has(pid) || s.links.has(pid)) return false;
      if (b.fresh(pid) !== true || !s.open) return false;
      if (s.multi ? s.links.size >= 12 : (anyUp() || busy())) return false;
      return !!P[pid].o.mu === s.multi;       // ander soort spel: die krijgt zelf een melding
    },
    /** Gast: de host is wie het spel gemaakt heeft (de verste aanwezigheid met h = 1).
     *  Blijf bij de host die je had zolang die er nog is; anders de meest recente. */
    kiesHost(cs, s, P, b) {
      const me = s.pid;
      if (s.hostPid && P[s.hostPid] && P[s.hostPid].o.h && b.fresh(s.hostPid) !== false) return s.hostPid;
      let hostPid = '';
      for (const pid of Object.keys(P)) if (pid !== me && P[pid].o.h && (!hostPid || P[pid].t > P[hostPid].t)) hostPid = pid;
      return hostPid;
    },
    /** Gast: de host volgen. Geeft true als de kamer is opgeruimd (dan stopt de beoordeling). */
    gastRonde(cs, s, P, now, evs, b) {
      const { eersteKeerMislukt, kiesHost, teardown, volgHost } = cs;
      const hostPid = kiesHost(s, P, b);
      if (hostPid !== s.hostPid) {
        // andere host dan eerst (spel opnieuw gemaakt met dezelfde code): oude schakel weg
        for (const [pid, l] of [...s.links]) {
          if (pid === hostPid) continue;
          if (l.up) evs.push({ type: 'disconnected', id: pid });
          s.links.delete(pid); s.dirty = true;
        }
        s.hostPid = hostPid; s.hostSeenAt = hostPid ? now : 0;
      }
      if (hostPid && volgHost(s, P, hostPid, evs, b)) return true;
      const up = hostPid && s.links.get(hostPid) && s.links.get(hostPid).up;
      if (up) s.lonelyAt = 0; else if (!s.lonelyAt) s.lonelyAt = now;
      if (up || !b.judge) return false;
      if (s.everUp) {
        if (now - s.lonelyAt > T.idle) { teardown(); return true; }   // host komt niet meer terug: stil opruimen
        return false;
      }
      return eersteKeerMislukt(s, P, now, hostPid, b);
    },
    /** Gast: schakel met de host bijwerken. Geeft true als de host ons weert of een ander spel speelt. */
    volgHost(cs, s, P, hostPid, evs, b) {
      const { link, out, teardown } = cs;
      const hp = P[hostPid].o;
      if (Array.isArray(hp.ban) && hp.ban.includes(s.pid)) {
        const l = s.links.get(hostPid);
        const was = !!(l && l.up);
        teardown();
        if (was) out({ type: 'disconnected', id: hostPid });
        else out({ type: 'error', where: 'join', code: 'inet-busy', message: 'inet-busy' });
        return true;
      }
      if (!!hp.mu !== s.multi) {
        teardown();
        out({ type: 'error', where: 'join', code: 'inet-other', message: 'inet-other', game: hp.gm || '' });
        return true;
      }
      const l = link(s, hostPid, hp.n);
      if (!l.said && b.fresh(hostPid) !== false) { l.said = true; evs.push({ type: 'connecting', id: hostPid, name: String(hp.n || '') }); }
      b.step(hostPid);
      return false;
    },
    /** Gast: eerste keer verbinden lukt niet: zeggen waarom, dan kan de speler de code nakijken. */
    eersteKeerMislukt(cs, s, P, now, hostPid, b) {
      const { out, teardown } = cs;
      const waited = now - s.startAt;
      const hostOk = hostPid && b.fresh(hostPid) === true;
      if (!hostOk && waited > T.noHost) { teardown(); out({ type: 'error', where: 'join', code: 'inet-nohost', message: 'inet-nohost' }); return true; }
      if (hostOk && now - s.hostSeenAt > T.noAccept) {
        const hp = P[hostPid].o, full = !hp.o || (!hp.mu && Object.keys(hp.k || {}).some(k => k !== s.pid));
        teardown();
        out({ type: 'error', where: 'join', code: full ? 'inet-busy' : 'inet-nohost', message: 'inet' });
        return true;
      }
      return false;
    },
    // 3. berichten afleveren, per afzender op volgorde. Eerst vastleggen wat er nu ligt (nummer + inhoud):
    //    tijdens het ontsleutelen kan de ander al aan het opruimen zijn, en dan mag er niets tussendoor vallen.
    verzamelBerichten(cs, s, P) {
      const { opVolgorde } = cs;
      const per = new Map();
      for (const key of Object.keys(s.tree.m)) {
        const i = key.lastIndexOf('-');
        if (i < 1) continue;
        const pid = key.slice(0, i), l = s.links.get(pid);
        if (!l || !l.up) continue;
        const n = +key.slice(i + 1), node = s.tree.m[key];
        if (!(n >= l.next) || !node) continue;
        if (!per.has(pid)) per.set(pid, []);
        per.get(pid).push([n, node.v]);
      }
      const work = [];
      for (const [pid, list] of per) work.push(opVolgorde(pid, s.links.get(pid), P[pid], list));
      return work;
    },
    /** Berichten van één afzender op nummer; stopt bij een gat (berichten gemist). */
    opVolgorde(cs, pid, l, p, list) {
      list.sort((a, b) => a[0] - b[0]);
      // nieuwe pagina bij de ander (ander spel geopend): de nummering springt, dat is geen gat
      const jump = next => (p && p.o.e !== l.pe && +p.o.s0 > next ? +p.o.s0 : 0);
      let next = l.next, gap = false, pe = l.pe;
      const items = [];
      for (const [n, v] of list) {
        if (n < next) continue;
        if (n > next) {
          const to = jump(next);
          if (to) { next = to; pe = p.o.e; }
          if (n < next) continue;
          if (n > next) { gap = true; break; }   // berichten gemist (al opgeruimd)
        }
        items.push([n, v]);
        next = n + 1;
      }
      if (!gap) [next, pe] = laatsteSprong(p, next, pe, jump);
      return { pid, l, items, gap, next, pe };
    },
    /** Ontsleutelen en klaarzetten als gebeurtenis. Geeft false als er intussen een andere kamer is. */
    async bezorg(cs, s, work, evs) {
      const { drop, unseal } = cs;
      for (const w of work) {
        for (const [n, v] of w.items) {
          let msg = null;
          try { msg = await unseal(s.key, v); } catch (e) { msg = null; }
          if (cs.S !== s) return false;
          w.l.next = n + 1;
          if (msg && (msg.to == null || msg.to === s.pid) && typeof msg.d === 'string') evs.push({ type: 'message', id: w.pid, data: msg.d });
        }
        if (w.gap) drop(s, w.pid, w.l, evs);   // schakel opnieuw opbouwen; daarna sturen de spellen elkaar de stand
        else { w.l.next = Math.max(w.l.next, w.next); w.l.pe = w.pe; }
      }
      return true;
    },
    // ---------------------------------------------------------------- klok
    wire(cs) {
      const { env, sleep, stopStream, wake } = cs;
      if (cs.wired) return;
      cs.wired = true;
      env.listen('online', () => { const s = cs.S; if (s) { s.esFails = 0; s.backoff = T.retry; wake(s); } });
      env.listen('offline', () => { const s = cs.S; if (s) stopStream(s); });
      env.listen('visibilitychange', () => { const s = cs.S; if (!s) return; if (env.hidden()) sleep(s); else wake(s); });
      env.listen('pagehide', () => { const s = cs.S; if (s) sleep(s); });
      env.listen('pageshow', () => { const s = cs.S; if (s && !env.hidden()) wake(s); });
    },
    /** Pagina naar de achtergrond (of weg): laten weten dat we "even weg" zijn, zodat de ander niet meteen afhaakt. */
    sleep(cs, s) {
      const { base, env, persist, presence, seal, stopStream } = cs;
      if (s.asleep || !s.key) { persist(); return; }
      s.asleep = true;
      persist();
      stopStream(s);
      // los verzoek dat de pagina mag overleven; de gewone wachtrij loopt op de achtergrond niet betrouwbaar door
      (async () => {
        try {
          const v = await seal(s.key, presence(s));
          if (cs.S !== s || !s.asleep) return;
          const body = {}; body['p/' + s.pid] = { v, t: { '.sv': 'timestamp' } };
          env.fetch(base(s) + '.json', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
        } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'verbinding'); }
      })();
    },
    wake(cs, s) {
      const { env, pump, startStream } = cs;
      if (env.hidden()) return;
      const was = s.asleep;
      s.asleep = false;
      if (!s.key) return;
      if (was) { s.needEcho = true; s.echoBase = (s.tree.p[s.pid] && s.tree.p[s.pid].t) || 0; s.lastOk = env.now(); }
      s.dirty = true; s.presJson = '';
      pump();
      if (was || (!s.es && !s.pollT)) startStream();
    },
    clocks(cs, s) {
      const { changed, drop, env, out, persist, pump, refresh, startStream } = cs;
      const beat = () => {
        if (cs.S !== s) return;
        if (!env.hidden() && !s.asleep) { s.dirty = true; pump(); persist(); }
        s.beatT = env.setTimeout(beat, T.beat);
      };
      const tick = () => {
        if (cs.S !== s) return;
        if (!env.hidden() && !s.asleep) {
          // zelf te lang niets kunnen versturen: voor het spel is de verbinding dan weg
          if (s.everOk && env.now() - s.lastOk > T.outage) {
            const evs = [];
            s.links.forEach((l, pid) => { if (l.up) drop(s, pid, l, evs); });
            s.needEcho = true; s.echoBase = (s.tree.p[s.pid] && s.tree.p[s.pid].t) || 0; s.lastOk = env.now();
            if (evs.length) { persist(); changed(); evs.forEach(out); }
            if (cs.S !== s) return;
            startStream();
          }
          refresh();
        }
        s.tickT = env.setTimeout(tick, T.tick);
      };
      s.beatT = env.setTimeout(beat, T.beat);
      s.tickT = env.setTimeout(tick, T.tick);
    },
    async begin(cs, s, fresh) {
      const { changed, clocks, derive, env, fatal, pump, startStream, wire } = cs;
      wire();
      try {
        const k = await derive(s.code);
        if (cs.S !== s) return;
        s.room = k.room; s.key = k.key;
      } catch (e) { fatal(s, s.role, 'inet-crypto'); return; }
      if (fresh && s.role === 'host' && !(await schoneKamer(cs, s))) return;
      if (cs.S !== s) return;
      if (env.hidden()) s.asleep = true;
      clocks(s);
      pump();
      startStream();
      changed();
    },
    // ---------------------------------------------------------------- wat w2.js aanroept
    hostCode(cs) {
      const { env, newCode, sjson, sset } = cs;
      const c = sjson('w2-inet-code');
      if (c && cleanCode(c.code) && env.now() - (c.at || 0) < T.codeKeep) return c.code;
      const code = newCode();
      sset('w2-inet-code', JSON.stringify({ code, at: env.now() }));
      return code;
    }
  };

  /** Na de rij: staat de ander al op een nieuwe pagina, dan daar verder tellen. */
  function laatsteSprong(p, next, pe, jump) {
    if (p && p.o.e !== pe) { const to = jump(next); if (to) next = to; pe = p.o.e; }
    return [next, pe];
  }

  /** Gebeurtenissen doorgeven; een bericht niet meer als er intussen een ander spel loopt. */
  function geefDoor(cs, s, evs) {
    const { changed, out, persist } = cs;
    if (evs.some(e => e.type !== 'message')) { persist(); changed(); }
    for (const ev of evs) { if (cs.S !== s && ev.type === 'message') break; out(ev); }
  }

  /** Een schone kamer: resten van een vorig spel met dezelfde code weg. false = stoppen. */
  async function schoneKamer(cs, s) {
    const { base, env, fatal } = cs;
    try {
      const r = await env.fetch(base(s) + '.json', { method: 'DELETE' });
      if (cs.S !== s) return false;
      if (r.status === 401 || r.status === 403) { fatal(s, 'host', 'inet-rules'); return false; }
    } catch (e) { if (cs.S !== s) return false; fatal(s, 'host', 'inet-offline'); return false; }
    return true;
  }

  /** inet.js geeft zijn tijden (T) en cleanCode mee en krijgt de functies terug. */
  function maak(t, c) { T = t; cleanCode = c; return RONDE; }

  root.W2InetRonde = maak;
  if (typeof module !== 'undefined' && module.exports) module.exports = maak;
})(typeof window !== 'undefined' ? window : globalThis);
