import {enterClassroomWhenAsked,enterMarket} from './market-controls.js';
import {test,expect} from '@playwright/test';
const state=page=>page.locator('#diagnostics').evaluate(n=>JSON.parse(n.dataset.state||'{}'));
for(const width of [1280,390])test(`market outside arrival, walking, visual briefing and progressive signs ${width}`,async({page},info)=>{
 test.setTimeout(120000);await page.setViewportSize({width,height:844});const requests=[],errors=[];page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/playable-3d/');await page.locator('#taster-skip').click();await expect.poll(()=>state(page),{timeout:30000}).toMatchObject({entryReady:true,guestRun:true});await enterMarket(page);await expect.poll(()=>state(page),{timeout:60000}).toMatchObject({mode:'market',position:[0,0,15]});await expect(page.locator('#market-objective')).toHaveText('Walk to Mara at the green counter.');
 await page.locator('#scene').focus();await page.keyboard.down('KeyW');try{await expect.poll(async()=>(await state(page)).position[2],{timeout:15000}).toBeLessThan(10.8);}finally{await page.keyboard.up('KeyW');}
 await page.locator('#scene').focus();await page.keyboard.down('KeyW');try{await expect(page.locator('#interact')).toHaveText('Chat with Mara',{timeout:30000});}finally{await page.keyboard.up('KeyW');}
 if(width===390){
  // Campus navigation is intentionally absent here. The actual prompt must be unobstructed.
  await expect(page.locator('#campus-minimap')).toBeHidden();
  await expect(page.locator('#interact')).toBeInViewport({ratio:1});
  await page.locator('#interact').click({trial:true});
 }
 expect(requests.some(u=>u.includes('lunch-rush'))).toBe(false);await page.locator('#interact').click();
 await expect(page.locator('#market-dialog-title')).toHaveText('Mara · Your first shift');
 await expect(page.locator('#market-dialog')).toContainText('fill the napkin holders');
 await expect(page.locator('#market-dialog .market-choices > button')).toHaveText(['Pick up the napkins','Maybe later']);
 await page.waitForTimeout(6500);
 await expect(page.locator('#market-dialog-title')).toHaveText('Mara · Your first shift');
 expect(await page.locator('#market-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
 await page.screenshot({path:info.outputPath(`market-purpose-${width}.png`)});
 await page.getByRole('button',{name:'Pick up the napkins',exact:true}).click();
 await expect(page.locator('#market-dialog')).toBeHidden();
 await expect.poll(async()=>(await state(page)).market.events).toEqual(['gig:start']);
 await expect(page.locator('#market-objective')).toContainText('Fill the napkin holder at table 1 of 3');
 await expect(page.locator('#campus-minimap')).toBeHidden();
 await page.screenshot({path:info.outputPath(`market-shift-${width}.png`)});expect(errors).toEqual([]);
});
test('reduced-motion briefing stays manual; returning market state and optional activities remain available',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.route('**/market-module-test',r=>r.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/playable-3d/vendor/three/build/three.module.js","three/addons/":"/playable-3d/vendor/three/examples/jsm/"}}</script><main id="experience"><canvas id="scene" tabindex="0"></canvas></main>'}));await page.goto('/market-module-test');await page.evaluate(async()=>{const {createNightMarket}=await import('/playable-3d/night-market.js');const data=new Map();window.qaStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};window.qaMarket=createNightMarket({storage:qaStorage,onPause(){},onClose(){},onExit(){}});qaMarket.setVisible(true);});
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await page.locator('[data-market-route="mara"]').click();
 await expect(page.locator('.juniper-welcome-art')).toBeVisible();
 await page.waitForTimeout(6500);
 await expect(page.locator('#market-dialog-title')).toHaveText('Welcome to the Night Markets');
 await click('Enter the market');
 await page.evaluate(()=>qaMarket.interaction({x:0,z:-3.6}).action());
 await click('Maybe later');
 expect(await page.evaluate(()=>[[-6,1.2],[6.5,2.4]].map(([x,z])=>qaMarket.interaction({x,z}).label))).toEqual(['Browse Little Finds','Take a stage break']);
 await page.evaluate(()=>qaMarket.replayIntro());
 await click('Pick up the napkins');
 const before=await page.evaluate(()=>qaMarket.snapshot());
 expect(before.events).toEqual(['gig:start']);
 await page.evaluate(()=>{qaMarket.setVisible(false);qaMarket.setVisible(true);});
 await click('Back to the Market');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>qaMarket.replayIntro());
 await page.waitForTimeout(10500);
 await expect(page.locator('#market-dialog-title')).toHaveText('Juniper’s Kitchen · 0 of 3 tables');
 expect((await page.evaluate(()=>qaMarket.snapshot())).events).toEqual(before.events);
 await page.evaluate(()=>qaMarket.journal());
 await click('Initiative / reference sheet');
 await click('Help with my shift');
 await expect(page.locator('#market-dialog-title')).toHaveText('Help with your shift');await expect(page.locator('#market-dialog')).toContainText('Connect your action to the syllabus ways where there is evidence');await page.locator('.market-close').click();await page.evaluate(()=>qaMarket.journal());await page.getByRole('button',{name:'Initiative / reference sheet',exact:true}).click();await page.getByText('Teacher curriculum context',{exact:true}).click();await expect(page.getByRole('link',{name:'Official 2027 Year 12 syllabus'})).toHaveAttribute('href',/Syllabus-for-teaching-from-2027.PDF/);
});
test.beforeEach(({page})=>{enterClassroomWhenAsked(page);});
