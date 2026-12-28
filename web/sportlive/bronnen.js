/* Sport live — waar de standen vandaan komen. Elke bron is openbaar en zonder sleutel; er gaat niets van de gebruiker mee.
   Voetbal en F1-volgorde: ESPN. Judo: IJF. Darts: Wikipedia. F1: Jolpica. Schaatsen: Nederlandse Wikipedia
   (podium per afstand) en NOS (koppen). Gebruikt S (instellingen), kiesComp (keuzeknoppen) en schemaHtml uit pagina.js. */
/* global S, kiesComp, schemaHtml, W2, W2Schaats */
'use strict';
const {esc,nl,bekerRonde,dartsLees,f1stat}=window.W2Sport;
const dag=t=>new Date(t).toLocaleString('nl-NL',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const datum=t=>new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'long'});

async function haal(u){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{
    const r=await fetch(u,{cache:'no-store',signal:c.signal});
    if(!r.ok)throw new Error('De bron geeft fout '+r.status+'.');
    return await r.json();
  }catch(e){
    if(e.name==='AbortError')throw new Error('De bron reageert niet binnen 12 seconden.');
    if(e instanceof TypeError)throw new Error('Geen verbinding. Kijk of je internet hebt.');
    throw e;
  }finally{clearTimeout(t)}
}

/* Elke bron geeft: {titel, live, groepen:[{kop, items:[{id, html, sig, tekst, bron}]}]}
   sig = wat telt als wijziging; bron = tijdstip volgens de bron zelf (ms) of null */
const COMPS={'ned.1':'Eredivisie','ned.2':'KKD','uefa.champions':'Champions League','uefa.europa':'Europa League','eng.1':'Premier League','ned.cup':'KNVB beker','ger.1':'Bundesliga','esp.1':'La Liga'};

