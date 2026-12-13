const pairs=[['Being','proactive'],['Identifying ways to improve','current work practices'],['Vocalising','your opinions'],['Helping','fellow workers'],['Seeking','more responsibilities']];
const games=['Concentration','Wok Stack','Market Invaders','Counter Rush'];
const rules=['Flip two gates to complete a phrase. Each pair earns $1 in arcade tips. Light all five for a $5 bonus.','Drop the crate above the wok that completes its phrase. Match the colour and symbol. Take your time.','Tap a drone or press 1, 2 or 3 to fire. Hit the action that fits the phrase. A missed wave costs a lantern. Three consecutive hits earn a wok blast.','Read the order, then ring the bell for the matching behaviour. You have eight seconds per order. Three consecutive wins earn double points.'];
const colours=['#a1e6b7','#ffc47a','#b5ceff','#e6b8ff','#ffadbb'];
const symbols=['◆','★','●','▲','✿'];
const $=id=>document.getElementById(id),board=$('board'),bar=$('bar'),ctl=$('controls'),msg=$('msg');
let clock,keys,stall="Juniper’s Kitchen",rival,active,log={};
try{log=JSON.parse(localStorage.getItem('ce.noodle.arcade.v1'))||{}}catch{}
const pick=n=>Math.floor(Math.random()*n);
function shuffled(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function btn(parent,name,fn){const b=document.createElement('button');b.textContent=name;b.onclick=fn;parent.append(b);return b}
function reset(){clearInterval(clock);keys=null;board.replaceChildren();board.className='';board.style='';bar.replaceChildren();ctl.replaceChildren();msg.textContent=''}
function grid(n){board.className='grid';board.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))'}
function save(){try{localStorage.setItem('ce.noodle.arcade.v1',JSON.stringify(log))}catch{}}
function credit(i){const key='phrase'+i;log[key]=(log[key]||0)+1;save()}
let openingBalance=0;
function start(i){if(i===0)return memory();reset();document.body.dataset.game=games[i];document.body.dataset.stall=stall;openingBalance=log.tips||0;active=i;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles';$('title').textContent=games[i];$('intro').textContent=rules[i];const label=document.createElement('label');label.textContent='Your stall ';const select=document.createElement('select');for(const name of ["Juniper’s Kitchen",'Lantern Noodles'])select.add(new Option(name,name,false,name===stall));select.onchange=()=>{stall=select.value;document.body.dataset.stall=stall;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles'};label.append(select);if(i!==0)ctl.append(label);
 const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='My arcade practice';details.append(summary);details.ontoggle=()=>{if(details.open){details.replaceChildren(summary);pairs.forEach((p,i)=>{const line=document.createElement('p');line.textContent=p.join(' ')+' · '+(log['phrase'+i]||0)+' correct matches';details.append(line)})}};ctl.append(details);
 [memory,stack,invaders,rush][i]()}
function finish(result,bonus=0,keepCards=false){
 const earnings=(log.tips||0)-openingBalance;
 if(bonus)tipJar(bonus);
 clearInterval(clock);keys=null;ctl.replaceChildren();bar.replaceChildren();
 if(!keepCards){board.replaceChildren();board.className='';}
 $('title').textContent=games[active]+' complete!';
 $('intro').textContent=result;
 const banner=document.createElement('strong');
 banner.className='payout';banner.textContent='🏮  Round complete  ·  $'+(earnings+bonus)+' earned';
 bar.append(banner);
 msg.textContent='$'+earnings+' in correct matches'+(bonus?' + $'+bonus+' completion bonus':'')+' · Arcade tip jar $'+log.tips;
 btn(ctl,'Play again',()=>start(active));
 banner.tabIndex=-1;banner.focus();
}
function tint(element,i){
 element.style.setProperty('--pair',colours[i]);
 element.classList.add('tinted');
}
function tipJar(amount){
 log.tips=(log.tips||0)+amount;
 save();
 const tier=log.tips>=30?'🏮 Lantern canopy':log.tips>=10?'✨ Gilded awning':'🍜 Noodle cart';
 document.body.dataset.tier=log.tips>=30?'lantern':log.tips>=10?'gold':'cart';
 if($('reward'))$('reward').textContent=tier+' · Arcade tip jar $'+log.tips+(log.tips<10?' · Gilded awning at $10':log.tips<30?' · Lantern canopy at $30':'');
}
function celebratePair(i){
 credit(i);
 tipJar(1);
 msg.textContent=symbols[i]+' '+pairs[i].join(' ')+' · +$1 arcade tip';
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  msg.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:360});
 }
}

