import {fen,legal,apply,checked,on,side,square,uci,san,key} from './engine.js';
export const CARDS=[
{id:'sniper',name:'Peón francotirador',piece:'p',cost:3,desc:'Solo un peón que ya se ha movido. Dispara en diagonal sin desplazarse contra peones, caballos o alfiles; no atraviesa piezas.'},
{id:'pegasus',name:'Caballo Pegasus',piece:'n',cost:2,desc:'Salto especial 3–2 con captura opcional. El rey es inmune.'},
{id:'assassin',name:'Alfil asesino',piece:'b',cost:3,desc:'Oculta un alfil durante los dos próximos turnos rivales.'},
{id:'artillery',name:'Torre de artillería',piece:'r',cost:4,desc:'Genera dos peones aliados en las casillas libres más próximas.'},
{id:'inferno',name:'Reina del infierno',piece:'q',cost:6,desc:'En tu próximo turno elimina la primera pieza enemiga de cada línea visible. No afecta al rey. Si pierdes la reina, se cancela.'},
{id:'trap',name:'Pieza trampa',piece:'*',cost:2,desc:'Si la capturan en el siguiente turno enemigo, también cae la pieza atacante, salvo el rey.'}
];
export const ci=c=>c===1?0:1;
const diags=[-17,-15,15,17],rays=[...diags,-16,-1,1,16],jumps=[-50,-46,-35,-29,29,35,46,50];
export const HAND_SIZE=4;
export const defaultDeck=()=>CARDS.map(c=>c.id);
export const handOf=(s,c)=>s.decks[ci(c)].slice(0,HAND_SIZE);
export const nextCard=(s,c)=>s.decks[ci(c)][HAND_SIZE];
export const initRumble=(s=fen(),mana=3,movedPawns=[],decks=[defaultDeck(),defaultDeck()])=>({...s,rumble:true,mana:[mana,mana],decks:decks.map(d=>d.slice()),fx:[],ply:0,events:[],movedPawns:[...new Set(movedPawns)].filter(i=>on(i)&&s.b[i].toLowerCase()==='p')});
export const cardBy=id=>CARDS.find(c=>c.id===id);
export const actionId=m=>uci(m)+':'+m[3];
export const hiddenAt=(s,i,viewer)=>s.fx?.some(e=>e.kind==='assassin'&&e.at===i&&e.owner!==viewer&&e.until>s.ply)||false;
export const effectsAt=(s,i,viewer)=>s.fx?.filter(e=>e.at===i&&(e.kind==='inferno'||e.owner===viewer))||[];
function rayTargets(b,f,ds,ok){const out=[];for(const d of ds)for(let t=f+d;on(t);t+=d){if(b[t]==='.')continue;if(ok(b[t]))out.push(t);break}return out}
function spawnSquares(b,f,c){let out=[];for(let i=0;i<128;i++){if(!on(i)||b[i]!=='.'||i>>4===0||i>>4===7)continue;const dr=(i>>4)-(f>>4),dc=(i&7)-(f&7);out.push({i,d:Math.max(Math.abs(dr),Math.abs(dc)),m:Math.abs(dr)+Math.abs(dc),forward:dr*c,side:Math.abs(dc)})}out.sort((a,b)=>a.d-b.d||a.m-b.m||a.forward-b.forward||a.side-b.side||a.i-b.i);return out.slice(0,2).map(x=>x.i)}
function remove(n,i){const p=n.b[i];if(!p||p==='.'||p.toLowerCase()==='k')return false;if(p.toLowerCase()==='r')n.c&=~({119:1,112:2,7:4,0:8}[i]||0);n.b[i]='.';n.movedPawns=n.movedPawns.filter(x=>x!==i);n.fx=n.fx.filter(e=>e.at!==i);return true}
function advance(p,n){n.ply=p.ply+1;const arriving=ci(n.t);if(n.ply>1)n.mana[arriving]=Math.min(10,n.mana[arriving]+1);const fires=n.fx.filter(e=>e.kind==='inferno'&&e.owner===n.t&&e.until<=n.ply);for(const e of fires){if(n.b[e.at]===(e.owner===1?'Q':'q')){const victims=rayTargets(n.b,e.at,rays,x=>side(x)===-e.owner&&x.toLowerCase()!=='k');const removed=victims.map(i=>({at:i,piece:n.b[i]}));for(const i of victims)remove(n,i);n.events.push({kind:'inferno',owner:e.owner,at:e.at,count:victims.length,removed});if(victims.length)n.half=0}}n.fx=n.fx.filter(e=>e.until>n.ply);return n}
function result(p,m,finish=true){const [f,t,promo,flag]=m,card=cardBy(flag),actor=p.t,own=ci(actor),piece=p.b[f];let n={...p,b:p.b.slice(),mana:p.mana.slice(),decks:p.decks.map(a=>a.slice()),fx:p.fx.map(e=>({...e})),events:[],movedPawns:p.movedPawns.slice()};
if(!card||flag==='pegasus'){const cap=flag==='ep'?t+16*actor:p.b[t]!=='.'?t:-1;Object.assign(n,apply(p,flag==='pegasus'?[f,t,'','']:m));n.movedPawns=n.movedPawns.filter(i=>i!==f&&i!==t&&i!==cap);if(piece.toLowerCase()==='p'&&!promo)n.movedPawns.push(t);if(cap>=0)n.events.push({kind:'capture',owner:actor,at:cap,piece:p.b[cap],secret:hiddenAt(p,f,-actor)});if(p.fx.some(e=>e.at===cap&&e.kind==='inferno'))n.events.push({kind:'cancel-inferno',owner:-actor});const trap=n.fx.find(e=>e.kind==='trap'&&e.at===cap&&e.owner===-actor);n.fx=n.fx.filter(e=>e.at!==cap).map(e=>e.at===f?{...e,at:t}:e);if(flag==='castle'){const rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;n.fx=n.fx.map(e=>e.at===rf?{...e,at:rt}:e)}if(trap&&piece.toLowerCase()!=='k'&&remove(n,t))n.events.push({kind:'trap',owner:-actor,at:t,piece})}
else{n.t=-actor;n.full=p.full+(actor===-1?1:0);n.ep=-1;n.half=p.half+1;
if(flag==='sniper'){const trap=n.fx.find(e=>e.kind==='trap'&&e.at===t&&e.owner===-actor);n.events.push({kind:'capture',owner:actor,at:t,piece:p.b[t]});remove(n,t);if(trap&&remove(n,f))n.events.push({kind:'trap',owner:-actor,at:f,piece});n.half=0}
else if(flag==='artillery'){const slots=spawnSquares(n.b,f,actor);for(const i of slots)n.b[i]=actor===1?'P':'p';n.half=0;n.events.push({kind:'artillery',owner:actor,count:slots.length,slots})}
else if(flag==='assassin')n.fx.push({kind:flag,at:f,owner:actor,until:p.ply+4});
else if(flag==='inferno'||flag==='trap')n.fx.push({kind:flag,at:f,owner:actor,until:p.ply+2});
}
if(card){n.mana[own]-=card.cost;n.decks[own]=n.decks[own].filter(id=>id!==flag).concat(flag);n.half=0}
return finish?advance(p,n):n}
export const applyRumble=(s,m)=>result(s,m,true);
export function actions(s){if(!s.rumble)return legal(s);const out=legal(s),own=ci(s.t);
for(const c of CARDS){if(!handOf(s,s.t).includes(c.id)||s.mana[own]<c.cost)continue;for(let f=0;f<128;f++){if(!on(f)||side(s.b[f])!==s.t)continue;const p=s.b[f].toLowerCase();if(p==='k'||(c.piece!=='*'&&p!==c.piece))continue;const add=t=>out.push([f,t,'',c.id]);
if(c.id==='sniper'){if(!s.movedPawns.includes(f))continue;for(const t of rayTargets(s.b,f,diags,x=>side(x)===-s.t&&'pnb'.includes(x.toLowerCase())))add(t)}
else if(c.id==='pegasus'){for(const d of jumps){const t=f+d;if(on(t)&&side(s.b[t])!==s.t&&s.b[t].toLowerCase()!=='k')add(t)}}
else if(c.id==='artillery'){if(spawnSquares(s.b,f,s.t).length===2)add(f)}
else if(!s.fx.some(e=>e.kind===c.id&&e.at===f))add(f)
}}
return out.filter(m=>!checked(result(s,m,false),s.t))}
function vkey(s){return key(s)+':'+s.mana.join(',')+':'+JSON.stringify(s.decks)+':'+JSON.stringify(s.fx.map(e=>[e.kind,e.at,e.owner,e.until-s.ply]).sort())+':'+s.movedPawns.slice().sort((a,b)=>a-b).join(',')}
export function rumbleStatus(h){const s=h.at(-1),moves=actions(s),check=checked(s);if(!moves.length)return {done:true,reason:check?'mate':'stalemate',winner:check?-s.t:0};if(s.b.filter(p=>p!=='.'&&p.toLowerCase()!=='k').length===0)return {done:true,reason:'material',winner:0};const k=vkey(s),n=h.filter(x=>vkey(x)===k).length;if(s.half>=150||n>=5)return {done:true,reason:s.half>=150?'75 movimientos':'quíntuple repetición',winner:0};return {done:false,check,claim:n>=3?'triple repetición':s.half>=100?'50 movimientos':null}}
export function rumbleLabel(s,m,viewer){const c=cardBy(m[3]);if(c){if(s.t!==viewer&&(c.id==='trap'||c.id==='assassin'))return 'Poder oculto';return c.name+' · '+square(m[0])+(m[0]!==m[1]?' → '+square(m[1]):'')}if(hiddenAt(s,m[0],viewer))return 'Alfil oculto · movimiento';return san(s,m)}
export function chooseRumble(s,level=2,budget=950){let root=actions(s);if(!root.length)return null;if(level===1)return root[Math.floor(Math.random()*root.length)];const vals={p:100,n:320,b:330,r:500,q:900,k:0,'.':0},deadline=Date.now()+budget;const evalState=p=>{let v=0;for(let i=0;i<128;i++){if(!on(i)||p.b[i]==='.')continue;const c=side(p.b[i]),type=p.b[i].toLowerCase(),center=7-Math.abs((i>>4)-3.5)-Math.abs((i&7)-3.5);v+=c*(vals[type]+(type==='p'?4*(c===1?6-(i>>4):(i>>4)-1):['n','b'].includes(type)?center*8:0))}v+=(p.mana[0]-p.mana[1])*10;for(const e of p.fx)v+=e.owner*(e.kind==='inferno'?75:e.kind==='assassin'?22:12);return v*p.t};const scored=(p,m)=>{const n=applyRumble(p,m);return {m,n,score:-evalState(n)+(checked(n)?28:0)}};let ordered=root.map(m=>scored(s,m)).sort((a,b)=>b.score-a.score);let best=ordered[0].m,top=-Infinity;for(const a of ordered.slice(0,level===2?14:40)){if(Date.now()>deadline)break;const next=actions(a.n);if(!next.length&&checked(a.n))return a.m;let val=a.score;if(next.length){let worst=Infinity;for(const b of next){if(Date.now()>deadline)break;const p=applyRumble(a.n,b);worst=Math.min(worst,evalState(p))}if(worst!==Infinity)val=worst+0.12*a.score}if(val>top){top=val;best=a.m}}return best}
