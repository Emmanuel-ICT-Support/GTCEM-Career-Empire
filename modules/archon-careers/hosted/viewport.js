const get=id=>document.getElementById(id);
const guide=get('lobby-intro'),help=get('match-help');
get('replay-guide').onclick=()=>{
  document.body.classList.remove('choosing');
  const image=get('gameplay-preview'); image.src=image.dataset.animation;
};
get('rules-button').onclick=()=>{
  guide.classList.add('reading');
  guide.scrollTop=0;
};
function closeGuide(){
  guide.classList.remove('reading');
  help.open=false;
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeGuide()});

// Keep navigation outside the reading area so long answers remain reachable.
for(const panel of [get('lobby'),guide,help,get('stage')]){
  const overlay=panel===guide||panel===help;
  const bar=document.createElement('div');
  bar.className='page-controls'+(overlay?' floating':'');
  bar.hidden=true;
  bar.innerHTML='<button>‹ Back</button><span></span><button>Next ›</button>';
  const [back,status,next]=bar.children;
  if(overlay){
    const close=document.createElement('button');
    close.textContent='Close';
    close.onclick=closeGuide;
    bar.append(close);
    document.body.append(bar);
  }else panel.after(bar);
  let pending=false;
  function refresh(){
    pending=false;
    const height=panel.clientHeight;
    const end=panel.scrollHeight-height;
    const inactive=!height||(panel===help&&!help.open)||(panel===guide&&!guide.classList.contains('reading'));
    bar.hidden=inactive||(!overlay&&end<=2);
    if(bar.hidden)return;
    back.disabled=panel.scrollTop<=1;
    next.disabled=panel.scrollTop>=end-2;
    status.textContent=end>2?Math.round(100*Math.min(1,panel.scrollTop/end))+'%':'';
    back.hidden=next.hidden=end<=2;
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(refresh)}}
  back.onclick=()=>panel.scrollBy(0,-Math.max(1,panel.clientHeight-48));
  next.onclick=()=>panel.scrollBy(0,Math.max(1,panel.clientHeight-48));
  panel.addEventListener('scroll',schedule);
  panel.addEventListener('load',schedule,true);
  panel.addEventListener('toggle',schedule,true);
  new ResizeObserver(schedule).observe(panel);
  new MutationObserver(schedule).observe(panel,{subtree:true,childList:true,attributes:true,characterData:true});
  schedule();
}
