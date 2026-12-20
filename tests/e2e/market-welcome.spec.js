import {test,expect} from '@playwright/test';

for(const width of [1280,390])test(`Mara opening choices and shared offer ${width}`,async({page})=>{
 await page.setViewportSize({width,height:844});
 await page.goto('/tests/fixtures/discovery-panels.html');
 await page.evaluate(async()=>{
  document.body.innerHTML='<main id="experience"><canvas id="scene" tabindex="0"></canvas></main>';
  const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports:{three:'/playable-3d/vendor/three/build/three.module.js','three/addons/':'/playable-3d/vendor/three/examples/jsm/'}});document.head.append(map);
  const {createNightMarket}=await import('/playable-3d/night-market.js');const data=new Map();window.reviewMarket=createNightMarket({storage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},onPause(){},onClose(){}});reviewMarket.setVisible(true);
 });
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 const visit=(x,z)=>page.evaluate(([x,z])=>{
  const action=reviewMarket.interaction({x,z});
  if(!action)throw Error('Missing interaction at '+x+','+z);
  action.action();
 },[x,z]);
 const advance=seconds=>page.evaluate(async dt=>{
  const T=await import('three');
  reviewMarket.update(dt,dt,new T.PerspectiveCamera(),new T.Vector3(-6,0,9));
 },seconds);
 const state=()=>page.evaluate(()=>reviewMarket.snapshot());
 await page.locator('[data-market-route="mara"]').click();
 await expect(page.locator('#market-dialog-title')).toHaveText('Welcome to the Night Markets');
 await click('Enter the market');
 await visit(0,-3.6);
 await expect(page.locator('#market-dialog')).toContainText('Practice shift · $20 less $2 community tax. You take home $18.');
 await click('Maybe later');
 expect(await state()).toMatchObject({accepted:false,events:[],wallet:0});
 await visit(0,-3.6);
 await click('Pick up the napkins');
 await visit(-6,9);
 await advance(3);
 await click('I’ll check with Mara for you.');
 await click('Back to my shift');
 await visit(0,-3.6);
 await click('The customer at table one has a ready notification. Where do they collect?');
 await click('Thanks, I’ll let them know.');
 await visit(-4.4,8.7);
 await click('No. Show your order number at pickup on the right, beside Sam.');
 await click('Back to my shift');
 await visit(-3,4);
 await advance(10);
 await click('Speak to Mara');
 await click('I’ve noticed something in the queue.');
 await click('Not much. Everyone’s just lining up for their food.');
 await click('Watch again');
 await advance(10);
 await click('Speak to Mara');
 await click('I’ve noticed something in the queue.');
 await click(width===390?'Customers can’t find pickup':'People who paid are still queuing');
 await click('Try a pickup sign');
 await click('Finish the tables');
 expect(await state()).toMatchObject({accepted:false,wallet:0});
 await visit(-6,6);
 await visit(-6,3);
 await visit(0,-3.6);
 await click('Try the change we discussed');
 const result=await state();
 expect(result).toMatchObject({accepted:true,observed:true,wallet:0,trials:[],paid:false});
 for(const event of ['start','one','customerAnswer','watch','proposal','two','three','trial']){
  expect(result.events.filter(e=>e==='gig:'+event)).toHaveLength(1);
 }
 await visit(-3,4);
 await click('Replay the opening queue');
 await advance(10);
 await expect(page.locator('#market-dialog')).toContainText('What you observed');
 expect((await state()).events).toEqual(result.events);
 expect(await page.locator('#market-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
});
