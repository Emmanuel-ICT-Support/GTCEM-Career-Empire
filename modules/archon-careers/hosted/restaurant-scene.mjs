import {buildJuniperService} from './juniper-service.mjs?v=night-markets-20261127';
import {poseKitchenActor,getSeatedActor,fitMarketActor,animateMarketActor,getStudioVisitor,getChe,getStudent,getMarketCustomer} from './static-staff.mjs?v=night-markets-20261127';
import * as T from './vendor/three.module.js';
import {restaurantProgress,restaurants} from './noodle-story.mjs?v=night-markets-20261127';

// World-space patios deliberately sit west of the grid, not in front of the
// inward-turned Lantern façade (whose local front crosses the top board row).
export function restaurantStageLayout(team){
 return team==='A'
  ?{x:-3.5,z:-5.7,width:1.25,depth:1.20,extraX:-4.9,extraZ:-5.7,extraWidth:1.14,extraDepth:1.20}
  :{x:3.5,z:-5.7,width:1.30,depth:1.20,extraX:4.9,extraZ:-5.7,extraWidth:1.30,extraDepth:.95};
}
export const restaurantStageNames=['Noodle cart','Pop-up noodle stall','Noodle van','Noodle bar','Night market favourite'];

export function createRestaurantProgress(parent,{team,x,width,header,sign,box,ball,cylinder,getStaticStaff,makeKitchenHand,world=parent}){
 const colour=team==='A'?0x159c91:0xde795f,teamColour=new T.Color(colour),layout=restaurantStageLayout(team);
 // Name stays on the building even before the separately earned canvas canopy.
 if(team==='A'){
  const title=sign('JUNIPER’S KITCHEN',width-.12,.25,false,{background:'#164f49',font:'bold 55px Georgia'});
  title.name='Juniper permanent shop name';title.position.set(x,1.07,-4.78);parent.add(title);
 }
 const saturation={value:0},facadeMaterials=[],baseLights=[],legacyPhases=[];
 parent.traverse(object=>{
  if(object.userData.restaurantMinTier)legacyPhases.push(object);
  if(object.isLight)baseLights.push({light:object,intensity:object.intensity});
  if(!object.isMesh)return;
  const multiple=Array.isArray(object.material),materials=(multiple?object.material:[object.material]).map(source=>{
   const material=source.clone(),normal=material.color.clone();
   if(object.userData.restaurantTeamTrim)normal.copy(teamColour);
   material.color.copy(normal);
   material.onBeforeCompile=shader=>{
    shader.uniforms.restaurantSaturation=saturation;
    shader.fragmentShader='uniform float restaurantSaturation;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat restaurantGrey=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));\ndiffuseColor.rgb=mix(vec3(restaurantGrey),diffuseColor.rgb,restaurantSaturation);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat restaurantGlowGrey=dot(totalEmissiveRadiance,vec3(.2126,.7152,.0722));\ntotalEmissiveRadiance=mix(vec3(restaurantGlowGrey),totalEmissiveRadiance,restaurantSaturation);');
   };
   material.customProgramCacheKey=()=> 'restaurant-earned-saturation-v1';
   facadeMaterials.push(material);return material;
  });object.material=multiple?materials:materials[0];
 });
 const group=new T.Group();group.name=restaurants[team].name+' earned patio';group.userData.restaurantTeam=team;world.add(group);
 const phases=new Map();for(const level of [1,2,3,4]){const phase=new T.Group();phase.name='Restaurant upgrade tier '+level;phase.userData.restaurantTier=level;phase.visible=false;group.add(phase);phases.set(level,phase);}
 const lamps=[],lampLights=[],bulbs=[],customers=[],canvases=[];
 const makeBox=(p,c,size,pos)=>box(p,c,size,pos),makeBall=(p,c,size,pos)=>ball(p,c,size,pos);
 const disc=(p,c,r,h,pos)=>{const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,20),new T.MeshStandardMaterial({color:c,roughness:.7}));mesh.position.set(...pos);mesh.castShadow=true;p.add(mesh);return mesh;};
 const plaque=sign(restaurants[team].short.toUpperCase(),layout.width,.18,false,{background:team==='A'?'#164f49':'#75451f',font:'bold 53px system-ui'});
 plaque.position.set(layout.x,.89,layout.z-layout.depth*.45);phases.get(1).add(plaque);
 for(const side of [-1,1])makeBox(phases.get(1),colour,[.075,1.16,.075],[layout.x+side*layout.width*.44,.24,layout.z-layout.depth*.45]);
 function deck(parent,cx,cz,w,d){
  makeBox(parent,0xc49d71,[w,.075,d],[cx,-.303,cz]);
  makeBox(parent,0x826047,[w-.07,.025,d-.07],[cx,-.254,cz]);
  for(let i=0;i<9;i++)makeBox(parent,i%2?0xb58b60:0xc7a074,[w/9-.012,.013,d-.09],[cx+w*((i+.5)/9-.5),-.235,cz]);
 }
 function table(parent,cx,cz){
  disc(parent,0xd4a367,.16,.035,[cx,.075,cz]);disc(parent,0x4b5149,.023,.30,[cx,-.09,cz]);
  disc(parent,0x4b5149,.12,.018,[cx,-.237,cz]);
  for(const side of [-1,1]){
   makeBox(parent,colour,[.115,.027,.12],[cx+side*.23,-.065,cz]);
   makeBox(parent,colour,[.022,.17,.12],[cx+side*.28,.008,cz]);
   for(const dz of [-.04,.04])makeBox(parent,0x584c3e,[.016,.17,.016],[cx+side*.23,-.16,cz+dz]);
  }
  disc(parent,0xf7ead0,.023,.045,[cx,.113,cz]);
 }
 const second=phases.get(2);deck(second,layout.x,layout.z,layout.width,layout.depth);
 for(const side of [-1,1])table(second,layout.x,layout.z+side*layout.depth*.28);
 for(const side of [-1,1]){
  const px=layout.x+side*layout.width*.42,pz=layout.z+layout.depth*.43;
  disc(second,0x484b3e,.023,1.15,[px,.34,pz]);
  const lamp=makeBall(second,0xffdc9c,[.065,.095,.065],[px,.96,pz]);lamp.material=new T.MeshStandardMaterial({color:0xffdca0,emissive:0xffbd66,emissiveIntensity:1.1});lamps.push(lamp);
  const pool=new T.PointLight(0xffc77c,.45,1.6,2);pool.position.set(px,.91,pz);second.add(pool);lampLights.push(pool);
  makeBox(second,0x524f3b,[.17,.03,.15],[px,1.065,pz]);
 }
 // Three permanent diners plus a bounded queue driven by reciprocal momentum.
 for(let i=0;i<9;i++){
  const person=new T.Group();person.name='Restaurant customer '+i;
  const px=layout.x+(i<3?(i===1?.23:-.23):(i%2?1:-1)*layout.width*.36),pz=layout.z+(i<3?(i===2?1:-1)*layout.depth*.28:(Math.floor((i-3)/2)-1)*layout.depth*.34);
  person.position.set(px,-.22,pz);person.userData.home=person.position.clone();
  makeBox(person,[0x527e73,0xc78858,0x687caf][i%3],[.12,.22,.085],[0,.30,0]);
  makeBall(person,[0xc98d68,0xe2b18d,0x9f694e][i%3],[.062,.07,.06],[0,.47,0]);
  for(const side of [-1,1])makeBox(person,0x304249,[.035,.18,.045],[side*.036,.10,0]);
  second.add(person);customers.push(person);
 }
 const third=phases.get(3);
 // Third table occupies the rear edge, leaving a central circulation strip.
 table(third,layout.x,layout.z-layout.depth*.02);
 const canopy=new T.Group();canopy.name='Striped canvas canopy';canopy.position.set(layout.x,1.20,layout.z);third.add(canopy);
 const canvasGeometry=new T.PlaneGeometry(layout.width+.06,layout.depth+.06,24,12);canvasGeometry.rotateX(-Math.PI/2);
 const canvasMaterial=new T.MeshStandardMaterial({color:0xfff1d3,roughness:.96,side:T.DoubleSide});
 canvasMaterial.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat stripe=step(.5,fract(vUv.x*8.0));\ndiffuseColor.rgb*=mix(vec3(1.0),vec3('+teamColour.r.toFixed(5)+','+teamColour.g.toFixed(5)+','+teamColour.b.toFixed(5)+'),stripe);');};
 canvasMaterial.defines={USE_UV:''};canvasMaterial.customProgramCacheKey=()=> 'restaurant-stripes-'+team;
 const canvas=new T.Mesh(canvasGeometry,canvasMaterial);canvas.castShadow=true;canopy.add(canvas);canvases.push({mesh:canvas,rest:canvasGeometry.attributes.position.array.slice()});
 for(const side of [-1,1])for(const edge of [-1,1])disc(third,0x786344,.018,1.45,[layout.x+side*layout.width*.47,.48,layout.z+edge*layout.depth*.47]);
 makeBox(third,0x5d5038,[layout.width*.86,.006,.006],[layout.x,1.17,layout.z+layout.depth*.48]);
 for(let i=0;i<7;i++){
  const bulb=makeBall(third,0xffd790,[.027,.035,.027],[layout.x+(i-3)*layout.width*.135,1.13,layout.z+layout.depth*.48]);
  bulb.material=new T.MeshStandardMaterial({color:0xffe7ae,emissive:0xffc478,emissiveIntensity:1});bulbs.push(bulb);
 }
 for(const side of [-1,1]){
  const px=layout.x+side*layout.width*.42,pz=layout.z-layout.depth*.42;
  makeBox(third,0xb68a61,[.17,.18,.17],[px,-.14,pz]);
  for(let leaf=0;leaf<5;leaf++){const sprig=makeBall(third,leaf%2?0x718d48:0x426b43,[.03,.18,.025],[px+Math.sin(leaf*2.4)*.04,.035,pz+Math.cos(leaf*2.4)*.04]);sprig.rotation.z=(leaf-2)*.16;}
 }
 const fourth=phases.get(4);deck(fourth,layout.extraX,layout.extraZ,layout.extraWidth,layout.extraDepth);
 for(const side of [-1,1])table(fourth,layout.extraX,layout.extraZ+side*layout.extraDepth*.27);
 const crown=sign('MARKET FAVOURITE!',2.85,.44,false,{background:team==='A'?'#164f49':'#75451f',foreground:'#ffe699',font:'bold 66px system-ui'});
 crown.position.set(x,2.15,-4.78);parent.add(crown);
 crown.material=new T.MeshStandardMaterial({map:crown.material.map,emissive:0xffcf79,emissiveMap:crown.material.map,emissiveIntensity:.35,roughness:.65});
 for(const side of [-1,1]){
  makeBox(fourth,0x7c654b,[.026,1.55,.026],[layout.extraX+side*layout.extraWidth*.44,.48,layout.extraZ-layout.extraDepth*.43]);
  makeBox(fourth,colour,[.20,.44,.025],[layout.extraX+side*layout.extraWidth*.35,.95,layout.extraZ-layout.extraDepth*.43]);
 }
 // These trading models occupy the restaurant plot behind the board.
 const building=new T.Group();
 for(const child of [...parent.children])building.add(child);
 parent.add(building);
 const kiosk=new T.Group();kiosk.position.set(x,-.37,-5.18);parent.add(kiosk);
 const cart=new T.Group(),awning=new T.Group(),van=new T.Group();kiosk.add(cart,awning,van);
 function wheel(model,wx,wz){
   const tyre=disc(model,0x263138,.145,.06,[wx,.16,wz]);tyre.rotation.x=Math.PI/2;
   const hub=disc(model,0xd7bd95,.065,.066,[wx,.16,wz]);hub.rotation.x=Math.PI/2;
 }
 for(const wx of [-.36,.36])for(const wz of [-.21,.21])wheel(cart,wx,wz);
 makeBox(cart,colour,[1.04,.41,.48],[0,.44,0]);
 const cartName=sign(restaurants[team].name,1.00,.23,false,{background:team==='A'?'#11685e':'#984537',font:'bold 60px Georgia'});
 cartName.position.set(0,.46,.243);cart.add(cartName);
 makeBox(cart,0xe8d4ab,[1.13,.065,.54],[0,.67,0]);
 disc(cart,0x819497,.14,.13,[-.21,.76,0]);
 disc(cart,0xffedcd,.11,.06,[.25,.735,.05]);
 for(const edge of [-.46,.46])makeBox(cart,0xaa8863,[.032,.57,.032],[edge,.98,-.18]);
 makeBox(cart,colour,[1.18,.08,.66],[0,1.26,0]);
 for(let i=0;i<10;i++)makeBox(awning,i%2?colour:0xffde9c,[.195,.065,.96],[(i-4.5)*.192,1.49,0]);
 for(const edge of [-.87,.87])makeBox(awning,0xb0916a,[.035,1.45,.035],[edge,.73,-.35]);
 makeBox(awning,0xae7852,[.55,.06,.45],[.77,.64,.04]);
 for(const edge of [.55,.95])makeBox(awning,0x654f43,[.035,.6,.035],[edge,.32,.04]);
 for(const wx of [-.60,.62])for(const wz of [-.30,.30])wheel(van,wx,wz);
 van.scale.setScalar(1.28);
 // Separate walls leave an actual opening between the sill and the roof.
 makeBox(van,colour,[1.4,.32,.62],[-.16,.43,0]);
 makeBox(van,colour,[1.4,.06,.67],[-.16,1.20,0]);
 makeBox(van,0x42635d,[1.4,.60,.035],[-.16,.89,-.30]);
 for(const x of [-.84,.51])makeBox(van,colour,[.045,.60,.62],[x,.89,0]);
 makeBox(van,colour,[1.4,.15,.035],[-.16,1.105,.305]);
 const windowLight=new T.PointLight(0xffecd4,1.5,2.4,2);
 windowLight.position.set(-.20,1.06,.73);van.add(windowLight);
 makeBox(van,colour,[.48,.64,.62],[.75,.59,0]);
 makeBox(van,0x93c2bb,[.34,.27,.025],[.76,.73,.318]);

 makeBox(van,0xffdda1,[1.12,.045,.24],[-.19,.59,.40]);
 // Share the glazed bowl and food geometry across the takeaway orders.
 const vanOrders=new T.Group(),vanCrew=new T.Group();van.add(vanOrders,vanCrew);
 const servingBowl=new T.Group();
 const glaze=new T.MeshStandardMaterial({color:0xffefd6,roughness:.23,side:T.DoubleSide});
 const profile=[[.026,0],[.031,.006],[.046,.019],[.058,.047],[.055,.049],[.051,.042],[.032,.014],[.024,.009]];
 servingBowl.add(new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24),glaze));
 disc(servingBowl,0x96572d,.051,.004,[0,.040,0]);
 const noodleGold=new T.MeshStandardMaterial({color:0xffcf67,roughness:.65});
 for(let strand=0;strand<3;strand++){
   const points=Array.from({length:24},(_,i)=>{
     const angle=i*.53+strand*2.1,r=.025+.009*Math.cos(angle*2+strand);
     return new T.Vector3(r*Math.cos(angle),.044+.002*Math.sin(angle*3+strand),r*Math.sin(angle));
   });
   servingBowl.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),26,.0025,5,false),noodleGold));
 }
 for(let i=0;i<3;i++)makeBall(servingBowl,0x63a24a,[.009,.003,.005],[.022-i*.013,.049,.012+i*.003]);
 for(let row=0;row<2;row++){
   for(let i=0;i<4;i++){
     const order=servingBowl.clone();
     order.position.set(-.65+i*.183+row*.045,.613,.353+row*.111);
     order.rotation.y=i*1.7+row;vanOrders.add(order);
   }
 }
 const grill=sign(restaurants[team].name,1.08,.18,false,{background:'#253e42',font:'bold 52px Georgia'});
 grill.position.set(-.19,1.10,.34);van.add(grill);
 const staffer=new T.Group();kiosk.add(staffer);
 makeBox(staffer,0xe4d7ba,[.22,.35,.12],[0,.53,0]);
 makeBall(staffer,0xba8462,[.108,.13,.10],[0,.79,0]);
 makeBox(staffer,0xf6eacf,[.21,.10,.17],[0,.91,0]);
 // Use the board cast for every person in the storefront shot.
 function cast(group,role,height){
   if(!getStaticStaff)return;
   group.clear();
   getStaticStaff(team,role).then(model=>{
     if(!model)return;
     model.scale.setScalar(height);
     group.add(model);
   });
 }
 cast(staffer,'EL',.93);
 const visitors=[];
 for(let i=0;i<4;i++){
   const guest=customers[i].clone();guest.position.set((i-1.5)*.35,0,.65+(i%2)*.16);kiosk.add(guest);visitors.push(guest);
 }
 // Paper lanterns are built around a single warm core with brass end caps.
 const lanternBodies=[];
 function lantern(parent,x,y,z,r){
   const body=makeBall(parent,team==='A'?0xffb259:0xff7454,[r,r*1.26,r],[x,y,z]);
   body.material=new T.MeshStandardMaterial({color:team==='A'?0xffb45d:0xff795d,emissive:0xff8428,emissiveIntensity:.38,roughness:.74});
   for(const side of [-1,1])disc(parent,0x73522c,r*.52,.018,[x,y+side*r*1.14,z]);
   disc(parent,0xf2c267,.008,.07,[x,y-r*1.26-.035,z]);lanternBodies.push(body);
 }
 for(const side of [-1,1])lantern(awning,side*.80,1.31,.37,.09);
 for(const side of [-1,1]){
   makeBox(van,0xf6dc9b,[.12,.09,.025],[.75+side*.12,.52,.33]);
 }
 makeBox(van,0xeac886,[1.38,.035,.026],[-.16,.44,.33]);
 for(let i=0;i<7;i++){
   const fraction=i/6,px=layout.extraX+(fraction-.5)*layout.extraWidth*.94;
   const height=1.33-.16*Math.sin(Math.PI*fraction);
   disc(fourth,0x56493a,.007,1.46-height,[px,(1.46+height)/2,layout.extraZ+.31]);
   lantern(fourth,px,height-.055,layout.extraZ+.31,.052);
 }
 makeBox(fourth,0x73522c,[layout.extraWidth,.026,.026],[layout.extraX,1.46,layout.extraZ+.31]);
 function dressGuest(person,i,height,storefront=false){
   (storefront&&i===3?getStudioVisitor("hannah"):getMarketCustomer(i)).then(model=>{if(model){person.clear();if(storefront){fitMarketActor(model,.99);person.userData.animate=animateMarketActor(model);}else model.scale.setScalar(height);person.add(model);}});
 }
 visitors.forEach((person,i)=>dressGuest(person,i,.76,true));
 customers.forEach((person,i)=>dressGuest(person,i,.65));
 const student=new T.Group();kiosk.add(student);
 getStudent().then(model=>{if(model){fitMarketActor(model,.98);student.add(model);}});
 student.position.set(.93,0,.38);student.rotation.y=-1.95;
 const secondStudent=new T.Group();kiosk.add(secondStudent);
 getChe().then(model=>{if(model){fitMarketActor(model,.96);secondStudent.add(model);secondStudent.userData.animate=animateMarketActor(model);}});
 secondStudent.position.set(-.99,0,.42);secondStudent.rotation.y=2.05;
 const diningParty=new T.Group();second.add(diningParty);
 for(const [i,side] of [-1,1].entries()){
   const chair=new T.Group();diningParty.add(chair);
   chair.position.set(layout.x+side*.23,-.065+.0135+.093,layout.z-side*layout.depth*.28);
   chair.rotation.y=-side*Math.PI/2;
   getSeatedActor(i?'seated-visitor':'seated-market').then(actor=>{if(actor)chair.add(actor);});
 }
 const shopCrew=new T.Group();building.add(shopCrew);
 const register=makeBox(shopCrew,0x314747,[.13,.075,.10],[x+.6,.17,-4.91]);
 register.rotation.x=-.15;
 const cookingX=x-.53;
 makeBox(shopCrew,0x815838,[.57,.41,.28],[cookingX,-.16,-5.02]);
 disc(shopCrew,0x465153,.108,.024,[cookingX,.06,-5.0]);
 disc(shopCrew,0xaab5ae,.103,.116,[cookingX,.125,-5.0]);
 disc(shopCrew,0xb56e36,.096,.007,[cookingX,.185,-5.0]);
 const spoon=makeBox(shopCrew,0xa3794e,[.014,.17,.014],[cookingX,.24,-5.0]);
 const shopChef=new T.Group();shopCrew.add(shopChef);shopChef.position.set(cookingX,-.37,-5.23);
 const waiter=new T.Group();group.add(waiter);
 let stirArm;
 const kitchenActor=getStudioVisitor(team==='A'?'shop-chef':'lantern-cook');
 kitchenActor.then(actor=>{
   if(!actor)return;
   poseKitchenActor(actor);fitMarketActor(actor,.72);shopChef.add(actor);
   actor.traverse(o=>{if(o.isBone&&/RightForeArm$/i.test(o.name))stirArm=o;});
   if(stirArm)stirArm.userData.rest=stirArm.rotation.z;
 });
 const floorActor=getStudioVisitor(team==='A'?'seated-visitor':'lantern-server');
 floorActor.then(actor=>{
   if(!actor)return;
   fitMarketActor(actor,.91);waiter.add(actor);waiter.userData.animate=animateMarketActor(actor);
 });
 getStaticStaff(team,'RE').then(actor=>{
   if(!actor)return;
   fitMarketActor(actor,.72);actor.position.add(new T.Vector3(x+.61,-.37,-5.12));shopCrew.add(actor);
 });
 const counterChef=new T.Group();counterChef.position.set(x-.38,-.37,-4.65);building.add(counterChef);
 cast(counterChef,'CP',.94);
 const starter=buildJuniperService(kiosk,{sign,cart,team,name:restaurants[team].name,startingCart:true});
 const outgoing=new T.Group();kiosk.add(outgoing);
 if(starter)outgoing.add(starter.root);
 const service=buildJuniperService(kiosk,{sign,cart:starter?outgoing:cart,getStaticStaff,team,name:restaurants[team].name});
 const tickets=Array.from({length:9},(_,i)=>{
   const ticket=sign('ORDER '+String(21+i),.19,.09,false,{background:'#ffd988',foreground:'#392e25'});
   kiosk.add(ticket);ticket.visible=false;return ticket;
 });
 const hatch=new T.Group();van.add(hatch);
 const openingLeft=-.84+.045/2,openingRight=.51-.045/2;
 const openingTop=1.105-.15/2,sillTop=.59+.045/2;
 const stripeWidth=(openingRight-openingLeft)/8,hatchHeight=openingTop-sillTop;
 hatch.position.set((openingLeft+openingRight)/2,openingTop,.31+.027/2);
 const queueLight=new T.PointLight(0xfff0df,3.5,4.6,2);
 queueLight.position.set(-.4,1.85,2.15);kiosk.add(queueLight);
 const counterGlow=new T.PointLight(0xffdfad,1.8,3.4,2);
 counterGlow.position.set(.54,1.40,.49);van.add(counterGlow);
 for(let i=0;i<8;i++)makeBox(hatch,i%2?colour:0xffdfa7,[stripeWidth,hatchHeight,.027],[(i-3.5)*stripeWidth,-hatchHeight/2,0]);
 for(const [role,x] of [['CP',-.49],['EL',.13]]){
   getStaticStaff(team,role).then(model=>{
     if(!model)return;
     fitMarketActor(model,.85);
     model.position.x+=x;model.position.y+=.115;model.position.z+=.07;
     vanCrew.add(model);
   });
 }
 const vanVisitor=new T.Group();kiosk.add(vanVisitor);
 getStudioVisitor('cerys').then(model=>{
   if(model){fitMarketActor(model,.98);vanVisitor.add(model);vanVisitor.userData.animate=animateMarketActor(model);}
 });
 const framing=new T.Group();kiosk.add(framing);framing.visible=false;
 const uprights=[];
 for(const side of [-1,1])for(const depth of [-.38,.35]){
   const post=makeBox(framing,0xab8052,[.065,1.44,.065],[side*.87,.72,depth]);
   uprights.push(post);
 }
 const lintel=makeBox(framing,0xc99153,[1.82,.10,.08],[0,1.44,.35]);
 const hoist=makeBox(framing,0x464846,[.012,.48,.012],[0,1.72,.35]);
 const patioFill=new T.PointLight(0xffead1,3.7,4.5,2);
 patioFill.position.set(layout.x+.5,1.45,layout.z+1.6);second.add(patioFill);
 const outward=team==='A'?-1:1;
 const annexOffset=team==="B"?-.12:outward*.72;
 // The eastern shore cuts behind Lantern. Run its extension along the promenade.
 fourth.position.z=team==="B"?1.38:0;
 fourth.position.x=annexOffset;
 const annexPosts=[];
 for(const side of [-1,1])for(const end of [-1,1]){
   const post=makeBox(fourth,0x95643d,[.055,1.40,.055],
     [layout.extraX+side*.52,.46,layout.extraZ+end*.55]);
   annexPosts.push(post);
 }
 const roof=makeBox(fourth,colour,[1.23,.075,1.29],[layout.extraX,1.19,layout.extraZ]);
 const arrivals=new T.Group();fourth.add(arrivals);
 for(const [i,key] of ['che','cerys'].entries()){
   const guest=new T.Group();arrivals.add(guest);
   getStudioVisitor(key).then(actor=>{if(actor){fitMarketActor(actor,.90);guest.add(actor);guest.userData.animate=animateMarketActor(actor);}});
   guest.position.set(layout.extraX+(i-.5)*.56,-.37,layout.extraZ+1.03);
 }
 // Three short sky bursts above the completed terrace.
 const bursts=[0xffbd36,0x28ffd8,0xff5594,0xffdc60,0x79faff,0xff779d,0xffcd35].map((tint,index)=>{
   const geometry=new T.BufferGeometry();
   const rays=36;
   const positions=new T.BufferAttribute(new Float32Array(rays*6),3);
   geometry.setAttribute('position',positions);
   const material=new T.LineBasicMaterial({color:tint,transparent:true,depthWrite:false});
   const lines=new T.LineSegments(geometry,material);
   lines.frustumCulled=false;lines.visible=false;
   lines.position.set(layout.x-annexOffset+(index%2?1:-1)*(1.43+.16*(index%3)),2.48+.24*(index%3),layout.z-.58);
   const heads=new T.Points(geometry,new T.PointsMaterial({color:tint,size:.055,transparent:true,depthWrite:false,toneMapped:false}));
   lines.add(heads);
   fourth.add(lines);
   return {lines,positions,rays};
 });
 let expansionStarted=0;
 let shopStarted=0;
 let vanStarted=0;
 let state=restaurantProgress({})[team],targetSaturation=0,settle=1,previousLevel=0;
 function sync(tiles){
  state=restaurantProgress(tiles)[team];targetSaturation=state.level>0?1:0;
  if(state.level===4&&previousLevel!==4)expansionStarted=performance.now();
  if(state.level===3&&previousLevel!==3)shopStarted=performance.now();
  if(state.level===2&&previousLevel!==2)vanStarted=performance.now();
  if(state.level>previousLevel)settle=0;previousLevel=state.level;
  building.visible=state.level>=3;kiosk.visible=state.level<3;
  cart.visible=state.level<2;awning.visible=state.level===1;van.visible=state.level===2;
  const trading=!!service&&state.level===1;
  service?.show(trading||state.level===2);
  if(trading){cart.visible=false;awning.visible=false;}
  const starting=state.level===0;
  starter?.show(starting||trading);
  if(starting){outgoing.visible=true;outgoing.scale.setScalar(1);}
  if(starting)cart.visible=false;
  queueLight.visible=state.level===2;vanVisitor.visible=state.level===2;student.visible=starting||trading;secondStudent.visible=trading||state.level===2;
  staffer.visible=!trading;
  staffer.position.set(state.level===2?-.18:-.54,state.level===2?.04:0,state.level===2?.33:0);
  if(starting){staffer.position.set(-.39,0,-.22);staffer.rotation.y=.38;}else staffer.rotation.y=0;
  visitors.forEach((guest,i)=>guest.visible=i<[1,3,4,0,0][state.level]);
  phases.forEach((phase,level)=>phase.visible=state.level>=3&&state.level>=level);
  waiter.visible=shopCrew.visible=diningParty.visible=state.level>=3;
  counterChef.visible=state.level<3;
  if(state.level>=3){
    phases.get(1).visible=false;
    third.visible=false;
  }
  second.position.x=state.level>=3?(team==='A'?-.72:.72):0;
  legacyPhases.forEach(object=>object.visible=state.level>=object.userData.restaurantMinTier);
  customers.forEach((person,i)=>person.visible=i<(state.level>=3?3:Math.min(9,3+state.customers)));
  baseLights.forEach(({light,intensity})=>light.intensity=intensity*(state.level===0?.12:state.brightness*.55));
 }
 function update(dt,{time=0,reducedMotion=false}={}){
  service?.update(dt,reducedMotion||state.level===2);
  starter?.update(dt,reducedMotion);
  if(service&&state.level===1){
   const openingCart=starter?outgoing:cart;
   staffer.visible=openingCart.visible&&openingCart.scale.x>.95;
   const elapsed=reducedMotion?20:service.elapsed();
   const progress=T.MathUtils.clamp((elapsed-4.8)/1.9,0,1);
   secondStudent.visible=progress>0;
   secondStudent.position.set(-.91,0,.54+(1-progress)*2.15);
   secondStudent.rotation.y=T.MathUtils.lerp(Math.PI,2.05,T.MathUtils.smoothstep(progress,.83,1));
   secondStudent.userData.animate?.(dt,progress>0&&progress<1,reducedMotion);
   staffer.position.set(-.39,0,-.22);staffer.rotation.y=.38;
  }
  if(state.level>=3){
   const clock=reducedMotion?2:time%12;
   const outbound=T.MathUtils.clamp((clock-1)/3.6,0,1);
   const inbound=T.MathUtils.clamp((clock-7)/3.6,0,1);
   const travel=outbound-inbound;
   waiter.position.set(layout.x-outward*.26,-.37,layout.z-1.18+travel*1.42);
   waiter.rotation.y=outbound===1&&inbound===0?outward*Math.PI/2:clock<7?0:Math.PI;
   waiter.userData.animate?.(dt,!reducedMotion&&((outbound>0&&outbound<1)||(inbound>0&&inbound<1)),reducedMotion);
   const angle=reducedMotion?0:time*2.4;
   spoon.position.x=cookingX+.041*Math.cos(angle);spoon.position.z=-5+.041*Math.sin(angle);
   spoon.rotation.z=.22*Math.cos(angle);
   if(stirArm)stirArm.rotation.z=stirArm.userData.rest+.24*Math.cos(angle);
  }
  saturation.value=reducedMotion?targetSaturation:T.MathUtils.damp(saturation.value,targetSaturation,3.2,Math.min(dt,.1));
  settle=reducedMotion?1:Math.min(1,settle+Math.min(dt,.1)*.85);
  awning.scale.x=.05+.95*settle;
  const eased=1-(1-settle)**3;
  van.position.x=(team==='A'?-1:1)*2.1*(1-eased);
  van.rotation.z=reducedMotion?0:.025*Math.sin(settle*Math.PI*4)*(1-settle);
  const vanTime=reducedMotion?8:(performance.now()-vanStarted)/1000;
  if(state.level===2){
    vanCrew.visible=vanTime>=4.7;vanOrders.visible=vanTime>=5.25;
    const fold=T.MathUtils.smoothstep(vanTime,1.35,2.25);
    service.root.visible=fold<1;
    service.root.scale.set(1,Math.max(.001,1-fold),1);
    const drive=T.MathUtils.smoothstep(vanTime,2.1,4.6);
    van.visible=vanTime>=2.1;
    van.position.x=-3.4*(1-drive);
    van.position.z=(team==="B"?.25:-1.2)*(1-drive);
    van.rotation.z=.025*Math.sin(drive*23)*(1-drive);
    hatch.rotation.x=-1.80*T.MathUtils.smoothstep(vanTime,4.55,5.25);
    staffer.visible=false;
    vanVisitor.scale.setScalar(.97);vanVisitor.position.set(.89,0,1.12);vanVisitor.rotation.y=student.rotation.y;vanVisitor.userData.animate?.(dt,false,reducedMotion);
    secondStudent.position.set(-.96,0,1.10);secondStudent.rotation.y=2.05;
    secondStudent.userData.animate?.(dt,false,reducedMotion);
  }
  tickets.forEach((ticket,i)=>{
    const flight=(vanTime-.33-i*.105)/1.60;
    ticket.visible=state.level===2&&!reducedMotion&&flight>=0&&flight<=1;
    if(ticket.visible){
      ticket.position.set(.48-1.85*flight,.75+.67*Math.sin(Math.PI*flight)+.18*flight,.18+.28*flight);
      ticket.rotation.set(.21*Math.sin(flight*13+i),.13,flight*2.5);
    }
  });
  crown.visible=false;
  framing.visible=false;group.visible=true;building.position.y=0;
  if(state.level===3){
    const t=reducedMotion?9:(performance.now()-shopStarted)/1000;
    const drive=T.MathUtils.smoothstep(t,1.0,2.65);
    kiosk.visible=t<6.4;staffer.visible=false;van.visible=t<2.65;
    vanOrders.visible=t<.20;vanCrew.visible=t<.30;
    hatch.rotation.x=-1.80*(1-T.MathUtils.smoothstep(t,.3,1));
    van.position.set(-3.4*drive,0,(team==="B"?.25:-1.2)*drive);
    framing.visible=t>=2.65&&t<6.4;
    uprights.forEach((post,i)=>{
      const rise=T.MathUtils.smoothstep(t,2.65+i*.19,3.65+i*.19);
      post.scale.y=1.44*Math.max(.001,rise);post.position.y=.72*rise;
    });
    lintel.visible=hoist.visible=t>=4;
    const lower=T.MathUtils.smoothstep(t,4,4.95);
    lintel.position.y=2.05-.61*lower;hoist.position.y=lintel.position.y+.24;
    building.visible=t>=4.95;
    building.position.y=-1.5*(1-T.MathUtils.smoothstep(t,4.95,6.35));
    group.visible=t>=6.35;
  }
  if(state.level===4){
    const t=reducedMotion?12:(performance.now()-expansionStarted)/1000;
    fourth.visible=t>=1;
    fourth.position.y=-.30*(1-T.MathUtils.smoothstep(t,1,2));
    for(const [i,post] of annexPosts.entries()){
      const rise=T.MathUtils.smoothstep(t,1.8+i*.18,3.1+i*.18);
      post.scale.y=Math.max(.001,rise*1.4);post.position.y=-.24+post.scale.y/2;
    }
    roof.visible=t>=3.4;roof.position.y=1.19+.72*(1-T.MathUtils.smoothstep(t,3.4,4.75));
    crown.visible=t>=5&&(reducedMotion||t>=9.5||(t-5)%1.5<1.05);
    bursts.forEach(({lines,positions,rays},index)=>{
      const age=(t-5-index*.57)/1.85;
      lines.visible=!reducedMotion&&age>=0&&age<1;
      if(!lines.visible)return;
      lines.material.opacity=lines.children[0].material.opacity=1-age*age;
      for(let ray=0;ray<rays;ray++){
        const angle=ray*2.39996,radius=.86+.47*(ray%5)/4;
        for(let tip=0;tip<2;tip++){
          const u=Math.max(0,age-tip*.24);
          positions.setXYZ(ray*2+tip,Math.cos(angle)*radius*u,Math.sin(angle)*radius*u-.25*u*u,.10*Math.cos(ray)*u);
        }
      }
      positions.needsUpdate=true;
    });
    arrivals.children.forEach((guest,i)=>{
      const enter=T.MathUtils.smoothstep(t,5.2+i*.7,7+i*.7);
      guest.visible=enter>0;guest.position.z=layout.extraZ+1.03+(1-enter)*1.8;
      guest.rotation.y=Math.PI+(i-.5)*.55*enter;guest.userData.animate?.(dt,enter>0&&enter<1,reducedMotion);
    });
  }

  visitors.forEach((guest,i)=>{
    const entering=Math.max(0,1-Math.min(1,settle*(1.65-i*.15)));
    const serving=!!service&&state.level===1;
    if(serving||state.level===2){
      const queue=[[.45,.65,-2.6],[.98,1.06,-2.38],[-.54,.80,2.88],[-.14,1.39,3.02]];
      if(i>=(serving?3:4)){guest.visible=false;return;}
      const elapsed=reducedMotion?20:service.elapsed();
      const progress=state.level===2?(i<3?1:T.MathUtils.clamp((vanTime-4.8)/1.7,0,1)):i===0?1:T.MathUtils.clamp((elapsed-2.65-(i-1)*1.05)/1.8,0,1);
      guest.visible=progress>0;
      if(!guest.visible)return;
      const [px,baseZ,yaw]=queue[i];
      const pz=state.level===2?(i===3?1.40:baseZ+.47):baseZ;
      guest.scale.setScalar(state.level===2&&i===3?.95:1);guest.position.set(px,0,pz+(1-progress)*2.15);
      const approach=yaw<0?-Math.PI:Math.PI;
      guest.rotation.y=T.MathUtils.lerp(approach,yaw,T.MathUtils.smoothstep(progress,.8,1));
      guest.userData.animate?.(dt,progress<1,reducedMotion);return;
    }
    guest.scale.setScalar(1);guest.position.x=serving?.94+i*.30:(i-1.5)*.35;
    guest.position.z=(serving?.30:.65)+(i%2)*.16+entering*.55;
    if(state.level===0&&i===0){guest.scale.setScalar(1);guest.userData.animate?.(dt,false,reducedMotion);guest.position.set(.45,0,.65);guest.rotation.y=-2.6;return;}
    guest.rotation.y=(serving?-1.95:0)+(reducedMotion?0:.09*Math.sin(time*.85+i));
  });
  lanternBodies.forEach((body,i)=>body.material.emissiveIntensity=.45+(reducedMotion?0:.09*Math.sin(time*1.6+i)));
  lamps.forEach((lamp,i)=>lamp.material.emissiveIntensity=state.brightness*(1.05+(reducedMotion?0:.055*Math.sin(time*.8+i))));
  lampLights.forEach((light,i)=>light.intensity=state.brightness*(.45+(reducedMotion?0:.02*Math.sin(time*.8+i))));
  bulbs.forEach((bulb,i)=>bulb.material.emissiveIntensity=state.brightness*(.85+(reducedMotion?0:.045*Math.sin(time*.65+i*.7))));
  customers.forEach((person,i)=>{person.position.copy(person.userData.home);person.scale.setScalar(1);person.rotation.y=0;
    if(state.level>=3&&i<3){
      const side=team==='A'?1:-1;
      person.scale.setScalar(1.26);
      const angle=i*2*Math.PI/3+.23;
      const dx=side*.46*Math.cos(angle),dz=.43*Math.sin(angle);
      person.position.set(layout.x+side*1.66+dx,-.37,layout.z+.32+dz);
      person.rotation.y=Math.atan2(-dx,-dz)+(reducedMotion?0:.085*Math.sin(time*.9+i*2));return;
    }
    if(!reducedMotion&&person.visible&&state.level>=2){if(i>=3){person.position.x+=.028*Math.sin(time*.32+i*1.7);person.position.z+=.025*Math.sin(time*.27+i*.9);}person.rotation.y=.12*Math.sin(time*.4+i);}});
  for(const {mesh,rest}of canvases){const position=mesh.geometry.attributes.position;for(let i=0;i<position.count;i++)position.setY(i,rest[i*3+1]+(reducedMotion?0:.009*Math.sin(rest[i*3]*4+time*.7)*Math.sin(rest[i*3+2]*3+time*.5)));position.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();}
  crown.position.y=2.15+(reducedMotion?0:.055*(1-settle));crown.material.emissiveIntensity=.28+.12*settle+(reducedMotion?0:.025*Math.sin(time*.6));
 }
 sync({});update(0,{reducedMotion:true});
 return {sync,update,replayService:()=>{if(state.level===4)expansionStarted=performance.now();else if(state.level===3)shopStarted=performance.now();else if(state.level===2)vanStarted=performance.now();else service?.replay();},group,phases,layout,facadeMaterials,saturation,snapshot:()=>({team,level:state.level,customers:customers.filter(p=>p.visible&&state.level>=2).length,modelCustomers:state.customers,brightness:state.brightness,saturation:saturation.value})};
}
