const F=window.festival;
const pairs=[['Being','proactive'],['Identifying ways to improve','current work practices'],['Vocalising','your opinions'],['Helping','fellow workers'],['Seeking','more responsibilities']];
const games=['Concentration','Wok Stack','Market Invaders','Counter Rush'];
const rules=['Flip two gates to complete a phrase. Each pair earns $1 in arcade tips. Light all five for a $5 bonus.','Drop the crate above the wok that completes its phrase. Match the colour and symbol. Take your time.','Tap a drone or press 1, 2 or 3 to fire. Hit the action that fits the phrase. A missed wave costs a lantern. Three consecutive hits earn a wok blast.','Build an explanation and try a new setting on your own.'];
const colours=['#a1e6b7','#ffc47a','#b5ceff','#e6b8ff','#ffadbb'];
const symbols=['◆','★','●','▲','✿'];
const $=id=>document.getElementById(id),board=$('board'),bar=$('bar'),ctl=$('controls'),msg=$('msg');
let clock,keys,stall="Juniper’s Kitchen",rival,active,log={};
try{log=JSON.parse((festival.host?.storage||localStorage).getItem('ce.noodle.arcade.v1'))||{}}catch{}
const pick=n=>Math.floor(Math.random()*n);
function shuffled(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function btn(parent,name,fn){const b=document.createElement('button');b.textContent=name;b.onclick=fn;parent.append(b);return b}
function reset(){clearInterval(clock);keys=null;board.replaceChildren();board.className='';board.style='';bar.replaceChildren();ctl.replaceChildren();msg.textContent=''}
function grid(n){board.className='grid';board.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))'}
function save(){try{(festival.host?.storage||localStorage).setItem('ce.noodle.arcade.v1',JSON.stringify(log))}catch{}}
function credit(i){const key='phrase'+i;log[key]=(log[key]||0)+1;save()}
let openingBalance=0;
function start(i){if(i===3)return counterService();if(i===2)return location.replace(new URL('./defend-the-quay/',location.href));if(i===0)return memory();if(i===1){
 const q=new URLSearchParams(location.search);
 if(q.get('mode')==='dinner-rush'||q.get('shift')==='transfer'||q.get('mode')==='classic')return stack();
 return location.replace('./wok-catch.html'+(q.get('shift')==='benefits'?'?shift=benefits':''));
}reset();document.body.dataset.game=games[i];document.body.dataset.stall=stall;openingBalance=log.tips||0;active=i;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles';$('title').textContent=games[i];$('intro').textContent=rules[i];const label=document.createElement('label');label.textContent='Your stall ';const select=document.createElement('select');for(const name of ["Juniper’s Kitchen",'Lantern Noodles'])select.add(new Option(name,name,false,name===stall));select.onchange=()=>{stall=select.value;document.body.dataset.stall=stall;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles'};label.append(select);if(i!==0)ctl.append(label);
 const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='My arcade practice';details.append(summary);details.ontoggle=()=>{if(details.open){details.replaceChildren(summary);pairs.forEach((p,i)=>{const line=document.createElement('p');line.textContent=p.join(' ')+' · '+(log['phrase'+i]||0)+' correct matches';details.append(line)})}};ctl.append(details);
 const sound=$('market-sound');document.querySelector('header').append(sound);sound.onclick=toggleMusic;
 [memory,stack,invaders,counterService][i]()}
