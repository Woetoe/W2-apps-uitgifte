// legtuit: het script van de pagina (stond eerder in index.html).
(function(){
const WORDS = {
mensen:"Max Verstappen|André Hazes|Johan Cruijff|Anne Frank|Rembrandt|Vincent van Gogh|Koning Willem-Alexander|Koningin Máxima|Prinses Beatrix|Mark Rutte|Linda de Mol|Guus Meeuwis|Marco Borsato|Tiësto|Martin Garrix|Armin van Buuren|Virgil van Dijk|Frenkie de Jong|Arjen Robben|Sven Kramer|Dafne Schippers|Sifan Hassan|Freek Vonk|Paul de Leeuw|Jan Smit|Wim Hof|Dick Bruna|Annie M.G. Schmidt|Michiel de Ruyter|Willem van Oranje|Anton Geesink|Fanny Blankers-Koen|Epke Zonderland|Pieter van den Hoogenband|Albert Einstein|Napoleon|Cleopatra|Julius Caesar|Elon Musk|Taylor Swift|Beyoncé|Michael Jackson|Elvis Presley|Madonna|Barack Obama|Nelson Mandela|Martin Luther King|Leonardo da Vinci|Mozart|Beethoven|Picasso|Shakespeare|Charlie Chaplin|Marilyn Monroe|Lionel Messi|Cristiano Ronaldo|Serena Williams|Usain Bolt|Muhammad Ali|Michael Jordan|Roger Federer|Lewis Hamilton|Steve Jobs|Bill Gates|Prinses Diana|Koningin Elizabeth|Christoffel Columbus|Neil Armstrong|Isaac Newton|Charles Darwin|Marie Curie|Frida Kahlo|Adele|Ed Sheeran|Freddie Mercury|Bob Marley|Mr. Bean|Joost Klein",
plekken:"Amsterdam|Rotterdam|Maastricht|Giethoorn|Texel|Ameland|Schiermonnikoog|Zandvoort|Scheveningen|Keukenhof|Efteling|Kinderdijk|Afsluitdijk|De Veluwe|Domtoren|Erasmusbrug|Rijksmuseum|Anne Frank Huis|Schiphol|Madurodam|Zaanse Schans|Volendam|Markthal|Waddenzee|Vaalserberg|Deltawerken|Binnenhof|Paleis op de Dam|Parijs|Londen|New York|Rome|Barcelona|Tokio|Sydney|Dubai|Las Vegas|Hollywood|Eiffeltoren|Vrijheidsbeeld|Big Ben|Colosseum|Toren van Pisa|Chinese Muur|Piramides van Gizeh|Taj Mahal|Mount Everest|Sahara|Amazone|Niagarawatervallen|Grand Canyon|Antarctica|IJsland|Noorwegen|Venetië|Disneyland Parijs|Kremlin|Witte Huis|Vaticaanstad|Machu Picchu|Bali|Curaçao|Suriname|Mallorca|Ibiza|Zwitserland|Australië|Kaapstad|Hawaii|Noordpool|De maan|Mars|Atlantis|Brussel|Berlijn|Lapland|Gardameer|Ardennen|Kanaaltunnel|Stonehenge",
film:"Titanic|Harry Potter|Star Wars|Frozen|De Leeuwenkoning|Jurassic Park|Toy Story|Shrek|James Bond|Pirates of the Caribbean|In de ban van de ring|Home Alone|Mamma Mia!|Grease|Top Gun|Rocky|Jaws|E.T.|Finding Nemo|Minions|Barbie|Friends|Game of Thrones|Squid Game|Stranger Things|The Simpsons|Goede Tijden, Slechte Tijden|Wie is de Mol?|Boer zoekt Vrouw|Heel Holland Bakt|Het Klokhuis|Sesamstraat|Jeugdjournaal|Pippi Langkous|Nijntje|Kabouter Plop|Bassie en Adriaan|Sinterklaasjournaal|Eurovisiesongfestival|Lowlands|Pinkpop|Zwarte Cross|Top 2000|Bohemian Rhapsody|The Beatles|ABBA|Rolling Stones|Coldplay|K3|BLØF|Golden Earring|Netflix|Spotify|TikTok|YouTube|Oscar|Studio Sport|Ik hou van Holland|Expeditie Robinson|Spider-Man|Batman|Superman|Mickey Mouse|Kuifje|Asterix en Obelix|Suske en Wiske|Donald Duck|Dikkie Dik|Paw Patrol|Peppa Pig|Bambi|Sneeuwwitje|Assepoester|De Kleine Zeemeermin|Avatar|The Matrix|Indiana Jones|Back to the Future|Ghostbusters|Karate Kid|Dirty Dancing|Mean Girls",
sport:"Elfstedentocht|Tour de France|Wimbledon|Olympische Spelen|WK voetbal|Champions League|Formule 1|Dakar Rally|Marathon|Schaatsen|Korfbal|Hockey|Judo|Darts|Snooker|Golf|Tennis|Padel|Wielrennen|Zwemmen|Turnen|Paardrijden|Skiën|Snowboarden|Surfen|Kitesurfen|Boksen|Sumoworstelen|Karate|Rugby|Basketbal|Volleybal|Beachvolleybal|Handbal|Honkbal|Waterpolo|Roeien|Zeilen|Bowlen|Jeu de boules|Klaverjassen|Schaken|Dammen|Monopoly|Mens-erger-je-niet|Ganzenbord|Stratego|Kolonisten van Catan|Twister|Jenga|Uno|Rummikub|Pictionary|Tetris|Super Mario|Minecraft|Fortnite|Pokémon|Rubiks kubus|Sjoelen|Penalty|Buitenspel|Hattrick|Gele kaart|VAR|Ajax|PSV|Feyenoord|Het Nederlands elftal|Scheidsrechter|Keeper|Ippon|Zwarte band|Gouden medaille|Estafette|Polsstokhoogspringen|Fierljeppen|Kaatsen|Trampolinespringen|Bungeejumpen|Parachutespringen|Klimmen|Yoga|Fitness|Hardlopen|Verstoppertje|Tikkertje|Hinkelen",
dieren:"Olifant|Giraf|Leeuw|Tijger|Zebra|Nijlpaard|Neushoorn|Krokodil|Pinguïn|IJsbeer|Panda|Koala|Kangoeroe|Luiaard|Kameleon|Flamingo|Papegaai|Uil|Adelaar|Ooievaar|Zwaan|Eend|Kip|Haan|Koe|Varken|Schaap|Geit|Paard|Ezel|Pony|Hond|Kat|Konijn|Cavia|Hamster|Goudvis|Egel|Eekhoorn|Vos|Wolf|Das|Bever|Hert|Ree|Wild zwijn|Mol|Muis|Rat|Vleermuis|Kikker|Pad|Slak|Regenworm|Spin|Mier|Bij|Wesp|Vlinder|Rups|Lieveheersbeestje|Mug|Vlieg|Libel|Sprinkhaan|Haai|Walvis|Dolfijn|Zeehond|Octopus|Kwal|Krab|Kreeft|Zeepaardje|Zeester|Schildpad|Slang|Hagedis|Gorilla|Chimpansee|Orang-oetan|Kameel|Lama|Alpaca|Struisvogel|Pauw|Kolibrie|Toekan|Specht|Merel|Mus|Meeuw|Reiger|Ekster|Kraai|Wasbeer|Stinkdier|Bruine beer|Jachtluipaard|Hyena|Gnoe|Okapi|Miereneter|Gordeldier|Bidsprinkhaan|Dinosaurus|Eenhoorn",
feest:"Kerstmis|Kerstboom|Kerstman|Kerstdiner|Kerstpakket|Kerstmarkt|Gourmetten|Sinterklaas|Zwarte Piet|Pepernoten|Chocoladeletter|Schoencadeau|Surprise|Sinterklaasgedicht|Pakjesavond|Stoomboot|Oud en nieuw|Oliebol|Appelflap|Vuurwerk|Champagne|Aftellen|Goede voornemens|Nieuwjaarsduik|Pasen|Paasei|Paashaas|Paasontbijt|Eieren zoeken|Palmpasen|Koningsdag|Vrijmarkt|Oranje tompouce|Bevrijdingsdag|Dodenherdenking|Twee minuten stilte|Carnaval|Prins Carnaval|Elfde van de elfde|Halloween|Pompoen snijden|Trick or treat|Sint-Maarten|Lampion|Valentijnsdag|Moederdag|Vaderdag|Verjaardag|Slingers|Taart|Kaarsjes uitblazen|Er is er een jarig|Abraham|Sarah|Bruiloft|Bruidstaart|Huwelijksreis|Babyshower|Beschuit met muisjes|Kraamvisite|Prinsjesdag|Hoedjesdag|Dierendag|Pinksteren|Hemelvaartsdag|Ramadan|Suikerfeest|Chinees Nieuwjaar|Thanksgiving|Kalkoen|Diwali|Chanoeka|Keti Koti|Sint-Patricksdag|Oktoberfest|Kermis|Zomerfeest|Barbecue|Vakantie|Kerstvakantie|Mistletoe|Advent|Adventskalender|Kerststal|Engeltje|Rendier|Sneeuwpop|Kerstlied|Wenslijstje|Cadeaupapier|Feestmuts|Toeter|Confetti|Ballonnen|Polonaise",
alles:"Stroopwafel|Bitterbal|Kroket|Haring|Hagelslag|Drop|Poffertjes|Erwtensoep|Stamppot|Oliebol|Frikandel|Patatje oorlog|Kaasschaaf|Klompen|Tulp|Windmolen|Bakfiets|Gracht|Woonboot|Koningsdag|Sinterklaas|Pepernoten|Carnaval|Oud en nieuw|Vuurwerk|Paasei|Kerstboom|Verjaardagskalender|Tandarts|Brandweer|Ambulance|Brievenbus|Paraplu|Zonnebrand|Smartphone|Wifi|Oplader|Selfie|Emoji|Wekker|Stofzuiger|Wasmachine|Magnetron|Koelkast|Trampoline|Glijbaan|Achtbaan|Reuzenrad|Suikerspin|Vuurtoren|Dijk|Polder|Sluis|Regenboog|Onweer|Sneeuwpop|Pinguïn|Giraf|Olifant|Kangoeroe|Eenhoorn|Draak|Spook|Vampier|Robot|Ufo|Astronaut|Piraat|Ridder|Tovenaar|Koekoeksklok|Verrekijker|Microscoop|Kompas|Tent|Caravan|Slaapzak|Barbecue|Picknick|Sauna|Kapper|Bruiloft|Huwelijksaanzoek|Rijbewijs|Belastingdienst|File|OV-chipkaart|Tijdmachine|Schatkaart|Kampvuur|Hangmat|Kerstman|Tandenfee|Paashaas|Pindakaas|Ontbijt op bed|Fietsenrek|Lekke band|Wachtrij|Statiegeld"
};
const CATS = [
  {id:'mensen', name:'Mensen'},
  {id:'plekken', name:'Plekken'},
  {id:'film', name:'Film, tv & muziek'},
  {id:'sport', name:'Sport & spel'},
  {id:'dieren', name:'Dieren'},
  {id:'feest', name:'Feestdagen'},
  {id:'alles', name:'Van alles'},
  {id:'eigen', name:'Eigen woorden'}
];
const CAT = Object.fromEntries(CATS.map(c=>[c.id,c]));
const TEAMS = [['Rood','--t1'],['Blauw','--t2'],['Geel','--t3'],['Groen','--t4'],['Paars','--t5'],['Oranje','--t6']];
const FACES = [0,0,1,1,2,2];
const KEY = 'legtuit-v1';
const app = document.getElementById('app');

function rand(n){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;}
function shuffle(arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function tc(c){return 'var('+TEAMS[c][1]+')';}

function defaults(){return {screen:'setup',settings:{teams:[{name:'Team Rood',c:0},{name:'Team Blauw',c:1}],time:30,length:30,sound:true,dice:true,genres:['mensen','plekken','film','sport','alles']},custom:'',used:{},game:null};}
function load(){try{const r=localStorage.getItem(KEY);if(r){const d=JSON.parse(r);const s=Object.assign(defaults(),d);s.settings=Object.assign(defaults().settings,d.settings||{});return s;}}catch(e){ globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); }return null;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){ window.W2 && W2.stil && W2.stil(e, 'opslaan'); }}

let S = load() || defaults();
const ui = {board:false, stop:false, rolling:false, face:1, anim:null};

/* ---------- Woorden ---------- */
function customWords(){return [...new Set(S.custom.split('\n').map(w=>w.trim()).filter(Boolean))];}
function wordsOf(id){return id==='eigen'?customWords():WORDS[id].split('|');}
function nextWord(id){
  const list=wordsOf(id);
  let used=(S.used[id]||[]).filter(w=>list.includes(w));
  let avail=list.filter(w=>!used.includes(w));
  if(!avail.length){used=[];avail=list.slice();}
  const w=avail[rand(avail.length)];
  used.push(w); S.used[id]=used; return w;
}
const BASE=['mensen','plekken','film','sport','dieren','feest','alles'];
function genres(){const g=(S.settings.genres||[]).filter(id=>WORDS[id]);return g.length?g:BASE.slice(0,1);}
function pool(){const p=BASE.filter(id=>genres().includes(id));if(customWords().length>=5)p.push('eigen');return p;}
function drawCard(){
  const p=pool(); let cats;
  if(p.length>=5){const pick=shuffle(p).slice(0,5);cats=p.filter(id=>pick.includes(id));}
  else{cats=p.slice();while(cats.length<5)cats.push(p[rand(p.length)]);cats.sort((a,b)=>p.indexOf(a)-p.indexOf(b));}
  const seen=new Set(), out=[];
  for(const id of cats){let w,n=0;do{w=nextWord(id);n++;}while(seen.has(w)&&n<20);seen.add(w);out.push({cat:id,word:w});}
  return out;
}

/* ---------- Geluid, trillen, scherm aan ---------- */
let ac=null;
function audio(){if(!S.settings.sound)return null;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac;}catch(e){return null;}}
function beep(f,d,type,vol){const a=audio();if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(vol||0.18,a.currentTime);g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d);}catch(e){ /* geluid kan niet: niet erg */ }}
function buzz(ms){if(!S.settings.sound)return;try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){ /* trillen kan niet op dit toestel: niet erg */ }}
let wake=null;
async function requestWake(){try{if('wakeLock' in navigator&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null;});}}catch(e){ /* scherm aan houden lukt niet: niet erg */ }}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.game)requestWake();});

