import {serviceDetails} from './juniper-service-detail.mjs?v=festival19';
import {waterfront,customerBubbles} from './waterfront-shift.mjs?v=festival19';
import {setupCards,celebrate} from './shift-choices.mjs?v=festival19';
import {mountMarketEntrance} from './market-entrance/market-entrance.mjs?v=terms21';
import {createMarketLearningRoutes} from './market-learning-routes.mjs?v=notes-worksheet-20261112';
import {createMarketWelcome} from './market-welcome.mjs?v=juniper-walk-20261207';
import {createMarketTeaching,appendMarketShiftProgress,practiceEvidence} from './market-teaching.mjs?v=juniper22';
import {initiativeProgress} from './initiative-progress.mjs?v=initiative-arcade-20261014';
import {createInitiativeLearning,INITIATIVE_BEHAVIOURS,INITIATIVE_ACTIONS,RECALL_CASES} from './market-initiative.mjs?v=terms21';
import {administrationAvailable} from './admin-preview.mjs?v=admin-preview-20261013';
import {arrangementChoices,canTryArrangement,applyArrangement,showSignPosition} from './market-arrangement.mjs?v=market-arrangement-20261012';
import {inAdministration,nearestInteraction} from './administration-flow.js?v=market-admin-20261012';
import * as THREE from 'three';
import {JUNIPER,riceBowl,takeawayBag} from './market-food.js?v=market-student-playtest-20260924';
import {marketComplete,createPracticeStore,VALUES,BADGES,MARKET_SHOP} from './night-market-state.js?v=shift16';
import {PLAN_OPTIONS,NOTE_FIELDS,describePlan,evaluatePlan,caseNoteText} from './night-market-agency.js?v=festival19';
import {marketCharacters} from './market-characters.js?v=market-admin-20261012';
import {marketSurroundings} from './market-surroundings.js?v=shift16';
const money=n=>'$'+(n/100).toFixed(2);
import {openFestival,passportStore} from './festival-host.mjs';
// Campus materials and locally optimised NPCs; practice state remains independent.
export function createNightMarket({storage,openStudio,marketStudioReward,onPause,onClose,onExit,onTravel=()=>{},campusPalette,campusGrass,captureBriefing,adminReview=false,festivalProfile=()=>"guest",currentLearner=()=>null,archonLobbyUrl}){
 const publicAdminReview=adminReview===true,reviewMode=publicAdminReview||new URLSearchParams(location.search).get('market-review')==='1';
 const reviewData=new Map();
 if(reviewMode)storage={getItem:k=>reviewData.get(k)??null,setItem:(k,v)=>reviewData.set(k,v),removeItem:k=>reviewData.delete(k)};
 const store=createPracticeStore(storage),scene=new THREE.Scene();const canVisitAdministration=()=>publicAdminReview&&administrationAvailable(store.state,publicAdminReview);let celebrationTime=0;
 scene.background=new THREE.Color('#17244a');scene.fog=new THREE.Fog('#293057',21,57);
 scene.add(new THREE.HemisphereLight('#cedcff','#88516c',.94));
 const sun=new THREE.DirectionalLight('#ffce96',1.18);sun.position.set(-16,24,18);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:70});sun.shadow.normalBias=.035;scene.add(sun);
 const mats=new Map(),obstacles=[],customers=[],lanterns=[],labels=[];
 const lanternWash=new THREE.PointLight(0xffaa57,27,10,2),stageWash=new THREE.PointLight(0xff87b3,20,9,2);
 lanternWash.position.set(0,3,-2.9);stageWash.position.set(7.6,3,-2.2);scene.add(lanternWash,stageWash);
 const cast=marketCharacters();let visitor=0;
 const mat=(colour,glow=false)=>{const campusKey={'#80654c':'timber','#dbc7a2':'timber','#387f7b':'blue','#38716b':'blue','#b7a784':'stone','#b4a17d':'timber'}[colour];if(!glow&&campusPalette&&campusKey)return campusPalette[campusKey];const key=colour+glow;if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:colour,roughness:.85,...(glow?{emissive:colour,emissiveIntensity:.7}:{})}));return mats.get(key);};
 function box(w,h,d,x,y,z,c,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
 function orb(r,x,y,z,c,parent=scene,glow=false){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat(c,glow));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
 function label(text,x,y,z,width=3,colour='#fcf0d5'){
  const c=document.createElement('canvas');c.width=768;c.height=192;const ctx=c.getContext('2d');
  ctx.fillStyle='#183b3b';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#bfa878';ctx.lineWidth=7;ctx.strokeRect(4,4,760,184);
  ctx.font='bold 46px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=colour;ctx.fillText(text,384,96,718);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texture}));s.position.set(x,y,z);s.scale.set(width,width/4,1);scene.add(s);labels.push({sprite:s,width});s.userData.labelCanvas=c;return s;
 }
 // Lettering sits flush on a solid campus-blue front panel, never billboards.
 function panel(text,x,y,z,w,h){
  const art=label(text,0,0,0);scene.remove(art);labels.splice(labels.findIndex(l=>l.sprite===art),1);
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:art.material.map,roughness:.85}));
  mesh.userData.labelCanvas=art.userData.labelCanvas;mesh.userData.panel=true;mesh.position.set(x,y,z);scene.add(mesh);art.material.dispose();changeLabel(mesh,text);return mesh;
 }
 function changeLabel(sprite,text){
  if(sprite.userData.text===text)return;sprite.userData.text=text;const c=sprite.userData.labelCanvas,ctx=c.getContext('2d');ctx.fillStyle=sprite.userData.panel?'#245779':'#183b3b';ctx.fillRect(0,0,768,192);ctx.strokeStyle='#bfa878';ctx.lineWidth=7;ctx.strokeRect(4,4,760,184);ctx.font=sprite.userData.panel?'bold 88px sans-serif':text.length<=8?'bold 112px sans-serif':'bold 46px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fcf0d5';ctx.fillText(text,384,96,718);sprite.material.map.needsUpdate=true;
 }
 function npc(x,z,colour,id,facing=Math.PI){const g=new THREE.Group();g.position.set(x,0,z);box(.45,.72,.28,0,1.08,0,colour,g);orb(.22,0,1.67,0,'#c99575',g);for(const side of [-1,1]){box(.16,.65,.19,side*.13,.41,0,'#263d46',g);box(.13,.58,.16,side*.31,1.05,0,colour,g);}scene.add(g);cast.register(g,id||['customer-a','customer-b','customer-c','customer-d','customer-e'][visitor++%5],{facing});return g;}
 function stall(x,z){obstacles.push({x,z,w:4.1,d:1.65});}
 marketSurroundings(scene,obstacles,campusPalette,campusGrass);
 const harbour=waterfront(scene,obstacles,npc);
 obstacles.push({x:JUNIPER.x,z:JUNIPER.z,w:JUNIPER.width,d:JUNIPER.depth});stall(-8,0);
 const maraActor=npc(-.65,JUNIPER.staffZ,'#e8c56a','mara',0);const maraLabel=label('MARA · JUNIPER’S KITCHEN',-.65,2.08,JUNIPER.staffZ,3);
 const helper=npc(1.1,JUNIPER.staffZ,'#68b5ae','sam',0);const helperLabel=label('SAM · MARKET CREW',1.1,2.3,-5.8,1.8);
 for(const [x,z]of [[-2,-1],[-3,1],[-2,2.5]])customers.push(npc(x,z,'#a1a7c4'));
 const trialBags=Array.from({length:6},(_,i)=>{const bowl=riceBowl();bowl.position.set(-1.5+(i%3)*.44,JUNIPER.top,-5.2+Math.floor(i/3)*.4);scene.add(bowl);return bowl;});
 const extraCustomers=[npc(-3,3.5,'#a1a7c4'),npc(-1,2,'#c9b17c'),npc(-1,3.5,'#c9b17c')];
 const observationLabels=[label('PHONE ORDER / ALREADY PAID',0,2.05,0,2.7),label('WALK-UP / ORDER & PAY',0,2.05,0,2.5),label('FOOD READY / COLLECT HERE',2.8,1.9,-4.4,2.8)];observationLabels.forEach(l=>l.visible=false);
 const trialBoard=panel('WORK BENCH',4.2,.43,-2.465,1.2,.42);
 box(1.3,.8,.65,4.2,.4,-2.8,'#387f7b');box(1.45,.1,.8,4.2,.85,-2.8,'#dbc7a2');box(.55,.025,.4,4.2,.915,-2.7,'#fff1cc');obstacles.push({x:4.2,z:-2.8,w:1.45,d:.8});
 const collection=new THREE.Group();scene.add(collection);collection.position.set(2.8,0,-4.4);
 box(1.25,.85,.7,0,.425,0,'#387f7b',collection);box(1.45,.1,.85,0,.9,0,'#dbc7a2',collection);
 for(const x of [-.35,0,.35]){const bag=takeawayBag();bag.position.set(x,.95,0);collection.add(bag);}
 const collectionObstacle={x:2.8,z:-4.4,w:1.45,d:.85};obstacles.push(collectionObstacle);
 const collectionLabel=panel('COLLECT HERE',0,.43,.356,1.15,.42);scene.remove(collectionLabel);collection.add(collectionLabel);
 const sign=new THREE.Group();sign.name='Juniper / movable collection sign';
 box(.09,1.5,.09,0,.75,0,'#80654c',sign);box(1.8,.55,.10,0,1.35,0,'#dbc7a2',sign);scene.add(sign);
 // Mount the text flush on the board: a camera-facing sprite cut through it.
 const signArt=label('PICK UP HERE  >',0,0,0,1.7);scene.remove(signArt);labels.splice(labels.findIndex(l=>l.sprite===signArt),1);
 const signText=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.45),new THREE.MeshStandardMaterial({map:signArt.material.map,roughness:.85}));
 signText.userData.labelCanvas=signArt.userData.labelCanvas;signText.position.set(0,1.35,.056);sign.add(signText);
 const signBack=signText.clone();signBack.position.z=-.056;signBack.rotation.y=Math.PI;sign.add(signBack);signArt.material.dispose();sign.visible=false;
 // Keep the complete stage cluster together when changing its placement.
 const beforeStage=new Set(scene.children),stageObstacleStart=obstacles.length;
 // A small stage, not a concert production. All forms remain replaceable.
 obstacles.push({x:0,z:-11,w:5,d:3.5});


 const crewRibbon=label('CREW PASS',4,2.3,-10,2.6);
 const celebrationLights=[-2,-1,1,2].map((x,i)=>orb(.18,x,3,-10,['#e8b96e','#77d6cd','#e8b96e','#77d6cd'][i],scene,true));
 const ticket=box(.65,.035,.32,-7.25,1.12,.35,'#edcb80');
 const stageGlow=orb(.22,0,3.2,-11,'#ffdb87',scene,true);
 const performer=npc(0,-11,'#c9976b',undefined,0);performer.position.y=.5;
 const band=[npc(-1.3,-11,'#699d93',undefined,0),npc(1.3,-11,'#ac7890',undefined,0)];band.forEach(p=>p.position.y=.5);
 // Freestanding sound-check equipment; no props attached to idle character rigs.
 const keyboard=new THREE.Group();keyboard.name='Stage keyboard and X stand';keyboard.position.set(-1.3,.5,-10.45);scene.add(keyboard);
 box(1.12,.11,.38,0,.9,0,'#253237',keyboard);
 for(let i=0;i<21;i++)box(.047,.025,.24,-.5+i*.05,.97,.045,'#f1ede2',keyboard);
 for(let i=0;i<20;i++)if(![2,6].includes(i%7))box(.028,.035,.14,-.475+i*.05,1,-.005,'#182326',keyboard);
 for(const side of [-1,1]){const leg=box(.035,.91,.065,0,.44,0,'#344349',keyboard);leg.rotation.z=side*.58;box(.5,.035,.42,side*.22,.018,0,'#344349',keyboard);}
 box(.1,.018,.025,.41,.975,-.14,'#7badac',keyboard);
 function microphone(x){
  const stand=new THREE.Group();stand.name='Stage microphone stand';stand.position.set(x,.5,-10.5);scene.add(stand);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.15,.17,.035,16),mat('#253237'));base.position.y=.02;stand.add(base);
  box(.025,1.28,.025,0,.66,0,'#4c595d',stand);
  const boom=box(.025,.3,.025,0,1.34,-.08,'#4c595d',stand);boom.rotation.x=-.7;
  const capsule=orb(.045,0,1.45,-.18,'#848c8c',stand);capsule.scale.set(.75,.75,1.65);
 }
 microphone(0);microphone(1.3);
 const thanks=label('THANK YOU, JUNIPER CREW',2.5,3.9,-10.8,4.5);thanks.visible=false;
 const audience=[npc(-3.7,-6.8,'#8eacbb'),npc(-4.4,-6.2,'#c6aa75'),npc(-3.2,-7.3,'#aaa0bd')];audience.forEach(p=>p.visible=false);

 for(const x of [-2,2])box(.6,1,.6,x,1,-10.8,'#243537');
 const stageBench=new THREE.Group();scene.add(stageBench);
 for(let i=-2;i<=2;i++)box(2,.055,.117,0,.19,i*.134,'#bd8052',stageBench);
 for(const x of [-.77,.77]){box(.08,.37,.56,x,-.04,0,'#184742',stageBench);box(.1,.04,.65,x,-.19,0,'#c89041',stageBench);}obstacles.push({x:-5,z:-8.8,w:2,d:.7});
 // Juniper is centred at (0,-5); the stage now faces the same entrance from its right.
 for(const child of scene.children)if(!beforeStage.has(child)&&child!==ticket){child.position.x+=8;child.position.z+=6;}
 for(const obstacle of obstacles.slice(stageObstacleStart)){obstacle.x+=8;obstacle.z+=6;}
 crewRibbon.position.set(9.3,2.3,-2.8);thanks.position.set(8,3.9,-4.8);
 audience.forEach((p,i)=>p.position.set(6.3+i*.9,0,-1.8-(i%2)*.3));
 stageBench.position.set(6.5,.23,1);
 Object.assign(obstacles.at(-1),{x:6.5,z:1});

 const service=serviceDetails(scene,collection,[...customers,...extraCustomers]);
 let chatter=0;
 let approaching=0,departure=null,suggestion=null;
 function sendGuest(x,z,message){startDeparture(x,z);resumeWork(message);}
 function startDeparture(x,z){
  const start=customers[0].position;
  departure={fromX:start.x,fromZ:start.z,x,z,elapsed:0};
 }
 function moveGuest(dt,s,reduced){
  if(s.accepted||!s.events.includes('gig:one')){departure=null;return;}
  if((watching||observationHold)&&!s.events.includes('gig:customerAnswer')||approaching||chapterPlayback)return;
  const guest=customers[0];
  const answered=s.events.includes('gig:customerAnswer'),referred=s.events.includes('gig:customerRefer');
  if(!departure){
   if(answered||referred){guest.position.set(answered?2.8:-.65,0,answered?-3.35:-2.65);guest.lookAt(guest.position.x,0,-4.4);}
   return;
  }
  const d=departure;
  if(dialog.open){guest.position.set(d.fromX,0,d.fromZ);return;}
  d.elapsed+=dt;
  const u=reduced?1:Math.min(1,d.elapsed/5);
  // Cross the open dining aisle before turning towards the counter.
  const a=Math.min(1,u/.52),b=Math.max(0,(u-.52)/.48);
  const bend=d.x>0?2.95:-1.15;
  const x=THREE.MathUtils.lerp(d.fromX,bend,a)+(d.x-bend)*b;
  const z=THREE.MathUtils.lerp(d.fromZ,3.35,a)+(d.z-3.35)*b;
  guest.position.set(x,0,z);
  guest.lookAt(u<.52?bend:d.x,0,u<.52?3.35:d.z-.3);
  if(u===1)departure=null;
 }
 const tableKeys=['one','two','three'];
 const dining=[[-6,9],[-6,6],[-6,3]].map(([x,z],i)=>{
  box(1.65,.10,1,x,.80,z,'#be814a');box(.16,.75,.16,x,.38,z,'#24474a');box(.85,.06,.62,x,.03,z,'#24474a');
  box(.36,.15,.19,x,.93,z,'#236659');
  const napkins=box(.31,.15,.11,x,1.07,z,'#fff6df');
  obstacles.push({x,z,w:1.65,d:1});
  const marker=label('TABLE '+(i+1),x,1.44,z,1.26);
  const rim=new THREE.Mesh(new THREE.BoxGeometry(.47,.045,.27),new THREE.MeshBasicMaterial({color:0xffce5e}));
  rim.position.set(x,.871,z);scene.add(rim);
  marker.userData.rim=rim;changeLabel(marker,'Table '+(i+1));
  marker.userData.napkinMarker=true;
  return {x,z,radius:1.85,napkins,marker,label:'Fill napkin holder · table '+(i+1),action:act(tableKeys[i],i===0?startCustomerVisit:()=>resumeWork(i===2?'All three holders are full.':did('help')?'The second holder is full.':'Sam stops packing again to search through a pile of different-sized bags.'))};
 });
 const keepsake=new THREE.Group();box(.3,.5,.3,0,.3,0,'#efc36b',keepsake);orb(.14,0,.65,0,'#ffdf98',keepsake,true);keepsake.position.set(-8.7,1.08,.35);scene.add(keepsake);
 const plant=new THREE.Group();scene.add(plant);plant.position.set(-8,1.08,.35);box(.27,.25,.27,0,.125,0,'#ba8159',plant);box(.04,.42,.04,0,.4,0,'#4b7855',plant);for(const x of [-.12,.12])orb(.15,x,.52,0,'#79a767',plant);plant.visible=false;

 const trinkets={};
 const plane=new THREE.Group();plane.position.set(-7.6,1.14,-.1);scene.add(plane);for(const side of [-1,1]){const wing=new THREE.Mesh(new THREE.ConeGeometry(.13,.4,3),mat('#fff1cf'));wing.rotation.z=Math.PI/2;wing.rotation.x=side*.3;wing.position.x=side*.055;plane.add(wing);}trinkets.plane=plane;
 const compass=new THREE.Group();compass.position.set(-8.25,1.11,-.1);scene.add(compass);const dial=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.035,16),mat('#d5b769'));compass.add(dial);const needle=box(.025,.015,.2,0,.03,0,'#a74638',compass);needle.rotation.y=.5;trinkets.compass=compass;
 const duck=new THREE.Group();duck.position.set(-8.8,1.1,-.1);scene.add(duck);const body=orb(.12,0,.11,0,'#f5cd55',duck);body.scale.z=1.3;orb(.085,0,.25,.08,'#f5cd55',duck);box(.1,.035,.09,0,.24,.16,'#dc873f',duck);trinkets.duck=duck;
 for(const x of [-10,10])for(let z=-12;z<=10;z+=5.5){box(.13,4,.13,x,2,z,'#8d8971');orb(.14,x,3.85,z,'#ffe0a1',scene,true);}
 // The new festoons sit above the queue camera.

 for(const x of [5.5,8.5]){box(.09,2.5,.09,x,1.25,7,'#b39a77');lanterns.push(orb(.2,x,2.5,7,'#ffd578',scene,true));}

 const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./night-market.css?v=juniper22&rewards=2',import.meta.url).href;document.head.append(css);
 if(!document.querySelector('[data-ce-market-entrance-style]')){const style=document.createElement('link');style.rel='stylesheet';style.dataset.ceMarketEntranceStyle='1';style.href=new URL('./market-entrance/entrance.css?v=market-initiative-entry-20261116',import.meta.url).href;document.head.append(style);const hostStyle=document.createElement('style');hostStyle.textContent='#market-dialog.market-entrance{width:1180px;max-width:calc(100vw - 28px);max-height:calc(100dvh - 30px);padding:0;overflow-y:auto}#market-dialog.market-entrance :is(h2,h3,h4,p,figure,ul,ol){margin:0}#market-dialog.market-entrance .ce-market-picklist h2{font:700 clamp(2rem,3.3vw,3.4rem)/.98 Georgia,serif;margin:.04em 0 .55em;letter-spacing:-.045em;color:#24574d}#market-dialog.market-entrance p{font:inherit}#market-dialog.market-entrance .ce-market-masthead h3{margin-bottom:.16em}#market-dialog.market-entrance .ce-market-choice{border-radius:.3rem}';document.head.append(hostStyle);}
 const hud=document.createElement('section');hud.id='market-hud';hud.hidden=true;hud.setAttribute('aria-label','Live Music and Night Markets practice');
 hud.innerHTML='<details id="market-card"><summary>Your first gig <span aria-hidden="true">⌄</span></summary><div class="market-card-details"><div class="market-kicker">NIGHT MARKETS / LOCAL PRACTICE</div><h2>Your first gig</h2><div class="market-balance" id="market-balance"></div><div class="market-tools"><button id="market-journal">Journal & map</button><button id="market-exit">Return to campus</button></div><p class="market-status" id="market-status" role="status"></p></div></details><p id="market-objective" aria-live="polite"></p><button id="market-reception" hidden>Visit Reception</button><button id="market-test" hidden>Watch a test group</button><button id="market-notes" class="shift-next" hidden>Initiative notes</button><button id="market-replay" hidden>My shift summary</button>';
 if(publicAdminReview){const note=document.createElement('p');note.id='market-review-notice';note.textContent='Public Admin preview · not saved · no wages or crew pass';hud.append(note);}
 document.getElementById('experience').append(hud);
 const bubbles=customerBubbles(hud);
 const directions=document.createElement('img');
 directions.className='market-destination';directions.onload=directions.onerror=null;directions.hidden=true;
 hud.querySelector('#market-objective').before(directions);
 function walkTo(destination){
  if(dialog.open)close();
  sync();
  const bench=destination==='bench';
  hud.querySelector('#market-objective').textContent=bench?'Walk to the workbench beside the stage, to the right of the counter.':'Walk straight towards the green Juniper’s Kitchen sign. Use the arrows or WASD, then choose Chat with Mara.';
  directions.alt=bench?'The workbench to the right of the stall':'Mara behind the counter at Juniper’s Kitchen';
  let still;
  try{still=captureBriefing?.(bench?2:0);}catch{ /* Keep walking if a browser blocks canvas capture. */ }
  const fallback=new URL(bench?'./market-entrance/market-trial.jpg':'./market-entrance/mara-portrait.png',import.meta.url).href;
  directions.onload=directions.onerror=null;directions.hidden=true;
  directions.onload=()=>{directions.hidden=false;};
  directions.onerror=()=>{
   if(directions.src!==fallback){directions.src=fallback;return;}
   directions.onload=directions.onerror=null;directions.hidden=true;
  };
  directions.style.objectFit=still||bench?'cover':'contain';
  directions.src=still||fallback;
 }
 function did(k){return store.state.events.includes('gig:'+k);}
 const shiftFeedback={
  ask:['Being proactive','You noticed someone waiting and chose to check what they needed.'],
  stock:['Being proactive','You warned Mara about the bags before the next rush.'],
  help:['Helping fellow workers','You offered Sam a hand and sorted bags so packing could continue.'],
  report:['Vocalising your opinions','You raised the queue problem with Mara.'],
  proposal:['Identifying ways to improve current work practices','You suggested a change for the next group of customers.'],
  training:['Seeking more responsibilities','You asked to learn another part of the job.']
 };
 const trackerStyles=document.createElement('style');
 trackerStyles.textContent=`
 .juniper-log ol{background:#163a36;padding:10px 14px;margin:5px 0;list-style:none;border-radius:9px;max-height:42dvh;overflow:auto}
 .juniper-log li{color:#c0cdc8;padding:5px 0;border-bottom:1px solid #42615a}
 .juniper-log li.earned strong{color:#ffdc8e}.juniper-log li small{display:block}
 #market-dialog.juniper-talk{box-sizing:border-box;position:fixed;inset:auto auto 12px 12px;margin:0;width:min(480px,calc(100vw - 24px));max-height:50dvh;padding:12px 16px;border-radius:10px;background:#faf5eaf5}
 #market-dialog.juniper-talk::backdrop{background:transparent}
 #market-dialog.juniper-talk h2{font:600 19px/1.2 system-ui;margin:0 0 4px}
 #market-dialog.juniper-talk .market-kicker{display:none}
 #market-dialog.juniper-talk p{font:15px/1.35 system-ui;margin:5px 0}
 #market-dialog.juniper-talk .market-choices{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}
 #market-dialog.juniper-talk .market-choices button,#market-dialog.juniper-talk .market-close{width:auto;min-height:32px;padding:4px 9px;font:600 14px/1.25 system-ui}
 #market-dialog.juniper-talk .market-close{margin:0;background:transparent;color:#284b43}
 `;
 document.head.append(trackerStyles);
 const archiveKey='ce-juniper-practice-history-v1';
 function practiceTotals(state){
  const totals=practiceEvidence(state).map(row=>({applied:row.length,attempts:0,correct:0}));
  for(const result of state.initiativeRecognition){
   const card=RECALL_CASES[result.question];
   if(!card)continue;
   totals[card.answer].attempts++;
   if(result.correct)totals[card.answer].correct++;
  }
  return totals;
 }
 function history(){
  try{return JSON.parse(storage.getItem(archiveKey)||'null')}catch{return null}
 }
 function combinedTotals(state){
  const totals=practiceTotals(state),past=history();
  totals.forEach((row,i)=>{for(const key of Object.keys(row))row[key]+=Number(past?.[i]?.[key])||0});
  return totals;
 }
 function restartWithHistory(){
  const totals=combinedTotals(experienceState());
  if(!store.reset())return false;rushPlan=null;
  progress={discoveries:progress.discoveries||[]};remember({});lastLevel=-1;clearPraise();
  try{storage.setItem(archiveKey,JSON.stringify(totals))}catch{announce('Earlier practice counts could not be saved.')}
  return true;
 }
 const iconNames=INITIATIVE_BEHAVIOURS.map(b=>b.icon);
 const shortNames=INITIATIVE_BEHAVIOURS.map(b=>b.short);
 const upgrades=['Marquee lights','Festival lanterns','Striped canopy','Garden lights','Golden noodle crest'];
 const titleFor=i=>{const t=INITIATIVE_BEHAVIOURS[i].term;return t.charAt(0).toUpperCase()+t.slice(1)};
 function logo(i){
  const img=document.createElement('img');img.alt='';img.src=new URL('../Assets/employability-logos/initiative/'+iconNames[i]+'.png',import.meta.url).href;img.draggable=false;return img;
 }
 const make=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text!==undefined)el.textContent=text;return el};
 const profileKey=()=> 'ce-juniper-festival-v1:'+encodeURIComponent(currentLearner()||'guest');
 let profileId=profileKey(),progress=readProgress(),lastLevel=-1;
 function readProgress(){try{const p=JSON.parse(storage.getItem(profileKey())||'{}');return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}}
 function remember(values){
  if(profileId!==profileKey())return;
  Object.assign(progress,values);
  try{storage.setItem(profileId,JSON.stringify(progress));}catch{progress.temporary=true}
 }
 const experienceState=()=>({...store.state,practice:progress});
 function createTracker(){
  const detail=make('details','juniper-log'),summary=make('summary',''),list=make('ol','');
  detail.append(summary,list);return detail;
 }
 const liveBoard=make('section','jk-rush');
 liveBoard.setAttribute('aria-label','Dinner rush in progress');
 liveBoard.append(make('strong','','Dinner rush'));
 const gauges=['Found pickup','Could order','Bags ready'].map((label,i)=>{
  const group=make('div',''),number=make('b',''),track=make('span','');
  for(let j=0;j<[4,2,6][i];j++)track.append(make('i',''));
  group.append(make('small','',label),number,track);liveBoard.append(group);
  return {number,track};
 });
 hud.append(liveBoard);
 function showRush(outcome,phase){
  const arrived=i=>phase*1.4-i*.08>=.95;
  const count=(offset,n)=>{let total=0;for(let i=0;i<n;i++)if(arrived(offset+i))total++;return total};
  const values=[count(0,outcome.pickup),count(4,outcome.ordering),Math.floor(outcome.packed*phase)];
  gauges.forEach(({number,track},i)=>{
   const label=values[i]+' / '+track.children.length;
   if(number.textContent===label)return;
   number.textContent=label;
   [...track.children].forEach((mark,j)=>mark.classList.toggle('lit',j<values[i]));
  });
  return values[2];
 }
 function impact({plan:p,outcome:r}){
  const sign=p.position==='approach'&&['pickup','both'].includes(p.sign);
  const access=sign?'The pickup sign caught people before they joined the queue.':p.helper==='greet'?'Sam guided all four phone customers to pickup.':p.helper==='collect'?'Sam handed out orders, but one phone customer missed pickup.':p.position==='counter'&&p.sign!=='none'?'The queue hid the counter sign.':p.sign==='orders'?'The sign showed where to order. Phone customers had already paid.':'Phone customers had no directions before they joined the line.';
  const tradeoff=r.ordering<2?'The two queues met at the front. One walk-up couldn’t reach Mara.':r.packed<6?'Mara packed alone. '+(6-r.packed)+(r.packed===5?' bag was':' bags were')+' still waiting.':r.pickup===4?'Sam kept packing, so all six orders were ready and both walk-ups could order.':'Sam had six bags ready, but '+(4-r.pickup)+' phone customers missed pickup.';
  return access+' '+tradeoff;
 }

 const tracker=createTracker();hud.append(tracker);
 const explore=make('button','shift-next','What’s left to try?');
 explore.hidden=true;explore.onclick=badgeGuide;hud.append(explore);
 const leads=['Packing bench · Will the supplies last the next rush?','Workbench · What changes for the next group?','Crew briefing · What have you noticed?','Sam · Two jobs need doing at once.','Mara · What could you learn to do next?'];
 function badgeGuide(){
  const s=experienceState(),rows=practiceEvidence(s);
  const missing=rows.flatMap((r,i)=>r.length?[]:[i]);
  if(!missing.length)return s.paid?shiftComplete():agencyMara();
  const choices=[];
  if(s.paid){
   const next=progress.supervised?'Replay rush supervisor':progress.trusted?'Shift 3 · Rush supervisor':'Shift 2 · Trusted crew';
   choices.push([progress.duty?'Resume my shift':next,()=>beginDuty(!!progress.trusted)]);
  }else{
   const routes=[learning.stock,s.trials.length<12?agencySetup:null,learning.opportunities,learning.helpCrew,learning.train];
   for(const i of missing)if(routes[i])choices.push([titleFor(i)+' · '+leads[i],routes[i]]);
  }
  choices.push([s.paid?'My shift summary':'Return to my results',s.paid?shiftComplete:agencyMara]);
  const list=missing.map(i=>shortNames[i]).join(' · ');
  const hint=s.paid?(progress.duty?stations[progress.duty][3]:!progress.trusted?'Shift 2 covers supplies and teamwork. Shift 3 lets you lead, brief the crew and test a change. Your badges and pay carry over.':'Lead the next rush, brief the crew and test a change. Your badges and pay carry over.'):
   'Choose a situation and decide what to do. You can finish with any badge count and keep your full practice pay.'+(missing.includes(1)&&s.trials.length>=12?' Try another setup in Shift 3.':'');
  show('What’s left to try?',list,choices,hint);
 }
 function guideReady(s){
  return s.revision===3&&!publicAdminReview&&!activeDistrict&&(s.tested||s.paid)&&practiceEvidence(s).some(r=>!r.length);
 }
 const sound=make('button','jk-audio');sound.type='button';
 let audio=null,enabled=false;
 function tone(big=false){
  if(!enabled||!audio)return;
  try{
   const t=audio.currentTime;
   (big?[523,659,784,1047,1319]:[659,988,1319]).forEach((hz,i)=>{
    const a=t+i*.087,node=audio.createOscillator(),vol=audio.createGain();
    node.type=i%2?'triangle':'sine';node.frequency.value=hz;
    vol.gain.setValueAtTime(.0001,a);vol.gain.exponentialRampToValueAtTime(.065,a+.014);vol.gain.exponentialRampToValueAtTime(.0001,a+.59);
    node.connect(vol);vol.connect(audio.destination);node.start(a);node.stop(a+.62);
   });
  }catch{}
 }
 function soundLabel(){sound.textContent=enabled?'♫  Chimes on':'♫  Chimes off';sound.setAttribute('aria-pressed',String(enabled))}
 soundLabel();sound.onclick=()=>{
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();enabled=!enabled;if(enabled){audio.resume().catch(()=>{enabled=false;soundLabel()});tone()};soundLabel()}catch{sound.textContent='Chimes unavailable'}
 };
 hud.append(sound);
 function drawTracker(detail){
  const data=experienceState(),counts=combinedTotals(data),summary=detail.firstChild,list=detail.lastChild;
  const evidence=practiceEvidence(data),total=evidence.filter(r=>r.length).length;
  const grid=make('span','jk-five'),head=make('span','jk-head','My initiative');
  head.append(make('b','',total+' / 5  ▾'));summary.replaceChildren(head,grid);list.replaceChildren();
  counts.forEach(({applied,attempts,correct},i)=>{
   const earned=!!evidence[i].length,dot=make('span','jk-slot'+(earned?' earned':''));
   dot.dataset.skill=i;dot.setAttribute('aria-label',titleFor(i));dot.title=titleFor(i)+(earned?' · practised':' · still to try');
   dot.append(logo(i),make('small','',shortNames[i]));grid.append(dot);
   const li=make('li',earned?'earned':'');li.append(make('strong','',titleFor(i)));
   const note=evidence[i].at(-1);
   if(!note)li.append(make('small','',leads[i]));
   if(note)li.append(make('small','',(note.hint?'With a clue · ':'')+note.text));
   li.append(make('small','','All shifts · '+applied+' actions · Recall '+correct+'/'+attempts));list.append(li);
  });
  if(data.events.includes('gig:customerAnswer'))list.append(make('li','earned','✓ You kept your promise to the customer at table one.'));
  const tail=make('small','jk-level',total===5?'★ Golden noodle crest':total?'★ '+upgrades[total-1]+' · Next up, '+upgrades[total].toLowerCase():'Light up Juniper’s Kitchen');
  summary.append(tail);
  summary.setAttribute('aria-label','Initiative log, '+total+' of 5 behaviours practised. Open for practice counts.');
  if(detail===tracker){
   service.levelUp(total,lastLevel>=0&&total>lastLevel);lastLevel=total;
  }
 }
 const praise=make('aside','jk-praise');praise.setAttribute('role','status');praise.setAttribute('aria-live','polite');praise.setAttribute('aria-atomic','true');
 praise.setAttribute('popover','manual');document.body.append(praise);
 let awardTimer,flightTimer,serial=0;
 function clearPraise(){
  serial++;clearTimeout(awardTimer);clearTimeout(flightTimer);
  try{praise.hidePopover?.()}catch{}
  praise.remove();document.querySelectorAll('.jk-pending').forEach(x=>x.classList.remove('jk-pending'));
 }
 function celebrateMoment(title,body,index=-1,first=false,supported=false){
  if(!visible||activeDistrict||publicAdminReview)return;
  clearPraise();const ticket=serial;
  const total=practiceEvidence(experienceState()).filter(r=>r.length).length;
  const card=make('div','jk-ribbon'),copy=make('div','jk-copy');
  const icon=index>=0?logo(index):make('span','jk-star','★');icon.classList.add('jk-token');
  copy.append(make('small','',supported?'WELL DONE  ·  WITH A CLUE':first?'WELL DONE  ·  YOU DEMONSTRATED':'WELL DONE  ·  JUNIPER’S KITCHEN'),make('strong','',title),make('span','',body));
  if(first)copy.append(make('b','',upgrades[total-1]+' unlocked  ·  '+total+'/5'));
  card.append(icon,copy);praise.replaceChildren(card);
  const mobile=window.innerWidth<720;
  praise.classList.toggle('jk-side',dialog.open&&!dialog.classList.contains('juniper-talk'));
  document.body.append(praise);
  try{if(praise.showPopover)praise.showPopover();else throw Error()}catch{praise.removeAttribute('popover');if(dialog.open)dialog.append(praise)}
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  tone(first&&total===5);
  const target=()=>[...(dialog.open?[dialog,tracker]:[tracker])].map(parent=>parent.querySelector('[data-skill="'+index+'"]')).find(el=>el?.getBoundingClientRect().width);
  if(!reduced&&card.animate){
   if(first)target()?.classList.add('jk-pending');
   card.animate([{transform:'translateY(-44px) scale(.83)',opacity:0},{transform:'translateY(4px) scale(1.035)',opacity:1,offset:.72},{transform:'none'}],{duration:410,easing:'ease-out'});
   for(let i=0;i<22;i++){
    const chip=make('i','');praise.append(chip);
    chip.style.background=['#ffca53','#63f4d2','#ff8196','#fff7c3'][i%4];
    const dx=Math.cos(i*2.4)*(mobile?90:148)*(1+i%3*.3);
    chip.animate([{opacity:0},{opacity:1,offset:.15},{transform:'translate('+dx+'px,'+(-48-i%6*15)+'px) rotate(205deg)',opacity:1,offset:.42},{transform:'translate('+dx*1.22+'px,112px) rotate(490deg)',opacity:0}],{duration:1170+i*16,delay:120,fill:'both'});
   }
   if(first)flightTimer=setTimeout(()=>{
    const dest=target();if(!dest||ticket!==serial)return;
    const from=icon.getBoundingClientRect(),to=dest.querySelector('img').getBoundingClientRect();
    const x=to.left+to.width/2-from.left-from.width/2,y=to.top+to.height/2-from.top-from.height/2;
    const animation=icon.animate([{transform:'none'},{transform:'translate('+x*.48+'px,'+(y*.46-40)+'px) scale(.91) rotate(-14deg)'},{transform:'translate('+x+'px,'+y+'px) scale('+(to.width/from.width)+')'}],{duration:640,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    animation.onfinish=()=>{if(serial!==ticket)return;icon.style.opacity='0';dest.classList.remove('jk-pending');dest.animate([{transform:'scale(.9)'},{transform:'scale(1.34)'},{transform:'none'}],{duration:390});};
   },1750);
  }
  awardTimer=setTimeout(clearPraise,first?3470:2700);
 }
 function celebrateChange(before,type){
  const now=practiceEvidence(experienceState()),old=practiceEvidence(before);
  const i=now.findIndex((r,k)=>r.length>old[k].length);
  if(i>=0){const e=now[i].at(-1);celebrateMoment(titleFor(i),e.text,i,!old[i].length,e.hint);return}
  if(type==='gig:customerAnswer')celebrateMoment('You followed through','You kept your promise. Checking with Mara showed you were being proactive. Returning with the answer completed the job.');
  if(type==='gig:proposal')celebrateMoment('Mara agreed to a trial','Try the change and check its effect to earn the improvement badge.');
  if(type==='gig:breakBand'||type==='gig:breakPhone')celebrateMoment('Your crew has cover','You checked with Mara before you stepped away.');
  if(type==='run-trial'&&store.state.trials.length>1&&queueCleared(store.state))celebrateMoment('Comeback!','All six orders are ready. Your change worked.');
 }
 function act(k,next){
  return ()=>{
   if(did(k)){next();return;}
   if(!commit('gig:'+k,'Shift progress saved.')){journal();return;}
   next();

  };
 }
 function resumeWork(message){
  if(dialog.open)close();
  sync();
  if(message)announce(message);
 }
 function startCustomerVisit(){resumeWork();approaching=0.001;}
 function customerVisit(){
  show('A customer stops at your table',did('ask')?'“I’m still trying to find my order. Could you check where I should go?”':'“Excuse me. My phone says my noodles are ready. Do I queue here?”',[
   ['Sorry, I’m setting the tables.',act('customerBusy',()=>{startDeparture(-2,1);show('Customer','“Okay, I’ll ask at the counter.”',[returnToShift()])})],
   ['Mara can help. She’s at the green counter.',act('customerRefer',()=>{startDeparture(-.65,-2.65);show('Customer','“Thanks, I can see Mara. I’ll ask her.”',[returnToShift()])})],
   ['I’ll check with Mara for you.',act('customerOffer',()=>show('Customer','“Thanks. I’ll wait here beside table one.”',[['Back to my shift',close]]))]
  ]);
 }
 function pendingGuest(s=store.state){return !s.accepted&&s.events.includes('gig:one')&&!['Busy','Refer','Offer'].some(k=>s.events.includes('gig:customer'+k));}
 function waitingAtTable(){return !store.state.accepted&&did('customerOffer')&&!did('customerAnswer');}
 function askMara(){
  if(did('customerChecked'))return marasReply();
  show('Mara · At the counter','“How can I help?”',[
   ['The customer at table one has a ready notification. Where do they collect?',marasReply],
   ['I’ll come back in a moment.',()=>resumeWork()]
  ]);
 }
 let readingMara=false;
 function stopMara(){
  if(readingMara){readingMara=false;window.speechSynthesis?.cancel();}
 }
 function marasReply(){
  const line='Their noodles are ready. Tell them to go to the pickup counter on the right, beside Sam. They can skip the ordering queue and show their order number there.';
  const choices=[['Thanks, I’ll let them know.',act('customerChecked',()=>resumeWork())]];
  if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
   choices.push(['Listen to Mara',()=>{
    stopMara();
    const voice=new window.SpeechSynthesisUtterance(line);
    voice.lang='en-AU';voice.rate=.95;
    readingMara=true;
    voice.onend=voice.onerror=()=>{readingMara=false;};
    window.speechSynthesis.speak(voice);
   }]);
  }
  show('Mara · Phone order','“'+line+'”',choices);
 }
 function speakToWaitingCustomer(){
  if(!did('customerChecked'))return show('Customer','“Did you find out where I go?”',[
   ['I’m still checking. I’ll be right back.',()=>resumeWork()]
  ]);
  show('Customer','“Thanks for coming back. Do I need to join that queue?”',[
   ['No. Show your order number at pickup on the right, beside Sam.',act('customerAnswer',()=>{
    show('Customer','“Oh, I see it now! Thanks for checking. You’ve saved me a long wait.”',[
     ['Back to my shift',close]
    ]);
    startDeparture(2.8,-3.35);
   })],
   ['I’ll double-check with Mara.',()=>resumeWork()]
  ]);
 }
 function talkDuringShift(){
  if(pendingGuest())return show('Mara','“Someone is waiting at table one. Did they need anything?”',[['Go back to the customer',()=>resumeWork()],['I need to finish my own work',act('customerBusy',()=>resumeWork())]]);
  if(waitingAtTable())return askMara();
  if(did('three')&&!did('checked'))return act('checked',checkIn)();
  if(did('checked'))return checkIn();
  if(did('one'))return show('Mara · Mid-shift','“How’s it going out there?”',[
   ['I’m still working on the tables.',()=>resumeWork('Mara: “Thanks for the update.”')],
   [did('proposal')?'Check our plan':'I’ve noticed something in the queue.',reportQueue],
   ['I want to take another look.',lookAround]
  ]);
  resumeWork('Mara: “The napkins are for the tables on the left.”');
 }
 function tables(){
  if(store.state.accepted)return agencyMara();

  if(!did('start'))return show('Mara · Your first shift','“Hi, I’m Mara. Sam’s packing orders. Could you fill the napkin holders on the three tables by Little Finds? Start at the entrance and work back towards the stall. Check in with me when you’re done.”',[['Pick up the napkins',act('start',()=>{departure=null;suggestion=null;close();})],['Maybe later',close]],'Practice shift · $20 less $2 community tax. You take home $18.');
  const n=tableKeys.filter(did).length;
  const scene=[
   'Three empty napkin holders. The band starts its soundcheck across the square.',
   'A customer glances at a phone receipt and joins the ordering queue. Sam is packing noodles.',
   '“I paid online. Do I wait here too?” Another customer joins the line. Sam is working through the tickets.',
   'Every holder is full. Your phone buzzes just as the band starts your favourite song.'
  ];
  const choices=[];
  if(n<3)choices.push(['Walk to table '+(n+1)+' · in the dining area on the left',close]);
  else {
   choices.push(['Return to the stall',()=>resumeWork()]);if(!did('checked'))choices.push(['Sit down and check my phone',pauseAt('phone')],['Go and watch the band',pauseAt('band')]);
  }
  if(n&&!pendingGuest()&&!waitingAtTable())choices.push(['Look around the stall',lookAround]);
  if(n===3&&did('proposal')&&!waitingAtTable())choices.unshift(['Run the agreed trial',trialShift]);
  show('Juniper’s Kitchen · '+n+' of 3 tables',scene[n],choices,did('proposal')?(n===3?'The tables are ready. You can try the agreed change at the workbench.':'Mara has agreed to a trial once the tables are ready.'):'');
 }
 function returnToShift(unfinishedLabel='Back to the tables'){
  if(did('three'))return ['Back to my shift',()=>resumeWork()];
  return [unfinishedLabel,()=>resumeWork()];
 }
 function pauseAt(k){return act(k,()=>show(k==='band'?'By the stage':'A few messages later',k==='band'?'Halfway through the song, Sam comes looking for you. “Mara wasn’t sure if the tables were ready.”':'You look up. Mara is checking each table herself. “I wasn’t sure where you’d got to.”',[['Head back and check in',act('checked',checkIn)],['Look around the stall',lookAround]]));}
 function askWaitingCustomer(){if(did('ask'))return resumeWork('Customer: “Thanks for listening. I’ll wait for the crew.”');act('ask',()=>show('Customer','“My phone says it’s ready, but I can’t see where to collect it.”',[['Return to my shift',()=>resumeWork()]]))();}
 function packingBench(){
  const short=did('two')&&!did('stock');
  const count=short?'Two':did('one')&&!did('two')?'Four':'Six';
  const actions=[['Return to my shift',()=>resumeWork()]];
  if(short)actions.push(['Check supplies with Mara',act('stock',()=>show('Mara','“Thanks for checking. I’ll bring out another bundle so Sam can keep packing.”',[['Return to my shift',()=>resumeWork()]]))]);
  if(did('one')&&!did('help'))actions.push(['Talk to Sam',offerSamHelp]);
  show('Packing bench',count+' folded bags sit beside the till. Six order slips hang from the rail.',actions);
 }
 function offerSamHelp(){if(did('help'))return resumeWork('Sam: “Thanks for sorting those bags. I’ve got what I need.”');act('sam',()=>show('Sam','“I keep having to stop packing to find the right size bag.”',[['Offer to sort the bags by size',act('help',()=>show('Sam','“That’s better. I can reach the right size now. Thanks for jumping in!”',[returnToShift()]))],returnToShift('Finish the tables first')]))();}
 function lookAround(){
  if(waitingAtTable())return show('Customer','“I’m still beside table one.”',[['Return to my shift',()=>resumeWork()]]);
  const a=[];
  if(!did('ask')&&!waitingAtTable())a.push(['Talk to the customer',askWaitingCustomer]);
  if(!did('help'))a.push(['Check in with Sam',offerSamHelp]);
  a.push(['Look at the packing bench',packingBench]);
  a.push(['Watch the queue',act('watch',beginObservation)],['Talk to Mara about the queue',reportQueue],returnToShift());
  show('At the counter','The order bell rings. A row of sealed bags sits at the side of the stall.',a);
 }
 function reportQueue(){
  if(waitingAtTable())return resumeWork(did('customerChecked')?'The customer is waiting beside table one.':'Mara is at the green counter.');
  const report=act('report',()=>show('Mara','“What would you try?”',[
   ['Try a pickup sign',()=>agree('sign')],
   ['Have Sam greet arrivals',()=>agree('greet')],
   ['Find out more first',lookAround],returnToShift()]));
  function agree(idea){if(idea)suggestion=idea;
   act('proposal',()=>show('Mara', (suggestion==='greet'?'“I’ll pack while Sam greets people.” ':suggestion==='sign'?'“You decide where the sign goes.” ':'')+(did('three')?'“The tables are ready. Thanks! Let’s try your idea at the workbench and see what happens with the next six orders.”':'“Let’s try it once the tables are ready. Then use the workbench to test your idea with the next six orders.”'),[[did('three')?'Go to the workbench':'Finish the tables',did('three')?trialShift:()=>resumeWork()],returnToShift()]))();}
  if(did('proposal'))return agree();
  if(did('report'))return report();
  show('Mara · What did you notice?','“I’ve been packing orders. What’s happening out there?”',[
   ['People who paid are still queuing',report],['Customers can’t find pickup',report],
   ['Not much. Everyone’s just lining up for their food.',act('hint',()=>show('Mara','“Looks like a normal queue, doesn’t it? Follow someone who’s already paid by phone. Which queue do they join?”',[['Watch again',act('watch',beginObservation)],returnToShift()]))],
   returnToShift('Keep working')]);
 }
 function saveProposedSetup(){
  const state=store.state;
  if(!suggestion||state.trials.length||state.events.some(e=>e?.type==='plan'))return true;
  const plan={...state.plan,...(suggestion==='sign'?{sign:'pickup'}:{helper:'greet'})};
  if(commit({type:'plan',plan},'Idea ready to test.'))return true;
  journal();return false;
 }
 function trialShift(){if(pendingGuest())return talkDuringShift();if(waitingAtTable())return resumeWork(did('customerChecked')?'The customer is waiting beside table one.':'Mara is at the green counter.');act('trial',()=>{if(saveProposedSetup())walkTo('bench');})();}
 function breakScene(band){show(band?'A song by the river':'A moment to yourself',band?'You catch the last chorus by the stage. Mara has the tables covered.':'You reply to your messages while Mara covers the tables.',[['Return to Mara',checkIn]]);}
 function checkIn(){
  if(pendingGuest())return talkDuringShift();
  if(waitingAtTable())return resumeWork(did('customerChecked')?'The customer is waiting beside table one.':'Mara is at the green counter.');
  const a=[['Hand over and finish my shift',act('routine',routineReview)],['Ask if I can take a break',()=>show('Mara','“Yes, thanks for checking. I’ve got the tables covered. Enjoy the song and come back when you’re ready.”',[['Watch the band',act('breakBand',()=>breakScene(true))],['Check my phone',act('breakPhone',()=>breakScene(false))],['Stay at the stall',tables]])]];
  if(did('breakBand')||did('breakPhone'))a.splice(1,1);
  if(!progress.trained)a.push([did('training')?'Practise checking order numbers':'Ask to learn another job',act('training',()=>trainingRound(checkIn))]);
  a.push(['Step back into the market',()=>resumeWork()]);if(!did('proposal'))a.push([did('report')?'Suggest a change for the queue':'Mention the queue',reportQueue]);if(did('proposal'))a.unshift(['Try the change we discussed',trialShift]);
  if(!did('proposal'))a.unshift(a.pop());
  if(!did('help'))a.push(['Check in with Sam about the bags',offerSamHelp]);
  const cue=!did('help')?' Sam keeps stopping to find the right bag.':'';
  const training=!progress.trained&&!did('training')?' I still have to check the order numbers before pickup.':'';
  show('Mara · Tables ready','“Thanks for sorting the tables!'+cue+training+' Anything else before you go?”',a);
 }
 function gigSummary(){
  const actions={customerAnswer:'checked with Mara and gave the customer directions',customerRefer:'directed a customer to Mara',ask:'checked what the customer needed',help:'helped Sam sort bags',stock:'flagged low stock before it ran out',training:'asked to learn a new duty',report:'spoke up about the queue',proposal:'suggested a change'};
  const taken=Object.entries(actions).filter(([k])=>did(k)).map(([,v])=>v);
  return 'You completed the job Mara gave you.'+(taken.length?' You also '+taken.join(', ')+'. Which step did you choose for yourself?':' That’s reliable work. What else, if anything, did you notice?')+(did('phone')||did('band')?' Before you checked in, the crew had to find out whether the job was done. What would have helped them?':'')+(did('breakBand')||did('breakPhone')?' You agreed on cover before taking a break.':'')+(did('hint')?' Mara gave you a clue about phone orders.':'');
 }
 function routineReview(){
  if(store.state.paid&&store.state.revision===3)return shiftComplete();
show('End of shift · What did you notice?',gigSummary(),store.state.paid?[['Back to the market',close]]:[['Collect $18 and crew pass',()=>{if(commit('pay','Shift paid.'))shiftComplete();else journal();}]],'Taking initiative can mean noticing a need and choosing a useful next step. Checking priorities counts too.');}
 function welcomeToJuniper(){
  if(store.state.paid&&store.state.revision===3)return shiftComplete();

  if(queueCleared(store.state))return finishQueueShift();
  if(did("routine"))return routineReview();if(did("start")&&!store.state.accepted)return resumeWork();
  const resume=store.state.accepted;
  show('Welcome to the Night Markets',resume?'Welcome back to Juniper’s Kitchen. You can pick up where you left off.':'“I paid on my phone. Why am I still in this queue?”\n\nIt’s your first night at Juniper’s Kitchen. Find Mara at the green counter. The crew needs another pair of hands.',[[resume?'Return to the market':'Enter the market',()=>{
   if(!resume)return walkTo('mara');
   if(store.state.paid){close();return;}
   walkTo(store.state.tested?'mara':'bench');
  }]]);
  const art=document.createElement('img');
  art.className='juniper-welcome-art';
  art.alt='Juniper’s Kitchen and the noodle stall crew';
  art.style.cssText='display:none;object-fit:cover;object-position:left center';
  art.onload=()=>{art.style.display='block';};
  art.onerror=()=>{
   if(art.src.endsWith('rivalry-gate.jpg')){
    art.style.objectFit='contain';art.alt='Mara at Juniper’s Kitchen';
    art.src=new URL('./market-entrance/mara-portrait.png',import.meta.url).href;
   }else art.remove();
  };
  art.src=new URL('../modules/archon-careers/hosted/art/rivalry-gate.jpg',import.meta.url).href;
  dialog.querySelector('.market-kicker').replaceWith(art);
  const leave=dialog.querySelector('.market-close');leave.textContent='Back to activities';leave.onclick=()=>showInitiativeEntrance();
  dialog.scrollTop=0;
 }
 const dialog=document.createElement('dialog');dialog.id='market-dialog';dialog.setAttribute('aria-labelledby','market-dialog-title');document.body.append(dialog);
 const learningCss=document.createElement('link');learningCss.rel='stylesheet';learningCss.href=new URL('./market-initiative.css?v=curriculum-market-20261021',import.meta.url);document.head.append(learningCss);
 const learning=createInitiativeLearning({show,dialog,state:()=>store.state,trainingRound,record:event=>commit(event,'Practice saved.'),back:close});
 const initiativeChoices=createMarketLearningRoutes({show,dialog,storage,currentLearner,lobbyUrl:archonLobbyUrl});
 const teaching=createMarketTeaching({show,dialog,state:experienceState,complete:()=>{remember({review:true});if(store.state.paid)return agencyMara();if(!store.state.consolidated&&!commit('consolidate','Learning connection saved. Your reflection choices are optional.'))return journal();handover();},onMissingTrial:()=>store.state.trials.length?trialResults():agencySetup(),close,resources:()=>[['Help with my shift',thinkingGuide],['Five behaviours / recall',learning.resource],...(store.state.accepted?[['Discuss an idea / crew priorities',learning.opportunities],['My first gig / case note',caseNote]]:[]),['Replay intro',()=>welcome.intro()]]});
 const welcome=createMarketWelcome({show,dialog,introImage:()=>captureBriefing?.(0),help:()=>quietActions([['Help with my shift',thinkingGuide],['Five behaviours / recall',learning.resource]]),watch:beginObservation,close,startShift:()=>{if(store.state.accepted){close();return;}if(commit('accept','Shift started. Try an idea at the work bench, or ask the crew.')){if(openingObserved)commit('observe','Opening queue observed.');walkTo('bench');}else journal();}});
 let openingObserved=false;
 let introTimer=null;
 let visible=false,customerProgress=0,previousSolution=store.state.solution,lastAnnounced='',music=null,watching=0,observationHold=false,testing=0,noteDraft=null;
 hud.querySelector('#market-test').onclick=()=>show('Test this arrangement',describePlan(store.state.plan),[['Start the test',beginTrial]],'Watch four phone customers and two walk-up customers. Results appear after the group finishes.');
 const announce=text=>{lastAnnounced=text;hud.querySelector('#market-status').textContent=text;};
 function close(){stopMara();clearTimeout(introTimer);introTimer=null;const restore=observationHold;observationHold=false;if(restore)sync();dialog.classList.remove('market-entrance');onClose();dialog.close();}
 // Reset synchronously: a deferred close event must not erase fresh movement input.
 dialog.addEventListener('close',()=>{if(!dialog.open&&pendingGuest())sync();document.getElementById('scene').focus()});
 dialog.addEventListener('cancel',()=>{stopMara();clearTimeout(introTimer);const restore=observationHold;observationHold=false;if(restore)sync();onClose();});
 function show(title,body,choices=[],extra=''){if(chapterPlayback)endPreview();
  dialog.classList.toggle('juniper-talk',/^(Mara(?:$| ·)|Sam$|Customer$|A customer stops|At the green counter|A song by the river|A moment to yourself)/.test(title));
  clearTimeout(introTimer);introTimer=null;onPause();dialog.classList.remove('market-intro','market-arcade','market-teaching','market-entrance');delete dialog.dataset.marketTeachingStage;dialog.replaceChildren();const eyebrow=document.createElement('div');eyebrow.className='market-kicker';eyebrow.textContent=publicAdminReview?'PUBLIC ADMIN PREVIEW / NOT SAVED':'NIGHT MARKETS / PRACTICE';dialog.append(eyebrow);
  const h=document.createElement('h2');h.id='market-dialog-title';h.textContent=title;dialog.append(h);
  const p=document.createElement('p');p.className='market-body';p.textContent=body;dialog.append(p);if(title==='Mara’s roster and order record'){const figure=document.createElement('figure');figure.className='market-record-author';const portrait=document.createElement('img');portrait.src=new URL('./assets/community-cast-20260927/mara-portrait.png',import.meta.url).href;portrait.alt='Mara, Juniper’s Kitchen owner and record author';portrait.width=portrait.height=112;const caption=document.createElement('figcaption');caption.textContent='Mara · Juniper’s Kitchen';figure.append(portrait,caption);p.before(figure);}
  if(extra){const note=document.createElement('p');note.className='market-note';note.textContent=extra;dialog.append(note);}
  const actions=document.createElement('div');actions.className='market-choices';dialog.append(actions);
  for(const [text,action,disabled]of choices){const b=document.createElement('button');b.textContent=text;b.disabled=Boolean(disabled);b.onclick=action;actions.append(b);}
  const leave=document.createElement('button');leave.className='market-close';leave.textContent='Back to the market';leave.onclick=close;dialog.append(leave);
  if(dialog.classList.contains('juniper-talk')||title==='Job done · Well done!'){
   const log=createTracker();drawTracker(log);dialog.append(log);
  }
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
  (actions.querySelector('button:not(:disabled)')||leave).focus();
 }
 function commit(type,success){if(publicAdminReview&&['pay','research-fee'].includes(typeof type==='string'?type:type?.type)){announce('Public preview: no wages or fees are paid or saved.');return false;}const snapshot=experienceState(),before=snapshot.badges;const ok=store.dispatch(type);sync();if(ok){
   if((typeof type==='string'&&(type.startsWith('gig:')||type==='run-trial'))||type?.type==='initiative-action')queueMicrotask(()=>celebrateChange(snapshot,type));
const gained=store.state.badges.filter(b=>!before.includes(b));announce(success+(gained.length?' · Game badge: '+gained.map(b=>BADGES[b][0]).join(', '):''));}else if(store.error)announce(store.error);return ok;}
 function mara(){
  if(did('start')&&!store.state.accepted)return talkDuringShift();
  const s=store.state;if(s.revision===3)return agencyMara();if(s.revision===2)return researchMara();
  if(!s.accepted)show('Mara: “You made it.”','“First market with phone preorders. Great for sales… but nobody knows where to collect. Want a short shift helping people find their food?”',[
   ['Take the shift',()=>{if(commit('accept','Shift started. Ask the waiting customer or try a collection sign.')){close();}else journal();}]
  ],'Fictional practice pay: $20 gross, $2 community tax, $18 to you. No timer. Asking for help and retrying do not reduce your pay. You can explore first.');
  else if(!s.solution)show('“Make collection clear.”','“The pickup point is at the right end of the counter. Talk to the waiting customer, try a sign here, or ask Sam to help. Watch what happens.”',[
   ['Try a sign on the counter',()=>{if(commit('sign-hidden','The sign is up, but the queue still cannot see it.')){show('“I still can’t see where to go.”','The customer is behind the queue. The counter sign is blocked. You can move it to the path or ask Sam to guide people.',[['Move the sign to the path',()=>solve('sign-clear')],['Go and ask Sam',close]]);}else journal();},s.attempted],
   ['Put a clear pickup sign beside the path',()=>solve('sign-clear')]
  ]);
  else if(!s.paid)show('“That’s working!”',s.solution==='helper'?'“Sam is guiding people to collection. You found a way to share the job.”':'“People can see the sign from the path. They know where to collect.”',[
   ['Finish the shift · receive $18',()=>{if(commit('pay','Paid once: $18 to your wallet; $2 to the local practice community fund.'))show('First shift, done.','Mara: “Thanks. You can explore more Initiative activities at the market entrance.”',[
    ['Explore Initiative activities',()=>showInitiativeEntrance()],['Explore the market',close],['Open my journal',journal]
   ],'Practice receipt: $20 gross − $2 community tax = $18 net. The community lantern is now lit. Save, choose a small keepsake, or take a free stage break.');else journal();}]
  ]);
  else show('“Good to see you again.”','“Your first shift is already paid. You can revisit the Initiative activities at the market entrance.”',[['Explore Initiative activities',()=>showInitiativeEntrance()],['See my market journal',journal]]);
 }
 function quietActions(items){const details=document.createElement('details');details.className='market-teaching-resources';const summary=document.createElement('summary');summary.textContent='Optional help & resources';details.append(summary);for(const [label,action]of items){const button=document.createElement('button');button.textContent=label;button.onclick=action;details.append(button);}dialog.querySelector('.market-choices').after(details);}
 function maraIntro(){return store.state.accepted?agencyMara():tables();}
 function agencyMara(){
  if(store.state.paid&&store.state.revision===3)return shiftComplete();

  if(queueCleared(store.state))return finishQueueShift();
  if(did("routine"))return routineReview();
  const s=store.state;
  if(!s.accepted)return maraIntro();
  if(s.paid){show('Your shift is paid','Your experiment is part of the record, including anything that did not work. Revisit your case note or use your crew pass.',[['My first gig / case note',caseNote]]);appendMarketShiftProgress(dialog,s);quietActions([['Five behaviours / recall',learning.resource],['Replay the learning review',()=>teaching.debrief({restart:true})],['Help with my shift',thinkingGuide]]);return;}
  if(!s.trials.length||!s.tested)return walkTo('bench');
  if(!s.reviewed)return trialResults();
  return consolidation();
 }
 function agencySetup(){
  if(store.state.paid&&store.state.revision===3)return shiftComplete();

  if(queueCleared(store.state))return finishQueueShift();
  if(did('routine'))return routineReview();
  const s=store.state;
  if(!s.accepted&&s.revision===3){
   if(waitingAtTable())return resumeWork('The customer beside table one is waiting for your reply.');
   if(pendingGuest())return show('Customer','“I’m waiting at table one.”',[returnToShift()]);
   if(did('three')&&did('proposal')){if(commit('gig:trial','Starting your agreed trial.'))return saveProposedSetup()&&agencySetup();return journal();}
   if(did('start'))return resumeWork(did('proposal')?'Mara has agreed to a trial once the remaining tables are ready.':'Talk to Mara if you have an idea to try here.');
   return walkTo('mara');
  }
if(!s.accepted)return show('Stall setup','Speak to Mara about the role and workplace boundaries first.');
  if(s.paid)return show('Shift handed over','Your trial arrangements are saved in your case note. You can revise your reflection choices or start another practice from the journal.',[['My first gig / case note',caseNote]]);
  if(s.trials.length>=12)return trialResults();
  if(testing>0)return show('The next customers are arriving','Return to the world to watch it finish. Changes can wait until you have seen the result.');
  show(s.trials.length?'Try another setup':'The next six orders',s.trials.length?'Start from your last setup. What would you keep or change?':suggestion==='greet'?'Sam is set to greet arrivals. What do you expect to happen at the bench?':suggestion==='sign'?'Your pickup sign is on the counter. Where would you put it?':'How will you arrange the stall? Sam can only do one job at a time.',[]);
  const form=document.createElement('div');form.className='market-form';const selects={},rows={};
  for(const [key,options]of Object.entries(PLAN_OPTIONS)){
   const label=document.createElement('label');label.textContent={sign:'Sign wording',position:'Sign position',collection:'Where will customers collect?',helper:'What will Sam do?'}[key];
   const select=document.createElement('select');select.id='plan-'+key;select.setAttribute('aria-label',label.textContent);
   for(const [value,text]of Object.entries(options)){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);}select.value=s.plan[key];
   selects[key]=select;rows[key]=label;label.append(select);form.append(label);
  }
  const actions=dialog.querySelector('.market-choices');actions.before(form);
  const preview=document.createElement('p');preview.className='market-arrangement-preview';preview.setAttribute('aria-live','polite');form.append(preview);
  const current=()=>arrangementChoices(Object.fromEntries(Object.entries(selects).map(([key,select])=>[key,select.value])));
  const apply=()=>{const changed=Object.keys(current()).some(key=>current()[key]!==store.state.plan[key]);if(!applyArrangement(store,current())){journal();return false;}if(changed)customerProgress=0;sync();return true;};
  const run=document.createElement('button');run.textContent='Try this with next customers';run.className='market-arrangement-primary';run.onclick=()=>{if(canTryArrangement(store.state,current())&&apply())beginTrial();};actions.append(run);
  const save=document.createElement('button');save.textContent='Apply setup · investigate first';save.className='market-arrangement-secondary';save.onclick=()=>{if(apply())planReady();};const optionalSetup=document.createElement('details');optionalSetup.className='market-teaching-resources';const setupSummary=document.createElement('summary');setupSummary.textContent='Investigate first / previous trials';optionalSetup.append(setupSummary,save);actions.after(optionalSetup);
  function previewChoices(){const plan=current();rows.position.hidden=!showSignPosition(plan);preview.textContent='Your setup: '+[PLAN_OPTIONS.sign[plan.sign],...(showSignPosition(plan)?[PLAN_OPTIONS.position[plan.position]]:[]),PLAN_OPTIONS.collection[plan.collection],PLAN_OPTIONS.helper[plan.helper]].join(' · ');run.disabled=!canTryArrangement(store.state,plan);}
  Object.values(selects).forEach(select=>select.onchange=previewChoices);previewChoices();
  if(s.trials.length){const results=document.createElement('button');results.textContent='Compare my trial results';results.onclick=trialResults;optionalSetup.append(results);}
  if(s.trials.length>=12){const note=document.createElement('p');note.textContent='You have tried twelve groups of customers. Review what happened and hand over to Mara for your full wages.';form.append(note);}
  for(const [title,act] of [['Ask Sam about packing',sam],['Ask a customer',customer],['Discuss a suggestion with Mara',learning.opportunities]]){
   const btn=document.createElement('button');btn.textContent=title;btn.onclick=act;optionalSetup.append(btn);
  }
  setupCards(dialog,selects,rows,form,preview,run,previewChoices);
  const deck=dialog.querySelector('.shift-deck');
  deck.classList.add('jk-pairs');
  const cards=[...deck.children];
  deck.append(cards[4],cards[2],cards[5],cards[3]);
  const updateRun=()=>{run.textContent=run.disabled?'Change one setting to try again':'Watch the next customers →'};
  updateRun();dialog.querySelectorAll('.shift-deck,.shift-options').forEach(group=>group.addEventListener('click',updateRun));
  directions.hidden=true;directions.onload=null;
 }
 let arrangementReady=false;
 function planReady(){
  arrangementReady=true;sync();
  show('Setup applied · customers have not started','Your setup is in the stall. You can speak to the customer or Sam, or inspect the queue before testing.',[],'When ready, choose Start the test at the queue or return to the workbench. Trials cost nothing.');
 }
 function beginTrial(){
  const s=store.state;if(!s.accepted||s.paid||s.tested||s.trials.length>=12||testing>0||watching>0)return;
  arrangementReady=false;close();testing=.01;customerProgress=0;sync();announce('Test started: watch where the six customers go.');
 }
 function queueCleared(state){
  const result=state.trials.at(-1)?.outcome;
  return state.tested && result?.pickup===4 && result.ordering===2 && result.packed===6;
 }
 function finishQueueShift(){
  const state=store.state;
  if(publicAdminReview)return show('Job done · Queue cleared','All six orders are ready. Practice rewards appear on the student shift.');
  if(!state.paid){
   if(!state.reviewed && !commit('inspect-trial','Queue result saved.'))return journal();
   if(!store.state.consolidated && !commit('consolidate','Shift summary saved.'))return journal();
   if(!commit('pay','Practice wages and crew pass awarded.'))return journal();
  }
  return shiftComplete();
 }
 function crewScene(result,stage='rush'){
  const tables=stage==='tables',team=stage==='team';
  const clear=result?.pickup===4&&result.ordering===2&&result.packed===6;
  const scene=make('section','jk-scene');
  const complete=tables||team||clear;
  scene.dataset.resolved=String(complete);
  const rail=make('div','jk-rail');rail.setAttribute('aria-hidden','true');
  const labels=tables?['🍽️','🍽️','🍽️']:team?['🧾','🛍️','🤝']:['📱','📱','📱','📱','🚶','🚶'];
  labels.forEach((icon,i)=>{
   const reached=complete||(i<4?i<result.pickup:i-4<result.ordering);
   const spot=make('span',reached?'lit':'');
   spot.style.setProperty('--seat',i);
   spot.append(make('i','',tables?'◌':team?'⏳':'😟'),make('b','',clear?'😊':reached?icon:'😕'));
   rail.append(spot);
  });
  const caption=tables?'Mara · “Three tables ready for the next families. Thanks!”':
   team?'Sam · “You sorted the bags. I could keep packing!”':
   clear?'🍜  Sam · “Look! They’re eating already. We did it!”':
   result.packed<6?'Sam · “I’ve still got '+(6-result.packed)+' to pack.”':
   result.pickup<4?'Customer · “My bag’s ready. Where do I collect it?”':
   'Customer · “I’m still waiting to order.”';
  scene.append(rail,make('strong','',caption));
  if(result&&!clear)scene.append(make('small','',result.pickup+' found pickup · '+result.ordering+' could order · '+result.packed+' bags ready'));
  dialog.querySelector('.market-body').before(scene);
 }
 function serviceReceipt(state){
  const latest=state.trials.at(-1),previous=state.trials.at(-2);
  if(!latest)return;
  const strip=document.createElement('section');
  strip.className='quay-receipt';
  strip.setAttribute('aria-label','Group '+state.trials.length+' results');
  for(const [key,label,max] of [['pickup','Found pickup',4],['ordering','Could order',2],['packed','Bags ready',6]]){
   const cell=document.createElement('div'),total=document.createElement('strong'),caption=document.createElement('span');
   const value=latest.outcome[key];total.textContent=value+' / '+max;caption.textContent=label;
   cell.append(caption,total);
   const track=document.createElement('div');track.setAttribute('aria-hidden','true');
   for(let i=0;i<max;i++){const mark=document.createElement('i');mark.className=i<value?'ready':'';track.append(mark);}
   cell.append(track);
   if(previous){
    const diff=value-previous.outcome[key];
    const old=make('small',diff>0?'jk-up':diff<0?'jk-down':'',diff===0?'No change':(diff>0?'▲ +':'▼ ')+diff+' from '+previous.outcome[key]);
    cell.append(old);
   }
   strip.append(cell);
  }
  dialog.querySelector('.market-body').after(strip);
 }
 function trialResults(){
  const s=store.state,t=s.trials.at(-1);if(!t)return agencySetup();
  const {pickup,ordering,packed}=t.outcome;
  if(queueCleared(s))return finishQueueShift();
  const response=pickup<4?'“I paid on my phone. I queued all that time just to ask where to go.”':ordering<2?'“I could see the pickup crowd. I couldn’t get through to order.”':'Sam: “They found us, but we still had '+(6-packed)+' to pack.”';
  const inspect=()=>t.inspected||commit('inspect-trial','Trial checked.');
  const cause=impact(t);
  show('Dinner rush · group '+s.trials.length,response,[

   ...(s.trials.length<12?[['Adjust the setup',()=>{if(inspect())agencySetup();else journal();}]]:[]),
   ...(guideReady(experienceState())?[['What’s left to try?',badgeGuide]]:[]),
   ['Talk it through and hand over',()=>{if(inspect())consolidation();else journal();}],
   ...(!publicAdminReview?[['Finish shift · review later',finishQueueShift]]:[])
  ],(cause||'The bell rang while phone customers were waiting in the ordering line.')+' '+(s.trials.length===12?'That was the last group. What would you tell Mara?':'What might you change? Your pay stays the same.'));
  crewScene(t.outcome);
  serviceReceipt(s);
  const extras=[['stock','Next rush · packing bench',learning.stock],['help','Help Sam sort supplies',learning.helpCrew],['training','Ask Mara for training',learning.train]];
  quietActions([...extras.filter(([id])=>!did(id==='training'?'training':id)&&!s.initiativeEvidence.some(e=>e.action===id||id==='training'&&e.action==='training')).map(([,name,fn])=>[name,fn]),['Compare trials and reflect',caseNote],['Investigate at the stall',close]]);
  dialog.querySelector('.market-teaching-resources summary').textContent='Extra crew challenges and trial history';
 }
 function consolidation(){const s=store.state;if(!s.reviewed)return trialResults();if(s.consolidated&&!s.paid)return handover();teaching.debrief();}
 function handover(){const s=store.state;
  show('Your experiment counts',did('trial')?gigSummary():'Mara: “Thanks for trying it and checking the result. We can use what you found. Your agreed wages are ready.”',[
   ['Finish the shift · receive $18 and crew pass',()=>{if(commit('pay','Paid $18 after $2 community tax. Crew pass earned for the agreed work.'))shiftComplete();else journal();},s.paid],
  ]);appendMarketShiftProgress(dialog,s);quietActions([['My first gig / case note',caseNote],['Five behaviours / recall',learning.resource]]);
 }
 function roundLearning(state){
  const next=[
   'Look ahead to the next rush and tell Mara if supplies are running low.',
   'Try a change to the pickup process and check who it helps.',
   'Tell Mara what you noticed and explain your suggestion.',
   'Ask Sam what would help while orders are being packed.',
   'Ask Mara to teach you a new task under supervision.'
  ];
  const counts=practiceTotals(state);
  return INITIATIVE_BEHAVIOURS.map((behaviour,index)=>{
   const actions=practiceEvidence(state)[index];const examples=new Set(actions.map(e=>e.text));
   const {attempts,correct}=counts[index];
   const guided=actions.some(e=>e.hint);
   const status=examples.size?(guided?'Practised with a clue':'Practised in the shift'):attempts?'Explored in Crew Recall':'Still to explore';
   const evidence=[...examples];
   if(attempts)evidence.push('Crew Recall: '+correct+' correct from '+attempts+' attempts.');
   if(!examples.size)evidence.push(index===1&&state.events.includes('gig:proposal')?'Idea proposed. Try it and check the result.':'Try next: '+next[index]);
   return {term:behaviour.term,meaning:behaviour.meaning,status,evidence};
  });
 }
 function certificatePdf(rows){
  // All drawing commands use ASCII, so offsets are also byte offsets.
  const clean=value=>String(value).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^ -~]/g,' ');
  const escape=value=>clean(value).replace(/[()\\]/g,'\\$&');
  const ink='0.08 0.23 0.21',muted='0.23 0.31 0.29',gold='0.90 0.71 0.35';
  const ops=[];
  function rect(x,y,w,h,color){ops.push(color+' rg '+[x,y,w,h].join(' ')+' re f');}
  function write(x,y,size,str,bold=false,color=ink){ops.push('BT /'+(bold?'B':'R')+' '+size+' Tf '+color+' rg 1 0 0 1 '+x+' '+y+' Tm ('+escape(str)+') Tj ET');}
  function wrap(text,max){const lines=[''];for(const word of clean(text).split(/\s+/)){const i=lines.length-1;if(lines[i]&&lines[i].length+word.length+1>max)lines.push(word);else lines[i]+=(lines[i]?' ':'')+word;}return lines;}
  rect(0,0,595,842,'0.99 0.98 0.95');rect(0,713,595,129,ink);rect(0,710,595,3,gold);
  write(32,808,10,'CAREER EMPIRE   /   YEAR 12 CAREERS AND EMPLOYABILITY',true,gold);
  write(32,765,29,'Practice certificate',true,'1 1 1');
  write(32,738,13,"Initiative at Juniper's Kitchen",false,'1 1 1');
  write(32,682,15,'Well done on completing your shift!',true);
  write(32,661,11,'Practice pay: $18 net     |     Crew pass earned     |     Topic: Initiative');
  write(32,639,10,'Name: ____________________________________     Class: ____________________');
  let y=610;
  for(const row of rows){
   write(32,y,13,row.term.charAt(0).toUpperCase()+row.term.slice(1),true);
   y-=17;write(32,y,10,row.status.toUpperCase(),true,muted);
   for(const line of wrap(row.meaning,96)){y-=14;write(32,y,10,line);}
   for(const detail of row.evidence.slice(0,1))for(const line of wrap(detail,96).slice(0,2)){y-=13;write(32,y,10,line,false,muted);}
   y-=22;
  }
  rect(32,57,531,1,gold);write(32,40,10,'One example per behaviour. This simulation records practice. Use a real experience in your Portfolio.');
  const stream=ops.join('\n')+'\n';
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
  let pdf='%PDF-1.4\n';const offsets=[0];
  objects.forEach((object,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+object+'\nendobj\n';});
  const xref=pdf.length;pdf+='xref\n0 7\n0000000000 65535 f \n'+offsets.slice(1).map(offset=>String(offset).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  return pdf;
 }
 function downloadCertificate(rows){
  const url=URL.createObjectURL(new Blob([certificatePdf(rows)],{type:'application/pdf'}));
  const link=document.createElement('a');link.href=url;link.download='Junipers-Kitchen-Initiative-Certificate.pdf';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 function encoreCase(second=false){
  const scene=second?'A gust lifts the corner of the menu. Two people turn away from the stall while Sam is taking an order.':'You’re setting tables. Two customers hold receipts marked 18. One has a bag already. Sam is calling 18 again.';
  const scenarios=second?[
   ['Ask the people leaving what they needed','They thought the stall had closed. You tell Mara, who secures the menu. How could you check whether that helped?'],
   ['Straighten the menu when I finish','The menu looks tidy again. The next gust lifts it and another couple stops short. What would make the change last?'],
   ['Tell Mara what I saw as she finishes the order','Mara clips the menu down. People stop to read it. What could you ask before deciding why the first two left?']
  ]:[
   ['Point the second customer to pickup','Both customers are now at pickup. Sam still has two receipts with the same number. What information was missing?'],
   ['Tell Sam about the two receipts','Sam checks the times. One receipt is from lunch. The second customer gets dinner without a mix-up. What made that worth mentioning?'],
   ['Finish this table and listen for the next call','Sam calls 18 again. Both customers answer. What could you tell Sam without taking over the order?']
  ];
  show(second?'One more rush · the river breeze':'One more rush · order 18',scene,scenarios.map(([choice,result])=>[choice,()=>show('What happened next?',result,[
   ['Try another response',()=>encoreCase(second)],['Switch scene',()=>encoreCase(!second)],['Back to my shift summary',shiftComplete]
  ],'Where else might you notice something like this?')]),'Quick practice · your saved shift and pay stay the same.');
 }
 function openInitiativeNotes(){
  const paid=store.state.paid&&store.state.revision===3;
  initiativeChoices({welcome:paid?shiftComplete:showInitiativeEntrance,mara:close,
   notesReturnLabel:paid?'Back to my shift summary':'Back to Initiative activities'}).byId.notes();
 }
 function revisitShift(){
  const state=store.state;
  if(state.paid)return shiftComplete();
  if(state.consolidated)return handover();
  if(state.reviewed&&state.tested)return teaching.debrief();
  return agencyMara();
 }
 let rushPlan=null;
 const stations={
  ticket:[0,-3.55,'Check the receipt with Mara','Mara has a phone receipt for you at Juniper’s counter.'],
  supplies:[2.75,-3.38,'Check the packing bench','The packing bench is beside the numbered bags.'],
  team:[1.25,-3.42,'Coordinate with Sam','Sam is behind the green counter.'],
  huddle:[0,-3.55,'Brief the crew','Meet Mara at the counter to plan the rush.'],
  lead:[4.21,-1.74,'Run the new rush','The workbench is beside the stage.']
 };
 function setDuty(duty,fields={}){
  const before=experienceState();before.practice={...progress};remember({...fields,duty});if(store.state.paid&&!reviewMode)marketStudioReward?.(progress);sync();celebrateChange(before,'duty');
 }
 function trainingRound(done,repeat=false){
  const number=repeat?20:19;
  const wrong=()=>show('Mara · Check the whole ticket','“The lunch and dinner numbers repeat. Look at the time and the order number before we pass the bag over.”',[['Check the ticket again',()=>trainingRound(done,repeat)]]);
  show('Mara · Check an order with me','“You match the ticket. I’ll hand over the food. Tonight’s orders are on the shelf beside me.”',[
   ['#19 · 12:15 pm',wrong],
   ['#20 · 6:15 pm',number===20?match:wrong],
   ['#19 · 6:15 pm',number===19?match:wrong],
   [repeat?'Return to the market':'Return to Mara',done]
  ],'PHONE RECEIPT   /   #'+number+'   /   6:15 pm');
  dialog.querySelector('.market-note').classList.add('jk-receipt');
  function match(){
   remember({trained:true});show('Mara · Ticket matched','“That’s the one. You checked both details and kept the dinner order out of the lunch mix-up.”',[
    [repeat?'Check the packing bench':'Return to Mara',()=>{if(repeat){setDuty('supplies');close()}else done()}]
   ]);tone();
  }
 }
 function beginDuty(supervise=false){
  if(!store.state.paid||publicAdminReview)return;
  if(progress.duty&&stations[progress.duty]){sync();close();return}
  if(supervise&&!progress.trusted)return options();
  const all=practiceEvidence(experienceState()).every(row=>row.length);
  show(supervise?'Shift 3 · Rush supervisor':'Shift 2 · Trusted crew',supervise?
   (all?'“All five skills in action. Will you lead the rush?”':'“I saw how you handled that last order. Will you lead our next rush?”'):
   'Mara waves you over. “I need someone I can trust on collection. Can you check a dinner order with me and help Sam get ready?”',[
    [supervise?'Take the lead':'Join the crew',()=>{rushPlan=null;setDuty(supervise?'huddle':'ticket',supervise?{lead:true}:{});close()}],
    ['Another time',options]
   ],'Bonus practice · Keep your $18 and crew pass. You can pause at any point.');
 }
 function stationAction(){
  switch(progress.duty){
   case 'ticket':return trainingRound(close,true);
   case 'supplies':return show('Six tickets on the rail','Two folded bags are left in the rack. The bell rings again.',[
    ['Start calling numbers',()=>show('Sam · Hold up','“I’ve packed two. Four orders have nothing to go in yet.”',[['Take another look',stationAction]])],
    ['Ask Mara about spare bags',()=>{setDuty('team',{stock:true});show('Mara','“Good timing. Here’s the spare bundle. Sam’s trying to juggle two jobs.”',[['Go back to the stall',close]])}],
    ['Count again',()=>show('Packing bench','Six order slips. Two bags. The spare box is under Mara’s counter.',[['Back to the bench',stationAction]])]
   ]);
   case 'team':return show('Sam · Two jobs at once','“I’ve got the noodles. People keep asking me about pickup and I still need to sort those bags.”',[
    ['Offer to sort the bags while Sam packs',()=>{setDuty(null,{team:true,trusted:true});show('Trusted crew · Shift 2 complete','Sam gets the bags out on time. Mara hands you the next roster. “Want to coordinate the rush?”',[
     ['Take the supervisor shift',()=>beginDuty(true)],['Finish here',close],['Back to my shift summary',shiftComplete]]);crewScene(null,'team')}],
    ['Ask Sam to greet everyone',()=>show('The packing line stalls','Customers reach the counter sooner, but nobody is packing. Sam needs a hand.',[['Try a different role',stationAction]])],
    ['Take over payments',()=>show('Mara','“Leave the till with me. What else needs doing?”',[['Talk to Sam',stationAction]])]
   ]);
   case 'huddle':return show('Brief the crew','Four customers paid by phone. Two need to order. Both groups use the front counter, and Sam greets arrivals. What will you change first?',[
    ['Keep pickup at the front and put a sign on the counter.',()=>brief('sign')],['Move pickup to the side so the front is just for orders.',()=>brief('side')],['Have Sam pack orders instead of greeting customers.',()=>brief('pack')]
   ]);
   case 'lead':return supervisorBench();
  }
 }
 function brief(idea){
  setDuty('lead',{plan:idea});
  const briefing={
   sign:'We’ll mark pickup with a sign. Both groups will still come to the same counter.',
   side:'I’ll take orders at the front. Phone customers will collect at the side.',
   pack:'Sam will help me pack. Who will direct customers when they arrive?'
  };
  show('Mara · Your call','“'+briefing[idea]+' Try it at the workbench.”',[['Go to the workbench',close]]);
 }
 function supervisorBench(){
  rushPlan??={sign:progress.plan==='sign'?'pickup':'none',position:'counter',collection:progress.plan==='side'?'side':'front',helper:progress.plan==='pack'?'packing':'greet'};
  const toggle=(key,a,b)=>{rushPlan[key]=rushPlan[key]===a?b:a;supervisorBench()};
  const p=rushPlan;
  show('Shift 3 · Your setup','Can four phone customers collect, two walk-ups order and six bags be ready together?',[
   ['Sign · '+(p.sign==='none'?'none':p.position==='approach'?'on the path':'on the counter'),()=>{if(p.sign==='none'){p.sign='pickup';p.position='counter'}else if(p.position==='counter')p.position='approach';else p.sign='none';supervisorBench()}],
   ['Pickup · '+p.collection,()=>toggle('collection','side','front')],
   ['Sam · '+(p.helper==='greet'?'greeting':'packing'),()=>toggle('helper','greet','packing')],
   ['Start the rush',()=>{close();testing=.01;customerProgress=0;sync()}]
  ],'Tap a setting to change it. You can run another group.');
 }
 function supervisorResult(){
  const outcome=evaluatePlan(rushPlan),won=outcome.pickup===4&&outcome.ordering===2&&outcome.packed===6;
  const previous=progress.lastRush;
  const history=[...(previous?[{outcome:previous}]:[]),{outcome}];
  const recovered=won&&previous&&!previous.effective;
  const lastPlan={...rushPlan};
  setDuty(won?null:'lead',{test:true,supervised:won||progress.supervised,lastRush:outcome,winning:won?lastPlan:progress.winning});
  if(won){rushPlan=null;celebrationTime=12;service.levelUp(practiceEvidence(experienceState()).filter(row=>row.length).length,true);tone(true)}
  show(won?(recovered?'Comeback · Rush cleared':'Rush supervisor · All six served'):'What held things up?',won?'Mara pins the new setup to the roster. “Everyone got through and Sam kept up. Where else could you try that idea?”':outcome.facts.slice(3).join(' ')||'The phone customers couldn’t tell which queue to join.',[
   ...(won?[['Finish here',close],['Make a difference',()=>realExample()]]:[['Change my setup',supervisorBench]]),['My shift summary',shiftComplete]
  ],'Extra practice · your first shift results stay in your journal.');
  crewScene(outcome);
  serviceReceipt({trials:history});
 }
 function options(){
  const s=store.state;
  const a=[[progress.duty?'Resume '+(['lead','huddle'].includes(progress.duty)?'shift 3':'shift 2'):progress.supervised?'Replay rush supervisor':progress.trusted?'Shift 3 · Rush supervisor':'Shift 2 · Trusted crew',()=>beginDuty(!!progress.trusted)],
   ['One more rush · quick stories',()=>encoreCase()],['Market arcade',()=>showInitiativeEntrance('games')],
   ['Portfolio · use a real example',realExample],
   ['My practice certificate (PDF)',()=>downloadCertificate(roundLearning(experienceState()))],['Back to Initiative activities',()=>showInitiativeEntrance()]];
  if(progress.duty)a.splice(1,0,['End bonus practice',()=>{rushPlan=null;setDuty(null);shiftComplete()}]);
  else if(progress.trusted)a.splice(1,0,['Replay trusted crew',()=>beginDuty(false)]);
  show('Where to next?',s.encore?'Your crew ticket is in your collection.':'Your crew pass is ready. Walk to the band for a dedication.',a,'For your Portfolio, choose something you actually did at school, at work or in the community.');
 }
 function rewardTicket(s,count){
  const ticket=make('section','jk-ticket');
  ticket.setAttribute('aria-label','Your practice rewards');
  const amount=make('button',''),pass=make('button','');
  amount.append(make('small','','PRACTICE PAY'),make('strong','',money(VALUES.gross-VALUES.tax)+' earned'),make('span','','Open wallet →'));
  pass.append(make('small','','THE LATE SHIFT'),make('strong','',s.encore?'Ticket stub':'Crew pass'),make('span','',s.encore?'Replay encore →':'Find the band →'));
  amount.onclick=()=>wallet();
  pass.onclick=()=>{show('Your crew pass','The band has a dedication for the Juniper crew. Walk to the front-right corner of the stage, to the right of Juniper’s Kitchen.',[
   ['Head to the stage',()=>{close();hud.querySelector('#market-objective').textContent='Stage → Walk to the front-right corner of the stage and choose '+(s.encore?'Replay crew celebration.':'Use crew pass.')}],
   ['My shift summary',shiftComplete]
  ])};
  ticket.append(amount,pass);
  if(!reviewMode&&s.paid&&openStudio&&marketStudioReward){
   const rights=marketStudioReward(progress);
   if(rights.hair){
    const upgrade=make('button','jk-studio');
    upgrade.type='button';
    const reward=rights.complete?'Full wardrobe · 16 outfits':rights.uniform?'Work outfits and hairstyles':'Dress ups · hairstyles and colours';
    upgrade.append(make('small','','GAME UPGRADE · AVATAR STUDIO'),make('strong','',reward),
     make('span','','You showed initiative in '+rights.count+(rights.count===1?' way':' ways')+'. You choose how your character looks.'),
     make('span','','Customise my character →'));
    upgrade.onclick=()=>{close();openStudio()};
    ticket.append(upgrade);
   }
  }
  dialog.querySelector('.market-body').before(ticket);
  dialog.querySelector('.market-kicker').textContent='JUNIPER CREW   /   '+count+' OF 5 PRACTISED'+(reviewMode?'   /   REVIEW ONLY':'');
 }
 function wallet(feedback=''){
  const s=store.state;
  const change=(event,message)=>()=>{if(commit(event,message))wallet(message);else journal()};
  show('My market wallet',feedback||'Your shift earned $20. After $2 community tax, you took home $18. What do you want to do with it?',[
   ['Browse Little Finds',shop],
   ['Save $5',change('save','You moved $5 into savings. You can take it out again.'),s.wallet<VALUES.save],
   ['Withdraw $5',change('withdraw','You moved $5 back to your wallet.'),s.savings<VALUES.save],
   [s.donated?'Community lantern lit':'Give $2 to light the community lantern',change('donate','You lit the community lantern. Look for its glow in the market.'),!!s.donated||s.wallet<VALUES.donation],
   ['My shift summary',shiftComplete]
  ],'Practice money only. Your badge count does not affect your pay.');
  const balances=make('div','jk-balances');
  balances.append(make('strong','','Wallet '+money(s.wallet)),make('strong','','Saved '+money(s.savings)));
  dialog.querySelector('.market-body').before(balances);
 }
 const transferPrompts=[
  'Before a school event, what might run out? How could you check early and let the organiser know?',
  'Where do people get stuck at school? Ask to test one small change. How would you tell if it helped?',
  'Think of a team decision coming up. What have you noticed that the group might have missed? Who could you tell?',
  'Who is juggling two jobs in your group? Ask what would help and agree on one task you can take.',
  'What new job could you ask to learn at school or work? Who could show you, and what would you still need to check?'
 ];
 function myMoment(i){
  const examples=practiceEvidence(experienceState())[i];
  const entry=examples.at(-1);
  show(titleFor(i),entry?entry.text:INITIATIVE_BEHAVIOURS[i].meaning,[
   ...(!entry?[['What’s left to try?',badgeGuide]]:[]),
   ['Try this beyond Juniper',()=>realExample(i)],
   ['My shift summary',shiftComplete]
  ],entry?(entry.hint?'Practised with a clue. ':'')+INITIATIVE_BEHAVIOURS[i].meaning:'Still to explore. You can practise this on another shift.');
  const badge=logo(i);badge.className='jk-medal';dialog.querySelector('h2').before(badge);
 }
 function realExample(index){
  const i=Number.isInteger(index)?index:Math.max(0,practiceEvidence(experienceState()).findIndex(r=>r.length));
  show('Make a difference',transferPrompts[i],[
   ['I have a real example · Open Portfolio',()=>{
    const href=initiativeChoices({welcome:showInitiativeEntrance,mara:close}).byId.portfolioHref;
    if(href)location.assign(href);else show('Portfolio unavailable','Keep your example for your next lesson.',[['My shift summary',shiftComplete]]);
   }],
   ['Try a different idea',()=>realExample((i+1)%5)],
   ['My shift summary',shiftComplete]
  ],'Without looking at the badges, tell a partner what you noticed, what you did and who benefited. Which behaviour fits? Use your own experience in your Portfolio. A simulated shift is practice.');
 }

 function shiftComplete(){
  const state=experienceState(),rows=roundLearning(state),count=practiceEvidence(state).filter(r=>r.length).length;
  let line=state.trials.length?'You tested a change. What did the result tell you?':'Three tables ready. What did you notice while you worked?';
  if(queueCleared(state))line=state.trials.length>1?'Comeback! You changed the setup and all six orders were ready. What helped?':'All six orders ready. Which decision helped the crew keep up?';
  else if(did('customerAnswer'))line='You kept your promise. The customer found pickup and missed the queue.';
  else if(did('phone')||did('band'))line='The tables were ready but the team had to check. What would you do before stepping away next time?';
  else if(did('breakBand')||did('breakPhone'))line='You arranged cover. Mara knew the tables were ready before you took a break.';
  else if(did('proposal')&&!state.trials.length)line='You suggested an idea. What result would you look for if you tested it?';
  if(progress.trusted)line='You matched the receipt and helped Sam keep packing. Mara trusts you to coordinate the next rush.';
  if(progress.supervised)line='You led the rush. Four found pickup, two could order and all six orders were ready.';
  if(state.trials.length&&!progress.trusted)line=(state.trials.length>1&&queueCleared(state)?'Comeback! ':'')+impact(state.trials.at(-1));
  if(!state.trials.length&&!progress.trusted&&!count)line='“All three tables ready. Thanks!” You earned your pay. On the next shift, what might need attention before someone asks?';
  if(count===5&&!progress.supervised)line='Golden noodle crest unlocked! '+line;
  const nextDuty=progress.duty?'Resume bonus practice':progress.trusted?'Lead the rush':'Join the trusted crew';
  show('Juniper’s Kitchen · shift complete',line,[
   ['Finish here',close],
   ...(!reviewMode&&!publicAdminReview&&(!progress.supervised||progress.duty)?[[nextDuty,()=>beginDuty(!!progress.trusted)]]:[]),
   ['Make a difference',()=>realExample()],
   ...(guideReady(state)?[['What’s left to try?',badgeGuide]]:[]),
   [progress.review?'Replay the five behaviours':'Review the five behaviours',()=>teaching.debrief({restart:!!progress.review})],
   ['Initiative notes',openInitiativeNotes],['Choose my next challenge',options]
  ]);
  const sceneResult=progress.supervised&&progress.winning?evaluatePlan(progress.winning):progress.trusted?null:state.trials.at(-1)?.outcome;
  crewScene(sceneResult,sceneResult?'rush':progress.trusted?'team':'tables');
  rewardTicket(state,count);
  const summary=make('details','quay-learning');
  summary.append(make('summary','',count+' of 5 practised · See my actions'));
  for(const row of rows){
   const detail=make('details','');detail.append(make('summary','',row.term.charAt(0).toUpperCase()+row.term.slice(1)+' · '+row.status));
   for(const line of [row.meaning,...row.evidence])detail.append(make('p','',line));summary.append(detail);
  }
  if(did('customerAnswer'))summary.append(make('p','','Customer care · You followed through at table one.'));
  if(progress.trained)summary.append(make('p','','Supervised practice · You checked the order number and time.'));
  if(progress.temporary)summary.append(make('p','','Bonus progress is temporary because browser storage is unavailable.'));
  const actions=dialog.querySelector('.market-choices'),rack=createTracker();drawTracker(rack);
  const badges=rack.firstChild.querySelector('.jk-five');
  for(const dot of [...badges.children]){
   const i=Number(dot.dataset.skill);
   const button=make('button','jk-detail');
   button.type='button';button.title=dot.title;button.setAttribute('aria-label',dot.title+' · See example');
   dot.replaceWith(button);button.append(dot);button.onclick=()=>myMoment(i);
  }
  actions.before(badges,summary);
  if(progress.supervised)serviceReceipt({trials:[{outcome:evaluatePlan(progress.winning)}]});else serviceReceipt(state);
  actions.firstChild.classList.add('jk-next');
  const ending=make('div','jk-ending');
  ending.append(actions.firstChild);
  if(actions.firstChild.textContent===nextDuty||progress.supervised)ending.append(actions.firstChild);
  dialog.querySelector('.jk-scene').after(ending);
  dialog.scrollTop=0;
 }
 const secrets=[
  ['Ink & Quay','A familiar wall, pocket-sized.','The school mural is now a limited-edition postcard. The artist insists it is actual size if you stand far enough away.','Mural postcard'],
  ['Mini Faculty','Mr Psanodakis · three sizes','Every model comes with impeccable attendance. Batteries unnecessary. Staff meeting mode sold separately.','Pocket Mr Psanodakis'],
  ['Moon Milk','The last pearl','A tiny duck is floating in your bubble tea. The barista insists it’s a regular.','Bubble tea duck'],
  ['Quack & Co.','The duck shift','One duck has been promoted to head of bills. Another is still waiting for its first quack cheque.','Golden duck'],
  ['Smart Cookies','Which biscuit would you try?','','Smart Cookie']
 ];
 const biscuitPuns=[
  'I preheated the oven before anyone asked.',
  'I moved the choc chips closer to the mixing bowl. Saved three trips.',
  'I raised a concern. The dough rose too.',
  'I gave the shortbread a hand. It was crumbling under pressure.',
  'I asked to run the bakery. They said I kneaded more training.'
 ];
 function findStall(id){
  const [name,heading,story,item]=secrets[id],got=progress.discoveries||[];
  if(id===4){
   show(name,heading,[], 'Free tastings · treats are souvenirs. Earn your colours on shift.');
   const tray=make('div','jk-tray');
   shortNames.forEach((text,i)=>{const biscuit=make('button','jk-biscuit');biscuit.append(logo(i),make('span','',text));biscuit.onclick=()=>{
    show(titleFor(i),biscuitPuns[i],[[got.includes(id)?'See my souvenirs':'Collect a Smart Cookie',()=>collect(id)],['Taste another',()=>findStall(id)]]);
    const art=logo(i);art.className='jk-cookie';dialog.querySelector('.market-body').before(art);
   };tray.append(biscuit)});dialog.querySelector('.market-choices').before(tray);return;
  }
  show(name+' · '+heading,story,[[got.includes(id)?'See my souvenirs':'Collect · '+item,()=>collect(id)]],'Night market souvenir · free');
  if(id===0){const image=make('img','jk-art');image.src=new URL('./environment/assets/media-mural-sharp-v2-lossless.webp',import.meta.url).href;image.alt='School mural postcard';dialog.querySelector('.market-body').before(image)}
 }
 function collect(id){
  const discoveries=[...new Set([...(progress.discoveries||[]),id])];
  if(discoveries.length!==(progress.discoveries||[]).length){remember({discoveries});tone(discoveries.length===5)}
  album();
 }
 function album(){
  const got=progress.discoveries||[];
  show('Market souvenirs · '+got.length+' / 5',got.length===5?'You found the whole set! The ducks have requested your autograph.':'Explore the side stalls between shifts. The market keeps a little record of your finds here.',[['Back to exploring',close]]);
  const tray=make('div','jk-shelf');secrets.forEach(([, , ,item],i)=>tray.append(make('span',got.includes(i)?'lit':'',got.includes(i)?'★ '+item:'◇  Mystery find')));dialog.querySelector('.market-choices').before(tray);
 }
 const secretSpots=[[-6.85,-4.13],[7.94,5.45],[7.94,10.15],[-6.64,13.5],[3.74,13.61]].map(([x,z],i)=>({x,z,radius:2.05,label:'Browse '+secrets[i][0],action:()=>findStall(i)}));
 function thinkingGuide(){
  show('Help with your shift','What have you seen or heard at this stall? You can ask the customer or Sam, observe the queue, or try an agreed arrangement. Use that information to explain a useful action within your role.', [['Back to Mara',agencyMara],['My case note',caseNote]],'You do not need every answer immediately. Ask Mara about unfamiliar tasks or support. Keep the emergency walkway clear and leave payments and food handling with trained crew.');
  const connection=document.createElement('p');connection.textContent='Connect your action to the syllabus ways where there is evidence: being proactive; identifying ways to improve current work practices; vocalising your opinions; helping fellow workers; seeking more responsibilities. Explain how it could help and any limits; naming a way alone does not show competence.';dialog.querySelector('.market-choices').before(connection);
 }
 function initiativeSheet(){
  show('Initiative / keep the connection','Initiative means taking constructive action: being proactive, identifying ways to improve current work practices, vocalising your opinions, helping fellow workers and seeking more responsibilities.\n\nThink back to your trial: which behaviour did you practise? What did you do, how did you know or learn what to do, and who else was involved?', [['Five behaviours / recall',learning.resource],['My case note',caseNote],['Help with my shift',thinkingGuide]],'Reference resource from EST Initiative. Reading it does not complete an assessment or certify workplace competence.');
  const link=document.createElement('a');link.href='../Assets/EST%20Preparation/initiative-one-page-summary.png';link.target='_blank';link.rel='noopener';link.textContent='Open original Initiative one-pager at full size';
  const img=document.createElement('img');img.src=link.href;img.alt='Initiative reference sheet: five workplace behaviours, examples, Notice Think Act Support Review, and a Situation Initiative Impact Skill answer builder.';img.style.cssText='width:100%;height:auto';
  const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='View the original one-pager';details.append(summary,link,img);dialog.querySelector('.market-choices').before(details);
  const teacher=document.createElement('details');teacher.className='market-record';
  const teacherSummary=document.createElement('summary');teacherSummary.textContent='Teacher curriculum context';teacher.append(teacherSummary);
  const context=document.createElement('p');context.textContent='2027 Careers and Employability General Year 12: Unit 3 enterprising behaviours (printed p. 9); communication and teamwork (pp. 7, 11); questioning, alternatives and plan–implement–evaluate (pp. 8, 12). Revising a trial can support Unit 4 continuous improvement (p. 13). The activity supplies practice and reflection; assessment evidence needs teacher review. The fictional community tax is a game mechanic.';teacher.append(context);
  const source=document.createElement('a');source.href='https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0008/1262159/Careers-and-Employability-General-Year-12-Syllabus-for-teaching-from-2027.PDF';source.target='_blank';source.rel='noopener';source.textContent='Official 2027 Year 12 syllabus';teacher.append(source);dialog.append(teacher);

 }
 function caseNote(){
  const s=store.state;if(s.revision!==3)return journal();
  if(!noteDraft)noteDraft={...s.caseNote};
  show('My first gig / case note','Choose statements that fit your experience. You can leave any blank. The factual game record is separate; these choices are not proof of a skill.',[],reviewMode?'Simulated practice • fresh review. Save keeps this note for this visit only; download it before refreshing.':'Simulated practice • saved in this browser, shared by its local characters. Download a copy to keep. This is not verified portfolio evidence.');
  const actions=dialog.querySelector('.market-choices'),record=document.createElement('details');record.className='market-record';
  const heading=document.createElement('summary');heading.textContent=`Game record · ${s.trials.length} trial${s.trials.length===1?'':'s'}`;record.append(heading);
  const facts=document.createElement('pre');facts.textContent=caseNoteText({...s,caseNote:{}}).split('MY EXPLANATION')[0];record.append(facts);actions.before(record);
  const fields=document.createElement('div');fields.className='market-form';const inputs={};
  const choices={noticed:['Customers were unsure where to collect paid orders.','Ordering and collection were competing for space.','I am still working out what caused the problem.'],informed:['I asked Sam about the workflow.','I listened to the customer.','I compared the trial results.','I tried the existing setup first.'],tried:['I changed the sign wording or position.','I changed where collection happened.','I changed Sam’s role.','I tested the existing arrangement.'],result:['Collection became clearer.','The change helped some customers but created a tradeoff.','The problem remained; I would try another arrangement.','I need another trial to decide.'],people:['I discussed the arrangement with Mara.','I used Sam’s advice.','I listened to the customer and involved the crew.'],transfer:['Ask people what they need before making a change.','Try a small improvement and check the result.','Explain an idea respectfully and ask for support.','I would like more practice first.']};
  for(const [key,title]of Object.entries(NOTE_FIELDS)){const label=document.createElement('label');label.textContent=title;const input=document.createElement('select');input.id='note-'+key;input.setAttribute('aria-label',title);const empty=document.createElement('option');empty.value='';empty.textContent='Choose if useful — optional';input.append(empty);for(const text of choices[key]){const option=document.createElement('option');option.value=text;option.textContent=text;input.append(option);}const old=noteDraft[key]||'';if(old&&!choices[key].includes(old)){const previous=document.createElement('option');previous.value=old;previous.textContent='Keep earlier written reflection';input.append(previous);const preserved=document.createElement('p');preserved.textContent='Earlier reflection (read only): '+old;label.append(preserved);}input.value=old;input.onchange=()=>{noteDraft[key]=input.value;status.textContent='Unsaved choices — choose Save my case note.';};inputs[key]=input;label.append(input);fields.append(label);}actions.before(fields);
  const status=document.createElement('p');status.setAttribute('role','status');status.id='case-note-status';status.textContent='Optional guided reflection. No free-text entry. Earlier written reflections are preserved, and choices do not change your pay.';actions.before(status);
  const save=()=>{const values=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));const same=JSON.stringify(values)===JSON.stringify(store.state.caseNote);if(!same&&!commit({type:'case-note',fields:values},'Case note saved.')){status.textContent=store.error||'Could not save this note; your draft remains here.';return false;}noteDraft={...values};status.textContent=reviewMode?'Saved for this review visit. Download to keep after reload.':'Case note saved in this browser.';return true;};
  const saveButton=document.createElement('button');saveButton.textContent='Save my case note';saveButton.onclick=save;actions.append(saveButton);
  const download=document.createElement('button');download.textContent='Download my case note';download.onclick=()=>{if(!save())return;const url=URL.createObjectURL(new Blob([caseNoteText(store.state)],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='My-first-gig-case-note.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};actions.append(download);
  const send=document.createElement('button');send.textContent='Save to My work';send.onclick=()=>{if(!save())return;send.disabled=true;status.textContent='Opening My Life. Waiting for its save receipt…';const target=new URL('../economy-lab/',location.href);if(reviewMode)target.searchParams.set('review','1');target.searchParams.set('market-import','1');const receiver=window.open(target.href,'_blank');if(!receiver){send.disabled=false;status.textContent='Allow the My Life window to open, or download your case note.';return;}const token=crypto.randomUUID();let timer;const finish=message=>{clearTimeout(timer);window.removeEventListener('message',receive);send.disabled=false;status.textContent=message;};const receive=e=>{if(e.origin!==target.origin||e.source!==receiver)return;if(e.data?.type==='ce-work-ready')receiver.postMessage({type:'ce-market-work',token,review:reviewMode,body:caseNoteText(store.state),resource:new URL('../Assets/EST%20Preparation/initiative-one-page-summary.png',location.href).href},target.origin);if(e.data?.type==='ce-market-receipt'&&e.data.token===token)finish(e.data.ok?(reviewMode?'Opened in My work for this review only. Download there before closing.':'Saved in My work. Your earlier versions are retained.'):('Not saved to My work: '+e.data.error));};window.addEventListener('message',receive);timer=setTimeout(()=>finish('No save receipt received. Your case note is still here; check My Life or download a copy.'),20000);};actions.append(send);
  const reference=document.createElement('button');reference.textContent='Initiative / reference sheet';reference.onclick=initiativeSheet;actions.append(reference);
 }
 function researchMara(){
  const s=store.state;
  if(!s.accepted)return show('Your first gig','Mara: “Can you help with service today? Learn how we work, keep an eye on the customers, and tell me if something could work better.”',[
   ['Take the shift',()=>{if(commit('accept','Start by exploring the stall: customer, queue and Sam.'))close();else journal();}]
  ],'Agreed practice wages: $20 gross − $2 community tax = $18. Finish the shift for a crew pass to the stage-side celebration. No timer or penalty for asking for help.');
  if(!s.proposal)return show('What could work better?',`Mara: “What have you noticed? Find out why before changing our setup.” Clues: customer ${s.listened?'✓':'—'}, queue ${s.observed?'✓':'—'}, workflow ${s.learned?'✓':'—'}.`,[
   ['Propose: separate ordering and pickup with a visible sign',()=>propose('propose-sign'),!s.listened||!s.observed||!s.learned],
   ['Propose: a greeter separates the two queues',()=>propose('propose-helper'),!s.listened||!s.observed||!s.learned],
   ['A hint, please',()=>show('Three ways to investigate','Ask the waiting customer what they already did. Watch a group of customers in the queue at the observation spot near the entrance. Ask Sam how phone and walk-up orders work. Hints do not reduce badges or pay.')]
  ]);
  if(!s.reviewed)return show('Try your idea, then check it','Mara: “Yes, let’s test that. Keep the ordering counter open and the walkway clear. Come back when you have seen what helps.”',[],s.proposal==='sign'?'Use the setup station to the right of the path. Choose a sign position, then watch the next group of customers.':'Agree the collection role with Sam, then watch the next group of customers at the setup station.');
  if(!s.paid)return show('You made a difference',s.proposal==='sign'?'Mara: “You checked the workflow, spoke up, and tested a sign customers could actually see.”':'Mara: “You checked the workflow and gave Sam a clear role. Customers now know which queue they need.”',[
   ['Finish the shift · receive $18 and crew pass',()=>{if(commit('pay','Paid $18 after $2 community tax. Crew pass earned.'))show('Your first gig — earned','Your game badges remember what you practised. Revisit the market entrance to explore Initiative. Your crew pass is ready at the front-right corner of the stage.',[['Explore Initiative activities',()=>showInitiativeEntrance()],['Explore the market',close],['Open my journal',journal]],'$20 gross − $2 community tax = $18 net. The pass is an extra thank-you; your wages are yours to save, spend or give.');else journal();}]
  ]);
  show('Shift complete — enjoy your day','Your wages have already been paid. Take your crew pass to the stage-side spot, or enjoy the free music area.',[['Open my journal',journal]]);
 }
 function propose(type){if(commit(type,'Mara agreed to your proposal. Now set it up in the world.'))close();else journal();}
 function beginObservation(){
  close();watching=.01;observationHold=false;sync();
  directions.onload=directions.onerror=null;directions.hidden=true;
  announce('Watch the customers arriving.');
 }
 function observe(){
  if(store.state.paid||did('routine'))return agencyMara();
  if(pendingGuest()||waitingAtTable())return show('Customer','“I’m waiting beside table one.”',[returnToShift()]);
  if(did('one')&&!store.state.accepted)return act('watch',beginObservation)();
  const s=store.state;
  if(!s.accepted){if(s.revision===3)return welcomeToJuniper();return show('Watch the queue','Take a shift with Mara first. You can explore freely.');}
  if(testing>0)return show('A trial is running','Finish watching this trial before replaying the opening queue.');
  if(s.revision===3&&!s.paid&&!s.tested&&(s.events.some(e=>e.type==='plan')||arrangementReady))return show('Test this arrangement',describePlan(s.plan),[['Start the test',beginTrial],['Replay the opening queue',beginObservation]],'Watch whether your changes improve things, then talk it through with Mara.');
  show(s.observed?'Watch the opening queue again':'Watch a group of customers','Watch the labelled phone-order customer join the ordering queue while food waits at collection. This replays the opening problem, not your latest trial.',[[s.observed?'Watch again':'Watch the queue',beginObservation]]);
 }
 function setup(){
  const s=store.state;if(s.revision===3)return agencySetup();
  if(!s.proposal)return show('Stall setup station','Investigate first, then propose your improvement to Mara. This is where you will put the agreed plan into practice.');
  if(s.solution)return show('The new arrangement is working','Go to the collection customer and check why this worked before finishing with Mara.');
  const choices=s.proposal==='sign'?[
   ['Place the sign on the counter',()=>{if(commit('place-counter','Sign placed on the counter. Test its visibility.'))close();else journal();}],
   ['Place the sign beside the approach path',()=>{if(commit('place-path','Sign placed beside the approach path. Test its visibility.'))close();else journal();}]
  ]:[];
  choices.push(['Try it with the next customers',()=>{testing=0.01;customerProgress=0;close();announce('Trial running. Watch the customers…');},!s.placed||s.tested||testing>0]);
  show('Set up and test',s.tested?'The counter sign was hidden behind the queue. Try another position; there is no cost for revising.':s.proposal==='helper'?'Ask Sam to take the collection-guide role, then return here to test the arrangement.':'Choose where customers will see your sign before joining a queue. Then watch the next customers try your arrangement.',choices);
 }
 function checkResult(){
  const s=store.state;
  show('What made the difference?','Customer: “I found collection without joining the ordering queue this time.”',[
   ['People got the right information before choosing a queue',()=>{if(commit('review','Result checked: Initiative and Problem solving badges earned. Return to Mara.'))show('Your idea worked','You learned the workflow, proposed a change and checked its effect. Mara has your wages and crew pass.',[], 'Game practice only — these badges do not certify portfolio or résumé evidence.');else journal();},s.reviewed],
   ['We made the food faster',()=>show('Look at what changed','The kitchen worked at the same speed. What changed was how customers found their way. Ask the customer again when you are ready.')]
  ]);
 }
 function crew(){const s=store.state;
  if(!s.pass)return show('Stage-side crew spot','Finish your shift to earn a crew pass. The free stage break and music are open to everyone.');
  show(s.encore?'Your first-gig memory':'Your crew pass',s.encore?'Your ticket stub is in Stats → My collection and your journal. Come back to this spot whenever you like.':'Mara: “You helped make today work. This spot is for you.” Use your pass for a crew shout-out, the band and a small cheering crowd. Your ticket becomes a keepsake afterwards. Music is optional; you can replay the moment for free.',[
   [s.encore?'Replay crew celebration':'Use my crew pass',()=>{if(s.encore||commit('encore','Crew pass used. Your ticket is in Stats → My collection and your journal.')){celebrationTime=18;close();announce('The band dedicates this moment to the Juniper crew. Thank you for your work!');}else journal();}],
   [music?'Stop music':'Play the band’s tune',()=>{if(music)stopMusic();else startMusic();crew();}]
  ],'Sound is optional. You can return for the encore any time.');
 }
 function solve(type){if(commit(type,type==='helper'?'Sam is guiding the queue. Watch customers reach collection.':'Customers can read the new sign. Watch them find collection.'))close();else journal();}
 function customer(){
  if(store.state.paid||did('routine'))return agencyMara();
  if(did('start')&&!store.state.accepted){
   if(pendingGuest())return customerVisit();
   if(waitingAtTable())return resumeWork('The customer you spoke to is waiting beside the first table.');
   if(!did('one')&&!did('ask'))return show('A customer in the queue','“Excuse me, is this the right line?”',[
    ['What are you waiting for?',askWaitingCustomer],
    ['Keep setting the tables',()=>resumeWork()]
   ]);
   return askWaitingCustomer();
  }
  const s=store.state;
  if(s.revision===3&&s.trials.length)return trialResults();
  if(s.revision===2&&s.solution)return checkResult();
  if(!s.accepted)show('“Is this the pickup queue?”','The customer glances between their phone and the stall. Mara, at Juniper’s Kitchen, could use a hand.');
  else if(s.solution)show('“Got it—collection is over there.”','Your change gives the customer a clear next step.');
  else show('“I ordered on my phone…”','“Do I queue again, or is there somewhere else to collect?”',[
   ['Ask: “What information would help you?”',()=>{commit('listen','You checked what the customer needed.');show('The customer’s clue','“I have already ordered and paid on my phone. I joined this queue because I couldn’t tell where else to go.”',[],store.error||(s.revision===1?'Communication game badge: you asked and listened before responding.':'Clue recorded: the customer needs collection, not another order.'));}]
  ]);
 }
 function sam(){
  if(store.state.paid||did('routine'))return agencyMara();
  if(did('one')&&!store.state.accepted)return offerSamHelp();
  const s=store.state;
  if(s.revision===3&&s.accepted)return show('Sam / how we work','Phone orders are already paid and need collection. Walk-up customers need the ordering counter. I usually pack bags with Mara. If I greet or hand out orders instead, Mara packs alone. What would you like to find out?',[[s.learned?'Guide recorded':'Keep this in my research record',()=>{if(commit('learn','Sam’s workflow explanation recorded.'))close();else journal();},s.learned],['Offer support / discuss responsibilities',learning.opportunities],['Five behaviours / recall',learning.resource],['Open my case note',caseNote]],'This resource is optional. You can try an arrangement first and return with questions.');
  if(s.revision===2&&s.accepted)return show('Learn the stall workflow','Sam: “Walk-up customers order and pay at the counter. Phone customers already paid: their bags wait at the right-hand collection point. We must keep the counter and walkway clear.”',[
   [s.learned?'Workflow recorded':'Record the workflow clue',()=>{if(commit('learn','Workflow learned. Compare it with the customer and queue clues.'))close();else journal();},s.learned],
   ['Agree role: Sam guides phone customers to collection',()=>{if(commit('assign-helper','Sam is in position. Try it with the next customers at the setup station.'))close();else journal();},s.proposal!=='helper'||Boolean(s.placed)]
  ],'Ask questions and work with others. You do not have to solve everything alone.');
  if(!s.accepted)show('Sam / market crew','“Mara’s trying a new preorder system today. She’s looking for someone to help at the stall.”');
  else if(!s.solution)show('“We could split the job.”','“I can stand by the path and guide people to pickup. You check with Mara when the queue is moving.”',[
   ['Agree: Sam guides; I check the result',()=>solve('helper')]
  ],'Asking for help is a valid approach. You do not have to solve everything alone.');
  else show('“We’ve got a flow now.”','“Good work. Different approaches can get people where they need to go.”');
 }
 function shop(){const s=store.state;show('Little Finds / choose a keepsake',`Market wallet ${money(s.wallet)}. Optional small keepsakes, collected in Stats → My collection. Keep your earnings if you prefer.`,[
 ...Object.entries(MARKET_SHOP).map(([id,item])=>{const owned=s.purchases.includes(id)||(id==='lantern'&&s.keepsake);return [owned?item.name+' · owned':'Buy '+item.name+' · '+money(item.price),()=>{commit({type:'purchase',item:id},item.name+' added to My collection in Stats.');shop();},owned||s.wallet<item.price];}),
 ['Keep my money',close]
 ],'Practice prices. Each item can be bought once. Nothing here improves skill scores, wellbeing or job pay. Savings and giving are in Stats → Market money.');const display=document.createElement('div');display.className='little-finds-catalog';for(const [id,item]of Object.entries(MARKET_SHOP)){const card=document.createElement('p');card.textContent=({plane:'✈',compass:'◈',duck:'◉',plant:'♧',lantern:'◇'}[id])+' '+item.name+' · '+money(item.price)+' — '+item.description;display.append(card);}dialog.querySelector('.market-choices').before(display);}
 function stage(){if(did('three')&&!did('checked')&&!store.state.accepted)return pauseAt('band')();const s=store.state;show('The Late Shift / sound check',s.rested?'A small pause, and somewhere to belong. You can stay as long as you like.':'Sam waves from across the market. You have time to stop, listen and take a breath.',[
  [s.rested?'Break remembered':'Take a free break',()=>{commit('rest','A good pause. No money or skill points needed.');stage();},s.rested],
  [music?'Stop music':'Play the band’s tune',()=>{if(music)stopMusic();else startMusic();stage();}]
 ],'Sound is optional. Take a breather by the river.');}
 function stopMusic(){if(music){clearInterval(music.timer);music.ctx.close();music=null;}}
 function startMusic(){try{const ctx=new (window.AudioContext||window.webkitAudioContext)(),notes=[220,261.63,329.63,293.66,261.63,196,220,0];let n=0;const play=()=>{const f=notes[n++%notes.length];if(!f)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(.035,ctx.currentTime+.025);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.45);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.5);};ctx.resume();play();music={ctx,timer:setInterval(play,500)};}catch{announce('Sound is unavailable. The market remains playable.');}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMusic();});
 const restartPractice=()=>show('Start a fresh market visit?','This clears only this market practice: shift, money, badges, lantern and crew pass. Your character, outfit, portfolio and the original shop are untouched.',[['Yes, restart this practice',()=>{if(restartWithHistory()){departure=null;suggestion=null;arrangementReady=false;customerProgress=0;watching=0;testing=0;openingObserved=false;noteDraft=null;sync();announce('Fresh practice started. Meet Mara at Juniper’s Kitchen.');close();}else journal();}]]);
 let openingChapters=null,chapterModule=null,chapterAttempts=0,chapterPlayback=null;
 let district=null,districtModule=null,districtAttempts=0,districtVisit=0,activeDistrict=false,receptionSeen=false,noraStarted=false,districtWeek=2,lastPlan=null,lastApplication=null;
 const districtRoute=document.createElement('button');districtRoute.id='market-district-route';districtRoute.textContent='Office / places';districtRoute.hidden=true;hud.append(districtRoute);
 const districtHelp=document.createElement('button');districtHelp.id='market-district-help';districtHelp.textContent='My next task';districtHelp.hidden=true;hud.append(districtHelp);districtHelp.onclick=()=>!receptionSeen?reception():!noraStarted&&districtWeek===2?goToNora():courtyardWelcome(districtWeek);
 function goToNora(){noraStarted=true;districtWeek=2;close();onTravel({x:-29,y:0,z:-2.8,yaw:.45});refreshOfficeGuidance();courtyardWelcome(2);}
 function reception(){receptionSeen=true;show('Reception / welcome','“Looking for your next paid gig? Start here. Nora is checking the headlines before we put opportunities on the board. Help her finish a supported review and earn a $5 research fee, then choose an opportunity to investigate. Her research office is at the back-left.”',[
  ['Meet Nora at her desk',goToNora],['I’ll walk there',()=>{close();refreshOfficeGuidance();}]
 ],'You can explore other offices later through Office / places.');}
 function refreshOfficeGuidance(){
  hud.querySelector('#market-reception').hidden=!canVisitAdministration()||activeDistrict;
  const summary=hud.querySelector('#market-card summary').firstChild,title=activeDistrict?'Markets Administration ':'Your first gig ';if(summary.textContent!==title)summary.textContent=title;
  for(const id of ['market-balance','market-status'])hud.querySelector('#'+id).hidden=activeDistrict;
  districtRoute.hidden=districtHelp.hidden=!activeDistrict;
  if(activeDistrict){const objective=courtyardObjective(),node=hud.querySelector('#market-objective');if(node.textContent!==objective)node.textContent=objective;hud.querySelector('#market-test').hidden=true;hud.querySelector('#market-replay').hidden=true;hud.querySelector('#market-notes').hidden=true;}
 }
 function courtyardObjective(){
  const progress=openingChapters?.snapshot();
  if(!receptionSeen)return 'Start at Reception. The receptionist will introduce your first task.';
  if(districtWeek===3)return progress?.tried.length?'Check the work-yard result, then revise a bottleneck or try another pressure.':'Help Dev: share six work blocks across the three stations, then test the plan.';
  if(districtWeek===4)return progress?.applicationReady?'Talk to the opportunities adviser about Alex’s examples.':'Read an advertised role at the opportunities desk, then choose relevant examples for Alex.';
  if(!noraStarted)return 'Meet Nora in the back-left research office. Use My next task for a shortcut.';
  if(!progress?.signal.posted&&!progress?.seenIds.includes('report'))return 'Help Nora check six headlines: choose My next task → Signal or Spin. No timer; investigate the sources afterwards.';
  return progress?.path?'Next: help Dev test a work plan in the service yard.':progress?.sourceIds.length>=2?'Review your two-source briefing with Nora.':progress?.seenIds.includes('report')?'Compare the regional bulletin with Mara’s shared record, available here.':'Help Nora: open the regional bulletin at her desk. What does it actually tell us?';
 }
 function courtyardWelcome(week=2){
  if(week===2){
   if(!receptionSeen){reception();return;}
   noraStarted=true;districtWeek=2;refreshOfficeGuidance();
   const progress=openingChapters?.snapshot(),seen=progress?.seenIds||[],briefingReady=(progress?.sourceIds.length||0)>=2;
   show('Nora / help me check a claim',briefingReady?'“You’ve chosen two sources. Let’s check what they support together before we choose a direction.”':seen.includes('report')?'“Now compare that bulletin with Mara’s record from Juniper’s Kitchen. I have her copy here. Do both sources tell us the same thing?”':'“I’m preparing our opportunities board. Some headlines promise jobs; others say they’re disappearing. Help me check six claims and review the explanations. The assignment pays $5 once, including time spent correcting mistakes. Then we’ll look at a real lead in our fictional market.”',[
    ['Play Signal or Spin? with Nora',()=>openChapters(2,'signal')],
    [briefingReady?'Review my two-source briefing':seen.includes('report')?'Compare Mara’s shared record':'Open the regional bulletin',()=>openChapters(2,briefingReady?'briefing':seen.includes('report')?'mara':'report')],
    ['How do I check a source?',()=>openChapters(2,undefined,'opportunities')]
   ],'Choose what the evidence supports. You can revise your view.');return;
  }
  districtWeek=week;announce('Nora checks the evidence; Dev runs the work yard; the opportunities office connects experience to an opportunity.');hud.querySelector('#market-objective').textContent=courtyardObjective();
  const intro=week===3?['Dev needs a hand','“Hey, could you help me get the market ready? Demand is changing and we only have six blocks of work time. Let’s work out where they’ll make a difference.”\n\nUse the three work stations to share the blocks, then test your plan at the work bench. The parcels show how many groups your plan can support. You can revise and try again.','Plan the work with Dev']:week===4?['An opportunity for Alex','The opportunities adviser has advertised a role. Help Alex, our fictional applicant, show how their experience fits.\n\nRead the role first, choose relevant examples and check how and when to apply. A ready application earns an invitation to explain the examples in a practice conversation.','Read the advertised roles']:['Nora / hey, we could use your help','“Welcome! The market team is hearing that machines will take every job. That’s a big claim. Could you help me find out what the evidence actually says before we choose our next step?”\n\nStart at the regional evidence desk in Nora’s research office. Mara, the food-stall owner you met at Juniper’s Kitchen, has already shared her roster and order record with me. You can open it here—no need to return to the market. Compare it with the regional evidence and bring me a two-source briefing. We’ll use it to weigh up opportunities—then you can help Dev get the work yard ready.','Start with Nora / check the evidence'];
  show(intro[0],intro[1],[[intro[2],()=>openChapters(week)],...(week===2?[["Open Mara’s shared record here",()=>openChapters(2,'mara')]]:[]),['Show my next step',()=>{close();announce(courtyardObjective());}],['Learn the idea first',()=>openChapters(week,undefined,week===2?'opportunities':week===3?'adaptation':'applications')],['Explore on my own',close]],'Walk with the movement controls; press E near a person or desk, or tap its prompt. My next task repeats this help. Places offers step-free shortcuts. Practice can be revised; it does not award a grade.');
 }
 districtRoute.onclick=()=>show('Markets Administration','Choose a place to walk towards, or use a step-free shortcut. You can also explore with the movement controls. These chapters remain optional.',[
 ['Research office / Nora',()=>visitDistrict(2)],['Operations / Dev’s service yard',()=>visitDistrict(3)],['Opportunities office',()=>visitDistrict(4)],['Return to Night Markets',returnMarket]
 ]);
 function returnMarket(){districtVisit++;activeDistrict=false;districtRoute.hidden=true;districtHelp.hidden=true;close();onTravel({x:-8.7,y:0,z:4,yaw:Math.PI/2});sync();}
 let districtPreparing=null,districtRetryAt=0,lastOfficePosition=null;
 function prepareDistrict(){
  if(!canVisitAdministration())return Promise.resolve();
  if(district)return Promise.resolve();
  if(districtPreparing)return districtPreparing;
  districtPreparing=(async()=>{
   districtModule ||= (districtAttempts++?import('./opening-district.js?v=ecc-ba60122&retry='+districtAttempts):import('./opening-district.js?v=ecc-ba60122')).catch(e=>{districtModule=null;throw e;});
   const {createOpeningDistrict}=await districtModule;
   if(!district){district=createOpeningDistrict({scene,obstacles,npc,palette:campusPalette,onInspect:id=>openChapters(2,id),onAllocate:()=>openChapters(3),onApply:()=>openChapters(4),onWork:index=>openingChapters?openingChapters.workStation(index):openChapters(3),onRun:()=>openingChapters?openingChapters.runShift():openChapters(3),onTalk:()=>openingChapters?openingChapters.talk():openChapters(4),onReturn:returnMarket,onWelcome:()=>{noraStarted=true;courtyardWelcome(2);},onReception:reception});if(openingChapters?.snapshot().signal.posted)district.postBulletin();if(!lastPlan&&openingChapters)lastPlan=openingChapters.plan();if(lastPlan)district.setPlan(...lastPlan);if(lastApplication!==null)district.setApplication(lastApplication);if(!gardener)gardener=npc(-9,5.3,'#b89d76','kenji',Math.PI/2);cast.start();}

  })().finally(()=>districtPreparing=null);return districtPreparing;
 }
 async function visitDistrict(week=2){
  if(!canVisitAdministration())return mara();
  const visit=++districtVisit;
  show('Entering the administration centre…','The new places load only when you visit. Close this panel to stay here.');const title=dialog.querySelector('h2');
  try{
   await prepareDistrict();
   if(visit!==districtVisit||!dialog.open||dialog.querySelector('h2')!==title)return;
   activeDistrict=true;districtWeek=week;districtRoute.hidden=false;districtHelp.hidden=false;hud.querySelector('#market-card summary').firstChild.textContent='Markets Administration ';close();onTravel(week===3?{x:-20,y:0,z:.5,yaw:.45}:week===4?{x:-28,y:0,z:9.5,yaw:.65}:district.spawn);
   hud.querySelector('#market-objective').textContent=week===2?'Investigate: check a source, then compare it with Mara’s Juniper’s Kitchen roster and order record.':week===3?'Adapt: arrange work at the three stations, then test at the work bench.':'Apply: read the roles and meet the supervisor at the opportunity pavilion.';
   refreshOfficeGuidance();if(!receptionSeen||week===2)reception();else courtyardWelcome(week);
  }catch{if(visit===districtVisit&&dialog.open&&dialog.querySelector('h2')===title)show('Administration could not load','The market is still available. Retry or use the chapter panels.',[['Retry administration',()=>visitDistrict(week)],['Open chapters',()=>openChapters(week)]]);}
 }
 const stopPreview=document.createElement('button');stopPreview.id='market-preview-stop';stopPreview.textContent='End rehearsal';stopPreview.hidden=true;hud.append(stopPreview);
 const endPreview=()=>{chapterPlayback=null;stopPreview.hidden=true;sync();};stopPreview.onclick=endPreview;
 async function openChapters(week,sourceId,resourceId){
  if(!canVisitAdministration()&&resourceId!=='initiative')return initiativeSheet();
  if(activeDistrict&&[2,3,4].includes(week))districtWeek=week;
  const route=()=>sourceId==='signal'?openingChapters.signal():resourceId==='library'?openingChapters.library():resourceId?openingChapters.resource(resourceId):sourceId==='briefing'?openingChapters.briefing():sourceId?openingChapters.inspect(sourceId):openingChapters.open(week);
  if(openingChapters){route();return;}
  show('Opening your next chapters…','The market stays available. You can close this panel while the next experience loads.');
  const loadingTitle=dialog.querySelector('h2');
  try{
   chapterModule ||= (chapterAttempts++ ? import('./opening-chapters.js?v=short-arrival-20260929&retry='+chapterAttempts) : import('./opening-chapters.js?v=short-arrival-20260929')).catch(error=>{chapterModule=null;throw error;});
   const {createOpeningChapters}=await chapterModule;
   openingChapters ||= createOpeningChapters({show,dialog,close,laterAvailable:()=>canVisitAdministration(),onResearchPay:()=>{if(publicAdminReview)return 'Public preview: no research fee is paid or saved.';if(store.state.researchPaid)return 'Your $5 research fee is already in this market practice; replay does not pay again.';if(!store.state.researchReviewed&&!commit('research-review','Research review complete.'))return store.error||'Review could not be saved. Retry claiming your fee.';return commit('research-fee','Research fee +$5.00 paid into your market wallet.')?'Research fee +$5.00 paid. Market wallet: '+money(store.state.wallet)+'.':store.error||'Payment not completed. Retry claiming your fee.';},onExplore:visitDistrict,onPlan:(...args)=>{lastPlan=args;district?.setPlan(...args);},onApplication:value=>{lastApplication=value;district?.setApplication(value);},onPreview:served=>{if(activeDistrict)returnMarket();else close();chapterPlayback={time:0,served};stopPreview.hidden=false;announce('Fictional rehearsal: watch which groups can be supported. End it at any time.');},onWorldEvent:({title,detail})=>{
    if(title==='BULLETIN CHECKED')district?.postBulletin();
    announce(title+' · '+detail);
   }});
   if(district&&!lastPlan){lastPlan=openingChapters.plan();district.setPlan(...lastPlan);}
   if(dialog.open&&dialog.querySelector('h2')===loadingTitle){route();}
  }catch{if(dialog.open&&dialog.querySelector('h2')===loadingTitle)show('Chapters could not load','Your market shift and saved progress are safe. Try again when the connection is ready.',[['Retry chapters',()=>openChapters(week,sourceId,resourceId)]]);}
 }
 function changingWorld(){
  show('Work is changing / notice one connection','Look at the phone orders, ready-to-collect bags and two kinds of queue. A change outside the stall has changed the work inside it. What would you like to investigate?',[
   ['Phone ordering → work at the stall',()=>show('A new way to order','Customers can order and pay before arriving. Mara and Sam now need to coordinate two streams: taking walk-up orders and packing phone orders for collection. Faster ordering can still create a collection bottleneck.',[
    ['Ask Sam about the workflow',sam],['Watch the opening queue',beginObservation],...(canVisitAdministration()?[['What might change next?',nextWeek]]:[])
   ],'Change → possible impact on work. Technology can change tasks; it does not automatically remove the whole job.')],
   ['Try a what-if: fewer takeaway bags',()=>show('What if customers brought reusable bags?','Imagine more customers want less packaging. How might packing, hygiene checks and the collection space need to change? Look at the bags and collection counter, then discuss one possible effect with your teacher or a partner.',[
    ['Back to the clues',changingWorld],...(canVisitAdministration()?[['What might change next?',nextWeek]]:[])
   ],'A fictional sustainability question, not a new simulated outcome. No answer is collected or scored.')],
   ...(canVisitAdministration()?[['What might change next?',nextWeek]]:[])
  ],'Explore now or come back through Journal & map. This is a first encounter, not a megatrends assessment. Your pay is unchanged.');
 }
 function nextWeek(){
  if(!canVisitAdministration())return mara();
  show('Next / follow the change','This week: I arrived. I contributed. I noticed work changing.\n\nNext, investigate a changing job: what is changing, who might be affected, and which information would help you check your first impression? Technology is one influence; climate, population, economies and customer habits can matter too.',[
   ['Continue / Weeks 2–4',()=>openChapters(2)],['Return to the clues',changingWorld],['Keep exploring',close]
  ],'Discuss one change → possible impact on work. There is no required written submission, extra badge or completion score here.');
 }
 function continueToMara(){
  if(dialog.open)close();
  else onClose();
  if(store.state.revision===3&&!store.state.accepted){welcomeToJuniper();return;}
  sync();
 }
 function showInitiativeEntrance(stage='initiative'){
  if(stage==='mara'&&store.state.revision===3&&!publicAdminReview){
   return welcomeToJuniper();
  }
  if(chapterPlayback)endPreview();clearTimeout(introTimer);introTimer=null;onPause();
  const choices=initiativeChoices({welcome:showInitiativeEntrance,mara:()=>showInitiativeEntrance('mara')});
  dialog.classList.remove('market-intro','market-arcade','market-teaching','market-packing');dialog.classList.add('market-entrance');delete dialog.dataset.marketTeachingStage;delete dialog.dataset.customerConversation;
  dialog.classList.remove('juniper-talk');
  const passport=()=>{
   const host={storage:passportStore(storage,festivalProfile()),persistent:!!storage.persistent&&!reviewMode,
    juniper:()=>{if(!store.state.paid)return showInitiativeEntrance('mara');dialog.classList.remove('market-entrance');badgeGuide()},
    get pin(){try{return Number(storage.getItem('ce-studio-practice-v1'))===31}catch{return false}},
    archon:()=>{
     choices.byId.archon();
     const frame=dialog.querySelector('iframe.market-archon-frame');
     if(frame&&new URL(frame.src).origin===location.origin)frame.marketPassport={...host,fromLobby:true,close:()=>{
      dialog.querySelector('.market-choices button')?.click();
      passport()
     }};
    }};
   openFestival(host,()=>showInitiativeEntrance())
  };
  if(stage==='games')return passport();
  const title=mountMarketEntrance(dialog,{routes:{...choices.byId,archon:passport},onClose:close,portfolioHref:choices.byId.portfolioHref,stage,onBack:()=>showInitiativeEntrance(),onStart:continueToMara});
  const gates=dialog.querySelector('[data-market-route="archon"]');
  if(gates){
   gates.querySelector('strong').textContent='Games';
   gates.querySelector('span').textContent='Night Markets Passport · Remember, recognise, connect and defend';
  }
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;title.focus({preventScroll:true});
 }
 function journal(){
  const s=store.state,badges=s.badges.map(b=>BADGES[b].join(': ')).join(' ');
  show('Your market journal',`${s.paid?'First shift complete.':s.accepted?'Shift in progress.':'A first opportunity is waiting.'} Wallet ${money(s.wallet)} · Savings ${money(s.savings)}. ${s.rested?'You took a free break.':''} ${s.encore?'Ticket stub: MY FIRST GIG — Juniper’s Kitchen crew.':s.pass?'Crew pass: ready to use beside the stage.':''} ${badges||'Game badges will describe the skills you practise.'}`,[
   ...(s.paid&&s.revision===3?[['My shift summary',shiftComplete]]:[]),
   ['Market souvenirs',album],['Return to Juniper’s Kitchen',maraIntro],
   ['Initiative notes',()=>initiativeChoices({welcome:journal,mara:close,notesReturnLabel:'Back to my journal'}).byId.notes()],
   ['Careers Archon',()=>initiativeChoices({welcome:journal,mara:close}).byId.archon(journal)],
   ['Money & keepsakes in Stats',()=>{close();document.getElementById('exploration-stats-toggle')?.click();}],
   ...(publicAdminReview&&s.paid?[["Work is changing / explore the clues",changingWorld]]:[]),
   ['Where do I go?',()=>show('Around the market','Mara: Juniper’s Kitchen, ahead.\nCustomer and queue view: left of the entrance path.\nSam: Juniper crew. Work bench: right of the stall.\nStage: right of Juniper. Crew pass: front-right corner.\nLittle Finds: left. Savings and keepsakes: Stats.\nFree break: bench in front of the stage.',[['Careers Archon',()=>initiativeChoices({welcome:journal,mara:close}).byId.archon(journal)]], 'Use WASD / arrow keys or the movement controls. Drag to look. Walk close, then press E or tap the interaction button. All activities are untimed.')],
   ['My first gig / case note',caseNote,s.revision!==3],
   ['Help with my shift',thinkingGuide],
   ['Initiative / reference sheet',initiativeSheet],
   ['Restart this practice…',restartPractice]
  ],store.error||(reviewMode?'Fresh review: progress lasts until reload and never changes your saved market. Game badges are practice only.':'One anonymous practice save in this browser, shared by its local characters. Game badges are not portfolio evidence or résumé claims. No student login.'));
 }
 hud.querySelector('#market-reception').onclick=()=>visitDistrict(2);hud.querySelector('#market-notes').onclick=openInitiativeNotes;hud.querySelector('#market-replay').onclick=revisitShift;hud.querySelector('#market-journal').onclick=journal;hud.querySelector('#market-exit').onclick=onExit;
 function sync(){
  drawTracker(tracker);
  hud.classList.toggle('jk-watching',testing>0&&store.state.revision===3);
  explore.hidden=!guideReady(experienceState())||testing>0||watching>0||!!progress.duty;
  const filled=tableKeys.filter(did).length;
  dining.forEach((d,i)=>{
   if(!d.napkins.visible)d.napkins.scale.y=.02;d.napkins.visible=did(tableKeys[i]);
   d.marker.visible=did('start')&&!store.state.accepted&&i===filled;d.marker.userData.rim.visible=d.marker.visible;
  });
  const s=experienceState();if(s.paid&&progress.duty==='lead'&&rushPlan)s.plan=rushPlan;else if(s.paid&&progress.winning&&!progress.duty)s.plan=progress.winning;
  if(s.paid&&progress.duty&&progress.duty!=='lead')s.plan={helper:'packing',collection:'side',sign:'none',position:'counter'};
  hud.querySelector('#market-objective').textContent=!s.accepted?'Start: meet Mara at Juniper’s Kitchen.':s.revision===1?'Earlier practice saved. Continue it, or start a fresh revised shift.':!s.proposal?`Investigate: customer ${s.listened?'✓':'—'} · queue ${s.observed?'✓':'—'} · Sam’s workflow ${s.learned?'✓':'—'}. Then propose an idea to Mara.`:!s.placed?(s.proposal==='helper'?'Agree Sam’s role, then visit the setup station.':'Place your sign at the Juniper work bench beside the stall.'):!s.solution?(s.tested?'Trial: customers missed the counter sign. Revise at the setup station.':'Try it with the next customers at the setup station.'):!s.reviewed?'Check the result: speak to the customer at collection.':!s.paid?'Return to Mara for your wages and crew pass.':!s.encore?'Shift complete! Use your crew pass at the front-right corner of the stage.':'First gig complete. Ticket saved in your journal. Enjoy the market.';
  if(s.revision===3)hud.querySelector('#market-objective').textContent=!s.accepted?'Start: meet Mara at Juniper’s Kitchen.':s.paid?'Shift complete. Your case note and crew pass are in the journal.':testing>0?'The next customers are arriving. Watch what happens.':!s.tested?'Try an idea at the work bench, watch the queue, then share what you found with Mara.':!s.reviewed?'Trial complete: check the result. Revise or explain it with Mara; a perfect result is not required.':!s.consolidated?'Next: walk to Mara at Juniper’s Kitchen for your learning review.':'Learning review complete. Talk to Mara and choose Finish the shift to collect your agreed practice pay.';
  if(marketComplete(s))hud.querySelector('#market-objective').textContent='Shift complete. Explore Initiative activities at the market entrance. Your crew pass is ready at the stage.';
  harbour.sync(s);service.sync(experienceState());
  changeLabel(maraLabel,'Mara');
  directions.onload=directions.onerror=null;directions.hidden=true;
  if(s.revision===3&&!s.paid&&!activeDistrict&&!publicAdminReview){
   hud.querySelector('#market-objective').textContent=!s.accepted?(did('start')?(did('three')?'Return to Mara or look around the stall.':'Fill the napkin holder at table '+(1+tableKeys.filter(did).length)+' of 3. Look for the gold rim by Little Finds, left of Juniper’s.'):'Walk to Mara at the green counter.'):did('routine')?'Check in with Mara for your pay.':!s.tested?'Walk to the workbench on the right, beside the stage.':'Walk back to Mara at the green counter.';
  }
  if(!approaching&&pendingGuest(s))hud.querySelector('#market-objective').textContent='A customer is waiting beside table one.';
  if(!s.accepted&&waitingAtTable())hud.querySelector('#market-objective').textContent=did('customerChecked')?'Table one · Pickup on the right beside Sam. Show the order number. No need to queue.':'Ask Mara at the green counter about the phone order.';
  hud.querySelector('#market-test').hidden=!arrangementReady||s.revision!==3||!s.accepted||s.paid||s.tested||s.trials.length>=12||testing>0||watching>0;
  const returnReady=s.revision===3&&!activeDistrict&&!publicAdminReview&&(s.paid||(s.tested&&s.reviewed));
  hud.querySelector('#market-notes').hidden=!returnReady;
  hud.querySelector('#market-replay').hidden=!returnReady;
  hud.querySelector('#market-replay').textContent=s.paid?'My shift summary':s.consolidated?'Finish handover':'Resume learning review';
  if(s.paid&&returnReady)hud.querySelector('#market-objective').textContent=s.encore?'Your concert ticket is in your collection.':'Your crew pass is ready at the stage.';
  if(s.paid&&returnReady&&stations[progress.duty])hud.querySelector('#market-objective').textContent=stations[progress.duty][3];
  if(!explore.hidden)hud.querySelector('#market-objective').textContent=s.paid?'Keep your badges and pay. Try another shift or explore the market.':'Return to Mara for your results or try another crew challenge below.';
  if(reviewMode)hud.querySelector('.market-kicker').textContent=publicAdminReview?'PUBLIC ADMIN PREVIEW / NOT SAVED':'FRESH REVIEW / NOT SAVED';
  hud.querySelector('#market-balance').textContent=`Wallet ${money(s.wallet)} · Saved ${money(s.savings)} · ${s.badges.length} game badges`;
  sign.visible=signText.visible=s.placed==='place-counter'||s.placed==='place-path'||s.attempted||s.solution==='sign';const good=s.placed==='place-path'||s.solution==='sign';sign.position.set(good?2.4:0,good?0:1,good?-1.8:-5);
  crewRibbon.visible=false;ticket.visible=s.encore;plant.visible=s.purchases.includes("plant");Object.entries(trinkets).forEach(([id,prop])=>prop.visible=s.purchases.includes(id));thanks.visible=s.encore;audience.forEach(p=>p.visible=s.encore);celebrationLights.forEach(m=>m.visible=s.encore);stageGlow.visible=s.rested||s.encore;keepsake.visible=s.keepsake;lanterns[0].visible=s.tax>0;lanterns[1].visible=s.donated>0;
  helper.position.set(s.placed==='assign-helper'||s.solution==='helper'?1.5:1.1,0,s.placed==='assign-helper'||s.solution==='helper'?-2.3:JUNIPER.staffZ);
  trialBags.forEach((m,i)=>m.visible=s.revision===3&&i<(s.paid&&progress.winning?6:s.trials.at(-1)?.outcome.packed??6));extraCustomers.forEach(m=>m.visible=s.revision===3);trialBoard.visible=progress.duty==='lead';
  if(s.revision===3){
   const p=s.plan,approach=p.position==='approach';sign.visible=signText.visible=p.sign!=='none';sign.position.set(approach?2.4:0,approach?0:1,approach?-1.8:-5);changeLabel(signText,PLAN_OPTIONS.sign[p.sign]);
   collection.position.x=p.collection==='front'?0:2.8;collection.position.z=p.collection==='front'?-3.2:-4.4;
   helper.position.set(p.helper==='greet'?1.5:p.helper==='collect'?collection.position.x:1.1,0,p.helper==='greet'?-1.6:p.helper==='collect'?collection.position.z-.9:JUNIPER.staffZ);
   changeLabel(trialBoard,'Workbench');
  }
  collectionObstacle.x=collection.position.x;collectionObstacle.z=collection.position.z;const samRole=s.revision===3?s.plan.helper:(s.solution==='helper'?'greet':'packing');changeLabel(helperLabel,'Sam');helperLabel.position.set(helper.position.x,2.08,helper.position.z);
  if(previousSolution!==s.solution){customerProgress=s.tested?1:0;previousSolution=s.solution;}
  refreshOfficeGuidance();if(store.error)announce(store.error);
 }
 let gardener=null;
 // Framed, open doorway marks the office entrance without blocking the route.
 const beforeEntrance=new Set(scene.children);
 for(const z of [2.4,5.6]){box(.35,3.3,.28,-12,1.65,z,'#e4e3dc');obstacles.push({x:-12,z,w:.35,d:.28});}
 box(.45,.5,3.5,-12,3.1,4,'#e4e3dc');
 function entrancePlaque(text,y,width,height){const sprite=label(text,0,0,0,width);scene.remove(sprite);labels.splice(labels.findIndex(item=>item.sprite===sprite),1);const plaque=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshStandardMaterial({map:sprite.material.map,roughness:.9,side:THREE.DoubleSide}));plaque.rotation.y=Math.PI/2;plaque.position.set(-11.74,y,4);scene.add(plaque);}
 entrancePlaque('MARKETS ADMINISTRATION',3.12,3.35,.42);
 entrancePlaque('RECEPTION',2.73,1.5,.25);
 const entranceExterior=scene.children.filter(child=>!beforeEntrance.has(child));
 const adminSpots=[{x:-9,z:5.3,radius:1.4,label:'Talk to Kenji / administration entrance',action:()=>show('Kenji / welcome','“Hi, I’m Kenji. I look after the community garden. Looking for the market team’s offices? This is Markets Administration. Reception will help you find Nora, Dev or the opportunities team.”',[['Take me to reception',()=>visitDistrict(2)],['Keep exploring',close]])},{x:-11.7,z:4,radius:1.2,label:'Enter the administration centre',action:()=>visitDistrict(2)}];
 const spots=[{x:-3,z:4,label:'Observe the queue',action:observe},{x:4.2,z:-1.8,label:'Set up & test',action:setup},{x:9,z:-1.8,label:'Use crew pass',action:crew},{x:0,z:-3.6,label:'Chat with Mara',action:mara},{x:-2,z:-.2,label:'Talk to the waiting customer',action:customer},{x:1.5,z:-3.3,label:'Ask Sam',action:sam},{x:-6,z:1.2,label:'Browse Little Finds',action:shop},{x:6.5,z:2.4,label:'Take a stage break',action:stage}];
 sync();if(store.state.solution)customerProgress=1;
 return {
  get observing(){return watching>0||observationHold||testing>0||Boolean(chapterPlayback);},
  scene,spawn:new THREE.Vector3(0,0,15),isOpen:()=>dialog.open,
  setVisible(value, entranceRoute){const entering=value&&!visible;visible=value;hud.hidden=!value;document.getElementById('experience').classList.toggle('in-market',value);if(!value){hud.classList.remove('jk-watching');clearPraise();stopMara();approaching=0;bubbles.clear();districtVisit++;activeDistrict=false;districtRoute.hidden=districtHelp.hidden=true;endPreview();clearTimeout(introTimer);watching=0;observationHold=false;testing=0;close();stopMusic();}else{cast.start();store.reload();profileId=profileKey();progress=readProgress();lastLevel=-1;sync();announce(store.error||lastAnnounced||(store.state.paid?'Resuming a completed practice shift.':'Walk close to Mara, then press E or tap Chat with Mara.'));if(entering&&!publicAdminReview){if(entranceRoute==='mara')showInitiativeEntrance('mara');else showInitiativeEntrance();}}},
  interaction(p){if(approaching||dialog.open||watching>0||testing>0||chapterPlayback)return null;
   if(!activeDistrict&&Math.abs(p.x)<2.25&&p.z>16)return {label:'Return to campus',action:onExit};
   const current=store.state;
   if(current.revision===3&&!current.paid&&!activeDistrict){
    if(!current.accepted&&did('start')){
     const next=dining[tableKeys.filter(did).length];
     if(next&&Math.hypot(p.x-next.x,p.z-next.z)<next.radius)return {label:next.label,action:next.action,x:next.x,z:next.z,radius:next.radius};
    }
    if((!current.accepted&&openingObserved)||(current.accepted&&current.tested)){
     const near=nearestInteraction(spots.filter(el=>el.action===mara),p);
     if(near)return near;
     if(!current.accepted&&!did('start')&&Math.abs(p.x)<4)return null;
    }
    if(current.accepted&&!did('routine')&&!current.tested&&!arrangementReady){
     const near=nearestInteraction(spots.filter(el=>el.action===setup),p);
     if(near)return near;
     if(p.x<1&&p.x>-1.5&&p.z<0)return null;
    }
   }
   if(!activeDistrict&&pendingGuest(current)&&Math.hypot(p.x+4.4,p.z-8.7)<1.8)return {label:'Speak to the customer at table one',action:customerVisit};
   if(!activeDistrict&&!current.accepted&&current.events.includes('gig:customerOffer')&&!current.events.includes('gig:customerAnswer')&&Math.hypot(p.x+4.4,p.z-8.7)<1.65)
    return {label:did('customerChecked')?'Tell the customer where to collect':'Speak to the waiting customer',action:speakToWaitingCustomer};
   if(!activeDistrict&&!current.accepted&&did('start')&&Math.hypot(p.x-2.8,p.z+3.7)<1.35)
    return {label:'Look at the packing bench',action:packingBench};
   if(!current.accepted&&did('three')&&!did('checked')&&Math.hypot(p.x+6,p.z-3)<1.8)
    return {label:'Tables ready · take a moment',action:tables};
   if(!activeDistrict&&current.revision===3){
    const spot=nearestInteraction(secretSpots,p);if(spot)return spot;
    if(current.paid&&stations[progress.duty]){
     const [x,z,label]=stations[progress.duty];
     if(Math.hypot(p.x-x,p.z-z)<1.95)return {x,z,label,action:stationAction};
    }
   }
   if(!activeDistrict&&current.encore&&Math.hypot(p.x-9,p.z+1.8)<2)return {label:'Replay crew celebration',action:crew};
   const candidates=inAdministration(p.x,activeDistrict)?(district?.spots||[]):[...spots,...(canVisitAdministration()?adminSpots:[])].filter(item=>current.revision!==3||current.paid||(item.action!==crew&&(item.action!==setup||current.accepted)&&(item.action!==shop||!did('start'))));return nearestInteraction(candidates.map(s=>s.action===customer&&current.revision!==3&&current.solution?{...s,x:2.8,z:-2}:s.action===sam&&current.revision===3?{...s,x:current.plan.helper==='greet'?1.5:current.plan.helper==='collect'?collection.position.x:1.5,z:current.plan.helper==='greet'?-1.6:current.plan.helper==='collect'?collection.position.z+.9:-3.3}:s.action===sam&&(current.placed==='assign-helper'||current.solution==='helper')?{...s,x:1.5,z:-2.3}:s),p);},
  move(p,delta){if(approaching||watching>0||testing>0||chapterPlayback)return {x:p.x,y:p.y,z:p.z};const next={x:p.x,y:0,z:p.z},valid=(x,z)=>((x>-11.4&&x<11.4&&z>-12.7&&z<18)||(canVisitAdministration()&&district&&x>-34&&x<-12.8&&z>-12.5&&z<12.5)||(canVisitAdministration()&&district&&x>=-12.8&&x<=-11.4&&z>2.7&&z<5.3))&&!obstacles.some(o=>o.enabled!==false&&Math.abs(x-o.x)<o.w/2+.3&&Math.abs(z-o.z)<o.d/2+.3);if(valid(p.x+delta.x,p.z))next.x+=delta.x;if(valid(next.x,p.z+delta.z))next.z+=delta.z;return next;},
  update(dt,t,camera,playerPosition){lastOfficePosition=playerPosition?.x??null;if(!visible)return;
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   harbour.tick(t,activeDistrict,camera);
   if(!activeDistrict&&testing>6&&testing<9){
    const result=evaluatePlan(progress.duty==="lead"&&rushPlan?rushPlan:store.state.plan);
    if(result.effective){
     maraActor.rotation.x=.12*Math.sin((testing-6)*Math.PI*2);
     hud.querySelector('#market-objective').textContent=result.pickup===4?'“Found it! Thanks for helping.”':'Mara · “That’s working better!”';
    }
   }else maraActor.rotation.x=0;
   if(activeDistrict||chapterPlayback){directions.onload=directions.onerror=null;directions.hidden=true;}
   if(canVisitAdministration()&&playerPosition&&playerPosition.x<-5&&!district&&!districtPreparing&&performance.now()>districtRetryAt){districtRetryAt=performance.now()+10000;prepareDistrict().catch(()=>announce('Administration is still loading. Use Enter to retry.'));}

   if(playerPosition&&district){const inside=inAdministration(playerPosition.x,activeDistrict);if(inside!==activeDistrict){activeDistrict=inside;if(!inside){sync();}else {refreshOfficeGuidance();if(!receptionSeen)reception();}}if(inside){if(!dialog.open&&playerPosition.z>4.4&&playerPosition.x<-23)districtWeek=4;else if(!dialog.open&&playerPosition.z<-3&&playerPosition.x<-23)districtWeek=2;else if(!dialog.open&&playerPosition.x>-23&&playerPosition.z<1)districtWeek=3;refreshOfficeGuidance();}}
   entranceExterior.forEach(part=>part.visible=canVisitAdministration()&&!activeDistrict);if(gardener)gardener.visible=canVisitAdministration()&&!activeDistrict;
const focused=watching>0||observationHold||testing>0;for(const {sprite,width}of labels){const role=sprite===maraLabel||sprite===helperLabel;
    const near=playerPosition&&Math.hypot(playerPosition.x-sprite.position.x,playerPosition.z-sprite.position.z)<3.4;
    sprite.material.visible=(observationLabels.includes(sprite)||(!focused&&!dialog.open&&(role?near:!sprite.userData.napkinMarker||!approaching)));
    const factor=Math.min(1,camera.position.distanceTo(sprite.position)/10);
    const span=role?1.06:width;
    sprite.scale.set(span*factor,span*factor/4,1);}const s=store.state;
   if(s.paid&&progress.duty==='lead'&&rushPlan)s.plan=rushPlan;
   if(s.paid&&progress.duty&&progress.duty!=='lead')s.tested=false;
   if(s.paid&&progress.winning&&!progress.duty){s.plan=progress.winning;s.tested=true;}
   collectionLabel.visible=s.accepted||camera.position.distanceTo(collection.position)<7;
   if(!dialog.open&&watching>0){
    watching+=dt;
    hud.querySelector('#market-objective').textContent='Watch where people go.';

    if(watching>=9){watching=0;observationHold=true;
     if(s.revision===3&&!s.accepted){bubbles.clear();openingObserved=true;observationHold=false;
      show('The bell rings again','One customer checks a phone. Two more step into line.',[
       ['Carry on with my shift',()=>resumeWork()],['Speak to Mara',talkDuringShift],['Watch again',beginObservation]
      ]);}
     const recorded=s.accepted&&(s.observed||s.paid||commit('observe','Opening queue observed.'));
     if(recorded)show('What you observed','Phone customers waited in the ordering queue while their bags sat at collection. From behind the queue, the counter is hard to see.',[['Watch again',beginObservation]]);
    }
   }
   if(!dialog.open&&testing>0){testing+=dt;customerProgress=reduced?1:Math.min(1,testing/(s.revision===3?7:4));if(s.revision===3&&(testing<=6||!evaluatePlan(s.plan).effective))hud.querySelector('#market-objective').textContent=testing<3?'Test group: four phone customers and two walk-up customers are arriving.':testing<6?'Watch who reaches collection and who joins the ordering queue.':'The group is finishing. Check customer access and how many orders are ready.';if(testing>=(s.revision===3?9:5)){testing=0;if(s.revision===3){observationHold=false;if(s.paid&&progress.duty==='lead')supervisorResult();else if(commit('run-trial','This group has finished. What do you notice in the results?'))trialResults();}else if(commit('test',s.placed==='place-counter'?'Customers still cannot see the sign. Revise and try again.':'Customers found collection. Ask them what helped.'))show('Trial result',store.state.solution?'The customers reached collection without joining the ordering queue. Check with the customer to review the result.':'The sign was hidden behind the queue. Customers still joined ordering. Change the position at the setup station and try again — no pay lost.');}}
   if(!testing&&(s.solution||(s.revision===3&&s.tested)))customerProgress=Math.min(1,customerProgress+dt*.28);customers.forEach((g,i)=>{const start=[[-2,-1],[-3,1],[-2,2.5]][i];const progress=(s.solution||(testing>0&&s.placed!=='place-counter'))?Math.max(0,Math.min(1,customerProgress*1.4-i*.18)):0;g.position.x=THREE.MathUtils.lerp(start[0],2.8,progress);g.position.z=THREE.MathUtils.lerp(start[1],-3.3+i*.75,progress)+(watching>0?Math.sin(watching*.8+i)*.35:0);});if(s.revision===3){const outcome=testing>0||s.paid&&progress.winning&&!progress.duty?evaluatePlan(s.plan):(s.tested?s.trials.at(-1)?.outcome:null);const moving=testing>0||Boolean(outcome);[...customers,...extraCustomers].forEach((g,i)=>{
    const start={x:i<4?-2-(i%2)*.9:-.6,z:1+(i<4?Math.floor(i/2):i-4)*1.3};const reached=outcome&&(i<4?i<outcome.pickup:i-4<outcome.ordering);const dest=reached?(i<4?{x:s.plan.collection==='front'?.4:3.05,z:(s.plan.collection==='front'?-2.6:-3.1)+i*.8}:{x:-1.25,z:(s.plan.collection==='front'?-2.5:-3.5)+(i-4)*.9}):{x:-2-(i%2)*.9,z:-.4+Math.floor(i/2)*1.05};
    const raw=moving?(reduced?1:Math.min(1,Math.max(0,customerProgress*1.4-i*.08))):0;
    const progress=raw*raw*(3-2*raw);g.position.set(THREE.MathUtils.lerp(start.x,dest.x,progress),0,THREE.MathUtils.lerp(start.z,dest.z,progress));
   });}
   if((pendingGuest(s)||s.events.includes('gig:customerOffer'))&&!s.events.includes('gig:customerAnswer')&&!s.accepted&&!watching&&!testing){
    customers[0].position.set(-4.4,0,8.7);
   }
   if(approaching>0&&!dialog.open&&playerPosition){
    approaching+=dt;
    const guest=customers[0],progress=reduced?1:Math.min(1,approaching/2.4);
    guest.position.x=THREE.MathUtils.lerp(-2,playerPosition.x+.85,progress);
    guest.position.z=THREE.MathUtils.lerp(1,playerPosition.z-.85,progress);
    guest.lookAt(playerPosition.x,0,playerPosition.z);
    if(progress===1){approaching=0;customerVisit();}
   }
   if(dialog.open&&dialog.querySelector('#market-dialog-title')?.textContent==='A customer stops at your table'&&playerPosition)
    customers[0].position.set(playerPosition.x+.85,0,playerPosition.z-.85);
   // Observation owns these transforms after the revision-specific trial loop.
   // Otherwise revision 3 immediately overwrites the movement with idle positions.
   const observing=watching>0||observationHold;
   observationLabels.forEach(l=>l.visible=false);
   if(!observing){
    if(!approaching&&!dialog.open&&!activeDistrict&&!chapterPlayback&&s.revision===3&&!s.accepted&&!did('one')&&playerPosition&&playerPosition.z<13&&playerPosition.z>-3){
     chatter=(chatter+dt)%21;
     const speaker=Math.floor(chatter/7),person=[customers[0],customers[2],extraCustomers[1]][speaker];
     if(person&&chatter%7<4.5&&person.position.clone().project(camera).z<1)bubbles.play(speaker,person,camera);else bubbles.clear();
    }else bubbles.clear();
   }
   if(observing){
    const elapsed=observationHold?9:watching;
    const queue=[...customers,...extraCustomers];if(!s.accepted&&s.events.includes("gig:customerAnswer"))queue.shift();
    queue.forEach((g,i)=>{
     const progress=reduced?1:THREE.MathUtils.clamp((elapsed-i*.45)/4.5,0,1);
     const start={x:i%2?-3.5:-1.2,z:3.8+Math.floor(i/2)*.8};
     const end={x:-1.45-(i%2)*.85,z:-2.2+Math.floor(i/2)*1.25};
     g.position.set(THREE.MathUtils.lerp(start.x,end.x,progress),0,THREE.MathUtils.lerp(start.z,end.z,progress));
    });
    if(s.revision===3&&!s.accepted&&watching>0){
     const speaker=Math.min(2,Math.floor(watching/3));
     bubbles.play(speaker,queue[[0,2,4][speaker]],camera);
     observationLabels.forEach(l=>l.visible=false);
    }
    observationLabels[0].position.set(customers[0].position.x-.55,3.05,customers[0].position.z);
    observationLabels[1].position.set(extraCustomers[1].position.x+.55,2.05,extraCustomers[1].position.z);
    observationLabels[2].position.set(collection.position.x,1.95,collection.position.z);
   }
   if(testing>0){
    observationLabels[0].position.set(customers[0].position.x-.55,3.05,customers[0].position.z);
    observationLabels[1].position.set(extraCustomers[1].position.x+.55,2.05,extraCustomers[1].position.z);
    observationLabels[2].position.set(collection.position.x,1.95,collection.position.z);
   }
   celebrationTime=Math.max(0,celebrationTime-dt);changeLabel(thanks,celebrationTime>0?'THIS ONE IS FOR THE JUNIPER CREW!':'YOUR FIRST GIG / CREW MEMORY');band.forEach((p,i)=>p.rotation.z=reduced?0:Math.sin(t*2+i)*.035);audience.forEach((p,i)=>{p.rotation.z=!reduced&&celebrationTime>0?Math.sin(t*3+i)*.07:0;});
   if(chapterPlayback){
    chapterPlayback.time+=dt;
    const preview=chapterPlayback,progress=reduced?1:Math.min(1,preview.time/6);
    [...customers,...extraCustomers].forEach((g,i)=>{const startX=-2-(i%2)*.9,startZ=1+Math.floor(i/2)*1.3;g.position.set(THREE.MathUtils.lerp(startX,i<preview.served?3.1:startX,progress),0,THREE.MathUtils.lerp(startZ,i<preview.served?-2.7+i*.6:startZ,progress));});
    hud.querySelector('#market-objective').textContent=`REHEARSAL: ${preview.served}/6 groups supported. ${6-preview.served} groups still waiting. Your paid shift is unchanged.`;
    if(preview.time>=9)endPreview();
   }
   district?.update(dt,t,reduced,playerPosition);
   if(gardener)gardener.rotation.z=reduced?0:Math.sin(t*1.2)*.04;
   moveGuest(dt,s,reduced);
   if(testing&&s.revision===3){
    const ready=showRush(evaluatePlan(s.plan),customerProgress);
    trialBags.forEach((bag,i)=>bag.visible=i<ready);
   }
   service.festival(dt,t,reduced);
   service.restore();cast.update(dt,reduced);
   if(playerPosition&&!activeDistrict){
    for(const person of [maraActor,helper]){
     const dx=playerPosition.x-person.position.x,dz=playerPosition.z-person.position.z;
     const angle=dz>0&&Math.hypot(dx,dz)<4?Math.atan2(dx,dz):0;
     person.rotation.y+=(angle-person.rotation.y)*(reduced?1:Math.min(1,dt*6));
    }
    if(!s.accepted&&!observing&&!approaching&&(pendingGuest(s)||s.events.includes('gig:customerOffer')&&!s.events.includes('gig:customerAnswer')))customers[0].lookAt(playerPosition.x,0,playerPosition.z);
   }
   for(const d of dining)if(d.napkins.visible)d.napkins.scale.y=reduced?1:Math.min(1,d.napkins.scale.y+dt*2.6);
   if(!reduced&&celebrationTime>0)audience.forEach((person,i)=>person.position.y=.115*Math.abs(Math.sin(5*t+i)));
   else audience.forEach(person=>person.position.y=0);
   service.update(t,reduced,!activeDistrict&&!approaching&&!observing&&!testing&&!chapterPlayback&&!s.accepted&&!departure&&!waitingAtTable()&&!s.events.includes('gig:customerAnswer')&&!s.events.includes('gig:customerRefer'));
   performer.rotation.z=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(t*2)*.03;},
  resumeFromPortfolio:close,journal,caseNote,initiativeLearning:learning,openChapters,visitDistrict,refreshPractice:()=>{store.reload();sync();},marketMoney:()=>{store.reload();return {...store.state,error:store.error,locked:store.locked};},changeMoney:type=>{store.reload();const ok=['save','withdraw','donate'].includes(type)&&store.dispatch(type);sync();return {ok,error:store.error};},replayIntro:maraIntro,snapshot:()=>({adminReview:publicAdminReview,officeFlow:{visible,active:activeDistrict,receptionSeen,week:districtWeek,playerX:lastOfficePosition},...(district?{district:district.snapshot()}:{}),chapters:openingChapters?.snapshot()||null,guidance:labels.filter(l=>l.sprite.visible&&l.sprite.material.visible).map(l=>l.sprite===maraLabel?'Mara':l.sprite===helperLabel?'Sam':'Market activity'),observation:{running:watching>0,elapsed:watching,holding:observationHold,testing:testing>0},visuals:cast.snapshot(),practice:true,...store.state,curriculumProgress:initiativeProgress(store.state),storageError:store.error})
 };
}
