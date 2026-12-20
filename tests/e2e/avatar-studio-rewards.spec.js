import {test,expect} from './campus-fixtures.js';

// Fictional account contract only; this checks the real editor and GPU, not
// real sign-in, the earning journey or institutional persistence acceptance.
for(const viewport of [{width:1280,height:720},{width:1366,height:768},{width:390,height:844}]){
 test(`earned wardrobe saves, undoes and returns at ${viewport.width}`,async({page})=>{
  test.setTimeout(180000);await page.setViewportSize(viewport);
  await page.addInitScript(()=>{
   localStorage.setItem('ce-player:e2e-owned:ce-discovery-journey-v1',JSON.stringify({discoveries:{oval:{id:'oval'}}}));
   localStorage.setItem('ce-player:e2e-owned:ce-studio-practice-v1','31');
  });
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/playable-3d/?mode=full');
  await expect(page.locator('#loading')).toBeHidden({timeout:120000});
  await page.locator('#places-toggle').click();await page.locator('#studio-view').click();
  await expect(page.locator('#save-avatar')).toBeEnabled({timeout:60000});
  await expect(page.getByLabel('Character',{exact:true}).locator('option')).toHaveCount(8);
  await page.getByRole('button',{name:'Switch to Dress ups',exact:true}).click();
  await expect(page.getByLabel('Hairstyle',{exact:true})).toBeVisible();
  await expect(page.getByLabel('Occupational outfit',{exact:true}).locator('option')).toHaveCount(17);
  await page.getByLabel('Occupational outfit',{exact:true}).selectOption('0');
  await page.getByLabel('Hairstyle',{exact:true}).selectOption('wave');
  await page.getByLabel('Top hex colour',{exact:true}).fill('#123ABC');
  await page.getByLabel('Top hex colour',{exact:true}).press('Tab');
  await expect(page.getByLabel('Top hex colour',{exact:true})).toHaveValue('#123ABC');
  await page.locator('#undo').click();
  await expect(page.getByLabel('Top hex colour',{exact:true})).not.toHaveValue('#123ABC');
  await page.locator('#redo').click();
  await expect(page.getByLabel('Top hex colour',{exact:true})).toHaveValue('#123ABC');
  await expect(page.locator('#save-avatar')).toBeEnabled({timeout:30000});
  await page.screenshot({path:test.info().outputPath('earned-wardrobe.png')});
  await page.locator('#save-avatar').click();await expect(page.locator('#studio-panel')).toBeHidden();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ce-player:e2e-owned:career-empire-3d-profiles-v2-tripo')));
  expect(saved.profiles.find(p=>p.id===saved.activeId).studioLook.fabric).toBe('#123ABC');
  expect(errors).toEqual([]);
 });
}
