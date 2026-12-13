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
function start(i){reset();document.body.dataset.game=games[i];document.body.dataset.stall=stall;openingBalance=log.tips||0;active=i;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles';$('title').textContent=games[i];$('intro').textContent=rules[i];const label=document.createElement('label');label.textContent='Your stall ';const select=document.createElement('select');for(const name of ["Juniper’s Kitchen",'Lantern Noodles'])select.add(new Option(name,name,false,name===stall));select.onchange=()=>{stall=select.value;document.body.dataset.stall=stall;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles'};label.append(select);if(i!==0)ctl.append(label);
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
 $('reward').textContent=tier+' · Arcade tip jar $'+log.tips+(log.tips<10?' · Gilded awning at $10':log.tips<30?' · Lantern canopy at $30':'');
}
function celebratePair(i){
 credit(i);
 tipJar(1);
 msg.textContent=symbols[i]+' '+pairs[i].join(' ')+' · +$1 arcade tip';
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  msg.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:360});
 }
}
let exampleDeck=false;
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
function memory(){
 const deck=exampleDeck?pairs.map((parts,i)=>[parts.join(' '),actions[i][pick(actions[i].length)]]):pairs;
 const bestKey=exampleDeck?'marketFindExampleBest':'marketFindPhraseBest';
 $('intro').textContent=exampleDeck?'Match each behaviour with an action at the stalls. Each pair earns $1, plus $5 for the full board.':rules[0];
 document.body.dataset.encore='';
 const scene=$('stall-scene');scene.hidden=false;$('market-sound').onclick=toggleMusic;
 function selectStall(name){
  stall=name;document.body.dataset.stall=name;$('stall-name').textContent=name;
  $('choose-juniper').setAttribute('aria-pressed',String(name==='Juniper’s Kitchen'));
  $('choose-lantern').setAttribute('aria-pressed',String(name==='Lantern Noodles'));
 }
 $('choose-juniper').onclick=()=>selectStall('Juniper’s Kitchen');
 $('choose-lantern').onclick=()=>selectStall('Lantern Noodles');
 selectStall(stall);
 $('crew-line').textContent='Two picture cards are market finds. They stay face up and have no partner.';
 function cheer(text){
  $('crew-line').textContent=text;scene.classList.remove('crew-cheer');void scene.offsetWidth;scene.classList.add('crew-cheer');
 }
 const cards=shuffled(Array.from({length:12},(_,i)=>i));
 let first=null,locked=false,flips=0,matched=0;
 const lanterns=document.createElement('div');
 lanterns.className='lantern-string';
 lanterns.setAttribute('aria-hidden','true');
 const lights=pairs.map((_,i)=>{
  const light=document.createElement('span');light.style.setProperty('--glow',colours[i]);
  lanterns.append(light);return light;
 });
 const score=document.createElement('strong');
 const updateScore=()=>{score.textContent=matched+' / 5 pairs   ·   '+flips+' flips'+(log[bestKey]?'   ·   Best '+log[bestKey]:'')};
 updateScore();bar.append(lanterns,score);
 grid(5);
 for(const id of cards){
  const i=id>>1;
  const b=btn(board,'',()=>{
   if(locked||b.disabled)return;
   if(id>=10){
    flips++;updateScore();b.disabled=true;
    const name=id===10?'Noodle bowl':'Territory tile';
    b.className='card market-find '+(id===10?'noodle-find':'tile-find');
    const caption=document.createElement('span');caption.textContent=name;b.replaceChildren(caption);
    b.setAttribute('aria-label',name+' · no partner');
    if(first){first.b.disabled=false;first.b.className='card';first.b.textContent='';first.b.setAttribute('aria-label',first.b.dataset.gate);first=null}
    msg.textContent=name+' uncovered · no partner';cheer('Keep looking. You can rule this spot out now.');return;
   }
   b.disabled=true;b.className='card open';b.textContent=deck[i][id%2];b.setAttribute('aria-label',b.textContent);
   flips++;updateScore();
   if(!first){first={id,b};return}
   const last=first;first=null;
   if((last.id>>1)===i){
    for(const card of [last.b,b]){
     card.className='card paired';tint(card,i);
     card.textContent=symbols[i]+' '+card.textContent;
    }
    celebratePair(i);
    msg.replaceChildren();
    const phrase=document.createElement('strong');phrase.className='joined-phrase';
    deck[i].forEach((part,index)=>{
     const half=document.createElement('span');half.textContent=part;
     if(index)phrase.append(exampleDeck?' — ':' ');
     phrase.append(half);
    });
    const coin=document.createElement('b');coin.className='earned-coin';coin.textContent='+$1';
    msg.append(phrase,' ',coin);
    lights[i].classList.add('lit');matched++;updateScore();celebrateGates(i,false);
    cheer(['✦ First lantern lit!','✦ Two pairs on the board!','✦ Three down. You’ve got this!','✦ One pair left!','✦ Five lanterns for our crew!'][matched-1]);
    if(matched===5){
     log[bestKey]=Math.min(flips,log[bestKey]||Infinity);save();
     locked=true;for(const gate of board.children)gate.disabled=true;clock=setTimeout(()=>{
     document.body.dataset.encore='lit';
     finish('All five pairs matched · '+flips+' flips · Personal best '+log[bestKey],5,true);
     bar.append(lanterns);celebrateGates(i,true);
     const review=document.createElement('details'),label=document.createElement('summary');
     label.textContent='See these five behaviours at the stalls';review.append(label);
     pairs.forEach((phrase,n)=>{
      const row=document.createElement('p');const term=document.createElement('strong');
      term.textContent=symbols[n]+' '+phrase.join(' ');row.append(term,' — '+actions[n][0]+'.');review.append(row);
     });
     const replay=ctl.querySelector('button');replay.textContent='Beat my best';
     btn(ctl,exampleDeck?'Play phrase halves':'Try workplace examples',()=>{exampleDeck=!exampleDeck;start(0)});
     ctl.append(review);
     },2000);
    }
    return;
   }
   locked=true;
   clock=setTimeout(()=>{
    for(const card of [last.b,b]){card.disabled=false;card.textContent='';card.className='card';card.setAttribute('aria-label',card.dataset.gate)}
    locked=false;
   },exampleDeck?2000:1400);
  });
  b.dataset.gate='Reveal gate '+board.children.length;b.setAttribute('aria-label',b.dataset.gate);b.className='card';
 }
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