const BEKERS={'ned.cup':['KNVB beker','1001'],'uefa.champions':['Champions League','0201'],'uefa.europa':['Europa League','0201'],'uefa.europa.conf':['Conference League','0201']};
const maandCache={};
async function periode(c,van,tot){ // ESPN geeft alleen hele maanden (JJJJMM)
  const ms=[];let j=+van.slice(0,4),m=+van.slice(4,6);while(j*100+m<=+tot.slice(0,6)){ms.push(j*100+m);if(++m>12){m=1;j++}}
  const n=new Date(),nu=n.getFullYear()*100+n.getMonth()+1;
  const rs=await Promise.allSettled(ms.map(async x=>{const k=c+x;if(maandCache[k])return maandCache[k];
    const e=(await haal('https://site.api.espn.com/apis/site/v2/sports/soccer/'+c+'/scoreboard?dates='+x)).events||[];if(x<nu)maandCache[k]=e;return e}));
  if(rs.every(x=>x.status==='rejected'))throw rs[0].reason;
  const m2=new Map();rs.forEach(x=>{if(x.status==='fulfilled')x.value.forEach(e=>m2.set(e.id,e))});return[...m2.values()];
}
async function bekerSchema(){
  const c=BEKERS[S.beker]?S.beker:'ned.cup',[naam,start]=BEKERS[c],n=new Date(),y0=n.getFullYear()-(n.getMonth()<6?1:0);
  let ronden,jaar;
  for(jaar of[y0,y0-1]){
    const sj=start>'0630'?jaar:jaar+1,ev=await periode(c,sj+start,(jaar+1)+'0630');ronden=new Map();
    ev.sort((a,b)=>a.date.localeCompare(b.date));
    for(const e of ev){
      const rd=bekerRonde(e.season?.slug||'',c);if(!rd)continue;
      const k=e.competitions[0],st=k.status||e.status,fase=st.type.state,t=k.competitors.find(x=>x.homeAway==='home'),g=k.competitors.find(x=>x.homeAway==='away');if(!t||!g)continue;
      if(!ronden.has(rd[2]))ronden.set(rd[2],{naam:rd[0],maat:rd[1],o:rd[2],ties:[],m:new Map()});
      const R=ronden.get(rd[2]),kk=[t.team.id,g.team.id].sort().join('-');let d=R.m.get(kk);
      if(!d){const z=x=>({id:x.team.id,naam:x.team.shortDisplayName||x.team.displayName||'',som:0});d={a:z(t),b:z(g),w:[],live:false,laatst:''};R.m.set(kk,d);R.ties.push(d)}
      const A=t.team.id===d.a.id?t:g,B=A===t?g:t;
      if(fase==='pre')d.w.push(new Date(e.date).toLocaleDateString('nl-NL',{day:'numeric',month:'short'}));
      else{d.a.som+=+A.score||0;d.b.som+=+B.score||0;d.a.x=d.a.som;d.b.x=d.b.som;d.gespeeld=(d.gespeeld||0)+1;d.w.push(A.score+'-'+B.score+(A.shootoutScore!=null?' (pen. '+A.shootoutScore+'-'+B.shootoutScore+')':''))}
      if(fase==='in'){d.live=true;d.tijd=st.displayClock}
      const sr=k.series?.competitors||[],wint=x=>!!(x.advance||sr.find(q=>q.id===x.team.id)?.winner||(!(k.series?.totalCompetitions>1)&&x.winner));
      if(fase==='post'){if(wint(A))d.a.w=true;else if(wint(B))d.b.w=true}
    }
    if(ronden.size)break;
  }
  const rs=[...ronden.values()].sort((a,b)=>a.o-b.o);
  let i=rs.length-1;while(i>0&&(rs[i-1].maat===2*rs[i].maat||rs[i-1].naam==='Tussenronde'))i--;
  const keten=rs.slice(i);keten.forEach(x=>{x.maat=Math.max(x.maat,x.ties.length);x.ties.forEach(d=>{d.sub=d.live?'● '+d.tijd:d.w.length>1||/pen|[a-z]/.test(d.w[0]||'')?d.w.join(', '):''})});
  const live=keten.some(x=>x.ties.some(t=>t.live));
  return{titel:naam+' '+jaar+'/'+String(jaar+1).slice(2)+(keten.length?'':'. Nog geen knock-outwedstrijden gevonden.'),uitleg:keten.some(x=>x.ties.some(t=>t.w.length>1))?'Bij twee wedstrijden zie je het totaal, met de losse uitslagen eronder.':'',live,groepen:[],html:schemaHtml(keten,'beker-'+c,false),traag:true};
}
async function voetbal(){
  if(S.vb==='schema')return bekerSchema();
  const uit=await Promise.allSettled(S.comps.map(c=>haal('https://site.api.espn.com/apis/site/v2/sports/soccer/'+c+'/scoreboard')));
  if(uit.length&&uit.every(u=>u.status==='rejected'))throw uit[0].reason;
  let live=false;const mis=[];
  const groepen=uit.map((u,i)=>{
    const naam=COMPS[S.comps[i]];
    if(u.status==='rejected'){mis.push(naam);return{kop:naam+' (niet gelukt)',items:[]}}
    return{kop:naam,items:(u.value.events||[]).map(e=>{
      const c=e.competitions[0],st=(c.status||e.status),fase=st.type.state;
      const t=c.competitors.find(x=>x.homeAway==='home'),g=c.competitors.find(x=>x.homeAway==='away');
      if(fase==='in')live=true;
      const tijd=fase==='pre'?dag(e.date):fase==='post'?'Afgelopen, '+datum(e.date):(st.type.name==='STATUS_HALFTIME'?'Rust':st.displayClock);
      const goals=(c.details||[]).filter(d=>d.scoringPlay).map(d=>(d.clock?.displayValue||'')+' '+(d.athletesInvolved?.[0]?.shortName||'')+(d.ownGoal?' (e.d.)':'')).join(', ');
      const stand=fase==='pre'?'–':t.score+' – '+g.score;
      return{id:'v'+e.id,sig:fase+'|'+t.score+'|'+g.score,bron:null,tekst:t.team.shortDisplayName+' – '+g.team.shortDisplayName+' '+stand+(fase==='post'?' (afgelopen)':''),
        html:`<div class="r"><span>${esc(t.team.shortDisplayName)} – ${esc(g.team.shortDisplayName)}</span><b>${esc(stand)}</b></div><div class="k ${fase==='in'?'live':''}">${esc(tijd)}</div>${goals?`<div class="k">${esc(goals)}</div>`:''}`};
    })};
  });
  return{titel:mis.length?'Niet gelukt: '+mis.join(', '):'',live,groepen};
}

