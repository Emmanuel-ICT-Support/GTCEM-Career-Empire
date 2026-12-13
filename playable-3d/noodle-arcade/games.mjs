const pairs=[['Being','proactive'],['Identifying ways to improve','current work practices'],['Vocalising','your opinions'],['Helping','fellow workers'],['Seeking','more responsibilities']];
const games=['Concentration','Wok Stack'];
const rules=['Flip two gates to complete a phrase. Each pair earns $1 in arcade tips. Light all five for a $5 bonus.','Drop the crate above the wok that completes its phrase. Match the colour and symbol. Take your time.'];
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
function menu(){location.assign('../?marketReturn=1')}
function start(i){reset();active=i;rival=stall==='Lantern Noodles'?'Juniper’s Kitchen':'Lantern Noodles';$('title').textContent=games[i];$('intro').textContent=rules[i];const label=document.createElement('label');label.textContent='Your stall ';const select=document.createElement('select');for(const name of ["Juniper’s Kitchen",'Lantern Noodles'])select.add(new Option(name,name,false,name===stall));select.onchange=()=>stall=select.value;label.append(select);ctl.append(label);
 const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='My arcade practice';details.append(summary);details.ontoggle=()=>{if(details.open){details.replaceChildren(summary);pairs.forEach((p,i)=>{const line=document.createElement('p');line.textContent=p.join(' ')+' · '+(log['phrase'+i]||0)+' correct matches';details.append(line)})}};ctl.append(details);
 btn(ctl,'Market entrance',menu);[memory,stack][i]()}
function finish(result){reset();$('intro').textContent=stall+' · Round complete';msg.textContent=result;btn(ctl,'Play again',()=>start(active));btn(ctl,'Market entrance',menu)}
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
function memory(){
 const cards=shuffled(Array.from({length:10},(_,i)=>i));
 let first=null,locked=false,flips=0,matched=0;
 grid(5);
 for(const id of cards){
  const i=id>>1;
  const b=btn(board,'',()=>{
   if(locked||b.disabled)return;
   b.disabled=true;b.className='card open';b.textContent=pairs[i][id%2];b.setAttribute('aria-label',b.textContent);
   bar.textContent=++flips+' flips';
   if(!first){first={id,b};return}
   const last=first;first=null;
   if((last.id>>1)===i){
    for(const card of [last.b,b]){
     card.className='card paired';tint(card,i);
     card.textContent=symbols[i]+' '+card.textContent;
    }
    celebratePair(i);
    if(++matched===5){
     tipJar(5);log.bestFlips=Math.min(flips,log.bestFlips||Infinity);save();
     bar.textContent='🏮 Five lanterns lit · +$5 full-board bonus';
     msg.textContent+=' · '+flips+' flips · Personal best '+log.bestFlips;
     btn(ctl,'Shuffle and play again',()=>start(0));
    }
    return;
   }
   locked=true;
   clock=setTimeout(()=>{
    for(const card of [last.b,b]){card.disabled=false;card.textContent='';card.className='card';card.setAttribute('aria-label',card.dataset.gate)}
    locked=false;
   },1000);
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
   tipJar(5);bar.textContent='Five orders served · +$5 full-service bonus';
   btn(ctl,'Play another shift',()=>start(1));return;
  }
  clock=setTimeout(draw,1250);
 }
 function draw(){
  locked=false;board.replaceChildren();grid(3);
  const i=orders[round];
  lanes=shuffled([i,...shuffled(orders.filter(n=>n!==i)).slice(0,2)]);
  bar.textContent='Order '+(round+1)+' of 5';
  const crate=document.createElement('div');crate.className='order';crate.textContent=symbols[i]+' '+pairs[i][0];tint(crate,i);board.append(crate);
  for(const [column,n] of lanes.entries()){
   const wok=btn(board,symbols[n]+' '+pairs[n][1],()=>serve(column));wok.className='wok';tint(wok,n);
   wok.style.gridColumn=String(column+1);
  }
  keys={'1':()=>serve(0),'2':()=>serve(1),'3':()=>serve(2)};
 }
 draw();
}
document.addEventListener('keydown',e=>{if(keys?.[e.key]){e.preventDefault();keys[e.key]()}});
tipJar(0);
start(new URLSearchParams(location.search).get('game')==='wok-stack'?1:0);
