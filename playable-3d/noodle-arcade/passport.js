(()=>{
 const base=new URL('.',document.currentScript.src);
 const routes=['?game=concentration','?game=wok-stack','?game=wok-stack&mode=dinner-rush','defend-the-quay/','?game=counter-rush','../../modules/archon-careers/hosted/'];
 const games=[
 ['Concentration','Win three pairs','Recall a full phrase first try','rivalry-gate.jpg'],
 ['Wok Stack','Serve five customers','Get five first tries beyond the market','market-online-18.jpg'],
 ['Dinner Rush','Serve a bowl and finish','Outscore the rival kitchen','noodle-rivalry-hd-poster.jpg'],
 ['Market Invaders','Awaken the dragon','Leave every decoy untouched',''],
 ['Counter Rush','Finish a four-ticket shift','Self-check a fresh answer without a model','market-critic.jpg'],
 ['Careers Archon','Finish a match or three solo verdicts','Win a match or ace all solo verdicts','archon-gameplay-poster.jpg']
 ];
 const goals={souvenir:['🏮','Quay lantern','Earn your first stamp'],pin:['✦','Initiative pin','Show five behaviours at Juniper’s and collect pay'],recall:['◉','Gold frames','Recall the full phrase first try in Concentration'],rival:['🏆','Rivalry cup','Beat the chef, win Dinner Rush or win Archon'],dragon:['🐉','Dragon print','Awaken the dragon'],signature:['🎨','Sunset colours','Get five first tries in Beyond the market and self-check a fresh Counter Rush answer without a model'],festival:['🎆','Festival legend','Stamp all six games'],comeback:['↗','Comeback','Win after falling behind'],judge:['⚖','Market critic','Make three first-try solo calls or adjudicate a match'],journey:['★','Initiative honour','Earn the pin, signature colours and six stamps']};
 let host;
 try{host=window.frameElement?.marketPassport}catch{}
 let store=host?.storage,volatile=false;
 try{store??=sessionStorage}catch{volatile=true}
 const key='ce.festival.1',today=new Date().toLocaleDateString('en-CA',{timeZone:'Australia/Perth'});
 let data={};
 try{data=JSON.parse(store.getItem(key))||{}}catch{volatile=true}
 if(typeof data!=='object'||Array.isArray(data))data={};
 const has=k=>data[k]===true;
 function save(){try{store.setItem(key,JSON.stringify(data))}catch{volatile=true}}
 function badge(k){if(Object.hasOwn(goals,k)&&!has(k)){data[k]=true;return goals[k][1]}}
 function progress(){
  if(has('journey'))return 'Initiative honour';
  if(has('festival'))return 'Market legend';
  return ['Street cart','Lantern cart','Noodle van','Quay kitchen','Waterfront restaurant','Festival host'][count()]
 }
 const daily=Math.floor((Date.now()+8*3600000)/86400000)%6;
 const count=()=>games.filter((_,i)=>has('g'+i)).length;
 function award(i,star=false,items=[]){
  const earned=[];
  if(!Number.isInteger(i)||i<0||i>=games.length)return '';
  if(!has('g'+i))earned.push(games[i][0]+' stamp');
  data['g'+i]=true;document.querySelectorAll('header button.passportLink').forEach(el=>el.textContent='Passport '+count()+'/6');
  if(star&&!has('s'+i)){data['s'+i]=true;earned.push('Gold star')}
  if(i===daily&&data.day!==today){data.day=today;earned.push('Daily lantern')}
  for(const k of ['souvenir',...items])if(goals[k])earned.push(badge(k));
  if(has('transfer')&&has('dish'))earned.push(badge('signature'));
  if(count()===6)earned.push(badge('festival'));
  if(has('festival')&&has('pin')&&has('signature'))earned.push(badge('journey'));
  save();return earned.filter(Boolean).join(' · ')||(has('s'+i)?'★ Gold retained':games[i][2])
 }
 function link(root,msg=''){
  if(!root)return;
  const b=document.createElement('button');b.type='button';b.className='passportLink';
  b.textContent=(msg?msg+'  ·  ':'')+(host?.fromLobby?'Back to ':'')+'Passport '+count()+'/6';
  b.onclick=()=>open();root.append(b);return b
 }
 function go(i){if(host?.fromLobby)return host.close();if(i===5&&host?.archon)return host.archon();location.assign(new URL(routes[i],base))}
 function open(hub=false){if(host?.fromLobby)return host.close();
  const d=document.createElement('dialog');d.className='festivalBook';d.setAttribute('aria-label','Night Markets Passport');
  document.body.append(d);
  d.innerHTML='<div class="fpTop"><div><small>ELIZABETH QUAY　 /　 INITIATIVE</small><h1>Night Markets Passport</h1></div><button type="button">Back</button></div><div class="fpTrack"></div><div class="fpGrid"></div><div class="fpFoot"><button>My rewards</button><button>Challenge a friend</button><small></small></div><section hidden></section>';
  const q=s=>d.querySelector(s),buttons=d.querySelectorAll('button');
  const leave=()=>{if(hub){if(host)return host.close();location.assign(new URL('../?experience=night-market&marketReturn=1',base))}else d.close()};
  buttons[0].onclick=leave;d.oncancel=e=>{e.preventDefault();leave()};d.onclose=()=>d.remove();
  q('.fpTrack').textContent=progress()+'    •    '+count()+'/6 stamps    •    '+(data.day===today?'Daily lantern earned':'Today’s challenge · '+games[daily][0]);
  const grid=q('.fpGrid'),panel=q('section');
  games.forEach(([name,task,bonus,img],i)=>{
   const b=document.createElement('button');b.className='fpGame';b.dataset.won=has('g'+i);
   b.style.backgroundImage='linear-gradient(0deg,#041b27 3%,#041b27bb 40%,#041b2705 93%),url("'+new URL(img?'../../modules/archon-careers/hosted/art/'+img:'defend-the-quay/dragon.webp',base)+'")';
   const mark=document.createElement('i');mark.setAttribute('aria-hidden','true');mark.textContent=has('s'+i)?'★':has('g'+i)?'✓':('0'+(i+1));
   const label=document.createElement('strong');label.textContent=name;
   b.setAttribute('aria-label',name+' · '+(has('s'+i)?'Gold earned · Replay':has('g'+i)?'Stamped · '+bonus:task));
   b.append(mark,label,document.createTextNode(has('s'+i)?'Gold earned · Replay':has('g'+i)?bonus:task));b.onclick=()=>go(i);grid.append(b)
  });
  q('.fpFoot small').textContent=volatile?'Temporary practice':host?.persistent?'Saved for this profile on this device':'This session only';
  function toggle(n){
   const show=panel.hidden||panel.dataset.view!==n;
   panel.dataset.view=n;panel.hidden=!show;grid.hidden=show;panel.replaceChildren();
   buttons[1].textContent=show&&n==='book'?'View games':'My rewards';buttons[2].textContent=show&&n==='friend'?'View games':'Challenge a friend';
   if(!show)return;
   if(n==='book'){
    for(const [id,[icon,name,hint]] of Object.entries(goals)){
     const p=document.createElement('p');p.className=has(id)?'got':'';
     p.textContent=icon+' '+name+' · '+(has(id)?'Collected':hint);panel.append(p)
    }
    const note=document.createElement('small');note.textContent='Use earned frames and colours in Dress ups once Juniper’s shift unlocks it. Stamps are practice, never marks.';panel.append(note);
    if(has('dragon')&&host){const b=document.createElement('button');b.textContent=data.display?'Take print down':'Hang print at Home Base';b.onclick=()=>{data.display=!data.display;save();d.classList.toggle('decorated',data.display);b.textContent=data.display?'Take print down':'Hang print at Home Base'};panel.append(b)}
   }else{
    const p=document.createElement('p');p.textContent='Play '+games[daily][0]+' on your own devices. Compare one choice each. Swap roles and try this without the screen.';panel.append(p);
    const task=document.createElement('p');task.textContent=['The school concert queue is blocking a door.','The library returns trolley is overflowing.','New volunteers keep getting lost at sports day.'][Math.floor(Date.now()/86400000)%3]+' What could you start safely? What would change for someone else?';panel.append(task);
    const b=document.createElement('button');b.textContent='Start today’s challenge';b.onclick=()=>go(daily);panel.append(b)
   }
  }
  buttons[1].onclick=()=>toggle('book');buttons[2].onclick=()=>toggle('friend');
  d.classList.toggle('decorated',!!data.display);d.showModal()
 }
 function effect(el,label,style=''){
  if(!el)return;
  const rect=el.getBoundingClientRect(),tag=document.createElement('span');tag.className='fpBurst '+style;tag.setAttribute('aria-hidden','true');tag.textContent=label;
  tag.style.left=Math.max(65,Math.min(innerWidth-65,rect.x+rect.width/2))+'px';tag.style.top=Math.max(60,rect.y+rect.height*.4)+'px';
  (el.closest('dialog')||document.body).append(tag);setTimeout(()=>tag.remove(),1350)
 }
 document.addEventListener('click',e=>{
  if(host&&e.target.closest('a[href*="initiative-field-guide"]')){
   const a=e.target.closest('a');a.target='_blank';a.rel='noopener'
  }
  if(host&&e.target.closest('a[href*="marketReturn"]')){e.preventDefault();host.close()}},true);
 window.festival={link,award,open,effect,data,has,save,store,host,go};
 if(host?.pin){badge('pin');if(has('festival')&&has('signature'))badge('journey');save()}
})();
