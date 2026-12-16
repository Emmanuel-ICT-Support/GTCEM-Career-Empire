export function setupCards(dialog,selects,rows,form,preview,run,refresh){
 const deck=document.createElement('div');deck.className='shift-deck';
 const advanced=document.createElement('details');
 advanced.innerHTML='<summary>Fine-tune the stall</summary>';
 const button=(parent,label,action)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b;
 };
 const ideas=[
  ['Sign on the path',{sign:'pickup',position:'approach'}],
  ['Sign on the counter',{sign:'pickup',position:'counter'}],
  ['Sam greets arrivals',{helper:'greet'}],
  ['Move pickup to the front',{collection:'front'}]
 ];
 if(selects.helper.value!=='packing')ideas.push(['Sam returns to packing',{helper:'packing'}]);
 if(selects.collection.value==='front')ideas.push(['Return pickup to the side',{collection:'side'}]);
 const buttons=[];
 const initial=Object.fromEntries(Object.entries(selects).map(([k,v])=>[k,v.value]));
 for(const [label,change] of ideas){
  const b=button(deck,label,()=>{
   for(const [k,v] of Object.entries({...initial,...change}))selects[k].value=v;
   refresh();buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
  });buttons.push(b);
 }
 form.before(deck);
 for(const [key,row] of Object.entries(rows)){
  advanced.append(row);
  const select=selects[key];select.hidden=true;
  const options=document.createElement('div');options.className='shift-options';
  const group=document.createElement('fieldset'),legend=document.createElement('legend');
  legend.textContent=select.getAttribute('aria-label');group.append(legend,options);
  row.replaceWith(group);group.append(select);rows[key]=group;
  for(const item of select.options){
   const b=button(options,item.textContent,()=>{
    select.value=item.value;buttons.forEach(el=>el.setAttribute('aria-pressed','false'));refresh();
   });b.dataset.value=item.value;
  }
 }
 form.after(advanced);
 const redraw=()=>{
  refresh();
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(Object.entries(ideas[i][1]).every(([k,v])=>selects[k].value===v))));
  for(const [key,row] of Object.entries(rows))for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.value===selects[key].value));
 };
 deck.addEventListener('click',redraw);advanced.addEventListener('click',redraw);
 run.textContent='Watch the next customers →';redraw();buttons[0].focus({preventScroll:true});dialog.scrollTop=0;
}

export function celebrate(dialog,title,copy){
 const badge=document.createElement('div');badge.className='shift-award';
 const heading=document.createElement('strong');heading.textContent=title;
 const sub=document.createElement('span');sub.textContent=copy;badge.append(heading,sub);
 dialog.querySelector('.market-body').before(badge);
}
