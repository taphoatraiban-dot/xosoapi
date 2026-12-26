const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const c = {}; c.globalThis = c; vm.createContext(c);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../ghep-chu-so.js'), 'utf8'), c);
const G = c.GhepChuSo;
const mb = (s, six) => ({ region: 'MB', prizes: { db: ['12' + s], g1: ['00000'], g2: Array(2).fill('00000'), g3: Array(6).fill('00000'), g4: Array(4).fill('0000'), g5: Array(6).fill('0000'), g6: Array(3).fill(six), g7: Array(4).fill('00') } });
const base = Array.from({ length: 50 }, () => mb('457', '457'));
assert.deepEqual([...G.numbers(base[0], 'XC')], ['457', '457', '457', '457']);
assert.equal(G.numbers(base[0], 'B2').length, 27);
assert.ok(G.complete(base[0]));
assert.ok(!G.complete({ region: 'MB', prizes: { db: [], g7: ['00'] } }));
assert.equal(G.rank(base.slice(1), 'XC'), null);
const r = G.rank(base, 'XC');
assert.equal(r.numbers[0], '457'); assert.equal(new Set(r.numbers).size, 10);
assert.deepEqual({ ...r.positions[0][0] }, { digit: 4, count: 200 });
// Kỳ đang xét không được ảnh hưởng tới số chọn cho chính kỳ đó.
const miss = G.backtest([...base, mb('999', '999')], 'XC');
assert.equal(miss.tested, 1); assert.equal(miss.hits, 0); assert.ok(Math.abs(miss.expected - 0.04) < 1e-9);
assert.equal(G.backtest([...base, mb('457', '457')], 'XC').hits, 4);
// Cửa sổ trượt phải khớp với tính lại từ đầu.
let seed = 7; const rnd = () => String((seed = seed * 16807 % 2147483647) % 1000).padStart(3, '0');
const all = Array.from({ length: 90 }, () => mb(rnd(), rnd()));
for (const type of ['XC', 'B2']) {
  let hits = 0;
  for (let i = 50; i < all.length; i++) { const s = new Set(G.rank(all.slice(0, i), type).numbers); hits += G.numbers(all[i], type).filter(x => s.has(x)).length; }
  assert.equal(G.backtest(all, type).hits, hits);
}
console.log('digit-position ranking checks OK');
