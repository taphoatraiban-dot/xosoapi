/* Đầu đuôi: số các đài khác đã ra trong 3 ngày gần nhất mà đài đang chọn chưa ra. */
(()=>{'use strict';
const DAYS=3,ORDER={MN:0,MT:1,MB:2};
// Kết quả thử 01/2025–12/2026, chỉ dùng kết quả có trước giờ quay của đài đang xét.
const REFERENCE={"MN":{"tested":2262,"hits":1841,"expected":1723,"hitDraws":1441,"size":38},"MT":{"tested":1748,"hits":1472,"expected":1448,"hitDraws":1160,"size":41},"MB":{"tested":712,"hits":1088,"expected":1086,"hitDraws":601,"size":31}};
const shift=(date,n)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const weekday=date=>new Date(date+'T12:00:00Z').getUTCDay();
const numbers=d=>['db',d.region==='MB'?'g7':'g8'].flatMap(k=>(d.prizes[k]||[]).map(String).filter(x=>/^\d{2,}$/.test(x)).map(x=>x.slice(-2)));
const complete=d=>numbers(d).length===(d.region==='MB'?5:2);
const same=(d,t)=>d.region===t.region&&(t.region==='MB'||d.province===t.province);
// draws: mọi miền. target: {region,province}. date: ngày quay đang xét.
function pick(draws,target,date){
 const from=shift(date,-DAYS),own=new Set(),seen=new Map();
 for(const d of draws){
  if(d.date<from||d.date>date)continue;
  if(d.date===date&&ORDER[d.region]>=ORDER[target.region])continue;
  if(same(d,target)){numbers(d).forEach(n=>own.add(n));continue;}
  for(const n of numbers(d)){if(!seen.has(n))seen.set(n,[]);seen.get(n).push({date:d.date,province:d.region==='MB'?'Miền Bắc':d.province});}
 }
 return [...seen].filter(([n])=>!own.has(n)).map(([s,from])=>({s,from})).sort((a,b)=>b.from.length-a.from.length||(a.s<b.s?-1:1));
}
// Kỳ gần nhất đã quay của đài, không sau ngày today.
function lastDraw(draws,target,today,thu=null){
 return draws.filter(d=>same(d,target)&&d.date<=today&&(thu===null||weekday(d.date)===thu)).reduce((a,d)=>!a||d.date>a.date?d:a,null);
}
// Kỳ quay tới của đài, suy từ các thứ đài đã quay trong 28 ngày gần nhất. thu: chỉ xét thứ này (0–6).
function nextDate(draws,target,today,thu=null){
 const own=draws.filter(d=>same(d,target)&&d.date<=today),days=new Set(own.filter(d=>d.date>=shift(today,-28)).map(d=>weekday(d.date)));
 const done=own.some(d=>d.date===today);
 for(let i=done?1:0;i<=7;i++)if(days.has(weekday(shift(today,i)))&&(thu===null||weekday(shift(today,i))===thu))return shift(today,i);
 return null;
}
globalThis.DaiKhac={DAYS,REFERENCE,shift,numbers,complete,pick,nextDate,lastDraw};
})();
