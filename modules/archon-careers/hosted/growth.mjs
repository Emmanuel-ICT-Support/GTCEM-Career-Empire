import {legalMoves} from './board-rules.mjs';
export const key=p=>p.col+','+p.row;
export const tiers=[0,1,3,6,9,12];
export const score=(tiles,t)=>Object.values(tiles).filter(x=>x.holder===t).length;
export const tier=n=>tiers.filter(v=>v<=n).length-1;
export const moves=(p,pieces,tiles)=>legalMoves(p,pieces,{}).filter(m=>{
 const tile=tiles[key(m)];
 return !tile?.shield||tile.holder===p.team;
});
export function expire(tiles,actor){
 return Object.fromEntries(Object.entries(tiles).map(([k,t])=>[k,t.holder!==actor&&t.shield?{...t,shield:t.shield-1}:t]));
}
export function claim(tiles,pieces,at,team,choice){
 const next={...tiles},changed=[];
 function take(p){
   const id=key(p);
   if(next[id]?.shield&&next[id].holder!==team)throw Error('Protected');
   next[id]={col:p.col,row:p.row,holder:team,effect:choice,shield:choice==='permit'?2:(next[id]?.shield||0)};
   changed.push(id);
 }
 take(at);
 const neighbours=[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>({col:at.col+x,row:at.row+y})).filter(p=>p.col>=0&&p.row>=0&&p.col<8&&p.row<8&&!pieces.some(q=>key(q)===key(p)));
 const neutral=neighbours.filter(p=>!tiles[key(p)]);
 const rival=neighbours.find(p=>tiles[key(p)]&&tiles[key(p)].holder!==team&&!tiles[key(p)].shield);
 if(choice==='closure'&&rival)take(rival);
 else neutral.slice(0,choice==='route'?2:1).forEach(take);
 return {next,changed};
}

export function outcome(tiles,pieces,turn){
 for(const winner of ['A','B'])if(score(tiles,winner)>=12)return {winner,reason:'development'};
 const mobile=t=>pieces.some(p=>p.team===t&&moves(p,pieces,tiles).length);
 const rival=turn==='A'?'B':'A';
 if(!mobile(turn))return {winner:mobile(rival)?rival:'draw',reason:'blocked'};
 if(!pieces.some(p=>p.team===rival))return {winner:turn,reason:'blocked'};
 return null;
}
