import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {clone as cloneRig} from './vendor/utils/SkeletonUtils.js';
const roles=Object.freeze({EL:'owner',CP:'chef',NS:'waiter',RE:'cashier',EC:'cleaner'});
const teams=Object.freeze({A:'juniper',B:'lantern'});
const loader = new GLTFLoader();
const models = new Map();
const motions=new Map();
const visitorRigs=new Set(["student","che","cerys","hannah","seated-market","shop-chef","lantern-cook","lantern-server","seated-visitor"]);
let running=0;
const queue=[];
function operate(){
 while(running<3&&queue.length){
  const {key,resolve}=queue.shift();running++;
  const customer=key.startsWith('customer-');
  const asset=visitorRigs.has(key)?key:(customer?'market-npcs/':'board-staff/')+key;
  loader.loadAsync(new URL('./art/'+asset+'.glb',import.meta.url).href).then(g=>{
   const src=g.scene;
   if(customer||visitorRigs.has(key))motions.set(key,g.animations);
   if(customer){
     const pose=g.animations.find(clip=>clip.name.startsWith('wait'));
     if(pose){
       const mixer=new T.AnimationMixer(src);
       mixer.clipAction(pose).play();
       mixer.setTime(.4);
     }
     src.updateMatrixWorld(true);
   }
   const b=new T.Box3().setFromObject(src,true), size=b.getSize(new T.Vector3()), center=b.getCenter(new T.Vector3());
   if(![size.x,size.y,size.z].every(Number.isFinite)||size.y<.1||size.x<.1||size.z<=0)throw new Error('invalid board staff bounds');
   const scale=Math.min(1.12/size.y,.94/Math.max(size.x,size.z));
   const pivot=new T.Group();pivot.name='Optimized board staff '+key;pivot.userData.staffAsset=key;pivot.userData.motion='whole-piece-hop';pivot.add(src);src.scale.multiplyScalar(scale);
   src.position.set(-center.x*scale,.070-b.min.y*scale,-center.z*scale);
   src.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});
   resolve(pivot);
  }).catch(e=>{console.warn('Board staff fallback:',key,e?.message);resolve(null);}).finally(()=>{running--;operate();});
 }
}
export function getStaticStaff(team,code){
 if(!teams[team]||!roles[code])return Promise.resolve(null);
 const key=teams[team]+'-'+roles[code];
 return loadCharacter(key);
}
export function getStudioVisitor(name){return loadCharacter(name);}
export async function getSeatedActor(key){
 const actor=await loadCharacter(key);
 if(!actor)return null;
 fitMarketActor(actor,.91);
 const clip=motions.get(key)?.find(c=>/^sit([.]|$)/i.test(c.name));
 if(!clip)return null;
 const mixer=new T.AnimationMixer(actor);
 mixer.clipAction(clip).play();mixer.setTime(clip.duration*.50);
 actor.updateMatrixWorld(true);
 let pelvis;
 actor.traverse(o=>{if(o.isBone&&/hips$/i.test(o.name))pelvis=o;});
 if(!pelvis)return null;
 const anchor=pelvis.getWorldPosition(new T.Vector3());
 actor.position.sub(anchor);
 return actor;
}
export function poseKitchenActor(actor){
 const clip=motions.get(actor.userData.staffAsset)?.find(c=>/^wait/i.test(c.name));
 if(!clip)return;
 const mixer=new T.AnimationMixer(actor);
 mixer.clipAction(clip).play();mixer.setTime(.38);actor.updateMatrixWorld(true);
}
export function getChe(){return loadCharacter("che");}
export function getStudent(){return loadCharacter("student");}
export function getMarketCustomer(index){
 return loadCharacter('customer-'+['a','b','c','d'][index%4]);
}
function loadCharacter(key){
 if(!models.has(key)) models.set(key,new Promise(resolve=>{queue.push({key,resolve});operate();}));
 return models.get(key).then(pivot=>pivot ? ((visitorRigs.has(key)||key.startsWith("customer-")) ? cloneRig(pivot) : pivot.clone(true)) : null);
}
// Storefront actors stand on pavement. Board pieces use a raised base.
export function fitMarketActor(model,height){
 const bounds=new T.Box3().setFromObject(model,true);
 const scale=height/(bounds.max.y-bounds.min.y);
 model.scale.multiplyScalar(scale);
 model.position.y-=bounds.min.y*scale;
}
export function animateMarketActor(model){
 const clips=motions.get(model.userData.staffAsset)||[];
 const mixer=new T.AnimationMixer(model);
 const action=prefix=>{
   const clip=clips.find(c=>c.name.toLowerCase().includes(prefix));
   return clip?mixer.clipAction(clip):null;
 };
 const walk=action('walk'),wait=action('wait')||action('idle')||action('standing_relax');
 let current;
 return (dt,walking,reduced)=>{
   const next=walking?walk:wait;
   if(next!==current){
     current?.fadeOut(.18);
     next?.reset().fadeIn(.18).play();
     current=next;
   }
   if(!reduced)mixer.update(Math.min(dt,.1));
 };
}
export function staffLandingHeight(t,reducedMotion){
 return reducedMotion?.025:.025+.145*Math.sin(Math.PI*Math.min(1,Math.max(0,t)));
}

// Replace presentation only after a successful load. A late completion for a
// removed round cannot resurrect its piece or change any match coordinates.
export async function installStaticStaff(piece,{request=getStaticStaff}={}){
 if(!teams[piece.team]||!roles[piece.code])return false;
 const body=piece.body;
 let model;try{model=await request(piece.team,piece.code);}catch{return false;}
 if(!model||!piece.root.parent||piece.body!==body||body.parent!==piece.root)return false;
 piece.rig?.mixer?.stopAllAction();
 body.clear();delete body.userData.staffClothing;
 body.scale.setScalar(1);body.add(model);
 piece.rig=null;piece.limbs=[];piece.staticStaff=true;
 return true;
}
