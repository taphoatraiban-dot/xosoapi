// Ngày chưa quay (API: success:false, count:0) phải báo "Chưa có kết quả", không báo lỗi tải.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(path.resolve(__dirname, '..', 'xo-so-tinh.js'), 'utf8');
async function run(payload) {
  const make = () => ({ addEventListener() {}, textContent: '' });
  const els = { 'ket-qua': make(), ngay: make(), truoc: make(), sau: make() };
  vm.runInNewContext(code, {
    document: { getElementById: id => els[id], body: { dataset: { region: 'MN', province: 'An Giang' } } },
    location: { href: 'https://x.test/a.html', pathname: '/a.html' }, history: { replaceState() {} },
    URL, Intl, Date, fetch: async () => ({ ok: true, json: async () => payload }),
  });
  await new Promise(r => setTimeout(r, 20));
  return els['ket-qua'].textContent;
}
(async () => {
  assert.match(await run({ success: false, count: 0, data: [], message: 'Chưa có kết quả' }), /^Chưa có kết quả/);
  assert.match(await run({ success: false, error: 'hỏng' }), /^Không tải được kết quả: hỏng/);
  console.log('not-drawn-yet handling OK');
})().catch(e => { console.error(e); process.exit(1); });
