/* Sport live — het scherm: tabbladen, keuzes, verversen en de vertraging meten. */
/* global W2Zeilen, haal, voetbal, schaatsen, judo, darts, formule1, snooker, biljart, bilKnoppen, BSOORT, COMPS, BEKERS, DARTS, F1S, mat, f1, esc, dag, datum, W2D, W2, UI */
'use strict';
const $=i=>document.getElementById(i);
$('back').innerHTML=UI.icon('back');
if(!(window.W2&&W2.inApp))$('back').href='../index.html#samen';
W2D.recent('sportlive');
var S=Object.assign({tab:'voetbal',tempo:10,kleur:'#3fbf6a',ruim:12,comps:['ned.1','eng.1'],darts:'wk',vb:'stand',beker:'ned.cup',jv:'lijst',jw:'',dv:'schema',bs:'drie',bv:'schema',f1s:'race',f1r:'',zv:'thies',zj:'2026',van:{},volg:{},log:[]},W2D.get('sportlive',{}));
const bewaar=()=>W2D.set('sportlive',S);
const uur=t=>new Date(t).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
let schemaArg=null;
function schemaHtml(rs,ctx,vast){schemaArg=[rs,ctx,vast];return`<div id="schemavak">${W2Sport.schemaBinnen(rs,ctx,vast,S.van[ctx])}</div>`}

const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
async function zeilen(){return W2Zeilen.zeilen(S.zv,S.zj,iso(new Date()))}
const SPORT={voetbal:{n:'Voetbal',f:voetbal,min:10},schaatsen:{n:'Schaatsen',f:schaatsen,min:300,uitslag:true,traag:true},judo:{n:'Judo',f:judo,min:20},darts:{n:'Darts',f:darts,min:300,uitslag:true,traag:true},snooker:{n:'Snooker',f:snooker,min:300,uitslag:true,traag:true},biljart:{n:'Biljart',f:biljart,min:300,uitslag:true,traag:true},f1:{n:'F1',f:formule1,min:10,uitslag:true},zeilen:{n:'Zeilen',f:zeilen,min:300,uitslag:true,traag:true}};
const hs=/^#(\w+)(?:-([\w.]+))?$/.exec(location.hash);if(hs&&SPORT[hs[1]]){S.tab=hs[1];if(DARTS[hs[2]])S.darts=hs[2];if(hs[1]==='voetbal'&&BEKERS[hs[2]]){S.vb='schema';S.beker=hs[2]}if(hs[1]==='judo')S.jv=hs[2]==='schema'?'schema':'lijst';if(F1S[hs[2]])S.f1s=hs[2];if(hs[1]==='biljart'&&BSOORT[hs[2]])S.bs=hs[2];if(hs[1]==='zeilen'&&W2Zeilen.VIEWS[hs[2]])S.zv=hs[2]}
if(!SPORT[S.tab])S.tab='voetbal';
for(const k in S)if(k.startsWith('bt_'))delete S[k]; // altijd beginnen bij de lijst met toernooien
const vorige={};let timer,beurt=0,laatst=0,open=null;

