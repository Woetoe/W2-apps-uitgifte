// vandaag: het script van de pagina (stond eerder in index.html).
'use strict';
(function () {
  const esc = window.W2Spel.esc;
  const back = document.getElementById('back');
  back.innerHTML = window.UI && UI.icon ? UI.icon('back') : '‹';
  window.UIback = () => { location.href = '../index.html#spellen'; return true; };
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

  function held() {
    const L = W2Dag.dagelijks(), n = L.filter(x => x.klaar).length, nu = new Date();
    const t = n === L.length ? 'Alles gedaan. Knap! Morgen weer nieuw.' : n === 0 ? 'Nog niets gedaan: ' + L.length + ' dingen wachten op je.' : n + ' van ' + L.length + ' gedaan';
    document.getElementById('held').innerHTML = `<h2>☀️ De Dagelijkse Dosis</h2><p>${DAGEN[nu.getDay()]} ${nu.getDate()} ${MAANDEN[nu.getMonth()]}</p>
      <div class="bar"><i style="width:${Math.round(100 * n / L.length)}%"></i></div><div class="t">${t}</div>`;
  }
  /** Per extra kaart: [onderregel, rechts]; null als het spel er niet is. */
  const EXTRA_REGEL = {
    raadwoord(x, R) {
      if (!R) return null;
      const b = R.blad(R.vandaag());
      return ['Blaadje #' + b.nr + ' · ' + R.SOORTNAAM[b.soort], x.klaar ? `<b>${x.score}</b><small>${x.score === '✅' ? 'goed' : 'geleerd'}</small>` : '<em>Raden ›</em>'];
    },
    wistjedat(x, R, J) {
      if (!J) return null;
      const w = J.weetjeVan(J.vandaag());
      return [w.thema.emoji + ' ' + w.thema.naam + (x.klaar ? ' · ' + w.t : ''), x.klaar ? '<b>✓</b><small>gelezen</small>' : '<em>Lezen ›</em>'];
    },
    huisdier: x => [x.sub + ' in de Royal Lounge Castle', x.klaar ? '<b>✓</b><small>verzorgd</small>' : '<em>Verzorgen ›</em>']
  };
  function extra() {
    const L = W2Dag.dagelijks().filter(x => !x.highscore);
    const R = window.RAADW, J = window.WJD;
    const html = L.map(x => {
      const regel = Object.prototype.hasOwnProperty.call(EXTRA_REGEL, x.id) ? EXTRA_REGEL[x.id] : null;
      const [sub, st] = (regel && regel(x, R, J)) || ['', ''];
      return `<a class="kaart" href="../${x.href}" style="--c:${x.kleur}"><span class="em">${x.emoji}</span><span class="tx"><b>${esc(x.titel)}</b><small>${esc(sub)}</small></span><span class="st">${st}</span></a>`;
    }).join('');
    document.getElementById('extra').innerHTML = html;
  }
  function alles() { held(); extra(); }
  W2Dag.mount(document.getElementById('challenges'), { basis: '../' });
  alles();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) alles(); });
  window.addEventListener('pageshow', alles);
})();
