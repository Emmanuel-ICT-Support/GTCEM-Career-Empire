import {test,expect,vi} from 'vitest';
import {incidentFilm} from '../../modules/archon-careers/hosted/incident-film.mjs';
import {createMatchClient} from '../../modules/archon-careers/hosted/parallel/gameplay/match-client.mjs';

test('all incident posters stay labelled and still under reduced motion or inactive playback',()=>{
 vi.stubGlobal('document',{createElement:()=>({style:{}})});let reduced=true;vi.stubGlobal('matchMedia',()=>({matches:reduced}));
 try{for(const [i,name]of ['missing-order','six-bowls','silent-till','spill-at-the-pass'].entries()){
  const film=incidentFilm(i,'Fictional incident '+name);expect(film.src).toContain(name+'-still.jpg');expect(film.alt).toBe('Fictional incident '+name);
  reduced=false;film.setActive(true);expect(film.src).toContain(name+'.gif');film.setActive(false);expect(film.src).toContain(name+'-still.jpg');reduced=true;
 }}finally{vi.unstubAllGlobals();}
});
test('disabled incident autoplay never starts animation',()=>{
 vi.stubGlobal('document',{createElement:()=>({style:{}})});vi.stubGlobal('matchMedia',()=>({matches:false}));
 try{const film=incidentFilm(0,'Fictional incident',false);film.setActive(true);expect(film.src).toContain('missing-order-still.jpg');}finally{vi.unstubAllGlobals();}
});
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject};};
function fixture(){const calls=[],states=[],busy=[],errors=[];const client=createMatchClient({request:(seat,action,signal)=>{const d=deferred();calls.push({seat,action,signal,...d});return d.promise;},onState:s=>states.push(s),onBusy:b=>busy.push(b),onError:e=>errors.push(e)});return {client,calls,states,busy,errors};}
test('a seat change aborts an old read and a late response cannot cross into the next seat',async()=>{
 const h=fixture();h.client.use('A');const old=h.client.update();h.client.use('B');expect(h.calls[0].signal.aborted).toBe(true);const next=h.client.update();h.calls[0].resolve({seat:'A',private:'fictional-old'});await old;expect(h.states).toEqual([]);h.calls[1].resolve({seat:'B'});await next;expect(h.states).toEqual([{seat:'B'}]);
});
test('a write supersedes a read while duplicate writes and polling stay serialized',async()=>{
 const h=fixture();h.client.use('A');const read=h.client.update();const write=h.client.update({type:'move'});expect(h.calls[0].signal.aborted).toBe(true);await h.client.update({type:'duplicate'});await h.client.update();expect(h.calls).toHaveLength(2);h.calls[0].resolve({stale:true});await read;expect(h.states).toEqual([]);h.calls[1].resolve({moved:true});await write;expect(h.states).toEqual([{moved:true}]);expect(h.busy.at(-1)).toBe(false);
});
test('a failed action reports its failure and releases the busy state for retry',async()=>{
 const h=fixture();h.client.use('A');const first=h.client.update({type:'move'});h.calls[0].reject(Error('fictional offline'));await first;expect(h.errors[0].message).toBe('fictional offline');expect(h.busy.at(-1)).toBe(false);const retry=h.client.update({type:'move'});expect(h.calls).toHaveLength(2);h.calls[1].resolve({ok:true});await retry;expect(h.states).toEqual([{ok:true}]);
});
