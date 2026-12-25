(()=>{
 const base=new URL('.',document.currentScript.src);
 const routes=['?game=concentration','wok-catch.html','?game=wok-stack&mode=dinner-rush','defend-the-quay/','?game=counter-rush','../../modules/archon-careers/hosted/'];
 const games=[
 ['Concentration','Win a round','Win and recall a behaviour first try','rivalry-gate.jpg'],
 ['Wok Catch','Silver in the first three rounds','Gold in the first three rounds','cherry-glaze.png'],
 ['Dinner Rush','Serve a bowl and finish','Outscore the rival kitchen','noodle-rivalry-hd-poster.jpg'],
 ['Market Invaders','Awaken the dragon','Leave every decoy untouched',''],
 ['Counter Rush','Finish a four-ticket shift','Self-check without a model','market-critic.jpg'],
 ['Careers Archon','Finish a match or three solo verdicts','Win or ace 3 solo verdicts','market-online-18.jpg']
 ];
 const goals={souvenir:['🏮','Quay lantern','Earn your first stamp'],pin:['✦','Initiative pin','Show five behaviours at Juniper’s and collect pay'],recall:['◉','Gold frames','Recall a behaviour first try in Concentration'],rival:['🏆','Rivalry cup','Beat the chef, win Dinner Rush or win Archon'],dragon:['🐉','Dragon print','Awaken the dragon'],signature:['🎨','Sunset colours','Get five first tries in Beyond the market and self-check a fresh Counter Rush answer without a model'],festival:['🎆','Festival legend','Stamp all six games'],comeback:['↗','Comeback','Win after falling behind'],judge:['⚖','Market critic','Make three first-try solo calls or adjudicate a match'],journey:['★','Initiative honour','Earn the pin, signature colours and six stamps']};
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
 const main=[0,1,5],stamps=()=>main.filter(i=>has('g'+i)).length;
 const daily=main[Math.floor((Date.now()+8*3600000)/86400000)%main.length];
 const count=()=>games.filter((_,i)=>has('g'+i)).length;
 function award(i,star=false,items=[]){
  const earned=[];
  if(!Number.isInteger(i)||i<0||i>=games.length)return '';
  if(!has('g'+i))earned.push(games[i][0]+' stamp');
  data['g'+i]=true;document.querySelectorAll('header button.passportLink').forEach(el=>el.textContent='Passport '+stamps()+'/3');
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
  b.textContent=(msg?msg+'  ·  ':'')+(host?.fromLobby?'Back to ':'')+'Passport '+stamps()+'/3';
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
  const track=q('.fpTrack'),meter=document.createElement('progress');
  meter.max=main.length;meter.value=stamps();meter.setAttribute('aria-label','Available games stamped');
  track.append(stamps()+' of 3 available games stamped',meter);
  const grid=q('.fpGrid'),panel=q('section');
  const extra=document.createElement('details');
  extra.innerHTML='<summary>Extra games &amp; medal rules</summary>';

  const outcomes={0:'Recall a full initiative phrase from memory.',1:'Spot initiative and tell actions from benefits.',5:'Choose a response and defend it with evidence.'};
  const connect=document.createElement('button');
  connect.className='fpGame connect';connect.disabled=true;
  connect.innerHTML='<strong>Connect</strong><span>In development</span><span class="fpGoal">Explain how an action led to a benefit.</span>';
  for(const i of main){
   const rule=document.createElement('p');
   rule.textContent=games[i][0]+' · Stamp — '+games[i][1]+'. Gold — '+games[i][2]+'.';extra.append(rule)
  }
  games.forEach(([name,,,img],i)=>{
   const b=document.createElement('button');b.className='fpGame';b.dataset.won=has('g'+i);
   if(i!==1&&main.includes(i))b.style.backgroundImage='linear-gradient(0deg,#041b27 3%,#041b27c9 45%,#041b2705 93%),url("'+new URL('../../modules/archon-careers/hosted/art/'+img,base)+'")';
   if(i===1){
    b.style.backgroundImage='url("'+new URL(img,base)+'"),radial-gradient(ellipse at top,#86444a,#0b2131 75%)';
    b.classList.add('wokCard')
   }
   if(!main.includes(i)){b.className='extraGame';b.textContent=name+(has('g'+i)?' ✓':'');b.onclick=()=>go(i);extra.append(b);return}
   if(i===5)grid.append(connect);
   const stamped=has('g'+i),star=has('s'+i);
   const status=document.createElement('span');status.className='fpStatus';
   for(const [earned,text] of [[stamped,'Stamp'],[star,'Gold']]){
    const item=document.createElement('span');item.dataset.earned=earned;
    item.textContent=(earned?(text==='Stamp'?'✓ ':'★ '):'○ ')+text;status.append(item)
   }
   const label=document.createElement('strong');label.textContent=name;

   const goal=document.createElement('span');goal.className='fpGoal';

   goal.textContent=outcomes[i];
   b.setAttribute('aria-label',name+' · '+outcomes[i]+(star?' Gold earned':stamped?' Stamped':' Play'));
   b.append(label,status,goal);
   b.onclick=()=>go(i);grid.append(b)
  });
  q('.fpFoot').before(extra);
  q('.fpFoot small').textContent=volatile?'Temporary practice':host?.persistent?'Saved for this profile on this device':'This session only';
  function toggle(n){
   const show=panel.hidden||panel.dataset.view!==n;
   panel.dataset.view=n;panel.hidden=!show;grid.hidden=show;extra.hidden=show;panel.replaceChildren();panel.className='';
   buttons[1].textContent=show&&n==='book'?'View games':'My rewards';buttons[2].textContent=show&&n==='friend'?'View games':'Challenge a friend';
   if(!show)return;
   if(n==='book'){
    panel.className='fpRewards';
    const tally=document.createElement('strong');
    tally.textContent=Object.keys(goals).filter(has).length+' / '+Object.keys(goals).length+' rewards · Choose a grey tile to play';
    if(Object.keys(goals).every(has))tally.textContent='All rewards earned!';
    panel.append(tally);
    const missing=games.findIndex((_,i)=>!has('g'+i));
    const signature=has('transfer')?4:'transfer';
    const next={souvenir:0,pin:'juniper',recall:0,rival:2,dragon:3,signature,festival:missing,comeback:2,judge:5,
     journey:!has('pin')?'juniper':!has('signature')?signature:missing};
    for(const [id,[icon,name,hint]] of Object.entries(goals)){
     const won=has(id),target=next[id],tile=document.createElement(won?'div':'button');
     tile.className='fpReward'+(won?' got':'');tile.title=hint;
     const badge=document.createElement('span');badge.textContent=icon;badge.setAttribute('aria-hidden','true');
     const label=document.createElement('strong');label.textContent=name;
     const text=document.createElement('small');
     text.textContent=won?'✓ Earned':target==='juniper'?'Juniper’s shift →':target==='transfer'?'Beyond the market →':games[target]?.[0]+' →';
     if(won)tile.append(badge,label,text);
     else{
      const activity=document.createElement('strong');
      activity.textContent=target==='juniper'?'Juniper’s shift':target==='transfer'?'Beyond the market':games[target]?.[0]||'Passport';
      text.textContent=name+' →';tile.append(activity,text)
     }
     if(!won){
      tile.type='button';tile.setAttribute('aria-label',name+' · '+hint+' · '+text.textContent);
      tile.onclick=()=>{
       if(target==='juniper'){
        if(host?.juniper)return host.juniper();
        return location.assign(new URL('../?experience=night-market&marketRoute=mara',base))
       }
       if(target==='transfer')return location.assign(new URL('?game=wok-stack&shift=transfer',base));
       if(target>=0)go(target)
      }
     }
     panel.append(tile)
    }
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
 window.festival={link,award,open,effect,data,has,save,store,host,go,get temporary(){return volatile}};
 if(host?.pin){badge('pin');if(has('festival')&&has('signature'))badge('journey');save()}
})();
