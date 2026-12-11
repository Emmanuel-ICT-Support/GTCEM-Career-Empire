
import {artwork,motifKeys} from './market-mosaic.mjs';
import {loadStaffFaces,attachStaffFace} from './staff-faces.mjs?v=night-markets-20261127';
import {getStaticStaff,installStaticStaff,staffLandingHeight} from './static-staff.mjs?v=night-markets-20261127';
import {createRestaurantProgress} from './restaurant-scene.mjs?v=night-markets-20261127';
import {restaurants,restaurantProgress} from './noodle-story.mjs?v=market-win-9';
import {boardView,artBoardView,clampBoardOrbit,boardZoom,boardAim,moveBoardLook,boardWheelInput} from './parallel/gameplay/board-camera.mjs?v=board-look-20261120';
import {addShowcaseBase,attachShowcaseDetails,updateStaffClothing} from './staff-pieces.mjs?v=night-markets-20261127';
import { buildPlazaDoors, plazaDoorLayout, posePlazaDoors } from './parallel/gameplay/plaza-doors.mjs?v=market-gates';
import * as T from './vendor/three.module.js';
import { labels, startingPieces, legalMoves, squareName, territoryEffects } from './board-rules.mjs?v=night-markets-20261127';

const el = id => document.getElementById(id);
const status = el('status');
const sceneHost = el('scene');
const controls = el('controls');
let reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer, scene, camera, gates, pieces, squares, active, motion, opening, open;
let frame;
let traffic=[];
let finale=null;
let finaleStart=0;
const cameraGoal=new T.Vector3();
const cameraFocus=new T.Vector3();
let boardOrbit=null;
let boardLook=null,orbitMode=false;
function lookBoard(dx,dy){
  if(!shared||!open||motion)return;
  if(!boardLook){const direction=cameraFocus.clone().sub(camera.position);boardLook={yaw:Math.atan2(direction.x,-direction.z),pitch:Math.atan2(direction.y,Math.hypot(direction.x,direction.z))};if(!boardOrbit){orbitTarget.set(0,currentView().aimY,currentView().focusZ);boardOrbit=new T.Spherical().setFromVector3(camera.position.clone().sub(orbitTarget));}}
  boardLook=moveBoardLook(boardLook,dx,dy);
}
const cameraRail=document.createElement('div');
cameraRail.className='camera-rail';cameraRail.setAttribute('role','group');cameraRail.setAttribute('aria-label','Board camera');
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{reduce=event.matches;});
const orbitTarget=new T.Vector3();

function zoomBoard(factor) {
  if(!open||motion)return;
  const target=active ? active.root.position.clone().add(new T.Vector3(0,.62,0)) : shared ? new T.Vector3(0,currentView().aimY,currentView().focusZ) : new T.Vector3();
  boardLook=null;
  if(!boardOrbit||!orbitTarget.equals(target)) {
    orbitTarget.copy(target);
    boardOrbit=new T.Spherical().setFromVector3(camera.position.clone().sub(orbitTarget));
  }
  boardOrbit.phi=T.MathUtils.clamp(boardOrbit.phi,.035,angle==="eye"?1.55:1.49);
  boardOrbit.radius=T.MathUtils.clamp(boardOrbit.radius*factor,active?1.65:3.3,24);
  if(shared)clampSeatOrbit(boardOrbit,Boolean(active));
}
const focusGoal=new T.Vector3();
const ray = new T.Raycaster();
const pointer = new T.Vector2();
const artReview = new URLSearchParams(location.search).has('art');
el('roster').textContent='Teal · Student A    Amber · Student B';
if(artReview)sceneHost.style.maxHeight='52vw';
const shopQuery=new URLSearchParams(location.search);
let serviceBoardView=false;
const shopPreview=artReview&&shopQuery.has('shop');
const previewTeam=shopQuery.get('shop')==='B'?1:0;
let previewLevel=Math.max(0,Math.min(4,Number(shopQuery.get('tier'))||0));
function sampleTiles(side,level){
 return Object.fromEntries(Array.from({length:level},(_,i)=>[i+',0',{holder:side?'B':'A',effect:'route',col:i,row:0}]));
}
const wings=[];
function frameRestaurant(cam,side,...args){
  frameOriginal(cam,side,...args);
  const wing=wings[side];
  if(wing){cam.position.applyQuaternion(wing.quaternion).add(wing.position);cam.quaternion.premultiply(wing.quaternion);}
}
function frameOriginal(cam,side,level,progress,replay=false){
 // Ease closer during a replay without altering the market or piece scale.
 if(replay) cam.zoom=1+(level>=3?.055:.095)*Math.sin(Math.min(1,progress)*Math.PI/2);
 cam.updateProjectionMatrix();
 const sign=side?1:-1,x=sign*(level===4?3.95:3.5);
 if(level===2){cam.position.set(x+sign*.62,1.71,-2.63);cam.lookAt(x-.14,.71,-7.08);return;}
 if(level===1){
   cam.position.set(x+sign*.80,1.75,-3.60);
   cam.lookAt(x,.87,-7.08);
   return;
 }
 const distance=level===4?6.65:level>=3?5.25:3.55;
 cam.position.set(x-sign*(.85+.30*progress),level>=3?1.88:1.27,-6.52+distance+.20*(1-progress));
 cam.lookAt(x,level===4?1.46:level>=3?.88:.57,-6.65);
}
const rigAssets=new Map();
let artTile=null;
let artView='board';
let lastFrame=0;
const shared = new URLSearchParams(location.search).has('match') && parent!==window;
const perthScene=artReview||shared;
const gateLayout=plazaDoorLayout(perthScene);
let sharedState;
let angle='auto',snapView=false,criticSide=-1;
const criticWide=()=>sharedState?.role==='Judge'&&angle==='auto'&&Math.abs(criticSide)===1;
const criticSwitch=document.createElement('div');
criticSwitch.hidden=true;
criticSwitch.setAttribute('role','group');
criticSwitch.setAttribute('aria-label','Market Critic viewpoint');
criticSwitch.style.cssText='display:flex;gap:4px;flex-shrink:0';
for(const [side,title] of [[-1,'Left'],[1,'Right'],[-2,'Perth'],[2,'South Perth']]){
 const choice=button(criticSwitch,title,()=>{
   if(!open||motion||upgradeShot||sharedState?.role!=='Judge')return;
   criticSide=side;angle='auto';boardLook=null;boardOrbit=null;orbitMode=false;snapView=true;updateControls();
 });
 choice.dataset.side=String(side);
 choice.style.cssText='padding:5px 9px;font-size:13px';
}
// All presets face the correct riverbank. Keep space below the closest row.
const currentView=()=>{
 if(criticWide())return {side:1,x:criticSide*8,y:11,z:13,focusZ:0,aimY:1.7};
 const side=(sharedState?.role==='B'||(sharedState?.role==='Judge'&&criticSide===2&&angle==='auto'))?-1:1;
 const mode=angle;
 const [height,distance,pitch]=({
   auto:[7.35,10.95,24.6],
   player:[6.3,10.95,20.3],
   eye:[4.9,11.8,10.9],
   overview:[8.9,12.65,23.7],
   market:[5.6,13.5,9.5]
 })[mode]??[7.6,12.2,20.6];
 return {side,x:0,y:height,z:side*distance,focusZ:0,aimY:height-distance*Math.tan(pitch*Math.PI/180)};
};
function clampSeatOrbit(orbit,focused){
  const base=Math.atan2(currentView().x,currentView().z);
  orbit.theta=Math.atan2(Math.sin(orbit.theta-base),Math.cos(orbit.theta-base));
  const phi=orbit.phi;
  clampBoardOrbit(orbit,focused);
  if(angle==="eye")orbit.phi=Math.min(1.55,Math.max(.30,phi));
  orbit.theta+=base;
}

const restaurantViews=[],marketNames=[];
const materials = new Map();
const territoryBadges = new Map();
const territoryTextures = new Map();
function material(color) {
  if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.8}));
  return materials.get(color);
}
const cube = new T.BoxGeometry(1,1,1);
const sphere = new T.SphereGeometry(1,14,8);
const cylinder = new T.CylinderGeometry(1,1,1,20);
function shape(parent, geometry, color, size, position) {
  const mesh = new T.Mesh(geometry, material(color));
  mesh.scale.set(...size);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}
