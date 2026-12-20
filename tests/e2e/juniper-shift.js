import {expect} from '@playwright/test';
import {walkMarket} from './market-controls.js';

export async function action(page,name){
 const button=page.getByRole('button',{name,exact:true});
 await expect(button).toBeVisible();
 await button.click();
}

// Start inside the gate. Follow the actual route without setting actor or save state.
export async function walkToWorkbench(page){
 const go=(key,stop)=>walkMarket(page,'Key'+key,stop,15000);
 async function interact(key,text){
  await go(key,{selector:'#interact',text});
  await page.locator('#interact').click();
 }
 await interact('W','Chat with Mara');
 await action(page,'Pick up the napkins');
 await go('S',{axis:'z',limit:9});
 await interact('A','Fill napkin holder · table 1');
 await action(page,'Mara can help. She’s at the green counter.');
 await action(page,'Back to the tables');
 await interact('W','Fill napkin holder · table 2');
 await interact('W','Fill napkin holder · table 3');
 await go('D',{axis:'x',limit:0});
 await interact('W','Chat with Mara');
 await action(page,'Mention the queue');
 await action(page,'People who paid are still queuing');
 await action(page,'Try a pickup sign');
 await action(page,'Go to the workbench');
 await interact('D','Set up & test');
 await expect(page.locator('#market-dialog-title')).toHaveText('The next six orders');
}

export async function clearQueue(page){
 await action(page,'Sign on the path');
 for(const label of ['Sign on the path','Sam packs orders','Pickup at the side']){
  await expect(page.locator('.shift-deck button').filter({hasText:label})).toHaveAttribute('aria-pressed','true');
 }
 await action(page,'Watch the next customers →');
 await expect(page.locator('#market-dialog-title')).toHaveText('Juniper’s Kitchen · shift complete',{timeout:12000});
}