/* ---------- Spelverloop ---------- */
function startGame(){
  const st=S.settings;
  S.game={teams:st.teams.map(t=>({name:(t.name||'').trim()||('Team '+TEAMS[t.c][0]),c:t.c,pos:0,
    players:(t.players||'').split(',').map(p=>p.trim()).filter(Boolean),next:0})),turn:0,round:1,dice:null,card:null,checked:[],endsAt:0,last:null,winner:null,length:st.length};
  if(window.W2Potje) S.game.pid=W2Potje.nieuwId();
  if(!st.dice) S.game.dice=0;
  S.screen='pass'; save(); requestWake(); audio(); render();
}
function roll(){
  if(ui.rolling)return; audio(); ui.rolling=true; let n=0; render();
  const iv=setInterval(()=>{
    ui.face=FACES[rand(6)]; paintDie(true); beep(300+rand(200),0.03,'square',0.05);
    if(++n>=10){clearInterval(iv);ui.rolling=false;S.game.dice=FACES[rand(6)];beep(660,0.15);save();render();}
  },75);
}
function startTurn(){
  const g=S.game; audio(); requestWake();
  g.card=drawCard(); g.checked=[false,false,false,false,false];
  g.endsAt=Date.now()+S.settings.time*1000;
  S.screen='play'; save(); render(); runTick();
}
let tick=null, lastSec=null;
function runTick(){
  clearInterval(tick); lastSec=null;
  tick=setInterval(()=>{
    const g=S.game; if(!g||S.screen!=='play'){clearInterval(tick);return;}
    const left=Math.max(0,(g.endsAt-Date.now())/1000);
    paintTimer(left);
    const s=Math.ceil(left);
    if(s!==lastSec){lastSec=s; if(s<=5&&s>0){beep(880,0.09,'sine',0.2);buzz(40);}}
    if(left<=0){clearInterval(tick);timeUp(false);}
  },100);
}
function timeUp(all){
  if(all){beep(660,0.12);setTimeout(()=>beep(990,0.25),120);buzz([60,40,60]);}
  else{beep(170,0.7,'sawtooth',0.22);buzz([300,100,300]);}
  S.screen='check'; save(); render();
}
function explainer(t){const p=t.players||[];return p.length?p[(t.next||0)%p.length]:null;}
function correct(){return S.game.checked.filter(Boolean).length;}
function confirmTurn(){
  const g=S.game, t=g.teams[g.turn];
  const steps=Math.max(0,correct()-(g.dice||0));
  const from=t.pos, to=Math.min(g.length,from+steps);
  g.last={team:g.turn,from,to,steps,who:explainer(t)}; t.pos=to;
  if((t.players||[]).length) t.next=((t.next||0)+1)%t.players.length;
  if(to>=g.length){ g.winner=g.turn; telPotje(g); }
  S.screen='move'; save();
  ui.anim={team:g.turn,pos:from}; render();
  if(steps===0){ui.anim=null;render();return;}
  const iv=setInterval(()=>{
    ui.anim.pos++; beep(440+ui.anim.pos*12,0.06,'triangle',0.15); paintBoard(ui.anim.pos);
    if(ui.anim.pos>=to){clearInterval(iv);ui.anim=null;if(g.winner!=null){beep(660,0.15);setTimeout(()=>beep(880,0.15),150);setTimeout(()=>beep(1320,0.35),300);buzz([80,50,80,50,200]);}render();}
  },300);
}
/** Een uitgespeeld potje telt als gespeeld voor de kasteelpunten (teams op één telefoon: geen winnaar van deze telefoon). */
function telPotje(g){
  if(!window.W2Potje) return;
  g.pid=g.pid||W2Potje.nieuwId();
  W2Potje.klaar('legtuit','g',{id:g.pid});
}
function nextTurn(){
  const g=S.game;
  if(g.winner!=null){S.screen='win';save();render();return;}
  g.turn=(g.turn+1)%g.teams.length; if(g.turn===0)g.round++;
  g.dice=S.settings.dice?null:0; g.card=null; g.checked=[]; g.last=null;
  S.screen='pass'; save(); render();
}

