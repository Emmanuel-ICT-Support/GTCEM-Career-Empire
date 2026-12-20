// Presentation of existing authoritative match fields; no additional saved state.
export const restaurants = Object.freeze({A:{name:'Juniper’s Kitchen',short:'Juniper',colour:'#2acdb4'},B:{name:'Lantern Noodles',short:'Lantern',colour:'#e17c63'}});
export const staff = Object.freeze({
 EL:{name:'Owner',move:'One square in any direction',kit:'Service notebook'},
 CP:{name:'Chef',move:'One square diagonally',kit:'Chef whites and kitchen tools'},
 NS:{name:'Waiter',move:'One square straight',kit:'Order-taking device'},
 SD:{name:'Kitchen Hand',move:'One square forward; challenge diagonally forward',kit:'Prep basket and green apron'},
 RE:{name:'Cashier',move:'One square in any direction',kit:'Payment terminal and waist apron'},
 EC:{name:'Cleaner',move:'One square forward; challenge diagonally forward',kit:'Cleaning bucket and products'},
});
const incidents=[
 ['The missing order','🛎️　🍜　🎟️','The pickup bell rings and calls ticket number 18, but TWO people reach for bowl 18, not one. One has waited twenty minutes. Behind them, the queue spills into the next stall.','You’re the waiter. What would you do, and why?'],
 ['Six bowls left','🥣　🍜　👥','The chef lifts the stockpot lid. Six serves of broth remain and eight tickets are already paid for. The cashier is about to take another order.','You’re the chef. What would you do, and why?'],
 ['The silent till','💳　📵　🎟️','The reader goes dark just as a customer taps. Their phone shows a pending payment. The next customer holds out a card.','You’re the cashier. What would you do, and why?'],
 ['Spill at the pass','🥤　💦　🍜','A drink hits the tiles. A waiter carrying hot bowls is heading straight for the puddle while the customer searches for napkins.','You’re the cleaner. What would you do, and why?']
];
// SCSA Careers and Employability General Year 12, Unit 3: ways to show initiative at work.
const initiativeHints=[
 ['Being proactive','Identifying ways to improve current work practices'],
 ['Vocalising your opinions','Being proactive'],
 ['Seeking more responsibilities','Being proactive'],
 ['Helping fellow workers','Being proactive']
];
const skillHints=[
 ['Communication · Active listening','Problem solving · Generate options'],
 ['Problem solving · Decision-making model','Communication · Audience and purpose'],
 ['Problem solving · Open and closed questions','Critical thinking · Compare information'],
 ['Time management · Reassess priorities','Teamwork · Roles and responsibilities']
];
const examples=['I’d say, “Give me a moment to check both tickets so you get the right meal.” I’d hold the bowl and match the tickets to the kitchen docket. If one meal is missing, I’d ask the chef for its timing and update the waiting customer myself. For the next pickup I’d check the number and dish together.', 'I’d tell the cashier we have six serves left and ask them to pause new broth orders. I’d check the paid tickets in order, confirm alternatives with the owner and give affected customers a choice and an honest wait time.', 'I’d ask the customer to hold off tapping again. I’d tell the supervisor what the reader and phone showed and ask them to check the transaction. I’d offer to explain the delay to the queue and update the customer when we know the result.', 'I’d call to the waiter to stop before the wet patch, then stand where I could redirect customers. I’d ask a coworker to bring the sign and mop so the spill stays guarded. I’d reopen the path once it was dry.'];
const storyFrames=[
 [['🛎️','Pickup bell'],['🎟️ 18','First customer'],['🎟️ 18','Same number']],
 [['🍲 ×6','Serves left'],['🎟️ ×8','Paid orders'],['🙋','Next customer']],
 [['💳','Card tapped'],['📵','Reader goes dark'],['📱','Payment pending']],
 [['🥤','Cup tips'],['💧','Wet tiles'],['🍜','Hot bowls approaching']]
];
export function cardForMatch(match){
 if(!match.card||!Number.isSafeInteger(match.duelCount)||match.duelCount<1)return null;
 const index=(match.duelCount-1)%incidents.length;
 const [title,,situation,question]=incidents[index];
 const card={title,prompt:situation+' '+question,initiative:initiativeHints[index],hints:skillHints[index],frames:storyFrames[index]};
 if(['resolved','territory','ended'].includes(match.phase))card.note=examples[index];
 return card;
}
export function restaurantProgress(tiles={}){
 const count={A:0,B:0};
 for(const tile of Object.values(tiles))if(tile&&Object.hasOwn(count,tile.holder)&&['route','closure','permit'].includes(tile.effect))count[tile.holder]++;
 return Object.fromEntries(['A','B'].map(team=>{const own=count[team],other=count[team==='A'?'B':'A'];
  return [team,{territories:own,level:Math.min(4,own),momentum:own-other,customers:Math.max(1,Math.min(9,3+own-other)),brightness:Math.max(.35,Math.min(1.65,.8+own*.15-other*.09)),label:['Noodle cart','Pop-up noodle stall','Noodle van','Noodle bar','Night market favourite'][Math.min(4,own)]}];
 }));
}
