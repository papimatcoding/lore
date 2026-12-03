import {fen,legal,apply,uci,san,status,perft,checked} from '../public/engine.js';
import {choose} from '../public/bot.js';
let count=0;function assert(ok,name){if(!ok)throw Error('FAIL '+name);count++;console.log('PASS '+name)}
const move=(s,u)=>{const m=legal(s).find(x=>uci(x)===u);if(!m)throw Error('Illegal '+u);return apply(s,m)};
const seq=(a,initial=fen())=>a.reduce((h,u)=>[...h,move(h.at(-1),u)],[initial]);
for(const [d,n] of [[1,20],[2,400],[3,8902],[4,197281]])assert(perft(fen(),d)===n,'start perft '+d+' = '+n);
const kiwi=fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
assert(perft(kiwi,1)===48,'Kiwipete 48');assert(perft(kiwi,2)===2039,'Kiwipete 2039');assert(perft(kiwi,3)===97862,'Kiwipete 97862');
const mate=seq(['f2f3','e7e5','g2g4','d8h4']);assert(status(mate).reason==='mate'&&status(mate).winner===-1,'checkmate');
assert(status([fen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')]).reason==='stalemate','stalemate');
let ep=seq(['e2e4','a7a6','e4e5','d7d5','e5d6']).at(-1);assert(ep.b[3*16+3]==='.'&&ep.b[2*16+3]==='P','en passant');
let castle=move(fen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'),'e1g1');assert(castle.b[118]==='K'&&castle.b[117]==='R'&&!(castle.c&3),'castling');
assert(!legal(fen('4kr2/8/8/8/8/8/8/4K2R w K - 0 1')).some(m=>uci(m)==='e1g1'),'cannot castle through check');
let prom=fen('7k/P7/8/8/8/8/8/7K w - - 0 1');assert(legal(prom).filter(m=>uci(m).startsWith('a7a8')).length===4&&move(prom,'a7a8n').b[0]==='N','four promotions');
assert(status([fen('7k/8/8/8/8/8/8/7K w - - 0 1')]).reason==='material','insufficient material');
let rep=seq(['g1f3','g8f6','f3g1','f6g8','g1f3','g8f6','f3g1','f6g8']);assert(status(rep).claim==='triple repetición','threefold claim');
assert(status([fen('7k/8/8/8/8/8/R7/7K w - - 100 1')]).claim==='50 movimientos','50 move claim');
let b=fen();for(let i=0;i<20;i++){let m=choose(b,2,100);assert(legal(b).some(x=>uci(x)===uci(m)),'bot legal '+(i+1));b=apply(b,m);if(status([b]).done)break}
let tactical=fen('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1'),m=choose(tactical,3,200);assert(status([apply(tactical,m)]).reason==='mate','bot finds mate in one');
console.log(count+' checks passed');