function benefitLink(parent){
 const link=document.createElement('a');link.href='./?game=wok-stack&shift=benefits';link.textContent='Practise benefits in Wok Catch';parent.append(link);
}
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
 btn(ctl,'Play again',()=>start(active));benefitLink(ctl);
 banner.tabIndex=-1;banner.focus();popAt(banner);burstAt(banner,28);accent(bonus?[60,64,67,72,76,79,84]:[67,64,60]);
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
// Short, event-driven effects. No animation loop runs while waiting for an answer.
const motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
function accent(notes,step=.085){
 if(!soundBus||document.hidden)return;
 notes.forEach((n,j)=>marketTone(n,soundContext.currentTime+j*step,.28,.092,'triangle'));
}
function sizzle(){
 if(!soundBus||document.hidden)return;
 const c=soundContext,t=c.currentTime,src=c.createBufferSource(),buf=c.createBuffer(1,Math.floor(c.sampleRate*.26),c.sampleRate);
 const samples=buf.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.6+.4*Math.sin(i*.04));
 src.buffer=buf;const filter=c.createBiquadFilter(),gain=c.createGain();
 filter.type='highpass';filter.frequency.value=3600;gain.gain.setValueAtTime(.115,t);gain.gain.exponentialRampToValueAtTime(.001,t+.25);
 src.connect(filter);filter.connect(gain);gain.connect(soundBus);src.start(t);
 src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect()};
}
function popAt(node,miss=false,delay=0){
 if(!motionOK()||!node?.animate)return;
 node.animate((miss?['none','translateX(-5px)','translateX(4px)','none']:['none','scale(1.1) translateY(-3px)','none']).map(transform=>({transform})),{duration:miss?260:390,delay});
}
function flight(from,to,kind,delay=0){
 if(!motionOK()||!from||!to)return;
 const centre=node=>{const r=node.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
 const [x,y]=centre(from),[u,v]=centre(to);
 const bowl=kind===3,dx=u-x,dy=v-y;
 const art=[
 '<path fill="#67c850" d="M8 5Q52 2 38 38Q5 46 8 5"/><path stroke="#d6ff79" stroke-width="4" d="M17 16L42 41"/><path fill="#fa7028" d="M31 2L45 8L39 28Z"/>',
 '<path fill="none" stroke="#ffcf62" stroke-width="5" stroke-linecap="round" d="M6 13Q21 26 41 10M6 22Q21 37 41 19M6 31Q21 46 41 28"/>',
 '<path fill="#f34716" stroke="#ffc255" stroke-width="2" d="M25 2Q55 40 25 45Q-5 40 25 2"/><path stroke="white" stroke-width="3" d="M18 21Q12 30 18 35"/>',
 '<path stroke="#c77d30" stroke-width="3" d="M26 23L41 1M30 24L47 6"/><ellipse cx="24" cy="21" rx="21" ry="8" fill="#ffbe50" stroke="#fff6d3" stroke-width="3"/><path stroke="#228554" stroke-width="4" d="M10 20L18 16M24 17L30 21"/><path fill="#fff3d2" d="M1 21Q24 32 47 21Q44 45 24 45Q4 45 1 21"/><path stroke="#d45223" stroke-width="4" fill="none" d="M5 30Q24 40 43 30"/>'];
 const icon=document.createElement('span');
 icon.style.cssText='position:fixed;pointer-events:none;z-index:40;filter:drop-shadow(0 3px 3px #30110588);width:46px;height:46px;left:'+(x-23)+'px;top:'+(y-23)+'px';
 icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 48 48">'+art[kind]+'</svg>';document.body.append(icon);
 icon.animate([{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.15},{transform:'translate('+dx*.48+'px,'+(dy*.5-(bowl?45:76))+'px) rotate('+(bowl?-10:45)+'deg) scale(1.15)',offset:.5},{opacity:1,offset:.82},{transform:'translate('+dx+'px,'+dy+'px) scale(.38)',opacity:0}],{duration:bowl?500:390,delay,fill:'both'}).onfinish=()=>icon.remove();
}
function burstAt(node,count=12,delay=0){
 if(!node?.getBoundingClientRect||!motionOK())return;
 const r=node.getBoundingClientRect(),box=node.closest('dialog'),bounds=box?.getBoundingClientRect();
 for(let j=0;j<count;j++){
  const spark=document.createElement('i'),a=j*6.283/count,d=(count>16?110:54)*(1+j%3*.23);
  spark.style.cssText='pointer-events:none;position:'+(box?'absolute':'fixed')+';z-index:42;width:6px;height:10px;border-radius:3px;left:'+(r.left+r.width/2-(bounds?.left||0))+'px;top:'+(r.top+r.height/2-(bounds?.top||0))+'px;background:'+['#ffb338','#ffec8f','#fff6d3','#61f7c1'][j%4];
  (box||document.body).append(spark);
  spark.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.16},{opacity:0,transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+22)+'px) rotate(275deg)'}],{duration:750,delay,fill:'both',easing:'ease-out'}).onfinish=()=>spark.remove();
 }
}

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
 const melody=profile.encore?[67,71,74,0,72,71,67,0,64,67,69,72,71,0,67,0]:juniper?[62,0,69,66,0,64,69,0,71,69,0,66,64,0,62,0]:[60,67,0,70,67,0,63,0,65,0,68,67,63,0,60,0];
 const time=soundContext.currentTime+.02,pitch=melody[beat%16];
 if(pitch)marketTone(pitch,time,.36,.07,juniper?'sine':'triangle');
 if(document.querySelector('.battle #away[data-mood=leading]')&&!$('sheet').open)marketTone(48+beat%3,time+.11,.1,.04);
 if(beat%4===0)marketTone((juniper?38:36)+(beat%16>=8?5:0),time,.75,.08);
 if(document.querySelector('.battle.encore')&&!$('sheet').open)marketTone(beat%2?74:62,time+.18,.13,.07,'triangle');
 if(round?.orders===2&&round.other===2&&!round.ended)marketTone(beat%2?69:57,time+.18,.16,.055,'triangle');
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
const ranks=[
 [0,'New on the Block','Opening night'],
 [1,'Worth a Try','First regular'],
 [3,'Local Favourite','Five-star reviews'],
 [5,'Crowd Pleaser','Food blogger'],
 [8,'Trending','Fan club'],
 [12,'Five-Star Kitchen','Critic’s choice'],
 [15,'Market Legend','Golden trophy']
];
const visitors=[
 ['📸','Food influencer','Your first order earns triple reputation.'],
 ['🧐','Food critic','Find a perfect pair for a five-star review and $3.'],
 ['🎸','Band member','Serve an order to unlock a new tune.'],
 ['💰','Big spender','Double tips on your first order.'],
 ['👵','Market regular','Your first miss gets a second chance.'],
 ['🥷','Mystery customer','Serve two orders in a row for $3.'],
 ['👑','Golden customer','Win to collect the golden crown.']
];
const medals=['Grey','Bronze','Silver','Gold'];
const guests=['Mia','Che','Ari','Hannah','Kai'];
let mosaicReady;
function enamel(parent,i,owner=profile.team){

 const tile=document.createElement('span');tile.className='enamel';
 mosaicReady.then(mosaic=>{
  if(mosaic&&tile.isConnected)tile.innerHTML=mosaic.artwork(i%3,owner);
  else tile.remove();
 });
 parent.append(tile);
}
function castArt(){
 const css=document.createElement('link');css.rel='stylesheet';css.href='./market-cast.css?v=1';document.head.append(css);
 mosaicReady=import('../../modules/archon-careers/hosted/market-mosaic.mjs').catch(()=>null);
}
function detail(parent,label){
 const section=document.createElement('details'),title=document.createElement('summary');
 title.textContent=label;section.append(title);parent.append(section);return section;
}
function hero(box,title){
 box.className='journal';
 const strip=document.createElement('div');strip.className='journal-top';
 const faces=document.createElement('div');faces.className='faces';faces.setAttribute('aria-hidden','true');
 for(const k of round.customers){
  const person=document.createElement('span');person.className='diner cast'+k;faces.append(person);
 }
 const info=document.createElement('div');
 line(info,stall).className='stall-label';line(info,title).className='rank-name';
 strip.append(info,faces);box.append(strip);
}
function metrics(box,values){
 const row=document.createElement('div');row.className='metrics';
 for(const [v,label] of values){
  const stat=document.createElement('div'),strong=document.createElement('strong');strong.textContent=v;
  stat.append(strong,label);row.append(stat);
 }
 box.append(row);
}
function rankTrack(box){
 const tier=standing(),next=ranks[tier+1],base=ranks[tier][0];
 const caption=line(box,next?(next[0]-profile.wins)+' more '+(next[0]-profile.wins===1?'win':'wins')+' to '+next[1]:'Market Legend · All titles earned');
 caption.className='next-title';
 const track=document.createElement('progress');track.max=next?next[0]-base:1;track.value=next?profile.wins-base:1;
 track.setAttribute('aria-label',caption.textContent);box.append(track);
}
profile.encounters??=[0,0,0,0,0];
profile.applied??=[0,0,0,0,0];
profile.visits??=0;
profile.guests??=[];
profile.signs??=profile.practice.map(count=>count>0?1:0);
function standing(){
 return ranks.findLastIndex(([wins])=>profile.wins>=wins);
}
function paintStall(){
 const tier=standing(),next=ranks[tier+1];
 document.body.dataset.fame=tier;
 $('fame').textContent=ranks[tier][1];
 $('next-rank').textContent=next?(next[0]-profile.wins)+' to '+next[1]:'🏆 '+profile.wins+' wins';
 $('fans').textContent=profile.stars+' reputation';
 $('signs').replaceChildren();
 profile.signs.forEach((grade,i)=>{
  const sign=document.createElement('span');
  sign.dataset.grade=grade;sign.textContent=symbols[i];
  sign.title=pairs[i].join(' ')+' · '+medals[grade];
  sign.setAttribute('aria-label',sign.title);$('signs').append(sign);
 });
}
function welcomeCrowd(){
 round.guest=profile.visits%visitors.length;
 round.guestUsed=false;round.reputation=0;
 round.customers=shuffled([0,1,2,3,4]).slice(0,round.deck.length);
 $('waiting').replaceChildren();
 for(const k of round.customers){
  const seat=document.createElement('div');seat.className='seat';
  const guest=document.createElement('span');guest.className='diner cast'+k;
  guest.title=guests[k];guest.setAttribute('role','img');guest.setAttribute('aria-label',guest.title+' waiting');
  seat.append(guest);$('waiting').append(seat);
 }
 document.body.classList.remove('decider');
 for(const id of ['your-queue','chef-queue'])$(id).replaceChildren();
 $('visitor').title=visitors[round.guest][2];
 $('visitor').textContent=visitors[round.guest].slice(0,2).join(' ')+' · Bonus info';
 $('visitor').onclick=guestBook;
 paintStall();
}
function guestBook(){
 const box=panel('Market regulars');hero(box,profile.guests.length+' of 7 collected');
 line(box,'Serve a pair to meet tonight’s guest. Finish the race for the next visitor.');
 visitors.forEach(([icon,name,hint],i)=>{
  const known=profile.guests.includes(i),here=round.guest===i;
  const item=line(box,(known||here?icon+' '+name:'👤 Undiscovered')+(here?' · Tonight':''));
  item.className='guest-entry';
  if(known||here)line(box,hint);
 });
 if(profile.guests.includes(2))btn(box,profile.encore?'Use stall music':'Play the band’s tune',()=>{
  profile.encore=!profile.encore;save();box.close();
  if(!soundBus)toggleMusic();
 });
 btn(box,'My stall',showRecords);btn(box,'Back to game',()=>box.close());
}
function rewardVisitor(perfect){
 const r=round;
 const [icon,name]=visitors[r.guest];
 if(!profile.guests.includes(r.guest)){
  profile.guests.push(r.guest);r.newGuest=name;
 }
 let cash=0,stars=1;
 if(!r.guestUsed){
  switch(r.guest){
   case 0: stars=3;break;
   case 1: if(!perfect)return {cash,stars};cash=3;unlock('Five-star review');break;
   case 2: profile.encore=true;break;
   case 3: cash=r.baseTip;break;
   case 5: if(r.streak<2)return {cash,stars};cash=3;break;
   default:return {cash,stars};
  }
  r.guestUsed=true;
  $('visitor').textContent=icon+' '+name+' · '+(cash?'Bonus +$'+cash:stars===3?'Triple reputation!':'Band tune unlocked!');
 }
 return {cash,stars};
}
function serveCustomer(chef){
 const r=round;
 const lineUp=$(chef?'chef-queue':'your-queue');
 const customer=$('waiting').querySelector('.diner');
 const origin=customer.getBoundingClientRect();
 customer.setAttribute('aria-label',customer.title+' chose '+(chef?rival:stall));
 lineUp.append(customer);customer.classList.add('fed');
 const end=customer.getBoundingClientRect();
 F.effect(chef?$('opponent'):$('stall-scene'),chef?'🥢 Rival serves':'🍜 × '+r.orders,'toss');
 if(r.orders===r.other&&r.orders*2===r.deck.length-1){F.effect($('mode'),'★ Showdown');$('taunt').textContent='Showdown · one last bowl!';accent([53,60,65,69])}
 document.body.dataset.service=['cart','van','kitchen','restaurant'][Math.min(r.orders,3)];
 const side=chef?$('opponent'):$('stall-scene');
 side.querySelector('.reaction').textContent=chef?'Order up!':r.streak===3?'On fire!':'Nice one!';
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const dx=origin.left-end.left,dy=origin.top-end.top;
 customer.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+dx*.48+'px,'+(dy*.5-30)+'px) rotate(-9deg)'},{transform:'translateY(-7px) scale(1.18)'},{transform:'none'}],{duration:790,easing:'ease-out'});
 if(!chef){
  const till=$('till').getBoundingClientRect();
  for(let j=0;j<3;j++){
   const coin=document.createElement('i');coin.setAttribute('aria-hidden','true');coin.className='tip-coin';coin.textContent='$';side.append(coin);
   coin.style.left=end.left-side.getBoundingClientRect().left+end.width/2+'px';
   coin.style.top=end.top-side.getBoundingClientRect().top+'px';
   coin.animate([{transform:'translateY(0)',opacity:0},{transform:'translate('+((j-1)*25)+'px,-25px)',opacity:1,offset:.28},{transform:'translate('+(till.left+till.width/2-end.left-end.width/2)+'px,'+(till.top-end.top)+'px)',opacity:0}],{duration:650,delay:640+j*80,fill:'both'}).onfinish=()=>coin.remove();
  }
 }
}
function awardSign(i,grade){
 if(profile.signs[i]>=grade)return;
 profile.signs[i]=grade;
 $('cheer').textContent+=' · '+medals[grade]+' sign!';
 save();
}
function reputationPage(back){
 const box=panel('Behaviour medals');
 btn(box,'All nine recall signs',recallBoard);
 hero(box,ranks[standing()][1]);rankTrack(box);
 line(box,'These five medals track application. Recall signs track all nine terms.').className='hint';
 const groups=document.createElement('div');groups.className='skills-list';box.append(groups);
 pairs.forEach((p,i)=>{
  const item=detail(groups,p.join(' ')),head=item.children[0],grade=profile.signs[i],checks=profile.applied[i];
  item.dataset.grade=grade;
  const title=document.createElement('span');title.textContent=p.join(' ');
  head.textContent='';enamel(head,i);
  const badge=document.createElement('b');badge.textContent=['Practise','Bronze','Silver','Gold'][grade];
  head.append(title,badge);
  const data=document.createElement('small');
  data.textContent='Seen '+profile.encounters[i]+'   ·   Matched '+profile.practice[i]+'   ·   Applied '+[0,1,1,2][checks]+'/2';
  title.append(data);
  line(item,definitions[i]+' — '+scenarios[i][0].toLowerCase()+'.');
  line(item,(checks&1?'✓ ':'○ ')+'Head chef    '+(checks&2?'✓ ':'○ ')+'Market champion');
 });
 const key=detail(box,'How to earn medals');
 line(key,'Bronze · Match a phrase or definition. Silver · Match a workplace example. Gold · On your own matches, answer correctly first go in both Head chef and Market champion.');
 line(key,'Seen counts rounds where a card was revealed. Matched counts your pairs. Applied counts the two different workplace checks. Earlier medals and matches are kept.');
 btn(box,typeof back==='function'?'Back':'Back to game',typeof back==='function'?back:()=>box.close());
 btn(box,'My stall',showRecords);
}
function lightShow(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=$('sheet');
 if($('kitchen')){popAt(box.querySelector('h2'));burstAt(box.querySelector('h2'),26);burstAt(box.querySelector('.payout'),24,350);return}
 for(let i=0;i<32;i++){
  const spark=document.createElement('i');spark.className='festival';
  spark.style.background=colours[i%5];box.append(spark);
  const a=i*Math.PI/8;
  spark.animate([{opacity:1,transform:'scale(.25)'},{opacity:0,transform:'translate('+Math.cos(a)*145+'px,'+Math.sin(a)*95+'px) rotate(220deg)'}],{duration:1150,delay:i<16?0:450,fill:'both'}).onfinish=()=>spark.remove();
 }
}
function guestStyles(){
 const css=document.createElement('style');
 css.textContent=`
 .arena .queue{display:flex;justify-content:center;min-height:44px;align-items:center;padding:4px;gap:2px}
 .queue span{font-size:clamp(19px,2.3vw,32px);position:relative;z-index:4;line-height:1}
 .queue b{position:absolute;bottom:-5px;right:-1px;font-size:.55em;animation:handout .98s ease-out}
 @keyframes handout{0%,72%{opacity:0;transform:translateY(-12px)}}
 #fame{color:#ffe29a;font:700 19px Georgia;display:block}
 #fans,#regulars{font-size:18px;letter-spacing:-2px;color:#ffd77f}
 #next-rank{display:block;font-size:13px}
 #signs{display:flex;gap:4px;justify-content:center;margin:6px auto}
 #signs span{border-radius:6px;padding:.2em .35em;background:#314345;color:#abb2b0;box-shadow:inset 0 0 0 1px #ffffff48}
 #signs [data-grade="1"]{color:#ffbb89;background:#703a20}
 #signs [data-grade="2"]{color:#f2fbff;background:#466078}
 #signs [data-grade="3"]{color:#4e2706;background:#ffda74;box-shadow:0 0 9px #ffc343}
 .arena aside,#stall-scene:not([hidden]){overflow:visible}
 .arena .crew-art{border-radius:12px 12px 0 0}
 #visitor{width:100%;font-size:14px;padding:5px;margin-top:6px;background:#301c17}
 .guest-entry{border-top:1px solid #fff3;padding-top:9px;color:#ffe49a;font-weight:bold}
 .festival{position:absolute;pointer-events:none;top:26%;left:50%;width:6px;height:9px;border-radius:3px}
 [data-fame="6"] #fame{animation:kindle 1s ease-out;text-shadow:0 0 10px #ffd540}
 .arena aside p{margin:6px 0}
 @media(max-width:940px){.arena .queue{min-height:24px;padding:1px}#fans,#regulars,#next-rank{display:none}#fame{font-size:13px}#signs{margin:2px auto;font-size:10px}#visitor{font-size:12px}.arena #deck .gate{min-height:78px}}
 @media(prefers-reduced-motion:reduce){.queue b,[data-fame] #fame{animation:none!important}}
 `;
 document.head.append(css);
}

