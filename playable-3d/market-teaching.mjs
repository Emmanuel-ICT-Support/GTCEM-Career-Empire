import {INITIATIVE_BEHAVIOURS,INITIATIVE_ACTIONS} from './market-initiative.mjs?v=terms21';
import {describePlan} from './night-market-agency.js?v=initiative-arcade-20261014';

export const MARKET_BEHAVIOUR_EXAMPLES=Object.freeze([
 'Before the next group arrives, notice that the collection bags may run out and alert Mara. Checking whether supplies are already arranged avoids making an assumption; Mara controls purchasing.',
 'Compare how customers use ordering and collection. Suggest a clearer sign or a suitable collection position, try it within the agreed boundaries, and check packing as well as customer access.',
 'Tell Mara what you noticed and explain the information behind your suggestion. Listen to the crew’s reasons and discuss a small trial instead of silently taking over.',
 'Ask Sam what support would be useful and check your current priorities. Sorting empty bags together can help; food handling and payments stay with the trained crew.',
 'Ask Mara for supervised order-number checking and the training it needs. Finish or hand over your current task first. Ask about missing orders; do not take on payments or food substitutions.'
]);
export const MARKET_BEHAVIOUR_CHECKS=Object.freeze([
 {prompt:'Why does the packaging example show being proactive?',reason:'It anticipates a likely shortage and raises it before work is disrupted.',other:'It means buying supplies yourself without checking.',feedback:'Anticipating a need and alerting Mara early is being proactive. Checking existing arrangements avoids an assumption, and purchasing stays with the person authorised to do it.'},
 {prompt:'Why does comparing the sign or collection position show identifying ways to improve current work practices?',reason:'It investigates a possible improvement and checks the effect on the whole job.',other:'Any change is an improvement if the collection queue looks shorter.',feedback:'An improvement needs a reason and a check of its effect. Customer access may improve while packing slows down. Compare both and respect why the current practice exists.'},
 {prompt:'Why does discussing the suggestion with Mara show vocalising your opinions?',reason:'It shares an informed idea constructively and listens to the crew’s reasons.',other:'It means insisting on your idea or changing the roles without agreement.',feedback:'Vocalising your opinions involves constructive ideas, feedback or suggestions. Explain the information behind the idea and listen to other views; speaking most forcefully or taking over is not the aim.'},
 {prompt:'Why does sorting empty bags with Sam show helping fellow workers?',reason:'It offers useful support, checks priorities and stays within safe roles.',other:'It means doing Sam’s tasks for him, including jobs you have not been trained for.',feedback:'Helping fellow workers responds to support that is actually useful. Agree priorities and safe methods; helping does not require taking over food handling or other work beyond your training.'},
 {prompt:'Why does asking for supervised order-number training show seeking more responsibilities?',reason:'It asks for a suitable new task, training and agreed limits.',other:'It means taking charge of payments immediately to prove you can do more.',feedback:'Seeking more responsibilities includes asking for suitable tasks or training. Agree limits and workload with Mara first. Untrained payment handling or too much responsibility too soon can cause mistakes and stress.'}
]);
export function behaviourCheckFeedback(index,choice){const item=MARKET_BEHAVIOUR_CHECKS[index];return item&&['reason','other','unsure'].includes(choice)?(choice==='unsure'?'Consider this explanation: ':choice==='other'?'Compare the boundary: ':'That explanation connects the example: ')+item.feedback:null;}
export const TRANSFER_CASE=Object.freeze({
 text:'In a bike workshop, a new colleague is struggling with a heavy box. You are not trained to lift it and your own job is about to begin. What is a thoughtful first step?',
 choices:[
  {id:'alone',text:'Lift it alone and reorganise the store without asking',feedback:'Acting quickly is not enough. Untrained lifting can hurt someone, and changing a workplace without agreement can create another problem. Ask what help is needed, check priorities and seek a safe method or trained support.'},
  {id:'support',text:'Ask what support is needed, check priorities and seek a safe method or trained help',feedback:'That’s a useful first step. Helping fellow workers can include asking and coordinating safe support. Raising the concern early can also show being proactive and vocalising your opinions. It does not mean doing an unsafe lift yourself.'},
  {id:'takeover',text:'Take over the colleague’s work to prove you deserve more responsibility',feedback:'Seeking more responsibilities includes asking for training, agreement and a manageable workload. Taking over can overload you or undermine the colleague. Offer suitable support and agree priorities first.'},
  {id:'unsure',text:'I’m not sure yet — help me reason it through',feedback:'Start with what you notice, then ask what support is needed. Check your priorities and involve someone trained in a safe method. Initiative can mean seeking support before acting; it does not require having every answer immediately.'}
 ]
});
// Shared by the live tracker, Mara, the case note and the certificate.
export function practiceEvidence(s){
 const rows=Array.from({length:5},()=>[]);
 const has=k=>s.events?.includes('gig:'+k),add=(i,text,hint=false)=>rows[i].push({text,hint});
 if(has('ask'))add(0,'You checked what a waiting customer needed before they came to you.');
 else if(has('customerChecked'))add(0,'You offered to find out where to collect and checked with Mara instead of guessing.');
 if(has('stock'))add(0,'You spotted two bags for six orders and alerted Mara before Sam ran out.');
 if(has('report'))add(2,'You told Mara that people who had already paid were queuing.',has('hint'));
 if(has('help'))add(3,'You sorted bags so Sam could keep packing.');
 if(has('training'))add(4,'You asked Mara to teach you a new duty under supervision.');
 const changed=s.trials?.filter(t=>t.plan.sign!=='none'||t.plan.helper!=='packing'||t.plan.collection!=='side')||[];
 if(changed.length){
  const t=changed.at(-1),r=t.outcome;
  const method=t.plan.sign!=='none'?(t.plan.position==='approach'?'a sign on the approach':'a sign at the counter'):t.plan.helper==='greet'?'Sam greeting customers':t.plan.helper==='collect'?'Sam handing out orders':'a different pickup point';
  add(1,'You tested '+method+'. '+r.pickup+' of 4 found pickup and '+r.packed+' of 6 bags were ready.',has('hint'));
 }
 for(const e of s.initiativeEvidence||[]){
  const a=INITIATIVE_ACTIONS[e.action];if(!a)continue;
  add(e.action==='sign'?2:a.behaviour,a.action,e.support==='with-hint');
 }
 const p=s.practice||{};
 if(p.stock)add(0,'You checked supplies before the next group arrived.');
 if(p.team)add(3,'You sorted the spare bags and kept Sam on the packing bench.');
 if(p.lead)add(4,'You took responsibility for coordinating a new rush with Mara.');
 if(p.plan)add(2,'You explained the new arrangement to the crew.');
 if(p.test)add(1,'You ran the new arrangement and checked all three results.');
 return rows;
}
export function recordedTrial(state){
 const trial=state.trials?.at(-1),has=k=>state.events?.includes('gig:'+k);
 if(!trial&&!state.paid)return null;
 const actions=practiceEvidence(state).flat().map(e=>({text:e.text,support:e.hint?'with-hint':'learner-choice'}));
 if(has('customerAnswer'))actions.push({text:'You returned to table one and showed the customer where to collect.',support:'follow-through'});
 return {number:state.trials.length,plan:trial?describePlan(trial.plan):'Dining area',facts:trial?[...trial.outcome.facts]:['All three tables ready.'],inspected:!!trial?.inspected,information:[['Customer',state.listened||has('ask')||has('customerAnswer')],['Queue',state.observed||has('watch')],['Sam',state.learned||has('sam')]].map(([label,used])=>label+(used?' · checked':' · still to explore')),actions};
}
export function behaviourConnection(state,index){
 const examples=practiceEvidence(state)[index];
 if(examples.length)return {status:examples.every(x=>x.hint)?'With a clue from Mara':'From your shift',detail:examples.map(x=>x.text+(x.hint?' Mara gave you a clue.':'')).join(' ')};
 if(index===1&&state.events?.includes('gig:proposal'))return {status:'Idea proposed',detail:'You suggested a change. How would you test whether it helped?'};
 return {status:'Try this next',detail:MARKET_BEHAVIOUR_EXAMPLES[index]};
}
export function transferFeedback(id){return TRANSFER_CASE.choices.find(c=>c.id===id)?.feedback||null;}


