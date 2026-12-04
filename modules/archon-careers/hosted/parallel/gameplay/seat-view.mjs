// Rows increase towards Juniper. Rotate the camera only, never the game state.
export function seatView(role,mode='auto'){
  const side=role==='B'?-1:1;
  const preset=mode==='auto'?(role==='Judge'?'overview':'player'):mode;
  const [height,distance]={eye:[1.14,5.25],player:[10.4,8.6],overview:[13,4.6],market:[8.2,13.5]}[preset];
  return {x:0,y:height,z:side*distance,focusZ:-side*(preset==='market'?2.2:.55),side};
}
