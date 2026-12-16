import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// All details are visual only. Use the shift's existing events and real counter positions.
export function serviceDetails(scene,collection,guests){
 const set=new T.Group();set.name='Juniper • dinner service';scene.add(set);
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.46,.50,1,12),round=new T.SphereGeometry(.5,10,7);
 const matte=new T.MeshStandardMaterial({roughness:.76}),lit=new T.MeshBasicMaterial();
 const temp=new T.Object3D(),colour=new T.Color();
 function batch(parent,shape,rows,material=matte){
  const m=new T.InstancedMesh(shape,material,rows.length);
  rows.forEach(([x,y,z,w,h,d,c,rz=0,ry=0,rx=0],i)=>{
   temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
   m.setMatrixAt(i,temp.matrix);m.setColorAt(i,colour.set(c));
  });
  parent.add(m);return m;
 }
 const wood=0x944f2e,elm=0xd19956,teal=0x105950,red=0xc93f27,brass=0xf4b949,white=0xfff4d6,black=0x262938;
 const boxes=[],jars=[],food=[],bulbs=[],glow=[];
 // Pantry shelves behind the cooks. Clear the centre for sightlines through the stall.
 for(const side of [-1,1]){
  const x=side*1.42;
  boxes.push([x,1.39,-6.73,.96,.06,.28,wood]);
  for(const dx of [-.44,.44]) boxes.push([x+dx,1.15,-6.8,.042,.55,.055,teal]);
  for(let i=0;i<4;i++){
   const u=x-.33+i*.22,h=.19+.04*(i%2);
   jars.push([u,1.42+h/2,-6.72,.17,h,.17,[red,elm,teal,white][i]],[u,1.43+h,-6.72,.18,.034,.18,black]);
   boxes.push([u,1.53,-6.633,.08,.066,.01,brass]);
  }
  for(let i=0;i<4;i++)jars.push([x,.99+i*.041,-6.55,.33,.065,.33,i%2?white:teal]);
 }
 // Prep trays, scallions, peppers and chopsticks.
 for(let i=0;i<3;i++){
  const x=-.16+i*.26;
  boxes.push([x,.99,-5.02,.243,.10,.34,teal],[x,1.045,-5.02,.248,.025,.344,brass]);
  for(let j=0;j<12;j++)food.push([x+(j%3-1)*.067,1.068+.009*Math.cos(j),-5.14+Math.floor(j/3)*.079,.067,.059,.089,[0x82af36,0xff6938,0xf3ce79][i],j]);
 }
 function sticks(x,y,z){
  jars.push([x,y+.086,z,.15,.17,.15,teal],[x,y+.165,z,.157,.017,.157,brass]);
  for(let i=-3;i<=3;i++)boxes.push([x+i*.015,y+.222,z+.022*Math.cos(i),.011,.24+.015*(i%2),.011,elm,-i*.051]);
 }
 sticks(-1.77,.94,-4.89);
 // Lamps fixed to the awning. Emissive geometry avoids shadow-casting point lights.
 for(const x of [-1.92,1.92]){
  boxes.push([x,2.46,-3.75,.024,.32,.024,black]);
  bulbs.push([x,2.09,-3.75,.36,.48,.36,0xff7739]);
  for(let j=-2;j<=2;j++){
   const w=.374*Math.sqrt(1-(j*.34)**2);
   jars.push([x,2.09+j*.081,-3.75,w,.012,w,0xb23117]);
  }
  for(const y of [1.855,2.325])jars.push([x,y,-3.75,.18,.052,.18,brass]);
  boxes.push([x,1.76,-3.75,.035,.14,.035,red]);
 }
 for(let i=-8;i<=8;i++)bulbs.push([i*.21,2.419,-3.63,.041,.057,.041,0xffde8a]);
 // Orders on the rail stay put when the collection table moves.
 boxes.push([1.22,.82,-4.57,1.31,.052,.054,black]);
 for(let i=0;i<6;i++){
  const x=.69+i*.21;
  boxes.push([x,.706,-4.53,.154,.218,.014,white],[x,.814,-4.512,.066,.05,.02,red]);
  for(let j=0;j<3;j++)boxes.push([x,.754-.033*j,-4.52,.104-.016*j,.009,.006,black]);
 }
 // Folded kraft bags sit on their narrow edges beside Sam's till.
 boxes.push([.9,.966,-4.84,.82,.05,.33,wood]);
 for(const x of [.495,1.305]) boxes.push([x,1.023,-4.84,.036,.14,.34,wood]);
 const bundles=[];
 for(let b=0;b<3;b++){
  const parts=[];
  for(let i=0;i<2;i++){
   const x=.57+(b*2+i)*.13,y=1.16+.016*(i%2);
   parts.push([x,y,-4.84,.103,.34,.245,0xe7ae69],[x,y+.165,-4.84,.104,.025,.25,0x86502a],[x,y+.024,-4.715,.075,.049,.009,teal]);
  }
  bundles.push(batch(set,cube,parts));
 }
 // Condiments and stacked stools tucked within existing table footprints.
 for(let i=0;i<3;i++){
  const z=9-i*3;
  boxes.push([-6.51,.874,z-.12,.48,.048,.31,wood]);
  for(let j=0;j<2;j++){
   const x=-6.62+j*.18;
   jars.push([x,1.009,z-.12,.119,.22,.119,j?black:red],[x,1.133,z-.12,.085,.055,.085,brass],[x,1.013,z-.12,.125,.061,.125,white]);
  }
  sticks(-5.42,.85,z-.22);
  for(const dz of [-.32,.32]){
   boxes.push([-6,.47,z+dz,1.11,.085,.29,teal]);
   for(const dx of [-.45,.45])boxes.push([-6+dx,.22,z+dz,.072,.44,.19,wood]);
  }
  if(i===1){
   boxes.push([-5.49,.873,z+.176,.51,.045,.368,0x743128]);
   jars.push([-5.52,.955,z+.18,.235,.12,.235,white],[-5.52,1.016,z+.18,.205,.006,.205,0xd2a465]);
   for(const dx of [0,.04])boxes.push([-5.49+dx,1.028,z+.18,.012,.012,.309,wood,0,.97]);
  }
 }
 // Inlaid counter trim and stage footlights.
 boxes.push([0,.84,-4.606,4.04,.035,.024,brass]);
 for(let i=-6;i<=6;i++)glow.push([8+i*.369,.37,-3.235,.16,.054,.02,i%2?0xffbb59:0xf68d52]);
 for(let i=0;i<3;i++){
  const x=6.7+i*1.3;
  boxes.push([x,3.06,-3.49,.28,.17,.23,black]);
  bulbs.push([x,2.98,-3.419,.21,.11,.158,i===1?0xffda75:0xff9966]);
 }
 batch(set,cube,boxes);batch(set,tube,jars);batch(set,round,food);
 batch(set,round,bulbs,lit);batch(set,cube,glow,lit);
 const paper=document.createElement('canvas');paper.width=768;paper.height=160;
 const ctx=paper.getContext('2d');ctx.fillStyle='#fff4d8';ctx.fillRect(0,0,768,160);
 ctx.fillStyle='#123c36';ctx.font='900 122px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tags=[];
 for(let i=0;i<3;i++){
  ctx.fillText(String(18+i),128+256*i,78);
  const g=new T.PlaneGeometry(.161,.102);g.translate((i-1)*.35,1.097,.083);
  const uv=g.attributes.uv;
  for(let j=0;j<4;j++)uv.setX(j,(i+uv.getX(j))/3);
  tags.push(g);
 }
 const texture=new T.CanvasTexture(paper);texture.colorSpace=T.SRGBColorSpace;
 const numbers=new T.Mesh(mergeGeometries(tags),new T.MeshBasicMaterial({map:texture}));
 collection.add(numbers);tags.forEach(g=>g.dispose());
 // Quiet, staggered glances and an actual phone. Poses follow the loaded character skeleton.
 const people=guests.map((anchor,i)=>({anchor,i}));
 const handset=new T.Group();set.add(handset);handset.visible=false;
 batch(handset,cube,[[0,0,0,.086,.169,.014,black]]);
 batch(handset,cube,[[0,0,-.008,.075,.148,.003,0x99e2df],[0,.029,-.011,.06,.033,.003,white]],lit);
 const axis=new T.Vector3(),from=new T.Vector3(),to=new T.Vector3(),turn=new T.Quaternion(),world=new T.Quaternion();
 function aim(bone,child,x,y,z,amount){
  bone.getWorldPosition(from);child.getWorldPosition(to);to.sub(from).normalize();
  turn.setFromUnitVectors(to,axis.set(x,y,z).normalize());
  bone.parent.getWorldQuaternion(world);turn.premultiply(world.invert());turn.multiply(world.invert());
  bone.quaternion.premultiply(turn.slerp(identity,1-amount));bone.updateWorldMatrix(false,true);
 }
 const identity=new T.Quaternion();
 function restore(){
  for(const person of people)if(person.pose)for(const [bone,q] of person.pose)bone.quaternion.copy(q);
 }
 function update(t,reduced,idle){
  handset.visible=false;
  for(const p of people){
   if(!p.pose){
    if(p.last===p.anchor.children.length)continue;
    p.last=p.anchor.children.length;
    const joint=name=>p.anchor.getObjectByName('mixamorig'+name);
    const head=joint('Head'),arm=joint('RightArm'),elbow=joint('RightForeArm'),hand=joint('RightHand');
    if(!head)continue;
    Object.assign(p,{head,arm,elbow,hand,pose:[head,arm,elbow,hand].filter(Boolean).map(b=>[b,b.quaternion.clone()])});
   }
   for(const [bone,q] of p.pose)q.copy(bone.quaternion);
   if(!idle)continue;
   const f=reduced?0:Math.sin(.98*t+p.i*2.42);
   const reads=p.i===0&&p.arm&&p.elbow&&p.hand;
   if(reads){
    const up=reduced ? .75 : .5+.5*Math.sin(t*1.15);
    aim(p.arm,p.elbow,-.15,-1,-.23,1);
    aim(p.elbow,p.hand,.26,.3+up*.72,-1,1);
    const finger=p.hand.getObjectByName("mixamorigRightHandMiddle1");
    if(finger)aim(p.hand,finger,.12,.94,-.33,.88);
    p.hand.getWorldPosition(handset.position);handset.position.add(axis.set(.007,.078,-.043));
    handset.rotation.set(.35,-.16,0);handset.visible=true;
    p.head.rotation.x+=.12+.32*up;
   }else p.head.rotation.y+=.38*f;
  }
 }
 // Five physical upgrades. Each group uses instancing, never a new light per bulb.
 const tiers=Array.from({length:5},(_,i)=>{const g=new T.Group();g.name='Juniper upgrade '+(i+1);g.visible=false;set.add(g);return g;});
 const honey=0xffd363,mint=0x50ffcf,rose=0xff6950,ivory=0xfff7c0;
 const line=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 batch(tiers[0],cube,[[0,2.99,-3.53,4.65,.036,.045,honey],[0,2.47,-3.53,4.65,.025,.04,honey],[0,.13,-4.57,4,.065,.035,mint]],lit);
 batch(tiers[0],round,line(25,i=>[(i-12)*.186,3.046,-3.53,.069,.069,.069,i%2?honey:ivory]),lit);
 const lanterns=[],caps=[],silk=[];
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=side*(2.2+i*.275),y=2.26+.21*i;
   lanterns.push([x,y,-3.73,.255,.36,.255,[rose,honey,mint][i]]);
   caps.push([x,(3+y)/2,-3.73,.02,3-y,.02,brass],[x,y-.22,-3.73,.034,.16,.034,red]);
   for(let k=-2;k<=2;k++)caps.push([x,y+k*.075,-3.73,.27-.025*k*k,.014,.27-.025*k*k,brass]);
  }
  silk.push([side*2.46,3,-3.73,1.04,.066,.09,teal]);
 }
 batch(tiers[1],round,lanterns,lit);batch(tiers[1],tube,caps);batch(tiers[1],cube,silk);
 const roof=[];
 for(let i=0;i<14;i++){
  const x=(i-6.5)*.335;
  roof.push([x,3.20-.119*Math.abs(x),-5,.336,.068,2.86,i%2?0x0f8274:0xffc46b,-Math.sign(x)*.12]);
 }
 batch(tiers[2],cube,roof);
 batch(tiers[2],cube,[-1,1].flatMap(side=>[[side*1.92,1.32,-4.19,.036,2.35,.04,mint],[side*2.32,2.74,-3.52,.065,.52,.04,honey]]),lit);
 const vine=[],leaves=[];
 for(const side of [-1,1]){
  vine.push([side*2.12,.34,-4.62,.38,.68,.38,teal],[side*2.12,.66,-4.62,.4,.06,.4,brass]);
  for(let i=0;i<12;i++)leaves.push([side*2.12+.14*Math.cos(i*2.4),.74+.023*i,-4.62+.14*Math.sin(i*2.4),.125,.43,.1,i%2?0x35b67d:0x137858,Math.cos(i*2.4)*.76,0,Math.sin(i*2.4)*.7]);
 }
 batch(tiers[3],tube,vine);batch(tiers[3],round,leaves);
 batch(tiers[3],round,line(23,i=>[(i-11)*.216,3.24+.0026*(i-11)**2,-4.05,.11,.13,.11,[mint,honey,rose,ivory][i%4]]),lit);
 batch(tiers[3],cube,[-1,1].map(side=>[side*2.39,3.26,-4.05,.035,.68,.035,brass]));
 // A lit bowl and chopsticks above the roof, with curling steam.
 const crest=[[0,3.53,-3.88,1.27,.6,.12,rose],[0,3.83,-3.88,1.35,.074,.13,honey],[0,3.255,-3.88,.55,.08,.14,honey]];
 batch(tiers[4],new T.CylinderGeometry(.5,.19,1,24),crest,lit);
 batch(tiers[4],cube,[.35,.48].map(x=>[x,4,-3.94,.04,.86,.04,ivory,-.57]),lit);
 const steam=batch(tiers[4],round,line(27,i=>[-.37+Math.floor(i/9)*.20+.047*Math.sin((i%9)*.78),3.91+(i%9)*.058,-3.88,.052,.08,.05,ivory]),lit);
 const flash=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
 const sparks=batch(set,cube,line(42,i=>[0,0,0,.04,.09,.015,[rose,honey,ivory,mint][i%4]]),flash);
 sparks.visible=false;sparks.frustumCulled=false;
 let elapsed=4;
 function levelUp(level,burst){
  tiers.forEach((g,i)=>{g.visible=i<level});
  if(burst)elapsed=0;
 }
 function festival(dt,t,reduced){
  elapsed+=dt;steam.position.y=reduced?0:.034*Math.sin(2.6*t);
  sparks.visible=!reduced&&elapsed<2;
  if(!sparks.visible)return;
  flash.opacity=Math.min(1,(2-elapsed)*2);
  for(let i=0;i<42;i++){
   const a=i*2.4,u=elapsed;
   temp.position.set((i%2?1:-1)*1.68+Math.sin(a)*u*1.23,2.85+u*(2.5+1.5*Math.cos(a))-2.2*u*u,-3.38+u*Math.cos(a)*.76);
   temp.rotation.set(u*4+a,u*5,u*3+a);temp.scale.set(.043,.097,.022);temp.updateMatrix();sparks.setMatrixAt(i,temp.matrix);
  }
  sparks.instanceMatrix.needsUpdate=true;
 }
 return {restore,update,festival,levelUp,sync(state){
  const has=k=>state.events.includes('gig:'+k);
  const left=state.practice?.duty==='supplies'?1:state.practice?.stock||state.initiativeEvidence?.some(e=>e.action==='stock')||has('stock')?3:has('two')?1:has('one')?2:3;
  bundles.forEach((b,i)=>{b.visible=i<left;b.scale.y=(has('help')||state.practice?.team)?1+i*.06:1;b.position.y=1-b.scale.y;});
 }};
}
