// Mọi trang trong sitemap: JS nội tuyến phải đúng cú pháp và bộ lọc khoảng ngày không được ghi đè nhau.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const pages = new Set(['index.html']);
for (const m of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const name = decodeURIComponent(new URL(m[1]).pathname.slice(1)) || 'index.html';
  if (name.endsWith('.html')) pages.add(name);
}
for (const page of ['tra-cuu-lich-su-so.html', 'phan-tich-chu-ky.html', 'thong-ke-xoso.html']) pages.add(page);
const failures = [];
for (const page of pages) {
  let index = 0;
  for (const m of read(page).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/.test(m[1]) || /json|importmap|module/i.test(m[1]) || !m[2].trim()) continue;
    index++;
    try { new vm.Script(m[2]); } catch (e) { failures.push(`${page}#script${index}: ${e.message}`); }
    // searchParams.set lần hai với cùng khóa sẽ xóa mốc ngày đầu; phải dùng append.
    if (/set\('draw_date',[^;]*;[^;]*\.set\('draw_date',/.test(m[2])) failures.push(`${page}: draw_date bị ghi đè`);
    if (/\bconst URL\s*=/.test(m[2]) && /new URL\(/.test(m[2])) failures.push(`${page}: biến URL che hàm dựng URL`);
  }
}
assert.deepEqual(failures, []);
console.log(`page scripts OK: ${pages.size} pages`);