/* ---------- Schermen ---------- */
function topBar(){
  return `<div class="top"><span class="round">Ronde ${S.game.round}</span>
    <button class="pill" data-a="board">Bord</button><button class="pill" data-a="stop">Stoppen</button></div>`;
}
function standings(){
  return `<div class="stand">${S.game.teams.map(t=>`<span><i class="dot" style="background:${tc(t.c)}"></i>${esc(t.name)} · ${t.pos}/${S.game.length}</span>`).join('')}</div>`;
}
function dieHTML(face,rolling){
  const pos={1:['2/2'],2:['1/1','3/3']}[face]||[];
  return `<div id="die" class="die ${face===0?'blank':''} ${rolling?'rolling':''}" aria-label="Dobbelsteen: ${face}">${pos.map(p=>`<i style="grid-area:${p.split('/')[0]}/${p.split('/')[1]}"></i>`).join('')}</div>`;
}
/** De pionnen op vakje i (een pion die loopt staat op animPos). */
function pionnenOp(g,i,animPos){
  return g.teams.map((t,ti)=>({t,p:(ui.anim&&ui.anim.team===ti)?(animPos??ui.anim.pos):t.pos})).filter(o=>o.p===i)
    .map(o=>`<span class="pawn" style="background:${tc(o.t.c)}" title="${esc(o.t.name)}"></span>`).join('');
}
function vakSoort(i,N){return i===0?['start','Start']:i===N?['finish','Finish']:['',i];}
function boardHTML(animPos){
  const g=S.game, N=g.length, cols=6, catCols=genres().map(c=>'--c-'+c);
  let out='';
  for(let i=0;i<=N;i++){
    const row=Math.floor(i/cols), k=i%cols, col=row%2===0?k+1:cols-k;
    const pawns=pionnenOp(g,i,animPos);
    const [cls,lab]=vakSoort(i,N);
    const hit=ui.anim&&(animPos??ui.anim.pos)===i&&i>0?' hit':'';
    out+=`<div class="cell ${cls}${hit}" style="grid-row:${row+1};grid-column:${col};border-bottom-color:var(${catCols[i%catCols.length]})"><span class="n">${lab}</span><span class="pawns">${pawns}</span></div>`;
  }
  return `<div class="board" id="board">${out}</div>`;
}
function wordsHTML(compact){
  const g=S.game;
  return `<div class="card${compact?' compact':''}">${g.card.map((w,i)=>`<button class="word ${g.checked[i]?'on':''}" data-a="tick" data-i="${i}" aria-pressed="${g.checked[i]}">
    <span class="stripe" style="background:var(--c-${w.cat})"></span>
    <span class="txt"><span class="cat">${esc(CAT[w.cat].name)}</span><span class="w">${esc(w.word)}</span></span>
    <span class="tick">✓</span></button>`).join('')}</div>`;
}

