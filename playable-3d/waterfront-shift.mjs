import * as T from 'three';
export function waterfront(scene){
 const group=new T.Group();scene.add(group);
 let evening=0,target=0;
 const sky=new T.Mesh(new T.CylinderGeometry(42,42,29,80,1,true),new T.MeshBasicMaterial({side:T.BackSide,fog:false,color:'#e7a579'}));
 sky.position.y=5;group.add(sky);
 new T.TextureLoader().load(new URL('../modules/archon-careers/hosted/art/perth-dusk-panorama.jpg',import.meta.url).href,t=>{
  t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.x=-3;t.offset.x=.5;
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
 const props=[[0,-.22,-29,76,.1,31,'#345772']],lights=[],points=[];
 for(let i=0;i<90;i++)props.push([Math.sin(i*71)*18,-.15,-14-i%17,.15+(i%8)*.13,.012,.07,i%3?'#789daa':'#ffcc89']);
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
 tick(t,inside){group.visible=!inside;if(inside)return;
 if(reduced)t=0;
 evening=reduced?target:evening+(target-evening)*.025;
 if(sky.material.map)sky.material.color.setRGB(1-.36*evening,1-.28*evening,1-.07*evening);
 for(let i=0;i<12;i++){const h=(t*.48+i*.173)%1;dummy.position.set(-1.5+i%3*.44+.08*Math.sin(i+t*2),1.13+h*.76,-5.15);dummy.scale.setScalar(.023+.071*h);dummy.updateMatrix();steam.setMatrixAt(i,dummy.matrix);}steam.instanceMatrix.needsUpdate=true;}};
}
export function customerVoices(hud){
 const caption=document.createElement('div');caption.setAttribute('role','status');
 caption.style.cssText='position:fixed;bottom:14%;left:50%;transform:translateX(-50%);width:min(88vw,470px);padding:12px;background:#102e32f5;color:#fff4d3;border:1px solid #f7be69;border-radius:14px;text-align:center;font:600 17px/1.35 system-ui;pointer-events:none';
 caption.hidden=true;hud.append(caption);
 let last='',voice=null,enabled=true;
 const lines=['I paid on my phone. Why am I still waiting?', 'That’s my bag! How do I get to it?', 'Excuse me, is this the line to order?'];
 function stop(){if(voice&&window.speechSynthesis)window.speechSynthesis.cancel();voice=null;}
 function clear(){stop();caption.hidden=true;last='';}
 const toggle=document.createElement('button');toggle.textContent='Mute voices';toggle.hidden=true;hud.append(toggle);
 toggle.onclick=()=>{enabled=!enabled;if(!enabled)stop();toggle.textContent=enabled?'Mute voices':'Enable voices';};
 return {clear(){clear();toggle.hidden=true;},
 play(i){const line=lines[i];if(last===line)return;last=line;caption.textContent='Customer '+(i+1)+' · “'+line+'”';caption.hidden=false;
 if(enabled&&!document.hidden&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
 const synth=window.speechSynthesis,voices=synth.getVoices().filter(v=>v.localService&&v.lang.startsWith('en'));
 toggle.hidden=false;if(synth.speaking&&!voice)return;stop();voice=new SpeechSynthesisUtterance(line);voice.lang='en-AU';if(voices.length)voice.voice=voices[i%voices.length];voice.rate=1.08;voice.volume=.8;synth.speak(voice);
 }else if(!enabled)toggle.hidden=false;}};
}
