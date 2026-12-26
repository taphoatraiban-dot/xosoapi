/* Thống kê 4 số: đếm bốn chữ số cuối của mọi giải có từ 4 chữ số. */
(()=>{'use strict';
const SLOTS={MN:16,MT:16,MB:20},TOTAL=10000;
// Thử trên các kỳ đã qua đến 25/12/2026: mỗi ngày lấy 10 số ra nhiều nhất của miền trong 365 ngày trước đó.
const REFERENCE={"MN":{"tested":404,"hits":13,"expected":20.3,"hitDays":13},"MT":{"tested":404,"hits":18,"expected":15.7,"hitDays":18},"MB":{"tested":560,"hits":16,"expected":11.2,"hitDays":15}};
const numbers=d=>Object.values(d.prizes).flat().map(String).filter(x=>/^\d{4,}$/.test(x)).map(x=>x.slice(-4));
const complete=d=>numbers(d).length===SLOTS[d.region]; // bỏ kỳ đang quay dở
function count(draws){
 const map=new Map();let slots=0;
 for(const d of draws)for(const s of numbers(d)){slots++;if(!map.has(s))map.set(s,[]);map.get(s).push({date:d.date,province:d.region==='MB'?'Miền Bắc':d.province});}
 for(const list of map.values())list.sort((a,b)=>b.date.localeCompare(a.date)||a.province.localeCompare(b.province,'vi'));
 return {map,slots};
}
// Nhiều lần ra trước, đồng hạng thì ra gần đây hơn trước, rồi tới số nhỏ hơn.
const rank=map=>[...map].map(([s,list])=>({s,count:list.length,list})).sort((a,b)=>b.count-a.count||b.list[0].date.localeCompare(a.list[0].date)||(a.s<b.s?-1:1));
// Nếu quay hoàn toàn ngẫu nhiên, trung bình có bao nhiêu số ra từ k lần trở lên (phân phối nhị thức).
function chance(slots,k){
 const p=1/TOTAL;let term=Math.pow(1-p,slots),below=0;
 for(let i=0;i<k&&i<=slots;i++){below+=term;term*=(slots-i)/(i+1)*p/(1-p);}
 return Math.max(0,TOTAL*(1-below));
}
function reorders(s){
 const out=new Set(),walk=(head,rest)=>{if(!rest){out.add(head);return;}for(let i=0;i<rest.length;i++)walk(head+rest[i],rest.slice(0,i)+rest.slice(i+1));};
 walk('',s);out.delete(s);return [...out].sort();
}
globalThis.BonSo={SLOTS,TOTAL,REFERENCE,numbers,complete,count,rank,chance,reorders};
})();
