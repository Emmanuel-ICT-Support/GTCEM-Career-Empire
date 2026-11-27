import {restaurants} from './noodle-story.mjs';

export function playRestaurantShot(canvas, board, score, team, tiles, complete){
  const caption=document.createElement('figcaption');
  caption.textContent=restaurants[team].name+' · '+score.label+' · '+score.territories+' squares controlled';
  const figure=document.createElement('figure');
  figure.style.margin='0';
  canvas.replaceWith(figure);
  figure.append(canvas,caption);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=[3200,9000,8500,9000,12500][score.level]??3200;
  const start=performance.now();
  function draw(now){
    if(!canvas.isConnected)return;
    const progress=reduced?1:Math.min(1,(now-start)/duration);
    const painted=board.contentWindow?.paintRestaurantShot?.(canvas,team==='B'?1:0,score.level,tiles,progress);
    canvas.hidden=!painted;
    if(progress<1)requestAnimationFrame(draw);
    else complete();
  }
  requestAnimationFrame(draw);
}
