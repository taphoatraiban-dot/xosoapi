/* Shared validation for historical statistics. Never merge partial draw updates. */
(()=>{'use strict';
const counts={MN:{db:1,g1:1,g2:1,g3:2,g4:7,g5:1,g6:3,g7:1,g8:1},MB:{db:1,g1:1,g2:2,g3:6,g4:4,g5:6,g6:3,g7:4}};
counts.MT=counts.MN;
const widths={MN:{db:6,g1:5,g2:5,g3:5,g4:5,g5:4,g6:4,g7:3,g8:2},MB:{db:5,g1:5,g2:5,g3:5,g4:4,g5:4,g6:3,g7:2}};widths.MT=widths.MN;
const key=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]/g,'');
// Nguồn dữ liệu ghi cùng một đài bằng nhiều tên; gom về một tên để không tách đôi thống kê.
const STATIONS={tphcm:'TP Hồ Chí Minh',hcm:'TP Hồ Chí Minh',hochiminh:'TP Hồ Chí Minh',tphochiminh:'TP Hồ Chí Minh',thuathienhue:'Huế',hue:'Huế',daclac:'Đắk Lắk',daclak:'Đắk Lắk',daklac:'Đắk Lắk',daklak:'Đắk Lắk',dacnong:'Đắk Nông',daknong:'Đắk Nông'};
const station=name=>STATIONS[key(name)]||String(name??'').trim();
function draws(rows){
 const map=new Map();
 function visit(node,row,place='',depth=0){
  if(depth>18||node==null)return;
  if(typeof node==='string'){if(/^[\[{]/.test(node.trim())){let parsed;try{parsed=JSON.parse(node)}catch(_){return}visit(parsed,row,place,depth+1)}return}
  if(Array.isArray(node)){node.forEach(v=>visit(v,row,place,depth+1));return}
  if(typeof node!=='object')return;
  place=station(node.province||node.station||node.tinh||node.name||place||(row.region==='MB'?'Miền Bắc':''));
  if(node.prizes&&typeof node.prizes==='object'){
   if(!place)return;const prizes={},expected=counts[row.region];
   for(const [raw,values] of Object.entries(node.prizes)){
    const alias=key(raw),k=['special','dacbiet','giaidacbiet'].includes(alias)?'db':alias;
    if(!(k in expected))continue;
    if(prizes[k])throw Error('Trùng tên giải '+place+' '+row.draw_date);
    prizes[k]=(Array.isArray(values)?values:[values]).map(v=>String(v??'').trim()).filter(v=>/^\d+$/.test(v)&&v.length===widths[row.region][k]);
   }
   if(!Object.entries(expected).every(([k,n])=>prizes[k]?.length===n))return;
   const id=row.region+'|'+row.draw_date+'|'+key(place),signature=JSON.stringify(Object.keys(expected).map(k=>prizes[k].slice().sort()));
   const prev=map.get(id);if(prev&&prev.signature!==signature)throw Error('Kết quả mâu thuẫn: '+place+' '+row.draw_date+'. Cần xác minh dữ liệu.');
   map.set(id,{region:row.region,draw_date:row.draw_date,data:{province:place,prizes},signature});return;
  }
  for(const [k,v] of Object.entries(node))if(!['meta','metadata','info'].includes(k)&&v&&typeof v==='object')visit(v,row,place,depth+1);
 }
 for(const row of rows){if(counts[row.region]&&/^\d{4}-\d{2}-\d{2}$/.test(row.draw_date))visit(row.data,row)}
 return [...map.values()].map(({signature,...row})=>row);
}
// Ngày cuối được tính: hôm nay nếu mọi đài đã quay đủ giải, nếu không thì hôm qua.
// Đài phải quay hôm nay lấy theo đúng thứ này tuần trước; lỗi mạng hoặc nghi ngờ thì dùng hôm qua.
const API='https://zigpqddlhvjbjrwhfhaa.supabase.co/rest/v1/lottery_results',KEY='sb_publishable_U8VKihgNe0M7ff5KHB3Mvg_04ifZ7ni';
const back=(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10)};
function dayDone(rows,region,today){
 const on=day=>new Set(draws(rows.filter(r=>r.region===region&&r.draw_date===day)).map(d=>key(d.data.province)));
 const now=on(today),before=on(back(today,7));
 return before.size>0&&[...before].every(s=>now.has(s));
}
async function lastDay(regions,today){
 const yesterday=back(today,1);
 try{
  const url=new URL(API);url.searchParams.set('select','region,draw_date,data');url.searchParams.set('region','in.('+regions.join(',')+')');url.searchParams.set('draw_date','in.('+back(today,7)+','+today+')');
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);let rows;
  try{const res=await fetch(url,{headers:{apikey:KEY,Accept:'application/json'},signal:ctl.signal,cache:'no-store'});if(!res.ok)return yesterday;rows=await res.json()}finally{clearTimeout(timer)}
  return Array.isArray(rows)&&regions.every(r=>dayDone(rows,r,today))?today:yesterday;
 }catch(_){return yesterday}
}
globalThis.XosoStats={draws,station,dayDone,lastDay};
})();
