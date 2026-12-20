import {gear,uniform,sourceTop,sourcePants,defaults,kit} from "./wardrobe.js?v=studio1"
import * as T from 'three'
const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2))
export function customise(obj){
let head=obj.getObjectByName('Head'),body,parts=[]
obj.traverse(m=>{if(!m.isSkinnedMesh)return
let slot=m.userData.clothingSlot
if(!slot)body=m
if(!slot||['workTop','pants','necklineSkin'].includes(slot)){
m.geometry=m.geometry.clone()
let a=m.geometry.attributes.position;parts.push([m,a,a.array.slice()])}
})
let root=new T.Group();head.add(root)
root.matrixAutoUpdate=false;root.matrix.copy(body.skeleton.boneInverses[body.skeleton.bones.indexOf(head)]).multiply(body.bindMatrix)
let hair=new T.Group();root.add(hair)
let materials=[],types={}
function material(factor){let m=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide});materials.push([m,factor]);return m}
function sculpt(type){
let group=types[type]=new T.Group();hair.add(group)
function add(g,f){let m=new T.Mesh(g,material(f));group.add(m);return m}
function ball(x,y,z,w,h,d,f){let m=add(new T.SphereGeometry(1,30,20),f);m.scale.set(w,h,d);m.position.set(x,y,z);return m}
function lock(coords,width,depth,f,axis=[0,0,1]){
let curve=new T.CatmullRomCurve3(coords.map(c=>new T.Vector3(...c))),pts=[],idx=[],prev
for(let i=0;i<=22;i++){
let t=i/22,p=curve.getPoint(t),v=curve.getTangent(t),normal=new T.Vector3(...axis),across=normal.cross(v).normalize()
if(prev&&prev.dot(across)<0)across.negate()
prev=across;let up=v.clone().cross(across).normalize(),r=Math.pow(Math.sin(Math.PI*(.09+.909*t)),.55)
for(let k=0;k<12;k++){let a=k*Math.PI/6,q=p.clone().addScaledVector(across,width*Math.cos(a)*r).addScaledVector(up,depth*Math.sin(a)*r);pts.push(...q.toArray());let n=i*12+k,b=i*12+(k+1)%12;if(i)idx.push(n-12,b-12,n,b-12,b,n)}
}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();add(g,f)
}
let long=type==='bun',pts=[],idx=[]
for(let i=0;i<=96;i++){
let a=i*Math.PI/48,c=Math.cos(a),s=Math.sin(a),line=.914+.027*c-.018*Math.exp(-((Math.abs(c-.45)/.23)**2))-.027*Math.max(0,-c)
for(let k=0;k<=24;k++){
let t=k/24,b=Math.acos((line-.909)/.085)*t,d=1+.009*Math.sin(27*a+3*t)-.065*Math.max(0,1-13*(1-t))
pts.push(.066*s*Math.sin(b)*d,.909+.085*Math.cos(b),.003+.080*c*Math.sin(b)*d+.021*Math.max(0,-c)*Math.max(0,(t-.82)/.18))
let n=i*25+k;if(i&&k)idx.push(n-26,n,n-1,n-26,n-25,n)
}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();add(g,.81)
for(let sign of [-1,1]){
for(let i=0;i<5;i++){
let z=.044-.017*i
lock([[.035*sign,.978,z*.62],[.055*sign,.958,z*.86],[.061*sign,.93,z],[.052*sign,.899-.015*(i===0)+.003*i,z-.003]],.012,.006,.85+.06*i,[sign,0,0])
}
}
if(long){
ball(0,.97,-.071,.048,.044,.044,1)
for(let i=0;i<10;i++){let a=i*Math.PI/5;let m=ball(.032*Math.sin(a),.97+.031*Math.cos(a),-.073,.016,.018,.039,.86+.12*(i%3));m.rotation.z=-a}
for(let j of [-1,1])for(let i=0;i<5;i++){
let s=j===1?.76:1
lock([[.014,.974+i*.003,.043],[.014+j*.025,.962+i*.005,.068-i*.004],[.051*j,.942+i*.006,.054-i*.005],[.061*j,.923+i*.006,.024-i*.005],[.054*j,.911+i*.008,-.023]],.009*s,.006,.86+.07*i)
}
for(let j of [-1,1])lock([[j*.047,.948,.052],[j*.058,.918,.045],[j*.055,.884,.043],[j*.058,.858,.029]],.004,.003,1.15)
}else{
for(let i=0;i<7;i++)lock([[.046,.946+i*.003,.035],[.028,.956+i*.005,.065-i*.004],[-.008,.946+i*.007,.077-i*.005],[-.044,.939+i*.006,.059-i*.004],[-.057,.918+i*.005,.031]],.009,.008,.91+.095*(i%4))
for(let i=0;i<4;i++)lock([[.023,.961+i*.004,.051],[.047,.943+i*.005,.057-i*.004],[.058,.932+i*.004,.038],[.058,.912+i*.005,.021]],.008,.005,1.04-.07*i)
}
}
sculpt('wave');sculpt('bun')
let wear=gear(root,T)
return function style(options){
let p={...defaults,...kit(0),...options}
let {mode,face,cut,dye}=p
if(p.iris){
 const mat=body.material=body.material.clone()
 mat.customProgramCacheKey=()=>'studioIris1'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.irisTint={value:new T.Color(p.iris)}
  shader.vertexShader='varying vec3 studioEye;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstudioEye=position;')
  shader.fragmentShader='varying vec3 studioEye;uniform vec3 irisTint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {
 vec3 rgb0=diffuseColor.rgb;
 float zone=length(vec2((abs(studioEye.x)-.024)/.020,(studioEye.y-.890)/.016));
 if(zone<1.0 && studioEye.z>.042){
 float blue=smoothstep(.008,.045,rgb0.b-rgb0.r);
 float value=max(rgb0.b,max(rgb0.r,rgb0.g));
 diffuseColor.rgb=mix(rgb0,irisTint*(value/.46),blue);
 }
 }`)
 }
}
obj.scale.y=1+p.height*.105
for(let [m,a,src] of parts){
let top=m.userData.clothingSlot==='workTop',pant=m.userData.clothingSlot==='pants'
if(top&&m.userData.itemStyle!==sourceTop(p.top)||pant&&m.userData.itemStyle!==sourcePants(p.pants))continue
for(let i=0;i<a.count;i++){
let x=src[3*i],y=src[3*i+1],z=src[3*i+2],u=Math.abs(x),f=face*Number(m===body),front=T.MathUtils.smoothstep(z,.012,.058)
let jaw=bell(y,.844,.028)*T.MathUtils.smoothstep(z,-.025,.028),eye=bell(y,.89,.013)*bell(u,.024,.015)*front
let scale=(.195*p.hip*bell(y,.49,.094)+.245*p.waist*bell(y,.614,.069)+.20*p.shoulder*bell(y,.762,.067))*bell(u,0,.188)
let loose=top?p.fit*(.118*bell(y,.579,.104)+.049*bell(y,.71,.077))*bell(u,0,.14):pant?p.fit*.06*bell(y,.36,.16):0
let xx=x*(1+scale+loose-f*(.139*jaw+.039*bell(y,.868,.026)*front)) + f*(x-Math.sign(x)*.024)*eye*.16
let yy=y+f*front*(.004*bell(y,.825,.018)+.003*bell(y,.909,.008)+.19*(y-.89)*eye)
let zz=z*(1+.78*scale+loose)-f*front*(.004*bell(y,.865,.012)*bell(x,0,.012)+.004*bell(y,.833,.012))
if(pant&&p.pants==='joggers'){let k=.22*bell(y,.105,.072);xx-=(xx-Math.sign(xx)*.066)*k;zz*=1-k*.65}
if(top&&p.top==='coat'){let k=T.MathUtils.smoothstep(.622-y,0,.138)*(1-T.MathUtils.smoothstep(u,.129,.16));yy-=.065*k;xx*=1+.12*k;zz*=1+.31*k}
a.setXYZ(i,xx,yy,zz)}
a.needsUpdate=true
if(pant){
let geo=m.geometry,cache=geo.userData
if(!cache.original)cache.original=geo.index
let short=['shorts','cargo'].includes(p.pants)
if(short&&!cache.short){
let ix=cache.original.array,out=[]
for(let k=0;k<ix.length;k+=3){
let y=(src[3*ix[k]+1]+src[3*ix[k+1]+1]+src[3*ix[k+2]+1])/3
if(y>.337)out.push(ix[k],ix[k+1],ix[k+2])}
cache.short=new T.Uint32BufferAttribute(out,1)}
geo.setIndex(short?cache.short:cache.original)
if(short)for(let i=0;i<a.count;i++)if(a.getY(i)<.356)a.setY(i,.339+.025*(a.getY(i)-.339))
}
}
for(let [key,g] of Object.entries(types))g.visible=key===cut
for(let [m,f] of materials)m.color.set(dye).multiplyScalar(f)
obj.traverse(n=>{if(n.userData.clothingSlot==='hair'){n.visible=n.userData.itemStyle===cut;n.material.color.set(dye)}})
wear(p);uniform(obj,p,T)
}
}
