import {test,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {passportStore,collection} from '../../playable-3d/festival-host.mjs'
import {cleanLook,access} from '../../playable-3d/studio-progress.mjs'
import {gear} from '../../playable-3d/wardrobe.js'
import * as T from '../../playable-3d/vendor/three/build/three.module.js'
const source=readFileSync('playable-3d/noodle-arcade/passport.js','utf8')
function play(storage,pin=false){
 const window={frameElement:{marketPassport:{storage,pin}}}
 runInNewContext(source,{URL,window,document:{currentScript:{src:'https://example.test/passport.js'},addEventListener(){},querySelectorAll(){return []}}})
 return window.festival
}
function memory(){
 const values=new Map()
 return {getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}
}
test('Replay keeps one stamp, without elevating a basic result to gold',()=>{
 const s=memory(),f=play(s)
 f.award(0,false,['rival']);f.award(0)
 const replay=play(s)
 expect(replay.has('g0')).toBe(true);expect(replay.has('s0')).toBe(false)
 expect(replay.has('festival')).toBe(false);expect(replay.has('rival')).toBe(true)
})
test('Six games, transfer and the independent self-check still require the five Juniper behaviours',()=>{
 const s=memory(),f=play(s)
 for(let i=0;i<6;i++)f.award(i,true)
 expect(f.has('festival')).toBe(true)
 f.data.dish=true;f.award(4,true);expect(f.has('signature')).toBe(false)
 f.data.transfer=true;f.award(1,true);expect(f.has('signature')).toBe(true)
 expect(f.has('journey')).toBe(false)
 expect(play(s,true).has('journey')).toBe(true)
 expect(s.getItem('ce-studio-practice-v1')).toBeUndefined()
 expect(access({explored:true,mask:0}).hair).toBe(false)
})
test('Profile boundaries keep arcade saves out of wages, wardrobe and other players',()=>{
 const s=memory(),a=passportStore(s,'a'),b=passportStore(s,'b')
 play(a).award(2,true,['comeback'])
 expect(collection(s,'a').comeback).toBe(true)
 expect(collection(s,'b').comeback).toBeUndefined()
 for(const k of ['wages','ce-studio-practice-v1','__proto__']){
  a.setItem(k,'31');expect(a.getItem(k)).toBeNull()
 }
 a.setItem('quay.league.v2','{}');expect(b.getItem('quay.league.v2')).toBeUndefined()
})
test('Storage refusal leaves an in-memory book and gold frames require a boolean',()=>{
 const f=play({getItem(){throw Error()},setItem(){throw Error()}})
 f.award(3,true,['dragon']);expect(f.has('dragon')).toBe(true)
 expect(cleanLook({goldFrames:'yes'}).goldFrames).toBeUndefined()
 expect(cleanLook({goldFrames:true}).goldFrames).toBe(true)
})
test('Gold frames use a single alternate mesh group and remove cleanly',()=>{
 const root=new T.Group(),show=gear(root,T)
 show({hat:'none',goldFrames:true,glasses:true})
 expect(root.children.filter(x=>x.visible)).toHaveLength(1)
 expect(root.children.at(-1).visible).toBe(true)
 expect(root.children.at(-1).children).toHaveLength(5)
 show({hat:'none',goldFrames:false,glasses:false})
 expect(root.children.filter(x=>x.visible)).toHaveLength(0)
})
test('Assisted practice stamps the visit without granting the independent accessory or signature colours',()=>{
 const s=memory(),f=play(s)
 f.award(0,false,['rival']);f.award(4,false)
 const next=play(s)
 expect(next.has('g4')).toBe(true)
 expect(next.has('recall')).toBe(false)
 expect(next.has('signature')).toBe(false)
 next.award(0,true,['recall'])
 expect(play(s).has('recall')).toBe(true)
 expect(s.getItem('ce-studio-practice-v1')).toBeUndefined()
})
test('Interrupted or invalid records cannot create additional Passport stamps',()=>{
 const s=memory();s.setItem('ce.festival.1','{')
 const f=play(s)
 for(const id of [-1,7,null,'0',1.5])f.award(id,true,['recall'])
 expect(f.has('souvenir')).toBe(false)
 expect(f.has('recall')).toBe(false)
 f.award(3,false,['dragon']);expect(play(s).has('dragon')).toBe(true)
})
test('The dragon print belongs to one Home Base profile and can be taken down',()=>{
 const s=memory(),f=play(passportStore(s,'avery'))
 f.award(3,false,['dragon']);f.data.display=true;f.save()
 expect(collection(s,'avery')).toMatchObject({dragon:true,display:true})
 expect(collection(s,'morgan').display).toBeUndefined()
 f.data.display=false;f.save()
 expect(collection(s,'avery')).toMatchObject({dragon:true,display:false})
})

test('Connect adds its own stamp without replacing any original stamp',()=>{
 const s=memory(),f=play(s)
 for(let i=0;i<5;i++)f.award(i)
 f.award(6,true)
 expect(play(s).has('s6')).toBe(true)
 expect(f.has('festival')).toBe(false)
 f.award(5)
 expect(f.has('festival')).toBe(true)
})
