import {test,expect} from './campus-fixtures.js';

const state=async page=>JSON.parse(await page.locator('#diagnostics').getAttribute('data-state')||'{}');
for(const width of [1440,390])test(`Quiet Chapel, movement pause and campus return at ${width}px`,async({page},testInfo)=>{
 test.setTimeout(180000);await page.setViewportSize({width,height:900});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/playable-3d/');await expect(page.locator('#loading')).toBeHidden({timeout:120000});await page.locator('#places-toggle').click();await page.locator('#chapel-destination').click();await expect(page.locator('#scene')).toHaveAttribute('aria-label','Interactive ECC Chapel',{timeout:30000});await expect.poll(async()=>(await state(page)).mode).toBe('chapel');
 await page.waitForTimeout(4400);await page.screenshot({path:testInfo.outputPath(`ce-chapel-${width}.png`)});const before=(await state(page)).position;await page.keyboard.down('KeyW');await page.waitForTimeout(800);await page.keyboard.up('KeyW');await expect.poll(async()=>(await state(page)).position[2]).toBeLessThan(before[2]-.3);
 await expect(page.locator('#reflection-dialog')).toBeHidden();
 await expect(page.locator('#interact')).toHaveText('Return to campus');
 await page.removeLocatorHandler(page.locator('#helper-picker[open]'));
 await page.locator('#choose-helper').click();
 await expect(page.locator('#helper-picker')).toBeVisible();
 await page.waitForTimeout(1100);
 const paused=(await state(page)).position;
 await page.keyboard.down('KeyW');await page.waitForTimeout(1100);await page.keyboard.up('KeyW');
 expect((await state(page)).position).toEqual(paused);
 await page.locator('#helper-picker [data-cancel]').click();
 await expect(page.locator('#reflection-dialog')).toBeHidden();
 await page.locator('#places-toggle').click();await page.locator('#town-view').click();await expect(page.locator('#scene')).toHaveAttribute('aria-label','Interactive 3D town');await expect.poll(async()=>(await state(page)).position[2]).toBeCloseTo(-12+Math.cos(1.19)*4.7,0);await expect(page.locator('#interact')).toContainText('Enter Chapel');
 await page.locator('#places-toggle').click();await page.locator('#est-destination').click();await expect(page.locator('#scene')).toHaveAttribute('aria-label','Interactive EST Prep hall',{timeout:30000});await page.locator('#places-toggle').click();await page.locator('#chapel-destination').click();await expect(page.locator('#scene')).toHaveAttribute('aria-label','Interactive ECC Chapel');expect(errors).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