/* Schaatsen: podium per afstand uit de Nederlandse Wikipedia (vrijwilligers zetten het er tijdens het toernooi op) en in de
   app de koppen van NOS Schaatsen. De ISU en de KNSB laten hun live-standen niet door apps ophalen: daarvoor een knop. */
const nlwiki=p=>'https://nl.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:2,origin:'*',redirects:1,prop:'revisions',rvslots:'main',...p});
const schaatsPag={};
async function schaatsUitslagen(){
  const n=new Date(),alle=W2Schaats.paginas(n.getFullYear(),n.getMonth()+1);
  const v=(await haal(nlwiki({titles:alle.join('|'),rvprop:'ids'}))).query.pages.filter(p=>p.revisions);
  const nieuw=v.filter(p=>!schaatsPag[p.title]||schaatsPag[p.title].id!==p.revisions[0].revid).map(p=>p.title);
  if(nieuw.length)(await haal(nlwiki({titles:nieuw.join('|'),rvprop:'ids|timestamp|content'}))).query.pages.forEach(p=>{
    if(!p.revisions)return;const r=p.revisions[0],b=r.slots.main.content;
    schaatsPag[p.title]={id:r.revid,titel:p.title,tijd:Date.parse(r.timestamp),...W2Schaats.toernooi(p.title,b),u:W2Schaats.uitslagen(p.title,b)};
  });
  return v.map(p=>schaatsPag[p.title]).filter(p=>p&&p.u.length).sort((a,b)=>b.dag-a.dag);
}
async function schaatsKoppen(){
  if(!W2.schaats.available())return null;
  const r=await W2.get('https://feeds.nos.nl/nossportschaatsen');
  return r.status===200?W2Schaats.koppen(r.body).slice(0,6):null;
}
function schaatsMelden(){
  if(!(window.W2&&W2.inApp))return'';
  if(!W2.schaats.available())return'<div class="rij"><b>Meldingen bij elke uitslag</b><div class="k">Installeer eerst de nieuwe app-versie, dan kun je ze hier aanzetten.</div></div>';
  const s=W2.schaats.status(),mag=W2.notify.status()==='ok';
  const uitleg=!s.aan?'Je krijgt een melding zodra er een uitslag bij komt.':!mag?'Je telefoon houdt meldingen van W2 Apps nu tegen. Zet ze uit en weer aan om ze toe te staan.':'Je telefoon kijkt ongeveer elk kwartier.'+(s.laatst?' Laatst gekeken: '+dag(s.laatst)+'.':'')+(s.fout?' De laatste keer lukte niet alles.':'');
  return`<div class="rij"><label class="aanuit"><b>Meldingen bij elke uitslag</b><input type="checkbox" id="schaatsmeld" ${s.aan?'checked':''}></label><div class="k">${esc(uitleg)}</div></div>`;
}
async function schaatsen(){
  const[u,k]=await Promise.allSettled([schaatsUitslagen(),schaatsKoppen()]);
  if(u.status==='rejected'&&!(k.value&&k.value.length))throw u.reason;
  const plek=x=>`<div class="r"><span>${x.plek===1?'<strong>':''}${x.plek}. ${esc(x.naam)}${x.plek===1?'</strong>':''} <span class="k">${esc(x.land||x.ploeg)}</span></span><b>${esc(x.tijd)}</b></div>`;
  const groepen=(u.value||[]).map((p,i)=>({kop:p.kort+(p.plaats?', '+p.plaats:'')+(p.dag?', t/m '+datum(p.dag):''),dicht:i>0,
    items:p.u.map(x=>({id:p.titel+x.sleutel,sig:'',html:`<div class="kopje">${esc(x.naam[0].toUpperCase()+x.naam.slice(1))}</div>`+x.top.map(plek).join('')}))}));
  const nos=k.value&&k.value.length?`<div class="kop">Laatste nieuws, NOS Schaatsen</div>`+k.value.map(x=>`<button type="button" class="rij" data-link="${esc(x.link)}">${esc(x.kop)}<span class="k"> NOS, ${esc(dag(x.t))}</span></button>`).join(''):'';
  const l=(u.value||[])[0];
  return{titel:'',live:false,groepen,html:schaatsMelden()+nos+(groepen.length?'<div class="kop">Uitslagen per toernooi</div>':`<p class="k">${u.status==='rejected'?'De uitslagen van Wikipedia laden nu niet.':'Dit seizoen staan er nog geen uitslagen op Wikipedia.'}</p>`),
    na:'<div class="kop">Live, met alle ritten en rondetijden</div><div class="keuze"><button type="button" data-link="https://liveresults.schaatsen.nl/">NK en Nederland</button><button type="button" data-link="https://live.isuresults.eu/home">Wereldbeker, EK en WK</button></div>',
    bronLink:l?'https://nl.wikipedia.org/wiki/'+encodeURIComponent(l.titel.replace(/ /g,'_')):'https://nl.wikipedia.org/wiki/Langebaanschaatsen',bijgewerkt:l?dag(l.tijd):'onbekend'};
}

