'use strict';
const $=id=>document.getElementById(id),ctx=document.querySelector('canvas').getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let pace=0,bests=[0,0,0],round,mode='home',stateBefore,now=0,previous=performance.now(),bowl=800,goal=800,particles=[],shots=[],aim=-1,clock=0;
let audio,bus,beat=0,nextBeat=0;
function tone(note,length=.22,gain=.095,delay=0){
 if(!bus||document.hidden)return;
 const osc=audio.createOscillator(),vol=audio.createGain(),at=audio.currentTime+delay;
 osc.type='triangle';osc.frequency.value=440*2**((note-69)/12);
 vol.gain.setValueAtTime(.0001,at);vol.gain.exponentialRampToValueAtTime(gain,at+.014);vol.gain.exponentialRampToValueAtTime(.0001,at+length);
 osc.connect(vol);vol.connect(bus);osc.start(at);osc.stop(at+length+.01);
 osc.onended=()=>{osc.disconnect();vol.disconnect()};
}
function chime(...notes){notes.forEach((n,i)=>tone(n,.32,.12,i*.085))}
$('sound').onclick=async()=>{
 const b=$('sound');b.disabled=true;
 try{
  if(bus){bus.disconnect();bus=null;await audio.suspend()}
  else{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();bus=audio.createGain();bus.gain.value=.7;bus.connect(audio.destination);chime(62,69,74)}
  b.setAttribute('aria-pressed',!!bus);
 }catch{b.title='Sound unavailable'}finally{b.disabled=false}
};
function song(){
 if(!bus||now<nextBeat)return;
 const n=[62,69,74,0,71,69,66,0,64,67,71,74,69,0,66,0][beat%16];
 if(n)tone(n,.32,.04);if(beat%4===0)tone(beat%16>=8?43:38,.7,.063);
 beat++;nextBeat=now+(.355-round.index*.012);
}
function say(text,cls=''){$('status').innerHTML=text?'<span class="'+cls+'">'+text+'</span>':''}
function panel(html){$('panel').innerHTML=html;$('panel').hidden=false}
const exit='<a href="https://emmanuel-ict-support.github.io/GTCEM-Career-Empire/playable-3d/?experience=night-market&amp;marketReturn=1">Market entrance</a>';
function burst(x,y,n,col){
 if(reduced.matches)return;
 for(let i=0;i<n;i++){
  const a=2*Math.PI*i/n,v=55+Math.random()*210;
  particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-66,l:1,r:2+Math.random()*4,col:i%3?col:'#fff4c5'});
 }
}
function fireworks(){for(let i=0;i<4;i++)burst(175+i*412,125+Math.random()*345,46,['#ffd359','#68fcff','#ff8fc0','#ffc44b'][i])}
const base='https://emmanuel-ict-support.github.io/GTCEM-Career-Empire/';
const stats=()=>all.map(()=>({right:0,total:0}));
let saveData={counts:stats(),cash:0,best:[0,0,0],wins:0,streak:0,crew:0},local=true;
try{Object.assign(saveData,JSON.parse((festival.host?.storage||localStorage).getItem('quay.league.v2'))||{})}catch{local=false}
function persist(){try{(festival.host?.storage||localStorage).setItem('quay.league.v2',JSON.stringify(saveData))}catch{local=false}}
const league=['Rookie','Market Defender','Harbour Hero','Festival Champion','Dragon Master','Quay Legend'];
const equipment=[
 ['Guardian lantern','Absorb one lost lantern.','shield','✧'],
 ['Chilli oil','Earn two extra tips on every Wok Blast.','oil','♨'],
 ['Golden chopsticks','Double your coin catch width.','wide','X'],
 ['Frozen dumpling','Start each flight with a five-second freeze.','ice','❄'],
 ['Magnetic bowl','Pull every bonus coin towards your bowl.','magnet','∩'],
 ['Dragon breath','Trigger a Wok Blast every two hits.','fire','✹']
];
const stage=$('stage'),title=document.querySelector('h1');
const help='Tap drones or press 1–4. Steer under coins with ← →.';
function home(){
 mode='home';round=null;particles=[];shots=[];bowl=goal=800;stage.className='home';
 for(const id of ['fleet','gear','chain','crew','charge','wave','status'])$(id).replaceChildren();
 $('pause').hidden=$('freeze').hidden=$('track').hidden=true;
 $('phase').textContent='DEFEND THE QUAY';title.style.fontSize='';title.textContent='Market Invaders · Night Market Festival';$('dragon').style.opacity=.95;
 $('cash').textContent='$'+saveData.cash;lamps(3);
 panel('<small>'+league[Math.min(5,saveData.wins)]+'　✦　'+saveData.wins+' wins</small><h2>Awaken the dragon</h2><p>Catch only the matches. Leave every decoy for +$1 per set.<br>Untimed relights lanterns. Arcade and Expert give you three.</p><select id="team" aria-label="Stall"><option>Juniper’s Kitchen</option><option>Lantern Noodles</option></select><select id="speed" aria-label="Speed"><option>Untimed</option><option>Arcade</option><option>Expert</option></select><p id="record"></p><button class="go" id="go">Start festival</button><button id="book">My progress</button><small>'+help+'</small>'+exit);
 festival.link($('panel'));
 const badges=['Spark','Tide','Celestial'].filter(k=>festival.has('guardian'+k));
 if(badges.length){const p=document.createElement('small');p.textContent='Guardian seals · '+badges.join(' / ');$('panel').append(p)}
 if(festival.has('dragon')){
  const style=document.createElement('button');style.textContent='Dragon · '+(festival.data.jade?'Jade':'Ember');
  style.onclick=()=>{festival.data.jade=!festival.data.jade;festival.save();home()};
  $('panel').append(style)
 }
 stage.classList.toggle('jade',!!festival.data.jade);
 $('team').selectedIndex=saveData.crew;$('speed').selectedIndex=pace;
 const choose=()=>{pace=$('speed').selectedIndex;saveData.crew=$('team').selectedIndex;stage.dataset.side=saveData.crew;$('record').textContent='Best $'+saveData.best[pace]+'　✦　Best streak '+saveData.streak};
 $('team').onchange=$('speed').onchange=choose;choose();$('go').onclick=()=>begin();$('book').onclick=()=>report(true);
}
function begin(focus=null){
 for(const item of equipment)delete stage.dataset[item[2]];persist();round={selective:0,relights:0,focusList:focus,waves:focus?focus.map(i=>[single(i,1)]):campaign(),focus:!!focus,index:0,part:0,lives:3,run:0,cash:0,coins:[],counts:stats(),log:[],again:new Set(),retried:new Set(),tools:[],freeze:1,ice:0,clock:0,progress:0,cleared:0,bonus:0};
 beat=0;nextBeat=now;chime(60,67,72,79);flight();
}
function lamps(n){[...$('lives').children].forEach((e,i)=>e.classList.toggle('out',i>=n));$('lives').setAttribute('aria-label',n+' lanterns remaining')}
function arcadeCredit(n,i){
 try{
  const key='ce.noodle.arcade.v1',log=JSON.parse((festival.host?.storage||localStorage).getItem(key))||{};
  if(n)log.tips=(log.tips||0)+n;
  if(i>=0&&i<5)log['phrase'+i]=(log['phrase'+i]||0)+1;
  (festival.host?.storage||localStorage).setItem(key,JSON.stringify(log));
 }catch{}
}
function earn(n){arcadeCredit(n);round.cash+=n;saveData.cash+=n;$('cash').textContent='$'+round.cash;persist()}
function crew(line){
 $('crew').textContent=line;$('crew').className='speak';round.talk=1.8;
}
function hud(){
 const r=round,n=r.waves.length;
 lamps(r.lives);$('cash').textContent='$'+r.cash;
 $('charge').innerHTML=r.waves.map((_,i)=>'<i class="'+(i<r.cleared?'on':'')+'"></i>').join('');
 $('chain').textContent=r.run?'✦ '+r.run+' streak':'';
 $('freeze').disabled=!r.freeze||r.ice>0||mode!=='play';
 $('freeze').textContent=r.ice?'❄ '+Math.ceil(r.ice)+'s':r.freeze?'❄ Freeze · F':'Freeze used';
 $('dragon').style.opacity=.12+.88*Math.min(1,(r.cleared+.45*(r.got||0))/n);
 $('gear').innerHTML=equipment.filter(x=>r[x[2]]).map(x=>'<b title="'+x[0]+'">'+x[3]+'</b>').join('');
}
function flight(){
 const r=round,w=r.waves[r.index],q=r.q=w[r.part];
 mode='play';r.wrong=false;aim=-1;r.got=0;r.need=q.cards.filter(c=>c.yes).length;r.ice=r.grace=r.elapsed=0;
 r.limit=r.time=(pace===2?10:16)-r.index*.32+Math.max(...q.cards.map(c=>c.text.length))*.115;
 if(r.tools.includes("ice"))r.freeze=1;
 stage.className='play'+(festival.data.jade?' jade':'');
 stage.dataset.boss=!r.focus&&[2,5,9].includes(r.index)?['','','Spark','','','Tide','','','','Celestial'][r.index]:'';
 if(stage.dataset.boss&&!r.focus){
   const ranks={Spark:'Find actions',Tide:'Spot the benefits',Celestial:'Separate actions from benefits'};
   $('wave').title=ranks[stage.dataset.boss]
  }
  if(stage.dataset.boss&&r.part===0)festival.effect($('dragon'),stage.dataset.boss+' guardian','toss');stage.dataset.tier=Math.min(4,Math.floor(r.index/2));stage.dataset.wave=r.index+1;
 $('panel').hidden=true;$('pause').hidden=false;$('freeze').hidden=$('track').hidden=!pace;
 $('phase').textContent=(r.focus?'PRACTICE ':stage.dataset.boss?stage.dataset.boss+' boss ':'WAVE ')+(r.index+1)+' / '+r.waves.length+(w.length>1?'　✦　'+(r.part+1)+' / '+w.length:'');
 r.attempted=new Set();title.style.fontSize=q.title.length>41?'1.62cqw':'';title.textContent=q.title;$('fleet').replaceChildren();
 r.drones=q.cards.map((c,i)=>{
  const e=document.createElement('button');e.className='drone';e.setAttribute('aria-label',(i+1)+' '+c.text);
  e.innerHTML='<span class="sprite"></span><b data-key="'+(i+1)+'">'+c.text+'</b>';
  e.onclick=()=>fire(i);e.onpointerenter=()=>select(i);e.onfocus=()=>select(i);$('fleet').append(e);
  return {c,e,i,done:false};
 });
 say(q.hint+' · '+r.need+' to catch');hud();position();
 if(!r.part){crew(r.index===9?'Final wave!':r.index===0?'Ready, chef?':r.index===5?'Halfway there!':'Wave '+(1+r.index)+'!');chime(62,69,74)}
}
function position(){
 const r=round,p=pace?1-r.time/r.limit:0;
 for(const d of r.drones){
  const i=d.i,angle=r.elapsed*(1+r.index*.07)+i*1.52;
  const swing=r.index%3===0?Math.sin(angle):r.index%3===1?Math.cos(angle*1.2):Math.sin(angle)*Math.cos(angle*.5);
  d.x=234+376*i+(reduced.matches?0:swing*20);
  const travel=r.index%3===1?(1-Math.cos(angle))*36:r.index%3===2?(1+Math.sin(angle*1.4))*32:p*65;
  d.y=145+[24,105,26,146][i]+(reduced.matches?0:Math.sin(angle*1.5)*10+travel);
  if(!reduced.matches&&r.elapsed<.55){
   const f=Math.pow(1-r.elapsed/.55,3);
   if((r.index+i)%3===0)d.x+=(i<2?-475:475)*f;else d.y-=390*f;
  }
  d.e.style.left=(d.x/16-10.2)+'%';d.e.style.top=d.y/9+'%';
 }
 $('track').firstChild.style.transform='scaleX('+(1-p)+')';$('track').firstChild.style.background=r.ice?'white':r.time<4?'#ff8059':'#64fff3';
}
function select(i){
 if(mode!=='play'||round.drones[i].done)return;
 aim=i;goal=505+i*197;round.drones.forEach((d,j)=>d.e.classList.toggle('aim',i===j));
}
function runningIn(){return !reduced.matches&&round.elapsed<.4}
function fire(i){
 if(mode!=='play'||document.hidden||document.querySelector('dialog.festivalBook'))return;
 const d=round.drones[i];if(runningIn()||d.done||d.pending||shots.length)return;
 select(i);d.pending=true;shots.push({x:bowl,y:782,d,p:0});tone(86,.15,.09);tone(72,.14,.08,.05)
}
function record(i,right){
 const r=round;if(i<0)return;
 for(const list of [r.counts,saveData.counts]){const item=list[i];item.total++;
  if(!r.attempted.has(i)){item.questions=(item.questions||0)+1;if(right)item.first=(item.first||0)+1}
  if(right)item.right++;
 }
 r.attempted.add(i);
 if(!right&&!r.retried.has(i))r.again.add(i);persist();
}
function lose(){
 const r=round;r.wrong=true;r.run=0;
 if(r.shield){r.shield=false;delete stage.dataset.shield;crew('Shield saved you!')}else{r.lives--;crew(r.lives===1?'Last lantern!':r.lives?'Keep going!':'Lanterns out')}
 if(!pace&&!r.lives){r.lives=3;r.relights++;crew('Practice · relit!')}
 chime(59,54);
}
function settle(){
 const r=round;mode='between';r.wait=r.got===r.need?1.85:3.4;
 if(r.got===r.need&&!r.wrong&&r.drones.some(d=>!d.c.yes)){
  if(stage.dataset.boss&&r.part===r.waves[r.index].length-1){
   r.freeze=1;festival.effect($('bowl'),pace?'❄ Recharged':'✦ Guardian cleared');
   if(!r.focus){festival.data['guardian'+stage.dataset.boss]=true;festival.save()}
  }
  r.selective++;earn(1);crew('Left all decoys · +$1');
 }
 if(r.got===r.need&&r.part===r.waves[r.index].length-1)r.cleared++;
 for(const d of r.drones)d.e.disabled=true;
 hud();
}
function impact(d){
 const r=round,c=d.c;d.done=true;d.e.disabled=true;
 if(c.yes){
  r.got++;r.run++;record(c.i,true);arcadeCredit(0,c.i);saveData.streak=Math.max(saveData.streak,r.run);
  const blast=r.run%(r.fire?2:3)===0,n=blast?(r.oil?5:3):1;earn(n);
  if(blast){r.freeze=1;fireworks();crew('Wok Blast!')}
  else crew(shuffle(['Nice catch!','Spot on!','Yes, chef!'])[0]);
  d.e.classList.add('hit');burst(d.x,d.y+95,28,'#67fff8');
  chime(...(blast?[62,69,74,78,81,86]:[72,76,83]));
  say((blast?'Wok Blast! ':'')+'+$'+n+' · '+skills[c.i][2],'good');
  r.coins.push({x:d.x,y:d.y+100,tx:510+Math.random()*580,age:0});
 }else{
  const i=r.q.focus??c.i;
  const explanation=c.i<0?(/^Wait/.test(c.text)?'Waiting alone shows no action taken early.':'Following a set task alone does not show initiative.'):(c.i<5?'Behaviour · ':'Benefit · ')+term(c.i);
  if(i>=0)record(i,false);
  else if(!r.routineRetry&&!r.focus&&r.index+1<r.waves.length){
   r.routineRetry=true;
   r.waves[r.index+1].push({title:'Go beyond assigned work',hint:'Second look · Find the extra step',cards:shuffle([card(0,'Prepare spare trays before a bus arrives'),card(-1,'Wait for the next task',false),card(-1,'Read the roster as directed',false),card(-1,'Finish the assigned stock count',false)])})
  }
  lose();r.grace=1.6;r.log.push([c.text,explanation,r.q.title]);
  d.e.classList.add('miss');burst(d.x,d.y+94,14,'#ff817e');say(explanation,'bad');
 }
 if(!r.lives||r.got===r.need)settle();else hud();
}
function timeout(){
 const r=round;if(r.index===r.waves.length-1)r.finalMiss=true;lose();
 for(const d of r.drones)if(!d.done&&d.c.yes){d.e.classList.add('reveal');record(d.c.i,false);r.log.push([d.c.text,skills[d.c.i][2],term(d.c.i)])}
 say('Time’s up · The matching drones are highlighted.','bad');settle();
}
function freeze(){
 const r=round;if(mode!=='play'||!pace||!r.freeze||r.ice)return;
 r.elapsed=Math.max(.55,r.elapsed);r.freeze=0;r.ice=5;chime(86,81,76,72);say('Flight frozen · Take a closer look');hud();position();
}
$('freeze').onclick=freeze;
function workshop(){
 const r=round;mode='workshop';$('pause').hidden=$('freeze').hidden=true;$('fleet').replaceChildren();say('');
 const options=equipment.slice(r.index===2?0:3,r.index===2?3:6).filter(x=>pace||x[2]!=='ice');
 panel('<small>WAVE '+(r.index+1)+' COMPLETE</small><h2>Festival workshop</h2><p>Choose one upgrade for the rest of this run.</p><div id="tools">'+options.map(x=>'<button><em>'+x[3]+'</em>'+x[0]+'<small>'+x[1]+'</small></button>').join('')+'</div>');
 [...$('tools').children].forEach((el,i)=>el.onclick=()=>{
  const k=options[i][2];r.tools.push(k);stage.dataset[k]='1';if(k!=='ice')r[k]=true;
  chime(67,71,74,79);r.index++;r.part=0;flight();crew(options[i][0]+'!');
 });
}
function advance(){
 const r=round;
 if(!r.lives)return finish();
 if(++r.part<r.waves[r.index].length)return flight();
 if(r.index===r.waves.length-1)return finish();
 const i=[...r.again][0];
 if(i!==undefined&&r.index+1<r.waves.length){r.again.delete(i);r.retried.add(i);r.waves[r.index+1].push(revisit(i))}
 if(!r.focus&&[2,5].includes(r.index))return workshop();
 r.index++;r.part=0;flight();
}
function finish(){
 const r=round;r.won=r.lives>0&&!r.finalMiss;r.ice=0;mode='finale';r.wait=r.won&&!r.focus?2.7:.55;
 $('fleet').replaceChildren();$('pause').hidden=$('freeze').hidden=$('track').hidden=true;
 $('phase').textContent=r.focus?'PRACTICE':r.won?'MARKET FAVOURITE':'FESTIVAL RESULTS';
 title.style.fontSize='';title.textContent=r.focus?'Recognition practice':r.won?'The dragon awakens!':r.lives?'Finale incomplete':'Lanterns out';
 if(r.won&&!r.focus){
  r.prize=festival.award(3,r.selective===r.waves.flat().length,['dragon']);
  saveData.wins++;earn(5);fireworks();chime(60,64,67,72,76,79,84);
  say('Festival complete · $5 bonus','good');crew('Market Favourite!');
  stage.className='victory';$('dragon').style.opacity=1;
 }else{chime(60,64,67);say('You keep your tips.')}
 r.record=!r.focus&&r.cash>saveData.best[pace];if(r.record)saveData.best[pace]=r.cash;persist();
}
function report(lifetime=false){
 mode='report';say('');$('crew').className='';
 const r=round,counts=lifetime?saveData.counts:r.counts;
 const weak=all.filter(i=>counts[i].total>counts[i].right).sort((i,j)=>counts[i].right/counts[i].total-counts[j].right/counts[j].total);
 const heading=lifetime?'My initiative practice':r.focus?'Practice results':r.won?'Market Favourite':r.lives?'Finale incomplete':'Lanterns out';
 const sub=lifetime?'$'+saveData.cash+' total tips · '+saveData.wins+' victories':(r.record?'Personal best · ':'')+'$'+r.cash+' earned'+(r.won&&!r.focus?' including $5 bonus':'');
 panel('<small>'+sub+(lifetime?'':' · '+r.selective+' clean sets'+(r.relights?' · '+r.relights+' relights':''))+'</small><h2>'+heading+'</h2><div class="log">'+counts.map(({right,total,questions,first=0},i)=>'<div class="'+(!total?'grey':right===total?'green':'amber')+'"><span>'+term(i)+'</span><b>'+(total?first+' / '+questions+(right>first?' · ↻ '+(right-first):''):'—')+'</b></div>').join('')+'</div><small>First try / prompts · ↻ recovered · — unseen · '+(local?'Saved in this browser':'Session only')+'</small><div class="buttons">'+(lifetime?'':'<button class="go" id="again">Replay</button>')+(weak.length?'<button id="weak">Practise misses</button>':'')+(!lifetime&&r.log.length?'<button id="review">Review</button>':'')+'<button id="notes">Notes</button><button id="reflect">Portfolio</button><button id="menu">Menu</button></div>'+exit);
 if(!lifetime&&r.prize)festival.link($('panel'),r.prize);
 $('menu').onclick=home;if($('again'))$('again').onclick=()=>begin(r.focus?r.focusList:null);
 if($('weak'))$('weak').onclick=()=>begin(weak);
 if($('review'))$('review').onclick=()=>review(0);
 $('notes').onclick=()=>learn(lifetime,false);$('reflect').onclick=()=>learn(lifetime,true);
}
function learn(lifetime,reflect){
 const rows=lifetime?saveData.counts:round.counts;
 const i=all.find(k=>rows[k].total>rows[k].right)??all.find(k=>rows[k].right)??0;
 panel('<small>INITIATIVE • '+(reflect?'GAMEPLAY REFLECTION':'FIELD GUIDE')+'</small><h2>'+term(i)+'</h2><p>'+skills[i][2]+'</p><p>'+skills[i][3]+'.</p>'+(reflect?'<p>Which clue helped you recognise initiative? How would you apply that learning on a real shift?</p><small>Choose Gameplay. Describe virtual practice separately from workplace experience.</small><a target="_blank" rel="noopener" href="'+base+'dashboards/student.html?portfolio=initiative&context=gameplay&from=markets&publicInitiative=1">Write in my portfolio ↗</a>':'<p>Ask yourself what someone did and what changed because of it. The action is the behaviour. The outcome is the benefit.</p><a target="_blank" rel="noopener" href="'+base+'playable-3d/initiative-field-guide.html">Open initiative field guide ↗</a>')+'<button id="back">Back</button>');
 $('back').onclick=()=>report(lifetime);
}
function review(i){
 const log=round.log,[text,why,focus]=log[i];panel('<small>REVIEW '+(i+1)+' / '+log.length+'</small><h2>'+focus+'</h2><p>'+text+'</p><p>'+why+'</p><button id="back">Results</button>'+(i+1<log.length?'<button id="more" class="go">Next</button>':''));
 $('back').onclick=()=>report();if($('more'))$('more').onclick=()=>review(i+1);
}
function pause(){
 if(!['play','between'].includes(mode))return;
 stateBefore=mode;mode='paused';$('pause').hidden=true;$('freeze').disabled=true;
 panel('<small>DEFEND THE QUAY</small><h2>Flight paused</h2><button id="resume" class="go">Resume</button><button id="leave">Leave wave</button>');
 $('resume').onclick=()=>{mode=stateBefore;$('panel').hidden=true;$('pause').hidden=false;previous=performance.now();hud()};$('leave').onclick=home;
}
$('pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){if(mode==='paused')$('resume').click();else pause();return}
 if(mode!=='play')return;
 if(e.key.toLowerCase()==='f')freeze();
 if(/^[1-4]$/.test(e.key))fire(+e.key-1);
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();const step=e.key==='ArrowLeft'?-1:1;let j=aim<0?(step>0?-1:4):aim;
  for(let k=0;k<4;k++){j=(j+step+4)%4;if(!round.drones[j].done){select(j);round.drones[j].e.focus({preventScroll:true});break}}
 }
 if(e.code==='Space'&&aim>=0&&(e.target===document.body||e.target.closest('.drone'))){e.preventDefault();fire(aim)}
});
function coins(dt){
 const r=round;
 for(let i=r.coins.length-1;i>=0;i--){
  const c=r.coins[i];c.age+=dt;
  const p=Math.min(1,c.age/1.48),y=c.y+(786-c.y)*p*p;
  const x=c.x+((r.magnet?bowl:c.tx)-c.x)*p;
  if(p===1){
   r.coins.splice(i,1);
   if(reduced.matches||Math.abs(x-bowl)<(r.wide?216:108)){earn(1);tone(88);burst(x,y,10,'gold');crew('Bonus coin!')}
  }else if(!reduced.matches){
   ctx.save();ctx.fillStyle='#ffbc31';ctx.strokeStyle='#fff2a5';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,15+4*Math.sin(15*now),20,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#834010';ctx.textAlign='center';ctx.font='bold 24px Georgia';ctx.fillText('$',x,y+8);ctx.restore();
  }
 }
}
stage.addEventListener('pointermove',e=>{
 if(!['play','between'].includes(mode)||e.target.closest('.drone'))return;
 const b=stage.getBoundingClientRect();if(e.clientY>b.top+b.height*.58)goal=Math.min(1100,Math.max(500,(e.clientX-b.left)*1600/b.width));
});
document.addEventListener('keydown',e=>{
 if(!round||!['play','between'].includes(mode)||!round.coins.length)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();goal=Math.min(1100,Math.max(500,goal+(e.key==='ArrowLeft'?-100:100)))}
},true);
function update(dt){
 const r=round;now+=dt;
 if(r?.talk>0&&(r.talk-=dt)<=0)$('crew').className='';
 if(mode==='play'){
  song();
  if(r.ice){let n=Math.ceil(r.ice);r.ice=Math.max(0,r.ice-dt);if(n!==Math.ceil(r.ice))hud();if(!r.ice)say('Back in flight')}
  else if(r.grace>0)r.grace-=dt;
  else{
   r.elapsed+=dt;
   if(pace&&!shots.length&&!r.coins.length&&r.elapsed>.6){let n=Math.ceil(r.time);r.time=Math.max(0,r.time-dt);if(n!==Math.ceil(r.time)&&r.time<4)tone(55);if(!r.time)timeout()}
  }
  position();
 }else if(mode==='between'){r.wait-=dt;if(r.wait<=0)advance()}
 else if(mode==='finale'){
  const old=Math.ceil(r.wait);r.wait-=dt;if(r.wait<=0)report();else if(Math.ceil(r.wait)<old&&r.won&&!r.focus)fireworks();
 }
 bowl+=(goal-bowl)*(reduced.matches?1:Math.min(1,dt*14));$('bowl').style.left=bowl/16+'%';
 ctx.clearRect(0,0,1600,900);
 if(r?.ice&&mode==='play'){ctx.fillStyle='#67efff19';ctx.fillRect(0,0,1600,900)}
 if(!reduced.matches){
  ctx.fillStyle='#ffdda3';
  for(let k=0;k<47;k++){ctx.globalAlpha=.45+.36*Math.sin(k+now*2);ctx.fillRect((k*367)%1600,130+(k*241)%410,2.6,2.6)}
  ctx.globalAlpha=1;
 }
 if(r?.coins.length)coins(dt);
 if(!reduced.matches&&r&&mode==='play'&&r.index>=1){
  const f=now*1.6;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<4+r.index*2;i++){
   const a=i*2.4+f,x=1320+Math.sin(a)*120+Math.cos(a*.7)*70,y=218+Math.cos(a)*91;
   ctx.fillStyle='rgba(255,165,48,'+(.5+.35*Math.sin(a))+')';
   ctx.beginPath();ctx.arc(x,y,1.2+r.index*.2,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }if(shots.length){
  const s=shots[0];s.p+=dt*(reduced.matches?40:3.5);let p=Math.min(1,s.p);
  let x=s.x+(s.d.x-s.x)*p+Math.sin(p*Math.PI)*50,y=s.y+(s.d.y+84-s.y)*p;
  if(!reduced.matches){
   ctx.save();ctx.shadowColor='#ffc229';ctx.shadowBlur=24;ctx.fillStyle='#ffdf3a';ctx.strokeStyle='#fffbe8';ctx.lineWidth=4;ctx.beginPath();
   for(let j=0;j<10;j++){const a=j*Math.PI/5+now*5,rad=j%2?12:28;ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)}
   ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   particles.push({x,y,vx:0,vy:32,l:.52,r:7,col:'#7effff'});
  }
  if(p>=1){shots.pop();impact(s.d)}
 }
 for(let i=particles.length-1;i>=0;i--){
  let p=particles[i];p.l-=dt*1.15;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;
  if(p.l<=0){particles.splice(i,1);continue}
  ctx.globalAlpha=p.l;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.r*p.l,0,Math.PI*2);ctx.fill();
 }
 ctx.globalAlpha=1;
}
function frame(ts){
 const dt=Math.min(.5,Math.max(0,(ts-previous)/1000));previous=ts;
 if(mode!=='paused'&&!document.hidden)update(dt);requestAnimationFrame(frame);
}
home();requestAnimationFrame(frame);
