import {finishMarketLearning} from './market-teaching-controls.js';
import {test,expect} from '@playwright/test';
const prior=['accept','share-plan','run-trial','inspect-trial','consolidate'];
async function start(page,width,paid=false){
 await page.setViewportSize({width,height:844});
 await page.route('**/reception-guidance-test',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/playable-3d/style.css"><script type="importmap">{"imports":{"three":"/playable-3d/vendor/three/build/three.module.js","three/addons/":"/playable-3d/vendor/three/examples/jsm/"}}</script><main id="experience"><canvas id="scene" tabindex="0"></canvas></main>'}));
 await page.goto('/reception-guidance-test');
 await page.evaluate(async events=>{
  const {createNightMarket}=await import('/playable-3d/night-market.js');
  const data=new Map([['ce-night-market-practice-v1',JSON.stringify({version:3,events})]]);
  window.practiceStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  window.market=createNightMarket({storage:practiceStorage,onPause(){},onClose(){},onExit(){},onTravel:p=>window.travel=p});market.setVisible(true);
 },paid?[...prior,'pay']:prior);
 await page.getByRole('button',{name:'Back to the Market',exact:true}).click();
}
// The 11 December preview boundary applies even after payment.
for(const width of [1280,390])for(const paid of [false,true]){
 test(`Administration stays isolated for ${paid?'returning paid':'newly paid'} players at ${width}`,async({page},info)=>{
  const requests=[],errors=[];
  page.on('request',r=>requests.push(r.url()));
  page.on('pageerror',e=>errors.push(e.message));
  await start(page,width,paid);
  await expect(page.locator('#market-card')).toHaveJSProperty('open',false);
  await expect(page.locator('#market-reception')).toBeHidden();
  if(!paid){
   expect(await page.evaluate(()=>market.snapshot().wallet)).toBe(0);
   await page.evaluate(()=>market.interaction({x:0,z:-3.6}).action());
   await finishMarketLearning(page);
   await page.getByRole('button',{name:'Finish the shift · receive $18 and crew pass',exact:true}).click();
  }else{
   await page.evaluate(()=>market.interaction({x:0,z:-3.6}).action());
  }
  await expect(page.locator('#market-dialog-title')).toHaveText('Juniper’s Kitchen · shift complete');
  await expect(page.locator('#market-dialog').getByRole('button',{name:'Visit Reception',includeHidden:true})).toHaveCount(0);
  await expect(page.locator('#market-dialog')).not.toContainText('Reception through the west entrance');
  expect(await page.locator('#market-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  await page.screenshot({path:info.outputPath(`student-paid-${width}.png`)});
  const before=await page.evaluate(()=>practiceStorage.getItem('ce-night-market-practice-v1'));
  await page.evaluate(()=>market.visitDistrict(2));
  expect(await page.evaluate(()=>market.snapshot())).toMatchObject({adminReview:false,paid:true,pass:true,wallet:1800,tax:200,officeFlow:{active:false}});
  await expect(page.locator('#market-reception')).toBeHidden();
  expect(requests.some(u=>/opening-district|opening-chapters/.test(u))).toBe(false);
  expect(await page.evaluate(()=>practiceStorage.getItem('ce-night-market-practice-v1'))).toBe(before);
  await page.evaluate(()=>{market.setVisible(false);practiceStorage.removeItem('ce-night-market-practice-v1');market.setVisible(true);});
  await expect(page.locator('#market-reception')).toBeHidden();
  expect(await page.evaluate(()=>market.snapshot())).toMatchObject({paid:false,pass:false,wallet:0});
  expect(errors).toEqual([]);
 });
}