function memory(){
 castArt();guestStyles();
 document.body.dataset.game='Rivalry';
 document.body.innerHTML=`
 <header><a href="../?experience=night-market&amp;marketReturn=1">‹ Market entrance</a>
 <strong>CAREER EMPIRE</strong><button id="records">My stall</button><button id="market-sound" aria-pressed="false">♫ Sound off</button></header>
 <div class="reflections" aria-hidden="true"></div><main><div class="sky"><i></i><i></i><h1>Concentration</h1><i></i><i></i></div>
 <section class="arena">
 <aside id="stall-scene"><div class="crew-art"><span class="reaction"></span></div><h2></h2><strong id="ours"></strong><div id="your-queue" class="queue"></div><span id="fame"></span><small id="next-rank"></small><div id="fans"></div><div id="signs"></div><button id="skills">Behaviour medals</button><p id="cheer"></p><div id="till"></div></aside>
 <section class="table"><div class="score"><button id="choose">Stall & level</button><div class="race"><strong id="mode"></strong><div id="waiting" aria-label="Customers waiting"></div></div><button id="peek">🥢 Peek</button></div>
 <div id="call" role="status"></div><div id="deck"></div><div id="trail"></div><button id="visitor"></button></section>
 <aside id="opponent"><div class="crew-art"><span class="reaction"></span></div><h2></h2><strong id="theirs"></strong><div id="chef-queue" class="queue"></div><p id="taunt"></p><div id="streak"></div></aside>
 </section></main><dialog id="sheet"></dialog>`;
 $('market-sound').onclick=toggleMusic;
 recallControls();
 $('choose').onclick=menu;
 $('skills').onclick=reputationPage;
 $('records').onclick=showRecords;
 $('sheet').onclose=()=>{if(round&&!round.ended)round.last=performance.now()};
 $('sheet').oncancel=e=>{if(!round)e.preventDefault()};
 document.addEventListener('visibilitychange',()=>{if(round)round.last=performance.now()});
 setInterval(tick,200);
 begin(0,false,false,new URLSearchParams(location.search).get('deck')==='mix'?0:3);
}
function panel(title){
 const sheet=$('sheet');sheet.oncancel=null;sheet.className='';sheet.replaceChildren();sheet.scrollTop=0;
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
 const box=panel('My stall');
 hero(box,ranks[standing()][1]);rankTrack(box);
 metrics(box,[['$'+log.tips,'Tip jar'],[profile.wins,'Wins'],[profile.stars,'Reputation'],[profile.streak,'Best run']]);
 btn(box,'Initiative progress',()=>reputationPage(showRecords));btn(box,'Customer book',guestBook);
 const milestones=detail(box,'Market titles & rewards');
 for(const [wins,name,perk] of ranks)line(milestones,(profile.wins>=wins?'✓ ':wins+' wins · ')+name+' — '+perk);
 line(milestones,'5 reputation · Gold trim and Quay cards. 15 · Extra crew and Territory cards. 30 · Lucky gold lanterns.');
 const records=detail(box,'Personal bests & badges');
 for(const [key,record] of Object.entries(profile.records)){
  const [index,rush,daily]=key.split('-');
  line(records,(index.startsWith('mix')?mixes[Number(index.slice(3))]:levels[index])+(key.includes('chef0')?' · Easy':key.includes('chef2')?' · Expert':'')+(key.endsWith('-full-race')?' · Full board':key.endsWith('-race')?'':' · Original board')+(rush==='true'?' · Rush':'')+(daily==='true'?' · Daily':'')+' · Best '+record.orders+' orders in '+record.flips+' flips');
 }
 line(records,profile.badges.join(' · ')||'Complete a round to earn your first badge.');
 line(box,'Card backs').className='hint';
 backs.forEach((name,i)=>{
  const cost=[0,5,15][i];
  const b=btn(box,name+(profile.stars<cost?' · '+cost+' reputation':''),()=>{profile.back=i;save();document.body.dataset.back=i;box.close()});
  b.className='deck-option deck-'+i;b.disabled=profile.stars<cost;b.setAttribute('aria-pressed',String(profile.back===i));
 });
 btn(box,'Back to game',()=>box.close());
}
function menu(){
 const box=panel('Choose your shift');
 const opponent=document.createElement('select');opponent.setAttribute('aria-label','Rival style');
 ['Easy · forgetful chef','Classic · remembers your flips','Expert · long memory'].forEach((name,i)=>opponent.add(new Option(name,i,false,i===(profile.rivalStyle??1))));
 opponent.onchange=()=>{profile.rivalStyle=Number(opponent.value);save()};
 line(box,'Rival for the next round');box.append(opponent);
 line(box,'Finish all five pairs. Win three to beat the chef. Serve two yourself to unlock the next shift. Head chef also needs one first-try check on your own order. Your tips stay in your jar.');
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
function begin(level,rush,daily,mix=null,target=null){document.body.dataset.service='cart';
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
 const selection=mix===null?null:boardSelection(mix,target);
 const deck=selection?.deck??pairs.map((p,i)=>{
  if(level===0)return p;
  const options=level===4?outside[i]:scenarios[i];
  return [p.join(' '),level===2?definitions[i]:options[pick(options.length)]];
 });
 document.querySelectorAll('[data-mix]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mix)===mix)));
 round={level,rush,daily,deck,mix,target,terms:mix>=3,style:profile.rivalStyle??1,ids:selection?.ids??[0,1,2,3,4],exposed:new Set(),checks:0,seen:new Set(),memory:[],taken:new Set(),missed:new Set(),first:null,
  chef:false,locked:false,ended:false,orders:0,other:0,flips:0,earned:0,streak:0,peek:true,seconds:75,last:performance.now(),started:false};
 welcomeCrowd();
 $('deck').dataset.terms=round.terms?deck.length:'';
 round.cards=shuffled(Array.from({length:round.terms?deck.length*2:12},(_,n)=>n)).map((id,index)=>{
  const card=btn($('deck'),'',()=>play(index));card.className='gate';
  card.setAttribute('aria-label','Reveal gate '+(index+1));
  return {id,card};
 });
 $('cheer').textContent=level===3?'Match, then tell initiative from assigned work.':'A match keeps your turn.';
 $('taunt').textContent=['I only remember two cards!','I remember the cards you show me!','I remember nine. Watch my picks!'][round.style];
 $('call').textContent=round.terms?'Match the two halves of each phrase. Win by matching the most pairs.':target!==null?'Last ticket · '+recallTopics[target].name:selection?'Match each term to its example or clue.':level===0?'Match two halves of a phrase. Miss and the chef plays.':level===2?'Match each behaviour to its meaning.':'Match each way of showing initiative to an example.';
 $('peek').onclick=peek;
 score();
}
function mixName(r){return r.mix===null?levels[r.level]:mixes[r.mix]}
function score(){
 const r=round;
 $('ours').textContent='YOU   '+r.orders+' / '+r.deck.length;
 $('theirs').textContent='CHEF   '+r.other+' / '+r.deck.length;
 const tied=!r.ended&&r.orders===r.other&&r.orders*2===r.deck.length-1;
 document.body.classList.toggle('decider',tied);
 $('mode').textContent=r.ended?'Final score':tied?'Last customer · Next pair wins':(r.daily?'Daily · ':'')+mixName(r)+(' · '+(r.orders+r.other)+'/'+r.deck.length+' pairs');
 $('till').textContent='+$'+r.earned+' earned · $'+log.tips+' in jar';
 $('streak').textContent='Best streak '+profile.streak;
 for(const {card} of r.cards){
  if(!card.classList.contains('face'))card.disabled=r.locked||r.ended||r.chef;
 }
 $('trail').textContent=(r.ended?'Round complete':r.chef?'Chef’s turn':r.locked?'At the counter':'Your turn')+'  ·  '+r.flips+(r.flips===1?' flip':' flips')+'  ·  '+r.streak+' in a row'+(r.rush?'  ·  '+Math.ceil(r.seconds)+'s':'');
 $('peek').disabled=r.ended||r.locked||r.chef||!r.peek||r.first!==null;
 document.body.dataset.turn=r.chef?'chef':'player';
}
function tick(){
 const r=round;if(!r||r.ended)return;
 const now=performance.now(),elapsed=(now-r.last)/1000;r.last=now;
 if(document.querySelector('dialog.festivalBook')||!r.rush||!r.started||r.chef||r.locked||document.hidden||$('sheet').open)return;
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
 if(id<10&&!round.exposed.has(id>>1)){
  round.exposed.add(id>>1);const topic=round.ids[id>>1];if(topic<5)profile.encounters[topic]++;save();
 }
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
 r.memory=[...r.memory.filter(k=>k!==n),n].slice(-([2,3+r.level,9][r.style]));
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
 const r=round;if(!chef)r.chain=0;r.first=null;r.chef=chef;r.locked=chef;
 $('call').textContent=chef?'Watch the chef’s picks…':r.mix===null&&r.level===1?'Match each way of showing initiative to an example.':'Your turn · Find a pair';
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
  const retry=!chef&&r.guest===4&&!r.guestUsed;
  if(retry){r.guestUsed=true;$('call').textContent='Your regular gives you another try!'}
  later(()=>{hide(other);hide(n);nextTurn(retry?false:!chef)},r.level?2200:1450);return;
 }
 const i=id>>1;
 r.taken.add(n);r.taken.add(other);
 for(const position of [other,n]){
  const card=r.cards[position].card;card.classList.add('served');card.style.setProperty('--pair',colours[i]);
  card.dataset.owner=chef?'Chef':'You';card.textContent=signIcons[r.ids[i]]+' '+card.textContent;enamel(card,i,chef?1-profile.team:profile.team);
 }
 $('call').textContent=r.deck[i].join(r.level?' · ':' ');
 if(chef){
  r.other++;if(r.other>r.orders)r.trailed=true;$('taunt').textContent=r.other+r.orders===r.deck.length?'Good game!':r.level<2||r.chain?'Your turn. Can you catch me?':'I’ve got another go!';
  r.missed.add(i);
 }else{
  r.orders++;r.streak++;r.missed.delete(i);
  const perfect=fresh&&r.fresh;
  r.baseTip=Math.min(3,r.streak)+(perfect?1:0)+(r.mystery?2:0);
  if(r.mystery)unlock('Mystery order');r.mystery=false;
  const reward=rewardVisitor(perfect);
  const amount=r.baseTip+reward.cash;
  const topic=r.ids[i],lit=glowSign(topic);
  if(topic<5)profile.practice[topic]++;
  profile.stars+=reward.stars;r.reputation+=reward.stars;profile.streak=Math.max(profile.streak,r.streak);
  if(perfect)unlock('Perfect pair');
  if(r.streak===3){if(soundBus)[72,76,79,84].forEach((pitch,j)=>marketTone(pitch,soundContext.currentTime+j*.1,.35,.1));unlock('Wok on fire');document.body.classList.add('fire')}
  $('cheer').textContent=(r.streak===3?'Wok on fire! ':perfect?'Perfect pair! ':'Order served! ')+'+$'+amount;
  if(topic<5)awardSign(topic,r.mix===null&&(r.level===1||r.level>=3)?2:1);
  if(lit)$('cheer').textContent='Sign lit · '+recallTopics[topic].name;
  paintStall();
  r.earned+=amount;if(topic<5)credit(topic);tipJar(amount);celebrateGates(i,false);
 }
 const side=chef?$('opponent'):$('stall-scene');
 burstAt(side.querySelector('.crew-art'),chef?7:r.streak===3?22:12);
 side.classList.remove('crew-cheer');void side.offsetWidth;side.classList.add('crew-cheer');
 if(soundBus&&!chef){
  marketTone(88,soundContext.currentTime+.21,.28,.075);
  marketTone(95,soundContext.currentTime+.27,.22,.048);
 }
 serveCustomer(chef);
 pairMoment(r.cards[other].card,r.cards[n].card,chef);
 score();
 later(()=>{
  document.body.classList.remove('fire');
  const resume=()=>{
   if(r.orders+r.other===r.deck.length){endRound(false);return}
   r.chain=chef?(r.chain||0)+1:0;
   const again=chef&&r.level>=2&&r.chain<2;
   if(!again)r.chain=0;
   nextTurn(again);
  };
  if(!chef&&r.level>=3)checkWork(i,resume,chef);else resume();
 },r.level?2400:1750);
}
function checkWork(i,resume,chef){
 const transfer=round.level===4;
 const box=panel(transfer?'Which example shows '+pairs[i].join(' ').toLowerCase()+'?':'Which action goes beyond the assigned job?');
 const answer=shuffled((transfer?outside:scenarios)[i].filter(x=>x!==round.deck[i][1]))[0];
 const alternative=transfer?outside[(i+1+pick(4))%5][pick(2)]:routine[i];
 let firstTry=true;
 box.oncancel=e=>e.preventDefault();
 for(const text of shuffled([answer,alternative])){
  const b=btn(box,text,()=>{
   if(text!==answer){firstTry=false;b.disabled=true;round.missed.add(i);line(box,transfer?definitions[i]+'. Try again.':'That’s reliable assigned work. Look for the extra step.');return}
   if(firstTry&&!chef){
    round.checks++;profile.applied[i]|=transfer?2:1;
    if(profile.applied[i]===3){awardSign(i,3);paintStall()}
    save();
   }
   box.oncancel=null;box.close();resume();
  });
  b.className='level';
 }
}
function endRound(timedOut){
 const r=round;if(r.ended)return;r.ended=true;clearTimeout(turnTimer);
 for(const {card} of r.cards)card.disabled=true;
 const won=r.terms?!timedOut&&r.orders>r.other:r.orders>=3,complete=!timedOut;
 const qualified=complete&&r.orders>=2&&(r.level<3||r.checks>0);
 const advanced=r.mix===null&&qualified&&r.level===profile.level&&r.level<4;
 for(let i=0;i<r.deck.length;i++)if(!r.taken.has(r.cards.findIndex(c=>c.id===2*i)))r.missed.add(i);
 const key=[r.mix===null?r.level:'mix'+r.mix,r.rush,r.daily,...(r.style===1?[]:['chef'+r.style]),r.terms?'race':'full-race'].join('-');
 const previous=profile.records[key];
 const best=won&&complete&&(!previous||r.orders>previous.orders||r.orders===previous.orders&&r.flips<previous.flips);
 if(best)profile.records[key]={orders:r.orders,flips:r.flips};
 const priorTier=standing();
 if(complete)profile.visits++;
 if(won&&r.guest===6){unlock('Golden crown');$('visitor').textContent='👑 Golden crown collected!'}
 if(won){profile.wins++;unlock('Market Favourite');document.body.classList.add('favourite')}
 if(advanced)profile.level++;
 if(qualified)unlock(mixName(r));
 if(won&&!r.other)unlock('Clean sweep');
 const dailyBonus=qualified&&r.daily&&profile.day!==today()?3:0;
 if(dailyBonus)profile.day=today();
 const bonus=(won?5:0)+dailyBonus;
 paintStall();
 r.earned+=bonus;tipJar(bonus);score();if(won)celebrateGates(0,true);
 $('call').textContent=won?'★ Market Favourite ★':timedOut?'Rush hour finished':'The chef takes this round';
 $('taunt').textContent=won?'You won them over!':timedOut?'Time’s up. Fancy another shift?':'Good game! Ready for a rematch?';
 let passport=won?F.award(0,false,['rival',...(r.trailed?['comeback']:[])]):'';
 const summary=$('call').textContent;
 const unlocks=['Gold trim and Quay deck','Extra crew and Territory deck','Lucky gold lanterns'];
 const newItems=[5,15,30].flatMap((cost,index)=>profile.stars>=cost&&profile.stars-r.reputation<cost?[unlocks[index]]:[]);
 function showReceipt(){
 const box=panel(summary),more=document.createElement('details');
 more.innerHTML='<summary>Rewards, review &amp; other options</summary>';
 F.link(more,passport);
 box.className='receipt compact';
 const podium=document.createElement('div');podium.className='podium';
 for(const id of ['your-queue','chef-queue']){
  const team=document.createElement('div');team.className='faces';
  for(const person of $(id).children){
   const face=document.createElement('span');face.className=person.className;team.append(face);
  }
  podium.append(team);
 }
 box.append(podium);
 if(won)lightShow();
 line(box,stall+'  '+r.orders+'   ·   '+r.other+'  '+rival).className='final-score';
 line(box,'+$'+r.earned+'   ·   +'+r.reputation+' reputation').className='payout';
 line(more,(bonus?'Includes $'+bonus+' bonus · ':'')+r.flips+' flips'+(best?' · New personal best!':''));
 const retry=()=>{box.close();begin(r.level,r.rush,r.daily,r.mix,r.target)};
 const pass=()=>F.open();
 let primary;
 if(r.mix!==null){
  if(!won)primary=btn(box,'Rematch',retry);
  else if(r.mix===3)primary=btn(box,'Play 3 benefits →',()=>playMix(4));
  else if(r.mix===4)primary=btn(box,'Play Examples →',()=>playMix(0));
  else primary=btn(box,'Back to Passport',pass);
 }else if(!qualified){
  line(box,timedOut?'Try an untimed shift to practise.':r.orders<2?'Serve two customers to unlock the next shift.':'Get one check right first go on your own order.');
  primary=btn(box,'Rematch',retry);
 }else if(r.level<4)primary=btn(box,'Play '+levels[r.level+1]+' →',()=>{box.close();begin(r.level+1,false,false)});
 else primary=btn(box,'Back to Passport',pass);
 primary.className='continueShift';
 if(primary.onclick!==pass)btn(box,'Passport',pass);
 if(primary.onclick!==retry)btn(more,'Rematch',retry);
 btn(more,'Recall signs',recallBoard);
 btn(more,'See board',()=>box.close());
 btn(more,'Choose shift',menu);benefitLink(more);
 if(standing()>priorTier)line(more,'New title · '+ranks[standing()][1]+' · '+ranks[standing()][2]);
 if(r.newGuest)line(more,'Collected · '+r.newGuest);
 line(more,'You matched '+r.orders+(r.mix===null?' of 5 behaviours':' of '+r.deck.length+' pairs')+(r.level>=3?' · '+r.checks+' first-try checks on your orders':''));
 btn(more,'Initiative progress',()=>reputationPage(showReceipt));
 if(r.missed.size){
  const review=document.createElement('details');
  const label=document.createElement('summary');label.textContent='Review '+r.missed.size+(r.terms?' phrases':' with fresh examples');review.append(label);
  for(const i of r.missed){
   if(r.terms){line(review,r.deck[i].join(" "));continue}if(r.mix!==null){const entry=recallTopics[r.ids[i]];line(review,entry.name+' · '+entry.clues.find(c=>c!==r.deck[i][1]));continue}
   const example=(r.level===4?outside[i]:scenarios[i]).find(x=>x!==r.deck[i][1]);
   line(review,pairs[i].join(' ')+' · '+example);
  }
  more.append(review);
 }
 if(newItems.length)line(more,'Unlocked · '+newItems.join(' · '));
 if(previous)line(more,'Previous best · '+previous.orders+' orders in '+previous.flips+' flips');

 box.append(more);primary.focus({preventScroll:true});
 }
 $('peek').disabled=false;$('peek').textContent='Results';
 $('peek').onclick=showReceipt;
 const target=r.target??r.ids[[...r.missed].sort((a,b)=>gradeOf(r.ids[a])-gradeOf(r.ids[b]))[0]??pick(r.ids.length)],topic=recallTopics[target],answer=r.terms?r.deck[r.ids.indexOf(target)].join(' '):topic.name;
 const halves=r.deck[r.ids.indexOf(target)];
 const starts=target===7?'Increased e… (one word missing)':halves[0]+' …';
 const cue=r.terms?(lamps[target]?.cue===starts?'… '+halves[1]:starts):topic.prompts.find(x=>x!==lamps[target]?.cue&&x!==r.deck[r.ids.indexOf(target)][1])??topic.prompts.find(x=>x!==r.deck[r.ids.indexOf(target)][1]);
 const test=panel('Last ticket · from memory');test.className='recallTest';
 if(r.terms)line(test,'Complete the phrase “'+cue+'” — say or type the whole '+(target<5?'behaviour':'benefit')+'.');
 else line(test,cue.replace(/\.$/,'')+'. '+(target<5?'Which behaviour?':target===5?'Which skill?':'Which benefit?')+' Say it or type the full term.');
 const input=document.createElement('input');input.placeholder='Full phrase';input.autocomplete='off';input.setAttribute('aria-label','Initiative phrase');test.append(input);
 let tried=false;
 const status=line(test,'');status.setAttribute('role','status');
 function reveal(label){
  test.replaceChildren();line(test,label).className='payout';
  line(test,r.terms?answer:answer+' · '+topic.clues[0]+'.');
  if(input.value.trim())line(test,'You wrote “'+input.value.trim()+'”');
  if(!r.terms)line(test,target>5?'What action could lead to that benefit?':'Where else could you do this at school?');
  if(!r.terms&&target>=5)line(test,'Recall a behaviour first try to earn the Passport gold frames.');
  if(gradeOf(target)===2)line(test,'For gold, try a new clue after 24 hours.');
  btn(test,'See results',showReceipt).focus();
 }
 const norm=t=>t.toLowerCase().replace(/[^a-z]+/g,' ').trim();
 const check=btn(test,'Check phrase',()=>{
  if(!norm(input.value))return input.focus();
  if([answer,...(topic.aliases??[])].some(term=>norm(input.value)===norm(term))){if(!tried){
   const earned=glowSign(target,cue);
   if(earned)r.signResult=earned;
   if(target<5){
   if(won)passport=F.award(0,true,['recall']);else{F.data.recall=true;F.save();passport='Gold frames'}
  }}reveal(tried?'✓ Recalled on retry':r.signResult||'✓ Exact phrase first try');accent([67,71,76]);return}
  tried=true;status.textContent='Different wording. Try the full curriculum phrase or compare your idea.';input.focus();
 });
 input.onkeydown=e=>{if(e.key==='Enter')check.click()};
 btn(test,'Compare with the phrase',()=>reveal('Self-check · '+cue));
 btn(test,'Skip to results',showReceipt);test.oncancel=e=>{e.preventDefault();showReceipt()};input.focus();
}
// CEM12-U3-EB-03. A single action can support several outcomes.
// Each row has one possible consequence for each benefit, in syllabus order.
const benefits=['Increased empowerment and recognition','Increased efficiency','To create work opportunities (for example, promotion)'];
const clues=['Who gets credit or more say in decisions?','Where does the team save time or effort?','Is there a chance to take on a new role?'];
const benefitsBank=[
 ['You suggest a separate pickup queue.',
  'Your manager credits your idea and lets you design the queue.',
  'Staff spend less time redirecting customers.',
  'You are invited to apply for a shift leader role.'],
 ['You prepare extra stock before the dinner rush.',
  'The chef thanks you publicly and trusts you to set stock levels.',
  'The team packs more orders in the same time.',
  'You are offered a paid stockroom shift.'],
 ['You help a colleague sort a backlog of orders.',
  'The team praises your judgement and asks you to decide how to share tasks.',
  'The backlog clears with fewer repeated checks.',
  'Your supervisor recommends you for a team leader vacancy.'],
 ['You speak up about confusing order numbers.',
  'Your manager names you as the person behind the change.',
  'Fewer orders need to be remade.',
  'You are invited to interview for a customer service position.'],
 ['You volunteer to train a new starter.',
  'The chef recognises your coaching and lets you choose the training method.',
  'New starters learn the till in fewer shifts.',
  'You are considered for promotion to crew trainer.'],
 ['At a library, you propose a clearer returns system.',
  'The librarian credits you and gives you a say in the layout.',
  'Staff shelve returns in half the time.',
  'You are invited to apply for a weekend library job.'],
 ['At a hotel, you prepare maps before a tour group arrives.',
  'Reception thanks you and asks you to choose what guests need.',
  'The group checks in ten minutes faster.',
  'The hotel offers you a casual guest services role.'],
 ['At a clinic, you help a colleague organise bookings.',
  'Your supervisor praises your idea at the staff meeting.',
  'Staff spend less time fixing double bookings.',
  'You are shortlisted for a senior reception position.'],
 ['At a shop, you raise a concern about unclear labels.',
  'The team acknowledges your idea and lets you choose the new labels.',
  'Staff answer fewer repeat questions about prices.',
  'You are encouraged to apply for a merchandising job.'],
 ['At a gym, you offer to lead a trial induction.',
  'Your manager recognises your work and trusts you to plan sessions.',
  'The team can induct more members per hour.',
  'You are offered an ongoing induction role.']
];
const shifts={recall:'Recall',benefits:'Benefits',transfer:'Beyond the market',guided:'Guided'};
// A ten-ticket cycle covers four phrases, three benefits and three applications.
function dinnerDeck(){
 const ways=shuffled([0,1,2,3,4]),cases=shuffled([0,1,2,3,4]);
 const phrase=i=>({type:'Recall',prompt:pairs[i][0]+' …',ask:'Complete the initiative phrase',answer:pairs[i][1],options:shuffled([i,...shuffled([0,1,2,3,4].filter(n=>n!==i)).slice(0,2)]).map(n=>pairs[n][1]),why:pairs[i].join(' '),i});
 const benefit=i=>{
  const row=benefitsBank[cases[i]];
  return {type:'Benefits',prompt:row[0]+' '+row[i+1],ask:'Which benefit is shown?',answer:benefits[i],options:shuffled(benefits),why:benefits[i],i};
 };
 const apply=i=>{
  const opts=shuffled([i,...shuffled([0,1,2,3,4].filter(n=>n!==i)).slice(0,2)]);
  return {type:'Application',prompt:outside[i][pick(2)],ask:'Which behaviour does this show?',answer:pairs[i].join(' '),options:opts.map(n=>pairs[n].join(' ')),why:definitions[i],i};
 };
 const a=shuffled([0,1,2]);
 return [phrase(ways[0]),benefit(a[0]),apply(ways[4]),phrase(ways[1]),apply(ways[1]),benefit(a[1]),phrase(ways[2]),benefit(a[2]),apply(ways[3]),phrase(ways[3])];
}
function dinnerRush(){
 const practice='./?game=wok-stack';
 const stats=log.dinner??={best:[0,0,0],wins:0,team:log.wokStack?.team??profile.team,pace:1,reputation:0,checks:{}};
 const speeds=[7400,5500,3900],paceNames=['Easy','Standard','Expert'];
 let game,frame,previous;
 const kitchen=$('kitchen');
 $('book').remove();
 const top=document.querySelector('header strong');
 top.insertAdjacentHTML('afterend','<a href="'+practice+'">Practice</a><button id="pause" hidden>Pause</button>');
 kitchen.className='battle';
 kitchen.innerHTML=`<div class="sky"><i></i><h1>Dinner Rush</h1><i></i></div>
 <section class="duel"><article id="home"></article>
 <div id="centre"><div id="seconds">1:30</div><div id="rushLine"></div><strong id="special"></strong><div id="forecast"></div></div>
 <article id="away"></article></section><section id="docket"></section>`;
 const el=id=>$(id);
 function teamCard(side,team){
  el(side).dataset.bar=team;
  el(side).innerHTML=`<div class="bannerArt"></div><h2>${crews[team]}</h2><div class="totals"><span>${side==='home'?'You':'Chef'}</span> <b>0</b> <span class="servedFace"></span></div>
  <div class="cook" data-step="0" aria-hidden="true"><i></i><i></i><i></i><span class="food"></span><span class="iron"></span></div>
  <div class="step"></div><div class="dots"><i></i><i></i><i></i></div>`;
 }
 function tone(notes){
  if(!soundBus||document.hidden)return;
  notes.forEach((note,j)=>marketTone(note+stats.team*2,soundContext.currentTime+.085*j,.27,.095));
 }
 function stage(side,count,label){
  const card=el(side);
  card.querySelector('.cook').dataset.step=count;
  card.querySelector('.step').textContent=label||['Ready to cook','Vegetables in','Noodles in','Sauce · Served!'][count];
  [...card.querySelectorAll('.dots i')].forEach((dot,i)=>dot.classList.toggle('lit',i<count));
 }
 function cast(k){
  const face=document.createElement('span');face.className='diner cast'+k;face.title=guests[k];return face;
 }
 function fillQueue(){
  const g=game;const amount=g.bus?6:4;
  while(g.queue.length<amount){
   const available=[0,1,2,3,4].filter(n=>!g.queue.slice(-3).includes(n));
   const k=available[pick(available.length)];g.queue.push(k);el('rushLine').append(cast(k));
  }
 }
 function paint(){
  const g=game,seconds=Math.ceil(g.left/1000);
  el('seconds').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  kitchen.classList.toggle('encore',g.left<=15000&&!g.ended);
  el('special').textContent=g.ended?'Service closed':g.gold?'★ Golden bowl · 2 points':g.bus?'Tour bus · double tips':g.critic?'Food critic · +2 reputation':'Next customer';
  el('forecast').textContent=g.ended?'Final score':g.read>0?'Reading · clock paused':g.gold?'Final 15 seconds':g.bus?'Bonus ends at 0:30':'First wok ready takes the order';
  if(el('wallet'))el('wallet').textContent='$'+g.cash+' tips · '+g.rep+' rep';
  if(el('combo'))el('combo').textContent=g.streak>=5?'Wok on fire · 2× tips':g.streak+' / 5 streak';
 }
 function setup(){
  cancelAnimationFrame(frame);keys=null;el('pause').hidden=true;
  kitchen.classList.remove('encore');el('rushLine').replaceChildren();
  game={queue:[],left:90000,read:0,points:[0,0],cooks:[0,0],cool:[0,0],deck:[],cash:0,rep:0,streak:0,record:0,correct:0,misses:0,help:1,review:[],active:false};
  fillQueue();paint();
  el('docket').innerHTML=`<div class="welcome"><strong>Race the rival chef</strong>
  <p>Three correct answers serve one bowl. Score the most points in 90 seconds. Each bowl earns one point, doubled in the last 15 seconds. Get five right in a row for double tips.</p>
  <div class="choices"><label>Your stall <select id="barPick"><option>Juniper’s Kitchen</option><option>Lantern Noodles</option></select></label>
  <label>Rival speed <select id="pace"><option>Easy</option><option>Standard</option><option>Expert</option></select></label></div>
  <button id="go">Start Dinner Rush</button><div id="best"></div></div>`;
  const choose=()=>{
   stats.team=el('barPick').selectedIndex;stats.pace=el('pace').selectedIndex;stall=crews[stats.team];
   teamCard('home',stats.team);teamCard('away',1-stats.team);
   stage('home',0);stage('away',0);
   el('best').textContent='Best on '+paceNames[stats.pace]+' · '+stats.best[stats.pace]+' pts   ✦   '+stats.wins+' wins   ✦   '+stats.reputation+' reputation';
  };
  el('barPick').selectedIndex=stats.team;el('pace').selectedIndex=stats.pace;
  el('barPick').onchange=el('pace').onchange=choose;choose();
  el('go').onclick=startService;F.link(el('best'));
 }
 function startService(){
  const g=game;if(g.active)return;
  save();g.active=true;g.next=speeds[stats.pace];g.chefTurns=0;
  el('pause').hidden=false;
  el('docket').innerHTML=`<div id="strip"><span id="combo"></span><b id="category"></b><span id="wallet"></span></div>
  <div id="question" role="status"></div><div id="ask"></div><div id="answers"></div>
  <div id="feedback" aria-live="polite"></div><button id="sticks" title="Remove one incorrect option">🥢 Golden chopsticks · Remove one wrong answer</button>`;
  el('sticks').onclick=assist;
  keys={'1':()=>answer(0),'2':()=>answer(1),'3':()=>answer(2)};
  ticket();previous=performance.now();frame=requestAnimationFrame(tick);tone([60,67,72]);
 }
 function ticket(){
  const g=game;
  if(!g.deck.length)g.deck=dinnerDeck();
  g.q=g.deck.shift();g.used=false;g.failed=false;g.lock=0;
  g.read=g.q.type==='Recall'?0:2200;
  g.critic=g.q.type==='Application'&&!g.criticMet;
  if(g.critic)g.criticMet=true;
  el('category').textContent=g.q.type;
  el('question').textContent=g.q.prompt;el('ask').textContent=g.q.ask;
  el('answers').replaceChildren();
  g.q.options.forEach((o,i)=>{
   const b=btn(el('answers'),'',()=>answer(i));
   const num=document.createElement('kbd');num.textContent=i+1;b.append(num,o);
  });
  el('feedback').textContent=g.critic?'Impress the critic on your first try.':'Choose an answer or press 1, 2 or 3.';
  el('sticks').disabled=!g.help;paint();
 }
 function assist(){
  const g=game;
  if(!g.active||g.paused||g.lock||!g.help)return;
  const options=[...el('answers').children].filter((b,j)=>!b.disabled&&g.q.options[j]!==g.q.answer);
  if(!options.length)return;
  options[pick(options.length)].disabled=true;g.help=0;g.used=true;
  el('sticks').disabled=true;el('feedback').textContent='One wrong answer removed. This counts as assisted practice.';
 }
 function answer(index){
  const g=game;
  if(!g.active||g.paused||g.lock||document.hidden)return;
  advance(performance.now());if(!g.active||g.lock)return;
  const b=el('answers').children[index];if(!b||b.disabled)return;
  const q=g.q;
  if(q.options[index]!==q.answer){
   g.read=0;g.failed=true;g.misses++;g.streak=0;g.lock=1000;g.retry=true;b.disabled=true;
   el('feedback').textContent='One second to regroup · ingredients saved. '+(q.type==='Benefits'?clues[q.i]:definitions[q.i]+'.');
   popAt(b,true);tone([57,51]);paint();return;
  }
  const clean=!g.used&&!g.failed;
  if(clean){
   g.streak++;g.record=Math.max(g.record,g.streak);
   const key=q.type+'-'+q.i;stats.checks[key]=(stats.checks[key]||0)+1;
   if(q.type!=='Benefits')credit(q.i);
  }else g.streak=0;
  g.review.push({q,clean});g.correct++;
  const extra=g.critic&&clean?2:0;g.rep+=extra;
  g.lock=1120;g.retry=false;g.read=0;
  for(const a of el('answers').children)a.disabled=true;
  b.classList.add('right');el('sticks').disabled=true;
  const message=cook(0,b);
  if(clean&&g.streak%3===0)F.effect(el('combo'),'🔥 × '+g.streak,'toss');
  if(!clean)g.recovered=(g.recovered||0)+1;
  if(clean&&g.streak===5){burstAt(el('combo'),22);tone([74,78,81,86])}
  el('feedback').textContent=message+(extra?' · Critic +2 rep':'')+' · '+q.why;
  paint();
 }
 function cook(who,source){
  const side=who?'away':'home',g=game;
  const n=++g.cooks[who];stage(side,n);
  const wok=el(side).querySelector('.cook');
  flight(source||el(side).querySelector('.bannerArt'),wok,n-1);
  if(n<3)popAt(wok,false,270);
  if(!who)sizzle();
  if(n<3){if(!who)tone(n===1?[62,66]:[67,71]);return n===1?'Vegetables added':'Noodles added'}
  g.cooks[who]=0;g.cool[who]=1050;
  const points=g.gold?2:1;
  g.points[who]+=points;
  if(g.points[0]<g.points[1])g.trailed=true;
  el('away').dataset.mood=g.points[1]>g.points[0]?'leading':g.points[1]===g.points[0]?'level':'chasing';
  F.effect(el(who?'away':'home'),(g.gold?'🏆 ':'🍜 ')+(who?'Rival +':'+')+points);
  if(g.gold&&!who)g.goldServes=(g.goldServes||0)+1;const card=el(side);
  card.querySelector('b').textContent=g.points[who];
  const name=guests[g.queue.shift()];
  const person=el('rushLine').firstElementChild,from=person.getBoundingClientRect();
  card.querySelector('.servedFace').replaceChildren(person);fillQueue();
  flight(wok,person,3,400);popAt(card.querySelector('b'),false,430);
  burstAt(person,g.gold?24:12,610);
  if(motionOK())for(const face of el('rushLine').children)face.animate([{transform:'translateX(26px)'},{transform:'none'}],{duration:370,easing:'ease-out'});
  const dest=person.getBoundingClientRect();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const flyer=person.cloneNode(true);flyer.style.cssText='position:fixed;pointer-events:none;z-index:30;left:'+dest.left+'px;top:'+dest.top+'px;width:'+dest.width+'px;height:'+dest.height+'px';document.body.append(flyer);person.animate([{opacity:0},{opacity:1}],{delay:680,duration:60,fill:'backwards'});flyer.animate([{transform:'translate('+(from.left-dest.left)+'px,'+(from.top-dest.top)+'px)'},{transform:'translateY(-12px) scale(1.15)',offset:.8},{transform:'none'}],{duration:720,easing:'ease-out'}).onfinish=()=>flyer.remove();
  }
  if(who){tone([53,57]);return}
  const tip=2*(g.streak>=5?2:1)*(g.bus?2:1);g.cash+=tip;g.rep++;tipJar(tip);
  tone([72,76,79,84]);
  return name+' served! +$'+tip+' · +'+points+' pt';
 }
 function advance(now){
  const g=game;if(!g.active||g.paused)return;
  let dt=Math.max(0,now-previous);previous=now;
  if(g.read){const t=Math.min(dt,g.read);g.read-=t;dt-=t}
  dt=Math.min(dt,g.left);g.left-=dt;
  if(!g.left){finishRush();return}
  const secs=Math.ceil(g.left/1000);
  if(secs<=5&&secs!==g.count){g.count=secs;F.effect(el('seconds'),String(secs));tone([69+5-secs])}
  if(g.left<=15000&&!g.gold){g.gold=true;burstAt(el("seconds"),24);tone([62,69,74,78,81])}
  if(g.left<=45000&&g.left>30000&&!g.bus){g.bus=true;F.effect(el('rushLine'),'🚌 Tour group!','bus');fillQueue();popAt(el('rushLine'));tone([67,71,74])}
  if(g.left<=30000)g.bus=false;
  for(const i of [0,1])if(g.cool[i]>0&&(g.cool[i]-=dt)<=0)stage(i?'away':'home',0);
  g.next-=dt;
  if(g.next<=0){
   g.chefTurns++;
   if(g.chefTurns%7===0){stage('away',g.cooks[1],'Chef missed!');g.next+=1900}
   else{cook(1);g.next+=speeds[stats.pace]*(.9+Math.random()*.2)}
  }
  if(g.lock>0&&(g.lock-=dt)<=0){
   g.lock=0;if(g.retry){g.retry=false;el('feedback').textContent='Try again. Your wok is still hot.'}else ticket();
  }
  const stamp=[Math.ceil(g.left/1000),g.read>0,g.bus,g.gold].join('/');
  if(g.stamp!==stamp){g.stamp=stamp;paint()}
 }
 function tick(now){
  if(!game.active||game.paused)return;
  advance(now);if(game.active)frame=requestAnimationFrame(tick);
 }
 function pause(){
  const g=game;if(!g.active||g.paused)return;
  g.paused=true;cancelAnimationFrame(frame);
  const box=panel('Kitchen paused');F.link(box);line(box,'Both chefs are on break. Your ingredients are safe.');
  box.oncancel=e=>e.preventDefault();
  btn(box,'Resume',()=>{box.close();g.paused=false;previous=performance.now();frame=requestAnimationFrame(tick)});
  btn(box,'End this race',()=>{box.close();finishRush(true)});
 }
 function finishRush(early=false){
  const g=game;if(!g.active)return;
  g.active=false;g.ended=true;keys=null;cancelAnimationFrame(frame);el('pause').hidden=true;paint();
  const [mine,theirs]=g.points,won=!early&&mine>theirs;
  const best=!early&&mine>stats.best[stats.pace];
  if(best)stats.best[stats.pace]=mine;
  if(won){stats.wins++;g.cash+=5;tipJar(5)}
  stats.reputation+=g.rep;save();
  el('docket').replaceChildren();
  const box=panel(early?'Race ended':won?'★ Market Favourite ★':mine===theirs?'A dead heat!':crews[1-stats.team]+' wins');
  box.className='receipt';
  box.oncancel=e=>e.preventDefault();
  line(box,stall+'  '+mine+'  ·  '+theirs+'  '+crews[1-stats.team]).className='final-score';
  if(!early&&mine)F.link(box,F.award(2,won,won?['rival',...(g.trailed?['comeback']:[])]:[]));
  line(box,(won&&g.trailed?'Comeback! · ':'')+(g.goldServes||0)+' golden bowls · '+(g.recovered||0)+' supported orders');
  line(box,'+$'+g.cash+' · +'+g.rep+' reputation').className='payout';
  line(box,(won?'Includes $5 win bonus · ':'')+'Tip jar $'+log.tips+(best?' · New personal best!':''));
  line(box,g.review.filter(x=>x.clean).length+' first try · '+g.review.filter(x=>!x.clean).length+' assisted or corrected · '+g.misses+' misses · Best streak '+g.record);
  btn(box,'Rematch',()=>{box.close();setup();startService()});
  btn(box,'Change speed or stall',()=>{box.close();setup()});
  const replay=detail(box,'Review your initiative practice');
  for(const type of ['Recall','Benefits','Application']){
   const list=g.review.filter(x=>x.q.type===type);
   line(replay,type+' · '+list.filter(x=>x.clean).length+' / '+list.length+' first go without help');
  }
  for(const x of [...g.review.filter(x=>!x.clean),...(!g.lock||g.retry?[{q:g.q}]:[])])line(replay,x.q.prompt+' — '+x.q.answer);
  const link=document.createElement('a');link.href=practice;link.textContent='Untimed practice';box.append(link);
  if(won){lightShow();tone([67,71,74,79,83,86])}
  else if(!early){popAt(box.querySelector('.payout'));tone([60,64,67,72]);if(best)lightShow()}
 }
 el('pause').onclick=pause;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 setup();
}

