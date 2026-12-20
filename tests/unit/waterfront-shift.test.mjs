import {it,expect,vi} from 'vitest';
import {createPracticeStore,MARKET_KEY} from '../../playable-3d/night-market-state.js';
import {PLAN_OPTIONS} from '../../playable-3d/night-market-agency.js';
vi.mock('three',async()=>import('../../playable-3d/vendor/three/build/three.module.js'));
import {customerBubbles,waterfront} from '../../playable-3d/waterfront-shift.mjs';
import * as T from '../../playable-3d/vendor/three/build/three.module.js';
it('checks all 42 distinct setups, including mixed outcomes, with one payment after review',()=>{
 let count=0;
 for(const sign of Object.keys(PLAN_OPTIONS.sign))for(const position of sign==='none'?['counter']:Object.keys(PLAN_OPTIONS.position))for(const collection of Object.keys(PLAN_OPTIONS.collection))for(const helper of Object.keys(PLAN_OPTIONS.helper)){
  const bank=new Map(),storage={getItem:k=>bank.get(k)??null,setItem:(k,v)=>bank.set(k,v)};
  const store=createPracticeStore(storage);
  expect(store.dispatch('accept')).toBe(true);
  store.dispatch('observe');store.dispatch({type:'plan',plan:{sign,position,collection,helper}});
  expect(store.dispatch('run-trial')).toBe(true);
  expect(store.dispatch('pay')).toBe(false);
  expect(store.dispatch('inspect-trial')).toBe(true);
  expect(store.dispatch('consolidate')).toBe(true);
  expect(store.dispatch('pay')).toBe(true);
  const reload=createPracticeStore(storage);
  expect(reload.dispatch('pay')).toBe(false);
  expect(reload.state).toMatchObject({wallet:1800,tax:200,paid:true,pass:true});
  expect([...bank.keys()]).toEqual([MARKET_KEY]);count++;
 }
 expect(count).toBe(42);
});
it('keeps captions visible without speech and clears on exit',()=>{
 vi.stubGlobal('window',{});vi.stubGlobal('document',{createElement:()=>({setAttribute(){},style:{}})});
 try{
 const elements=[],voice=customerBubbles({append:e=>elements.push(e)});
 for(let i=0;i<3;i++){voice.play(i);expect(elements[0].textContent).toContain('Customer '+(i+1));}
 voice.clear();expect(elements[0].hidden).toBe(true);
 }finally{vi.unstubAllGlobals();}
});
it('builds dusk layers, progresses on saved events and hides scenery indoors',()=>{
 vi.stubGlobal('window',{matchMedia:()=>({matches:false})});
 vi.stubGlobal('document',{createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){},createRadialGradient(){return {addColorStop(){}}}})})});
 const loader=vi.spyOn(T.TextureLoader.prototype,'load').mockImplementation((url,ready)=>ready(new T.Texture({width:1024,height:512})));
 try{
 const scene=new T.Scene(),harbour=waterfront(scene),root=scene.children[0];
 const levels=[{}, {accepted:true},{accepted:true,trials:[{outcome:{effective:true}}]},{paid:true}].map(s=>{
  harbour.sync(s);harbour.tick(2,false);return root.children.filter(e=>e.visible).length;
 });
 expect(levels.map(n=>n-levels[0])).toEqual([0,1,2,3]);
 harbour.tick(3,true);expect(root.visible).toBe(false);
 }finally{loader.mockRestore();vi.unstubAllGlobals();}
});
it('centres the CBD away from a texture join and keeps the bank steady as the avatar walks',()=>{
 vi.stubGlobal('window',{matchMedia:()=>({matches:false})});
 vi.stubGlobal('document',{createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){},createRadialGradient(){return {addColorStop(){}}}})})});
 const texture=new T.Texture({width:1024,height:512}),loader=vi.spyOn(T.TextureLoader.prototype,'load').mockImplementation((url,ready)=>ready(texture));
 try{
  const scene=new T.Scene(),harbour=waterfront(scene),sky=scene.children[0].children[0];
  texture.updateMatrix();
  const centre=new T.Vector2(.5,.5).applyMatrix3(texture.matrix);
  expect(centre.x).toBeCloseTo(.60);
  expect(texture.wrapS).toBe(T.MirroredRepeatWrapping);
  const camera=new T.PerspectiveCamera();
  for(const z of [21,10,4]){
   camera.position.set(3,0,z);
   harbour.tick(1,false,camera);
   expect(sky.position.toArray()).toEqual([3,1.3,z]);
  }
 }finally{loader.mockRestore();vi.unstubAllGlobals();}
});