function vSetup(){
  const st=S.settings, cw=customWords().length;
  const total=genres().reduce((n,id)=>n+WORDS[id].split('|').length,0)+cw;
  return `<div class="wrap">
  <a class="homelink" data-terug href="../index.html"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Spellen</a>
  <div class="logo"><h1>Leg ’t <span>Uit</span></h1><p>Vijf woorden. ${st.time} seconden. Jij legt uit, je team raadt.</p>
    <div class="chips">${genres().map(c=>`<i style="background:var(--c-${c})"></i>`).join('')}</div></div>

  <section class="panel"><span class="label">Teams</span>
    <div class="teams">${st.teams.map((t,i)=>`<div class="team-row"><span class="dot" style="background:${tc(t.c)}"></span>
      <input id="team-${t.c}" data-in="team" data-i="${i}" value="${esc(t.name)}" maxlength="22" aria-label="Naam team ${i+1}">
      <button class="icon-btn" data-a="rmTeam" data-i="${i}" ${st.teams.length<=2?'disabled':''} aria-label="Team verwijderen">×</button>
      <input class="players" id="players-${t.c}" data-in="players" data-i="${i}" value="${esc(t.players||'')}" placeholder="Spelers, bv. Wouter, Sanne, Tom" aria-label="Spelers team ${i+1}"></div>`).join('')}</div>
    <span class="small">Zet komma's tussen de namen. De app wisselt per beurt wie er uitlegt.</span>
    ${st.teams.length<6?`<button class="btn ghost add" data-a="addTeam">+ Team toevoegen</button>`:''}
  </section>

  <section class="panel"><span class="label">Genres</span>
    <div class="genres">${BASE.map(id=>`<button data-a="genre" data-v="${id}" aria-pressed="${genres().includes(id)}"><i style="background:var(--c-${id})"></i>${esc(CAT[id].name)}</button>`).join('')}</div>
    <span class="small">Kies welke soorten woorden op de kaartjes komen. Minstens één.</span>
  </section>

  <section class="panel"><span class="label">Tijd per beurt</span>
    <div class="seg">${[20,30,45,60].map(v=>`<button data-a="time" data-v="${v}" aria-pressed="${st.time===v}">${v} sec</button>`).join('')}</div>
  </section>
  <section class="panel"><span class="label">Spelbord</span>
    <div class="seg">${[[20,'Kort'],[30,'Normaal'],[40,'Lang']].map(([v,l])=>`<button data-a="len" data-v="${v}" aria-pressed="${st.length===v}">${l} · ${v}</button>`).join('')}</div>
  </section>
  <section class="panel">
    <div class="row"><div><b>Dobbelsteen</b><div class="small">0, 1 of 2 woorden gaan van je score af</div></div><button class="toggle" data-a="dice" aria-pressed="${st.dice}" aria-label="Dobbelsteen"></button></div>
    <div class="row"><div><b>Geluid en trillen</b><div class="small">Tikken in de laatste 5 seconden</div></div><button class="toggle" data-a="sound" aria-pressed="${st.sound}" aria-label="Geluid"></button></div>
  </section>

  <details><summary>Eigen woorden <span class="small" id="cw">${cw?cw+' woorden':''}</span></summary>
    <div class="inner"><span>Eén woord per regel. Vanaf 5 woorden komt er een roze categorie bij op de kaartjes. Blijft bewaard op deze telefoon.</span>
    <textarea id="custom" data-in="custom" placeholder="Opa Henk&#10;Camping in Frankrijk&#10;De gele Fiat">${esc(S.custom)}</textarea></div></details>

  <details><summary>Spelregels</summary><div class="inner"><ol>
    <li>Teams spelen om de beurt. Eén speler legt uit, de rest van het team raadt.</li>
    <li>Gooi eerst de dobbelsteen. Druk dan op start: je ziet vijf woorden.</li>
    <li>Omschrijf ze zonder het woord of een deel ervan te zeggen. Niet aanwijzen, niet vertalen, geen ‘rijmt op’.</li>
    <li>Tik een woord aan zodra het geraden is.</li>
    <li>Geraden min dobbelsteen is het aantal stappen. Wie als eerste de finish haalt, wint.</li>${window.W2Potje?'<li>Elk uitgespeeld potje telt als gespeeld potje voor je kasteelpunten in Royal Lounge Castle.</li>':''}</ol>
    <span>${total} woorden in het spel. Woorden komen pas terug als een categorie op is.</span></div></details>

  <button class="btn" data-a="start">Start het spel</button>
  </div>`;
}
/** De dobbelsteen met uitleg (niets als er zonder dobbelsteen gespeeld wordt). */
function dobbelBak(g,rolled){
  if(!S.settings.dice)return '';
  return `<div class="diebox">${ui.rolling?dieHTML(ui.face,true):rolled?dieHTML(g.dice,false):`<button class="die blank" data-a="roll" aria-label="Gooi de dobbelsteen" style="font-family:var(--f-display);color:var(--ink);font-size:15px;place-items:center;display:grid">GOOI</button>`}
      <div class="die-note">${rolled?(g.dice===0?'<b>Geluk!</b> Er gaat niets af.':`Er ${g.dice===1?'gaat':'gaan'} straks <b>${g.dice} ${g.dice===1?'woord':'woorden'}</b> van je score af.`):'Tik op de dobbelsteen om te gooien.'}</div></div>`;
}
function vPass(){
  const g=S.game, t=g.teams[g.turn], rolled=g.dice!=null, who=explainer(t);
  const die=dobbelBak(g,rolled);
  return `<div class="wrap">${topBar()}${standings()}
    <div class="hand"><span class="label">Geef de telefoon aan</span>
      ${who?`<h2 class="team" style="color:${tc(t.c)}">${esc(who)}</h2>
      <span class="teamtag" style="color:${tc(t.c)}">${esc(t.name)}</span>
      <span style="color:var(--muted)">Jij legt uit, de rest van je team raadt.</span>
      ${t.players.length>1?`<button class="pill" data-a="skipPlayer">Iemand anders legt uit</button>`:''}`
      :`<h2 class="team" style="color:${tc(t.c)}">${esc(t.name)}</h2>
      <span style="color:var(--muted)">Wie legt er deze beurt uit? De rest kijkt niet mee.</span>`}</div>
    ${die}
    <div class="dock"><button class="btn" data-a="go" ${rolled&&!ui.rolling?'':'disabled'}>Start ${S.settings.time} seconden</button></div></div>`;
}
function vPlay(){
  const g=S.game, n=correct();
  return `<div class="wrap">
    <div class="timer"><span class="secs" id="secs">${S.settings.time}</span>
      <span class="got">${n} van 5<small>${g.dice?'−'+g.dice+' dobbelsteen':'geen aftrek'}</small></span></div>
    <div class="bar" id="bar"><i id="barfill"></i></div>
    ${wordsHTML()}
    <p class="hint">Tik op een woord als het geraden is.</p></div>`;
}
function vCheck(){
  const g=S.game, n=correct(), steps=Math.max(0,n-(g.dice||0)), t=g.teams[g.turn];
  return `<div class="wrap">
    <div><span class="label" style="color:${tc(t.c)}">${esc(t.name)}${explainer(t)?' · '+esc(explainer(t)):''}</span><h2 style="font-size:34px">Tijd is om</h2>
      <p style="margin:4px 0 0;color:var(--muted)">Klopt het? Tik een woord aan of uit om het te verbeteren.</p></div>
    ${wordsHTML(true)}
    <div class="sum"><span class="eq">${n} geraden${S.settings.dice?' − '+g.dice+' dobbelsteen':''}</span><span class="res">${steps} ${steps===1?'stap':'stappen'}</span></div>
    <div class="dock"><button class="btn" data-a="confirm">${steps?'Zet pion '+steps+' vooruit':'Verder zonder stappen'}</button></div></div>`;
}
function vMove(){
  const g=S.game, L=g.last, t=g.teams[L.team], done=!ui.anim, nextT=g.teams[(g.turn+1)%g.teams.length];
  let msg;
  if(g.winner!=null&&done) msg=`<span class="display big" style="color:${tc(t.c)}">${esc(t.name)} haalt de finish!</span>`;
  else msg=`<span class="display big" style="color:${tc(t.c)}">${L.steps?'+'+L.steps:'Helaas'}</span><p>${L.who?esc(L.who)+' legde uit. ':''}${esc(t.name)} staat ${L.to===0?'nog op start':'op vakje '+L.to}.</p>`;
  return `<div class="wrap">${topBar()}${boardHTML()}<div class="move-msg">${msg}</div>
    <div class="dock"><button class="btn" data-a="next" ${done?'':'disabled'}>${g.winner!=null?'Bekijk de uitslag':'Volgende: '+esc(nextT.name)}</button></div></div>`;
}
function vWin(){
  const g=S.game, w=g.teams[g.winner];
  const order=g.teams.map((t,i)=>({t,i})).sort((a,b)=>b.t.pos-a.t.pos);
  return `<div class="wrap"><div class="win"><span class="trophy">Winnaar</span>
    <h2 class="team" style="color:${tc(w.c)}">${esc(w.name)}</h2><span style="color:var(--muted)">in ${g.round} ${g.round===1?'ronde':'rondes'}</span></div>
    <div class="rank">${order.map((o,r)=>`<div><b>${r+1}</b><span class="dot" style="background:${tc(o.t.c)}"></span><span>${esc(o.t.name)}</span><span>${o.t.pos}/${g.length}</span></div>`).join('')}</div>
    <div class="dock"><button class="btn" data-a="again">Nog een potje</button>
    <button class="btn ghost" data-a="home">Teams en instellingen</button></div></div>`;
}
function overlays(){
  let o='';
  if(ui.board&&S.game) o+=`<div class="overlay" data-a="closeBoard"><div class="sheet" data-stop>
    <div class="row"><h2 style="font-size:22px">Spelbord</h2><button class="pill" data-a="closeBoard">Sluiten</button></div>${boardHTML()}${standings()}</div></div>`;
  if(ui.stop) o+=`<div class="overlay"><div class="sheet"><h2 style="font-size:22px">Spel stoppen?</h2>
    <p style="margin:0;color:var(--muted)">De stand gaat verloren. Teams en instellingen blijven bewaard.</p>
    <div class="btns"><button class="btn ghost" data-a="stopNo">Doorspelen</button><button class="btn" data-a="stopYes">Stoppen</button></div></div></div>`;
  return o;
}
let lastScreen=null;
function render(){
  if(S.screen!==lastScreen){lastScreen=S.screen;try{window.scrollTo(0,0);}catch(e){ /* oude WebView: niet erg */ }}
  const v={setup:vSetup,pass:vPass,play:vPlay,check:vCheck,move:vMove,win:vWin}[S.screen]||vSetup;
  app.innerHTML=v()+overlays();
  if(S.screen==='play'&&S.game) paintTimer(Math.max(0,(S.game.endsAt-Date.now())/1000));
}
function paintTimer(left){
  const s=document.getElementById('secs'), f=document.getElementById('barfill'), b=document.getElementById('bar');
  if(!s)return; const low=left<=5;
  s.textContent=Math.ceil(left); s.classList.toggle('low',low); b.classList.toggle('low',low);
  f.style.transform='scaleX('+(left/S.settings.time)+')';
}
function paintDie(rolling){const d=document.getElementById('die');if(d)d.outerHTML=dieHTML(ui.face,rolling);}
function paintBoard(p){const b=document.getElementById('board');if(b)b.outerHTML=boardHTML(p);}