function meet(sport,w){ // koppelt een wijziging aan een tik, of andersom
  const gem=S.log.filter(x=>x.sport===sport&&x.versch!=null).map(x=>x.versch);
  if(!gem.length)return'';
  const g=gem.slice().sort((a,b)=>a-b)[gem.length>>1];
  return gem.length+(gem.length===1?' meting':' metingen')+', meestal '+(g>=0?Math.round(g)+' sec later':Math.round(-g)+' sec eerder')+' dan elders';
}
function telt(sport,id){const v=S.volg[sport]||[];return!v.length||v.includes(id)}
function wijziging(sport,it){
  const nu=Date.now(),r={sport,id:it.id,t:nu,tekst:it.tekst,versch:null,bron:null};
  if(it.bron&&nu-it.bron>-5000&&nu-it.bron<9e5)r.bron=Math.max(0,(nu-it.bron)/1000);
  if(open&&open.sport===sport&&nu-open.t<18e4&&telt(sport,it.id)){r.versch=(nu-open.t)/1000;open=null}
  S.log.unshift(r);S.log=S.log.slice(0,60);
}
$('zag').onclick=()=>{
  const nu=Date.now(),r=S.log.find(x=>x.sport===S.tab&&x.versch==null&&nu-x.t<18e4&&telt(S.tab,x.id));
  if(r){r.versch=(r.t-nu)/1000;open=null;bewaar();tekenLog();return}
  open={sport:S.tab,t:nu};tekenLog();
};
function tekenLog(){
  const l=S.log.filter(x=>x.sport===S.tab);
  $('log').innerHTML=l.length?l.map(x=>`<div>${uur(x.t)} ${esc(x.tekst)}${x.versch!=null?`<br><strong>${Math.abs(x.versch).toFixed(0)} sec ${x.versch>=0?'later':'eerder'} dan elders</strong>`:''}${x.bron!=null?`<br><span class="k">${x.bron.toFixed(0)} sec na de tijd die de bron zelf noteerde</span>`:''}</div>`).join(''):'<p class="k">Nog geen wijzigingen gezien.</p>';
  if(open&&Date.now()-open.t>18e4)open=null;
  $('uitslag').textContent=open&&open.sport===S.tab?'Getikt om '+uur(open.t)+', wacht op de wijziging hier':meet(S.tab)||'Nog niets gemeten';
}
function teken(sport,d,nieuw){
  const os=$('lijst').querySelector('.schema'),plek=os?[os.dataset.ctx,os.scrollLeft]:null;
  tekenIn(sport,d,nieuw);
  const ns=$('lijst').querySelector('.schema');if(ns&&plek&&plek[0]===ns.dataset.ctx)ns.scrollLeft=plek[1];
}
function tekenIn(sport,d,nieuw){
  if(SPORT[sport].uitslag){
    const openstaand=new Map([...$('lijst').querySelectorAll('details')].map(x=>[x.dataset.k,x.open]));
    $('lijst').innerHTML=(d.titel?`<p>${esc(d.titel)}</p>`:'')+(d.uitleg?`<p class="k">${esc(d.uitleg)}</p>`:'')+(d.html||'')+d.groepen.map(g=>`<details class="groep" data-k="${esc(g.kop)}" ${(openstaand.get(g.kop)??!g.dicht)?'open':''}><summary>${esc(g.kop)}${d.compact?'':' ('+g.items.length+')'}</summary>${g.items.map(i=>i.toer?`<button type="button" class="rij" data-toer="${esc(i.toer)}">${i.html}</button>`:`<div class="rij">${i.html}</div>`).join('')}</details>`).join('')+(d.na||'')+(d.bronTekst?`<p class="k">${esc(d.bronTekst)}</p>`:`<p class="k">Bron: <button type="button" class="lk" data-link="${esc(d.bronLink)}">Wikipedia</button> (CC BY-SA), bijgewerkt ${esc(d.bijgewerkt)}</p>`);
    return;
  }
  $('lijst').innerHTML=(d.titel?`<p>${esc(d.titel)}</p>`:'')+(d.uitleg?`<p class="k">${esc(d.uitleg)}</p>`:'')+(d.html||'')+d.groepen.map(g=>`<div class="kop">${esc(g.kop)}</div>`+(g.items.length?g.items.map(i=>{const v=(S.volg[sport]||[]).includes(i.id);return`<button class="rij ${v?'volg':''} ${nieuw.has(i.id)?'nieuw':''}" data-id="${esc(i.id)}" aria-pressed="${v}">${i.html}</button>`}).join(''):'<p class="k">Geen wedstrijden.</p>')).join('');
}
$('lijst').onchange=e=>{if(e.target.id==='schaatsmeld'){schaatsZet(e.target);return}const c=e.target.dataset.ctx;if(!c)return;S.van[c]=e.target.value;bewaar();if(schemaArg)$('schemavak').innerHTML=W2Sport.schemaBinnen(...schemaArg,S.van[c])};
$('lijst').onclick=e=>{const lk=e.target.closest('[data-link]');if(lk){W2.openLink(lk.dataset.link);return}const tr=e.target.closest('[data-toer]');if(tr){zet(toerSleutel(),tr.dataset.toer);scrollTo(0,0);return}const b=e.target.closest('[data-id]');if(!b)return;const v=S.volg[S.tab]||=[],i=v.indexOf(b.dataset.id);i<0?v.push(b.dataset.id):v.splice(i,1);b.classList.toggle('volg',i<0);b.setAttribute('aria-pressed',i<0);bewaar()};
async function schaatsZet(vink){
  if(!vink.checked){W2.schaats.zet(false);ververs();return}
  const mag=await W2.notify.ask();
  if(mag!=='ok'){vink.checked=false;$('fout').textContent='Sta eerst meldingen van W2 Apps toe in de instellingen van je telefoon, en zet ze dan hier aan.';$('fout').hidden=false;return}
  if(W2.schaats.zet(true)!=='ok'){vink.checked=false;$('fout').textContent='De meldingen aanzetten lukte niet. Probeer het nog eens.';$('fout').hidden=false;return}
  ververs();
}
async function ververs(){
  clearTimeout(timer);const mijn=++beurt,sport=S.tab;let live=false,traag=false;
  try{
    const d=await SPORT[sport].f();traag=!!d.traag;
    if(mijn!==beurt)return;
    live=d.live;const oud=vorige[sport],sigs={},nieuw=new Set();
    d.groepen.forEach(g=>g.items.forEach(i=>{sigs[i.id]=i.sig;if(oud&&!i.stil&&oud[i.id]!==undefined&&oud[i.id]!==i.sig){nieuw.add(i.id);wijziging(sport,i)}}));
    vorige[sport]={...oud,...sigs};
    teken(sport,d,nieuw);if(nieuw.size)bewaar();
    laatst=d.vast?0:Date.now();$('fout').hidden=true;
    $('status').innerHTML=SPORT[sport].uitslag&&!live?(SPORT[sport].traag?'Uitslagen, niet live':'Uitslagen, nu niets live'):live?'<span class="live">● Live</span>':'Nu niets live';
  }catch(e){
    if(mijn!==beurt)return;
    $('fout').textContent=SPORT[sport].n+': '+e.message;$('fout').hidden=false;$('status').textContent='Niet bijgewerkt';
  }
  tekenLog();
  if(!document.hidden)timer=setTimeout(ververs,1000*(traag?(live?60:300):SPORT[sport].uitslag&&!live?300:live?Math.max(S.tempo,SPORT[sport].min):Math.max(S.tempo,sport==='voetbal'?15:30)));
}
const knop=(k,w,n,aan)=>`<button data-k="${k}" data-w="${esc(w)}" aria-pressed="${aan}">${esc(n)}</button>`;
const rij=(k,o,nu)=>Object.entries(o).map(([w,n])=>knop(k,w,Array.isArray(n)?n[0]:n,w===nu)).join('');
function kiesComp(){
  const t=S.tab,LS={lijst:'Lijst',schema:'Schema'};
  $('soort').innerHTML=t==='voetbal'?rij('vb',{stand:'Wedstrijden',schema:'Bekerschema'},S.vb):t==='judo'?rij('jv',{lijst:'Partijen',schema:'Schema'},S.jv):t==='darts'?rij('dv',{schema:'Schema',lijst:'Lijst'},S.dv):t==='f1'?rij('f1s',F1S,S.f1s):t==='zeilen'?rij('zv',W2Zeilen.VIEWS,S.zv):t==='biljart'?rij('bs',BSOORT,S.bs):'';
  $('comp').innerHTML=t==='voetbal'?(S.vb==='schema'?rij('beker',BEKERS,S.beker):Object.entries(COMPS).map(([k,n])=>knop('comps',k,n,S.comps.includes(k))).join('')):
    t==='darts'?rij('darts',DARTS,S.darts):
    t==='snooker'||t==='biljart'?bilKnoppen(t==='snooker'?t:S.bs,knop):
    t==='zeilen'?(S.zv==='sneekweek'?Object.keys(W2Zeilen.SNEEKWEEK).reverse().map(j=>knop('zj',j,j,j===S.zj)).join(''):''):
    t==='judo'&&S.jv==='schema'&&mat.klassen?mat.klassen.map(w=>knop('jw',w,w+' kg',w===mat.klasse)).join(''):
    t==='f1'&&f1.rs&&/race|kwali|sprint/.test(S.f1s)?`<select data-k="f1r" aria-label="Kies een race"><option value="">Laatste race</option>${f1.rs.filter(x=>+x.round<=f1.laatste).reverse().map(x=>`<option value="${esc(x.round)}" ${x.round===S.f1r?'selected':''}>${esc(x.round+'. '+x.raceName)}</option>`).join('')}</select>`:'';
  const u=!!SPORT[t].uitslag||(t==='voetbal'&&S.vb==='schema')||(t==='judo'&&S.jv==='schema');$('meten').hidden=u||t==='schaatsen';$('meetknop').hidden=$('meten').hidden||!$('meten').open;
}
const toerSleutel=()=>'bt_'+(S.tab==='snooker'?'snooker':S.bs);
// terug (pijl en Android-knop): een geopend toernooi gaat eerst terug naar de lijst met toernooien
const sluitToer=()=>{if(!/^(snooker|biljart)$/.test(S.tab)||!S[toerSleutel()])return false;zet(toerSleutel(),'');return true};
window.UIback=sluitToer;
$('back').addEventListener('click',e=>{if(sluitToer())e.preventDefault()});
function zet(k,w){
  if(k==='comps'){const i=S.comps.indexOf(w);i<0?S.comps.push(w):S.comps.splice(i,1)}
  else{S[k]=w;$('lijst').innerHTML='';$('fout').hidden=true;$('status').textContent='Laden…'}
  delete vorige[S.tab];bewaar();kiesComp();ververs();
}
for(const v of['soort','comp']){
  $(v).onclick=e=>{const b=e.target.closest('button[data-k]');if(b)zet(b.dataset.k,b.dataset.w)};
  $(v).onchange=e=>{if(e.target.dataset.k)zet(e.target.dataset.k,e.target.value)};
}
function tabs(){$('tabs').innerHTML=Object.entries(SPORT).map(([k,s])=>`<button role="tab" data-t="${k}" aria-selected="${k===S.tab}">${s.n}</button>`).join('');$('tabs').querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(!t||t===S.tab)return;S.tab=t;open=null;laatst=0;delete vorige[t];bewaar();tabs();kiesComp();$('lijst').innerHTML='';$('fout').hidden=true;$('status').textContent='Laden…';tekenLog();ververs()};
function stijl(){document.documentElement.style.setProperty('--acc',S.kleur);document.documentElement.style.setProperty('--pad',S.ruim+'px')}
for(const k of['tempo','kleur','ruim']){$(k).value=S[k];$(k).onchange=()=>{S[k]=k==='kleur'?$(k).value:+$(k).value;bewaar();stijl();if(k==='tempo')ververs()}}
$('wis').onclick=()=>{S.log=S.log.filter(x=>x.sport!==S.tab);bewaar();tekenLog()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else{delete vorige[S.tab];ververs()}});
setInterval(()=>{$('klok').textContent=laatst?Math.round((Date.now()-laatst)/1000)+' sec geleden':''},1000);
stijl();tabs();kiesComp();tekenLog();ververs();
$('meten').ontoggle=()=>{$('meetknop').hidden=$('meten').hidden||!$('meten').open};