// Read-only display of existing game milestones; no new saved event or assessment outcome.
export function marketShiftProgress(s={}){
 const trial=Boolean(s.trials?.length),review=!!s.practice?.review,paid=Boolean(s.paid);
 return [{id:'trial',label:trial?'Trial complete':'Tables ready',complete:trial||paid,current:!trial&&!paid},{id:'review',label:'Learning review',complete:review,current:(trial||paid)&&!review},{id:'finish',label:'Practice pay',complete:paid,current:review&&!paid}];
}
export function appendMarketShiftProgress(dialog,s){
 const document=dialog.ownerDocument,list=document.createElement('ol');list.className='market-shift-progress';list.setAttribute('aria-label','Your Market shift progress');
 for(const step of marketShiftProgress(s)){const item=document.createElement('li');item.dataset.progressStep=step.id;item.dataset.status=step.complete?'complete':step.current?'current':'later';if(step.current)item.setAttribute('aria-current','step');const title=document.createElement('strong'),status=document.createElement('span');title.textContent=step.label;status.textContent=step.complete?'Done':step.current?'Next':'Still to come';item.append(title,status);list.append(item);}
 dialog.querySelector('.market-shift-progress')?.remove();dialog.querySelector('#market-dialog-title').after(list);return list;
}

// Presentation only: no score, timer, new saved event or competence award.
export function createMarketTeaching({show,dialog,state,complete,onMissingTrial,close,resources=()=>[]}){
 let step=0,signature='',answer=null,checks={};
 const insert=node=>dialog.querySelector('.market-choices').before(node);
 function card(title,body,className=''){const item=document.createElement('section');item.className='market-teaching-card '+className;const heading=document.createElement('h3'),copy=document.createElement('p');heading.textContent=title;copy.textContent=body;item.append(heading,copy);return item;}
 function decorate(stage,{previous=false}={}){
  dialog.classList.add('market-teaching');dialog.dataset.marketTeachingStage=stage;appendMarketShiftProgress(dialog,state());
  const primary=dialog.querySelector('.market-choices button');if(primary){primary.classList.add('market-teaching-primary');primary.dataset.teachingPrimary='true';}
  const items=resources();if(items.length||previous){const optional=document.createElement('details');optional.className='market-teaching-resources';const summary=document.createElement('summary');summary.textContent='Optional help & resources';optional.append(summary);if(previous){const back=document.createElement('button');back.textContent='Previous part';back.onclick=()=>{step=Math.max(0,step-1);render();};optional.append(back);}for(const [label,action]of items){const button=document.createElement('button');button.textContent=label;button.onclick=action;optional.append(button);}dialog.querySelector('.market-choices').after(optional);}
  const heading=dialog.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});dialog.scrollTop=0;
 }
 dialog.addEventListener('keydown',event=>{if(!dialog.classList.contains('market-teaching')||event.key!=='Tab')return;const items=[...dialog.querySelectorAll('button,a,input,summary,[tabindex]')].filter(e=>!e.disabled&&e.tabIndex>=0&&e.getClientRects().length);if(!items.length)return;const first=items[0],last=items.at(-1);if(event.shiftKey&&(document.activeElement===first||document.activeElement===dialog.querySelector('h2'))){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
 function next(){step++;render();}
 function render(){
  const s=state(),record=recordedTrial(s);if(!record?.inspected&&!s.paid)return onMissingTrial();
  if(step===0){
   const result=s.trials.at(-1)?.outcome;
   show('Mara · What made the difference?',!result?'“You finished the tables. What did you choose to do for someone else?”':result.pickup===4?'“All four phone customers found pickup. How did your idea help?”':'“Some people still had to wait. What would you change next?”', [['Explore the five ways',next]]);
   const recap=document.createElement('details');
   recap.innerHTML='<summary>Look back at my shift</summary>';
   recap.append(card('My setup',record.plan),card('What changed',record.facts.join(' ')),card('What I checked',record.information.join(' · ')));
   for(const e of record.actions)recap.append(card(e.support==='with-hint'?'With a hint':'My contribution',e.text));
   insert(recap);
   decorate('record');return;
  }
  if(step>=1&&step<=5){
   const index=[1,2,0,3,4].sort((a,b)=>Number(!!practiceEvidence(s)[b].length)-Number(!!practiceEvidence(s)[a].length))[step-1],b=INITIATIVE_BEHAVIOURS[index],connection=behaviourConnection(s,index);
   const check=checks[index]||{choice:null,reviewed:false},question=MARKET_BEHAVIOUR_CHECKS[index];
   show(b.term[0].toUpperCase()+b.term.slice(1),b.meaning,[[check.reviewed?(step<5?'Next behaviour':'See a worked example'):'Check this example',check.reviewed?next:()=>{if(check.choice){check.reviewed=true;checks[index]=check;render();}},!check.reviewed&&!check.choice]],`Example ${step} of 5 · Think about what you did and why.`);
   const advice=document.createElement('details');
   advice.innerHTML='<summary>My shift and role boundaries</summary>';
   advice.append(card('Another example',MARKET_BEHAVIOUR_EXAMPLES[index]),card('Keep in mind',b.boundary));
   insert(card(connection.status,connection.detail));
   if(check.reviewed){const feedback=card('Let’s compare',behaviourCheckFeedback(index,check.choice));feedback.setAttribute('role','status');insert(feedback);}
   else {const field=document.createElement('fieldset');field.className='market-transfer-options';const legend=document.createElement('legend');legend.textContent=question.prompt;field.append(legend);const options=[['reason',question.reason],['other',question.other]];if((index+record.number+Math.floor(index/2))%2)options.reverse();options.push(['unsure','I’m not sure yet — show an explanation']);for(const [value,text]of options){const label=document.createElement('label'),input=document.createElement('input'),copy=document.createElement('span');input.type='radio';input.name='market-behaviour-check';input.value=value;input.checked=check.choice===value;input.onchange=()=>{check.choice=value;checks[index]=check;dialog.querySelector('[data-teaching-primary]').disabled=false;};copy.textContent=text;label.append(input,copy);field.append(label);}insert(field);}
   insert(advice);decorate('behaviour-'+step,{previous:true});return;
  }
  if(step===6){
   show('Before the next rush','Imagine there are two collection bags left and six orders on the way. What could you do?',[['Try a different workplace',next]],'Asking for support can come before taking action. Use information, agreement and a check of what happened to explain a useful first step.');
   const examples=[['What is happening?','Two bags remain; six orders are expected. The crew may run short.'],['What information or support is needed?','Ask Mara what is already arranged. She controls purchasing and can check the spare supplies.'],['What is a useful, agreed response?','Agree a safe contribution, such as helping sort empty bags within your role.'],['What should be checked afterwards?','Check that the crew has what it needs and that the walkway remains clear.']];
   insert(card('Why initiative can matter','Useful initiative may bring greater autonomy or recognition, improve work efficiency, and support employment or advancement opportunities. These are possible benefits, not automatic rewards. A change can also create costs for colleagues, so check what happened.'));
   const grid=document.createElement('details');grid.innerHTML='<summary>See how Mara would handle it</summary>';for(const [title,text]of examples)grid.append(card(title,text));insert(grid);const context=document.createElement('details');context.className='market-teaching-resources';const label=document.createElement('summary'),source=document.createElement('a');label.textContent='Curriculum connection';source.href='https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0008/1262159/Careers-and-Employability-General-Year-12-Syllabus-for-teaching-from-2027.PDF#page=13';source.target='_blank';source.rel='noopener';source.textContent='2027 Year 12 syllabus · Unit 3 Enterprising behaviours · printed page 9';context.append(label,source);insert(context);decorate('worked',{previous:true});return;
  }
  if(step===7){
   show('Try another workplace',TRANSFER_CASE.text,[['Check my thinking',()=>{if(answer)next();},!answer]],'Pick a first step. Unsure? You can ask for help. We’ll talk through every choice.');
   const field=document.createElement('fieldset');field.className='market-transfer-options';const legend=document.createElement('legend');legend.textContent='What would you do first?';field.append(legend);
   for(const item of TRANSFER_CASE.choices){const label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');input.type='radio';input.name='market-transfer';input.value=item.id;input.checked=answer===item.id;input.onchange=()=>{answer=item.id;dialog.querySelector('[data-teaching-primary]').disabled=false;};text.textContent=item.text;label.append(input,text);field.append(label);}insert(field);decorate('application',{previous:true});return;
  }
  show('Let’s compare',transferFeedback(answer),[['Finish my review',complete]],'Initiative can start with a small, useful step. Check what’s needed, agree what you can do, and ask for support.');decorate('feedback',{previous:true});
 }
 function debrief({restart=false}={}){const r=recordedTrial(state());const key=JSON.stringify(r);if(restart||step>=8||key!==signature){signature=key;step=0;answer=null;checks={};}render();}
 return {debrief,snapshot:()=>({stage:dialog.dataset.marketTeachingStage||null,step,answer,answerSaved:false})};
}
