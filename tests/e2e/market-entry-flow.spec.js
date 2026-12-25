import {walkToWorkbench,action} from './juniper-shift.js';
import {observeMarketWalking} from './market-controls.js';
import {finishMarketLearning} from './market-teaching-controls.js';
import {test,expect} from '@playwright/test';
const state=page=>page.evaluate(()=>JSON.parse(document.querySelector('#diagnostics').dataset.state||'{}'));
const ready=async page=>{await page.goto('/playable-3d/?experience=sunday-markets');await page.locator('#loading').waitFor({state:'hidden',timeout:90000});};
const activate=async(page,locator)=>page.viewportSize().width<500?locator.tap():locator.click();
async function enter(page,method){
 if(method==='button'){await expect(page.locator('#interact')).toContainText('Enter Live Music & Night Markets');await activate(page,page.locator('#interact'));}
 else {await page.locator('#scene').focus();await page.keyboard.down('w');try{await page.locator('[data-market-stage="initiative"]').waitFor({timeout:25000});}finally{await page.keyboard.up('w');}}
 await expect(page.locator('[data-market-stage="initiative"]')).toBeVisible();await expect(page.getByRole('heading',{name:'Night Markets',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'See a need, make a difference',exact:true})).toHaveCount(0);await expect(page.locator('[data-market-route]')).toHaveCount(4);await expect(page.locator('.ce-market-first-step')).toHaveCount(0);await expect(page.locator('#classroom-gate')).toHaveCount(0);await expect.poll(()=>state(page),{timeout:10000}).toMatchObject({mode:'market',marketOpening:false});await expect(page.locator('#market-load-panel')).toBeHidden();
}
async function startMara(page){
 await activate(page,page.locator('[data-market-route="mara"]'));
 await expect(page.locator('#market-dialog-title')).toHaveText('Welcome to the Night Markets');
 await expect(page.locator('#market-dialog')).toContainText('Find Mara at the green counter');
 await expect(page.getByRole('button',{name:'Enter the market',exact:true})).toBeVisible();
}
async function walkAfterPanel(page){await activate(page,page.getByRole('button',{name:'Enter the market',exact:true}));await expect(page.locator('#market-dialog')).not.toBeVisible();await expect(page.locator('#scene')).toBeFocused();await expect.poll(()=>state(page)).toMatchObject({mode:'market',marketOpening:false});const before=(await state(page)).position;await page.locator('#scene').focus();await page.keyboard.down('w');await page.waitForTimeout(650);await page.keyboard.up('w');await expect.poll(async()=>JSON.stringify((await state(page)).position)).not.toBe(JSON.stringify(before));}
async function returnCampus(page){if(!await page.locator('#market-card').evaluate(e=>e.open))await page.locator('#market-card summary').click();await activate(page,page.locator('#market-exit'));await page.waitForFunction(()=>document.querySelector('#location-title')?.textContent==='Outside Night Markets',null,{timeout:45000});await expect(page.locator('#scene')).toBeFocused();}
for(const method of['walk','button'])test(`fresh/repeat ${method} completes, preserves four routes and orders Mara explicitly`,async({page},info)=>{
 test.setTimeout(180000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);await enter(page,method);const run=await page.evaluate(()=>CareerEmpireGameRun.id);await page.screenshot({path:info.outputPath('restored-introduction.png')});
 // Notes stays its own explicit instruction route, with contextual return to the introduction.
 await activate(page,page.locator('[data-market-route="notes"]'));await expect(page.locator('.ce-notes-grid')).toBeVisible();await expect(page.getByRole('heading',{name:'See a need, make a difference',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Back to Market choices',exact:true}).click();await expect(page.locator('[data-market-stage="initiative"]')).toBeVisible();
 // Archon remains a separate game route; it must never show Mara's scenario.
 await activate(page,page.locator('[data-market-route="archon"]'));
 const book=page.frameLocator('iframe[title="Night Markets Passport"]');
 await expect(book.getByRole('heading',{name:'Night Markets Passport'})).toBeVisible();
 await expect(book.locator('.fpGame strong')).toHaveText(['Concentration','Wok Catch','Connect','Careers Archon']);
 const connect=book.getByRole('button',{name:/^Connect ·/});
 await expect(connect).toBeEnabled();
 await activate(page,connect);
 await expect(book.locator('#tiles .piece')).toHaveCount(9,{timeout:30000});
 await activate(page,book.getByRole('button',{name:'Passport',exact:true}));
 await expect(connect).toBeEnabled();
 await expect(book.locator('.wokCard .fpGoal')).toContainText('benefits');
 await activate(page,book.getByText('Extra games & medal rules'));
 await expect(book.locator('.extraGame')).toHaveText(['Dinner Rush','Market Invaders','Counter Rush']);
 await activate(page,book.getByText('Extra games & medal rules'));
 await activate(page,book.getByRole('button',{name:'My rewards'}));
 await expect(book.locator('section')).toContainText('Initiative pin');
 await activate(page,book.getByRole('button',{name:'View games'}));
 await activate(page,book.getByRole('button',{name:/Careers Archon/}));
 const lobby=page.frameLocator('iframe[title="Careers Archon game lobby"]');
 await lobby.getByRole('button',{name:'Choose your seat',exact:true}).click();
 await expect(lobby.locator('#reserve')).toBeVisible();await expect(page.getByRole('heading',{name:'See a need, make a difference',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Back to Market choices',exact:true}).click();
 await expect(page.locator('[data-market-stage="initiative"]')).toBeVisible();
 // Portfolio keeps its validated actual dashboard opener and does not replace the original game state.
 const popupReady=page.waitForEvent('popup');await activate(page,page.locator('[data-market-route="portfolio"]'));const popup=await popupReady;await popup.getByRole('heading',{name:'Initiative portfolio',exact:true}).waitFor({timeout:45000});await expect(popup.locator('#student-skill-grid .portfolio-capability').first()).toHaveAttribute('data-capability-group','initiative');await expect(page.locator('[data-market-stage="initiative"]')).toBeVisible();await popup.close();await page.bringToFront();
 await startMara(page);await page.screenshot({path:info.outputPath('mara-scenario.png')});await page.getByRole('button',{name:'Back to activities',exact:true}).click();await expect(page.locator('[data-market-stage="initiative"]')).toBeVisible();await startMara(page);await walkAfterPanel(page);await returnCampus(page);await enter(page,method);expect(await page.evaluate(()=>CareerEmpireGameRun.id)).toBe(run);await startMara(page);await walkAfterPanel(page);expect(errors).toEqual([]);
});
test('real held cross-tab visit lock cannot retain gameplay readiness or lose the eventual visit',async({page,context})=>{
 test.setTimeout(120000);const url=new URL('lock-fixture',test.info().project.use.baseURL).href;await context.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Fictional lock holder</title>'}));const hold=await context.newPage();await hold.goto(url);await hold.evaluate(()=>{navigator.locks.request('ce-economy-lab-write',()=>{window.__held=true;return new Promise(r=>window.__release=r)})});await hold.waitForFunction(()=>window.__held===true);
 try{await ready(page);await enter(page,'button');await startMara(page);await walkAfterPanel(page);await hold.evaluate(()=>window.__release());await expect.poll(async()=>(await state(page)).exploration?.wallet?.explored||[],{timeout:15000}).toContain('market');const visits=(await state(page)).exploration.wallet.log.filter(x=>x.id==='exploration:market');expect(visits).toHaveLength(1);}finally{await hold.evaluate(()=>window.__release?.()).catch(()=>{});await hold.close();}
});
test('failed module request offers Retry and completes without a password',async({page})=>{
 test.setTimeout(120000);
 // Background destination preparation can already increment the retry counter.
 // Hold the outage through the first visible entry attempt, including prefetch.
 const failures=[],recoveries=[];
 let restored=false;
 await page.route('**/night-market.js?*',route=>{
  const url=new URL(route.request().url());
  if(!restored){
   failures.push(url.href);
   return route.abort('failed');
  }
  recoveries.push(url.searchParams.get('retry'));
  return route.continue();
 });
 await ready(page);
 await activate(page,page.locator('#interact'));
 await expect(page.locator('#market-load-panel')).toBeVisible();
 await expect(page.locator('#market-load-retry')).toBeVisible({timeout:20000});
 expect(failures.length).toBeGreaterThan(0);
 await expect.poll(()=>state(page)).toMatchObject({mode:'town',marketOpening:false});
 restored=true;
 await activate(page,page.locator('#market-load-retry'));
 await expect(page.locator('[data-market-stage="initiative"]')).toBeVisible({timeout:30000});
 await expect.poll(()=>state(page)).toMatchObject({marketOpening:false,mode:'market'});
 await expect(page.locator('#market-load-panel')).toBeHidden();
 await expect(page.locator('#classroom-gate')).toHaveCount(0);
 expect(recoveries.some(value=>Number(value)>0)).toBe(true);
});
test('stalled import times out with recovery, retry wins and late completion cannot replace it',async({page})=>{
 test.setTimeout(120000);let first=true,release;const held=new Promise(r=>release=r);await page.route('**/night-market.js?*',async r=>{if(first){first=false;await held;}await r.continue().catch(()=>{});});try{await ready(page);await activate(page,page.locator('#interact'));await expect(page.locator('#market-load-message')).toContainText('Opening Night Markets');await expect(page.locator('#market-load-retry')).toBeVisible({timeout:22000});await expect.poll(()=>state(page)).toMatchObject({mode:'town',marketOpening:false});await activate(page,page.locator('#market-load-retry'));await expect(page.locator('[data-market-stage="initiative"]')).toBeVisible({timeout:30000});release();await page.waitForTimeout(500);await expect(page.locator('[data-market-stage="initiative"]')).toHaveCount(1);await expect.poll(()=>state(page)).toMatchObject({mode:'market',marketOpening:false});}finally{release();}
});
test('cancelled entry releases movement and a late import does not navigate away from campus',async({page})=>{
 test.setTimeout(120000);let release;const held=new Promise(r=>release=r);await page.route('**/night-market.js?*',async r=>{await held;await r.continue().catch(()=>{});});try{await ready(page);await activate(page,page.locator('#interact'));await expect(page.locator('#market-load-panel')).toBeVisible();await activate(page,page.locator('#market-load-cancel'));await expect(page.locator('#market-load-panel')).toBeHidden();await expect.poll(()=>state(page)).toMatchObject({mode:'town',marketOpening:false});await expect(page.locator('#scene')).toBeFocused();await page.locator('#places-toggle').click();await page.locator('#home-destination').click();await page.waitForFunction(()=>document.querySelector('#location-title')?.textContent==='Home Base');release();await page.waitForTimeout(700);await expect(page.locator('#market-dialog')).toHaveCount(0);await expect.poll(()=>state(page)).toMatchObject({mode:'town',marketOpening:false});}finally{release();}
});
test('Juniper invitation uses readable desktop space and reachable small-screen controls',async({page},info)=>{
 test.setTimeout(120000);
 const phone=info.project.name==='phone';
 await page.setViewportSize(phone?{width:390,height:740}:{width:2047,height:979});
 await ready(page);await enter(page,'button');await startMara(page);
 const dialog=page.locator('#market-dialog');
 for(const width of phone?[390]:[2047,390]){
  await page.setViewportSize({width,height:width===390?740:979});
  await dialog.locator('.juniper-welcome-art').evaluate(i=>i.decode());
  const size=await dialog.evaluate(e=>({width:e.offsetWidth,height:e.offsetHeight,font:parseFloat(getComputedStyle(e.querySelector('.market-body')).fontSize),overflow:e.scrollWidth>e.clientWidth+1,imageWidth:e.querySelector('img').naturalWidth}));
  expect(size.overflow).toBe(false);
  expect(size.width).toBeLessThanOrEqual(page.viewportSize().width-27);
  expect(size.height).toBeLessThanOrEqual(page.viewportSize().height-29);
  await expect(dialog.locator('.juniper-welcome-art')).toBeVisible();
  expect(size.font).toBeGreaterThanOrEqual(15); // Compact invitation. Full teaching panel checked on replay below.
  expect(size.imageWidth).toBeGreaterThanOrEqual(1280);
  if(width===2047)expect(size.width).toBe(480);
  await page.screenshot({path:info.outputPath(`juniper-invitation-${width}.png`)});
  for(const name of ['Back to activities','Enter the market']){
   const control=page.getByRole('button',{name,exact:true});
   await control.scrollIntoViewIfNeeded();
   await expect(control).toBeInViewport({ratio:1});
  }
 }
 await action(page,'Enter the market');
 await expect(dialog).toBeHidden();
 await expect(page.locator('#scene')).toBeFocused();
});

test('a stale index without the new optional status panel still boots and enters safely',async({page})=>{test.setTimeout(120000);await page.route('**/playable-3d/?experience=sunday-markets',async r=>{const response=await r.fetch();const body=(await response.text()).replace(/<section id="market-load-panel"[\s\S]*?<\/section>/,'');await r.fulfill({response,body});});const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);await enter(page,'button');expect(errors).toEqual([]);});
test.describe('Phone touch navigation',()=>{
 test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
test('phone forward touch control physically walks into Markets again after return',async({page,context})=>{
 test.setTimeout(120000);await ready(page);const cdp=await context.newCDPSession(page);for(let visit=0;visit<2;visit++){const forward=page.locator('.thumb-stick'),box=await forward.boundingBox();expect(box).not.toBeNull();const x=box.x+box.width/2,y=box.y+box.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-box.height*.35,id:1}]});try{await page.locator('[data-market-stage="initiative"]').waitFor({timeout:25000})}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}await expect.poll(()=>state(page)).toMatchObject({mode:'market',marketOpening:false});await expect(page.locator('#classroom-gate')).toHaveCount(0);await startMara(page);await activate(page,page.getByRole('button',{name:'Enter the market',exact:true}));await expect(page.locator('#market-dialog')).not.toBeVisible();if(visit===0)await returnCampus(page);}await cdp.detach();
});
});
test('a mixed result can be revised, explained with Mara and finished with visible real progress',async({page},info)=>{
 test.setTimeout(240000);
 await observeMarketWalking(page);
 await ready(page);await enter(page,'button');await startMara(page);await action(page,'Enter the market');
 await walkToWorkbench(page);
 await expect(page.locator('.shift-deck button').filter({hasText:'Sign on the counter'})).toHaveAttribute('aria-pressed','true');
 await action(page,'Watch the next customers →');
 await expect(page.locator('#market-dialog-title')).toHaveText('Dinner rush · group 1',{timeout:25000});
 await action(page,'Adjust the setup');
 await action(page,'Sam greets arrivals');
 await action(page,'Watch the next customers →');
 await expect(page.locator('#market-dialog-title')).toHaveText('Dinner rush · group 2',{timeout:25000});
 await action(page,'Talk it through and hand over');
 await expect(page.locator('#market-dialog')).toHaveAttribute('data-market-teaching-stage','record');
 await finishMarketLearning(page);
 await expect(page.locator('#market-dialog-title')).toHaveText('Your experiment counts');
 await action(page,'Finish the shift · receive $18 and crew pass');
 await expect(page.locator('#market-dialog-title')).toHaveText('Juniper’s Kitchen · shift complete');
 await expect.poll(()=>state(page)).toMatchObject({market:{paid:true,consolidated:true,wallet:1800,tax:200,pass:true,initiativeEvidence:[]}});
 const {trials,events}=(await state(page)).market;
 expect(trials).toHaveLength(2);
 expect(trials.every(t=>t.inspected&&!t.outcome.effective)).toBe(true);
 expect(events.filter(e=>e==='pay')).toHaveLength(1);
 await page.screenshot({path:info.outputPath('shift-complete.png')});
 // The full-size teaching introduction is now under optional resources.
 await page.setViewportSize({width:2047,height:979});
 await action(page,'Replay the five behaviours');
 const dialog=page.locator('#market-dialog');
 await dialog.getByText('Optional help & resources',{exact:true}).click();
 await action(page,'Replay intro');
 await expect(dialog.locator('h2')).toHaveText('Meet the Juniper crew');
 await dialog.locator('.market-intro-image').evaluate(i=>i.decode());
 for(const width of [2047,390]){
  await page.setViewportSize({width,height:width===390?740:979});
  const size=await dialog.evaluate(e=>({width:e.offsetWidth,height:e.offsetHeight,font:parseFloat(getComputedStyle(e.querySelector('.market-body')).fontSize),overflow:e.scrollWidth>e.clientWidth+1,imageWidth:e.querySelector('img').naturalWidth}));
  expect(size.overflow).toBe(false);
  expect(size.width).toBeLessThanOrEqual(width-27);
  expect(size.height).toBeLessThanOrEqual(page.viewportSize().height-29);
  expect(size.font).toBeGreaterThanOrEqual(width===390?17:20);
  expect(size.imageWidth).toBeGreaterThanOrEqual(1280);
  if(width===2047)expect(size.width).toBeGreaterThanOrEqual(1000);
  const next=dialog.getByRole('button',{name:'Let’s take a look',exact:true});
  await next.scrollIntoViewIfNeeded();
  await expect(next).toBeInViewport({ratio:1});
 }
 expect((await state(page)).market.events).toEqual(events);
});
