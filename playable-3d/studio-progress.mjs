import {WHOLE_AVATARS} from './whole-avatar-catalog.mjs?v=named-students-20261011'
import {jobs,kit,defaults,sourceTop,sourcePants} from './wardrobe.js?v=studio1'
export const roster=['antonio','cerys','che','diego','hannah','lilly','sienna','taj']
export const cuts={none:'No hair',wave:'Side sweep',bun:'Braided bun',bob:'Bob',curls:'Curls',ponytail:'Ponytail',sweep:'Short sweep'}
const allowed={top:['work','chef','suit','scrubs','coat','sport'],pants:['suit','chef','tradie','scrubs','shorts','cargo','joggers'],shoes:['boots','dress','clogs','trainers'],hat:['none','white','helmet','cap','toque','surgical'],detail:['plain','bands','bib'],cut:Object.keys(cuts)}
export function cleanLook(value){
 let out={...defaults,iris:'#287eb4',...kit(3),cut:'none',hat:'none'}
 delete out.job
 for(const k of Object.keys(out)){
 const v=value?.[k]
 if(allowed[k]?allowed[k].includes(v):typeof out[k]==='number'?Number.isFinite(v)&&v>=(k==='fit'?0:-1)&&v<=1:k==='glasses'?typeof v==='boolean':typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))out[k]=v
 }
 if(value?.goldFrames===true)out.goldFrames=true
 return out
}
export function dress(profile,value){
 const p=profile.studioLook=cleanLook(value)
 profile.body='pantstest';profile.outer='blazer';profile.workTop=sourceTop(p.top);profile.pantsStyle=sourcePants(p.pants)
 profile.hairStyle=['wave','bun'].includes(p.cut)?'none':p.cut;profile.shoeStyle=p.shoes
 profile.topColour=profile.topColours[profile.workTop]=p.fabric;profile.pantsColours[profile.pantsStyle]=p.cloth
 profile.shoeColours[p.shoes]=p.shoe
 if(profile.hairStyle!=='none')profile.hairColours[profile.hairStyle]=p.dye
}
export function access({explored,mask=0,review=false}){
 const count=Array.from({length:5},(_,i)=>!!(mask&(1<<i))).filter(Boolean).length
 const tier=review?4:count===5?4:count>=3?3:count?2:explored?1:0
 const choices=WHOLE_AVATARS.filter(x=>review||explored||x.id===roster[0]).map(x=>[x.id,x.name])
 return {choices,count,tier,hair:tier>=2,uniform:tier>=3,complete:tier>=4}
}
export function rewardUI(root,draft,rights,change,identity=false){
 const {tier,count}=rights
 const note=document.createElement('p');note.className='hint'
 note.textContent=[
 'Take your final exploration photo to unlock all eight ECC characters.',
 'Eight ECC characters unlocked. Show initiative in your shift and collect your pay to unlock Dress ups.',
 'Dress ups unlocked · '+count+'/5 ways of showing initiative. Practise three different behaviours and finish the shift for work outfits.',
 'Work outfits unlocked · '+count+'/5. Practise all five and finish the shift for the full wardrobe.',
 'Full wardrobe unlocked · all 16 outfits available.'
 ][tier];if(tier>=2)note.textContent+=' Guided practice counts; these are appearance rewards, not assessment results.';root.append(note)
 if(rights.passport?.journey===true)note.textContent+=' ★ Initiative honour · Night Markets'
 if(!rights.hair)return
 let look=cleanLook(draft.studioLook)
 if(!draft.studioLook&&draft.body==='pantstest'){
  look=cleanLook({top:draft.workTop,pants:draft.pantsStyle,shoes:draft.shoeStyle,cut:draft.hairStyle,dye:draft.hairColours[draft.hairStyle],fabric:draft.topColour,cloth:draft.pantsColours[draft.pantsStyle],shoe:draft.shoeColours[draft.shoeStyle]})
 }
 if(identity){
  const info=document.createElement('p');info.className='hint'
  info.textContent=draft.body==='pantstest'?'Choose Style to change your hair and outfit.':'ECC characters have fixed outfits. Dress ups switches to the customisable body.'
  const b=document.createElement('button');b.type='button';b.textContent=draft.body==='pantstest'?'Edit Dress ups':'Switch to Dress ups'
  b.onclick=()=>{change(p=>dress(p,look));document.querySelector('[data-tab="style"]').click()}
  root.append(info,b);return
 }
 function update(fields){change(p=>dress(p,{...look,...fields}))}
 function field(name){let l=document.createElement('label');l.className='field';const title=document.createElement('span');title.textContent=name;l.append(title);root.append(l);return l}
 function pick(name,values,value,action){
 const l=field(name),s=document.createElement('select');s.setAttribute('aria-label',name)
 for(const [k,v] of Object.entries(values))s.add(new Option(v,k))
 s.value=value;s.onchange=()=>update(action(s.value));l.append(s)
 }
 function colour(id,name){
 const row=document.createElement('div');row.className='field-row'
 const l=field(name+' hex colour'),hex=document.createElement('input'),c=document.createElement('input')
 hex.type='text';hex.maxLength=7;hex.spellcheck=false;hex.value=look[id].toUpperCase()
 c.type='color';c.className='colour-input';c.value=look[id];c.setAttribute('aria-label',name+' colour')
 c.onchange=()=>update({[id]:c.value})
 hex.oninput=()=>hex.setCustomValidity('')
 hex.onchange=()=>{const v=hex.value.trim().replace(/^#?/,'#');if(!/^#[0-9a-f]{6}$/i.test(v)){hex.setCustomValidity('Use six hex digits, for example #543321.');hex.reportValidity();return}update({[id]:v.toUpperCase()})}
 hex.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hex.blur()}}
 l.append(hex);row.append(l,c);root.append(row)
 }
 if(rights.passport?.recall===true||look.goldFrames){
  const b=document.createElement('button');b.type='button';b.textContent=look.goldFrames?'Remove gold frames':'Wear gold frames'
  b.onclick=()=>update({goldFrames:!look.goldFrames});root.append(b)
 }
 if(rights.passport?.signature===true){
  const b=document.createElement('button');b.type='button';b.textContent='Quay sunset colours'
  b.onclick=()=>update({cut:look.cut==='none'?'wave':look.cut,dye:'#ae543b',iris:'#16857d',...(rights.uniform?{fabric:'#136a72',cloth:'#212d48'}:{})});root.append(b)
 }
 pick('Hairstyle',cuts,look.cut,v=>({cut:v}))
 if(look.cut!=='none')colour('dye','Hair')
 colour('iris','Eye')
 if(rights.uniform){
 const list=jobs.map(([name],i)=>[String(i),name]).filter(([id])=>rights.complete||['0','1','2','3'].includes(id))
 pick('Occupational outfit',Object.fromEntries([['','Choose a uniform'],...list]),'',v=>v===''?{}:kit(+v))
 const labels={top:'Top',pants:'Trousers',shoes:'Footwear',hat:'Headwear',detail:'Finish'}
 const titles={coat:'Long coat',work:'Work shirt',sport:'Sports top',suit:'Suit',tradie:'Cargo trousers',cargo:'Cargo shorts',joggers:'Tapered',helmet:'Yellow hard hat',white:'White hard hat',cap:'Peak cap',toque:'Chef hat',surgical:'Scrub cap',bands:'Hi-vis bands',bib:'Apron print'}
 for(const [id,name] of Object.entries(labels)){
 if(!rights.complete&&['hat','detail'].includes(id))continue
 const values=allowed[id].filter(k=>rights.complete||jobs.slice(0,4).some((j,i)=>kit(i)[id]===k)||k===look[id])
 pick(name,Object.fromEntries(values.map(k=>[k,titles[k]||k[0].toUpperCase()+k.slice(1)])),look[id],v=>({[id]:v}))
 }
 colour('fabric','Top');colour('cloth','Trouser');colour('shoe','Shoe')
 if(look.detail==='bib')colour('accent','Apron')
 }
 pick('Presentation',{'':'Custom',neutral:'Neutral',masculine:'Masculine',feminine:'Feminine'},'',v=>({neutral:{face:0,shoulder:0,waist:0,hip:0,height:0},masculine:{face:-.9,shoulder:.92,waist:.53,hip:-.28,height:.46},feminine:{face:.92,shoulder:-.84,waist:-.68,hip:.8,height:-.46}}[v]||{}))
 for(let [id,label] of Object.entries({shoulder:'Shoulders',height:'Height',waist:'Waist',hip:'Hips',fit:'Ease',face:'Face',glasses:'Glasses'})){
 if(id==='glasses'&&!rights.complete)continue
 const l=field(label),c=document.createElement('input');c.type=id==='glasses'?'checkbox':'range'
 c.min=id==='fit'?0:-100;c.max=100;c.value=100*look[id];c.checked=!!look[id]
 c.onchange=()=>update({[id]:c.type==='range'?Number(c.value)/100:c.checked});l.append(c)
 }
}