function stack(){
 castArt();
 const style=document.createElement('link');style.rel='stylesheet';style.href='./wok.css?v=dinner-1';document.head.append(style);
 document.body.dataset.game='Wok Stack';
 document.body.innerHTML=`
 <header><a href="../?experience=night-market&amp;marketReturn=1">‹ Market entrance</a>
 <strong>CAREER EMPIRE</strong><button id="book">My progress</button><button id="market-sound" aria-pressed="false">♫ Sound off</button></header>
 <div class="reflections"></div>
 <main id="kitchen">
 <div class="sky"><i></i><i></i><h1>Wok Stack</h1><i></i><i></i></div>
 <section class="pass">
 <div class="crew-art" id="kcrew"></div>
 <div class="station"><select id="restaurant" aria-label="Your noodle bar"><option>Juniper’s Kitchen</option><option>Lantern Noodles</option></select>
 <div id="served"></div></div>
 <div id="lineup"></div>
 <div class="cash"><b id="earn"></b><small id="bank"></small></div>
 </section>
 <section id="counter">
 <div class="rail"><select id="difficulty" aria-label="Practice mode"><option value="recall">1 · Recall</option><option value="benefits">2 · Benefits</option><option value="transfer">3 · Beyond the market</option><option value="guided">Guided practice</option></select><strong id="ticket"></strong><button id="hint">Hint</button></div>
 <div id="prompt" role="status"></div>
 <div id="explain" aria-live="polite"></div>
 <div id="pans"></div>
 </section>
 <div id="footer">Press 1, 2 or 3 · $2 unaided first try · $1 with help or correction</div>
 </main><dialog id="sheet"></dialog>`;
 if(new URLSearchParams(location.search).get('mode')==='dinner-rush'){
  $('market-sound').onclick=toggleMusic;return dinnerRush();
 }
 $('book').insertAdjacentHTML('beforebegin','<a class="rushLink" href="./?game=wok-stack&amp;mode=dinner-rush">Dinner Rush</a>');
 const stats=log.wokStack??={team:profile.team,guided:[],recall:[],shifts:0,best:0};
 stats.benefits??=[];stats.transfer??=[];
 stats.records??={recall:stats.best,benefits:0,transfer:0};
 let context,scene,targets;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let orders,lanes,people,mode,index,locked,helped,attempts,run,first,results,paid,done;
 $('market-sound').onclick=toggleMusic;
 $('restaurant').selectedIndex=stats.team;
 function team(){
  stats.team=$('restaurant').selectedIndex;stall=crews[stats.team];
  document.body.dataset.stall=stall;document.body.dataset.team=stats.team;save();
 }
 team();$('restaurant').onchange=()=>{team();$('restaurant').blur()};
 $('book').onclick=()=>{
  const box=panel('Wok Stack · Initiative');box.className='journal';
  if(F.has('flare'))line(box,'Copper ladle · unlocked for a three-order streak');
  line(box,'Recipe book · '+['guided','recall','benefits','transfer'].map((m,i)=>F.has('recipe'+m)?['Ginger broth','Jade noodles','Golden laksa','Quay special'][i]:'◇ '+m).join(' / '));
  metrics(box,[[stats.shifts,'Shifts'],[stats.best+'/5','Best recall'],['$'+log.tips,'Tip jar']]);
  line(box,'Best first tries without hints · '+stats.records.benefits+'/5 Benefits · '+stats.records.transfer+'/5 Beyond the market');
  line(box,'Benefits of using initiative in the workplace').className='rank-name';
  benefits.forEach((name,i)=>{
   const d=detail(box,name);
   line(d,'First go · Benefits '+(stats.benefits[i]||0)+' · Beyond the market '+(stats.transfer[i]||0));
   line(d,clues[i]+' '+benefitsBank[0][i+1]);
  });
  line(box,'Ways to show initiative · Guided counts all matches. Recall counts unaided first tries.');
  pairs.forEach((p,i)=>{
   const d=detail(box,p.join(' '));line(d,'Guided '+(stats.guided[i]||0)+' · Recall '+(stats.recall[i]||0));
   line(d,definitions[i]+'. '+scenarios[i][0]+'.');
  });
  btn(box,'Back to my shift',()=>box.close());
 };
 function tune(notes){
  if(soundBus&&!document.hidden)notes.forEach((n,j)=>marketTone(n+stats.team*3,soundContext.currentTime+j*.09,.32,.095));
 }
 function begin(next){
  clearTimeout(clock);mode=next;index=run=first=paid=0;done=false;results=[];
  context=mode==='benefits'||mode==='transfer';
  $('kitchen').dataset.shift=mode;$('kitchen').dataset.pan=stats.shifts>=3?'gold':stats.shifts?'jade':'iron';$('kitchen').classList.toggle('copper',F.has('flare'));
  // Rotate the two extra questions so all three benefits appear every shift.
  targets=shuffled([0,1,2,...shuffled([0,1,2]).slice(0,2)]);
  orders=shuffled([0,1,2,3,4]);people=shuffled([0,1,2,3,4]);
  $('restaurant').disabled=false;$('difficulty').disabled=false;$('difficulty').value=mode;
  $('lineup').replaceChildren();
  for(const k of people){
   const person=document.createElement('span');person.className='diner cast'+k;person.title=guests[k];
   const bowl=document.createElement('i');bowl.className='portion';bowl.setAttribute('aria-hidden','true');person.append(bowl);
   $('lineup').append(person);
  }
  $('footer').textContent='Press 1, 2 or 3 · $2 unaided first try · $1 with help or correction';
  draw();
 }
 function bill(){
  $('earn').textContent='+$'+paid;
  $('bank').textContent='Tip jar $'+log.tips;
  $('served').textContent=index+' / 5 served'+(run>=2?' · '+run+' in a row':'');
 }
 function cues(){
  for(const el of [$('prompt'),...$('pans').children]){
   const i=Number(el.dataset.pair);
   el.style.setProperty('--ink',colours[i]);el.dataset.mark=symbols[i];
  }
 }
 function hint(){
  if(locked||done||helped||mode==='guided')return;
  helped=true;run=0;cues();$('hint').disabled=true;bill();
  $('explain').textContent=context?clues[targets[index]]:'Follow the matching symbol. '+definitions[orders[index]]+'.';
 }
 $('hint').onclick=hint;
 $('difficulty').onchange=()=>{begin($('difficulty').value);$('difficulty').blur()};
 function draw(){
  locked=helped=false;attempts=0;bill();
  const i=context?targets[index]:orders[index],prompt=$('prompt');
  scene=benefitsBank[orders[index]+(mode==='transfer'?5:0)];
  $('ticket').textContent=index===4?'Final order':'Order '+(index+1)+' of 5';
  $('hint').disabled=mode==='guided';
  $('explain').textContent=mode==='guided'?'Complete the phrase. Match the colour and symbol.':'Which ending completes this initiative behaviour?';
  prompt.classList.remove('long');prompt.removeAttribute('data-mark');prompt.style.removeProperty('--ink');prompt.dataset.pair=i;
  prompt.textContent=pairs[i][0]+' …';
  if(context){
   prompt.textContent=scene[0];
   const outcome=document.createElement('span');
   outcome.textContent=mode==='benefits'?scene[i+1]:benefits[i];
   prompt.append(outcome);
   $('explain').textContent=mode==='benefits'?'Which benefit does this outcome show?':'Which possible outcome best shows this benefit?';
  }
  $('pans').replaceChildren();
  lanes=context?shuffled([0,1,2]):shuffled([i,...shuffled(orders.filter(n=>n!==i)).slice(0,2)]);
  lanes.forEach((n,j)=>{
   const pan=btn($('pans'),'',()=>serve(j));pan.dataset.pair=n;
   pan.innerHTML='<span class="cook" aria-hidden="true"><i></i><i></i><i></i><span class="food"></span><span class="iron"></span></span><span class="ending"><kbd>'+(j+1)+'</kbd>'+(mode==='transfer'?scene[n+1]:mode==='benefits'?benefits[n]:pairs[n][1])+'</span>';
  });
  if(mode==='guided')cues();
  keys=Object.fromEntries([1,2,3].map(n=>[n,()=>serve(n-1)]));
  if(index>0&&keyboard)$('pans').children[0].focus({preventScroll:true});
 }
 let keyboard=false;
 function serve(j){
  const pan=$('pans').children[j];
  if(done||locked||$('sheet').open||!pan||pan.disabled)return;
  keyboard=document.activeElement===pan||$('pans').contains(document.activeElement);
  $('difficulty').disabled=true;$('restaurant').disabled=true;
  const i=context?targets[index]:orders[index],n=lanes[j];
  if(i!==n){
   attempts++;run=0;bill();pan.disabled=true;pan.classList.add('miss');
   $('explain').textContent='“'+pairs[n][1]+'” goes with “'+pairs[n][0]+'”. Try again.';
   if(context)$('explain').textContent=mode==='transfer'?'That shows '+benefits[n].replace('To create','a chance to create').toLowerCase()+'. '+clues[i]:clues[i]+' Try again.';
   tune([53,50]);
   if(attempts===2&&mode!=='guided')hint();
   return;
  }
  locked=true;keys=null;$('hint').disabled=true;
  const clean=!helped&&!attempts;
  if(clean){first++;run++}
  if(mode==='guided'||clean)stats[mode][i]=(stats[mode][i]||0)+1;
  const independent=clean&&mode!=='guided',tip=independent?2:1;
  results.push([i,clean,scene,helped,attempts]);if(!context&&independent)credit(i);tipJar(tip);paid+=tip;
  const stamp=' +$'+tip+' · '+(mode==='guided'?'Guided':helped?'With hint':attempts?'Corrected':'First try')+' · ';
  const person=$('lineup').children[index];
  if(independent&&run>=3&&index<4&&!F.data.flare){
   F.data.flare=true;F.save();F.effect($('earn'),'Copper ladle!');
  }person.classList.add('fed');person.title+=' · Served';
  index++;bill();
  F.effect(pan,run>=3?'🔥 '+run+' combo':['🥬','🍜','🫛','🥕','🍄'][i],'toss');
  person.title+=independent?' · Perfect order':' · Thank you';
  if(run===3)F.effect(person,'★ Chef’s special');
  sizzle();flight(pan.querySelector('.cook'),person,3,530);popAt(person,false,940);burstAt(person,run===3?24:10,950);
  pan.classList.add('hot');for(const b of $('pans').children)b.disabled=true;
  if(!context){
  $('prompt').classList.toggle('long',i===1);$('prompt').textContent=pairs[i].join(' ');$('prompt').dataset.mark=symbols[i];$('prompt').style.setProperty('--ink',colours[i]);
  $('explain').textContent=(run===3?'Wok on fire!':guests[people[index-1]]+' served!')+stamp+definitions[i]+'.';
  }else{
   $('explain').textContent=guests[people[index-1]]+' served!'+stamp+(mode==='transfer'?scene[i+1]:benefits[i]);
  }
  tune(run===3?[67,71,74,79,83]:[72,76,79]);
  if(!reduced()){
   const a=$('prompt').getBoundingClientRect(),b=pan.getBoundingClientRect();
   const chip=document.createElement('span');chip.className='ingredient';chip.textContent=['🥬','🍜','🫛','🥕','🍄'][i];chip.style.color=colours[i];
   chip.style.left=a.left+a.width/2-18+'px';chip.style.top=a.bottom-22+'px';document.body.append(chip);
   chip.animate([{transform:'scale(.5)'},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height*.32-a.bottom)+'px) rotate(320deg)',opacity:.1}],{duration:470,easing:'ease-in',fill:'forwards'}).onfinish=()=>chip.remove();
  }
  if(index===5){
   done=true;stats.shifts++;
   const recipe=['Ginger broth','Jade noodles','Golden laksa','Quay special'][['guided','recall','benefits','transfer'].indexOf(mode)];
   const fresh=!F.has('recipe'+mode);F.data['recipe'+mode]=true;
   if(mode==='transfer'&&first===5)F.data.transfer=true;
   if(F.has('transfer')&&F.has('dish'))F.data.signature=true;
   if(F.has('signature')&&F.has('festival')&&F.has('pin'))F.data.journey=true;
   F.save();stats.festival=F.has('transfer')?'Beyond the market complete':'Practice saved';
   stats.dish=(fresh?'Recipe unlocked · ':'Served · ')+recipe;
   $('kitchen').dataset.pan=stats.shifts>=3?'gold':'jade';if(mode==='recall')stats.best=Math.max(stats.best,first);
   if(mode!=='guided')stats.records[mode]=Math.max(stats.records[mode],first);
   paid+=5;tipJar(5);bill();
   $('ticket').textContent='5 / 5 · Service complete';
   $('footer').textContent='All five served · $5 completion bonus!';
   clock=setTimeout(receipt,context?2600:1850);
  }else clock=setTimeout(draw,context?2700:1900);
 }
 function receipt(){
  if($('sheet').open){$('sheet').addEventListener('close',receipt,{once:true});return}
  const box=panel('Service complete!');box.className='receipt';
  F.link(box,stats.festival);line(box,stats.dish+' · '+(stats.shifts>=3?'Gold wok':'Jade wok · gold at 3 shifts'));
  box.append($('lineup').cloneNode(true));box.lastChild.removeAttribute('id');box.lastChild.className='winners';
  line(box,'5 served · $'+paid+' earned').className='payout';
  line(box,'$'+(paid-5)+' in tips + $5 bonus · $'+log.tips+' in your jar');
  line(box,mode==='guided'?first+' of 5 first go with clues. Try recall without the colours.':first+' of 5 first go without hints · Best '+stats.records[mode]+'/5');
  const restart=m=>{box.close();begin(m)};
  line(box,results.filter(x=>x[4]).length+' corrected · '+results.filter(x=>x[3]).length+' used a hint (may overlap)');
  const queue=shuffled([...new Set(results.filter(x=>!x[1]||mode==='guided').map(x=>x[0]))]);
  function retry(){
   const i=queue.shift(),p=panel('Fresh order · no hints');p.className='receipt';
   const names=context?benefits:pairs.map(x=>x.join(' '));
   line(p,context?['The principal thanks you for your idea and lets you plan the next event.','The crew sets up twice as many chairs in the same time.','You are invited to interview for a paid sound technician role.'][i]:outside[i][1]);
   const feedback=line(p,'Which '+(context?'benefit':'behaviour')+' fits?');feedback.setAttribute('role','status');
   const opts=shuffled([i,...shuffled(names.map((_,k)=>k).filter(k=>k!==i)).slice(0,2)]);
   const buttons=opts.map(k=>btn(p,names[k],()=>{
    if(i!==k){feedback.textContent=context?clues[i]:definitions[i]+'. Try again.';buttons[opts.indexOf(k)].disabled=true;return}
    buttons.forEach(b=>b.remove());feedback.textContent='✓ '+names[i];tune([72,76,79]);
    btn(p,queue.length?'Next order':'Results',queue.length?retry:()=>{p.close();receipt()}).focus();
   }));
  }
  if(queue.length)btn(box,'Retry with new examples · '+queue.length,retry);
  else if(mode==='transfer')btn(box,'Explain it in Counter Rush',()=>location.assign('./?game=counter-rush'));
  const next={guided:'recall',recall:'benefits',benefits:'transfer',transfer:'recall'}[mode];
  btn(box,(mode==='transfer'?'Back to ':'Next · ')+shifts[next],()=>restart(next));
  btn(box,'Play again',()=>restart(mode));
  if(mode==='recall')btn(box,'Guided practice',()=>restart('guided'));
  if(context)line(box,'Initiative can lead to several benefits. A promotion is possible, never guaranteed.');
  const review=detail(box,context?'Review the five outcomes':'Review the five behaviours');
  for(const [i,clean,row] of results)line(review,(clean?'✓ ':'Revisit · ')+(context?row[0]+' '+row[i+1]+' — '+benefits[i]:pairs[i].join(' ')+' — '+scenarios[i][1]+'.'));
  const exit=document.createElement('a');exit.href=document.querySelector('header a').href;exit.textContent='Market entrance';box.append(exit);
  tune([64,67,71,76,79,83,88]);lightShow();
  $('footer').replaceChildren();btn($('footer'),'View results',receipt);
 }
 const requestedShift=new URLSearchParams(location.search).get('shift');
 begin(['benefits','transfer'].includes(requestedShift)?requestedShift:'recall');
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
    if(name!==target){popAt(ship,true);accent([55,48]);ship.disabled=true;streak=0;msg.textContent='That was an assigned task. Try another drone.';return}
    burstAt(ship,streak%3===2?26:12);accent(streak%3===2?[69,74,79,86]:[74,81],.055);celebratePair(i);board.classList.remove('hit');void board.offsetWidth;board.classList.add('hit');streak++;score+=10;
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
function counterService(){
 document.body.dataset.game='Recipe';document.title='Counter Rush · Career Empire';
 document.body.innerHTML='<header><a href="../?experience=night-market&amp;marketReturn=1">‹ Market entrance</a><button id="market-sound" aria-pressed="false">♫ Sound off</button></header><section id="pass"><div class="bowl" aria-hidden="true">🍜</div><div><small>JUNIPER’S KITCHEN　 /　 EXPLAIN</small><h1>Counter Rush</h1></div><strong id="lit"></strong></section><article id="slip" tabindex="-1"></article><footer id="reward"></footer>';
 $('market-sound').onclick=toggleMusic;tipJar(0);
 const cases=[
 [1,'Dinner rush','Drivers keep joining the order queue. Juniper wants fewer interruptions.','I suggest a separate pickup sign.','Drivers can find their bags without asking the cashier.','I offer to take the closing shift.','The cashier can serve more customers in the same time.','Taking another shift leaves the two queues mixed.'],
 [0,'Festival crew','New starters get lost. The supervisor wants staff ideas to be recognised.','I sketch a site map and offer it at briefing.','The supervisor sees how my map helps new starters find their posts.','I follow the usual tour route.','The supervisor credits my idea and gives me a say in planning induction.','Following the tour gives the supervisor no new idea to recognise.'],
 [2,'Bike workshop','A trainee wants a chance to work in bookings. The mechanic handles every call.','I ask to help with bookings under supervision.','The manager sees me record appointments accurately.','I take over the booking system without asking.','I could be offered a regular bookings shift.','Taking over without approval risks double bookings. A new role is never guaranteed.']
 ];
 const slip=$('slip'),add=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;slip.append(el);return el};
 let n=0,paid=0,miss=false,first=0,order=[],tiles,reviewList=[];
 const specials=[
 ['Props keep going missing between rehearsals. Explain how showing initiative could benefit the backstage crew.','I suggest a labelled return shelf. Everyone can see where props belong, so the crew spends less time searching and rehearsals can start on time.','school production'],
 ['A sports club keeps losing track of borrowed equipment. Explain how your idea could help.', 'I suggest a sign-out sheet. Volunteers can see who borrowed each kit, so they spend less time tracking it down.','sports club'],
 ['Helpers at a food drive repeatedly open boxes to find tins. What could you suggest and why?', 'I offer to label boxes by food type. Helpers can pick out tins without opening every box, so they can pack more parcels.','food drive']
 ];
 const special=()=>specials[(Number(F.data.shifts)||0)%3];
 const bell=document.querySelector('#pass .bowl');bell.textContent='🛎️';
 function bench(step){
  const row=add('div','');row.className='prepBench';
  ['🥣 Benefit','🥬 Action','🍜 Change','🛎️ Serve'].forEach((label,i)=>{
   const cell=document.createElement('span');cell.textContent=label;cell.className=i<step?'ready':'';row.append(cell)
  });return row
 }
 function ticket(){bell.onclick=null;bell.style.cursor='';
  slip.replaceChildren();$('lit').textContent='🏮'.repeat(n)+' ◇'.repeat(3-n);
  add('small',n===3?'OFF THE MENU　 /　 NO TILES':'ORDER 0'+(n+1)+'　 /　 03　 ·　 TAKE YOUR TIME');
  add('h2',n===3?'Your turn · '+special()[2]:cases[n][1]);
  add('p',n===3?special()[0]:cases[n][2]);
  slip.focus({preventScroll:true});
 }
 function note(){const p=add('p','');p.setAttribute('role','status');return p}
 function choose(){
  ticket();bench(0);add('b','Which benefit best fits the goal?');
  const row=add('div','');row.className='choices';const feedback=note();
  shuffled([0,1,2]).forEach(i=>btn(row,benefits[i],e=>{
   if(i!==cases[n][0]){miss=true;e.currentTarget.disabled=true;feedback.textContent=['That would give someone credit or influence.','That would save time or effort.','That would open a new role.'][i]+' Look at the goal again.';return}
   tiles=shuffled([3,4,5]);build();F.effect(bell,'🥣 Broth ready','toss');
  }));
 }
 function build(){
  ticket();let prep=bench(1);const c=cases[n];add('b',benefits[c[0]]+' · Pick an action, then what it changes.');
  const row=add('div','');row.className='choices';
  const selected=add('p','');selected.setAttribute('aria-live','polite');const check=btn(slip,'Check order',()=>{
   if(order.join()==='3,4'){outcome();return}
   miss=true;feedback.textContent=order.includes(5)?c[7]:'Start with what you do. What changes because of it?';order=[];refresh();
  });check.className='stamp';
  const undo=btn(slip,'Undo',()=>{order.pop();refresh()});const feedback=note();
  tiles.forEach(i=>btn(row,c[i],()=>{order.push(i);refresh();F.effect(prep,order.length===1?'🥬':'🍜','toss');accent([60+order.length*5]);if(order.length===2)check.focus()}));
  function refresh(){[...prep.children].forEach((el,k)=>el.classList.toggle('ready',k<=order.length));[...row.children].forEach((b,j)=>b.disabled=order.includes(tiles[j])||order.length===2);selected.textContent='1　'+(c[order[0]]||'Action')+'　→　2　'+(c[order[1]]||'What changes');check.disabled=order.length!==2;undo.disabled=!order.length}
  refresh();
 }
 function outcome(){
  ticket();const last=n===3,c=cases[n];
  if(!last){bench(3);F.effect(bell,'🍜 Plate up','toss')}if(!last)add('b',c[3]+' '+c[4]);
  const label=add('label',last?'Give your whole explanation from memory.':'Finish in your own words. What difference could this make?');label.htmlFor='draft';
  const draft=add('textarea','');draft.id='draft';draft.rows=2;draft.maxLength=500;draft.placeholder='Private practice · nothing you type is saved';
  const compare=btn(slip,'Compare with an example',()=>reveal(false));compare.disabled=true;draft.oninput=()=>compare.disabled=!draft.value.trim();
  const spoken=btn(slip,'I answered aloud or on paper',()=>reveal(false));
  const model=btn(slip,'Show me how',()=>reveal(true));
  function reveal(help){
   compare.remove();spoken.remove();model.remove();if(!draft.value.trim())draft.remove();else draft.readOnly=true;
   add('p',last?special()[1]:c[6]);
   add('b',last?'Check your reasoning. Did you link an action to what changed and why it helped?':'Did your ending explain '+benefits[c[0]].toLowerCase().replace('to create','how to create')+' here?');
   if(!help){
    const serveButton=btn(slip,'Yes · I made the link · 🛎 Ring bell',()=>serve(false));serveButton.className='stamp';
    bell.style.cursor='pointer';bell.onclick=()=>{if(serveButton.isConnected)serveButton.click()};
   }
   btn(slip,help?'Practise this one again':'Revise my explanation',()=>{miss=true;const text=draft.value;outcome();$('draft').value=text;$('draft').dispatchEvent(new Event('input'));$('draft').focus()});
   btn(slip,'Keep this for practice',()=>serve(true));
  }
 }
 function serve(review){
  const clean=!review&&!miss;if(!clean&&n<3)reviewList.push(n);
  if(n===3){
   bell.onclick=null;bell.style.cursor='';if(clean)F.data.dish=true;
   F.data.shifts=(Number(F.data.shifts)||0)+1;
   const earned=F.award(4,clean);
   slip.replaceChildren();F.link(slip,earned);F.effect(bell,'🛎️ Service complete','toss');accent([67,74,79,86]);add('small','SHIFT RECEIPT　 /　 PRACTICE ONLY');add('h2','Three orders served · +$'+paid);
   add('p',first+' of 3 built first try with tiles · '+(3-first)+' for review. Your writing is self-checked.');
   if(reviewList.length){
    const details=add('details','');const summary=document.createElement('summary');summary.textContent='Revisit your orders · '+reviewList.length;details.append(summary);
    for(const k of reviewList){const c=cases[k],p=document.createElement('p');p.textContent=c[1]+' · '+benefits[c[0]]+' — '+c[3]+' '+c[4]+' '+c[6];details.append(p)}
   }
   add('b',clean?'You reported making the link without a model.':'Try a fresh explanation without a model next time.');
   add('p','Next lesson, without notes, explain how a worker at a busy library could show initiative and why that would help. Ask a partner to identify the link.');
   btn(slip,'New shift',()=>{n=paid=first=0;miss=false;reviewList=[];choose()});const notes=add('a','Initiative notes');notes.href='../initiative-field-guide.html';
   const link=add('a','Practise benefits in Wok Catch →');link.href='./?game=wok-stack&shift=benefits';slip.focus();return;
  }
  F.effect(bell,['🍜 Pickup ready','🥟 Crew ready','🍲 Bookings open'][n],'toss');
  if(clean)first++;const tip=clean?2:1;paid+=tip;tipJar(tip);n++;order=[];miss=false;
  if(n===3)outcome();else choose();
  const status=document.createElement('div');status.textContent=['Drivers found pickup','New starters found their posts','The manager saw the booking'][n-1]+' · +$'+tip+(clean?' · First try with tiles':' · Practice order');status.className='servedOrder';slip.prepend(status);burstAt($('lit'));accent([67,72,76,79]);
 }
 choose();
}
document.addEventListener('keydown',e=>{if(!document.querySelector('dialog.festivalBook')&&keys?.[e.key]&&!(document.body.dataset.game==='Wok Stack'&&(e.repeat||e.target.tagName==='SELECT'||$('sheet').open))){e.preventDefault();keys[e.key]()}});
tipJar(0);
// Keep the original five behaviour medals and their application checks independent.
const recallTopics=[
 ...pairs.map((pair,id)=>({name:pair.join(' '),clues:[definitions[id],...scenarios[id]],prompts:outside[id]})),
 {name:'Initiative',clues:['Act on a need without being told','See a need and take a useful step','Spot a problem and act within your role'],prompts:['Name the skill: a worker notices a problem and acts without waiting for instructions.','Name the overall skill: a volunteer sees what needs doing and takes a safe first step.']},
 {name:benefits[0],clues:['Credit and a say in decisions','Praised and trusted to plan shifts','Your idea earns you more say'],prompts:[benefitsBank[5][1],benefitsBank[1][1]]},
 {name:benefits[1],clues:['Same work in less time','More orders with the same crew and time','Less wasted effort per order'],prompts:[benefitsBank[5][2],benefitsBank[1][2]]},
 {name:'To create work opportunities',clues:['An interview for a new role','A chance of promotion','An offer of paid work'],prompts:[benefitsBank[5][3],benefitsBank[1][3]],aliases:['Creating work opportunities','Create work opportunities','To create work opportunities',benefits[2]]}
];
const mixes=['Examples','Benefits with clues','Initiative','5 behaviours','3 benefits'];
const signOrder=[5,0,1,2,3,4,6,7,8];
const signIcons=['◆','↗','✦','♥','↑','☀','★','◷','⚑'];
const signGrades=['Unlit','Bronze','Silver','Gold'];
const lamps=profile.recallSigns??={};
const gradeOf=id=>lamps[id]?.grade??(id<5&&profile.practice[id]>0?1:0);
const dayGap=86400000;
function boardSelection(mix,target){
 if(mix===3)return {ids:[0,1,2,3,4],deck:pairs};
 if(mix===4)return {ids:[6,7,8],deck:[['Increased empowerment','and recognition'],['Increased','efficiency'],['To create','work opportunities']]};
 const previous=profile.lastClues??{};
 const sample=ids=>shuffled(ids).sort((a,b)=>(a===target?-1:b===target?1:0)||Number(previous[a]!=null)-Number(previous[b]!=null)||gradeOf(a)-gradeOf(b));
 const actions=sample([0,1,2,3,4]),results=sample([6,7,8]);
 const ids=mix===1?[...results,...actions.slice(0,2)]:mix===2?[5,...actions.slice(0,4)]:[5,...actions.slice(0,2),...results.slice(0,2)];
 const latest={};
 const deck=ids.map(id=>{
  const topic=recallTopics[id];
  const choices=topic.clues.filter(c=>c!==previous[id]);
  latest[id]=choices[pick(choices.length)];
  return [topic.name,latest[id]];
 });
 profile.lastClues=latest;
 return {ids,deck};
}
function glowSign(id,cue){
 const old=gradeOf(id);
 if(!cue&&old)return;
 const previous=lamps[id];
 let grade=Math.max(1,old);
 if(cue&&grade<2)grade=2;
 else if(cue&&grade===2&&Date.now()-previous.at>=dayGap&&cue!==previous.cue)grade=3;
 if(grade===old)return;
 lamps[id]={grade,at:Date.now(),cue};
 save();drawSigns();
 const icon=$('lights').children[signOrder.indexOf(id)];
 if(motionOK())icon.animate([{transform:'scale(.8)'},{transform:'scale(1.55)',boxShadow:'0 0 17px gold'},{transform:'scale(1)'}],{duration:640});
 return signGrades[grade]+' · '+recallTopics[id].name;
}
function drawSigns(){
 const strip=$('lights');strip.replaceChildren();
 let count=0;
 for(const id of signOrder){
  const g=gradeOf(id),icon=document.createElement('span');
  icon.dataset.lit=g;icon.textContent=signIcons[id];icon.title=recallTopics[id].name+' · '+signGrades[g];
  strip.append(icon);if(g)count++;
 }
 $('lightCount').textContent='Signs '+count+'/9';
 $('myLights').setAttribute('aria-label','Recall signs · '+count+' of 9 lit. Choose a topic');
}
function playMix(mix,target){
 const launch=()=>{$('sheet').close();begin(mix>=3?0:1,false,false,mix,target)};
 if(!round.started||round.ended)return launch();
 const box=panel('Start a fresh board?');
 line(box,'Your tips and signs stay. This race will end.');
 btn(box,'Keep playing',()=>box.close());btn(box,'Start fresh',launch);
}
function recallBoard(){
 const box=panel('Light the nine signs');box.className='lightPanel';
 const close=btn(box,'×',()=>box.close());close.className='closeLights';close.setAttribute('aria-label','Close signs');
 line(box,'Choose a sign for a fresh board and a final ticket on that topic.');
 const grid=document.createElement('div');grid.className='signGrid';box.append(grid);
 for(const id of signOrder){
  const b=btn(grid,'',()=>playMix(id===5?0:id>5?4:3,id));
  b.dataset.lit=gradeOf(id);
  for(const [tag,text] of [['i',signIcons[id]],['strong',recallTopics[id].name],['small',signGrades[gradeOf(id)]+'  ›']]){
   const el=document.createElement(tag);el.textContent=text;b.append(el);
  }
 }
 line(box,'Bronze · Match a pair. Silver · Type the term first try. Gold · Recall it first try from a different clue after 24 hours. Signs never expire.');
 btn(box,'Examples',()=>playMix(0));btn(box,'Back',()=>{$('sheet').close()});
}
function recallControls(){
 const bar=document.createElement('section');bar.id='recallBar';bar.setAttribute('aria-label','Practice decks');
 bar.innerHTML='<button id="myLights"><span id="lights" aria-hidden="true"></span><b id="lightCount"></b></button>';
 document.querySelector('.arena').before(bar);
 $('myLights').onclick=recallBoard;
 for(const i of [3,4,0]){const label=mixes[i];
  const b=btn(bar,label,()=>playMix(i));b.dataset.mix=i;
 }
 drawSigns();
}
function pairMoment(a,b,chef){
 const r=round;
 const goal=$(chef?'chef-queue':'your-queue').lastElementChild;
 if(!motionOK())return;
 const center=el=>{const q=el.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]};
 const [x,y]=center(a),[u,v]=center(b);
 for(const [node,dir] of [[a,1],[b,-1]]){
  node.animate([{transform:'scale(.96)'},{offset:.4,transform:'translate('+dir*(u-x)*.09+'px,'+dir*(v-y)*.09+'px) scale(1.03)',filter:'brightness(1.35)',boxShadow:'0 0 24px #ffe36f'},{transform:'none'}],{duration:480});
 }
 flight(a,goal,0,60);flight(b,goal,1,110);
 if(!chef&&r.streak>=2)flight(b,goal,2,210);
}

const routes=['concentration','wok-stack','market-invaders','counter-rush'];
start(Math.max(0,routes.indexOf(new URLSearchParams(location.search).get('game'))));

const mast=document.querySelector('header strong');
if(mast)mast.textContent='Night Markets';
if(!document.querySelector('.battle'))F.link(document.querySelector('header'));
