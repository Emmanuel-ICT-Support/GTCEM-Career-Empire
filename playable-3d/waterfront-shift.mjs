import * as T from 'three';
export function waterfront(scene){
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
 for(const x of [-8,8])for(const z of [-10,-8]){
  props.push([x,.8,z,1.3,.09,.9,'#ae7142'],[x,.4,z,.16,.8,.16,'#613e32']);
  for(const dx of [-.9,.9])props.push([x+dx,.25,z,.46,.5,.46,'#a46843']);
 }
 batch(boxes,props);batch(balls,lights);
 batch(boxes,Array.from({length:12},(_,i)=>[-2.09+i*.38,2.86,-4.47,.38,.26,.14,i%2?'#146359':'#efc77a']),1);
 batch(balls,Array.from({length:17},(_,i)=>[-1.92+i*.24,.92,-4.55,.05,.05,.05,'#ffe599']),2);
 batch(new T.ConeGeometry(.17,.38,4).rotateZ(Math.PI),Array.from({length:14},(_,i)=>[-3.9+i*.6,3.88,-4.9,1,1,1,i%2?'#ffbb55':'#ed6340']),3);
 const steam=new T.InstancedMesh(balls,new T.MeshBasicMaterial({color:'#fff4da',transparent:true,opacity:.19,depthWrite:false}),12);
 group.add(steam);steam.frustumCulled=false;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 return {sync(s){const level=s.paid?3:s.trials?.some(t=>t.outcome.effective)?2:s.accepted?1:0;target=level/3;for(const [mesh,n] of stages)mesh.visible=n<=level;},
 tick(t,inside,camera){if(camera){sky.position.x=camera.position.x;sky.position.z=camera.position.z;}group.visible=!inside;if(inside)return;
 if(reduced)t=0;
 evening=reduced?target:evening+(target-evening)*.025;
 if(sky.material.map)sky.material.color.setRGB(1-.36*evening,1-.28*evening,1-.07*evening);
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
