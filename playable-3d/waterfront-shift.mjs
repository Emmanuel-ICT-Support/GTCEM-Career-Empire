import * as T from 'three';
export function waterfront(scene,obstacles=[],npc=()=>new T.Group()){
 const group=new T.Group();scene.add(group);
 let evening=0,target=0;
 const sky=new T.Mesh(new T.CylinderGeometry(42,42,76,128,1,true),new T.MeshBasicMaterial({side:T.BackSide,fog:false,color:'#e7a579'}));
 // Anchor the photographed shoreline (row 606/724) just below eye level.
 // Extend only the outer sky and water pixels beyond the photographed field.
 const uv=sky.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,(uv.getY(i)-.5)*76/20+118/724);
 sky.position.y=1.3;group.add(sky);
 new T.TextureLoader().load(new URL('../modules/archon-careers/hosted/art/perth-dusk-panorama.jpg',import.meta.url).href,t=>{
  t.colorSpace=T.SRGBColorSpace;t.wrapS=T.MirroredRepeatWrapping;t.repeat.x=-4;t.offset.x=2.60;
  sky.material.color.set(0xffffff);sky.material.map=t;sky.material.needsUpdate=true;
 },undefined,()=>{sky.visible=false;});
 const dummy=new T.Object3D(),stages=[];
 function batch(geometry,items,level=0){
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(),items.length);
  items.forEach(([x,y,z,w,h,d,c],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(c));
  });
  group.add(mesh);stages.push([mesh,level]);return mesh;
 }
 const boxes=new T.BoxGeometry(),balls=new T.SphereGeometry(1,10,8);
 const props=[],lights=[],points=[];
 for(const z of [-7,4,10]){
  for(let i=0;i<=20;i++){
   const x=i-10,y=5.6-1.05*Math.cos(x*.157);
   if(i)points.push(x-1,5.6-1.05*Math.cos((x-1)*.157),z,x,y,z);
   lights.push([x,y-.08,z,.075,.1,.075,'#ffe3ac']);
  }
  for(const x of [-10,10])props.push([x,2.8,z,.065,5.6,.065,'#624536']);
 }
 const wire=new T.BufferGeometry();wire.setAttribute('position',new T.Float32BufferAttribute(points,3));
 group.add(new T.LineSegments(wire,new T.LineBasicMaterial({color:'#352f34'})));
 for(const x of [-2.4,2.4,-8,8]){
  props.push([x,3.97,-4.8,.03,1.92,.03,'#58332b']);
  lights.push([x,3,-4.8,.21,.29,.21,x<0?'#ff8140':'#ffbb50']);
  for(const y of [2.72,3.28])props.push([x,y,-4.8,.22,.055,.22,'#693b2a']);
 }
 batch(boxes,props);batch(balls,lights);
 batch(boxes,Array.from({length:12},(_,i)=>[-2.09+i*.38,2.86,-4.47,.38,.26,.14,i%2?'#146359':'#efc77a']),1);
 batch(balls,Array.from({length:17},(_,i)=>[-1.92+i*.24,.92,-4.55,.05,.05,.05,'#ffe599']),2);
 batch(new T.ConeGeometry(.17,.38,4).rotateZ(Math.PI),Array.from({length:14},(_,i)=>[-3.9+i*.6,3.88,-4.9,1,1,1,i%2?'#ffbb55':'#ed6340']),3);
 // Side lanes leave the middle open for walking, the queue and sightlines.
 const stalls=[
  [-6.85,-5.65,0,'INK & QUAY','#682b53',0xe84b76],
  [9.6,5.45,-Math.PI/2,'MINI FACULTY','#163754',0x338ba0],
  [9.6,10.15,-Math.PI/2,'MOON MILK','#582f56',0xbe5790],
  [-8.3,13.5,Math.PI/2,'QUACK & CO.','#195453',0xe38532]
 ];
 const rods=[],cloth=[],spheres=[],beads=[],pictures=[],halo=[];
 const cream=0xffe2a6,timber=0x954c30,gold=0xffbd48;
 function local(x,z,a,u,y,w){return [x+Math.cos(a)*u+Math.sin(a)*w,y,z-Math.sin(a)*u+Math.cos(a)*w]}
 const prints=new T.MeshBasicMaterial({color:0xffcf83,side:T.DoubleSide});
 const frames=new T.PlaneGeometry(1,1),ducks=[];
 stalls.forEach(([x,z,a,title,bg,accent],id)=>{
  const pos=(u,y,w)=>local(x,z,a,u,y,w);
  const stick=(u,y,w,s,h,d,c,tilt=0)=>rods.push([...pos(u,y,w),s,h,d,c,a,tilt]);
  const ball=(u,y,w,r,h,c,lit=false)=>(lit?beads:spheres).push([...pos(u,y,w),r,h,r,c,a,0]);
  obstacles.push({x,z,w:a?2:3.65,d:a?3.65:2});
  for(const side of [-1,1]){
   for(const depth of [-.82,.82])stick(side*1.72,1.32,depth,.075,2.64,.075,timber);
   stick(side*1.51,2.26,.92,.023,.45,.023,0x573026);
   ball(side*1.51,2.05,.92,.14,.19,accent,true);
   stick(side*1.51,1.83,.92,.04,.15,.04,gold);
  }
  stick(0,.49,.54,3.45,.89,.54,accent);stick(0,.95,.54,3.62,.09,.77,timber);
  for(let k=-13;k<=13;k++)stick(k*.125,.5,.823,.038,.84,.038,timber);
  for(let j=0;j<12;j++){
   const u=(j-5.5)*.31,col=j%2?accent:cream;
   cloth.push([...pos(u,2.68,0),.314,.081,2.36,col,a,.19]);
   ball(u,2.438,1.135,.155,.14,col);ball(u,2.28,1.1,.031,.04,cream,true);
  }
  const c=document.createElement('canvas');c.width=1024;c.height=180;
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,180);ctx.strokeStyle='#ffda8e';ctx.lineWidth=6;ctx.strokeRect(9,9,1006,162);
  ctx.textAlign='center';ctx.fillStyle='#fff1be';ctx.font='bold 90px Georgia';ctx.fillText(title,512,122,894);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(frames,new T.MeshBasicMaterial({map:tex}));sign.scale.set(2.44,.43,1);sign.rotation.y=a;sign.position.set(...pos(0,2.72,1.19));group.add(sign);
  halo.push(pos(0,.022,1.25));
  if(id===0){
   for(const [u,y,w,size] of [[0,1.67,-.76,2.93],[-1.09,1.24,.68,.83],[0,1.24,.68,.83],[1.09,1.24,.68,.83]]){
    stick(u,y,w,size+.08,size*.46+.07,.045,cream);
    const art=new T.Mesh(frames,prints);art.position.set(...pos(u,y,w+.029));art.scale.set(size,size*.46,1);group.add(art);pictures.push(art);
   }
  }else if(id===1){
   for(const u of [-1,0,1])stick(u,1.035,.5,.54,.08,.54,gold);
  }else if(id===2){
   for(let i=0;i<12;i++){
    const u=(i%6-2.5)*.475,w=.43+Math.floor(i/6)*.31;
    stick(u,1.16,w,.205,.34,.205,[0xfa9c9d,0xffbb76,0x87dacc][i%3]);
    ball(u,1.34,w,.137,.105,cream);stick(u,1.45,w,.025,.25,.025,0xb92740);
    for(let k=-1;k<=1;k++)ball(u+k*.056,1.052,w+.113,.021,.021,0x322031);
   }
  }else{
   for(let i=-3;i<=3;i++){
    const u=i*.416,h=i===0?.195:.128;
    ball(u,1+h,.55,h,h,gold);ball(u,1+2.32*h,.57,h*.71,h*.73,gold);
    ball(u,1+2.2*h,.57+h*.7,h*.37,h*.19,0xfc6329);
    for(const sign of [-1,1])ball(u+sign*h*.35,1+2.49*h,.57+h*.59,.015,.018,0x191715);
   }
  }
 });
 const put=(geo,items,mat)=>{
  const m=new T.InstancedMesh(geo,mat,items.length);
  items.forEach(([x,y,z,w,h,d,c,a,tilt],i)=>{dummy.rotation.set(tilt,a,0,'YXZ');dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(c))});
  group.add(m);dummy.rotation.set(0,0,0);return m;
 };
 const paint=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide}),neon=new T.MeshBasicMaterial();
 put(boxes,rods.concat(cloth),paint);put(balls,spheres,paint);put(balls,beads,neon);
 // Enamel cake cart with five iced shortbreads.
 obstacles.push({x:4.18,z:12.6,w:3.18,d:1.24});
 const cart=new T.Group();cart.position.set(4.18,0,12.6);cart.rotation.y=-.4;group.add(cart);
 const sweets=(shape,colour,x,y,z)=>{const m=new T.Mesh(shape,new T.MeshStandardMaterial({color:colour}));m.position.set(x,y,z);cart.add(m);return m};
 sweets(new T.BoxGeometry(2.9,.64,.91),0x8f3450,0,.61,0);
 sweets(new T.BoxGeometry(3.1,.092,1.06),0xffdd92,0,.974,0);
 for(const side of [-1,1]){
  sweets(new T.TorusGeometry(.294,.047,8,28),0x332439,1.07*side,.34,.485);
  sweets(new T.CylinderGeometry(.049,.049,1.52,8),0xffb656,1.37*side,1.71,-.22);
  for(let j=0;j<4;j++)sweets(new T.BoxGeometry(.55,.025,.026),0xde9c4e,1.07*side,.34,.48).rotation.z=j*Math.PI/4;
 }
 for(let i=0;i<12;i++)sweets(new T.BoxGeometry(.266,.12,1.32),i%2?0xf78f96:0xffebc0,(i-5.5)*.265,2.43,0).rotation.x=.14;
 const cookieSign=document.createElement('canvas');cookieSign.width=1024;cookieSign.height=186;
 const ink=cookieSign.getContext('2d');ink.fillStyle='#61203f';ink.fillRect(0,0,1024,186);ink.fillStyle='#ffe1a4';ink.textAlign='center';ink.font='italic bold 112px Georgia';ink.fillText('Smart Cookies',512,130);
 const signMap=new T.CanvasTexture(cookieSign);signMap.colorSpace=T.SRGBColorSpace;
 const shopName=new T.Mesh(new T.PlaneGeometry(2.62,.48),new T.MeshBasicMaterial({map:signMap}));shopName.position.set(0,2.28,.68);cart.add(shopName);
 const icing=[];
 ['being-proactive','improving-work-practices','vocalising-opinions','helping-fellow-workers','seeking-more-responsibilities'].forEach((name,i)=>{
  const cake=new T.Group();cart.add(cake);cake.position.set((i-2)*.515,1.29,.19);cake.rotation.x=1.15;
  const biscuit=new T.Mesh(new T.CylinderGeometry(.241,.232,.095,24),new T.MeshStandardMaterial({color:0xdc8c37}));cake.add(biscuit);
  const top=new T.Mesh(new T.CircleGeometry(.216,24),new T.MeshBasicMaterial({color:0xfff3cb}));top.rotation.x=-Math.PI/2;top.position.y=.05;cake.add(top);
  const decal=new T.Mesh(new T.PlaneGeometry(.32,.32),new T.MeshBasicMaterial({transparent:true,opacity:0}));decal.rotation.x=-Math.PI/2;decal.position.y=.055;cake.add(decal);
  new T.TextureLoader().load(new URL('../Assets/employability-logos/initiative/'+name+'.png',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;decal.material.map=t;decal.material.opacity=1;decal.material.needsUpdate=true});
  icing.push(cake);
 });
 const glow=document.createElement('canvas');glow.width=glow.height=128;
 const cx=glow.getContext('2d'),grad=cx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'rgba(255,234,160,.99)');grad.addColorStop(.32,'rgba(255,160,58,.43)');grad.addColorStop(1,'rgba(255,116,32,0)');cx.fillStyle=grad;cx.fillRect(0,0,128,128);
 const bloom=new T.CanvasTexture(glow);bloom.colorSpace=T.SRGBColorSpace;
 const soft=new T.MeshBasicMaterial({map:bloom,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.5});
 halo.push([0,.028,-3.5],[-8,.028,1.25],[8,.028,-2.4]);
 put(frames.clone().rotateX(-Math.PI/2),halo.map(([x,y,z])=>[x,y,z,5,3.6,1,0xffce85,0,0]),soft);
 const floats=new T.InstancedMesh(frames,soft,lights.length);group.add(floats);floats.frustumCulled=false;
 const crowd=[[-4.7,-2.95,-8.4,-3.95],[7.64,4.12,7.4,7.28],[4.9,7.8,7.65,10.2],[-5.03,11.5,-6.7,14.6],[5.46,12.9,5.42,5.2],[-8.52,-2.66,-4.8,-2.58]].map(([x,z,X,Z],i)=>{
  const actor=npc(x,z,0xb46851,['customer-d','customer-c','customer-e','customer-b','customer-a','customer-b'][i]);
  return {actor,x,z,X,Z};
 });
 const artURL=new URL('./environment/assets/media-mural-sharp-v2-lossless.webp',import.meta.url);
 let requested=false;
 function decorations(){
  if(requested)return;requested=true;
  new T.TextureLoader().load(artURL.href,t=>{
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;prints.map=t;prints.color.set(0xffffff);prints.needsUpdate=true;
   for(const art of pictures){const ratio=t.image.width/t.image.height;if(ratio>2.17)art.scale.y=art.scale.x/ratio;else art.scale.x=art.scale.y*ratio;}
  });
  import('./vendor/three/examples/jsm/loaders/GLTFLoader.js').then(async ({GLTFLoader})=>{
   const kit=await new GLTFLoader().loadAsync(new URL('./assets/mr-psandodakis-20260917.glb',import.meta.url).href);
   const {clone}=await import('./vendor/three/examples/jsm/utils/SkeletonUtils.js');
   for(let j=-1;j<=1;j++){
    const model=clone(kit.scene);model.updateMatrixWorld(true);model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
    const bounds=new T.Box3().setFromObject(model,true),size=bounds.getSize(new T.Vector3()),centre=bounds.getCenter(new T.Vector3());
    const k=Math.min((j?.68:.98)/size.y,.85/size.x,.62/size.z);
    if(!Number.isFinite(k)||k<=0)continue;
    const base=new T.Group();base.add(model);model.position.sub(new T.Vector3(centre.x,bounds.min.y,centre.z));base.scale.setScalar(k);base.rotation.y=-Math.PI/2+j*.28;
    base.position.set(9.1,1.075,5.45+j);group.add(base);
   }
  }).catch(()=>{ /* Keep the display accessible even on older graphics drivers. */ });
 }
 function bustle(t,camera,inside){
  if(inside)return;
  if(!requested&&camera)decorations();
  icing.forEach((cake,i)=>cake.rotation.z=reduced?0:Math.sin(t*1.7+i)*.065);crowd.forEach(({actor,x,z,X,Z},i)=>{
   const k=reduced?.35:Math.max(0,Math.min(1,.5+.64*Math.sin(t*(.26+i*.018)+i*1.76)));
   actor.position.set(x+(X-x)*k,0,z+(Z-z)*k);
   actor.visible=!camera||camera.position.distanceToSquared(actor.position)>2;
  });
  if(camera)lights.forEach(([x,y,z,r],i)=>{
   dummy.position.set(x,y,z);dummy.quaternion.copy(camera.quaternion);
   dummy.scale.setScalar(r*(6.4+.75*Math.sin(t*1.45+i)));dummy.updateMatrix();floats.setMatrixAt(i,dummy.matrix);
  });
  floats.instanceMatrix.needsUpdate=true;dummy.rotation.set(0,0,0);
 }
 const steam=new T.InstancedMesh(balls,new T.MeshBasicMaterial({color:'#fff4da',transparent:true,opacity:.19,depthWrite:false}),12);
 group.add(steam);steam.frustumCulled=false;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 return {sync(s){const level=s.paid?3:s.trials?.some(t=>t.outcome.effective)?2:s.accepted?1:0;target=level/3;for(const [mesh,n] of stages)mesh.visible=n<=level;},
 tick(t,inside,camera){if(camera){sky.position.x=camera.position.x;sky.position.z=camera.position.z;}group.visible=!inside;if(inside)return;
 if(reduced)t=0;bustle(t,camera,inside);
 evening=reduced?target:evening+(target-evening)*.025;
 if(sky.material.map)sky.material.color.setRGB(.52-.19*evening,.57-.18*evening,.91-.05*evening);
 for(let i=0;i<12;i++){const h=(t*.48+i*.173)%1;dummy.position.set(-1.5+i%3*.44+.08*Math.sin(i+t*2),1.13+h*.76,-5.15);dummy.scale.setScalar(.023+.071*h);dummy.updateMatrix();steam.setMatrixAt(i,dummy.matrix);}steam.instanceMatrix.needsUpdate=true;}};
}
export function customerBubbles(hud){
 const bubble=document.createElement('div');
 bubble.className='queue-bubble';bubble.setAttribute('role','status');
 bubble.hidden=true;hud.append(bubble);
 const lines=['I paid on my phone. Why am I still waiting?', 'That’s my bag! How do I get to it?', 'Excuse me, is this the line to order?'];
 let current=-1;
 const anchor=new T.Vector3();
 return {
  clear(){bubble.hidden=true;current=-1;},
  play(index,person,camera){
   if(current!==index){current=index;bubble.textContent='Customer '+(index+1)+' · “'+lines[index]+'”';}
   bubble.hidden=false;
   if(!person||!camera)return;
   anchor.copy(person.position);anchor.y+=2.04;anchor.project(camera);
   const x=(anchor.x+1)*innerWidth/2,y=(1-anchor.y)*innerHeight/2;
   const edge=bubble.offsetWidth/2+8,left=Math.max(edge,Math.min(innerWidth-edge,x));
   bubble.style.left=left+'px';bubble.style.top=Math.max(bubble.offsetHeight+10,y-12)+'px';
   bubble.style.setProperty('--tail',Math.min(edge-24,Math.max(24-edge,x-left))+'px');
  }
 };
}
