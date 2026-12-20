import {walkToWorkbench,clearQueue} from './juniper-shift.js';
import {startMarketShift,finishMarketLearning,optionalMarketAction} from './market-teaching-controls.js';
import {enterClassroomWhenAsked} from './market-controls.js';
import {test,expect} from '@playwright/test';
import {enterMarket,observeMarketWalking,walkMarket} from './market-controls.js';
const state=p=>p.evaluate(()=>JSON.parse(document.querySelector('#diagnostics').dataset.state||'{}'));
const click=(p,name)=>optionalMarketAction(p,name);
test('guest walks the initiative shift, compares the result and receives net wages once',async({page},info)=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('INITIATIVE_PAGE_ERROR',e.message);});await observeMarketWalking(page);
 await page.goto('/playable-3d/');await page.locator('#taster-skip').click();await expect.poll(()=>state(page),{timeout:30000}).toMatchObject({entryReady:true});await enterMarket(page);await expect.poll(()=>state(page),{timeout:30000}).toMatchObject({mode:'market'});
 await walkToWorkbench(page);
 await clearQueue(page);
 await expect.poll(()=>state(page)).toMatchObject({market:{paid:true,wallet:1800,tax:200,pass:true}});
 const earned=(await state(page)).market.events;
 expect(earned.filter(e=>e==='pay')).toHaveLength(1);
 await page.screenshot({path:info.outputPath('initiative-result.png')});
 await click(page,'Review the five behaviours');
 await finishMarketLearning(page);
 await expect(page.locator('#market-dialog-title')).toHaveText('Juniper’s Kitchen · shift complete');
 await expect(page.getByRole('button',{name:'Finish the shift · receive $18 and crew pass',exact:true})).toHaveCount(0);
 expect((await state(page)).market.events).toEqual(earned);
 await page.locator('.market-close').click();
 await page.locator('#exploration-stats-toggle').click();const panel=page.getByRole('region',{name:'Exploration tools'});await expect(panel).toContainText('Wallet $18.00');await expect(panel).toContainText('Community contributions $2.00');await expect(panel.locator('[data-market-item=crew-pass]')).toBeVisible();await page.screenshot({path:info.outputPath('initiative-earned-stats.png')});expect(errors).toEqual([]);await info.attach('initiative-journey',{body:JSON.stringify((await state(page)).market,null,2),contentType:'application/json'});
});

test.beforeEach(({page})=>{enterClassroomWhenAsked(page);});