let soundContext,soundBus,musicClock,beat=0;
function marketTone(pitch,time,duration,volume,wave='sine'){
 const note=soundContext.createOscillator(),gain=soundContext.createGain();
 note.type=wave;note.frequency.value=440*Math.pow(2,(pitch-69)/12);
 gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(volume,time+.02);
 gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
 note.connect(gain);gain.connect(soundBus);note.start(time);note.stop(time+duration+.02);
 note.onended=()=>{note.disconnect();gain.disconnect()};
}
function marketBeat(){
 if(!soundBus||document.hidden||soundContext.state!=='running')return;
 const juniper=stall==='Juniper’s Kitchen';
 const melody=juniper?[62,0,69,66,0,64,69,0,71,69,0,66,64,0,62,0]:[60,67,0,70,67,0,63,0,65,0,68,67,63,0,60,0];
 const time=soundContext.currentTime+.02,pitch=melody[beat%16];
 if(pitch)marketTone(pitch,time,.36,.07,juniper?'sine':'triangle');
 if(beat%4===0)marketTone((juniper?38:36)+(beat%16>=8?5:0),time,.75,.08);
 beat++;
}
async function toggleMusic(){
 const control=$('market-sound');control.disabled=true;
 try{
  if(soundBus){clearInterval(musicClock);soundBus.disconnect();soundBus=null;await soundContext.suspend()}
  else{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)throw Error();
   soundContext||=new Context();await soundContext.resume();
   soundBus=soundContext.createGain();soundBus.gain.value=.52;soundBus.connect(soundContext.destination);
   beat=0;marketBeat();musicClock=setInterval(marketBeat,375);
  }
  control.textContent=soundBus?'♫ Sound on':'♫ Sound off';control.setAttribute('aria-pressed',String(Boolean(soundBus)));
 }catch{control.textContent='Sound unavailable'}finally{control.disabled=false}
}
function celebrateGates(i,final){
 if(soundBus&&!document.hidden){
  const base=stall==='Juniper’s Kitchen'?74:72;
  (final?[0,4,7,12,7,12]:[0,7]).forEach((interval,n)=>marketTone(base+interval,soundContext.currentTime+.02+n*.12,.38,.13));
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const stage=$('stall-scene').querySelector('.crew-art');
 if(!stage)return;
 for(let n=0;n<(final?22:7);n++){
  const spark=document.createElement('i');spark.className='crew-spark';spark.setAttribute('aria-hidden','true');
  spark.style.left=(8+Math.random()*84)+'%';spark.style.setProperty('--drift',(Math.random()*68-34)+'px');
  spark.style.background=final?colours[n%5]:colours[i];spark.style.animationDelay=(Math.random()*.22)+'s';
  stage.append(spark);spark.addEventListener('animationend',()=>spark.remove(),{once:true});setTimeout(()=>spark.remove(),1900);
 }
}
const levels=['First shift','Kitchen crew','Dinner rush','Head chef','Market champion'];
const definitions=[
 'Anticipate a need and act early',
 'Find a better way to do a regular task',
 'Express a view or concern at work',
 'Give a colleague a hand with their workload',
 'Ask to take on a wider role'
];
const scenarios=[
 ['Check supplies before a predicted rush','Refill low holders before customers arrive','Prepare spare bags before a bus arrives'],
 ['Suggest a quicker way to sort tickets','Propose a separate pickup lane','Sketch a faster layout for packing'],
 ['Raise a concern about a blocked exit','Share your view at a staff meeting','Speak up about an unfair roster'],
 ['Offer to pack for a busy colleague','Help Sam clear a backlog','Cover a teammate’s till with approval'],
 ['Ask to lead the next shift','Volunteer to train a new starter','Ask to manage the stock count']
];
const outside=[
 ['Library · Prepare returns bins before school ends','Hotel · Refill maps before a coach arrives'],
 ['Clinic · Suggest a faster booking system','Warehouse · Design a clearer shelf code'],
 ['Salon · Voice a concern about fumes','Office · Share your view on the new roster'],
 ['Café · Help a teammate clear tables','Shop · Offer to fold stock for a busy colleague'],
 ['Gym · Ask to lead an induction','Museum · Volunteer to coordinate tours']
];
const routine=['Refill the three holders as instructed','Follow the packing method on the checklist','Read the announcements as assigned','Pack the orders on your task list','Complete your usual stock count'];
const crews=['Juniper’s Kitchen','Lantern Noodles'];
const profile=log.rivalry??={level:0,stars:0,wins:0,streak:0,records:{},practice:[0,0,0,0,0],badges:[],back:0,team:0};
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Perth'}).format(new Date());
const dailyLevel=Array.from(today()).reduce((sum,c)=>sum+c.charCodeAt(0),0)%5;
const backs=['Gate','Quay','Territory'];
let round,turnTimer;
function memory(){
 document.body.dataset.game='Rivalry';
 document.body.innerHTML=`
 <header><a href="../?experience=night-market&amp;marketReturn=1">‹ Market entrance</a>
 <strong>CAREER EMPIRE</strong><button id="records">My stall</button><button id="market-sound" aria-pressed="false">♫ Sound off</button></header>
 <div class="reflections" aria-hidden="true"></div><main><div class="sky"><i></i><i></i><h1>Concentration</h1><i></i><i></i></div>
 <section class="arena">
 <aside id="stall-scene"><div class="crew-art"></div><h2></h2><strong id="ours"></strong><p id="cheer"></p><div id="till"></div></aside>
 <section class="table"><div class="score"><button id="choose">Stall & level</button><strong id="mode"></strong><button id="peek">🥢 Peek</button></div>
 <div id="call" role="status"></div><div id="deck"></div><div id="trail"></div></section>
 <aside id="opponent"><div class="crew-art"></div><h2></h2><strong id="theirs"></strong><p id="taunt"></p><div id="streak"></div></aside>
 </section></main><dialog id="sheet"></dialog>`;
 $('market-sound').onclick=toggleMusic;
 $('choose').onclick=menu;
 $('records').onclick=showRecords;
 $('sheet').onclose=()=>{if(round&&!round.ended)round.last=performance.now()};
 $('sheet').oncancel=e=>{if(!round)e.preventDefault()};
 document.addEventListener('visibilitychange',()=>{if(round)round.last=performance.now()});
 setInterval(tick,200);
 begin(0,false,false);
}
function panel(title){
 const sheet=$('sheet');sheet.oncancel=null;sheet.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=title;sheet.append(heading);
 if(!sheet.open)sheet.showModal();
 return sheet;
}
function line(parent,text){
 const p=document.createElement('p');p.textContent=text;parent.append(p);return p;
}
function unlock(label){
 if(!profile.badges.includes(label))profile.badges.push(label);
}
function showRecords(){
 const box=panel('My stall · $'+log.tips+' in arcade tips');
 line(box,profile.wins+' wins · '+profile.stars+' reputation · Best streak '+profile.streak);
 line(box,'Your matches · practice on this device');
 for(const [key,record] of Object.entries(profile.records)){
  const [index,rush,daily]=key.split('-');
  line(box,levels[index]+(rush==='true'?' · Rush':'')+(daily==='true'?' · Daily':'')+' · Best '+record.orders+' orders in '+record.flips+' flips');
 }
 pairs.forEach((p,i)=>line(box,p.join(' ')+' · '+profile.practice[i]));
 line(box,'Badges · '+(profile.badges.join(' · ')||'Complete a round to earn your first badge.'));
 line(box,'Choose a card back. Earn reputation by serving orders.');
 backs.forEach((name,i)=>{
  const cost=[0,5,15][i];
  const b=btn(box,name+(profile.stars<cost?' · '+cost+' reputation':''),()=>{profile.back=i;save();document.body.dataset.back=i;box.close()});
  b.disabled=profile.stars<cost;
 });
 line(box,'5 reputation · Gold trim and a new customer. 15 · Extra crew and territory cards. 30 · Lucky gold lanterns.');
 btn(box,'Back',()=>box.close());
}
function menu(){
 const box=panel('Choose your shift');
 line(box,'Start a new board. Tips already earned stay in your jar.');
 const team=document.createElement('select');team.setAttribute('aria-label','Your stall');
 crews.forEach((name,i)=>team.add(new Option(name,i,false,i===profile.team)));box.append(team);
 const rush=document.createElement('input');rush.type='checkbox';
 const label=document.createElement('label');label.append(rush,' Rush hour · 75 seconds of your turns');box.append(label);
 function launch(level,daily=false){
  profile.team=Number(team.value);save();box.close();begin(level,rush.checked,daily);
 }
 levels.forEach((name,i)=>{
  const b=btn(box,(i+1)+' · '+name+(i>profile.level?'   🔒':''),()=>launch(i));
  b.className='level';b.disabled=i>profile.level;
 });
 btn(box,'Daily · '+levels[dailyLevel]+(profile.day===today()?' ✓':' +$3'),()=>launch(dailyLevel,true));
 btn(box,'Back',()=>box.close());
}
function begin(level,rush,daily){
 clearTimeout(turnTimer);
 stall=crews[profile.team];rival=crews[1-profile.team];
 document.body.dataset.team=profile.team;document.body.dataset.back=profile.back;
 document.body.dataset.rank=profile.stars>=30?3:profile.stars>=15?2:profile.stars>=5?1:0;
 document.body.classList.remove('favourite','fire');
 $('stall-scene').querySelector('h2').textContent=stall;
 $('opponent').querySelector('h2').textContent=rival;
 $('mode').textContent=(daily?'Daily · ':'')+levels[level];
 $('deck').replaceChildren();
 $('peek').textContent='🥢 Peek';
 const deck=pairs.map((p,i)=>{
  if(level===0)return p;
  const options=level===4?outside[i]:scenarios[i];
  return [p.join(' '),level===1?definitions[i]:options[pick(options.length)]];
 });
 round={level,rush,daily,deck,seen:new Set(),memory:[],taken:new Set(),missed:new Set(),first:null,
  chef:false,locked:false,ended:false,orders:0,other:0,flips:0,earned:0,streak:0,peek:true,seconds:75,last:performance.now(),started:false};
 round.cards=shuffled(Array.from({length:12},(_,n)=>n)).map((id,index)=>{
  const card=btn($('deck'),'',()=>play(index));card.className='gate';
  card.setAttribute('aria-label','Reveal gate '+(index+1));
  return {id,card};
 });
 $('cheer').textContent=level===3?'Match, then tell initiative from assigned work.':'Serve three pairs to win. A match keeps your turn.';
 $('taunt').textContent='Miss a pair and I play. I remember what I see!';
 $('call').textContent=level===0?'Match three phrases to win. Miss and the chef plays.':level===1?'Match each behaviour to its meaning.':'Match each behaviour to an action.';
 $('peek').onclick=peek;
 score();
}
function score(){
 const r=round;
 $('ours').textContent='YOU   '+r.orders+' / 5';
 $('theirs').textContent='CHEF   '+r.other+' / 5';
 $('till').textContent='+$'+r.earned+' earned · $'+log.tips+' in jar';
 $('streak').textContent='Best streak '+profile.streak;
 for(const {card} of r.cards){
  if(!card.classList.contains('face'))card.disabled=r.locked||r.ended||r.chef;
 }
 $('trail').textContent=(r.ended?'Round complete':r.chef?'Chef’s turn':r.locked?'At the counter':'Your turn')+'  ·  '+r.flips+' flips  ·  '+r.streak+' in a row'+(r.rush?'  ·  '+Math.ceil(r.seconds)+'s':'');
 $('peek').disabled=r.ended||r.locked||r.chef||!r.peek||r.first!==null;
 document.body.dataset.turn=r.chef?'chef':'player';
}
function tick(){
 const r=round;if(!r||r.ended)return;
 const now=performance.now(),elapsed=(now-r.last)/1000;r.last=now;
 if(!r.rush||!r.started||r.chef||r.locked||document.hidden||$('sheet').open)return;
 r.seconds=Math.max(0,r.seconds-elapsed);score();
 if(!r.seconds)endRound(true);
}
function later(fn,ms){
 const current=round;
 turnTimer=setTimeout(function run(){
  if(round!==current||current.ended)return;
  if(document.hidden||$('sheet').open){turnTimer=setTimeout(run,200);return}
  fn();
 },ms);
}
function face(n){
 const {id,card}=round.cards[n];
 const text=id===10?'Noodle bowl':id===11?'Territory tile':round.deck[id>>1][id%2];
 card.textContent=text;card.setAttribute('aria-label',text);card.className='gate face';card.disabled=true;
 if(id>=10)card.classList.add(id===10?'bowl':'tile');
 return text;
}
function hide(n){
 const b=round.cards[n].card;b.disabled=false;b.textContent='';b.className='gate';
 b.setAttribute('aria-label','Reveal gate '+(n+1));
}
function peek(){
 const r=round;if(r.locked||r.chef||!r.peek||r.first!==null||r.ended)return;
 const positions=shuffled(r.cards.map((_,i)=>i).filter(i=>!r.taken.has(i)&&r.cards[i].id<10));
 if(positions.length<2)return;
 r.locked=true;r.peek=false;score();const show=positions.slice(0,2);
 $('call').textContent='Golden chopsticks · Remember these two!';
 show.forEach(n=>{face(n);r.seen.add(n)});
 later(()=>{show.forEach(hide);r.locked=false;$('call').textContent='Your turn';score()},2100);
}
function remember(n){
 const r=round;
 r.memory=[...r.memory.filter(k=>k!==n),n].slice(-(r.level+4));
}
// A face-down card can only be identified from a public reveal.
function chefPick(){
 const r=round,available=r.cards.map((_,i)=>i).filter(i=>!r.taken.has(i)&&i!==r.first);
 const known=r.memory.filter(i=>available.includes(i));
 const match=n=>known.find(i=>r.cards[i].id===(r.cards[n].id^1));
 if(r.first!==null){
  const mate=match(r.first);if(mate!==undefined)return mate;
 }else{
  const pair=known.find(n=>match(n)!==undefined);if(pair!==undefined)return pair;
 }
 const unknown=available.filter(i=>!known.includes(i));
 return shuffled(unknown.length?unknown:available)[0];
}
function nextTurn(chef){
 const r=round;r.first=null;r.chef=chef;r.locked=chef;
 $('call').textContent=chef?'Watch the chef’s picks…':'Your turn · Find a pair';
 score();
 if(chef)later(()=>play(chefPick(),true),850);
}
function play(n,chef=false){
 const r=round;
 if(r.ended||chef!==r.chef||(!chef&&r.locked)||r.taken.has(n)||n===r.first)return;
 const {id}=r.cards[n];r.started=true;
 if(!chef)r.flips++;
 if(soundBus)marketTone(chef?57:64,soundContext.currentTime,.12,.045);
 const fresh=!r.seen.has(n);r.seen.add(n);
 face(n);score();
 if(id>=10){
  r.taken.add(n);
  if(id===11&&!chef)r.mystery=true;
  if(r.first!==null)hide(r.first);
  r.first=null;
  if(!chef&&id===10)r.peek=true;
  $('call').textContent=id===10?(chef?'Chef found noodles!':'Noodle bowl · Chopsticks recharged!'):(chef?'Chef found a territory tile':'Mystery order · Match on your next try for +$2');
  r.locked=true;score();later(()=>nextTurn(chef),950);return;
 }
 if(r.first===null){
  r.first=n;r.fresh=fresh;remember(n);score();
  $('call').textContent=chef?'The chef is looking for a match…':'Find its partner';
  if(chef)later(()=>play(chefPick(),true),1300);
  return;
 }
 const other=r.first,prior=r.cards[other].id;
 remember(n);r.locked=true;score();
 if((prior^1)!==id){
  if(!chef){r.streak=0;r.mystery=false;r.missed.add(id>>1);r.missed.add(prior>>1)}
  $('call').textContent=chef?'Chef missed. Your turn next!':'Remember those spots. Chef plays next.';
  later(()=>{hide(other);hide(n);nextTurn(!chef)},r.level?2200:1450);return;
 }
 const i=id>>1;
 r.taken.add(n);r.taken.add(other);
 for(const position of [other,n]){
  const card=r.cards[position].card;card.classList.add('served');card.style.setProperty('--pair',colours[i]);
  card.dataset.owner=chef?'Chef':'You';card.textContent=symbols[i]+' '+card.textContent;
 }
 $('call').textContent=r.deck[i].join(r.level?' · ':' ');
 if(chef){
  r.other++;$('taunt').textContent='Order up! Watch where I look next.';
  r.missed.add(i);
 }else{
  r.orders++;r.streak++;r.missed.delete(i);
  const perfect=fresh&&r.fresh,amount=Math.min(3,r.streak)+(perfect?1:0)+(r.mystery?2:0);
  if(r.mystery)unlock('Mystery order');r.mystery=false;
  profile.practice[i]++;profile.stars++;profile.streak=Math.max(profile.streak,r.streak);
  if(perfect)unlock('Perfect pair');
  if(r.streak===3){if(soundBus)[72,76,79,84].forEach((pitch,j)=>marketTone(pitch,soundContext.currentTime+j*.1,.35,.1));unlock('Wok on fire');document.body.classList.add('fire')}
  $('cheer').textContent=(r.streak===3?'Wok on fire! ':perfect?'Perfect pair! ':'Order served! ')+'+$'+amount;
  r.earned+=amount;credit(i);tipJar(amount);celebrateGates(i,false);
 }
 const side=chef?$('opponent'):$('stall-scene');
 side.classList.remove('crew-cheer');void side.offsetWidth;side.classList.add('crew-cheer');
 if(soundBus&&!chef){
  marketTone(88,soundContext.currentTime+.21,.28,.075);
  marketTone(95,soundContext.currentTime+.27,.22,.048);
 }
 const bowl=document.createElement('span');bowl.className='delivery';bowl.textContent=profile.stars>=5?'🍜   🙋🏽':'🍜   🙋';
 side.append(bowl);setTimeout(()=>bowl.remove(),1650);
 score();
 later(()=>{
  document.body.classList.remove('fire');
  const resume=()=>{if(r.orders+r.other===5)endRound(false);else nextTurn(chef)};
  if(r.level===3)checkWork(i,resume);else resume();
 },r.level?2400:1750);
}
function checkWork(i,resume){
 const box=panel('Which action goes beyond the assigned job?');
 const answer=scenarios[i].find(x=>x!==round.deck[i][1]);
 box.oncancel=e=>e.preventDefault();
 for(const text of shuffled([answer,routine[i]])){
  const b=btn(box,text,()=>{
   if(text!==answer){b.disabled=true;round.missed.add(i);line(box,'That’s reliable assigned work. Look for the extra step.');return}
   box.oncancel=null;box.close();resume();
  });
  b.className='level';
 }
}
function endRound(timedOut){
 const r=round;if(r.ended)return;r.ended=true;clearTimeout(turnTimer);
 for(const {card} of r.cards)card.disabled=true;
 const won=r.orders>=3,complete=!timedOut;
 const key=[r.level,r.rush,r.daily].join('-');
 const previous=profile.records[key];
 const best=won&&complete&&(!previous||r.orders>previous.orders||r.orders===previous.orders&&r.flips<previous.flips);
 if(best)profile.records[key]={orders:r.orders,flips:r.flips};
 if(won){profile.wins++;unlock('Market Favourite');document.body.classList.add('favourite')}
 if(complete&&r.level===profile.level)profile.level=Math.min(4,profile.level+1);
 if(complete)unlock(levels[r.level]);
 if(complete&&r.orders===5)unlock('Clean sweep');
 const dailyBonus=complete&&r.daily&&profile.day!==today()?3:0;
 if(dailyBonus)profile.day=today();
 const bonus=(complete?5:0)+dailyBonus;
 r.earned+=bonus;tipJar(bonus);score();celebrateGates(0,true);
 $('call').textContent=won?'★ Market Favourite ★':timedOut?'Rush hour finished':'The chef takes this round';
 const summary=$('call').textContent;
 const unlocks=['Gold trim and Quay deck','Extra crew and Territory deck','Lucky gold lanterns'];
 const newItems=[5,15,30].flatMap((cost,index)=>profile.stars>=cost&&profile.stars-r.orders<cost?[unlocks[index]]:[]);
 function showReceipt(){
 const box=panel(summary);
 if(won){
  const lights=document.createElement('div');lights.className='winner-lights';lights.setAttribute('aria-hidden','true');
  lights.textContent='✦   ✧   ✦   ✧   ✦';box.append(lights);
 }
 line(box,stall+' '+r.orders+' · '+rival+' '+r.other);
 line(box,'$'+r.earned+' earned including $'+bonus+' bonus · '+r.flips+' flips'+(best?' · New personal best!':''));
 if(r.missed.size){
  const review=document.createElement('details');
  const label=document.createElement('summary');label.textContent='Review '+r.missed.size+' with fresh examples';review.append(label);
  for(const i of r.missed){
   const example=(r.level===4?outside[i]:scenarios[i]).find(x=>x!==r.deck[i][1]);
   line(review,pairs[i].join(' ')+' · '+example);
  }
  review.open=r.missed.size<=2;box.append(review);
 }
 if(newItems.length)line(box,'Unlocked · '+newItems.join(' · '));
 if(previous)line(box,'Previous best · '+previous.orders+' orders in '+previous.flips+' flips');
 if(complete&&r.level<4&&profile.level>r.level)btn(box,'Next · '+levels[r.level+1],()=>{box.close();begin(r.level+1,false,false)});
 btn(box,'Rematch',()=>{box.close();begin(r.level,r.rush,r.daily)});
 btn(box,'See board',()=>box.close());
 btn(box,'Choose shift',menu);
 }
 $('peek').disabled=false;$('peek').textContent='Results';
 $('peek').onclick=showReceipt;showReceipt();
}
function stack(){
 const orders=shuffled([0,1,2,3,4]);
 let round=0,locked=false,lanes;
 function serve(column){
  if(locked)return;
  const i=orders[round],target=lanes.indexOf(i);
  const crate=board.querySelector('.order');
  crate.style.gridColumn=String(column+1);
  if(column!==target){
   msg.textContent='Try the '+symbols[i]+' wok. Read the two halves together.';
   board.querySelectorAll('.wok')[target].classList.add('guide');
   return;
  }
  locked=true;crate.classList.add('dropping');celebratePair(i);
  board.querySelectorAll('.wok')[target].classList.add('served');
  if(++round===orders.length){
   finish('Service complete! All five initiative orders served.',5);return;
  }
  clock=setTimeout(draw,1250);
 }
 function draw(){
  locked=false;board.replaceChildren();grid(3);
  const i=orders[round];
  lanes=shuffled([i,...shuffled(orders.filter(n=>n!==i)).slice(0,2)]);
  bar.textContent=round+' of 5 served'+(round===4?' · Final order':'');
  const crate=document.createElement('div');crate.className='order';crate.textContent=symbols[i]+' '+pairs[i][0];tint(crate,i);board.append(crate);
  for(const [column,n] of lanes.entries()){
   const wok=btn(board,symbols[n]+' '+pairs[n][1],()=>serve(column));wok.className='wok';tint(wok,n);
   wok.style.gridColumn=String(column+1);
  }
  keys={'1':()=>serve(0),'2':()=>serve(1),'3':()=>serve(2)};
 }
 draw();
}
const actions=[
 ['Restock before the rush','Check supplies before opening'],
 ['Suggest a faster packing layout','Propose separate pickup signs'],
 ['Voice a concern at briefing','Speak up about a blocked exit'],
 ['Help Sam pack a backlog','Offer the busy cashier a hand'],
 ['Ask to lead the next shift','Volunteer to train the next starter']
];
const assigned=['Follow the usual recipe','Pack the assigned order','Take the scheduled break','Count stock as instructed'];
function invaders(){
 let lives=3,score=0,streak=0,waves=0,tick=0;
 const targets=shuffled([...pairs.keys(),...pairs.keys()]);
 function wave(){
  if(!lives||waves===targets.length){finish((lives?'All ten waves cleared! ':'Out of lanterns · ')+score+' points · '+waves+' waves played',lives?5:0);return}
  const i=targets[waves++];tick=0;board.replaceChildren();board.className='lane';
  bar.textContent=pairs[i].join(' ')+' · 🏮 '+lives+' · '+score+' pts';
  const target=actions[i][pick(2)];
  shuffled([target,...shuffled(assigned).slice(0,2)]).forEach((name,j)=>{
   const ship=btn(board,'🛸 '+name+' ['+(j+1)+']',()=>{
    if(name!==target){ship.disabled=true;streak=0;msg.textContent='That was an assigned task. Try another drone.';return}
    celebratePair(i);board.classList.remove('hit');void board.offsetWidth;board.classList.add('hit');streak++;score+=10;
    if(streak%3===0){score+=20;msg.textContent+=' · 🔥 Wok blast! +20 points'}
    wave();
   });
   ship.className='ship';ship.style.left=(j*33)+'%';
  });
  keys=Object.fromEntries([...board.children].map((b,j)=>[String(j+1),()=>b.click()]));
 }
 btn(board,'Launch the drones',()=>{
  wave();clock=setInterval(()=>{
   if(document.hidden)return;
   tick++;for(const ship of board.children)ship.style.top=(tick*.8)+'%';
   if(tick===80){lives--;streak=0;msg.textContent='Drone escaped · one lantern lost';wave()}
  },100);
 });
}
function rush(){
 let order=0,ours=0,theirs=0,streak=0;
 const sequence=shuffled([...pairs.keys()]);
 btn(board,'Open the counter',round);
 function round(){
  if(order===sequence.length){finish((ours>theirs?'Your stall wins! ':ours===theirs?'Draw! ':'Your rival wins. ')+stall+' '+ours+' · '+rival+' '+theirs,5);return}
  const i=sequence[order++],action=actions[i][pick(2)];let left=8,answered=false;
  board.replaceChildren();grid(2);
  bar.replaceChildren();
  const ticket=document.createElement('div');ticket.className='ticket';
  const number=document.createElement('small');number.textContent=stall+' · Order '+order+' of 5';
  ticket.append(number,action);
  const countdown=document.createElement('span');countdown.className='rush-time';bar.append(ticket,countdown);
  function status(){countdown.textContent=left+'s'}
  function resolve(ok){
   if(answered)return;
   answered=true;clearInterval(clock);
   for(const bell of board.children){bell.disabled=true;if(bell.textContent===pairs[i].join(' '))bell.classList.add('ringing')}
   if(ok){celebratePair(i);ours+=++streak>=3?2:1;if(streak>=3)msg.textContent+=' · Rush hour! Double points'}
   else{theirs++;streak=0;msg.textContent=rival+' takes the order · '+pairs[i].join(' ')}
   clock=setTimeout(round,1500);
  }
  status();shuffled([...pairs.keys()]).forEach(j=>{const bell=btn(board,pairs[j].join(' '),()=>resolve(i===j));bell.className='bell'});
  clock=setInterval(()=>{if(document.hidden)return;left--;status();if(left===0)resolve(false)},1000);
 }
}
document.addEventListener('keydown',e=>{if(keys?.[e.key]){e.preventDefault();keys[e.key]()}});
tipJar(0);
const routes=['concentration','wok-stack','market-invaders','counter-rush'];
start(Math.max(0,routes.indexOf(new URLSearchParams(location.search).get('game'))));
