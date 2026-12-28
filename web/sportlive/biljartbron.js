/* Sport live — snooker en biljart ophalen: de kalender van het seizoen, schema's en winnaars, van de Engelse en Duitse Wikipedia.
   Uitslagen, niet live: snooker.org, de wereldbond en CueScore geven hun standen niet vrij aan apps, daarom staat er een knop
   naar hun eigen site. Het lezen van de wikitekst staat in biljart.js. Gebruikt haal, dag, esc, nl (bronnen.js) en S, iso,
   kiesComp en schemaHtml (pagina.js). */
/* global S, haal, dag, esc, nl, iso, kiesComp, schemaHtml, W2Biljart */
'use strict';
const BSOORT={drie:'Driebanden',kader:'Kader en artistiek',pool:'Pool',engels:'Engels biljart'};
const BLIVE={snooker:['https://www.snooker.org/res/index.asp?template=21','Live standen op snooker.org'],drie:['https://www.umb-carom.org/active-events','Live bij de wereldbond (UMB)'],kader:['https://www.umb-carom.org/active-events','Live bij de wereldbond (UMB)'],pool:['https://cuescore.com/tournaments','Live standen op CueScore']};
const BWINNAARS={
  pool:{'WPA World Nine-ball Championship':'WK 9-ball',"WPA Women's World Nine-ball Championship":'WK 9-ball vrouwen','WPA World Eight-ball Championship':'WK 8-ball','WPA World Ten-ball Championship':'WK 10-ball','U.S. Open Pool Championship':'US Open','World Pool Masters':'World Pool Masters','Mosconi Cup':'Mosconi Cup','World Cup of Pool':'World Cup of Pool','Reyes Cup':'Reyes Cup','Hanoi Open Pool Championship':'Hanoi Open'},
  engels:{'World Billiards Championship (English billiards)':'WK Engels biljart',"World Women's Billiards Championship":'WK Engels biljart vrouwen','IBSF World Billiards Championship':'WK Engels biljart amateurs','IEPF World Eightball Championship':'WK Engels pool','IBSF World Snooker Championship':'WK snooker amateurs'}
};
const bilC={}; // wat al opgehaald is: sleutel → {t, v}
const bewaard=async(k,min,f)=>{const c=bilC[k];if(c&&Date.now()-c.t<min*6e4)return c.v;const v=await f();bilC[k]={t:Date.now(),v};return v};
async function paginas(taal,p){
  const q=(await haal('https://'+taal+'.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:2,origin:'*',redirects:1,prop:'revisions',rvprop:'content|timestamp',rvslots:'main',...p}))).query||{};
  const van={};[...(q.normalized||[]),...(q.redirects||[])].forEach(x=>{van[x.to]=van[x.from]||x.from});
  return(q.pages||[]).filter(x=>!x.missing&&x.revisions).map(x=>({titel:x.title,gevraagd:van[x.title]||x.title,t:x.revisions[0].slots.main.content,tijd:x.revisions[0].timestamp}));
}
const nieuwste=ps=>ps.map(p=>p.tijd).sort().pop()||'';
async function metFouten(taken){const r=await Promise.allSettled(taken);if(r.length&&r.every(x=>x.status==='rejected'))throw r[0].reason;return r.flatMap(x=>x.status==='fulfilled'?x.value:[])}

// ---- lijsten met toernooien: {taal, link, tijd, items:[{id, naam, sub, van, tot, plaats, w, r, score}], win:[…]}
const snookerLijst=()=>bewaard('snooker',10,async()=>{
  const n=new Date(),j=n.getFullYear()-(n.getMonth()<4||(n.getMonth()===4&&n.getDate()<15)?1:0);
  for(const y of[j,j-1]){
    const titel=y+'–'+String(y+1).slice(2)+' snooker season',[p]=await paginas('en',{titles:titel}),items=p?W2Biljart.kalender(p.t,y):[];
    if(items.length)return{taal:'en',link:titel,tijd:p.tijd,items:items.map(x=>({...x,id:x.pagina,sub:x.tour})),win:[]};
  }
  throw new Error('De snookerkalender is niet gevonden.');
});
const kopItem=(p,naam)=>{const k=W2Biljart.kopLees(p.t);return k&&k.tot?{id:p.titel,naam,sub:'',...k,w:k.w.naam?k.w:null}:null};
const caramLijst=()=>bewaard('caram',30,async()=>{
  const n=new Date(),j=n.getFullYear(),jr=[j+1,j];if(n.getMonth()<6)jr.push(j-1);
  const ps=await metFouten(jr.map(y=>paginas('de',{generator:'search',gsrsearch:'intitle:'+y+' Karambolage',gsrnamespace:0,gsrlimit:50,rvsection:0})));
  const m=new Map();ps.forEach(p=>{const i=/Karambolageturnier/i.test(p.t)&&kopItem(p,W2Biljart.naamNl(p.titel));if(i)m.set(p.titel,i)});
  return{taal:'de',tijd:nieuwste(ps),items:[...m.values()].sort((a,b)=>a.van.localeCompare(b.van)),win:[]};
});
const winLijst=s=>bewaard('win-'+s,60,async()=>{
  const t=Object.keys(BWINNAARS[s]),delen=[];for(let i=0;i<t.length;i+=4)delen.push(t.slice(i,i+4));
  const ps=await metFouten(delen.map(d=>paginas('en',{titles:d.join('|')}))),per=new Map(ps.flatMap(p=>[[p.titel,p],[p.gevraagd,p]]));
  return{tijd:nieuwste(ps),win:t.map(x=>{const p=per.get(x),tb=p?W2Biljart.winnaars(p.t):[];return tb.length?{id:'w:'+x,naam:BWINNAARS[s][x],titel:p.titel,tijd:p.tijd,tb}:null}).filter(Boolean)};
});
const poolLijst=()=>bewaard('pool',30,async()=>{
  const j=new Date().getFullYear(),[w,ps]=await Promise.all([winLijst('pool'),metFouten([j+1,j,j-1].map(y=>paginas('en',{generator:'categorymembers',gcmtitle:'Category:'+y+' in cue sports',gcmtype:'page',gcmlimit:50,rvsection:0}))).catch(()=>[])]);
  return{taal:'en',tijd:w.tijd,win:w.win,items:ps.map(p=>kopItem(p,p.titel.replace(/\s*\(pool\)/,''))).filter(Boolean).sort((a,b)=>a.van.localeCompare(b.van))};
});
async function bilLijst(s){
  if(s==='snooker')return snookerLijst();
  if(s==='pool')return poolLijst();
  if(s==='engels'){const w=await winLijst('engels');return{taal:'en',items:[],...w}}
  const l=await caramLijst(),kader=x=>!/^(Dreiband|U-\d+-Dreiband|Deutsche Dreiband|UMB|Longoni)|3-Cushion/.test(x.id);
  return{...l,items:l.items.filter(x=>kader(x)===(s==='kader'))};
}

// ---- tekenen
const landK=p=>p.land?` <span class="k">${esc(p.land)}</span>`:'';
const uitslagZin=x=>x.w?`<strong>${esc(x.w.naam)}</strong>${landK(x.w)}${x.r&&x.r.naam?` wint ${x.score?'met <span class="nw">'+esc(x.score)+'</span> ':''}van ${esc(x.r.naam)}${landK(x.r)}`:' wint'}`:'';
function kalItem(x,i,jaar){
  return{id:'k'+i,sig:'',stil:true,bron:null,tekst:'',toer:x.id,html:`<div class="r"><span><b class="nm">${esc(x.naam)}</b></span><b>${esc(W2Biljart.periodeNl(x.van,x.tot,jaar))}</b></div>${x.w?`<div>${uitslagZin(x)}</div>`:''}<div class="k">${esc([x.sub,x.plaats].filter(Boolean).join(' · '))}</div>`};
}
function kalGroepen(items,vandaag){
  const jaar=+vandaag.slice(0,4),k=l=>l.map((x,i)=>kalItem(x,i,jaar)),d=new Date(vandaag+'T12:00:00');d.setDate(d.getDate()+45);const grens=iso(d);
  const nu=items.filter(x=>!x.w&&x.van<=vandaag&&x.tot>=vandaag),straks=items.filter(x=>x.van>vandaag),klaar=items.filter(x=>x.w||x.tot<vandaag).sort((a,b)=>b.tot.localeCompare(a.tot)||(a.o||0)-(b.o||0));
  const dicht=straks.filter(x=>x.van<=grens),bij=dicht.length?dicht:straks.slice(0,3),later=straks.filter(x=>!bij.includes(x));
  return[{kop:'Nu bezig',items:k(nu)},{kop:'Binnenkort',items:k(bij)},{kop:'Net geweest',items:k(klaar.slice(0,8))},{kop:'Later',items:k(later),dicht:true},{kop:'Eerder',items:k(klaar.slice(8)),dicht:true}].filter(g=>g.items.length);
}
function winItem(w,i){
  const r=w.tb[0].rijen,x=r.find(q=>q.w.naam),komt=r[0].w.naam?null:r[0];
  return{id:'w'+i,sig:'',stil:true,bron:null,tekst:'',toer:w.id,html:`<div class="r"><span><b class="nm">${esc(w.naam)}</b></span><b>${x?x.jaar:''}</b></div>${x?`<div>${uitslagZin(x)}</div>`:''}${komt?`<div class="k">${esc([komt.jaar+' nog zonder uitslag',nl(komt.wanneer),komt.plaats].filter(Boolean).join(' · '))}</div>`:''}`};
}
function winRij(x,i){
  return{id:'r'+i,sig:'',stil:true,bron:null,tekst:'',html:`<div class="r"><span>${x.w.naam?uitslagZin({...x,score:''}):'Nog geen uitslag'}</span><b>${esc(x.score)}</b></div><div class="k">${esc([x.jaar,nl(x.wanneer),x.plaats].filter(Boolean).join(' · '))}</div>`};
}
function winGroepen(tb){
  return tb.flatMap((t,i)=>{const n=t.kop,r=t.rijen.map(winRij);
    return i?[{kop:n||'Meer',items:r,dicht:true}]:[{kop:(n?n+', laatste ':'Laatste ')+(r.length>10?'tien':'winnaars'),items:r.slice(0,10)},...(r.length>10?[{kop:n?n+', eerder':'Eerder',items:r.slice(10),dicht:true}]:[])]});
}
function rondesMetFinale(p){ // de finale staat soms alleen in de kop van het artikel
  const rs=W2Biljart.schemas(p.t),k=W2Biljart.kopLees(p.t),f=rs[rs.length-1];
  if(k&&k.w.naam&&k.r.naam&&f&&(f.n===4||(f.n===2&&f.duels.length===1&&!f.duels[0].a.naam&&!f.duels[0].b.naam))){
    const [x='',y='']=k.score.split('–'),duel={a:{...k.w,x,w:true},b:{...k.r,x:y,w:false}};
    if(f.n===2)f.duels=[duel];else rs.push({naam:'Finale',rang:2,n:2,lengte:'',duels:[duel]});
  }
  return{rs,k};
}
const extra=(s,x)=>[x.pt&&x.pt+' punten',x.pct,x.brt&&x.brt+(x.brt==='1'?' beurt':' beurten'),x.gem&&'moyenne '+x.gem,x.best&&'beste '+x.best,x.serie&&'hoogste serie '+x.serie,x.sd&&'beslissing '+x.sd].filter(Boolean).join(' · ');
async function toernooi(soort,L,item){
  const [p]=await bewaard('p-'+L.taal+item.id,2,()=>paginas(L.taal,{titles:item.id}));
  if(!p)throw new Error('Van '+item.naam+' is nog geen pagina.');
  const{rs,k}=rondesMetFinale(p),jaar=new Date().getFullYear(),w=k&&k.w.naam?k:item.w?item:null;
  const basis={titel:item.naam+', '+W2Biljart.periodeNl(item.van,item.tot,jaar)+(item.plaats?', '+item.plaats:''),taal:L.taal,link:p.titel,tijd:p.tijd,groepen:[]};
  basis.html=w?`<p>${uitslagZin(w)}</p>`:'';
  const vol=rs.some(r=>r.duels.some(d=>d.a.naam||d.b.naam));
  if(!vol)return{...basis,html:basis.html+'<div class="empty"><b>Nog geen schema</b>Op Wikipedia staat van dit toernooi geen afvalschema, of de loting is er nog niet.</div>'};
  const caram=L.taal==='de';
  if(S.bv!=='lijst'){
    const keten=rs.map(r=>({naam:r.naam,maat:r.duels.length,ties:r.duels.map(d=>({a:{id:d.a.naam.toLowerCase(),naam:d.a.naam,x:d.a.x,w:d.a.w},b:{id:d.b.naam.toLowerCase(),naam:d.b.naam,x:d.b.x,w:d.b.w}}))}));
    let i=keten.length-1;while(i>0&&(keten[i-1].maat===2*keten[i].maat||keten[i-1].maat===keten[i].maat))i--;
    return{...basis,uitleg:caram?'Beurten, moyenne en hoogste serie staan bij Lijst.':'',html:basis.html+schemaHtml(keten.slice(i),'b-'+item.id,true)};
  }
  const kant=(x,gespeeld)=>{const e=extra(soort,x);return`<div class="r"><span>${x.w?'<strong>':''}${esc(x.naam)}${x.w?' ✓</strong>':''}${landK(x)}</span><b>${esc(x.x||(gespeeld?'':'–'))}</b></div>${e?`<div class="k">${esc(e)}</div>`:''}`};
  const g=rs.slice().reverse().map(r=>({kop:r.naam+(r.lengte?', '+r.lengte:''),items:r.duels.filter(d=>d.a.naam&&d.b.naam).map((d,i)=>({id:'d'+i,sig:'',stil:true,bron:null,tekst:'',html:kant(d.a,d.a.x+d.b.x)+kant(d.b,d.a.x+d.b.x)}))})).filter(x=>x.items.length);
  g.forEach((x,i)=>{x.dicht=i>1});
  return{...basis,groepen:g};
}
const bilSleutel=s=>'bt_'+s;
const bilKeuze=(s,L)=>{const id=S[bilSleutel(s)];return id&&L&&[...L.items,...L.win].find(x=>x.id&&x.id===id)||null};
async function biljarten(s){
  const eerst=bil[s],L=await bilLijst(s);bil[s]=L;if(L!==eerst)kiesComp();
  const x=bilKeuze(s,L);let d;
  if(!x)d={titel:'',taal:L.taal,link:L.link||'',tijd:L.tijd,html:'',groepen:[...kalGroepen(L.items,iso(new Date())),...(L.win.length?[{kop:'Laatste winnaars',items:L.win.map(winItem)}]:[])],uitleg:'Tik op een toernooi voor '+(s==='engels'?'alle winnaars.':s==='pool'?'het schema of alle winnaars.':'het schema.')};
  else if(x.tb)d={titel:x.naam,uitleg:'',taal:'en',link:x.titel,tijd:x.tijd,html:'',groepen:winGroepen(x.tb)};
  else d=await toernooi(s,L,x);
  if(!d.groepen.length&&!d.html)d.html='<div class="empty"><b>Niets gevonden</b>Er staan nu geen toernooien op Wikipedia.</div>';
  const lv=BLIVE[s];if(lv)d.html=`<p><button type="button" class="lk" data-link="${esc(lv[0])}">${esc(lv[1])}</button></p>`+d.html;
  return{...d,live:false,bronLink:'https://'+d.taal+'.wikipedia.org/wiki/'+encodeURIComponent((d.link||(d.taal==='de'?'Dreiband-Weltcup':'Cue sports')).replace(/ /g,'_')),bijgewerkt:dag(d.tijd)};
}
const bil={};
const snooker=()=>biljarten('snooker'),biljart=()=>biljarten(BSOORT[S.bs]?S.bs:'drie');
function bilKnoppen(s,knop){ // boven een geopend toernooi: terug naar de lijst, en schema of lijst
  const x=bilKeuze(s,bil[s]);if(!x)return'';
  return knop(bilSleutel(s),'','‹ Alle toernooien',false)+(x.tb?'':knop('bv','schema','Schema',S.bv!=='lijst')+knop('bv','lijst','Lijst',S.bv==='lijst'));
}