const box = (parent,color,size,pos) => shape(parent,cube,color,size,pos);
const ball = (parent,color,size,pos) => shape(parent,sphere,color,size,pos);
const jobPlaqueMaterials=new Map();
const jobPlaqueGeometry=new T.PlaneGeometry(.68,.17);
function addJobPlaques(root,code,team) {
  const key=team+code;
  if(!jobPlaqueMaterials.has(key)){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=128;
    const context=canvas.getContext('2d');
    const title=labels[code];
    const lines=title==='Kitchen Hand'?['Kitchen','Hand']:[title];
    context.fillStyle=team==='A'?'#14413e':'#674020';
    context.fillRect(0,0,512,128);
    context.strokeStyle='#f4ce83';
    context.lineWidth=6;
    context.strokeRect(8,8,496,112);
    context.font=lines.length===1?'bold 66px system-ui':'bold 49px system-ui';
    context.textAlign='center';
    context.textBaseline='middle';
    context.fillStyle='#fff5da';
    lines.forEach((line,index)=>context.fillText(line,256,
      lines.length===1?64:38+52*index,460));
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    jobPlaqueMaterials.set(key,new T.MeshBasicMaterial({map}));
  }
  for(const side of [-1,1]){
    const plaque=new T.Mesh(jobPlaqueGeometry,jobPlaqueMaterials.get(key));
    plaque.position.set(0,.153,side*.285);
    plaque.rotation.set(-Math.PI/3,side<0?Math.PI:0,0,'YXZ');
    root.add(plaque);
  }
}
async function loadArt() {
  const faces=loadStaffFaces();
  const textureLoader=new T.TextureLoader();
  const scenery=Promise.all([textureLoader.loadAsync('./art/waterfront-facades.png'),textureLoader.loadAsync('./art/elizabeth-quay-twilight.png')]);
  const [{GLTFLoader},{clone}]=await Promise.all([
    import('./vendor/loaders/GLTFLoader.js'),import('./vendor/utils/SkeletonUtils.js')
  ]);
  const loader=new GLTFLoader();
  const models=new Map();
  const load=async name=>{
    if(!models.has(name))models.set(name,loader.loadAsync('./art/'+name+'.glb'));
    const asset=await models.get(name);
    return {...asset,scene:clone(asset.scene)};
  };
  const [base,[atlas,panorama]]=await Promise.all([
    load('studio-walking-base'),scenery,faces,
    ...['occupational-top-work','occupational-pants-tradie','neckline-skin','shoes-boots','shoes-clogs'].filter(name=>!shared||name!=='shoes-boots').map(name=>{
      if(!models.has(name))models.set(name,loader.loadAsync('./art/'+name+'.glb'));
      return models.get(name);
    })
  ]);
  skylineMap=panorama;
  skylineMap.colorSpace=T.SRGBColorSpace;
  skylineMap.anisotropy=4;
  shopAtlas=atlas;
  shopAtlas.colorSpace=T.SRGBColorSpace;
  shopAtlas.anisotropy=8;
  await Promise.all([
    ['CP','occupational-top-work','occupational-pants-tradie',0xf2e5cf,0x364649,'shoes-boots','hair-sweep'],
    ['NS','occupational-top-work','occupational-pants-tradie',0xf0d9ad,0x3b4449,'shoes-clogs','hair-bob'],
    ['EL','occupational-top-work','occupational-pants-tradie',0x456a60,0x283f48,'shoes-boots','hair-bob'],
    ['SD','occupational-top-work','occupational-pants-tradie',0xd8ccae,0x303d52,'shoes-clogs','hair-sweep'],
    ['RE','occupational-top-work','occupational-pants-tradie',0x8798b0,0x334352,'shoes-boots','hair-sweep'],
    ['EC','occupational-top-work','occupational-pants-tradie',0x7cadb8,0x434465,'shoes-clogs','hair-bob'],
  ].filter(([code])=>!shared||code==="SD").map(async ([code,top,bottom,topColour,bottomColour,shoes,hair])=>{
    const model=clone(base.scene);
    const bones=new Map();
    model.traverse(node=>{if(node.isBone)bones.set(node.name,node);});
    model.updateMatrixWorld(true);
    const garments=await Promise.all([load(top),load(bottom),load('neckline-skin'),load(shoes)]);
    for(const [i,garment] of garments.entries()) {
      garment.scene.updateMatrixWorld(true);
      const meshes=[];
      garment.scene.traverse(mesh=>{if(mesh.isSkinnedMesh)meshes.push(mesh);});
      for(const mesh of meshes) {
        const mapped=mesh.skeleton.bones.map(bone=>bones.get(bone.name));
        if(mapped.some(bone=>!bone))throw Error('Garment rig mismatch: '+mesh.name);
        const skeleton=new T.Skeleton(mapped,mesh.skeleton.boneInverses.map(matrix=>matrix.clone()));
        const bind=mesh.bindMatrix.clone();
        model.attach(mesh);mesh.bind(skeleton,bind);
        const tint=source=>{
          const m=source.clone();
          if(/^(Top_|Pants_|Scrub_)/.test(m.name)) {
            m.color.set(i===0?topColour:bottomColour);
            if(/Trim|Contrast|Seam|Stitch/.test(m.name))m.color.multiplyScalar(.72);
          }
          return m;
        };
        mesh.material=Array.isArray(mesh.material)?mesh.material.map(tint):tint(mesh.material);
        if(i===1)mesh.userData.staffLowerGarment=true;
        if(i===0)mesh.userData.staffUpperGarment=true;
      }
    }
    const source=base.animations[0];
    const walk=source.clone();walk.name='walk';
    const tracks=source.tracks.map(track=>{
      const size=track.getValueSize();
      const values=Array.from(track.values.slice(0,size));
      return new track.constructor(track.name,[0,1],[...values,...values]);
    });
    const idle=new T.AnimationClip('standing_relax',1,tracks);
    rigAssets.set(code,{gltf:{scene:model,animations:[idle,walk]},clone});
  }));
}
function installRig(body,code,equipment) {
  const asset=rigAssets.get(code);
  if(!asset)return null;
  const model=asset.clone(asset.gltf.scene);
  model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model);
  const scale=1.12/(bounds.max.y-bounds.min.y);
  const center=bounds.getCenter(new T.Vector3());
  model.scale.setScalar(scale);
  model.position.set(-center.x*scale,.07-bounds.min.y*scale,-center.z*scale);
  model.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});
  body.clear();
  body.add(model);
  body.updateMatrixWorld(true);
  attachStaffFace(body,model,code);
  if(!attachShowcaseDetails(body,model,code)) {
    const rightHand=model.getObjectByName('R_Hand');
    const leftHand=model.getObjectByName('L_Hand');
    const head=model.getObjectByName('Head');
    const torso=model.getObjectByName('Spine02');
    const carry=new T.Group();
    const wearable=new T.Group();
    body.add(carry,wearable);
    for(const prop of [...equipment.children]) {
      if(prop.position.y>1) wearable.add(prop);
      else if(prop.position.x>.17) carry.add(prop);
    }
    body.updateMatrixWorld(true);
    const grip=rightHand.getWorldPosition(new T.Vector3());
    body.worldToLocal(grip);
    const gripOffsets={CP:[.27,.59,.12],NS:[.25,.708,.11],EL:[.25,.782,.10],RE:[.28,.72,.14],SD:[.22,.57,.16],EC:[.22,.65,.15]};
    carry.position.copy(grip).sub(new T.Vector3(...gripOffsets[code]));
    rightHand.attach(carry);
    head.attach(wearable);
    const outfit=new T.Group();
    body.add(outfit);
    if(code==='CP') {
      box(outfit,0x583f2d,[.29,.064,.18],[0,.62,0]);
      box(outfit,0xb5834d,[.105,.14,.085],[-.12,.56,.075]);
      const timber=new T.Group();
      body.add(timber);
      const leftGrip=body.worldToLocal(leftHand.getWorldPosition(new T.Vector3()));
      timber.position.copy(leftGrip);
      const plank=box(timber,0xd1a371,[.105,.56,.073],[-.041,.025,0]);
      plank.rotation.x=-.78;
      plank.rotation.z=-.12;
      leftHand.attach(timber);
    } else if(code==='EL'||code==='RE') {
      for(const x of [-.079,.079]) {
        box(outfit,0xe8efbc,[.028,.23,.015],[x,.78,.091]);
        box(outfit,0xe8efbc,[.028,.23,.015],[x,.78,-.091]);
      }
      box(outfit,0xc3c4a6,[.24,.025,.19],[0,.68,0]);
    } else if(code==='SD') {
      ball(outfit,0x534e80,[.122,.084,.07],[0,.86,-.069]);
    } else if(code==='EC') {
      box(outfit,0xa34765,[.21,.30,.018],[0,.69,.093]);
      box(outfit,0xe492a4,[.14,.069,.023],[0,.61,.105]);
    } else {
      box(outfit,0xe4f4f0,[.061,.045,.014],[-.063,.82,.098]);
    }
    torso.attach(outfit);
  }
  const mixer=new T.AnimationMixer(model);
  const idle=mixer.clipAction(asset.gltf.animations.find(clip=>clip.name==='standing_relax'));
  const walk=mixer.clipAction(asset.gltf.animations.find(clip=>clip.name==='walk'));
  idle.play();
  return {mixer,idle,walk,playing:idle};
}
function animateRig(piece,moving,dt) {
  const rig=piece.rig;
  if(!rig)return;
  const next=moving?rig.walk:rig.idle;
  if(next!==rig.playing) {
    rig.playing.fadeOut(.14);
    next.reset().fadeIn(.14).play();
    rig.playing=next;
  }
  rig.mixer.update(dt);
  updateStaffClothing(piece.body);
}
const marketStaff=new Map();
async function loadMarketStaff(){
 if(!shared)return;
 await Promise.all(startingPieces().filter(p=>p.code!=='SD').map(async p=>{
   const model=await getStaticStaff(p.team,p.code);
   if(!model)throw Error('market staff unavailable');
   marketStaff.set(p.id,model);
 }));
}
function figure({id,code,team,col,row}) {
  const root=new T.Group();
  const body=new T.Group();
  root.add(body);
  const uniform={EL:0x287187,CP:0x98663d,NS:0x80c8e2,SD:0x6d729d,RE:0xc0c94e,EC:0xb86d83}[code];
  body.position.y=addShowcaseBase(root,team);
  addJobPlaques(root,code,team);
  if(shared){
    const rig=code==='SD'?installRig(body,code,new T.Group()):null;
    if(code!=='SD')body.add(marketStaff.get(id));
    else body.scale.setScalar(.94);
    root.position.set(col-3.5,.025,row-3.5);
    body.rotation.y=team==='A'?Math.PI:0;
    scene.add(root);
    return {id,root,body,limbs:[],code,team,col,row,rig,staticStaff:code!=='SD'};
  }
  box(body,uniform,[.29,.33,.17],[0,.64,0]);
  box(body,0x243d48,[.30,.055,.18],[0,.79,0]);
  box(body,0xe4e8d8,[.072,.045,.014],[-.066,.71,.092]);
  box(body,0x334751,[.082,.073,.021],[.074,.60,.094]);
  box(body,0x263942,[.28,.055,.19],[0,.48,0]);
  const limbs=[];
  for(const side of [-1,1]) {
    const leg=new T.Group();leg.position.set(side*.075,.47,0);body.add(leg);
    box(leg,code==='NS'?uniform:0x344956,[.12,.29,.12],[0,-.15,0]);
    box(leg,0x293138,[.14,.10,.20],[0,-.31,.035]);
    const arm=new T.Group();arm.position.set(side*.19,.75,0);body.add(arm);
    box(arm,uniform,[.095,.19,.105],[0,-.09,0]);
    ball(arm,0xc58d70,[.055,.065,.05],[0,-.21,0]);
    limbs.push({leg,arm,side});
  }
  ball(body,0xd8a184,[.113,.135,.105],[0,.91,0]);
  for(const x of [-.041,.041])ball(body,0x30373a,[.013,.016,.009],[x,.928,.096]);
  if (['EL','CP','RE'].includes(code)) {
    ball(body,code==='CP'?0xf4a638:0xf1d15d,[.144,.084,.128],[0,1,0]);
    shape(body,cylinder,0xf0ce58,[.153,.027,.145],[0,.97,.017]);
  } else ball(body,0x393434,[.118,.065,.108],[0,.999,0]);
  // Keep occupation props when swapping in the walking rig.
  const equipment=new T.Group();
  body.add(equipment);
  if (['EL','RE'].includes(code)) {
    if(rigAssets.has(code)) {
      ball(equipment,0xf1d15d,[.117,.062,.112],[0,1.145,0]);
      shape(equipment,cylinder,0xf0ce58,[.124,.017,.122],[0,1.118,.012]);
    } else {
      for (const x of [-.085,.085]) box(equipment,0xe9f4cc,[.035,.26,.19],[x,.66,0]);
    }
  }
  if(code==='CP') {
    if(!rigAssets.has(code)) {
      box(equipment,0x643c27,[.37,.085,.23],[0,.49,0]);
      for (const x of [-.14,.14]) box(equipment,0xbf884e,[.10,.13,.09],[x,.44,.11]);
      const timber=box(equipment,0xe5b579,[.12,.64,.095],[-.23,.57,-.12]);
      timber.rotation.z=-.20;
    }
    box(equipment,0xc9965d,[.055,.30,.065],[.27,.60,.12]);
    box(equipment,0xc7d7dc,[.22,.075,.095],[.27,.76,.12]);
  } else if(code==='NS') {
    box(equipment,0xf4f4e9,[.24,.20,.13],[.25,.56,.11]);
    for(const x of [.20,.30]) box(equipment,0x425e63,[.021,.051,.029],[x,.68,.11]);
    box(equipment,0x425e63,[.12,.021,.029],[.25,.708,.11]);
    box(equipment,0xd83f48,[.15,.035,.012],[.25,.56,.18]);
    box(equipment,0xd83f48,[.035,.15,.012],[.25,.56,.18]);
    box(equipment,0xe2eff0,[.14,.034,.024],[0,.69,.10]);
  } else if(code==='RE') {
    const panel=new T.Group();
    equipment.add(panel);panel.position.set(.28,.61,.14);panel.rotation.z=-.18;
    box(panel,0xdce6e5,[.31,.33,.046],[0,0,0]);
    for(let row=0;row<3;row++) for(let col=0;col<3;col++)
      box(panel,0x1b467e,[.081,.086,.016],[(col-1)*.089,(row-1)*.094,.029]);
  } else if(code==='SD') {
    box(equipment,0x222936,[.38,.045,.23],[.22,.51,.18]);
    box(equipment,0x252e43,[.38,.24,.038],[.22,.64,.08]);
    box(equipment,0x68d6e4,[.31,.17,.012],[.22,.64,.103]);
    for (const y of [.59,.63,.67]) box(equipment,0x1a4d64,[.22,.012,.016],[.22,y,.113]);
  } else if(code==='EL') {
    box(equipment,0xf3b22d,[.22,.28,.12],[.25,.59,.10]);
    for(const x of [.20,.30]) box(equipment,0x344452,[.021,.051,.029],[x,.752,.10]);
    box(equipment,0x344452,[.12,.021,.029],[.25,.782,.10]);
    box(equipment,0x244550,[.14,.078,.012],[.25,.66,.17]);
    ball(equipment,0x374044,[.043,.043,.01],[.25,.56,.17]);
    const lead=new T.TorusGeometry(.09,.016,8,18,Math.PI*1.7);
    shape(equipment,lead,0xd54b3e,[1,1,1],[.25,.45,.18]);
  } else {
    const book=new T.Group();equipment.add(book);book.position.set(.22,.58,.15);
    for(const side of [-1,1]) {
      const cover=box(book,0xc84170,[.17,.23,.034],[side*.08,0,0]);
      cover.rotation.y=side*.23;
      const page=box(book,0xffeab3,[.145,.20,.023],[side*.077,0,.022]);
      page.rotation.y=side*.23;
    }
    for(const [x,color] of [[-.20,0xeaaf38],[-.08,0x62c9a2]])
      box(equipment,color,[.095,.095,.095],[x,.49,.12]);
  }
  body.traverse(mesh=>{if(mesh.isMesh)mesh.castShadow=true;});
  const rig=installRig(body,code,equipment);
  body.scale.setScalar(rig&&code==='SD'?.94:rig?1:1.13);
  root.position.set(col-3.5,.025,row-3.5);
  body.rotation.y=team==='A'?Math.PI:0;
  scene.add(root);
  const piece={id,root,body,limbs,code,team,col,row,rig};
  if(code!=='SD')void installStaticStaff(piece);
  return piece;
}
function sign(value,width,height,arcade=false,style={}) {
  const canvas=document.createElement('canvas');
  const density=style.density??1;
  canvas.width=512*density;canvas.height=96*density;
  const context=canvas.getContext('2d');context.scale(density,density);
  context.fillStyle=style.background??(arcade?'#18332e':'#183a45');
  context.fillRect(0,0,512,96);
  if(arcade) {
    context.strokeStyle='#dbab55';
    context.lineWidth=3;
    context.strokeRect(8,8,496,80);
  }
  context.fillStyle=style.foreground??(arcade?'#ffd78e':'#fff4dc');
  context.font=style.font??'bold 47px system-ui';
  context.textAlign='center';context.textBaseline='middle';
  context.fillText(value,256,48,480);
  const map=new T.CanvasTexture(canvas);
  if(style.density)map.anisotropy=renderer.capabilities.getMaxAnisotropy();
  if(style.background)map.colorSpace=T.SRGBColorSpace;
  return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}));
}
function masonryMap(kind) {
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=256;
  const ctx=canvas.getContext('2d');
  const random=(x,y)=>((Math.sin(x*71.3+y*151.7)*43758.5453)%1+1)%1;
  ctx.fillStyle=kind==='brick'?'#8e8070':'#a8a494';
  ctx.fillRect(0,0,256,256);
  const rows=kind==='brick'?12:4;
  const cols=kind==='brick'?5:4;
  const w=256/cols,h=256/rows;
  for(let row=0;row<rows;row++)for(let col=-1;col<cols;col++) {
    const x=col*w+(row%2)*w/2,y=row*h;
    const light=kind==='brick'?57+random(col,row)*14:73+random(col,row)*13;
    ctx.fillStyle=`hsl(${kind==='brick'?25:38} 16% ${light}%)`;
    ctx.fillRect(x+1,y+1,w-2,h-2);
    ctx.fillStyle='#fff2';ctx.fillRect(x+2,y+2,w-4,1);
    ctx.fillStyle='#28251d24';ctx.fillRect(x+2,y+h-3,w-4,1);
  }
  for(let i=0;i<1300;i++) {
    ctx.fillStyle=i%2?'#29282214':'#fff2';
    ctx.fillRect(random(i,1)*256,random(i,2)*256,1+random(i,3)*2,1);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return map;
}
let perthBank, southBank, plazaMap, facadeMap, shopAtlas, skylineMap, waterMaterial, entranceSigns;
function tileMaterial(color) {
  const m=material(color);
  if(perthScene&&!m.map){m.map=plazaMap;m.needsUpdate=true;}
  return m;
}
function buildWaterfront() {
  const stone=0xd8bb92, brass=0xbd8b49, glass=0x56858b, dark=0x263f46;
  box(scene,stone,[16.5,.2,10.45],[-2.75,-.47,-.125]);
  const shoreZ=x=>-3.65+(x-5.5)*.66;
  const quayFootprint=new T.Shape();
  quayFootprint.moveTo(5.5,-shoreZ(5.5));
  quayFootprint.lineTo(11,-shoreZ(11));
  quayFootprint.lineTo(11,-5.5);
  quayFootprint.lineTo(5.5,-5.5);
  quayFootprint.closePath();
  const quayMap=plazaMap.clone();
  quayMap.wrapS=quayMap.wrapT=T.RepeatWrapping;
  quayMap.repeat.set(.85,.85);
  quayMap.needsUpdate=true;
  const quaySurface=new T.Mesh(new T.ShapeGeometry(quayFootprint),
    new T.MeshStandardMaterial({color:0xd1a283,map:quayMap,roughness:.85}));
  quaySurface.rotation.x=-Math.PI/2;
  quaySurface.position.y=-.34;
  quaySurface.receiveShadow=true;
  scene.add(quaySurface);
  box(scene,stone,[22,.20,1.15],[0,-.47,5.025]);
  for(const [x,z,w,d] of [[-5.8,.1,2.6,9],[5.18,.2,.64,8.4],[0,-4.68,10.8,1.20],[0,5.025,22,1.15],[-8.3,.15,2.4,9.1]]) {
    const paving=box(scene,0xd1a283,[w,.024,d],[x,-.352,z]);
    const map=plazaMap.clone();
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.repeat.set(w*.85,d*.85);
    map.needsUpdate=true;
    paving.material=paving.material.clone();
    paving.material.map=map;
    paving.receiveShadow=true;
  }
  waterMaterial=new T.ShaderMaterial({
    uniforms:{wideCritic:{value:0},time:{value:0},panorama:{value:skylineMap},south:{value:skylineMap},ready:{value:0}},
    vertexShader:`varying vec4 criticClip; varying vec3 waterWorld;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.0);
        waterWorld=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
        criticClip=gl_Position;
      }`,
    fragmentShader:`varying vec4 criticClip; varying vec3 waterWorld; uniform sampler2D south; uniform float wideCritic; uniform float ready; uniform float time; uniform sampler2D panorama;
      void main(){
        vec2 world=waterWorld.xz;
        float depth=clamp((-world.y-2.0)/24.0,0.0,1.0);
        float wave=sin(world.y*9.7+world.x*2.34+time*.85);
        float crossWave=sin(world.y*13.8-world.x*3.51-time*.65);
        float wash=sin(world.y*2.34+sin(world.x*1.39)*1.3-time*.28);
        float chop=wave*.42+crossWave*.34+wash*.24;
        float sparkle=smoothstep(.40,.91,chop);
        float grazing=pow(1.0-abs(normalize(cameraPosition-waterWorld).y),2.5);
        vec3 deep=vec3(.015,.09,.17);
        vec3 sky=vec3(.16,.34,.53);
        vec3 colour=mix(deep,sky,.20+depth*.19+grazing*.38+chop*.045);
        float reflectedX=clamp(.5+(world.x-1.5)/63.0+chop*.003,0.0,1.0);
        vec3 reflection=texture2D(panorama,vec2(reflectedX,.20+depth*.095)).rgb;
        colour=mix(colour,reflection,grazing*(.12+depth*.32));
        float lights=0.0;
        for(int i=0;i<6;i++){
          float centre=12.3+float(i)*1.23;
          float dx=(world.x-centre+chop*.45)/(.21+(1.0-depth)*.36);
          lights+=exp(-dx*dx);
        }
        colour+=sparkle*vec3(.026,.047,.064)*(.28+grazing*.72);
        colour+=lights*(.018+sparkle*.34)*vec3(1.0,.50,.20)*smoothstep(.14,.73,depth)*grazing;
        if(wideCritic<.5 && world.y < -5. && world.y < cameraPosition.z && cameraPosition.z > -9.8){
          float t=clamp((-world.y-5.)/6.8,0.,1.);
          float x=cameraPosition.x+(world.x-cameraPosition.x)*(-11.8-cameraPosition.z)/(world.y-cameraPosition.z);
          float u=.5+x/42.0;
          u+=.00075*sin(x*6.+time*1.6)+chop*.009*(1.-t);
          float v=.16*t+wave*.008*(1.-t);
          vec3 quay=texture2D(panorama,vec2(1.-abs(mod(u,2.)-1.),clamp(v,0.,.16))).rgb;
          float fade=smoothstep(0.,.94,t)*smoothstep(2.,10.,cameraPosition.z+11.8)*(1.-smoothstep(31.45,37.,abs(x)));
          colour=mix(colour,quay,fade);
        }
        if(wideCritic<.5 && world.y>5. && world.y>cameraPosition.z && cameraPosition.z<14. && ready>.5){
          float t=clamp((world.y-5.)/9.5,0.,1.);
          float u=.5-(cameraPosition.x+(world.x-cameraPosition.x)*(14.5-cameraPosition.z)/(world.y-cameraPosition.z+.001))/65.;

          float mask=smoothstep(0.,1.,t)*smoothstep(0.,.045,min(u,1.-u));
          vec2 uv=vec2(u+chop*.008*(1.-t),.18*t+wave*.008*(1.-t));
          colour=mix(colour,texture2D(south,uv).rgb,mask);
        }
        // The critic's two-bank panorama is drawn only on the river, behind all play.
        if(wideCritic>.5){
          vec2 screen=.5+.5*criticClip.xy/criticClip.w;
          float top=1.-screen.y;
          float blend=smoothstep(.456,.544,screen.x);
          float cityX=wideCritic<1.5?screen.x:screen.x-.456;
          float southX=wideCritic<1.5?screen.x-.456:screen.x;
          float cityWeight=wideCritic<1.5?1.-blend:blend;
          float wake=smoothstep(.235,.34,top);
          vec2 shimmer=vec2(.003*chop,.002*wave)*wake;
          vec2 cityUV=vec2(cityX/.544,1.-top/.354);
          vec2 southUV=vec2(southX/.544,1.-top/.385);
          vec3 cbd=texture2D(panorama,clamp(cityUV+shimmer,vec2(.001),vec2(.999))).rgb;
          vec3 quay=texture2D(south,clamp(southUV+shimmer,vec2(.001),vec2(.999))).rgb;
          vec3 skyline=mix(quay,cbd,cityWeight);
          float waterStart=mix(.282,.287,cityWeight);
          float waterEnd=mix(.382,.352,cityWeight);
          float x=screen.x+.004*chop;
          vec3 glints=mix(texture2D(south,vec2(clamp((southX+x-screen.x)/.544,0.,1.),.09+.045*chop)).rgb,
                          texture2D(panorama,vec2(clamp((cityX+x-screen.x)/.544,0.,1.),.08+.045*chop)).rgb,cityWeight);
          colour=mix(colour,glints,.38*(1.-smoothstep(.31,.88,top)));
          colour=mix(skyline,colour,smoothstep(waterStart,waterEnd,top));
        }
        gl_FragColor=vec4(colour,1.0);
        #include <colorspace_fragment>
      }`
  });
  const river=new T.Mesh(new T.PlaneGeometry(480,480),waterMaterial);
  river.rotation.x=-Math.PI/2;river.position.set(0,-.532,-15.0);scene.add(river);
  box(scene,0x9e8164,[16.5,.3,.36],[-2.75,-.43,-5.26]);
  box(scene,0x9e8164,[.26,.30,1.61],[5.56,-.43,-4.455]);
  // A stepped sandstone quay separates the board promenade from the river.
  for(let block=0;block<12;block++) {
    const x=5.62+block*.46;
    const coping=box(scene,0xe1be94,[.56,.073,.41],[x,-.36,shoreZ(x)]);
    const course=box(scene,block%2?0xaf896a:0xbe9774,[.56,.20,.37],[x,-.48,shoreZ(x)]);
    coping.rotation.y=course.rotation.y=-Math.atan(.66);
  }
  for(const x of [6.15,8.44,10.25]) {
    const bench=new T.Group();
    bench.position.set(x,-.33,shoreZ(x)+.72);
    bench.rotation.y=Math.PI-Math.atan(.66);
    scene.add(bench);
    for(const side of [-1,1]) {
      box(bench,0x40362e,[.058,.22,.28],[side*.37,.11,0]);
      box(bench,0x40362e,[.05,.32,.055],[side*.37,.25,-.12]);
    }
    for(let slat=0;slat<4;slat++) {
      box(bench,0x98603b,[.86,.035,.053],[0,.228,-.083+slat*.055]);
      box(bench,0xae7444,[.86,.043,.027],[0,.286+slat*.045,-.127]);
    }
  }
  for(let i=0;i<12;i++) {
    const x=5.7+i*.46;
    shape(scene,cylinder,0x4d6264,[.031,.32,.031],[x,-.12,shoreZ(x)+.10]);
    ball(scene,0xc8a568,[.045,.045,.045],[x,.04,shoreZ(x)+.10]);
  }
  // One continuous photographic bank. Keep the far shore fixed in the world
  // and let the river shader pick up the same image at the waterline.
  const skyline=new T.Mesh(new T.PlaneGeometry(74,15),new T.ShaderMaterial({
    uniforms:{panorama:{value:skylineMap},time:waterMaterial.uniforms.time},
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec2 panoramaUV;
      void main(){
        panoramaUV=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }`,
    fragmentShader:`varying vec2 panoramaUV; uniform sampler2D panorama; uniform float time;
      void main(){
        vec2 p=panoramaUV;
        float x=(p.x-.5)*74.;
        float y=p.y*15.-2.4;
        float facing=smoothstep(2.,10.,cameraPosition.z+11.8);
        float edge=smoothstep(0.,.075,min(p.x,1.-p.x));
        float fade=1.-smoothstep(.966,1.,p.y);
        float u=.5+x/(42.0-.68*y);
        float v=.16+y/9.15;
        float ripples=1.-smoothstep(.16,.225,v);
        u+=.00075*ripples*sin(x*6.+y*37.+time*1.6);
        vec2 uv=vec2(1.-abs(mod(u,2.)-1.),clamp(v,0.,1.));
        vec3 rgb=texture2D(panorama,uv).rgb;
        gl_FragColor=vec4(rgb,edge*fade*facing*(1.-smoothstep(.982,1.,v)));
        #include <colorspace_fragment>
      }`
  }));
  skyline.position.set(0,4.568,-11.8);
  skyline.renderOrder=-1;
  scene.add(skyline);perthBank=skyline;
  // Preserve the original composition and colour. Feather into the procedural sky.
  if(shared){
    new T.TextureLoader().load(new URL('./art/south-perth-dusk.png',import.meta.url).href,map=>{
      map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
      const width=65,height=13.4;
      const bank=new T.Mesh(new T.PlaneGeometry(width,height),new T.ShaderMaterial({
        uniforms:{photo:{value:map}},transparent:true,depthWrite:false,toneMapped:false,
        vertexShader:skyline.material.vertexShader,
        fragmentShader:`varying vec2 panoramaUV; uniform sampler2D photo;
          void main(){
            vec2 p=panoramaUV;
            float edge=smoothstep(0.,.045,min(p.x,1.-p.x))*smoothstep(0.,.11,1.-p.y);

            gl_FragColor=vec4(texture2D(photo,p).rgb,edge);
            #include <colorspace_fragment>
          }`
      }));
      bank.rotation.y=Math.PI;
      bank.position.set(0,height*.32-.195,14.5);
      bank.renderOrder=-1;
      scene.add(bank);southBank=bank;
      waterMaterial.uniforms.south.value=map;
      waterMaterial.uniforms.ready.value=1;
    });
  }
  // Black swans sit above the animated surface, with a broken wake behind them.
  for(const [x,z,heading] of [[7.5,-4.55,.72],[8.27,-4.93,.54],[9.1,-5.55,.97]]) {
    const swan=new T.Group();
    swan.position.set(x,-.49,z);
    swan.rotation.y=heading;
    swan.scale.setScalar(1.20);
    scene.add(swan);
    ball(swan,0x212730,[.112,.055,.21],[0,.043,0]);
    ball(swan,0x323643,[.092,.035,.137],[0,.078,-.037]);
    const neck=new T.CatmullRomCurve3([[0,.067,.10],[0,.132,.145],[0,.232,.127],[0,.247,.167]]
      .map(point=>new T.Vector3(...point)));
    shape(swan,new T.TubeGeometry(neck,12,.023,7,false),0x20262d,[1,1,1],[0,0,0]);
    ball(swan,0x212730,[.035,.032,.049],[0,.242,.179]);
    ball(swan,0xc75943,[.021,.015,.037],[0,.231,.227]);
    for(const side of [-1,1]) {
      const wake=box(swan,0x93aeb3,[.015,.003,.29],[side*.12,-.032,-.27]);
      wake.rotation.y=-side*.35;
    }
  }
  const glowCanvas=document.createElement('canvas');
  glowCanvas.width=glowCanvas.height=64;
  const glowContext=glowCanvas.getContext('2d');
  const glow=glowContext.createRadialGradient(32,32,2,32,32,31);
  glow.addColorStop(0,'rgba(255,161,66,.85)');
  glow.addColorStop(.55,'rgba(255,144,55,.34)');
  glow.addColorStop(1,'rgba(255,129,39,0)');
  glowContext.fillStyle=glow;
  glowContext.fillRect(0,0,64,64);
  const glowMap=new T.CanvasTexture(glowCanvas);
  glowMap.colorSpace=T.SRGBColorSpace;
  const poolMaterial=new T.MeshBasicMaterial({
    map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.8
  });
  for(const [x,z,width,depth] of [[-5.93,-1.77,2.25,1.7],[-3,-4.22,2.8,1.1],
    [.51,-4.24,3.2,1.3],[3.83,-4.18,2.7,1.3],[5.6,-3.23,1.2,.8],[7.45,-3.23,1.2,.8]]) {
    const pool=new T.Mesh(new T.PlaneGeometry(width,depth),poolMaterial);
    pool.rotation.x=-Math.PI/2;
    pool.position.set(x,-.329,z);
    scene.add(pool);
  }
  const glazing=new T.MeshPhysicalMaterial({
    color:0x89adb2,metalness:.04,roughness:.22,clearcoat:.62,
    transparent:true,opacity:.12,depthWrite:false
  });
  // Keep the centre of each pitch free for the van and the approaching queue.
  const batches=new Map();
  function detail(geometry,tint,x,y,z,sx,sy,sz,lit=false,tilt=0){
    const key=geometry.id+':'+lit;
    if(!batches.has(key))batches.set(key,{geometry,lit,items:[]});
    const m=new T.Matrix4().makeRotationZ(tilt).scale(new T.Vector3(sx,sy,sz)).setPosition(x,y,z);
    batches.get(key).items.push([m,new T.Color(tint)]);
  }
  function warmPool(x,z,w,d,y){
    const light=new T.Mesh(new T.PlaneGeometry(w,d),poolMaterial);
    light.rotation.x=-Math.PI/2;light.position.set(x,y,z);scene.add(light);
  }
  for(const dir of [-1,1]){
    const team=dir<0?0x11665e:0xa73622;
    const timber=0x623826;
    const x=dir*8.64;
    // Slatted deck, painted perimeter trim and a narrow, illuminated back rail.
    for(let j=0;j<27;j++)detail(cube,[0x956445,0xa16e4b,0x9d6847][j%3],dir*6.95,-.012,(j-13)*.25,3.81,.026,.24);
    for(const z of [-3.34,3.34])detail(cube,team,dir*6.95,.012,z,3.84,.055,.10);
    for(const z of [-3.15,0,3.15])detail(cube,timber,x,1.14,z,.075,2.28,.075);
    for(const y of [.17,.56])detail(cube,timber,x,y,0,.075,.08,6.35);
    for(let j=0;j<2;j++){
      const pts=[];
      for(let k=0;k<=12;k++){
        const u=k/12,z=-3.15+j*3.15+3.15*u,y=2.28-.32*Math.sin(Math.PI*u);
        pts.push(new T.Vector3(x,y,z));
        if(k%2===0)continue;
        detail(cylinder,0x412722,x,y-.05,z,.014,.10,.014);
        const r=k===5||k===9?.108:.052;
        detail(sphere,r>.1?(dir<0?0xffc25b:0xff6840):0xffdf92,x,y-.13,z,r,r*1.25,r,true);
        detail(cylinder,0x633623,x,y-.13-r*1.25,z,.042,.035,.042);
      }
      scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.012,5,false),material(0x352e29)));
    }
    for(const end of [-1,1]){
      const z=end*2.76,tx=dir*7.26;
      // Small public standing tables, two stools, a tea light and bowls.
      detail(cylinder,timber,tx,.29,z,.058,.58,.058);
      detail(cylinder,0xd29353,tx,.59,z,.39,.064,.39);
      for(const j of [-1,1]){
        detail(cylinder,team,tx+j*.56,.32,z,.162,.09,.162);
        detail(cylinder,timber,tx+j*.56,.155,z,.068,.31,.068);
        detail(sphere,0xf6e2b7,tx+j*.21,.645,z,.087,.055,.087);
        detail(cylinder,0xb8652f,tx+j*.21,.68,z,.071,.01,.071);
      }
      detail(cylinder,0xffcc67,tx,.707,z,.064,.16,.064,true);
      warmPool(tx,z,2.45,1.65,.014);
      detail(cube,team,dir*8.28,.17,z,.42,.34,.93);
      for(let k=0;k<7;k++)detail(sphere,k%2?0x5a894c:0x326245,dir*8.28+.08*Math.cos(k*3),.42,z+(k-3)*.126,.13,.19,.15);
    }
    warmPool(dir*7.15,0,3.45,3.8,.012);
  }
  // Low promenade seats keep the water visible from either end.
  for(const x of [-4.2,-2.65,2.65,4.2]){
    const z=-4.94;
    for(const dx of [-.52,.52])detail(cube,0x3f473e,x+dx,-.13,z,.08,.42,.38);
    for(let i=-1;i<=1;i++)detail(cube,0xb07042,x,.095,z+i*.139,1.38,.055,.127);
    detail(cube,0x573a2b,x,.16,z-.22,1.38,.17,.044);
    detail(cube,0xffbb54,x,.035,z+.20,1.23,.028,.018,true);
    warmPool(x,z+.28,2.4,1.65,-.326);
  }
  for(const {geometry,lit,items} of batches.values()){
    const surface=lit?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:.8});
    const mesh=new T.InstancedMesh(geometry,surface,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.receiveShadow=!lit;scene.add(mesh);
  }
  const shopRow=new T.Group();
  // Raise the storefronts around their pavement datum and widen the main frontage.
  shopRow.scale.set(1.29,1.29,1);
  shopRow.position.set(0,.122,-2.0);

  const names=[
    {x:-2.72,w:2.55,h:2.12,name:'JUNIPER’S KITCHEN',wall:0xb88758,trim:0x566342},
    {x:2.72,w:2.60,h:2.16,name:'LANTERN NOODLES',wall:0xb98961,trim:0x69432b},

  ];
  for(const [index,{x,w,h,name,wall,trim}] of names.entries()){
    const storefront=new T.Group();
    const wing=wings[index]=new T.Group(), dir=index?1:-1;
    wing.rotation.y=-dir*Math.PI/2;
    wing.position.set(dir*6.65,.36,0).sub(new T.Vector3(dir*3.5,0,-6.65).applyQuaternion(wing.quaternion));
    scene.add(wing);
    if(shared){
      const label=sign(restaurants[index?'B':'A'].name,2.92,.54,true,{
        background:index?'#762e20':'#074842',foreground:'#fff5d4',font:'bold 46px Georgia'
      });
      label.material.toneMapped=false;label.material.depthTest=false;label.material.depthWrite=false;label.material.transparent=true;label.renderOrder=990;
      label.position.set(dir*7.05,2.24,0);
      marketNames.push(label);scene.add(label);
    }
    const row=shopRow.clone(false);wing.add(row);row.add(storefront);
    box(scene,0x593623,[3.85,.38,6.8],[dir*6.95,-.22,0]);
    const [angle,offsetX,offsetZ]=[
      [.08,0,0], [-.08,0,0], [0,0,0], [-.18,.12,-.28]
    ][index];
    const pivot=new T.Vector3(x,0,-4.8);
    storefront.rotation.y=angle;
    storefront.position.copy(pivot).sub(pivot.clone().applyEuler(storefront.rotation));
    storefront.position.x+=offsetX;
    storefront.position.z+=offsetZ;
    const facade=box(storefront,wall,[w,h,.38],[x,h/2-.42,-6.03]);
    facade.material=facade.material.clone();facade.material.map=facadeMap;
    facade.castShadow=true;
    box(storefront,dark,[w+.11,.12,1.69],[x,h-.36,-5.56]);
    const roofY=h-.275;
    if(index<2) {
      box(storefront,0x91725c,[w+.10,.12,.30],[x,1.80,-4.79]);
      box(storefront,0xc2a183,[w+.13,.055,.32],[x,1.885,-4.79]);
    }
    for(const side of [-1,1]) {
      box(storefront,trim,[.057,.14,1.61],[x+side*w*.49,roofY,-5.55]);
      box(storefront,trim,[w,.13,.057],[x,roofY,-5.55+side*.79]);
    }
    box(storefront,wall,[w*.58,.10,.56],[x-.12,roofY,-5.83]);
    for(const offset of [-.21,.21])
      box(storefront,dark,[.19,.095,.21],[x+offset*w,roofY+.072,-5.84]);
    const opening=[.54,.61,.53,.54][index];
    const upperFacade=index===0?.708:opening;
    for(const [start,fraction,depth] of [[0,opening,-5.826],[upperFacade,1-upperFacade,-5.016]]) {
      if(index===1)continue; // New restaurant has dimensional fittings, not the old technology atlas.
      const atlas=shopAtlas.clone();
      atlas.repeat.set(.248,fraction);atlas.offset.set(index*.25+.001,start);
      atlas.needsUpdate=true;
      const panel=new T.Mesh(new T.PlaneGeometry(w-.035,h*fraction),new T.MeshStandardMaterial({
        map:atlas,roughness:.83,emissive:0xffd7a4,emissiveMap:atlas,emissiveIntensity:.28
      }));
      panel.position.set(x,h*(start+fraction*.5)-.42,depth);
      storefront.add(panel);
    }
    const header=h*opening-.42;
    const paneWidth=(w-.19)/4;
    for(let bay=0;bay<4;bay++) {
      const px=x+(bay-1.5)*paneWidth;
      const pane=new T.Mesh(new T.PlaneGeometry(paneWidth-.046,header+.30),glazing);
      pane.position.set(px,(header-.34)*.5,-4.834);
      storefront.add(pane);
    }
    const interiorLight=new T.PointLight(0xffb064,1.55,2.4,2);
    interiorLight.position.set(x,header-.14,-5.09);
    if(index<2)interiorLight.userData.restaurantMinTier=2;
    storefront.add(interiorLight);
    box(storefront,0xc99960,[w-.09,.05,1.03],[x,-.39,-5.35]);
    box(storefront,wall,[w-.09,.055,.86],[x,header,-5.39]);
    for(const side of [-1,1])
      box(storefront,wall,[.08,h,1.15],[x+side*(w/2-.035),h/2-.42,-5.44]);
    const illuminated=new T.MeshStandardMaterial({color:0xffd6a1,emissive:0xffb85c,emissiveIntensity:1.55});
    for(const offset of [-.24,.24]) {
      const px=x+offset*w;
      shape(storefront,cylinder,dark,[.009,.17,.009],[px,header-.08,-5.33]);
      const lamp=ball(storefront,0xffc477,[.09,.046,.08],[px,header-.19,-5.33]);
      lamp.material=illuminated;
      if(index<2)lamp.userData.restaurantMinTier=2;
      if(index===1) {
        box(storefront,0x74432c,[.68,.38,.37],[px,-.18,-5.25]);
        box(storefront,0xd4ae75,[.73,.05,.43],[px,.035,-5.23]);
        for(let bowl=0;bowl<3;bowl++) {
          shape(storefront,new T.CylinderGeometry(1,.55,1,20),0xf6e3bd,[.075,.075,.075],[px+(bowl-1)*.17,.10,-5.20]);
          shape(storefront,cylinder,0xe6ba6f,[.064,.01,.064],[px+(bowl-1)*.17,.143,-5.20]);
        }
        for(const hook of [-.18,.18]) {
          shape(storefront,cylinder,0x534637,[.009,.28,.009],[px+hook,header-.18,-5.38]);
          ball(storefront,0xc46836,[.075,.10,.075],[px+hook,header-.36,-5.38]);
        }
      } else if(index===2) {
        shape(storefront,cylinder,0xb18b62,[.105,.21,.105],[px,-.25,-5.23]);
        for(let leaf=0;leaf<8;leaf++) {
          const angle=leaf*2.39996;
          const sprig=ball(storefront,leaf%2?0x879743:0x5d803a,[.034,.15,.026],
            [px+Math.sin(angle)*.07,-.055,-5.23+Math.cos(angle)*.05]);
          sprig.rotation.set(Math.sin(angle)*.57,angle,Math.cos(angle)*.63);
        }
      } else {
        box(storefront,0x784a2d,[.57,.35,.27],[px,-.18,-5.27]);
        for(let slat=0;slat<5;slat++)
          box(storefront,0xb47d4a,[.53,.022,.013],[px,-.293+slat*.052,-5.128]);
        box(storefront,0xc28849,[.61,.045,.31],[px,.016,-5.27]);
        box(storefront,0x573b2a,[.46,.017,.19],[px,.049,-5.25]);
        for(let item=0;item<5;item++) {
          const pastry=ball(storefront,index===0?0xe2a94d:0xba6c33,[.038,.038,.034],
            [px+(item-2)*.074,.081,-5.24+(item%2)*.049]);
          pastry.rotation.z=(item-2)*.17;
        }
        const display=new T.Mesh(new T.BoxGeometry(.47,.133,.20),glazing);
        display.position.set(px,.105,-5.25);
        storefront.add(display);
      }
    }
    for(const edge of [-1,1]){
      const pier=box(storefront,trim,[.094,h,.37],[x+edge*w*.481,h/2-.42,-4.81]);
      pier.castShadow=true;
      if(index<2)pier.userData.restaurantTeamTrim=true;
    }
    const cornice=box(storefront,trim,[w+.03,.085,.37],[x,h-.43,-4.81]);
    cornice.castShadow=true;
    if(index<2)cornice.userData.restaurantTeamTrim=true;
    box(storefront,0xb39b77,[w-.04,.07,.39],[x,-.36,-4.80]);
    const lampMaterial=new T.MeshStandardMaterial({color:0xffd19a,emissive:0xffad53,emissiveIntensity:1.4});
    const canopyY=.62;
    for(const offset of [-.33,.33]) {
      const lamp=ball(storefront,0xffcb86,[.066,.029,.055],[x+offset*w,canopyY,-4.82]);
      lamp.material=lampMaterial;
      if(index<2)lamp.userData.restaurantMinTier=2;
    }
    if(index===1) {
      box(storefront,0x613b29,[w-.02,.51,.10],[x,1.02,-4.75]);
      const title=sign('LANTERN NOODLES',w-.12,.33,false,{background:'#8a5c1f',font:'bold 62px Georgia'});
      title.position.set(x,1.06,-4.69);storefront.add(title);
      const sub=sign('FRESH BOWLS · BRIGHT IDEAS',w-.16,.18,false,{background:'#45291f',foreground:'#fff3cd',density:3,font:'bold 68px system-ui'});
      sub.position.set(x,.81,-4.688);storefront.add(sub);
    }
    if(index<2)restaurantViews.push(createRestaurantProgress(storefront,{team:index===0?'A':'B',x,width:w,header,sign,box,ball,cylinder,getStaticStaff,makeKitchenHand:()=>{const body=new T.Group();const rig=installRig(body,"SD",new T.Group());rig?.mixer.update(.4);return body;},world:wing}));
  }
  // Mixed strap leaves and red flower spikes echo the planting at the Perth quay.
  for(const [x,z] of [[6.45,shoreZ(6.45)+.46],[9.45,shoreZ(9.45)+.49]]) {
    box(scene,0xb28760,[1.15,.27,.68],[x,-.235,z]);
    box(scene,0x594b3a,[1.02,.045,.55],[x,-.08,z]);
    for(let clump=0;clump<5;clump++) {
      const rootX=x+(clump-2)*.205;
      const rootZ=z+Math.sin(clump*2.4)*.13;
      for(let leaf=0;leaf<8;leaf++) {
        const angle=leaf*2.39996+clump;
        const reach=.08+(leaf%3)*.03;
        const length=.15+(leaf%5)*.026;
        const blade=ball(scene,[0x637535,0x81963f,0xb1a64d][leaf%3],
          [.024,length,.016],[rootX+Math.cos(angle)*reach,length*.66-.07,rootZ+Math.sin(angle)*reach]);
        blade.rotation.set(Math.sin(angle)*.71,angle,Math.cos(angle)*.71);
      }
      const height=.22+(clump%3)*.055;
      shape(scene,cylinder,0x59633b,[.015,height+.09,.015],[rootX,height*.50-.065,rootZ]);
      for(let tip=0;tip<3;tip++) {
        const flower=ball(scene,[0xaa3e39,0xcd5038,0xe67b45][tip],
          [.053-tip*.008,.052,.044-tip*.006],[rootX,height+tip*.046,rootZ]);
        flower.rotation.z=(clump-2)*.1;
      }
    }
  }
  for(const x of [5.6,7.45,9.4]) {
    shape(scene,cylinder,dark,[.043,1.26,.043],[x,.23,shoreZ(x)+.20]);
    const lantern=box(scene,0xffc170,[.13,.18,.13],[x,.92,shoreZ(x)+.20]);
    lantern.material=new T.MeshStandardMaterial({color:0xffc170,emissive:0xffa23d,emissiveIntensity:1.35});
    box(scene,dark,[.17,.04,.17],[x,1.03,shoreZ(x)+.20]);
  }
  for(const [x,z] of [[-5.2,-3.4],[8.3,shoreZ(8.3)+.52]]){
    box(scene,stone,[.75,.26,.63],[x,-.24,z]);
    box(scene,0x70614a,[.65,.035,.54],[x,-.10,z]);
    for(let i=0;i<6;i++)ball(scene,i%2?0x527c54:0x7d955b,[.16,.23,.16],[x+(i%3-1)*.18,.04,z+(i<3?-.10:.10)]);
    shape(scene,cylinder,dark,[.04,1.19,.04],[x+.42,.23,z]);
    box(scene,0xf0c681,[.13,.15,.13],[x+.42,.88,z]);
    box(scene,dark,[.17,.055,.17],[x+.42,.98,z]);
  }
  const leafGeometry=new T.SphereGeometry(1,6,4);
  const leafMaterial=new T.MeshStandardMaterial({roughness:.84});
  const leafTransform=new T.Object3D();
  const leafColors=[0x536832,0x76813b,0x8e903b,0xb2a049].map(color=>new T.Color(color));
  // Keep the open quay and shop corner free of duplicate foreground crowns.
  const quayTrees=[
    {x:9.45,z:3.65,height:2.28,spread:.74,lean:.22},
    {x:9.55,z:shoreZ(9.55)+.68,height:1.88,spread:.63,lean:-.13},
  ];
  const canopyLeaves=new T.InstancedMesh(leafGeometry,leafMaterial,quayTrees.length*5*36);
  const bark=material(0x936c4c);
  let leafIndex=0;
  for(const {x,z,height,spread,lean} of quayTrees) {
    const tree=new T.Group();
    tree.position.set(x,-.34,z);
    scene.add(tree);
    shape(tree,cylinder,0xbca083,[.39,.08,.39],[0,.01,0]);
    shape(tree,cylinder,0x62503b,[.31,.025,.31],[0,.059,0]);
    const branch=(start,end,base,tip)=>{
      const vector=end.clone().sub(start);
      const wood=new T.Mesh(new T.CylinderGeometry(tip,base,vector.length(),8),bark);
      wood.position.copy(start).lerp(end,.5);
      wood.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vector.normalize());
      wood.castShadow=true;
      tree.add(wood);
    };
    const fork=new T.Vector3(lean*.4,height*.62,0);
    const crown=new T.Vector3(lean,height,-.05);
    branch(new T.Vector3(),fork,.115,.066);
    branch(fork,crown,.066,.021);
    for(let cluster=0;cluster<5;cluster++) {
      const bearing=cluster*2.39996;
      const reach=spread*(.38+cluster*.095);
      const tip=crown.clone().add(new T.Vector3(Math.cos(bearing)*reach,
        -.21+(cluster%3)*.12,Math.sin(bearing)*reach*.79));
      branch(fork.clone().lerp(crown,.15+cluster*.12),tip,.033,.009);
      for(let i=0;i<36;i++) {
        const angle=i*2.39996;
        const radius=Math.sqrt((i+.5)/36)*spread;
        leafTransform.position.set(x+tip.x+Math.cos(angle)*radius*.59,
          -.34+tip.y+Math.sin(i*1.73)*.22,z+tip.z+Math.sin(angle)*radius*.48);
        leafTransform.rotation.set(Math.sin(i)*.86,angle,Math.cos(i)*.78);
        leafTransform.scale.set(.05+(i%3)*.01,.11+(i%5)*.012,.018);
        leafTransform.updateMatrix();
        canopyLeaves.setMatrixAt(leafIndex,leafTransform.matrix);
        canopyLeaves.setColorAt(leafIndex++,leafColors[(i+cluster)%4]);
      }
    }
  }
  scene.add(canopyLeaves);
  for(const x of [-5.05,5.25]){
    for(const z of [2.7,3.0])box(scene,dark,[.035,.31,.035],[x,-.24,z]);
    for(let i=0;i<5;i++)box(scene,0x976640,[.09,.035,.67],[x+(i-2)*.085,-.062,2.85]);
    for(let i=0;i<3;i++)box(scene,0xaa794f,[.037,.055,.67],[x-.20,.03+i*.065,2.85]);
  }
  const entrance=new T.Group();
  entrance.position.z=2.12;
  scene.add(entrance);
  for(const [x,z] of [[-5.10,2.12],[4.75,2.12]]){
    const pier=box(entrance,stone,[.48,2.57,.57],[x,.87,z]);
    pier.material=pier.material.clone();pier.material.map=facadeMap;
    const sandstone=[0xbf885f,0xc9956c,0xd3a27b,0xb68158];
    box(entrance,0xb27a52,[.62,.24,.68],[x,-.23,z]);
    box(entrance,0xd7a57b,[.60,.085,.66],[x,-.075,z]);
    for(let course=0;course<10;course++) {
      const height=.035+course*.194;
      const seam=(course%2?.06:-.06);
      for(const side of [-1,1]) {
        const width=.233+side*seam;
        const centre=x+side*(.238-width*.5);
        const block=box(entrance,sandstone[(course+(side+1))%4],[width,.183,.062],[centre,height,z+.29]);
        block.receiveShadow=true;
      }
    }
    box(entrance,0xd6a27b,[.59,.079,.65],[x,1.90,z]);
    box(entrance,brass,[.57,.085,.61],[x,1.98,z]);
    box(entrance,dark,[.54,.12,.62],[x,2.10,z]);
  }
  for(const side of [-1,1]) {
    const x=side*5.05,z=2.62;
    shape(entrance,cylinder,0xac7653,[.24,.25,.24],[x,-.22,z]);
    shape(entrance,cylinder,0xc58c61,[.254,.044,.254],[x,-.09,z]);
    for(let i=0;i<15;i++) {
      const angle=i*2.39996;
      const length=.16+(i%4)*.036;
      const offset=.09+(i%4)*.033;
      const sprig=ball(entrance,[0x5a8138,0x829743,0xa5ac54][i%3],[.036,length,.05],
        [x+Math.cos(angle)*offset,.08+(i%4)*.038,z+Math.sin(angle)*offset]);
      sprig.rotation.set(Math.sin(angle)*.56,angle,Math.cos(angle)*.56);
      if(i%3===0) {
        const bloom=ball(entrance,0xcc533a,[.064,.032,.057],
          [x+Math.cos(angle)*offset,.23+(i%4)*.036,z+Math.sin(angle)*offset]);
        bloom.rotation.y=angle;
      }
    }
  }
  for(const side of [-1,1]) {
    const x=side<0?-5.09:4.74;
    const panel=box(entrance,0x496650,[.38,1.85,.075],[x,.69,2.43]);
    panel.castShadow=true;
    for(const rail of [-1,1])
      box(entrance,0x294938,[.043,1.86,.11],[x+rail*.185,.69,2.48]);
    for(const y of [-.12,1.48]){
      box(entrance,0x304e3c,[.40,.067,.11],[x,y,2.49]);
      box(entrance,0xbb914e,[.075,.11,.025],[x-side*.12,y+.05,2.559]);
    }
    for(let i=0;i<13;i++){
      const slat=box(entrance,i%2?0x68805d:0x526d51,[.32,.085,.082],[x,-.09+i*.12,2.49]);
      slat.rotation.x=-.30;
    }
    for(const y of [.12,1.37])box(entrance,brass,[.39,.045,.035],[x,y,2.54]);
  }
  // Juniper's broad canopy drapes over the shops, leaving the signs below it.
  const juniper=new T.Group();
  juniper.position.set(-9.1,-.36,-3.8);juniper.scale.set(.48,.62,.62);juniper.rotation.y=1.25;
  shape(juniper,cylinder,0xbc9876,[.44,.09,.44],[0,.025,0]);
  shape(juniper,cylinder,0x62503b,[.36,.025,.36],[0,.081,0]);
  scene.add(juniper);
  const boughs=[
    [.23,.10,[[0,0,0],[-.09,.96,.10],[.10,2.08,.04],[.36,2.88,.02]]],
    [.105,.023,[[.09,2.02,.04],[-.39,2.86,.02],[-1.14,3.58,.25],[-1.55,4.10,.47]]],
    [.10,.025,[[.27,2.65,.06],[.96,3.30,.26],[1.80,3.70,.44],[2.89,4.04,.66]]],
    [.085,.019,[[.37,2.84,.04],[.75,3.62,-.26],[1.79,4.40,-.36],[3.20,4.64,-.62]]],
    [.053,.014,[[1.48,3.56,.36],[2.34,3.86,1.12],[3.35,4.09,1.43]]],
    [.047,.014,[[1.79,4.39,-.36],[2.91,4.76,-.56],[4.15,4.69,-.98]]],
    [.058,.015,[[-.56,3.00,.08],[-.81,3.73,-.60],[-.93,4.30,-.87]]],
    [.046,.012,[[.93,3.30,.26],[1.13,3.73,1.00],[1.80,4.28,1.55]]],
    [.035,.010,[[2.45,3.93,.64],[3.45,4.33,.70],[4.40,4.30,.52]]],
  ];
  for(const [baseRadius,tipRadius,points] of boughs){
    const path=new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point)));
    const rings=20,sides=8;
    const woodGeometry=new T.TubeGeometry(path,rings,baseRadius,sides,false);
    const vertices=woodGeometry.getAttribute('position');
    const vertex=new T.Vector3();
    for(let ring=0;ring<=rings;ring++){
      const fraction=ring/rings;
      const center=path.getPointAt(fraction);
      const taper=T.MathUtils.lerp(1,tipRadius/baseRadius,fraction);
      for(let side=0;side<=sides;side++){
        const index=ring*(sides+1)+side;
        vertex.fromBufferAttribute(vertices,index).lerp(center,1-taper);
        vertices.setXYZ(index,vertex.x,vertex.y,vertex.z);
      }
    }
    woodGeometry.computeVertexNormals();
    const wood=new T.Mesh(woodGeometry,bark);
    wood.castShadow=true;
    juniper.add(wood);
  }
  const crowns=[
    [-1.55,4.05,.47,.73],[-.93,4.35,-.87,.79],[-.42,4.31,.40,.84],
    [.28,4.64,-.35,.90],[1.1,4.40,.38,.93],[1.8,4.29,1.52,.70],
    [2.40,4.18,.58,.85],[2.47,4.72,-.57,.89],[3.23,4.68,-.66,.85],
    [3.35,4.20,1.42,.71],[4.10,4.71,-.95,.73],[4.30,4.33,.50,.72],
  ];
  const leavesPerCrown=166;
  const foliage=new T.InstancedMesh(leafGeometry,leafMaterial,crowns.length*leavesPerCrown);
  const canopyColors=[0x536227,0x687830,0x899036,0xab9c3d,0xb7a44b]
    .map(color=>new T.Color(color));
  for(const [cluster,[x,y,z,spread]] of crowns.entries()){
    // Overlapping darker interiors keep the sunlit leaf groups from reading as beads.
    const mass=ball(juniper,0x666b2b,[spread*.70,.34,spread*.51],[x,y,z]);
    mass.castShadow=true;
    for(let i=0;i<leavesPerCrown;i++){
      const angle=i*2.39996+cluster*.73;
      const reach=Math.sqrt((i+.5)/leavesPerCrown)*spread;
      const height=Math.sin(i*1.73);
      leafTransform.position.set(x+Math.cos(angle)*reach,y+height*.31,z+Math.sin(angle)*reach*.67);
      leafTransform.rotation.set(Math.sin(i)*1.15,angle,Math.cos(i)*.81);
      leafTransform.scale.set(.062,.101+(i%5)*.016,.024);
      leafTransform.updateMatrix();
      const index=cluster*leavesPerCrown+i;
      const colorIndex=(i*7+cluster*3+(height>.20?2:0))%canopyColors.length;
      foliage.setMatrixAt(index,leafTransform.matrix);
      foliage.setColorAt(index,canopyColors[colorIndex]);
    }
  }
  foliage.castShadow=true;
  juniper.add(foliage);

  // Low strap leaves frame the board, with taller red stems on the planter's outer side.
  const bladeShape=new T.Shape();
  bladeShape.moveTo(-.10,0);
  bladeShape.quadraticCurveTo(-.22,.47,.10,.78);
  bladeShape.quadraticCurveTo(.29,.94,.46,1);
  bladeShape.quadraticCurveTo(.31,.79,.13,.52);
  bladeShape.quadraticCurveTo(.02,.27,.10,0);
  bladeShape.closePath();
  const bladeGeometry=new T.ShapeGeometry(bladeShape,6);
  const bedLeafMaterial=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.76});
  const bedLeafColors=[0x506c28,0x75812e,0x979736,0xb4a343].map(color=>new T.Color(color));
  const beds=[{x:-5.12,z:-2.36,length:1.53},{x:5.17,z:-2.36,length:1.89}];
  const bladesPerBed=104;
  const blades=new T.InstancedMesh(bladeGeometry,bedLeafMaterial,beds.length*bladesPerBed);
  for(const [bed,{x,z,length}] of beds.entries()){
    box(scene,0xc69268,[.98,.37,length],[x,-.16,z]);
    box(scene,0x59422d,[.80,.035,length-.18],[x,.032,z]);
    for(const edge of [-1,1]){
      box(scene,0xd9aa80,[.09,.07,length+.02],[x+edge*.45,.05,z]);
      box(scene,0xd9aa80,[.89,.07,.086],[x,.05,z+edge*(length/2-.033)]);
    }
    for(let i=0;i<bladesPerBed;i++){
      const clump=Math.floor(i/13);
      const angle=i*2.39996;
      const px=x+Math.sin(clump*3.08)*.25;
      const pz=z+((clump+.5)/8-.5)*(length-.19);
      const height=.22+(i%7)*.037;
      leafTransform.position.set(px,.055,pz);
      leafTransform.rotation.set(.04*Math.sin(i),angle,0,'YXZ');
      leafTransform.scale.set(.23+(i%4)*.035,height,1);
      leafTransform.updateMatrix();
      const index=bed*bladesPerBed+i;
      blades.setMatrixAt(index,leafTransform.matrix);
      blades.setColorAt(index,bedLeafColors[(i+clump)%4]);
    }
    for(let i=0;i<10;i++){
      const px=x+Math.sign(x)*(.08+Math.sin(i*2.4)*.21);
      const pz=z+((i+.5)/10-.5)*(length-.18);
      const height=.30+(i%5)*.052;
      shape(scene,cylinder,0x6e7837,[.013,height,.013],[px,.055+height*.5,pz]);
      for(let tier=0;tier<4;tier++){
        const width=.049-tier*.006;
        ball(scene,[0xa83b35,0xbd4937,0xd56040,0xe48850][tier],
          [width,.030,width],[px,height-.025+tier*.029,pz]);
      }
    }
  }
  blades.castShadow=true;
  scene.add(blades);
  for(let i=0;i<31;i++) {
    const phase=i*2.39996;
    // Keep the vine on the outer pier and turn the upper growth over the arch.
    const y=1.67+(i%13)*.105;
    const x=-5.31+Math.sin(phase)*.15+Math.max(0,y-2.31)*.42;
    const leaf=ball(entrance,[0x537239,0x7b873e,0x9f9944][i%3],[.09,.12,.044],[x,y,2.48]);
    leaf.rotation.z=Math.sin(phase)*.78;
    if(i%7===0)ball(entrance,0xc34b36,[.079,.062,.042],[x,y+.037,2.53]);
  }
  entranceSigns=new T.Group();
  entrance.add(entranceSigns);
  for(const side of [-1,1]) {
    const x=side<0?-5.10:4.75;
    box(entrance,0xcfa364,[.22,.28,.62],[x,2.18,2.12]);
    const signX=x-side*(side>0?-.23:1.81);
    const signY=side<0?2.76:2.61;
    const brace=new T.QuadraticBezierCurve3(new T.Vector3(x,2.12,2.19),
      new T.Vector3(x,signY+.55,2.21),new T.Vector3(signX,signY+.22,2.26));
    shape(entranceSigns,new T.TubeGeometry(brace,18,.037,8,false),brass,[1,1,1],[0,0,0]);
    box(entranceSigns,0x906339,[.034,.24,.031],[signX,signY+.15,2.26]);
    box(entranceSigns,0xd5a45d,[1.37,.37,.062],[signX,signY,2.29]);
    const plaque=sign(side<0?'CAREER EMPIRE':'CAREERS ARCHON',1.31,.31,true);
    plaque.position.set(signX,signY,2.325);
    entranceSigns.add(plaque);
  }
  traffic=[];
}
function buildCity() {
  const asphalt=0x414b51;
  for(const z of [-5.95,6.15]) {
    box(scene,asphalt,[29,.06,1.72],[0,-.50,z]);
    for(let x=-12;x<=12;x++)
      box(scene,0xf4cf80,[.47,.012,.035],[x,-.46,z]);
  }
  for(const x of [-6.15,6.15]) {
    box(scene,asphalt,[1.72,.06,12.1],[x,-.50,.05]);
    for(let z=-4;z<=4;z++)
      box(scene,0xf4cf80,[.035,.012,.47],[x,-.46,z]);
  }
  for(const x of [-4.75,0,4.75]) for(let stripe=0;stripe<6;stripe++)
    box(scene,0xf8f3de,[.68,.015,.115],[x,-.451,-6.66+stripe*.26]);
  for(const [x,z] of [[-4.8,-4.7],[4.8,-4.7],[-4.8,4.6],[4.8,4.6]]) {
    shape(scene,cylinder,0x8d7155,[.075,.64,.075],[x,-.09,z]);
    ball(scene,0x4c926c,[.37,.48,.36],[x,.40,z]);
    ball(scene,0x78ad69,[.29,.35,.31],[x-.12,.53,z+.08]);
  }
  for(const {x,w,h,color,name} of [
    {x:-4.6,w:2.3,h:1.75,color:0xdcc8a6,name:'CLINIC'},
    {x:-1.8,w:2.65,h:2.35,color:0x678e9d,name:'TECH STUDIO'},
    {x:1.4,w:2.7,h:1.65,color:0xdaab88,name:artReview?'JUNIPER’S KITCHEN':'EARLY LEARNING'},
  ]) {
    const facade=box(scene,color,[w,h,1.8],[x,h/2-.55,-8]);
    if(artReview) {
      facade.material=facade.material.clone();
      facade.material.map=facadeMap;
    }
    box(scene,0x4f6264,[w+.14,.12,1.94],[x,h-.48,-8]);
    box(scene,0x38545b,[.43,.80,.04],[x,-.13,-7.08]);
    for(const offset of [-.34,.34]) {
      box(scene,0x344e60,[.49,.48,.045],[x+offset*w,.18,-7.08]);
      box(scene,0xa1ced2,[.38,.35,.046],[x+offset*w,.18,-7.05]);
    }
    if(artReview) {
      for(let i=-4;i<=4;i++)box(scene,i%2?0xe2c191:0x89614e,[w/9,.08,.44],[x+i*w/9,.77,-6.92]);
      for(const offset of [-.43,.43])box(scene,0xf2ddbc,[.09,h,.11],[x+offset*w,h/2-.55,-7.03]);
    }
    const marker=sign(name,w*.83,.28);
    marker.position.set(x,h-.82,-7.05);scene.add(marker);
  }
  for(const [x,z,color] of [[4.75,-8.1,0xe7c29a],[7.95,-4.8,0xb6ccaa],[-8.05,-4.6,0xe3b4a0]]) {
    box(scene,color,[1.8,1.24,1.45],[x,.06,z]);
    const roof=shape(scene,new T.CylinderGeometry(0,1,1,4),0x8e5145,[1.42,.65,1.17],[x,.98,z]);
    roof.rotation.y=Math.PI/4;
    box(scene,0x658d9b,[.39,.37,.045],[x-.47,.09,z+.745]);
    box(scene,0x775644,[.34,.68,.045],[x+.31,-.20,z+.745]);
  }
  for(const x of [-7.9,7.9]) {
    box(scene,0x76837f,[2.25,.12,2],[x,-.51,-1.6]);
    for(let i=0;i<4;i++) box(scene,0xc09159,[1.35,.10,.20],[x,-.39+i*.10,-1.6]);
  }
  traffic=[
    {z:-6.33,direction:1,offset:0,color:0xc96355},
    {z:-5.60,direction:-1,offset:7,color:0x70a9bf},
    {z:6.48,direction:-1,offset:12,color:0xe5b34c},
    {z:5.78,direction:1,offset:18,color:0x8ba888},
  ].map(({z,direction,offset,color})=>{
    const car=new T.Group();scene.add(car);
    car.position.set(offset-10,-.43,z);car.rotation.y=direction===1?0:Math.PI;
    box(car,color,[.87,.17,.42],[0,.13,0]);
    box(car,0x294856,[.43,.18,.36],[-.08,.29,0]);
    box(car,color,[.39,.045,.37],[-.08,.39,0]);
    for(const x of [-.29,.29]) for(const side of [-1,1])
      ball(car,0x252b31,[.10,.10,.047],[x,.095,side*.218]);
    for(const z of [-.135,.135]) box(car,0xffedab,[.025,.06,.085],[.447,.16,z]);
    return {car,direction,offset};
  });
}
function buildPerthSky() {
  const sky=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,toneMapped:false,
    uniforms:{
      horizon:{value:new T.Color(0xfac3a7)},
      dusk:{value:new T.Color(0xc3a4df)},
      zenith:{value:new T.Color(0x6784e1)},
      cloudTint:{value:new T.Color(0xffadbb)}
    },
    vertexShader:`varying vec3 skyDirection;
      void main(){
        skyDirection=position;
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);
        gl_Position=clip.xyww;
      }`,
    fragmentShader:`varying vec3 skyDirection;
      uniform vec3 horizon,dusk,zenith,cloudTint;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 cell=floor(p),f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),
          mix(hash(cell+vec2(0,1)),hash(cell+vec2(1,1)),f.x),f.y);
      }
      void main(){
        vec3 direction=normalize(skyDirection);
        float height=direction.y;
        vec3 colour=mix(horizon,dusk,smoothstep(-.025,.18,height));
        colour=mix(colour,zenith,smoothstep(.10,.43,height));
        vec2 p=direction.xz/max(height+.24,.24)*vec2(2.6,3.6);
        float vapour=.62*noise(p)+.26*noise(p*2.13)+.12*noise(p*4.57);
        float cloud=smoothstep(.55,.76,vapour)*smoothstep(.005,.12,height)
          *(1.0-smoothstep(.26,.58,height));
        gl_FragColor=vec4(mix(colour,cloudTint,cloud*.68),1.0);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;
  sky.renderOrder=-2;
  scene.add(sky);
}
function create() {
  scene=new T.Scene();scene.background=new T.Color(perthScene?0xf0c7a6:0xc6dedf);scene.fog=new T.Fog(scene.background,perthScene?17:20,46);
  if(perthScene)buildPerthSky();
  camera=new T.PerspectiveCamera(44,1,.1,80);
  renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,shared?1.25:2));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=perthScene?1.18:1.32;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  sceneHost.prepend(renderer.domElement);
  const canvas=renderer.domElement;

  let drag=null;
  let dragged=false;
  const touches=new Map();
  let pinchDistance=null;
  canvas.style.touchAction='none';
  canvas.style.cursor='grab';
  const distance=()=>{const [a,b]=[...touches.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):null;};
  canvas.addEventListener('wheel',event=>{
    if(!open||motion)return;
    event.preventDefault();
    if(!shared){zoomBoard(Math.exp(T.MathUtils.clamp(event.deltaY,-150,150)*.003));return;}
    const input=boardWheelInput(event);
    if(input.type==='zoom')zoomBoard(input.factor);else lookBoard(input.dx,input.dy);
  },{passive:false});
  canvas.addEventListener('pointerdown',event=>{
    if(!open||motion||event.button!==0||(!shared&&!event.isPrimary))return;
    if(event.pointerType==='touch'&&shared){
      if(!touches.size)dragged=false;
      touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(touches.size>1){pinchDistance=distance();dragged=true;drag=null;canvas.setPointerCapture(event.pointerId);return;}
    }else dragged=false;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(!open||motion)return;
    if(touches.has(event.pointerId)){
      touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(touches.size>1){const next=distance();if(pinchDistance&&next>0)zoomBoard(pinchDistance/next);pinchDistance=next;dragged=true;return;}
    }
    if(drag?.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!dragged&&Math.hypot(dx,dy)<5)return;
    dragged=true;
    canvas.style.cursor='grabbing';
    if(shared&&!event.shiftKey&&!orbitMode)lookBoard(-dx,dy);
    else {
      boardLook=null;
      if(!boardOrbit){
        orbitTarget.set(0,shared ? currentView().aimY : 0,shared ? currentView().focusZ : 0);
        boardOrbit=new T.Spherical().setFromVector3(camera.position.clone().sub(orbitTarget));
      }
      boardOrbit.theta-=dx*.008;
      boardOrbit.phi=T.MathUtils.clamp(boardOrbit.phi-dy*.008,.035,angle==="eye"?1.55:1.49);
      if(shared)clampSeatOrbit(boardOrbit,Boolean(active));
    }
    drag.x=event.clientX;drag.y=event.clientY;
  });
  const endPointer=event=>{
    touches.delete(event.pointerId);pinchDistance=touches.size>1?distance():null;
    if(drag?.id===event.pointerId)drag=null;
    canvas.style.cursor='grab';
  };
  canvas.addEventListener('pointerup',endPointer);
  canvas.addEventListener('pointercancel',event=>{dragged=true;endPointer(event);});
  canvas.addEventListener('lostpointercapture',endPointer);
  canvas.addEventListener('click', event => {
    if(dragged){dragged=false;return;}
    if (!open || motion) return;
    if(upgradeShot){
      endUpgradeShot();
      return;
    }
    const bounds=renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX-bounds.left)/bounds.width*2-1,1-(event.clientY-bounds.top)/bounds.height*2);
    ray.setFromCamera(pointer,camera);
    const selectable=selectablePieces();
    const targets=destinations().filter(move=>move.target);
    const clickable=pieces.filter(piece=>selectable.includes(piece)||targets.some(move=>move.col===piece.col&&move.row===piece.row));
    const hit=ray.intersectObjects([...squares,...clickable.map(piece=>piece.root)],true)[0];
    if (!hit) return;
    let target=hit.object;
    while(target.parent&&target.parent!==scene)target=target.parent;
    const piece=selectable.find(item=>item.root===target);
    if (piece) {active=piece;updateControls();return;}
    const opponent=clickable.find(item=>item.root===target);
    if(opponent){walk(opponent.col,opponent.row);return;}
    const index=squares.indexOf(target);
    if (index>=0) {
      const col=index%8,row=Math.floor(index/8);
      if(destinations().some(move=>move.col===col&&move.row===row))walk(col,row);
      else inspectTerritory(sharedState?.tiles[col+','+row]);
    }
  });
  scene.add(new T.HemisphereLight(perthScene?0xc2deee:0xfff7db,0x69818a,perthScene?1.42:2.2));
  const sun=new T.DirectionalLight(perthScene?0xffc486:0xffecd0,perthScene?2.65:2.3);
  sun.position.set(-5,perthScene?4.4:9,4);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});
  sun.shadow.normalBias=.025;
  if(perthScene&&!shared)sun.shadow.mapSize.set(2048,2048);
  scene.add(sun);
  if(!perthScene)box(scene,0xb7a78e,[48,.25,48],[0,-.69,0]);
  box(scene,0xc4b7a3,[10.6,.15,11],[0,-.51,0]);
  if(perthScene) {
    plazaMap=masonryMap('stone');
    facadeMap=masonryMap('brick');
  }
  if(perthScene) {
    const firstEnvironmentObject=scene.children.length;
    buildWaterfront();
    // Set the promenade surface just below the selectable square faces.
    for(const object of scene.children.slice(firstEnvironmentObject))object.position.y+=.337;
    box(scene,0x574837,[8,.10,8],[0,-.095,0]);
    for(const side of [-1,1]) {
      box(scene,0xa76548,[.20,.035,8.40],[side*4.10,-.024,0]);
      box(scene,0xa76548,[8,.035,.20],[0,-.024,side*4.10]);
    }
  } else {
    buildCity();
    box(scene,0x544d40,[8.55,.42,8.55],[0,-.27,0]);
  }
  squares=[];
  for(let row=0;row<8;row++) for(let col=0;col<8;col++) {
    const tile=box(scene,(row+col)%2?0x8f9d93:0xd9c49e,[.98,.11,.98],[col-3.5,-.055,row-3.5]);
    tile.material=tileMaterial((row+col)%2?0x8f9d93:0xd9c49e);
    tile.receiveShadow=true;
    squares.push(tile);
    box(scene,0xf0ddbb,[.76,.008,.018],[col-3.5,.006,row-3.86]);
  }
  if(!perthScene)for(const x of [-4.35,4.35])
    box(scene,0x878d87,[.18,.17,8.7],[x,-.20,0]);
  gates=buildPlazaDoors({Group:T.Group,scene,box,sign,wide:perthScene});
  if(perthScene) {
    new T.TextureLoader().load(new URL('./art/rivalry-gate.jpg',import.meta.url).href,texture=>{
      texture.colorSpace=T.SRGBColorSpace;
      const material=new T.MeshBasicMaterial({map:texture,toneMapped:false});
      gates.forEach((leaf,index)=>{
        const {width,height}=gateLayout;
        const geometry=new T.PlaneGeometry(width,height);
        const uv=geometry.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setX(i,(index+uv.getX(i))/2);
        const panel=new T.Mesh(geometry,material);
        panel.position.set((index===0?1:-1)*width/2,height/2,.23);
        leaf.add(panel);
      });
    });
  }
  pieces=(sharedState?.pieces??startingPieces()).map(boardPiece);
  let lastWidth=0,lastHeight=0;
  new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=sceneHost;
    if(!w||!h||(w===lastWidth&&h===lastHeight))return;
    lastWidth=w;lastHeight=h;
    renderer.setSize(w,h);camera.aspect=w/h;camera.zoom=shared?Math.min(boardZoom(camera.aspect),camera.aspect*.49,.86):Math.min(1,camera.aspect/1.12);camera.updateProjectionMatrix();
  }).observe(sceneHost);
}
function reset() {
  boardOrbit=null;boardLook=null;orbitMode=false;
  cancelAnimationFrame(frame);
  open=false;opening=null;motion=null;active=null;artTile=null;artView='board';
  el('art-stage').hidden=true;
  if(shared) {
    camera.position.set(boardView.x,boardView.y,boardView.z);
    cameraFocus.set(0,.75,-2.2);
  } else {
    camera.position.set(0,2.6,9.1);
    cameraFocus.set(0,1.1,3.55);
  }
  const seeds=sharedState?.pieces??startingPieces();
  if(shared && sharedState)syncSidelines(seeds);
  for(const piece of pieces) {
    const seed=seeds.find(item=>item.id===piece.id);
    piece.root.visible=!!seed;
    if(!seed)continue;
    piece.col=seed.col;piece.row=seed.row;
    piece.root.position.set(piece.col-3.5,.025,piece.row-3.5);
    piece.body.rotation.y=piece.team==='A'?Math.PI:0;
    pose(piece,0);
  }
  gateIntro.pause();
  gateSoundButton.hidden=!perthScene||shopPreview;
  posePlazaDoors(gates,0);
  controls.replaceChildren();controls.hidden=true;
  el('unlock').hidden=false;el('unlock').disabled=false;el('unlock').textContent='Open the market gates';el('roster').hidden=true;
  status.textContent=shared?'Select on the board or use Board tools.':'Unlock the Market Arcade shutters.';
  if(shared) {
    el('board-tools').hidden=true;
    updateControls();
  }
  for(const restaurant of restaurantViews)restaurant.sync(sharedState?.tiles??{});
  frame=requestAnimationFrame(draw);
}
function pose(piece,swing) {
  if(piece.staticStaff)return;
  for(const limb of piece.limbs) {
    limb.leg.rotation.x=swing*limb.side;
    limb.arm.rotation.x=-swing*limb.side*.65;
  }
}
function button(parent,label,action) {
  const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);
  return b;
}
function select(code) {
  if(motion)return;
  active=pieces.find(piece=>piece.team==='A'&&piece.code===code);
  updateControls();
}
function selectablePieces() {
  if(shared) {
    if(sharedState?.phase!=='board'||sharedState.role!==sharedState.turn)return [];
    return pieces.filter(piece=>piece.team===sharedState.role&&piece.root.visible);
  }
  return pieces.filter(piece=>piece.team==='A'&&['CP','NS'].includes(piece.code));
}
function destinations() {
  return active&&selectablePieces().includes(active)?
    legalMoves(active,sharedState?.pieces??pieces,sharedState?.tiles).filter(move=>shared||!move.target):[];
}
function territoryTexture(holder,effect) {
  const key=holder+effect;
  const motif=motifKeys.indexOf(effect);
  if(motif>=0){
    if(!territoryTextures.has(key)){
      const svg=artwork(motif,holder==='B').replace('<svg ','<svg width="256" height="256" ');
      const texture=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
      texture.colorSpace=T.SRGBColorSpace;
      territoryTextures.set(key,texture);
    }
    return territoryTextures.get(key);
  }
  if(territoryTextures.has(key))return territoryTextures.get(key);
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=holder==='A'?'#2acdb4':'#efaa42';
  ctx.strokeStyle='#18323b';ctx.lineWidth=8;
  ctx.beginPath();ctx.arc(64,64,54,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.lineWidth=10;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.stroke(new Path2D(territoryEffects[effect].icon));
  const texture=new T.CanvasTexture(canvas);
  territoryTextures.set(key,texture);
  return texture;
}
const foilTime={value:0};
function foilMaterial(){
  const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.foilTime=foilTime;
    shader.vertexShader='varying vec2 foilUv;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfoilUv=uv;');
    shader.fragmentShader='uniform float foilTime; varying vec2 foilUv;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float offset=foilUv.x*.75+foilUv.y*.45-mod(foilTime*.36,2.7)+.35;
      float stripe=exp(-offset*offset*94.);
      vec3 prism=.55+.45*cos(offset*18.+vec3(0.,2.1,4.2));
      diffuseColor.rgb+=stripe*prism*.32;`);
  };
  return material;
}
function syncTerritoryBadges() {
  const tiles=sharedState?.tiles??(artTile?{[artTile.col+','+artTile.row]:artTile}:{});
  for(const [key,badge] of territoryBadges) {
    if(tiles[key]?.effect)continue;
    scene.remove(badge);
    badge.geometry.dispose();badge.material.dispose();
    territoryBadges.delete(key);
  }
  for(const [key,tile] of Object.entries(tiles)) {
    if(!tile.effect)continue;
    let badge=territoryBadges.get(key);
    if(!badge) {
      badge=new T.Mesh(new T.PlaneGeometry(1,1),foilMaterial());
      badge.rotation.x=-Math.PI/2;
      badge.userData.claimedAt=performance.now();

      badge.position.set(tile.col-3.5,.025,tile.row-3.5);
      scene.add(badge);
      territoryBadges.set(key,badge);
    }
    const claim=tile.holder+':'+tile.effect;
    if(badge.userData.claim!==claim)badge.userData.claimedAt=performance.now();
    badge.userData.claim=claim;
    badge.material.map=territoryTexture(tile.holder,tile.effect);
    badge.material.needsUpdate=true;
  }
}
function inspectTerritory(tile) {
  if(!tile?.effect)return;
  const effect=territoryEffects[tile.effect];
  status.textContent=squareName(tile.col,tile.row)+' · Player '+tile.holder+' · '+effect.name+'. '+effect.description.replaceAll('your','the owner’s');
}
// Reuse a small pool of markers above the mosaic surface.
const moveMarkers=[];
const moveRing=new T.RingGeometry(.135,.205,32);
const challengeRing=new T.RingGeometry(.405,.47,4,1,Math.PI/4);
const moveInk=new T.MeshBasicMaterial({color:0x083d3b});
const challengeInk=new T.MeshBasicMaterial({color:0xffed9b});
function showDestinations(moves){
  for(const marker of moveMarkers)marker.visible=false;
  moves.forEach(({col,row,target},index)=>{
    let marker=moveMarkers[index];
    if(!marker){
      marker=new T.Mesh(moveRing,moveInk);
      marker.rotation.x=-Math.PI/2;
      scene.add(marker);
      moveMarkers.push(marker);
    }
    marker.geometry=target?challengeRing:moveRing;
    marker.material=target?challengeInk:moveInk;
    marker.position.set(col-3.5,.055,row-3.5);
    marker.visible=true;
  });
}
function updateControls() {
  const focused=document.activeElement;
  const focusLabel=(controls.contains(focused)||cameraRail.contains(focused))
    ? focused.getAttribute('aria-label')||focused.textContent : null;
  controls.replaceChildren();cameraRail.replaceChildren();
  const selector=document.querySelector('.board-footer select[aria-label="Camera angle"]');
  criticSwitch.hidden=sharedState?.role!=='Judge'||!open;
  for(const b of criticSwitch.children){
    const selected=angle==='auto'&&Number(b.dataset.side)===criticSide&&!boardOrbit&&!boardLook;
    b.setAttribute('aria-pressed',String(selected));b.disabled=!!motion;
    b.style.background=selected?'#ffdc93':'#24464c';b.style.color=selected?'#122c31':'#fff';
  }
  if(selector){selector.options[0].textContent=sharedState?.role==='Judge'?'Critic view':'Auto view';selector.value=angle;selector.disabled=!!motion||!open;}
  syncTerritoryBadges();
  const cameraControls=shared?cameraRail:controls;
  for(const [label,glyph,action] of [
    ...(shared?[
      ['Low wide view','👁',()=>{angle='eye';boardOrbit=null;boardLook=null;orbitMode=false;snapView=true;updateControls();}],
      ['Tilt up towards skyline','↑',()=>lookBoard(0,-48)],
      ['Tilt down towards board','↓',()=>lookBoard(0,48)],
      ['Look left','←',()=>lookBoard(48,0)],
      ['Look right','→',()=>lookBoard(-48,0)]
    ]:[]),
    ['Zoom in','+',()=>zoomBoard(.78)],
    ['Zoom out','−',()=>zoomBoard(1/.78)],
    ['Reset board view','↺',()=>{angle='auto';criticSide=-1;snapView=true;boardOrbit=null;boardLook=null;orbitMode=false;active=null;artView='board';updateControls();}]
  ]) {
    const control=button(cameraControls,shared?glyph:label,action);
    control.setAttribute('aria-label',label);control.title=label;control.disabled=!!motion;
  }
  const moves=destinations();
  if(shared) {
    showDestinations(moves);
    const look=button(controls,'Orbit board',()=>{if(motion)return;orbitMode=!orbitMode;updateControls();});
    look.setAttribute('aria-pressed',String(orbitMode));look.setAttribute('aria-label','Orbit board');look.title='Toggle orbit mode. Arrow keys look around. Escape returns to free look.';look.disabled=!!motion;
    look.onkeydown=event=>{const keys={ArrowLeft:[32,0],ArrowRight:[-32,0],ArrowUp:[0,-32],ArrowDown:[0,32]};if(keys[event.key]){event.preventDefault();lookBoard(...keys[event.key]);}else if(event.key==='Escape'){event.preventDefault();orbitMode=false;updateControls();}};
    const hint=document.createElement('p');hint.textContent='Click and drag up to see the skyline, down to see the board. Shift+drag to orbit. Pinch, Ctrl/Cmd+scroll or +/− zoom. Reset recentres.';hint.style.margin='4px 0';controls.append(hint);
    const options=selectablePieces();
    if(options.length) {
      const picker=document.createElement('select');
      picker.setAttribute('aria-label','Select a playing piece');
      picker.add(new Option('Select a playing piece',''));
      for(const piece of options)picker.add(new Option(labels[piece.code]+' · '+squareName(piece.col,piece.row),piece.id));
      picker.value=active?.id??'';
      picker.disabled=!!motion;
      picker.onchange=()=>{active=options.find(item=>item.id===picker.value);updateControls();};
      controls.append(picker);
    }
  } else {
    button(controls,'Select Cook',()=>select('CP')).disabled=!!motion;
    button(controls,'Select Waiter',()=>select('NS')).disabled=!!motion;
    button(controls,'Replay gate',reset);
    if(artReview) {
      button(controls,artView==='entrance'?'Overhead shot':'Arcade entrance view',()=>{
        boardOrbit=null;artView=artView==='entrance'?'board':'entrance';updateControls();
      });
      button(controls,artView==='bridge'?'Back to board':'Bridge from above',()=>{
        boardOrbit=null;artView=artView==='bridge'?'board':'bridge';updateControls();
      }).disabled=!!motion;
      button(controls,'Preview duel transition',()=>showArtStage('duel'));
    }
  }
  const territories=Object.values(sharedState?.tiles??{}).filter(tile=>tile.effect);
  if(territories.length) {
    const picker=document.createElement('select');
    picker.setAttribute('aria-label','Inspect territory');
    picker.add(new Option('Inspect territory',''));
    for(const tile of territories) {
      const name=squareName(tile.col,tile.row);
      picker.add(new Option(name+' · '+territoryEffects[tile.effect].name,name));
    }
    picker.onchange=()=>inspectTerritory(territories.find(tile=>squareName(tile.col,tile.row)===picker.value));
    controls.append(picker);
  }
  for(const {col,row,target} of moves)
    button(controls,(target?'Challenge ':'Walk to ')+squareName(col,row),()=>walk(col,row)).disabled=!!motion;
  if(focusLabel) {
    const replacement=[...controls.querySelectorAll('button:not(:disabled), select:not(:disabled)'),...cameraRail.querySelectorAll('button:not(:disabled)')]
      .find(control=>(control.getAttribute('aria-label')||control.textContent)===focusLabel);
    (replacement ?? (shared ? el('board-tools').querySelector('summary') : null))?.focus({preventScroll:true});
  }
  for(const [i,tile] of squares.entries()) {
    const col=i%8,row=Math.floor(i/8);
    const move=moves.find(item=>item.col===col&&item.row===row);
    const owner=sharedState?.tiles[col+','+row]?.holder??(artTile?.col===col&&artTile.row===row?artTile.holder:null);
    const contested=['writing','review'].includes(sharedState?.phase)&&sharedState?.clash?.col===col&&sharedState.clash.row===row;
    const color=move?(move.target?0xef9c48:0x52dfba):contested?0xdd9a58:owner?(owner==='A'?0x35ae98:0xd8a34d):(row+col)%2?0x8f9d93:0xd9c49e;
    tile.material=tileMaterial(color);
  }
}
function walk(col,row) {
  if(motion||!destinations().some(move=>move.col===col&&move.row===row))return;
  if(shared) {
    parent.postMessage({type:'city-move',piece:active.id,col,row,round:sharedState.round},location.origin);
    return;
  }
  active.body.rotation.y=Math.atan2(col-active.col,row-active.row);
  artView='board';
  motion={start:performance.now(),piece:active,col,row};
  status.textContent=labels[active.code]+' is moving.';
  updateControls();
}
function showArtStage(step) {
  const panel=el('art-stage');
  panel.hidden=false;
  panel.replaceChildren();
  const headings={duel:'Initiative duel',reveal:'Both answers revealed',verdict:'Student adjudicator · Teal wins',territory:'Choose the territory effect',result:'Access Route installed'};
  const heading=document.createElement('h2');heading.textContent=headings[step];panel.append(heading);
  const line=document.createElement('p');
  line.textContent={
    duel:'Preview with fictional answers. The Market stall is nearly out of packaging. What would you do before the rush, and why?',
    reveal:'Marking note: look for action before the shortage, an appropriate check and an explanation of how service improves.',
    verdict:'The first response explains how checking supplies before the rush prevents delays.',
    territory:'The winner chooses a permanent rule for the contested square.',
    result:'Teal now owns B3. A piece starting here may also slide like the Crown.',
  }[step];
  panel.append(line);
  if(step==='reveal') {
    const responses=document.createElement('div');responses.className='art-answers';
    for(const answer of ['Teal · Check spare stock with Mara and flag the shortage before orders arrive.','Amber · Help a colleague pack orders when the queue gets busy.']) {
      const item=document.createElement('p');item.textContent=answer;responses.append(item);
    }
    panel.append(responses);
  }
  const next={duel:['Reveal fictional answers','reveal'],reveal:['Show adjudicator verdict','verdict'],verdict:['Show territory card','territory']}[step];
  if(next)button(panel,next[0],()=>showArtStage(next[1]));
  if(step==='territory')button(panel,'Confirm Access Route',()=>{
    artTile={col:1,row:5,holder:'A',effect:'route'};
    updateControls();showArtStage('result');
  });
}
document.addEventListener('visibilitychange',()=>{
 if(!shared||!renderer)return;
 cancelAnimationFrame(frame);
 if(!document.hidden){lastFrame=0;frame=requestAnimationFrame(draw);}
});
let firstBoardFrame=true;
let activeUntil=0;
let nextShadowUpdate=0;
function wakeBoard(){
  activeUntil=performance.now()+900;
}
if(shared){
  for(const event of ['pointerdown','wheel','keydown','resize','focus']){
    window.addEventListener(event,wakeBoard,{passive:true});
  }
  window.addEventListener('pointermove',event=>{
    if(event.buttons)wakeBoard();
  },{passive:true});
}
function draw(now) {
  if(shared&&document.hidden)return;
  if(shared){
    const moving=motion||upgradeShot||opening!==null||finale?.visible;
    const busy=moving||firstBoardFrame||now<activeUntil;
    const interval=busy?32:sharedState?.phase==='board'?64:250;
    if(now-lastFrame<interval){
      frame=requestAnimationFrame(draw);
      return;
    }
    // Keep shadows in step with moves, reuse the depth map between idle updates.
    renderer.shadowMap.autoUpdate=false;
    if(moving||firstBoardFrame||now>=nextShadowUpdate){
      renderer.shadowMap.needsUpdate=true;
      nextShadowUpdate=now+250;
    }
  }
  const dt=Math.min(shared ? .1 : .05,Math.max(0,(now-lastFrame)/1000));
  lastFrame=now;
  if(!reduce)for(const piece of pieces)animateRig(piece,motion?.piece===piece,dt);
  let reveal=open?1:0;
  if(opening!==null) {
    reveal=reduce?1:Math.min(1,(now-opening)/1950);
    if(reveal===1) {
      open=true;opening=null;controls.hidden=false;el('roster').hidden=shared;
      if(shared){angle='auto';boardLook=null;boardOrbit=null;orbitMode=false;snapView=true;el('board-tools').hidden=false;}
      status.textContent=shared?'Shared city board ready.':'Choose a piece to see its legal moves.';
      updateControls();
    }
  }
  const eased=reveal*reveal*(3-2*reveal);
  posePlazaDoors(gates,eased);
  if(motion) {
    const {start,piece,col,row}=motion;
    const t=reduce?1:Math.min(1,(now-start)/(artReview?1600:760));
    const height=piece.staticStaff?staffLandingHeight(t,reduce):.025+Math.sin(t*Math.PI*4)**2*.025;
    piece.root.position.set(T.MathUtils.lerp(piece.col,col,t)-3.5,height,T.MathUtils.lerp(piece.row,row,t)-3.5);
    pose(piece,Math.sin(t*Math.PI*4)*.62);
    if(t===1) {
      piece.col=col;piece.row=row;pose(piece,0);motion=null;
      status.textContent=labels[piece.code]+' reached '+String.fromCharCode(65+col)+(8-row)+'.';
      const tile=sharedState?.tiles[col+','+row];
      if(tile?.effect)inspectTerritory(tile);
      updateControls();
    }
  }
  if(shopPreview){
    frameRestaurant(camera,previewTeam,previewLevel,1);
    cameraGoal.copy(camera.position);
    camera.getWorldDirection(focusGoal).add(camera.position);
  } else if(shared&&motion){
    cameraGoal.copy(camera.position);focusGoal.copy(cameraFocus);
  } else if(artReview&&open&&artView==='bridge'&&!boardOrbit&&!motion){
    cameraGoal.set(26.0,29.0,-8.0);
    focusGoal.set(9.2,0,-12.8);
  } else if(artReview&&open&&artView==='entrance'&&!boardOrbit&&!motion) {
    const narrow=Math.max(0,2.25-camera.aspect);
    cameraGoal.set(-.28,2.85,9.9+Math.max(1,narrow*4.65));
    focusGoal.set(.47,.85,-2.85);
  } else if(open&&boardOrbit&&!motion) {
    cameraGoal.setFromSpherical(boardOrbit).add(orbitTarget);
    focusGoal.copy(orbitTarget);
  } else if(open&&perthScene) {
    const view=shared?currentView():artBoardView;
    cameraGoal.set(view.x,view.y,view.z);
    focusGoal.set(0,shared?(view.aimY??.75):.20,shared?view.focusZ:0);
  } else if(!reduce&&motion) {
    const {x,z}=motion.piece.root.position;
    cameraGoal.set(x+1.6,1.68,z+2.6);
    focusGoal.set(x-.12,.72,z-.28);
  } else {
    const {centre,depth,width,height,thickness}=gateLayout;
    // Crop into the closed leaves so the city is revealed only as they open.
    const halfFrustum=Math.tan(T.MathUtils.degToRad(camera.fov/2))/camera.zoom;
    const distance=(perthScene?1.04*Math.max(height/2,width/camera.aspect):.94*Math.min(height/2,width/camera.aspect))/halfFrustum;
    const travel=perthScene?T.MathUtils.smoothstep(reveal,.23,1):eased;
    const lerp=(start,end)=>T.MathUtils.lerp(start,end,travel);
    cameraGoal.set(lerp(centre,shared?boardView.x:perthScene?4.4:2.65),
      lerp(height/2,shared?boardView.y:perthScene?15.3:11.4),
      lerp(depth+(perthScene?.23:thickness/2)+distance,shared?boardView.z:perthScene?4.8:9.65));
    focusGoal.set(lerp(centre,0),lerp(height/2,shared?.75:.20),lerp(depth,shared?-2.2:0));
  }
  const blend=snapView||reduce||!open||motion||boardOrbit?1:.18;
  snapView=false;
  camera.position.lerp(cameraGoal,blend);
  if(shared&&boardLook&&open&&!motion){const aim=boardAim(camera.position,boardLook);focusGoal.set(aim.x,aim.y,aim.z);}
  cameraFocus.lerp(focusGoal,shared&&boardLook&&!motion?1:blend);
  camera.lookAt(cameraFocus);
  if(artReview)scene.fog.near=artView==='bridge'?46:17;
  if(artReview)scene.fog.far=artView==='bridge'?78:46;
  const onSide=open&&criticWide()&&!boardOrbit&&!boardLook&&!upgradeShot;
  if(waterMaterial)waterMaterial.uniforms.wideCritic.value=onSide?(criticSide<0?1:2):0;
  if(perthBank)perthBank.visible=!onSide;
  if(southBank)southBank.visible=!onSide;

  for(const label of marketNames){
    const dir=Math.sign(label.position.x);
    label.position.z=onSide?(dir===criticSide?-3.15:2.85):0;
    label.position.y=onSide?2.16:2.60;
    label.scale.setScalar(onSide?1.18:1);
    label.visible=open&&!upgradeShot&&!boardOrbit&&!boardLook;
    label.quaternion.copy(camera.quaternion);
  }
  if(entranceSigns){entranceSigns.parent.visible=!shared||!open;entranceSigns.visible=camera.position.y<4;}
  if(finale?.visible&&!reduce) {
    const elapsed=(now-finaleStart)/1000;
    finale.visible=elapsed<3.2;
    for(const [i,chip] of finale.children.entries()) {
      const angle=i*2.39996;
      const spread=elapsed*(.8+i%5*.24);
      chip.position.set(Math.cos(angle)*spread,Math.max(-.5,.35+elapsed*(2.3+i%4*.34)-elapsed*elapsed*1.05),Math.sin(angle)*spread);
      chip.rotation.set(elapsed*3+i,elapsed*2,elapsed*4);
    }
  }
  foilTime.value=reduce?2:now*.001;
  for(const badge of territoryBadges.values()){
    if(badge.userData.claimedAt===undefined)continue;
    const progress=reduce?1:Math.min(1,(now-badge.userData.claimedAt)/850);
    const ease=1-(1-progress)**3;
    badge.scale.setScalar(.32+.68*ease);
    badge.rotation.z=(1-ease)*.45;
    badge.position.y=.025+.13*Math.sin(progress*Math.PI);
    if(progress===1)delete badge.userData.claimedAt;
  }
  for(const restaurant of restaurantViews)restaurant.update(dt,{time:now*.001,reducedMotion:reduce});
  if(waterMaterial&&!reduce)waterMaterial.uniforms.time.value=now*.001;
  if(!reduce) for(const {car,direction,offset} of traffic)
    car.position.x=direction*((now*.0009+offset)%24-12);
  if(shopPreview){
    if(serviceBoardView){camera.position.set(boardView.x,boardView.y,boardView.z);camera.lookAt(0,.75,-2.2);}
    else frameRestaurant(camera,previewTeam,previewLevel,1);
  }
  if(!renderUpgradeShot(now))renderer.render(scene,camera);
  if(firstBoardFrame&&(!shared||!restoringView)){
    firstBoardFrame=false;
    document.getElementById('board-loading')?.remove();
  }
  frame=requestAnimationFrame(draw);
}
function menu(arcade=false) {
  cancelAnimationFrame(frame);
  sceneHost.hidden=true;controls.hidden=true;el('roster').hidden=true;
  el('back').hidden=!arcade;
  el('heading').textContent=arcade?'Arcade Games':'The Market';
  el('menu').replaceChildren();
  status.textContent='';
  if(arcade)button(el('menu'),'Archon Engine',launch);
  else {
    button(el('menu'),'Explore the Market',()=>{status.textContent='For this preview, choose Arcade Games to reach the Archon site.';});
    el('menu').append(' ');
    button(el('menu'),'Arcade Games',()=>menu(true));
  }
}
let preparedArt,beginBoard;
async function launch() {
  el('menu').replaceChildren();sceneHost.hidden=false;
  el('heading').textContent='Careers Archon · Noodle Rivalry';
  el('back').hidden=false;
  try {
    if(perthScene&&(preparedArt||!rigAssets.size)) {
      status.textContent='Loading both restaurant teams…';
      const label=restoringView?null:document.querySelector('#board-loading span');
      if(label)label.textContent='Getting both teams ready…';
      await (preparedArt??Promise.all([loadArt(),loadMarketStaff()]));
      if(label)label.textContent='Setting up the board…';
      if(shared&&!document.hidden)await new Promise(resolve=>setTimeout(resolve,0));
    }
    if(!renderer)create();reset();
    if(shared&&sharedState&&sharedState.phase!=='lobby')openMarketGates();
    if(shopPreview){
      open=true;el("unlock").hidden=true;el("motion-help").hidden=true;status.textContent="";
      for(const piece of pieces)piece.root.visible=false;
      for(const restaurant of restaurantViews)restaurant.sync(sampleTiles(previewTeam,previewLevel));
      {
        const toolbar=el('menu');
        const labels=['Cart','Pop-up stall','Noodle van','Noodle bar','Market favourite'];
        const title=restaurants[previewTeam?'B':'A'].name;
        const chooser=document.createElement('select');
        chooser.setAttribute('aria-label','Restaurant phase');
        labels.forEach((label,i)=>chooser.add(new Option('Phase '+i+' · '+label,i)));
        chooser.value=String(previewLevel);toolbar.append(chooser);
        const replay=document.createElement('button');replay.textContent='Replay upgrade';toolbar.append(replay);
        replay.onclick=()=>restaurantViews[previewTeam].replayService();
        const refresh=()=>{
          el('heading').textContent=title+' · '+labels[previewLevel];
          replay.disabled=previewLevel===0;
        };
        chooser.onchange=()=>{
          previewLevel=Number(chooser.value);
          for(const restaurant of restaurantViews)restaurant.sync(sampleTiles(previewTeam,previewLevel));
          refresh();
        };
        refresh();
        const toggle=document.createElement('button');toggle.textContent='Board view';toolbar.append(toggle);
        toggle.onclick=()=>{serviceBoardView=!serviceBoardView;toggle.textContent=serviceBoardView?'Service close-up':'Board view';for(const piece of pieces)piece.root.visible=serviceBoardView;};
      }
    }
  }
  catch(err){el('unlock').hidden=true;status.textContent='Board unavailable. Reload and resume your saved game.';
    const cover=document.getElementById('board-loading');
    if(cover&&shared){const retry=document.createElement('button');retry.textContent='Board unavailable · Retry';retry.onclick=()=>location.reload();cover.style.pointerEvents='auto';cover.replaceChildren(retry);cover.hidden=false;}
  }
}
// The room supplies the active roster. Rebuild the sideline from that roster
// so reconnecting, a support-hub return, and a new round all show the same pieces.
// A staff member has one model for the lifetime of this board.
const staffPool=new Map();
function boardPiece(seed){
  if(!shared)return figure(seed);
  let token=staffPool.get(seed.id);
  if(!token){token=figure(seed);staffPool.set(seed.id,token);}
  token.col=seed.col;token.row=seed.row;
  token.root.visible=true;
  token.root.position.set(seed.col-3.5,.025,seed.row-3.5);
  token.body.rotation.y=seed.team==='A'?Math.PI:0;
  pose(token,0);
  return token;
}
function syncSidelines(roster){
  const present=new Set(roster.map(p=>p.id));
  if(motion&&!present.has(motion.piece.id))motion=null;
  pieces=pieces.filter(piece=>present.has(piece.id));
  for(const seed of startingPieces()){
    if(present.has(seed.id))continue;
    const token=boardPiece(seed);
    token.root.position.set(seed.team==='A'?-4.65:4.65,.025,seed.col-3.5+(seed.row%2)*.30);
    token.body.rotation.y=seed.team==='A'?Math.PI/2:-Math.PI/2;
  }
}
let lastBoardScores,lastBoardTiles,upgradeShot;
const shotCaption=document.createElement('button');
shotCaption.hidden=true;
shotCaption.style.cssText='position:absolute;z-index:2;bottom:5%;left:50%;transform:translateX(-50%);max-width:90%;font-weight:bold';
sceneHost.append(shotCaption);
function endUpgradeShot(){
  if(upgradeShot&&!upgradeShot.begun&&sharedState)
    for(const restaurant of restaurantViews)restaurant.sync(sharedState.tiles);
  if(upgradeShot && sharedState?.result?.marketFavourite)
    parent.postMessage({type:'market-finished',round:sharedState.round},location.origin);
  upgradeShot=null;shotCaption.hidden=true;
}
shotCaption.onclick=endUpgradeShot;
function trackBoardUpgrade(state,previous){
  const reset=state.round!==previous?.round;
  const showBoard=state.phase==='board'||(state.phase==='ended'&&state.result?.marketFavourite);
  if(reset||!showBoard)endUpgradeShot();
  if(reset){lastBoardScores=null;lastBoardTiles=null;}
  if(!showBoard)return;
  const scores=restaurantProgress(state.tiles);
  if(lastBoardTiles){
    for(const [key,tile] of Object.entries(state.tiles)){
      const old=lastBoardTiles[key];
      if(tile.effect&&(old?.holder!==tile.holder||old?.effect!==tile.effect)){
        const badge=territoryBadges.get(key);
        if(badge)badge.userData.claimedAt=performance.now();
      }
    }
  }
  for(const [side,team] of ['A','B'].entries()){
    const score=scores[team];
    if(lastBoardScores&&score.level>lastBoardScores[team].level&&renderer&&open){
      upgradeShot={side,team,level:score.level,label:score.label,start:performance.now()+(reduce?0:900)};
    }
  }
  lastBoardScores=scores;lastBoardTiles=state.tiles;
}
function renderUpgradeShot(now){
  const shot=upgradeShot;
  if(!shot||now<shot.start)return false;
  const travel=reduce?0:850;
  const elapsed=now-shot.start;
  if(!shot.camera){
    shot.camera=camera.clone();shot.target=camera.clone();
    frameRestaurant(shot.target,shot.side,shot.level,1,true);
  }
  if(!shot.begun&&elapsed>=travel){
    shot.begun=true;shot.at=now;
    const restaurant=restaurantViews[shot.side];
    restaurant.sync(sharedState.tiles);
    restaurant.replayService();
    if(shared&&!document.hidden)parent.postMessage({type:'upgrade-chime'},location.origin);
    shotCaption.textContent=restaurants[shot.team].short+' · '+shot.label+(sharedState.result?.marketFavourite?' · Show match result':' · Back to board');
    shotCaption.hidden=false;
  }
  const hold=reduce?2200:[0,9000,8500,9000,12500][shot.level];
  const out=shot.begun?now-shot.at-hold:-1;
  if(out>=travel){endUpgradeShot();return false;}
  const amount=travel?T.MathUtils.smoothstep(out<0?elapsed:travel-out,0,travel):1;
  const cam=shot.camera;
  cam.position.lerpVectors(camera.position,shot.target.position,amount);
  cam.quaternion.copy(camera.quaternion).slerp(shot.target.quaternion,amount);
  cam.zoom=T.MathUtils.lerp(camera.zoom,shot.target.zoom,amount);
  cam.aspect=camera.aspect;cam.updateProjectionMatrix();
  renderer.render(scene,cam);
  return true;
}
function syncBoard(state) {
  wakeBoard();
  nextShadowUpdate=0;
  const previous=sharedState;
  sharedState=state;
  trackBoardUpgrade(state,previous);
  // Repeated focus and ready messages must not restart the restaurant animations.
  const awaitingReveal=state.phase==='resolved'&&lastBoardScores&&renderer&&open;
  if(!awaitingReveal&&!upgradeShot&&(!previous||previous.round!==state.round||previous.phase==='resolved'||JSON.stringify(previous.tiles)!==JSON.stringify(state.tiles))){
    for(const restaurant of restaurantViews)restaurant.sync(state.tiles);
  }
  if(!renderer)return;
  if(state.phase==='lobby'){
    if(open||opening!==null){cancelAnimationFrame(frame);reset();}
  }else if(!open&&opening===null)openMarketGates();
  syncSidelines(state.pieces);
  if(state.phase!=='ended'&&finale) {
    scene.remove(finale);
    finale=null;
  }
  if(state.phase==='ended'&&previous?.phase!=='ended'&&!reduce) {
    const colour=state.result?.winner==='A'?0x2acdb4:state.result?.winner==='B'?0xefaa42:0xefe6c4;
    finale=new T.Group();
    for(let i=0;i<36;i++)box(finale,i%4?colour:0xf9edca,[.10,.025,.16],[0,.35,0]);
    scene.add(finale);
    finaleStart=performance.now();
  }
  if(previous?.round!==state.round||previous?.role!==state.role||pieces.length!==state.pieces.length) {
    angle="auto";snapView=true;
    boardOrbit=null;boardLook=null;orbitMode=false;
    status.textContent='Select on the board or use Board tools.';
    if(!shared)for(const piece of pieces)scene.remove(piece.root);
    pieces=state.pieces.map(boardPiece);active=null;motion=null;
  } else {
    for(const piece of pieces) {
      const next=state.pieces.find(item=>item.id===piece.id);
      piece.root.visible=!!next;
      if(!next)continue;
      if(piece===motion?.piece){
        if(next.col===motion.col&&next.row===motion.row)continue;
        motion=null;
        piece.root.position.set(piece.col-3.5,.025,piece.row-3.5);
      }
      if(next.col===piece.col&&next.row===piece.row)continue;
      if(open&&!motion) {
        piece.body.rotation.y=Math.atan2(next.col-piece.col,next.row-piece.row);
        motion={start:performance.now(),piece,col:next.col,row:next.row};
      } else {
        piece.col=next.col;piece.row=next.row;
        piece.root.position.set(next.col-3.5,.025,next.row-3.5);
      }
    }
  }
  if(!selectablePieces().includes(active))active=null;
  updateControls();
}
el('back').onclick=()=>menu();
const gateSoundButton=el('gate-sound');
const gateIntro=new Audio('./art/market-gate-intro.mp3');
gateIntro.preload='none';
gateIntro.volume=.65;
let introNeedsClick=false;
gateSoundButton.onclick=()=>{
  if(introNeedsClick){
    gateIntro.play().then(()=>{
      introNeedsClick=false;
      gateSoundButton.textContent='Gate sound on';
    }).catch(()=>{});
    return;
  }
  setGateSound(gateIntro.muted);
  if(shared)parent.postMessage({type:'gate-sound',enabled:!gateIntro.muted},location.origin);
};
function setGateSound(enabled){
  gateIntro.muted=!enabled;
  introNeedsClick=false;
  gateSoundButton.setAttribute('aria-pressed',String(!gateIntro.muted));
  gateSoundButton.textContent=gateIntro.muted?'Gate sound off':'Gate sound on';
};
let restoringView=new URLSearchParams(location.search).has('restore');
function openMarketGates(){
  if(open||opening!==null||!renderer)return;
  if(restoringView){restoringView=false;el('unlock').hidden=true;opening=performance.now()-2100;return;}
  if(perthScene&&!gateIntro.muted&&!document.hidden){
    gateIntro.currentTime=0;
    gateIntro.play().catch(error=>{
      if(error.name==='NotAllowedError'){
        introNeedsClick=true;
        gateSoundButton.textContent='Play gate sound';
      }
    });
  }
  el('unlock').hidden=true;opening=performance.now();
}
el('unlock').onclick=openMarketGates;
if(shared) {
  document.body.classList.add('embedded-board');
  el('embedded-styles').media='all';
  el('motion-help').hidden=true;
  el('unlock').hidden=true;
  const footer=document.createElement('div');
  footer.className='board-footer';
  const tools=document.createElement('details');
  tools.id='board-tools';
  tools.hidden=true;
  const summary=document.createElement('summary');
  summary.textContent='Board tools';
  tools.append(summary,controls);
  const views=document.createElement('select');
  views.setAttribute('aria-label','Camera angle');
  views.style.cssText='max-width:32vw;margin:0;padding:4px;background:#16343d;color:white;font-size:13px';
  for(const [key,label] of [['auto','Auto view'],['eye','Low wide view'],['player','My side'],['overview','Elevated view'],['market','River panorama']])
    views.add(new Option(label,key));
  views.onchange=()=>{
    angle=views.value;
    boardOrbit=null;boardLook=null;orbitMode=false;snapView=true;
    updateControls();
  };
  footer.append(views,criticSwitch,status,tools);
  sceneHost.after(cameraRail,footer);
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==parent)return;
    if(event.data?.type==='city-state'){
      syncBoard(event.data.state);
      if(beginBoard){const start=beginBoard;beginBoard=null;start();}
    }
    if(event.data?.type==='gate-sound'&&typeof event.data.enabled==='boolean')setGateSound(event.data.enabled);
  });
  if(new URLSearchParams(location.search).has('intro')){
    const css=document.createElement('style');
    css.textContent='body.embedded-board main #scene{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-height:none!important;z-index:20}body.embedded-board #scene>:not(canvas),.camera-rail,.board-footer{display:none!important}';
    document.head.append(css);setGateSound(false);
    launch().then(()=>{if(renderer)parent.postMessage({type:'film-ready'},location.origin);});
  }else if(new URLSearchParams(location.search).has('prepare')){
    preparedArt=Promise.all([loadArt(),loadMarketStaff()]);
    preparedArt.catch(()=>{});
    beginBoard=()=>launch().then(()=>parent.postMessage({type:'city-ready'},location.origin));
  }else launch().then(()=>parent.postMessage({type:"city-ready"},location.origin));
  el('back').closest('header').hidden=true;
  parent.postMessage({type:'city-ready'},location.origin);
} else if(artReview) launch();
else menu();
