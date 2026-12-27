// Bảng "kỳ mới nhất" ghi sẵn phải nhường chỗ khi bảng trực tiếp đã đủ giải của kỳ mới hơn.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const js=fs.readFileSync(path.resolve(__dirname,'..','xo-so-tinh.js'),'utf8');
const src=js.slice(js.indexOf('function syncStatic('),js.indexOf('async function load()'));
const run=(day,count,text)=>{const rows=[{cells:[{textContent:'26/12/2026'}]}];const body={rows,prepend:r=>rows.unshift(r),get lastElementChild(){return{remove:()=>rows.pop()}}};
 const old={hidden:false,textContent:text,nextElementSibling:{querySelector:()=>body}};
 const td=t=>({textContent:t}),document={getElementById:()=>old,createElement:()=>({cells:[],append(...x){this.cells.push(...x)}})};
 new Function('document','td','region',src+';return syncStatic')(document,td,'MB')(day,{db:['91568'],g1:['24081']},count);return [old.hidden,rows.map(r=>r.cells[0].textContent).join()]};
const T='kỳ mới nhất: thứ Bảy ngày 26/12/2026';
assert.deepEqual(run('2026-12-27',27,T),[true,'27/12/2026,26/12/2026']);
assert.deepEqual(run('2026-12-27',26,T),[false,'26/12/2026'],'đang quay dở');
assert.deepEqual(run('2026-12-26',27,T),[false,'26/12/2026'],'cùng kỳ');
assert.deepEqual(run('2026-12-24',27,T),[false,'26/12/2026'],'xem lại ngày cũ');
console.log('stale station table checks OK');