/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  addTeam(c) {
    const { st } = c;
    {const used=st.teams.map(t=>t.c);const c=[0,1,2,3,4,5].find(x=>!used.includes(x));st.teams.push({name:'Team '+TEAMS[c][0],c});return;}
  },
  rmTeam({ el, st }) { if(st.teams.length>2)st.teams.splice(+el.dataset.i,1); },
  time({ el, st }) { st.time=+el.dataset.v; },
  len({ el, st }) { st.length=+el.dataset.v; },
  genre({ el, st }) { const v=el.dataset.v; let g=genres().slice(); if(g.includes(v)){if(g.length>1)g=g.filter(x=>x!==v);}else g.push(v); st.genres=g; },
  dice({ st }) { st.dice=!st.dice; },
  sound({ st }) { st.sound=!st.sound; if(st.sound)beep(660,0.1); },
  start() { startGame(); return []; },
  roll() { roll(); return []; },
  go() { startTurn(); return []; },
  skipPlayer({ g }) { const t=g.teams[g.turn]; t.next=((t.next||0)+1)%t.players.length; },
  tick({ el, g }) {
    const i=+el.dataset.i;
    g.checked[i]=!g.checked[i];
    if(g.checked[i]){beep(760,0.07,'triangle',0.2);buzz(25);}
    save();
    render();
    if(S.screen==='play'&&correct()===5){clearInterval(tick);timeUp(true);}
    return [];
  },
  confirm() { confirmTurn(); return []; },
  next() { nextTurn(); return []; },
  board() { ui.board=true; },
  closeBoard() { ui.board=false; },
  stop() { ui.stop=true; },
  stopNo() { ui.stop=false; },
  stopYes() { ui.stop=false; clearInterval(tick); S.game=null; S.screen='setup'; },
  again() { startGame(); return []; },
  home() { S.game=null; S.screen='setup'; }
};

