export const motifs=['Lantern Lane','Koi Canal','Blossom Walk'];
function lantern(id){
 const brass=`url(#${id}-gold)`;
 return `<defs><radialGradient id="${id}-paper" cx=".40" cy=".46" r=".65">
   <stop stop-color="#fff3a0"/><stop offset=".32" stop-color="#ffbb47"/><stop offset=".59" stop-color="#ff633d"/><stop offset=".83" stop-color="#e92f49"/><stop offset="1" stop-color="#891638"/>
 </radialGradient></defs>
 <g stroke-linecap="round" stroke-linejoin="round">
   <path d="M44 32q0-10 6-10t6 10" fill="none" stroke="${brass}" stroke-width="1.6"/>
   <path d="M39 32Q50 29 61 32C78 38 77 58 63 65Q51 71 37 65C22 58 22 39 39 32Z" fill="url(#${id}-paper)" stroke="#722440" stroke-width="1.15"/>
   <g fill="none" stroke="#922442" stroke-width="1" opacity=".78">
     <path d="M38 34C25 43 26 58 39 65M44 33C34 42 34 58 44 66M56 33C66 41 67 58 56 66M62 34C75 43 74 58 62 64"/>
   </g>
   <path d="M31 42q4-7 10-8m22 27q5-3 7-9" fill="none" stroke="#ffcf99" stroke-width="1.25"/>
   <g fill="none" stroke="#ffe9a7" opacity=".54" stroke-width=".6"><path d="M28 44q22 5 44 0m-45 8q23 5 46 0m-41 8q19 4 37 0"/></g>
   <path d="M38 31q12-4 24 0l-2 4q-10-2-20 0zM38 64q12 3 24 0l-3 5q-9 2-18-1z" fill="${brass}" stroke="#9b502b" stroke-width=".8"/>
   <path d="M50 68v4" stroke="#ffe5a2" stroke-width="1.5"/><circle cx="50" cy="72" r="1.85" fill="#ffcc64"/>
   <path d="M49 74q1 3-4 6l3-.6-.1 1.7q5-2 4-7z" fill="#ff5550" stroke="#98304b" stroke-width=".65"/>
   <path d="M50.5 74q.2 3-2.4 5" fill="none" stroke="#ffbc70" stroke-width=".8"/>
 </g>`;
}
function koi(id){
 const pearl=`url(#${id}-pearl)`,fin=`url(#${id}-fin)`;
 return `<defs>
 <linearGradient id="${id}-pearl" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#abe8fa"/><stop offset=".32" stop-color="#ffffe6"/><stop offset=".64" stop-color="#ffeac4"/><stop offset="1" stop-color="#bc8496"/></linearGradient>
 <linearGradient id="${id}-fin" x2=".82" y2="1"><stop stop-color="#e3ffff"/><stop offset=".36" stop-color="#8ae7f3"/><stop offset="1" stop-color="#6879d0"/></linearGradient></defs>
 <g stroke-linejoin="round" stroke-linecap="round">
 <path d="M38 59C32 61 29 57 27 52Q24 48 21 47C22 51 20 57 26 61Q29 64 32 64C28 66 27 71 27 73Q33 71 35 67Q37 63 39 62Z" fill="${fin}" stroke="#45446d" stroke-width="1"/>
 <path d="M36 62Q26 61 23 52m11 13-5 5" fill="none" stroke="#e4ffff" stroke-width=".85"/>
 <path d="M52 44Q42 42 40 34Q47 32 56 40ZM57 51Q66 51 71 60Q72 64 67 63Q61 62 55 55Z" fill="${fin}" stroke="#435a79" stroke-width="1"/>
 <path d="M43 36q4 2 9 6m7 11 10 8m-9-8 8 5" stroke="#d7ffff" fill="none"/>
 <path d="M34 60C43 62 42 53 46 45C49 38 57 29 65 29Q72 28 74 34C76 41 69 48 64 52C58 58 51 60 45 62Q38 65 34 63Z" fill="${pearl}" stroke="#60384b" stroke-width="1.25"/>
 <path d="M41 58q4-4 6-12 6-2 7 2t-2 6q-4 1-3 5-4 3-8 2z" fill="#ff522c"/>
 <path d="M51 38q7-9 14-8 4 4-1 7-4 0-5 5-5 4-8 0z" fill="#ff393d"/>
 <path d="M56 52q2-3 4-2l2-1-1 3-4 2z" fill="#30384e"/>
 <path d="M47 47q2-6 5-10m7-5 4-2" fill="none" stroke="#fffbd5" stroke-width="1.7"/>
 <path d="M45 56q2 2 4-1m1-7q2 2 4-1m1-3q2 2 4-1m-7 9q2 2 4-1m6-6q3 0 4-3" fill="none" stroke="#a25c66" stroke-width=".75"/>
 <path d="M65 41q1 3-4 5m11-9 1-.7" fill="none" stroke="#da957d"/><circle cx="69" cy="35.5" r="1.75" fill="#192841"/><circle cx="69.45" cy="35" r=".6" fill="white"/>
 <path d="M73 32q3 0 3-4m-3 6q4 1 5-2" fill="none" stroke="#fff4d3" stroke-width=".95"/></g>`;
}
function blossom(id){
 const petal='M50 51C45 49 34 40 37 30Q39 22 46 22Q49 22 50 27Q53 21 57 23C68 27 64 40 57 46Q54 49 50 51Z';
 const petals=[-9,67,138,207,279].map((angle,i)=>`<g transform="rotate(${angle} 50 50)">
   <path d="${petal}" fill="#641040" transform="translate(.7 1.3)"/>
   <path d="${petal}" fill="url(#${id}-silk)" stroke="#a01662" stroke-width=".65"/>
   <path d="M50 49Q41 40 39 31Q43 32 46 37Q47 42 50 49Z" fill="#ff9bc6" opacity=".66"/>
   <path d="M51 48Q55 34 61 29Q61 38 51 48Z" fill="#bf0065" opacity=".48"/>
   <path d="M39 30Q41 23 46 24M52 27Q55 22 59 26" stroke="#fff1d6" stroke-width="1.2" stroke-linecap="round" fill="none"/>
   <path d="M50 47Q${45+i%2} 38 46 33m5 12q3-8 6-12" fill="none" stroke="#ffced4" stroke-width=".6"/>
 </g>`).join('');
 const pollen=Array.from({length:9},(_,i)=>`<g transform="rotate(${i*40} 50 50)"><path d="M50 50q-2-4 1-${i%2?6:8}" fill="none" stroke="#ffcc48" stroke-width="1.1"/><ellipse cx="51" cy="${i%2?44:42}" rx="1.25" ry="1.65" fill="#fff39a"/></g>`).join('');
 return `<defs><linearGradient id="${id}-silk" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="#fff1c9"/><stop offset=".19" stop-color="#ff91aa"/><stop offset=".44" stop-color="#ff367f"/><stop offset=".72" stop-color="#ef087b"/><stop offset="1" stop-color="#870950"/></linearGradient></defs>${petals}<circle cx="50" cy="50" r="5.2" fill="#af2942"/>${pollen}<circle cx="50" cy="50" r="2.8" fill="#ffae21"/><circle cx="49.4" cy="49.3" r="1.35" fill="#fff9bc"/>`;
}
const medallions=[
 '<path d="M25 62Q50 78 75 62M28 66Q50 80 72 66" fill="none" stroke="#ffc975" opacity=".72"/>',
 '<g fill="none" stroke="#9ee8dc" opacity=".72"><path d="M24 47q4-12 17-15m17 37q14-2 18-15M24 54q2 6 7 9"/><circle cx="71" cy="34" r="2"/></g>',
 '<path d="M25 70q22-7 44-40m-36 36q-5-8-2-12 7 4 6 10m18-18q7 1 12-5-7-3-12 5" fill="#9dcc92" stroke="#debd75" stroke-width="1.2"/>'
];
let artworkId=0;
export function artwork(kind,owner){
 const id='enamel-'+(++artworkId), glaze=owner?['#ff9d43','#c34a24','#631f32']:['#28eed1','#008e90','#07374c'];
 const metal='<linearGradient id="'+id+'-gold" x2=".8" y2="1"><stop stop-color="#99603c"/><stop offset=".28" stop-color="#fff3bf"/><stop offset=".54" stop-color="#dca663"/><stop offset=".78" stop-color="#fff1b4"/><stop offset="1" stop-color="#95633c"/></linearGradient>';
 const gold='url(#'+id+'-gold)',base='url(#'+id+'-glaze)';
 const arms='<g fill="none"><path id="'+id+'-cross" d="M0 50H100M50 0V100" stroke="#683f32" stroke-width="6"/><path d="M0 50H100M50 0V100" stroke="#ffc663" stroke-width="4"/><path d="M0 50H100M50 0V100" stroke="#fff4bb" stroke-width="1.4"/></g>';
 // Juniper has a spray of fine needles. Mara has one broad, serrated shiso leaf.
 const foliage=owner
   ? `<path d="M8 27 9 20 11 21 11 16 14 17 15 12 17 14 20 10 21 12 28 7 25 16 23 16 23 20 20 20 19 23 16 23 14 26Z" fill="#fb8062" stroke-width=".85"/><path d="m8 27 17-17m-11 11 1-5m2 2 5-1" stroke-width="1.05"/>`
   : `<g stroke-linejoin="round" stroke-width=".75" fill="#84f4c8"><path d="M9 26Q8 18 11 13q2 6 1 10Zm5-7q0-8 4-12 1 6-2 11Zm4-3q4-7 11-9-3 6-11 9Zm-3 5q7-5 13-4-5 5-13 4Zm-5 5q7-4 13-2-6 4-13 2Z"/><path d="m8 28 15-17" fill="none" stroke-width="1.15"/></g>`;
 const corners=[0,90,180,270].map(angle=>`<g transform="rotate(${angle} 50 50)" fill="none" stroke="${gold}"><path d="M3 31V3H31M7 23V7H23" opacity=".75"/>${foliage}</g>`).join('');
 const foil=`<linearGradient id="${id}-foil" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#76fcf2"/><stop offset=".31" stop-color="#858eed"/><stop offset=".5" stop-color="#ffc9fe"/><stop offset=".65" stop-color="#fff2ae"/><stop offset="1" stop-color="#61ecd5"/></linearGradient>`;
 const prism=`url(#${id}-foil)`;
 const bevel=`<path d="M0 0h100l-4 4H4v92l-4 4z" fill="${prism}" opacity=".8"/><path d="M100 0v100H0l4-4h92V4z" fill="#0b1928" opacity=".8"/>`;
 const lens=`<path d="M26 42a26 26 0 0 1 34-16" fill="none" stroke="#fffbea" stroke-width="1.6" opacity=".8"/><path d="M28 38q9-14 26-12l-30 29q-1-10 4-17" fill="${prism}" opacity=".16"/><path d="m69 25 1.2 3.6 3.8 1.1-3.8 1.2-1.2 3.7-1-3.7-3.7-1.2 3.7-1.1z" fill="#fff8e4"/>`;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"><defs>'+metal+foil+'<radialGradient id="'+id+'-glaze" cx=".32" cy=".22" r=".95"><stop stop-color="'+glaze[0]+'"/><stop offset=".52" stop-color="'+glaze[1]+'"/><stop offset="1" stop-color="'+glaze[2]+'"/></radialGradient></defs><rect width="100" height="100" fill="'+base+'"/>'+bevel+corners+arms+'<circle cx="50" cy="53" r="30" fill="#112b32" opacity=".65"/><circle cx="50" cy="50" r="29" fill="'+base+'" stroke="'+gold+'" stroke-width="3.2"/><circle cx="50" cy="50" r="26.5" fill="none" stroke="'+gold+'" stroke-width=".6"/><g transform="translate(4 4) scale(.92)">'+medallions[kind]+(kind===0?lantern(id):kind===1?koi(id):blossom(id))+'</g>'+lens+'</svg>';
}

export const motifKeys=['route','closure','permit'];
