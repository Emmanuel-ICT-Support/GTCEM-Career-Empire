const pairs=[['Being','proactive'],['Identifying ways to improve','current work practices'],['Vocalising','your opinions'],['Helping','fellow workers'],['Seeking','more responsibilities']];
const examples=['Restock before the rush','Suggest a faster packing layout','Voice a concern at briefing','Help Sam pack a backlog','Ask to lead the next shift'];
const routine=['Complete the assigned count','Follow the usual recipe','Pack the listed order','Fill the assigned holder','Take the scheduled break'];
const games=['Concentration','Wok Stack'];
const rules=['Flip two gates to complete an initiative phrase. Match all five in the fewest flips.','Move a falling pair of crates. Rotate to swap their positions or turn them upright. Join two halves horizontally or vertically to clear them. Fill the awning and the round ends.','Fire on the action that fits the initiative phrase. A miss costs a lantern. Three hits in a row earn a wok blast bonus.','Ring the bell for the behaviour shown. Your rival claims the order after eight seconds. Three quick wins earn double points.'];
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
function memory(){const cards=shuffled(Array.from({length:10},(_,i)=>i));let first=null,locked=false,flips=0,matched=0;grid(5);for(const id of cards){const b=btn(board,'',()=>{if(locked||b.disabled)return;b.disabled=true;b.className='card open';b.textContent=pairs[id>>1][id%2];b.setAttribute('aria-label',b.textContent);bar.textContent=++flips+' flips';if(!first){first={id,b};return}const last=first;first=null;if(last.id>>1===id>>1){credit(id>>1);last.b.className=b.className='card paired';msg.textContent='🏮 '+pairs[id>>1].join(' ');if(++matched===5){log.bestFlips=Math.min(flips,log.bestFlips||Infinity);save();finish('Five lanterns lit! '+flips+' flips · Personal best '+log.bestFlips)}return}locked=true;clock=setTimeout(()=>{for(const c of [last.b,b]){c.disabled=false;c.textContent='';c.className='card';c.setAttribute('aria-label',c.dataset.gate)}locked=false},1000)});b.dataset.gate='Reveal gate '+board.children.length;b.setAttribute('aria-label',b.dataset.gate);b.className='card'}}
function stack(){const rows=7,w=3,land=Array(rows*w).fill(null);let piece,next,clears=0,x,y,dir;
 const offsets=[[1,0],[0,1],[-1,0],[0,-1]],make=()=>[2*pick(5),2*pick(5)+1];next=make();
 function positions(a=x,b=y,d=dir){const [dx,dy]=offsets[d];return [[a,b],[a+dx,b+dy]]}
 function fits(a,b,d){return positions(a,b,d).every(([c,r])=>c>=0&&c<w&&r>=0&&r<rows&&land[r*w+c]===null)}
 function spawn(){piece=next;next=make();x=0;y=0;dir=0;return fits(x,y,dir)}
 function draw(){board.replaceChildren();const cells=positions().map(([c,r])=>r*w+c);land.forEach((v,i)=>{const t=document.createElement('div'),j=cells.indexOf(i);if(j>=0)v=piece[j];t.className='cell '+(j>=0?'fall':v!==null?'crate':'');t.textContent=v===null?'':pairs[v>>1][v%2];board.append(t)});bar.textContent='Pairs cleared '+clears+' · Next: '+next.map(v=>pairs[v>>1][v%2]).join(' / ')}
 function settle(){for(;;){let hit=false;for(let i=0;i<land.length;i++){if(land[i]===null)continue;for(const j of [i%w<w-1?i+1:-1,i+w]){if(land[j]===(land[i]^1)){credit(land[i]>>1);msg.textContent='🏮 '+pairs[land[i]>>1].join(' ');land[i]=land[j]=null;clears++;hit=true;break}}}if(!hit)break;for(let c=0;c<w;c++){const vals=land.filter((v,i)=>i%w===c&&v!==null);for(let r=rows-1;r>=0;r--)land[r*w+c]=vals.pop()??null}}}
 function step(){if(fits(x,y+1,dir))y++;else{positions().forEach(([c,r],i)=>land[r*w+c]=piece[i]);settle();if(!spawn()){finish('Stack reached the awning · '+clears+' pairs cleared');return}}draw()}
 function move(dx,rot){const d=(dir+rot)%4;if(fits(x+dx,y,d)){x+=dx;dir=d;draw()}}
 grid(w);spawn();draw();keys={ArrowLeft:()=>move(-1,0),ArrowRight:()=>move(1,0),ArrowUp:()=>move(0,1),ArrowDown:step};for(const [k,name] of Object.entries({ArrowLeft:'←',ArrowUp:'Rotate',ArrowRight:'→',ArrowDown:'Drop one'}))btn(ctl,name,keys[k]);clock=setInterval(()=>{if(!document.hidden)step()},1800)}
document.addEventListener('keydown',e=>{if(keys?.[e.key]){e.preventDefault();keys[e.key]()}});start(new URLSearchParams(location.search).get('game')==='wok-stack'?1:0);
