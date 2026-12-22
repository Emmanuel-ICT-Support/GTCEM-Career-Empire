// Only expose the three arcade counters to an embedded same-origin game.
export function passportStore(storage,profile){
 const keys=new Set(['ce.festival.1','ce.noodle.arcade.v1','quay.league.v2']);
 const prefix='ce-market-play:'+encodeURIComponent(profile)+':';
 return {getItem:k=>keys.has(k)?storage.getItem(prefix+k):null,setItem(k,value){
  if(!keys.has(k))return
  if(typeof value!=='string'||value.length>65536)throw new RangeError('Arcade record too large')
  storage.setItem(prefix+k,value)
 }}
}
export function collection(storage,profile){
 try{return JSON.parse(passportStore(storage,profile).getItem('ce.festival.1'))||{}}catch{return {}}
}
export function openFestival(host,back){
 const d=document.createElement('dialog'),frame=document.createElement('iframe');
 d.style.cssText='width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;margin:0;border:0;background:#061d28';
 frame.style.cssText='display:block;width:100%;height:100%;border:none';
 frame.title='Night Markets Passport';frame.referrerPolicy='no-referrer';
 frame.marketPassport={...host,close:()=>d.close(),archon:()=>d.close('archon'),juniper:()=>d.close('juniper')};
 frame.src=new URL('./noodle-arcade/passport.html',import.meta.url).href;
 d.onclose=()=>{d.remove();if(d.returnValue==='archon')host.archon();else if(d.returnValue==='juniper')host.juniper();else back()};
 d.append(frame);document.body.append(d);d.showModal()
}
