import {start,actors,hash,keccak256} from './engine.mjs';
const key=document.body.dataset.key;
const $=id=>document.getElementById(id);
const panel=$('panel'),status=$('status');
const choices=['Public library','Community garden','Cycle lanes'];
const select=(id,label,items,selected=0)=>'<label>'+label+'<select id="'+id+'">'+items.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
const btn=(id,label,secondary=false)=>'<button id="'+id+'" '+(secondary?'class="light"':'')+'>'+label+'</button>';
const field=(label,value)=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>';
const bar=(label,n,max)=>'<div class="line"><b>'+label+'</b><b>'+n+'</b></div><progress aria-label="'+label+'" value="'+n+'" max="'+max+'"></progress>';
const text=(id,value)=>{$(id).textContent=value};
const forms={
 ballot:select('actor','Voting as',['Ari','Bea','Cam','Visitor'])+select('choice','Funding priority',choices)+btn('vote','Cast vote'),
};
let app,busy=false,activeBatch='';
const show=(...ids)=>{for(const el of panel.querySelectorAll('button'))el.hidden=!ids.includes(el.id)};
function describe(args){return ['Ari','Bea','Cam'][actors.indexOf(args[0])]+' voted for '+choices[args[1]]}
function log(){
 $('download').disabled=!app.history.length;
 const rows=app.history.slice(-25).reverse().map(({name,args,gas},i)=>{
  const div=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
  b.textContent='#'+(app.history.length-i)+'  '+name+' · '+gas+' gas';
  p.textContent=args.map(x=>{
    const a=actors.indexOf(x);
    if(a>=0)return x.slice(0,6)+'…'+x.slice(-4);
    return String(x).length>18?x.slice(0,8)+'…'+x.slice(-6):x;
  }).join(' / ');
  const detail=document.createElement('p');detail.textContent=describe(args);
  div.append(detail,b,p);return div;
 });
 $('log').replaceChildren(...rows.length?rows:['Contract ready. No events yet.']);
}
async function perform(fn){
 if(busy)return;
 busy=true;panel.inert=true;$('restart').disabled=true;
 status.className='';
 try{const msg=await fn();await render();status.textContent=msg||'Ready to explore.'}
 catch(e){status.className='error';status.textContent='Blocked · '+e.message}
 finally{busy=false;panel.inert=false;$('restart').disabled=false}
}
function bind(id,fn,event='click'){$(id).addEventListener(event,()=>perform(fn))}
const index=id=>Number($(id).value);
async function reset(){
 app=await start(key);
 const {send,read}=app;
 panel.innerHTML='<div id="summary"></div>'+forms[key];
 switch(key){
 case 'ballot':
  bind('actor',()=>{},'change');
  bind('vote',async()=>{await send(index('actor'),'vote',index('choice'));return 'Vote recorded.'});break;
 }
 return 'Local contract ready.';
}
async function render(){
 const {read,history}=app,summary=$('summary');
 log();
 switch(key){
 case 'ballot':{
  const remaining=Number(await read('remaining')),counts=[];
  for(let i=0;i<3;i++)counts.push(Number(await read('votes',i)));
  const winners=choices.filter((_,i)=>counts[i]===Math.max(...counts));
  summary.innerHTML=field((3-remaining)+' of 3 votes',remaining?['Ineligible','Eligible','Already voted'][await read('access',actors[index('actor')])]:winners.length===1?'Winner · '+winners[0]:'Closed · Tie')+choices.map((c,i)=>bar(c,counts[i],3)).join('');
  show(...remaining?['vote']:[]);break;
 }
 }
}
bind('restart',reset);
perform(reset);
function download(data){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,(_,v)=>typeof v==='bigint'?String(v):v,2)],{type:'application/json'}));
 a.href=url;a.download='vamshi-civictally-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('download').onclick=()=>download({project:'CivicTally',network:'Local VM',events:app.history.map(e=>({...e,description:describe(e.args)}))});
