export const jobs=[
['Chef','chef','chef','clogs','toque','#fff9ec','#26324a','plain'],
['Electrician','work','tradie','boots','helmet','#ff881c','#263755','bands'],
['Nurse','scrubs','scrubs','clogs','none','#008b91','#066272','plain'],
['Architect','suit','suit','dress','none','#293958','#293958','plain'],
['Barista','work','suit','trainers','cap','#f0e4c9','#2c303a','bib'],
['Paramedic','work','tradie','boots','none','#03635c','#123e46','bands'],
['Veterinary nurse','scrubs','scrubs','trainers','surgical','#7661b0','#423c67','plain'],
['Site engineer','work','tradie','boots','white','#e0f041','#33445b','bands'],
['Hotel manager','suit','suit','dress','none','#7c2c48','#2c2432','plain'],
['Pastry chef','chef','suit','clogs','toque','#28374c','#1c2535','plain'],
['Landscaper','work','tradie','boots','cap','#517443','#ad8358','plain'],
['Physiotherapist','scrubs','suit','trainers','none','#3798c6','#152941','plain'],
['Lab technician','coat','suit','clogs','none','#f8fcf8','#486389','plain'],
['Sports coach','sport','shorts','trainers','cap','#254982','#192639','plain'],
['Park ranger','work','cargo','boots','cap','#9eaa72','#505639','plain'],
['Fitness trainer','sport','joggers','trainers','none','#b32e58','#343043','plain']]
export const defaults={mode:0,face:0,cut:'wave',dye:'#42261d',shoulder:0,waist:0,hip:0,height:0,fit:0,glasses:false,shoe:'#292b38',accent:'#88462d'}
export function kit(i){let [job,top,pants,shoes,hat,fabric,cloth,detail]=jobs[i];return {job,top,pants,shoes,hat,fabric,cloth,detail}}
export function gear(root,T){
let options={}
function group(name){let g=new T.Group();root.add(g);options[name]=g;return g}
function add(g,geom,c,x,y,z,w=1,h=1,d=1){let m=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,roughness:.68,side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
function oval(g,c,x,y,z,w,h,d){return add(g,new T.SphereGeometry(1,40,22),c,x,y,z,w,h,d)}
function band(g,c,y,w,h,d){return add(g,new T.CylinderGeometry(.99,1,1,64),c,0,y,0,w,h,d)}
let g=group('toque')
band(g,0xfff7e4,.973,.082,.053,.093)
band(g,0xdfd6c3,.952,.083,.003,.094)
oval(g,0xfffcf1,0,1.016,0,.095,.046,.098)
for(let i=0;i<14;i++){let a=i*Math.PI/7;oval(g,0xfffaf0,.074*Math.sin(a),1.011,.079*Math.cos(a),.026,.039,.026)}
for(let name of ['white','helmet']){
let c=name==='white'?0xf4f3e7:0xffb51f;g=group(name)
add(g,new T.SphereGeometry(1,48,18,0,Math.PI*2,0,Math.PI/2),c,0,.943,0,.084,.071,.099)
band(g,c,.943,.089,.008,.102)
oval(g,c,0,.942,.074,.081,.005,.057)
for(let i of [-1,0,1])add(g,new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),c,.026*i,.951,0,.009,.068-.004*Math.abs(i),.094)
band(g,0x364350,.938,.084,.004,.097)
}
g=group('cap');oval(g,0x1c3544,0,.951,0,.081,.061,.098);band(g,0x1c3544,.945,.082,.019,.098);oval(g,0x172738,0,.937,.085,.076,.005,.058);oval(g,0xd8a469,0,.969,.094,.011,.011,.003)
g=group('surgical');oval(g,0x61c4c6,0,.954,-.007,.085,.064,.104);band(g,0x388e9b,.939,.082,.014,.095)
g=group('glasses')
for(let i of [-1,1]){
add(g,new T.TorusGeometry(.019,.00155,8,42),0x212338,.026*i,.889,.078,1.16,.89,1).rotation.y=i*.23
add(g,new T.BoxGeometry(.003,.003,.072),0x212338,.054*i,.892,.038).rotation.y=-i*.16
}
add(g,new T.BoxGeometry(.013,.003,.003),0x212338,0,.893,.082)
const gold=group('goldFrames')
for(const part of g.children){
 const copy=part.clone();copy.material=part.material.clone();copy.material.color.setHex(0xffbf39);gold.add(copy)
}
return p=>{for(let [k,v] of Object.entries(options))v.visible=k===p.hat||(k==='glasses'&&p.glasses&&!p.goldFrames)||(k==='goldFrames'&&p.goldFrames===true)}
}
export const sourceTop=t=>({coat:'suit',sport:'scrubs'})[t]||t,sourcePants=t=>({shorts:'scrubs',cargo:'tradie',joggers:'scrubs'})[t]||t
export function uniform(obj,p,T){
obj.traverse(m=>{
let slot=m.userData.clothingSlot
if(!slot||slot==='hair'||slot==='necklineSkin')return
m.visible=m.userData.itemStyle===({workTop:sourceTop(p.top),pants:sourcePants(p.pants),shoes:p.shoes})[slot]
if(!m.visible)return
let mat=m.material,n=mat.name
if(p.pants==='cargo'&&/^Pants_(Reinforcement|Stitch|Reflective|Contrast)/.test(n)){m.visible=false;return}
if(p.top==='sport'&&/^Scrub_(Trim|Stitch|Pen)/.test(n)){m.visible=false;return}
if(/^Shoe_(Main|Trim|Shadow)/.test(n))mat.color.set(p.shoe).multiplyScalar(/Main/.test(n)?1:.7)
if(/^Pants_(Cloth|Trim|Contrast|Press)/.test(n))mat.color.set(p.cloth).multiplyScalar(/Trim|Contrast/.test(n)?.72:1)
if(/^Pants_Check/.test(n)&&mat.map?.image?.getContext){let c=mat.map.image.getContext('2d');c.fillStyle=p.cloth;c.fillRect(0,0,32,32);c.fillRect(32,32,32,32);mat.map.needsUpdate=true;mat.userData.check=p.cloth}
if(/^(Top|Scrub)_(Trim|Stitch|Seam)/.test(n))mat.color.set(p.fabric).multiplyScalar(.69)
if(!/^(Top|Scrub)_(Cloth|Trim|Seam|Stitch)/.test(n))return
let g=m.geometry,a=g.attributes.position
mat.color.set(p.fabric).multiplyScalar(/Trim|Seam|Stitch/.test(n)?.84:1)
mat.userData.pattern=p.top==='sport'&&p.detail==='plain'?'sport':p.detail;mat.userData.accent=p.accent
if(!mat.userData.patched){
mat.userData.patched=true
mat.customProgramCacheKey=()=>'studioFabricV1'
mat.onBeforeCompile=shader=>{
shader.uniforms.pattern=mat.userData.patternU
shader.uniforms.apron=mat.userData.accentU
shader.vertexShader='varying vec3 studioPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstudioPos=position;')
shader.fragmentShader='varying vec3 studioPos;uniform int pattern;uniform vec3 apron;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{float x=abs(studioPos.x),y=studioPos.y,z=studioPos.z;
if(pattern==3&&((x>.105&&abs(y-.712)<.013)||(x<.10&&abs(y-.719+.36*x)<.013)))diffuseColor.rgb=vec3(.89,.91,.88);
if(pattern==1){
if(y<.608)diffuseColor.rgb=vec3(.009,.033,.063);
if(abs(y-.601)<.012||abs(y-.647)<.012||(abs(x-.059)<.012&&y>.647&&abs(z)>.019)) diffuseColor.rgb=vec3(.76,.88,.85);
}
if(pattern==2&&((y<.594&&x<.116)||(z>.03&&((y<.715&&x<.071)||(y<.80&&abs(x-.049)<.011))))) diffuseColor.rgb=apron;}
`)
}
mat.userData.patternU={value:0};mat.userData.accentU={value:new T.Color()}
mat.needsUpdate=true
}
mat.userData.patternU.value=['plain','bands','bib','sport'].indexOf(mat.userData.pattern)
mat.userData.accentU.value.set(p.accent)
})
}
