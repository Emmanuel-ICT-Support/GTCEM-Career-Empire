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
function start(i){if(i===0)return memory();if(i===1)return stack();reset();document.body.dataset.game=games[i];document.body.dataset.stall=stall;openingBalance=log.tips||0;active=i;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles';$('title').textContent=games[i];$('intro').textContent=rules[i];const label=document.createElement('label');label.textContent='Your stall ';const select=document.createElement('select');for(const name of ["Juniper’s Kitchen",'Lantern Noodles'])select.add(new Option(name,name,false,name===stall));select.onchange=()=>{stall=select.value;document.body.dataset.stall=stall;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles'};label.append(select);if(i!==0)ctl.append(label);
 const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='My arcade practice';details.append(summary);details.ontoggle=()=>{if(details.open){details.replaceChildren(summary);pairs.forEach((p,i)=>{const line=document.createElement('p');line.textContent=p.join(' ')+' · '+(log['phrase'+i]||0)+' correct matches';details.append(line)})}};ctl.append(details);
 [memory,stack,invaders,rush][i]()}
function benefitLink(parent){
 const link=document.createElement('a');link.href='./?game=wok-stack&shift=benefits';link.textContent='Practise benefits in Wok Stack';parent.append(link);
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
 const melody=profile.encore?[67,71,74,0,72,71,67,0,64,67,69,72,71,0,67,0]:juniper?[62,0,69,66,0,64,69,0,71,69,0,66,64,0,62,0]:[60,67,0,70,67,0,63,0,65,0,68,67,63,0,60,0];
 const time=soundContext.currentTime+.02,pitch=melody[beat%16];
 if(pitch)marketTone(pitch,time,.36,.07,juniper?'sine':'triangle');
 if(beat%4===0)marketTone((juniper?38:36)+(beat%16>=8?5:0),time,.75,.08);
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
 round.customers=shuffled([0,1,2,3,4]);
 $('waiting').replaceChildren();
 for(const k of round.customers){
  const seat=document.createElement('div');seat.className='seat';
  const guest=document.createElement('span');guest.className='diner cast'+k;
  guest.title=guests[k];guest.setAttribute('role','img');guest.setAttribute('aria-label',guest.title+' waiting');
  seat.append(guest);$('waiting').append(seat);
 }
 document.body.classList.remove('decider');
 for(const id of ['your-queue','chef-queue'])$(id).replaceChildren();
 $('visitor').textContent=visitors[round.guest].join('  ');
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
 const box=panel('Initiative progress');
 hero(box,ranks[standing()][1]);rankTrack(box);
 line(box,'Select a behaviour for a workplace example.').className='hint';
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
 <aside id="stall-scene"><div class="crew-art"><span class="reaction"></span></div><h2></h2><strong id="ours"></strong><div id="your-queue" class="queue"></div><span id="fame"></span><small id="next-rank"></small><div id="fans"></div><div id="signs"></div><button id="skills">Initiative progress</button><p id="cheer"></p><div id="till"></div></aside>
 <section class="table"><div class="score"><button id="choose">Stall & level</button><div class="race"><strong id="mode"></strong><div id="waiting" aria-label="Customers waiting"></div></div><button id="peek">🥢 Peek</button></div>
 <div id="call" role="status"></div><div id="deck"></div><div id="trail"></div><button id="visitor"></button></section>
 <aside id="opponent"><div class="crew-art"><span class="reaction"></span></div><h2></h2><strong id="theirs"></strong><div id="chef-queue" class="queue"></div><p id="taunt"></p><div id="streak"></div></aside>
 </section></main><dialog id="sheet"></dialog>`;
 $('market-sound').onclick=toggleMusic;
 $('choose').onclick=menu;
 $('skills').onclick=reputationPage;
 $('records').onclick=showRecords;
 $('sheet').onclose=()=>{if(round&&!round.ended)round.last=performance.now()};
 $('sheet').oncancel=e=>{if(!round)e.preventDefault()};
 document.addEventListener('visibilitychange',()=>{if(round)round.last=performance.now()});
 setInterval(tick,200);
 begin(0,false,false);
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
  line(records,levels[index]+(key.endsWith('-race')?'':' · Original board')+(rush==='true'?' · Rush':'')+(daily==='true'?' · Daily':'')+' · Best '+record.orders+' orders in '+record.flips+' flips');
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
 line(box,'First to three customers wins. Serve two yourself to unlock the next shift. Head chef also needs one first-try check on your own order. Your tips stay in your jar.');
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
 round={level,rush,daily,deck,exposed:new Set(),checks:0,seen:new Set(),memory:[],taken:new Set(),missed:new Set(),first:null,
  chef:false,locked:false,ended:false,orders:0,other:0,flips:0,earned:0,streak:0,peek:true,seconds:75,last:performance.now(),started:false};
 welcomeCrowd();
 round.cards=shuffled(Array.from({length:12},(_,n)=>n)).map((id,index)=>{
  const card=btn($('deck'),'',()=>play(index));card.className='gate';
  card.setAttribute('aria-label','Reveal gate '+(index+1));
  return {id,card};
 });
 $('cheer').textContent=level===3?'Match, then tell initiative from assigned work.':'A match keeps your turn.';
 $('taunt').textContent='I remember the cards you show me!';
 $('call').textContent=level===0?'Match two halves of a phrase. Miss and the chef plays.':level===1?'Match each behaviour to its meaning.':'Match each behaviour to an action.';
 $('peek').onclick=peek;
 score();
}
function score(){
 const r=round;
 $('ours').textContent='YOU   '+r.orders+' / 3';
 $('theirs').textContent='CHEF   '+r.other+' / 3';
 const tied=!r.ended&&r.orders===2&&r.other===2;
 document.body.classList.toggle('decider',tied);
 $('mode').textContent=r.ended?'Final score':tied?'Last customer · Next pair wins':(r.daily?'Daily · ':'')+levels[r.level]+' · First to 3';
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
 if(id<10&&!round.exposed.has(id>>1)){
  round.exposed.add(id>>1);profile.encounters[id>>1]++;save();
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
 r.memory=[...r.memory.filter(k=>k!==n),n].slice(-([3,4,5,6,7][r.level]));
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
  const retry=!chef&&r.guest===4&&!r.guestUsed;
  if(retry){r.guestUsed=true;$('call').textContent='Your regular gives you another try!'}
  later(()=>{hide(other);hide(n);nextTurn(retry?false:!chef)},r.level?2200:1450);return;
 }
 const i=id>>1;
 r.taken.add(n);r.taken.add(other);
 for(const position of [other,n]){
  const card=r.cards[position].card;card.classList.add('served');card.style.setProperty('--pair',colours[i]);
  card.dataset.owner=chef?'Chef':'You';card.textContent=symbols[i]+' '+card.textContent;enamel(card,i,chef?1-profile.team:profile.team);
 }
 $('call').textContent=r.deck[i].join(r.level?' · ':' ');
 if(chef){
  r.other++;$('taunt').textContent=r.other===3?'Good game!':r.level<2||r.chain?'Your turn. Can you catch me?':'I’ve got another go!';
  r.missed.add(i);
 }else{
  r.orders++;r.streak++;r.missed.delete(i);
  const perfect=fresh&&r.fresh;
  r.baseTip=Math.min(3,r.streak)+(perfect?1:0)+(r.mystery?2:0);
  if(r.mystery)unlock('Mystery order');r.mystery=false;
  const reward=rewardVisitor(perfect);
  const amount=r.baseTip+reward.cash;
  profile.practice[i]++;profile.stars+=reward.stars;r.reputation+=reward.stars;profile.streak=Math.max(profile.streak,r.streak);
  if(perfect)unlock('Perfect pair');
  if(r.streak===3){if(soundBus)[72,76,79,84].forEach((pitch,j)=>marketTone(pitch,soundContext.currentTime+j*.1,.35,.1));unlock('Wok on fire');document.body.classList.add('fire')}
  $('cheer').textContent=(r.streak===3?'Wok on fire! ':perfect?'Perfect pair! ':'Order served! ')+'+$'+amount;
  awardSign(i,r.level>=2?2:1);paintStall();
  r.earned+=amount;credit(i);tipJar(amount);celebrateGates(i,false);
 }
 const side=chef?$('opponent'):$('stall-scene');
 side.classList.remove('crew-cheer');void side.offsetWidth;side.classList.add('crew-cheer');
 if(soundBus&&!chef){
  marketTone(88,soundContext.currentTime+.21,.28,.075);
  marketTone(95,soundContext.currentTime+.27,.22,.048);
 }
 serveCustomer(chef);
 score();
 later(()=>{
  document.body.classList.remove('fire');
  const resume=()=>{
   if(r.orders===3||r.other===3){endRound(false);return}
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
 const won=r.orders>=3,complete=!timedOut;
 const qualified=complete&&r.orders>=2&&(r.level<3||r.checks>0);
 const advanced=qualified&&r.level===profile.level&&r.level<4;
 for(let i=0;i<5;i++)if(!r.taken.has(r.cards.findIndex(c=>c.id===2*i)))r.missed.add(i);
 const key=[r.level,r.rush,r.daily,'race'].join('-');
 const previous=profile.records[key];
 const best=won&&complete&&(!previous||r.orders>previous.orders||r.orders===previous.orders&&r.flips<previous.flips);
 if(best)profile.records[key]={orders:r.orders,flips:r.flips};
 const priorTier=standing();
 if(complete)profile.visits++;
 if(won&&r.guest===6){unlock('Golden crown');$('visitor').textContent='👑 Golden crown collected!'}
 if(won){profile.wins++;unlock('Market Favourite');document.body.classList.add('favourite')}
 if(advanced)profile.level++;
 if(qualified)unlock(levels[r.level]);
 if(won&&!r.other)unlock('Clean sweep');
 const dailyBonus=qualified&&r.daily&&profile.day!==today()?3:0;
 if(dailyBonus)profile.day=today();
 const bonus=(won?5:0)+dailyBonus;
 paintStall();
 r.earned+=bonus;tipJar(bonus);score();if(won)celebrateGates(0,true);
 $('call').textContent=won?'★ Market Favourite ★':timedOut?'Rush hour finished':'The chef takes this round';
 $('taunt').textContent=won?'You won them over!':timedOut?'Time’s up. Fancy another shift?':'Good game! Ready for a rematch?';
 const summary=$('call').textContent;
 const unlocks=['Gold trim and Quay deck','Extra crew and Territory deck','Lucky gold lanterns'];
 const newItems=[5,15,30].flatMap((cost,index)=>profile.stars>=cost&&profile.stars-r.reputation<cost?[unlocks[index]]:[]);
 function showReceipt(){
 const box=panel(summary);
 box.className='receipt';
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
 line(box,(bonus?'Includes $'+bonus+' bonus · ':'')+r.flips+' flips'+(best?' · New personal best!':''));
 if(advanced)line(box,'Unlocked · '+levels[r.level+1]);
 else if(!qualified)line(box,timedOut?'Try an untimed shift to practise.':r.orders<2?'Serve two customers yourself to complete this level.':'Get one check right first go on your own order to complete this level.');
 if(qualified&&r.level<4&&profile.level>r.level)btn(box,'Next · '+levels[r.level+1],()=>{box.close();begin(r.level+1,false,false)});
 btn(box,'Rematch',()=>{box.close();begin(r.level,r.rush,r.daily)});
 btn(box,'See board',()=>box.close());
 btn(box,'Choose shift',menu);benefitLink(box);
 if(standing()>priorTier)line(box,'New title · '+ranks[standing()][1]+' · '+ranks[standing()][2]);
 if(r.newGuest)line(box,'Collected · '+r.newGuest);
 line(box,'You matched '+r.orders+' of 5 behaviours'+(r.level>=3?' · '+r.checks+' first-try checks on your orders':''));
 btn(box,'Initiative progress',()=>reputationPage(showReceipt));
 if(r.missed.size){
  const review=document.createElement('details');
  const label=document.createElement('summary');label.textContent='Review '+r.missed.size+' with fresh examples';review.append(label);
  for(const i of r.missed){
   const example=(r.level===4?outside[i]:scenarios[i]).find(x=>x!==r.deck[i][1]);
   line(review,pairs[i].join(' ')+' · '+example);
  }
  box.append(review);
 }
 if(newItems.length)line(box,'Unlocked · '+newItems.join(' · '));
 if(previous)line(box,'Previous best · '+previous.orders+' orders in '+previous.flips+' flips');

 }
 $('peek').disabled=false;$('peek').textContent='Results';
 $('peek').onclick=showReceipt;showReceipt();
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
function stack(){
 castArt();
 const style=document.createElement('link');style.rel='stylesheet';style.href='./wok.css?v=bowls-1';document.head.append(style);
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
 <div id="footer">Choose a wok or press 1, 2 or 3.</div>
 </main><dialog id="sheet"></dialog>`;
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
  $('kitchen').dataset.shift=mode;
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
  $('footer').textContent='Choose a wok or press 1, 2 or 3.';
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
   if(context)$('explain').textContent=mode==='transfer'?'That shows '+benefits[n].replace('To create','a chance to create').toLowerCase()+'. Try again.':clues[i]+' Try again.';
   tune([53,50]);
   if(attempts===2&&mode!=='guided')hint();
   return;
  }
  locked=true;keys=null;$('hint').disabled=true;
  const clean=!helped&&!attempts;
  if(clean){first++;run++}
  if(mode==='guided'||clean)stats[mode][i]=(stats[mode][i]||0)+1;
  results.push([i,clean,scene]);if(!context)credit(i);tipJar(1);paid++;
  const person=$('lineup').children[index];person.classList.add('fed');person.title+=' · Served';
  index++;bill();
  pan.classList.add('hot');for(const b of $('pans').children)b.disabled=true;
  if(!context){
  $('prompt').classList.toggle('long',i===1);$('prompt').textContent=pairs[i].join(' ');$('prompt').dataset.mark=symbols[i];$('prompt').style.setProperty('--ink',colours[i]);
  $('explain').textContent=(run===3?'Wok on fire!':guests[people[index-1]]+' served!')+'  +$1 · '+definitions[i]+'.';
  }else{
   $('explain').textContent=guests[people[index-1]]+' served! +$1 · '+(mode==='transfer'?scene[i+1]:benefits[i]);
  }
  tune(run===3?[67,71,74,79,83]:[72,76,79]);
  if(!reduced()){
   const a=$('prompt').getBoundingClientRect(),b=pan.getBoundingClientRect();
   const chip=document.createElement('span');chip.className='ingredient';chip.textContent=symbols[i];chip.style.color=colours[i];
   chip.style.left=a.left+a.width/2-18+'px';chip.style.top=a.bottom-22+'px';document.body.append(chip);
   chip.animate([{transform:'scale(.5)'},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height*.32-a.bottom)+'px) rotate(320deg)',opacity:.1}],{duration:470,easing:'ease-in',fill:'forwards'}).onfinish=()=>chip.remove();
  }
  if(index===5){
   done=true;stats.shifts++;if(mode==='recall')stats.best=Math.max(stats.best,first);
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
  line(box,stall+' · '+shifts[mode]);
  box.append($('lineup').cloneNode(true));box.lastChild.removeAttribute('id');box.lastChild.className='winners';
  line(box,'5 served · $'+paid+' earned').className='payout';
  line(box,'$5 in tips + $5 bonus · $'+log.tips+' in your jar');
  line(box,mode==='guided'?first+' of 5 first go with clues. Try recall without the colours.':first+' of 5 first go without hints · Best '+stats.records[mode]+'/5');
  const restart=m=>{box.close();begin(m)};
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
 begin(new URLSearchParams(location.search).get('shift')==='benefits'?'benefits':'recall');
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
document.addEventListener('keydown',e=>{if(keys?.[e.key]&&!(document.body.dataset.game==='Wok Stack'&&(e.repeat||e.target.tagName==='SELECT'||$('sheet').open))){e.preventDefault();keys[e.key]()}});
tipJar(0);
const routes=['concentration','wok-stack','market-invaders','counter-rush'];
start(Math.max(0,routes.indexOf(new URLSearchParams(location.search).get('game'))));
