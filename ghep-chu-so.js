/* Ghép chữ số theo vị trí: đếm chữ số ở từng vị trí trong 50 kỳ gần nhất của một đài rồi xếp hạng số ghép. */
(()=>{'use strict';
const WINDOW=50,TOP=10;
const TYPES={XC:{digits:3,label:'3 số cuối (XC)'},B2:{digits:2,label:'Bao 2 số'}};
// Kết quả thử trên các kỳ đã qua, chỉ dùng dữ liệu trước mỗi kỳ. MB: 11/2005–06/2024 (bộ dữ liệu công khai). MN, MT: 11/2024–12/2026.
const REFERENCE={"MB":{"XC":{"tested":6684,"hits":315,"expected":267,"hitDraws":307},"B2":{"tested":6684,"hits":18476,"expected":18047,"hitDraws":6352}},"MN":{"XC":{"tested":1366,"hits":23,"expected":27,"hitDraws":23},"B2":{"tested":1366,"hits":2546,"expected":2459,"hitDraws":1168}},"MT":{"XC":{"tested":1167,"hits":33,"expected":23,"hitDraws":33},"B2":{"tested":1167,"hits":2092,"expected":2101,"hitDraws":985}}};
// Thử riêng từng thứ: mỗi lần chỉ dùng 50 kỳ cùng thứ của cùng đài, 06/2024–12/2026.
const REFERENCE_THU={"MB":{"XC":{"tested":414,"hits":23,"expected":17,"hitDraws":22},"B2":{"tested":414,"hits":1128,"expected":1118,"hitDraws":388}},"MN":{"XC":{"tested":1323,"hits":22,"expected":26,"hitDraws":22},"B2":{"tested":1323,"hits":2453,"expected":2381,"hitDraws":1129}},"MT":{"XC":{"tested":1023,"hits":29,"expected":20,"hitDraws":29},"B2":{"tested":1023,"hits":1874,"expected":1841,"hitDraws":880}}};
function numbers(draw,type){
 const w=TYPES[type].digits,p=draw.prizes,keys=type==='XC'?['db',draw.region==='MB'?'g6':'g7']:Object.keys(p);
 return keys.flatMap(k=>(p[k]||[]).map(String).filter(x=>/^\d+$/.test(x)&&x.length>=w).map(x=>x.slice(-w)));
}
function count(draws,type){
 const c=Array.from({length:TYPES[type].digits},()=>Array(10).fill(0));
 for(const d of draws)for(const n of numbers(d,type))for(let i=0;i<n.length;i++)c[i][Number(n[i])]++;
 return c;
}
function pick(c,top=TOP){
 let all=[{s:'',score:1}];
 for(const pos of c)all=all.flatMap(x=>pos.map((n,digit)=>({s:x.s+digit,score:x.score*(n+1)})));
 return all.sort((a,b)=>b.score-a.score||(a.s<b.s?-1:1)).slice(0,top).map(x=>x.s);
}
// Bỏ bảng đang quay dở hoặc thiếu giải.
const complete=d=>numbers(d,'B2').length===(d.region==='MB'?27:18);
// draws: các kỳ của MỘT đài, xếp từ cũ đến mới.
function rank(draws,type){
 if(draws.length<WINDOW)return null;
 const c=count(draws.slice(-WINDOW),type);
 return {numbers:pick(c),positions:c.map(p=>p.map((n,digit)=>({digit,count:n})).sort((a,b)=>b.count-a.count||a.digit-b.digit))};
}
// Thử lại: ở mỗi kỳ chỉ dùng 50 kỳ đứng trước kỳ đó.
function backtest(draws,type){
 const w=TYPES[type].digits,c=count(draws.slice(0,WINDOW),type);let tested=0,hits=0,expected=0,hitDraws=0;
 const move=(d,k)=>{for(const n of numbers(d,type))for(let i=0;i<w;i++)c[i][Number(n[i])]+=k;};
 for(let i=WINDOW;i<draws.length;i++){
  const set=new Set(pick(c)),nums=numbers(draws[i],type),h=nums.filter(n=>set.has(n)).length;
  tested++;hits+=h;if(h)hitDraws++;expected+=nums.length*TOP/10**w;
  move(draws[i],1);move(draws[i-WINDOW],-1);
 }
 return {tested,hits,expected,hitDraws};
}
globalThis.GhepChuSo={WINDOW,TOP,TYPES,REFERENCE,REFERENCE_THU,numbers,complete,rank,backtest};
})();
