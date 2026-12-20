import {test,expect} from '@playwright/test';
import {finishMarketLearning,optionalMarketAction,startMarketShift} from './market-teaching-controls.js';
const terms=['being proactive','identifying ways to improve current work practices','vocalising your opinions','helping fellow workers','seeking more responsibilities'];
async function boot(page,width=1280){await page.setViewportSize({width,height:844});await page.route('**/teaching-module',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/playable-3d/night-market.css"><script type="importmap">{"imports":{"three":"/playable-3d/vendor/three/build/three.module.js","three/addons/":"/playable-3d/vendor/three/examples/jsm/"}}</script><main id="experience"><canvas id="scene" tabindex="0"></canvas></main>'}));await page.goto('/teaching-module');await page.evaluate(async()=>{const {createNightMarket}=await import('/playable-3d/night-market.js');const data=new Map([['ce-night-market-practice-v1',JSON.stringify({version:3,events:['accept']})]]);window.teachingStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};window.teachingMarket=createNightMarket({storage:teachingStorage,onPause(){},onClose(){},onExit(){}});teachingMarket.setVisible(true);});}
const button=(page,name)=>page.getByRole('button',{name,exact:true});
async function doTrial(page){
 await button(page,'Back to the Market').click();
 await page.evaluate(()=>teachingMarket.interaction({x:4.2,z:-1.8}).action());
 await button(page,'Sign on the counter').click();
 await button(page,'Watch the next customers →').click();
 await page.evaluate(async()=>{const T=await import('three');teachingMarket.update(10,10,new T.PerspectiveCamera());});
 await expect(page.locator('#market-dialog-title')).toHaveText('Dinner rush · group 1');
 await button(page,'Talk it through and hand over').click();
}
for(const width of [1280,390])test(`manual main route teaches all five behaviours, actual actions and fair pay ${width}`,async({page},info)=>{
 await boot(page,width);
 await expect(page.locator('[data-market-route]')).toHaveCount(4);
 await doTrial(page);
 const dialog=page.locator('#market-dialog');
 await expect(dialog).toHaveAttribute('data-market-teaching-stage','record');
 await page.waitForTimeout(6500);
 await expect(dialog).toHaveAttribute('data-market-teaching-stage','record');
 await page.getByText('Look back at my shift',{exact:true}).click();
 const actual=await page.evaluate(()=>teachingMarket.snapshot());
 expect(actual).toMatchObject({paid:false,wallet:0});
 await expect(dialog).toContainText(actual.trials[0].outcome.facts[0]);
 await page.screenshot({path:info.outputPath(`purpose-${width}.png`)});
 await button(page,'Explore the five ways').click();
 const seen=[];
 for(let i=0;i<5;i++){
  await expect(dialog).toHaveAttribute('data-market-teaching-stage','behaviour-'+(i+1));
  seen.push((await page.locator('#market-dialog-title').innerText()).toLowerCase());
  await expect(dialog.locator('.market-choices > button')).toHaveCount(1);
  await expect(dialog).toContainText(/From your shift|Try this next/);
  await expect(button(page,'Check this example')).toBeDisabled();
  await dialog.locator('input[name="market-behaviour-check"][value="reason"]').check();
  await button(page,'Check this example').click();
  await expect(dialog.locator('.market-teaching-card[role=status]')).toContainText('Let’s compare');
  await page.getByText('My shift and role boundaries',{exact:true}).click();
  await expect(dialog).toContainText('Keep in mind');
  expect(await page.evaluate(()=>teachingMarket.snapshot().events)).toEqual(actual.events);
  if(i===3)await page.screenshot({path:info.outputPath(`behaviour-${width}.png`)});
  await dialog.locator('[data-teaching-primary]').click();
 }
 expect(seen.sort()).toEqual([...terms].sort());
 await expect(dialog).toHaveAttribute('data-market-teaching-stage','worked');
 await button(page,'Try a different workplace').click();
 await dialog.locator('input[value="alone"]').check();
 await button(page,'Check my thinking').click();
 await expect(dialog).toContainText('Untrained lifting');
 expect(await page.evaluate(()=>teachingMarket.snapshot().events)).toEqual(actual.events);
 await page.screenshot({path:info.outputPath(`feedback-${width}.png`)});
 await button(page,'Finish my review').click();
 await button(page,'Finish the shift · receive $18 and crew pass').click();
 expect(await page.evaluate(()=>teachingMarket.snapshot())).toMatchObject({wallet:1800,tax:200,pass:true,initiativeEvidence:[]});
 expect(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
});
test('contextual help uses syllabus ways and supports keyboard with reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await boot(page,390);
 await doTrial(page);
 await button(page,'Explore the five ways').press('Enter');
 await page.getByText('My shift and role boundaries',{exact:true}).press('Enter');
 await expect(page.getByText('Keep in mind',{exact:true})).toBeVisible();
 await finishMarketLearning(page,{answer:'unsure'});
 await expect(page.locator('#market-dialog-title')).toHaveText('Your experiment counts');
});
