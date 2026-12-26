/* Trang đài phải có sẵn kết quả thật, bài kiến thức phải đủ thông tin cơ bản cho người đọc và máy tìm kiếm. */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { DAI, kyCuaDai, thongKe, khoi, chen } = require('../scripts/noi-dung-dai.cjs');

// 1. Bộ tạo nội dung
const prizes = (db, g8 = '05') => ({ db: [db], g1: ['11111'], g2: ['11111'], g3: ['11111', '11111'], g4: Array(7).fill('11111'), g5: ['1111'], g6: ['1111', '1111', '1111'], g7: ['111'], g8: [g8] });
const bt = DAI.find(d => d.slug === 'ben-tre');
const row = (draw_date, p, province = 'Bến Tre') => ({ draw_date, data: { data: [{ province, prizes: p }] } });
const thieu = prizes('000009'); delete thieu.db;
const ky = kyCuaDai(bt, [row('2026-01-13', prizes('000042')), row('2026-01-06', prizes('123456')), row('2026-01-20', thieu), row('2026-01-27', prizes('999999'), 'Vũng Tàu')]);
assert.deepEqual(ky.map(k => k.date), ['2026-01-06', '2026-01-13'], 'phải sắp theo ngày, bỏ kỳ thiếu giải và đài khác');
const bang = [{ province: 'Bến Tre', prizes: prizes('123456') }];
for (const data of [bang, JSON.stringify(bang), { data: bang }]) assert.equal(kyCuaDai(bt, [{ draw_date: '2026-01-06', data }]).length, 1, 'phải đọc được mọi kiểu lưu trong kho');
const t = thongKe(ky);
assert.equal(t.tb, 0.36); assert.deepEqual(t.nhieu[0], ['11', 32]);
assert.deepEqual(thongKe([...ky, ky[1]]).lau.find(x => x[0] === '00'), ['00', 3, null], 'số chưa từng ra');
const block = khoi(bt, ky);
assert.ok(block.includes('000042') && block.includes('13/01/2026'));
const goc = '<section class="panel"><div id="ket-qua"></div></section><p>x</p>', mot = chen(goc, block);
assert.equal(chen(mot, block), mot, 'chạy lại không được nhân đôi nội dung');
for (const [ten, slug] of [['Đắc Lắc', 'dak-lak'], ['Đắc Nông', 'dak-nong'], ['Thừa Thiên Huế', 'hue'], ['TP HCM', 'tp-ho-chi-minh']])
  assert.equal(kyCuaDai(DAI.find(d => d.slug === slug), [row('2026-01-06', prizes('123456'), ten)]).length, 1, 'thiếu tên khác: ' + ten);

// 2. Các trang đài đã tạo
const sitemap = read('sitemap.xml'), danhSach = read('xo-so-theo-tinh.html');
assert.equal(DAI.length, 36);
for (const d of DAI) {
  const f = `xo-so-${d.slug}.html`, h = read(f);
  assert.equal(h.split('<!--NOI-DUNG-DAI-->').length, 2, f + ': cần đúng một khối nội dung');
  assert.ok(h.includes(`data-province="${d.name}"`) && h.includes(`href="https://xosothantaiapi.info/${f}"`), f + ': sai tên đài hoặc canonical');
  assert.match(h, d.region === 'MB' ? /class="db">\d{5}</ : /class="db">\d{6}</, f + ': thiếu giải đặc biệt');
  assert.ok(sitemap.includes('/' + f + '<') && danhSach.includes('/' + f), f + ': thiếu trong sitemap hoặc danh sách đài');
}

// 3. Bài kiến thức
const bai = [...read('kien-thuc.html').matchAll(/<li><a href="\/([a-z0-9-]+\.html)"/g)].map(m => m[1]);
assert.ok(bai.length >= 13);
const mota = new Set();
for (const f of [...bai, 'kien-thuc.html']) {
  const h = read(f), d = (h.match(/<meta name="description" content="([^"]+)"/) || [])[1];
  assert.ok(d && !mota.has(d), f + ': mô tả thiếu hoặc trùng'); mota.add(d);
  assert.ok(h.includes(`rel="canonical" href="https://xosothantaiapi.info/${f}"`), f + ': canonical');
  assert.ok(sitemap.includes('/' + f + '<'), f + ': thiếu trong sitemap');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
}

// 4. Trang nội bộ không đưa vào máy tìm kiếm
for (const f of ['admin', 'dashboard', 'login', 'thanh-vien', 'goi-dich-vu', 'live', 'test', 'so-so-yeu-thich', 'thong-ke-nang-cao'])
  assert.match(read(f + '.html'), /<meta[^>]+name="robots"[^>]+noindex/i, f + ': thiếu noindex');
console.log('Nội dung trang đài và bài kiến thức: OK');
