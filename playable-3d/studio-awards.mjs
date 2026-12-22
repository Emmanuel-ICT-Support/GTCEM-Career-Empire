import {decodeSave,marketComplete,MARKET_KEY} from './night-market-state.js?v=shift16'
import {practiceEvidence} from './market-teaching.mjs?v=juniper22'
export const KEY='ce-studio-practice-v1'
export function bank(storage,prior=0,practice={}){
 let mask=prior
 try{
  const saved=Number(storage.getItem(KEY))
  if(Number.isInteger(saved)&&saved>=0&&saved<32)mask|=saved
  const s=decodeSave(storage.getItem(MARKET_KEY))
  if(s.revision===3&&marketComplete(s)){
   practiceEvidence({...s,practice}).forEach((row,i)=>{if(row.length)mask|=1<<i})
   if(mask!==saved)storage.setItem(KEY,String(mask))
  }
 }catch{}
 return mask
}
// Bank a completed shift before a replay can replace it. The underlying save
// succeeds first, and the existing run/account storage remains the only owner.
export function rewardStorage(storage,onBank=()=>{}){
 return {...storage,
  setItem(key,value){storage.setItem(key,value);if(key===MARKET_KEY)onBank(bank(storage));},
  removeItem(key){if(key===MARKET_KEY)onBank(bank(storage));storage.removeItem(key);}
 }
}
