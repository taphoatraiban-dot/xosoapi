// Mọi trang thống kê phải có ghi chú tham khảo và không dùng chữ gây hiểu là hứa trúng.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pages = fs.readdirSync(root).filter(f => /^(thong-ke-|phan-tich-|soi-cau).*\.html$/.test(f));
assert.ok(pages.length >= 11);
for (const f of pages) {
  const s = read(f);
  assert.equal(s.split('class="stat-note"').length - 1, 1, f + ': thiếu hoặc lặp ghi chú tham khảo');
  assert.ok(!/Dự đoán tổng hợp|Lưu dự đoán|bảng gợi ý/i.test(s), f + ': còn chữ gây hiểu là dự đoán');
}
assert.ok(fs.existsSync(path.join(root, 'hieu-thong-ke-xo-so.html')));
console.log('reference note checks OK');
