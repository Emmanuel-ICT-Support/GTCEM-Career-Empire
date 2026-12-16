import {showMarketAccessLinks} from './market-access.mjs?v=destination-loading-20261119';
import {browserRun,createRun} from './game-session.mjs?v=guest-first-20261012';
import {createTasterIntro} from './intro-taster.mjs?v=est-wall-entry-20261111';
import {loadProfiles} from './profiles.js?v=named-students-20261011';
const params=new URLSearchParams(location.search),quiet=params.get('mode')!=='full'&&!params.has('experience')&&!params.has('outfit')&&!params.has('view');
const accessMode=params.get('marketAccess')==='2d';
const run=accessMode?createRun({id:crypto.randomUUID(),baseURL:location.href}):await browserRun();window.CareerEmpireGameRun=run;
if(quiet&&!accessMode){const state=loadProfiles(run.storage),bridge={};const intro=createTasterIntro({profile:state.activeId,storage:run.storage,onPause:()=>bridge.pause?.(),onResume:()=>bridge.resume?.(),onSkipExploration:()=>{if(bridge.skipExploration)bridge.skipExploration();else bridge.skipExplorationRequested=true;},focusTarget:document.querySelector('#scene')});window.CareerEmpireIntro={intro,bridge};let progress;try{progress=JSON.parse(run.storage.getItem('ce-missing-frame-local-review-v1'));}catch{}intro.showIfDue(progress);document.documentElement.dataset.introShellMs=String(Math.round(performance.now()));}
(accessMode?import('./market-access-page.mjs?v=destination-loading-20261119').then(m=>m.mountMarketAccess({run})):import('./app.js?v=mara-notes18')).catch(error=>{document.querySelector('#loading-message').textContent='The outdoor scene could not finish loading. Your browser saves have not been changed. Reload to retry.';document.querySelector('#avatar-retry').hidden=false;document.querySelector('#avatar-retry').onclick=()=>location.reload();showMarketAccessLinks(document);console.error(error);});
