'use strict';
const skills=[
 ['Being','proactive','Anticipate a need and act early.','Prepare extra bags before the crowd arrives','Check supplies before a busy shift','Library · Set out returns bins before school ends','Hotel · Prepare maps before a coach arrives','Lay out spare menus before the dinner rush'],
 ['Identifying ways to improve','current work practices','Find a better way to do a regular task.','Design a quicker way to sort orders','Propose a separate pickup lane','Clinic · Design a faster check-in form','Warehouse · Develop clearer shelf codes','Suggest colour coding the order tickets'],
 ['Vocalising','your opinions','Express your view or concern at work.','Share your view on the roster','Speak up about an unfair shift allocation','Office · State your preference at a team meeting','Salon · Voice a concern about noise','Tell the manager why you disagree with a decision'],
 ['Helping','fellow workers','Support a colleague with their workload.','Offer to pack for a busy colleague','Help Sam clear the backlog','Café · Help a teammate clear tables','Shop · Help a busy colleague fold stock','Give a teammate a hand with deliveries'],
 ['Seeking','more responsibilities','Ask to take on a wider role.','Ask to lead the next shift','Volunteer to train new starters','Gym · Ask to lead inductions','Museum · Volunteer to coordinate tours','Ask to manage the weekly stocktake'],
 ['Increased','efficiency','The team saves time or effort.','Fewer orders need to be remade','The kitchen serves more people per hour','Hotel · Guests check in twice as quickly','Library · Returns take half the time','The team spends less time sorting receipts'],
 ['Increased','empowerment and recognition','You gain credit or a say in decisions.','The manager credits you for the change','You get a say in how orders are packed','Clinic · The team publicly thanks you for the idea','Office · Your manager lets you decide the layout','The chef recognises your contribution'],
 ['To create','work opportunities (for example, promotion)','A new role becomes possible. Promotion is never guaranteed.','You are invited to apply for promotion','Your idea earns you a team leader interview','Museum · You are offered a paid guide role','Hotel · You are considered for promotion','You are offered a new paid training role']
];
const term=i=>skills[i].slice(0,2).join(' '),ways=[0,1,2,3,4],gains=[5,6,7],all=[...ways,...gains];
const routine=['Pack the orders on your list','Follow the recipe as instructed','Count stock as assigned','Read the prepared announcement','Fill the holders as directed','Complete the required cleaning checklist'];
const card=(i,text,yes=true)=>({i,text,yes});
function single(i,kind=0){
 const group=i<5?ways:gains,others=shuffle(group.filter(k=>k!==i));
 const n=kind===1?5:3;
 const targets=kind===2?[card(i,skills[i][1])]:[card(i,skills[i][n]),card(i,skills[i][n+1])];
 let wrong=others.map(k=>card(k,kind===2?skills[k][1]:skills[k][n],false));
 if(wrong.length<4-targets.length)wrong.push(card(-1,'the assigned tasks',false));
 return {title:kind===2?'Complete “'+skills[i][0]+' …”':term(i),hint:kind===2?'Find the phrase ending':'Catch both examples',cards:shuffle([...targets,...wrong.slice(0,4-targets.length)]),focus:i};
}
function campaign(){
 const [a,b,c,d,e]=shuffle(ways),[x,y,z]=shuffle(gains);
 const group=(title,hint,good,bad)=>({title,hint,cards:shuffle([...good,...bad])});
 const no=(k,text)=>card(k,text,false);
 const benefits=()=>group('Find the benefits of initiative','Collect outcomes, leave actions',gains.map(k=>card(k,term(k))),[no(b,term(b))]);
 return [
 [group('Find initiative keywords','Catch both keywords',[card(0,'Proactive'),card(2,'Vocalising opinions')],[no(-1,'Waiting for directions'),no(-1,'Following instructions')])],
 [single(a,2),single(e,2)],
 [group('Go beyond assigned work','Catch both examples of initiative',[card(b,skills[b][3]),card(c,skills[c][4])],shuffle(routine).slice(0,2).map(t=>no(-1,t)))],
 [single(d)],
 [benefits()],
 [group('Find the workplace benefits','Catch two results of initiative',[card(x,skills[x][3]),card(y,skills[y][4])],[no(a,skills[a][4]),no(e,skills[e][4])])],
 [single(b),single(c)],
 [single(z)],
 [single(e,1),single(x,1)],
 [group('Find the initiative behaviours','Finale · Collect the actions',[card(a,term(a)),card(d,term(d))],[no(x,term(x)),no(y,term(y))]),group('Find the benefits of initiative','Finale · Collect the outcomes',[card(z,skills[z][7]),card(y,skills[y][7])],[no(b,skills[b][7]),no(c,skills[c][7])]),single(a,1)]
 ];
}
function revisit(i){
 const others=shuffle((i<5?ways:gains).filter(x=>x!==i));
 const cards=[card(i,skills[i][7]),...others.slice(0,3).map(k=>card(k,skills[k][7],false))];
 if(cards.length<4)cards.push(card(-1,'Complete the usual assigned duties',false));
 return {title:term(i),hint:'Second look · Find one example',focus:i,cards:shuffle(cards)};
}