const ijf=p=>'https://data.ijf.org/api/get_json?'+Object.entries(p).map(([k,v])=>encodeURIComponent('params['+k+']')+'='+encodeURIComponent(v)).join('&');
let mat={t:0};
const utc=s=>s?Date.parse(s.replace(' ','T')+'Z')||null:null;
async function judo(){
  const J=S.jv==='schema';
  if(!mat.ev||Date.now()-mat.t>6e5){
    const j=new Date().getFullYear(),d=new Date().toLocaleDateString('sv-SE').replace(/-/g,'/');
    const js=await Promise.all([j,j+1].map(y=>haal(ijf({action:'competition.get_list',year:y}))));
    const al=js.flat().filter(c=>c.status!=='-1'&&!/kata|training camp|\bitc\b/i.test(c.name+' '+c.rank_name));
    const bezig=al.filter(c=>c.date_from<=d&&c.date_to>=d);
    const klaar=al.filter(c=>c.date_to<d&&c.has_results!=='0').sort((a,b)=>b.date_to.localeCompare(a.date_to));
    const straks=al.filter(c=>c.date_from>d).sort((a,b)=>a.date_from.localeCompare(b.date_from));
    const top=x=>x.find(c=>c.prime_event==='1')||x[0];
    mat={t:Date.now(),ev:top(bezig)||klaar[0],nu:!!bezig.length,straks:straks[0],groot:straks.find(c=>c.prime_event==='1')};
  }
  const v=c=>c?c.name+' ('+datum(c.date_from.replace(/\//g,'-'))+')':'';
  const wie=[v(mat.straks),mat.groot&&mat.groot!==mat.straks?v(mat.groot):''].filter(Boolean).join(' en ');
  if(!mat.ev)return{titel:'Geen toernooi gevonden. Volgende: '+wie,live:false,groepen:[]};
  const id=mat.ev.id_competition,a=await haal(ijf({action:'contest.find',id_competition:id}));
  if(!mat.kl)try{mat.kl=Object.values(await haal(ijf({action:'competition.categories_full',id_competition:id}))).flatMap(x=>Object.entries(x.categories||{}))}catch(e){mat.kl=[]}
  const er=new Set((a.contests||[]).map(c=>String(c.id_weight))),mist=mat.kl.filter(k=>!er.has(k[0]));
  if(mist.length&&mist.length<mat.kl.length)(await Promise.allSettled(mist.map(k=>haal(ijf({action:'contest.find',id_competition:id,id_weight:k[0]}))))).forEach(x=>{if(x.status==='fulfilled')a.contests.push(...(x.value.contests||[]))});
  const server=utc(a.dbn),scheef=server?Date.now()-server:0;
  const ps=(a.contests||[]).filter(c=>c.bye!=='1'&&(c.person_white||c.person_blue));
  const begin=c=>+c.date_start_ts||(+c.first_hajime_at_ts*1000)||0;
  const bezig=ps.filter(c=>c.is_finished!=='1'&&+c.first_hajime_at_ts>0);
  const klaar=ps.filter(c=>c.is_finished==='1').sort((x,y)=>begin(y)-begin(x)).slice(0,20);
  const wacht=ps.filter(c=>c.is_finished!=='1'&&!(+c.first_hajime_at_ts>0)).sort((x,y)=>+x.fight_no-+y.fight_no).slice(0,8);
  const punt=(c,z)=>['ippon','waza','yuko'].map(n=>+c[n+'_'+z]||0).join('-')+((+c['penalty_'+z])?' s'+c['penalty_'+z]:'');
  if(J){
    const kl=new Map();ps.forEach(c=>{if(c.weight)kl.set(c.weight,+c.id_weight||0)});
    mat.klassen=[...kl].sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
    const laatst=ps.slice().sort((x,y)=>begin(y)-begin(x))[0],w=mat.klassen.includes(S.jw)?S.jw:(laatst?laatst.weight:''),van=ps.filter(c=>c.weight===w);mat.klasse=w;kiesComp();
    const R=[[/^round of 128/i,'Laatste 128',64],[/^round of 64/i,'Laatste 64',32],[/^round of 32/i,'Laatste 32',16],[/^round of 16/i,'Achtste finales',8],[/^quarter/i,'Kwartfinales',4],[/^semi/i,'Halve finales',2],[/^final$/i,'Finale',1]];
    const duel=c=>{const f=c.is_finished==='1',z=(k,o)=>({id:c['id_person_'+k],naam:c['family_name_'+k]||c['person_'+k]||'',x:f||+c.first_hajime_at_ts?punt(c,o):'',w:f&&c.id_winner===c['id_person_'+k]&&!!c.id_winner});return{a:z('white','w'),b:z('blue','b'),live:!f&&+c.first_hajime_at_ts>0}};
    const rs=R.map(([re,naam,maat])=>({naam,maat,ties:van.filter(c=>re.test(c.round_name||'')).sort((x,y)=>+x.fight_no-+y.fight_no).map(duel)}));
    const e=rs.findIndex(x=>x.ties.length),l=rs.length-1-[...rs].reverse().findIndex(x=>x.ties.length);
    const rest=van.filter(c=>/bronze|repechage/i.test(c.round_name||'')).sort((x,y)=>begin(y)-begin(x));
    return{titel:mat.ev.name+', '+w+' kg'+(mat.nu?'':'. Laatste toernooi.'),uitleg:'Score: ippon-waza-ari-yuko, s = shido. Wit staat boven, blauw onder.',live:!!bezig.length,traag:true,html:e<0?'':schemaHtml(rs.slice(e,l+1),'judo',false),groepen:rest.length?[{kop:'Brons en herkansing',items:rest.map(item)}]:[]};
  }
  function item(c){
    const f=c.is_finished==='1',w=f&&c.id_winner===c.id_person_white,b=f&&c.id_winner===c.id_person_blue;
    const kant=(z,n)=>`<div class="r"><span>${n?'<strong>':''}${esc(c['person_'+z])}${n?' ✓</strong>':''} <span class="k">${esc(c['country_short_'+z])} · ${z==='white'?'wit':'blauw'}</span></span><b>${punt(c,z[0])}</b></div>`;
    return{id:'j'+c.id_fight,sig:c.is_finished+'|'+punt(c,'w')+'|'+punt(c,'b'),bron:utc(c.updated_at)?utc(c.updated_at)+scheef:null,
      tekst:(c.person_white||'?')+' '+punt(c,'w')+' tegen '+(c.person_blue||'?')+' '+punt(c,'b')+(f?' (klaar)':''),
      html:kant('white',w)+kant('blue',b)+`<div class="k">${esc(c.weight)} kg · mat ${esc(c.mat)} · ${esc(c.round_name)}${f?' · '+esc((c.duration||'').replace(/^00:/,'')):''}${c.gs==='1'?' · golden score':''}</div>`};
  }
  return{titel:mat.ev.name+(mat.nu?'':'. Nu niets live, dit is het laatste toernooi.')+(wie?' Volgende: '+wie+'.':''),live:!!bezig.length,
    uitleg:'Score: ippon-waza-ari-yuko, s = shido',
    groepen:[{kop:'Bezig',items:bezig.map(item)},{kop:'Net klaar',items:klaar.map(item)},{kop:'Straks',items:wacht.map(item)}].filter(g=>g.items.length)};
}

/* Darts: uitslagen uit de schema's op de Engelse Wikipedia. Niet live. */
const DARTS={wk:['WK','# PDC World Darts Championship'],matchplay:['World Matchplay','# World Matchplay'],gp:['World Grand Prix','# World Grand Prix (darts)'],pl:['Premier League','# Premier League Darts',1],slam:['Grand Slam','# Grand Slam of Darts'],uk:['UK Open','# UK Open',1],ek:['EK','# European Championship (darts)'],masters:['World Masters','# PDC World Masters'],pcf:['Players Champ. Finals','# Players Championship Finals']};
const wiki=p=>'https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:2,origin:'*',redirects:1,...p});
const dartsPag={};
async function darts(){
  const k=DARTS[S.darts]?S.darts:'wk',[naam,sjab,tabel]=DARTS[k];let best=dartsPag[k];
  const pak=async titel=>{const q=(await haal(wiki({titles:titel,prop:'revisions',rvprop:'content|timestamp',rvslots:'main'}))).query.pages[0];
    if(!q||q.missing||!q.revisions)return null;const v=q.revisions[0];return{titel,tijd:v.timestamp,...dartsLees(v.slots.main.content,tabel)}};
  const j=new Date().getFullYear();let r=null;
  for(const y of best?[best]:[j+1,j,j-1]){r=await pak(sjab.replace('#',y));if(r&&r.ps.some(p=>/\d/.test(p.x+p.y))){dartsPag[k]=y;break}r=null}
  if(!r)throw new Error('Geen uitslagen gevonden voor '+naam+'.');
  const basis={titel:r.titel+(r.datum?', '+r.datum:'')+(r.winnaar?'. Winnaar: '+r.winnaar:''),live:false,bronLink:'https://en.wikipedia.org/wiki/'+encodeURIComponent(r.titel.replace(/ /g,'_')),bijgewerkt:dag(r.tijd)};
  if(S.dv==='schema'){
    const m=new Map();r.ps.filter(p=>!p.dag&&p.ro>0&&p.ro!==50).forEach(p=>{if(!m.has(p.ro))m.set(p.ro,{naam:p.rn,o:p.ro,ties:[]});
      const w=+p.x>+p.y||(p.y===''&&/\d/.test(p.x)),v=+p.y>+p.x||(p.x===''&&/\d/.test(p.y));
      m.get(p.ro).ties.push({leeg:p.leeg,a:{id:p.a.naam.toLowerCase(),naam:p.a.naam,x:p.x,w},b:{id:p.b.naam.toLowerCase(),naam:p.b.naam,x:p.y,w:v}})});
    const rs=[...m.values()].sort((a,b)=>a.o-b.o),VAST={97:4,98:2,99:1};
    for(const x of rs){const max=VAST[x.o];while(max&&x.ties.length>max){const i=x.ties.findIndex(t=>t.leeg);if(i<0)break;x.ties.splice(i,1)}x.maat=max||x.ties.length}
    let i=rs.length-1;while(i>0&&rs[i-1].maat===2*rs[i].maat)i--;
    return{...basis,uitleg:k==='pl'?'De play-offs. De speelavonden staan bij Lijst.':k==='slam'?'Alleen de knock-outfase, zonder de poules.':'',groepen:[],html:schemaHtml(rs.slice(i),'darts-'+k,k!=='uk')};
  }
  const g=new Map();
  for(const p of r.ps){if(p.leeg)continue;const gespeeld=/\S/.test(p.x+p.y),kop=gespeeld?(p.dag?p.dag+', ':'')+p.rn:'Nog te spelen';
    if(!g.has(kop))g.set(kop,{kop,o:gespeeld?(p.dag?p.vol/1e4+10:p.ro+(tabel&&k==='pl'?1000:0)):1e6,items:[]});
    const w=+p.x>+p.y||(p.y==='')&&p.x!=='',v=+p.y>+p.x||(p.x==='')&&p.y!=='';
    const rij=(s,z,win)=>`<div class="r"><span>${win?'<strong>':''}${esc(s.naam)}${win?' ✓</strong>':''}${s.gem&&gespeeld?` <span class="k">gem. ${esc(s.gem)}</span>`:''}</span><b>${esc(z||(gespeeld?'':'–'))}</b></div>`;
    g.get(kop).items.push({id:'d'+p.vol,sig:p.x+'|'+p.y,stil:true,bron:null,tekst:'',html:rij(p.a,p.x,w)+rij(p.b,p.y,v)+(gespeeld?'':`<div class="k">${esc(p.rn)}</div>`)});
  }
  const lijst=[...g.values()].sort((a,b)=>b.o-a.o);
  lijst.forEach((x,i)=>x.dicht=i>1);
  return{...basis,uitleg:k==='slam'?'Alleen de knock-outfase, zonder de poules.':'',groepen:lijst};
}

/* Formule 1: uitslagen van Jolpica (snelste ronde, kwalificatie, WK-stand), volgorde tijdens een sessie van ESPN */
const jol=p=>haal('https://api.jolpi.ca/ergast/f1/'+p+'/?format=json&limit=100').then(d=>d.MRData);
const F1S={race:'Race',kwali:'Kwalificatie',sprint:'Sprint',training:'Trainingen',coureurs:'WK coureurs',teams:'WK teams'};
const SESSIE={FP1:'1e vrije training',FP2:'2e vrije training',FP3:'3e vrije training',Qual:'Kwalificatie',Race:'Race',SS:'Sprintkwalificatie',SQ:'Sprintkwalificatie',SR:'Sprint',Sprint:'Sprint'};
const f1={};
const f1rij=(pos,naam,k,rechts,r2)=>`<div class="f1"><b>${esc(pos)}</b><span>${esc(naam)}</span><b>${esc(rechts)}</b><span></span><span class="k">${esc(k)}</span><span class="k">${esc(r2||'')}</span></div>`;
const f1naam=d=>d.givenName+' '+d.familyName;
async function formule1(){
  if(!f1.t||Date.now()-f1.t>18e5){
    const l=(await jol('current/last/results')).RaceTable;const laatste=l.Races&&l.Races[0];
    const sz=laatste?+laatste.season:new Date().getFullYear()-1;
    const rs=(await jol(sz+'/races')).RaceTable.Races;let straks=rs.find(x=>Date.parse(x.date+'T'+(x.time||'23:59:59Z'))>Date.now());
    if(!straks)try{straks=(await jol((sz+1)+'/races')).RaceTable.Races[0]}catch(e){globalThis.W2&&W2.stil&&W2.stil(e,'F1 volgend seizoen')}
    Object.assign(f1,{t:Date.now(),sz,rs,laatste:laatste?+laatste.round:rs.length,straks});kiesComp();
  }
  let es=null;try{es=(await haal('https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard')).events?.[0]}catch(e){globalThis.W2&&W2.stil&&W2.stil(e,'F1 live')}
  const bezig=es&&es.competitions.find(c=>c.status.type.state==='in'),wat=F1S[S.f1s]?S.f1s:'race',ronde=f1.rs.some(x=>x.round===S.f1r)?+S.f1r:f1.laatste;
  const ord=c=>c.competitors.slice().sort((a,b)=>a.order-b.order).map((x,i)=>({id:'e'+x.id,sig:'',html:f1rij(x.order||i+1,x.athlete?.displayName||'','','')}));
  const groepen=[];if(bezig)groepen.push({kop:'NU BEZIG: '+(SESSIE[bezig.type.abbreviation]||bezig.type.abbreviation)+(bezig.type.abbreviation==='Race'&&bezig.status.period?', ronde '+bezig.status.period:''),items:ord(bezig)});
  const ra=f1.rs.find(x=>+x.round===ronde);let titel=ra?ra.raceName+' '+f1.sz+', '+datum(ra.date):'',uitleg='';
  const leeg=()=>{uitleg='Hier zijn (nog) geen uitslagen van.'};
  if(wat==='race'||wat==='sprint'){
    const x=(await jol(f1.sz+'/'+ronde+'/'+(wat==='race'?'results':'sprint'))).RaceTable.Races[0],R=x&&(x.Results||x.SprintResults);
    if(!R)wat==='sprint'?uitleg='Dit weekend had geen sprint.':leeg();else{
      const s=R.find(q=>q.FastestLap&&q.FastestLap.rank==='1');if(s)groepen.push({kop:'Snelste ronde',items:[{id:'fl',sig:'',html:f1rij('⏱',f1naam(s.Driver),s.Constructor.name+' · ronde '+s.FastestLap.lap,s.FastestLap.Time?.time||'')}]});
      groepen.push({kop:F1S[wat],items:R.map(q=>({id:'r'+q.number,sig:'',html:f1rij(/^\d+$/.test(q.positionText)?q.position:'–',f1naam(q.Driver),q.Constructor.name+' · '+(q.grid==='0'?'start uit de pit':'start '+q.grid),(d=>/^\d+$/.test(q.positionText)&&d>0?'+'+d+(d===1?' ronde':' ronden'):q.Time?.time||f1stat(q.status))(R[0].laps-q.laps),+q.points?q.points+' pt':'')}))});
    }
  }else if(wat==='kwali'){
    const x=(await jol(f1.sz+'/'+ronde+'/qualifying')).RaceTable.Races[0];
    if(!x)leeg();else{const Q=x.QualifyingResults,d=[['Q3',q=>q.Q3],['Afgevallen in Q2',q=>q.Q2&&!q.Q3],['Afgevallen in Q1',q=>!q.Q2]];
      d.forEach(([kop,f])=>{const i=Q.filter(f);if(i.length)groepen.push({kop,items:i.map(q=>({id:'q'+q.number,sig:'',html:f1rij(q.position,f1naam(q.Driver),q.Constructor.name,q.Q3||q.Q2||q.Q1||'geen tijd',[q.Q1,q.Q2,q.Q3].filter(Boolean).slice(0,-1).join(' / '))}))})})}
  }else if(wat==='training'){
    titel=es?es.name:'';uitleg='Alleen van het laatste raceweekend, en zonder tijden.';
    if(es)es.competitions.filter(c=>/^FP/.test(c.type.abbreviation)&&c.status.type.state==='post').reverse().forEach(c=>groepen.push({kop:SESSIE[c.type.abbreviation]||c.type.abbreviation,items:ord(c)}));
  }else{
    const t=wat==='teams',x=(await jol(f1.sz+'/'+(t?'constructorstandings':'driverstandings'))).StandingsTable.StandingsLists[0];
    titel='WK-stand '+f1.sz+(x?' na '+x.round+' races':'');
    if(x)groepen.push({kop:F1S[wat],items:(t?x.ConstructorStandings:x.DriverStandings).map(q=>({id:'w'+q.position,sig:'',html:f1rij(q.position||'–',t?q.Constructor.name:f1naam(q.Driver),(t?'':(q.Constructors||[]).map(c=>c.name).slice(-1)+' · ')+q.wins+(q.wins==='1'?' zege':' zeges'),q.points+' pt')}))});else leeg();
  }
  if(f1.straks)titel+='. Volgende race: '+f1.straks.raceName+' op '+datum(f1.straks.date)+' '+f1.straks.date.slice(0,4)+'.';
  return{titel,uitleg:(bezig?'Tijdens een sessie zie je alleen de volgorde. De snelste ronde komt na afloop. ':'')+uitleg,live:!!bezig,groepen,compact:true,bronTekst:'Bron: Jolpica F1 en ESPN'};
}
