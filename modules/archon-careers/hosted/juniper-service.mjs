import {fitMarketActor} from './static-staff.mjs?v=night-markets-20261127';

import * as T from './vendor/three.module.js';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);

export function buildJuniperService(kiosk,{sign,cart,getStaticStaff,team="A",name:shopName="Juniper’s Kitchen",startingCart=false}){
 const root=new T.Group();root.visible=false;kiosk.add(root);
 const material=(color,roughness=.55,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const wood=material(0xa35e32), honey=material(0xc88a51), steel=material(0xb9c8c6,.28,.55),edge=material(0xe5e5cd,.22,.35),teal=material(team==="A"?0x096c66:0xa94734),ivory=material(0xf9e1ac,.91),cloth=material(team==='A'?0x168c7f:0xb6533a,.96),dark=material(0x293436),gold=material(0xd8a357,.32,.4),glaze=material(0xffebc9,.16),noodle=material(0xf7cb70),broth=material(0xad5828,.19),leaf=material(0x6f942e);
 function mesh(parent,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(p,m,x,y,z,r,h)=>mesh(p,new T.CylinderGeometry(r,r,h,24),m,x,y,z);
 function tube(p,m,pts,r){const curve=new T.CatmullRomCurve3(pts);return mesh(p,new T.TubeGeometry(curve,Math.max(8,pts.length*2),r,6,false),m,0,0,0);}
 function ring(p,m,x,y,z,r,t){const o=mesh(p,new T.TorusGeometry(r,t,6,32),m,x,y,z);o.rotation.x=Math.PI/2;return o;}
 function lathe(p,m,x,y,z,profile){return mesh(p,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40),m,x,y,z);}
 // Slatted cabinet and folded counter lip, with hubs and corner hardware.
 box(root,ivory,0,.41,0,1.6,.5,.46);
 for(let i=0;i<16;i++)box(root,i%3?honey:wood,(i-7.5)*.099,.41,.239,.040,.48,.02);
 for(const x of [-.69,.69]){
  const tyre=cyl(root,dark,x,.16,.17,.15,.09);tyre.rotation.x=Math.PI/2;
  const hub=cyl(root,gold,x,.16,.222,.058,.014);hub.rotation.x=Math.PI/2;
  box(root,steel,x,.41,.258,.027,.47,.018);
 }
 box(root,honey,0,.658,0,1.74,.048,.56);
 box(root,steel,0,.685,0,1.72,.045,.54);box(root,edge,0,.66,.269,1.72,.04,.016);
 const name=sign(shopName,1.18,.29,false,{background:team==='A'?'#075651':'#803428',font:'bold 58px Georgia'});name.position.set(0,.425,.268);root.add(name);
 // End grain and long grain catch the light differently on the timber facing.
 const grain=document.createElement('canvas');grain.width=64;grain.height=128;
 const pen=grain.getContext('2d');pen.fillStyle='#fff2dc';pen.fillRect(0,0,64,128);
 for(let i=0;i<36;i++){pen.strokeStyle=i%3?'#b78b552e':'#704a323a';pen.beginPath();for(let y=0;y<=128;y+=4){const x=(i*13.7)%64+1.6*Math.sin(y*.047+i);if(!y)pen.moveTo(x,y);else pen.lineTo(x,y);}pen.stroke();}
 const grainMap=new T.CanvasTexture(grain);grainMap.colorSpace=T.SRGBColorSpace;wood.map=grainMap;honey.map=grainMap;

 const potX=-.38;
 lathe(root,steel,potX,.762,.035,[[.13,0],[.158,.027],[.161,.13],[.155,.142],[.144,.13],[.139,.028],[0,.025]]);
 ring(root,edge,potX,.898,.035,.155,.008);cyl(root,broth,potX,.870,.035,.139,.006);
 for(const s of [-1,1])tube(root,steel,[v(potX+s*.15,.867,.01),v(potX+s*.197,.877,.03),v(potX+s*.15,.867,.065)],.008);
 const basket=new T.Group();root.add(basket);
 for(let i=0;i<12;i++){const ang=i*Math.PI/6; tube(basket,steel,[v(.045*Math.cos(ang),-.09,.045*Math.sin(ang)),v(.093*Math.cos(ang),-.055,.093*Math.sin(ang)),v(.103*Math.cos(ang),0,.103*Math.sin(ang))],.0028);}
 for(let i=0;i<5;i++)ring(basket,edge,0,-.078+i*.019,0,.068+Math.sqrt(i)*.018,.003);
 tube(basket,steel,[v(.09,0,0),v(.12,.045,-.025),v(.14,.06,-.07)],.009);
 const grip=v(.15,.065,-.094);box(basket,wood,grip.x,grip.y,grip.z,.036,.033,.082);
 const bowl=new T.Group();root.add(bowl);
 lathe(bowl,glaze,0,0,0,[[0,0],[.054,0],[.06,.015],[.095,.037],[.124,.085],[.125,.10],[.118,.10],[.113,.084],[.081,.04],[.042,.019],[0,.019]]);
 ring(bowl,teal,0,.09,0,.123,.004);
 const filling=new T.Group();bowl.add(filling);cyl(filling,broth,0,.074,0,.109,.007);
 function nest(parent,y){
  for(let j=0;j<6;j++){const pts=[];for(let k=0;k<16;k++){const a=k*.47+j;pts.push(v((.054+.012*Math.sin(3*a+j))*Math.cos(a),y+j*.002+.004*Math.sin(2*a),(.046+.012*Math.cos(2*a))*Math.sin(a)));}tube(parent,noodle,pts,.004);}
 }
 nest(filling,.079);const load=new T.Group();basket.add(load);nest(load,-.02);
 for(let i=0;i<4;i++)ring(filling,leaf,.036*Math.cos(i*2),.096,.031*Math.sin(i*2),.009,.003);
 box(root,honey,.54,.711,.11,.53,.025,.30);
 if(!startingCart){
 const rail=box(root,steel,.64,1.29,-.19,.41,.017,.018);
 cyl(root,steel,.835,1,-.19,.013,.60);
 for(let i=0;i<3;i++){
  const ticket=sign(String(18+i),.089,.115,false,{background:'#fff0c8',foreground:'#312d29',font:'bold 52px Georgia'});
  ticket.position.set(rail.position.x+(i-1)*.111,1.223,-.177);root.add(ticket);
  box(root,gold,ticket.position.x,1.281,-.17,.027,.025,.014);
 }
 }
 const wisps=[];
 const sprite=document.createElement('canvas');sprite.width=sprite.height=64;
 const ctx=sprite.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,31);grad.addColorStop(0,'rgba(255,250,227,.8)');grad.addColorStop(1,'rgba(255,250,227,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(sprite);
 for(let i=0;i<12;i++){const steam=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));root.add(steam);wisps.push(steam);}
 basket.position.set(potX,.898,.035);
 bowl.position.set(.55,.725,.13);
 const burner=cyl(root,dark,potX,.721,.035,.13,.026);
 ring(root,steel,potX,.732,.035,.117,.009);
 const jets=[];
 const flameTexture=document.createElement('canvas');flameTexture.width=32;flameTexture.height=64;
 const brush=flameTexture.getContext('2d');
 for(let row=0;row<64;row++){
   const h=row/63,radius=1+10*Math.sin(Math.PI*h*.84)*Math.sqrt(h);
   const glow=brush.createRadialGradient(16,row,0,16,row,radius);
   glow.addColorStop(0,h>.57?'rgba(160,247,255,.98)':'rgba(45,132,255,.76)');
   glow.addColorStop(.46,'rgba(37,121,255,.72)');glow.addColorStop(1,'rgba(17,75,255,0)');
   brush.fillStyle=glow;brush.fillRect(0,row,32,1);
 }
 const fireMap=new T.CanvasTexture(flameTexture);
 for(let i=0;i<24;i++){
   const angle=i*Math.PI/12;
   const jet=new T.Sprite(new T.SpriteMaterial({map:fireMap,transparent:true,depthWrite:false}));
   jet.center.set(.5,0);jet.position.set(potX+.121*Math.cos(angle),.732,.035+.121*Math.sin(angle));root.add(jet);jets.push(jet);
 }
 const revealMist=[];
 if(!startingCart){
   for(let i=0;i<15;i++){
     const puff=new T.Sprite(new T.SpriteMaterial({map,color:0xfff3df,transparent:true,depthWrite:false}));
     kiosk.add(puff);puff.visible=false;revealMist.push(puff);
   }
 }
 if(startingCart){
   root.scale.set(.76,.73,.87);
   // The starter cart has two spoked wheels and timber push handles.
   for(const x of [-.61,.62]){
     const rim=mesh(root,new T.TorusGeometry(.205,.024,8,40),wood,x,.212,.272);
     for(let i=0;i<10;i++){
       const spoke=box(rim,honey,0,0,0,.010,.386,.011);
       spoke.rotation.z=i*Math.PI/10;
     }
     mesh(rim,new T.SphereGeometry(.042,16,10),gold,0,0,.015);
   }
   for(const z of [-.15,.16])tube(root,wood,[v(-.75,.60,z),v(-.96,.61,z),v(-1.12,.67,z)],.023);

   // Keep the front of the cart open so customers can see the food.
   bowl.position.set(.41,.727,.19);
   basket.position.set(potX,.94,.035);
   basket.rotation.z=-.17;
   filling.visible=true;
   }
 {
   const light=new T.PointLight(0xffe6c7,3.1,3.4,2);
   light.position.set(-.25,1.52,1.12);root.add(light);
   const fill=new T.PointLight(0xffecd8,2.4,3.1,2);
   fill.position.set(.96,1.56,-.61);root.add(fill);
   const lamp=mesh(root,new T.SphereGeometry(.093,24,18),new T.MeshStandardMaterial({color:0xffd69c,emissive:0xffb24e,emissiveIntensity:.72}),.72,.833,-.07);
   lamp.scale.y=1.26;
   cyl(root,gold,.72,.717,-.07,.069,.02);
 }
 if(!startingCart){
   const fittings=new T.Group();
   for(const child of [...root.children])fittings.add(child);
   fittings.scale.setScalar(.83);root.add(fittings);
 }
 let active=false,started=0,crewRequested=false;
 async function placeCrew(role,x,angle){
   const actor=await getStaticStaff(team,role);
   if(!actor)return;
   fitMarketActor(actor,1.09);
   actor.position.x=x;actor.position.z=-.29;actor.rotation.y=angle;root.add(actor);
 }
 const panels=[];
 if(!startingCart){
   for(const x of [-.73,.73])cyl(root,wood,x,.69,-.35,.018,1.38);
   for(let i=0;i<12;i++){
     const g=new T.PlaneGeometry(.134,.93,3,16);g.rotateX(-Math.PI/2);
     const mat=i%2?cloth:ivory;mat.side=T.DoubleSide;
     const panel=mesh(root,g,mat,(i-5.5)*.134,1.37,0);
     panels.push({panel,rest:g.attributes.position.array.slice()});
   }
 }
 function show(visible){
   if(visible&&!active)started=performance.now();
   active=visible;root.visible=visible;
   if(!visible){cart.scale.setScalar(1);revealMist.forEach(puff=>puff.visible=false);}
   if(visible&&!startingCart&&!crewRequested){
     crewRequested=true;
     placeCrew('CP',-.31,.14);
     placeCrew('EL',.32,-.18);
   }
 }
 function update(dt,reduced){
   if(!active)return;
   const t=reduced?5:(performance.now()-started)/1000;
   if(!startingCart){
   const shrink=smooth(t,1.6,2.4),build=smooth(t,2.1,3.15);
   cart.visible=t<2.4;cart.scale.setScalar(1-.92*shrink);
   root.visible=build>0;root.scale.setScalar(Math.max(.001,build));

   for(const {panel,rest} of panels){
     const pos=panel.geometry.attributes.position;
     for(let i=0;i<pos.count;i++){
       const x=rest[i*3]+panel.position.x,z=rest[i*3+2],depth=(z+.465)/.93;
       const wave=reduced?0:.024*Math.sin(7*x-3*t)+.011*Math.sin(12*x+2*t);
       pos.setY(i,.07*Math.sin(Math.PI*depth)-.095*depth+depth*depth*wave);
       const opened=smooth(t,2.45,3.5);
       pos.setZ(i,-.35+(z+.465)*(.04+.8*opened)+depth*depth*wave*.45);
       pos.setY(i,pos.getY(i)+.045*(1-opened)*Math.sin(depth*20));
     }
     pos.needsUpdate=true;panel.geometry.computeVertexNormals();
   }
   revealMist.forEach((puff,i)=>{
     const age=(t-.75-(i%5)*.13)/2.15;
     puff.visible=!reduced&&age>0&&age<1;
     if(!puff.visible)return;
     const direction=(i%5-2)*.32;
     puff.position.set(-.19+age*direction*2,.61+age*(.50+i%3*.19),.09+age*.21);
     puff.scale.setScalar(.18+age*.93);
     puff.material.opacity=.67*Math.sin(Math.PI*age);
   });
   }
   const ignition=startingCart?1:smooth(t,2.55,2.83)*(1+.85*(1-smooth(t,2.83,3.25)));
   jets.forEach((jet,i)=>{jet.visible=ignition>0;jet.scale.set(.026,ignition*(.040+.006*Math.sin(t*11+i)),1);});
   wisps.forEach((s,i)=>{
     const p=(t*.53+i/wisps.length)%1;
     s.position.set(potX+.07*Math.sin(i*2.4+p*4)+.085*p,.90+.50*p,.04+.045*Math.cos(i*2+p));
     s.scale.setScalar(.09+.18*p);s.material.opacity=.50*Math.sin(p*Math.PI)*(startingCart?1:smooth(t,2.85,3.8));
   });
 }
 return {root,show,update,elapsed:()=>(performance.now()-started)/1000,replay:()=>{started=performance.now();}};
}