/* ---------- Invoer ---------- */
app.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]'); if(!el)return;
  if(el.dataset.a==='closeBoard'&&e.target.closest('[data-stop]')&&!e.target.closest('.pill'))return;
  const a=el.dataset.a, st=S.settings, g=S.game;
  const knopUit = window.W2Spel.knop(KNOP, a, { el, g, st });
  if (knopUit) return knopUit[0];
  save(); render();
});
app.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.in==='team'){S.settings.teams[+el.dataset.i].name=el.value;save();}
  if(el.dataset.in==='players'){S.settings.teams[+el.dataset.i].players=el.value;save();}
  if(el.dataset.in==='custom'){S.custom=el.value;save();const n=customWords().length;const c=document.getElementById('cw');if(c)c.textContent=n?n+' woorden':'';}
});

/* ---------- Start ---------- */
/** Na herladen: een verlopen beurt naar controleren, een gewonnen potje naar de uitslag. */
function herstelScherm(){
  if(S.screen==='play'&&S.game&&Date.now()>=S.game.endsAt) S.screen='check';
  if(S.screen==='move'&&S.game&&S.game.winner!=null) S.screen='win';
}
function boot(data){
  if(data&&data.S) S=data.S;
  herstelScherm();
  render();
  if(S.screen==='play') runTick();
  if(S.game) requestWake();
}
/** Opstarten; in een Claude-voorbeeld (window.claude.hot) blijft de stand bewaard bij herladen. */
function opstart() {
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
  if (hot && hot.ready) hot.ready(boot);
  else boot((hot ? hot.data : undefined) ?? {});
}
opstart();
})();
