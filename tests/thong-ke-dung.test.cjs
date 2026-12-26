// Chặn các lỗi thống kê đã gặp: đài bị tách tên, thiếu cặp đảo, nút 4 số bị khóa, dò vé không nhận đài.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = f => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');
const ctx = {}; ctx.globalThis = ctx; vm.runInNewContext(read('stats-data.js'), ctx);
const { station, draws } = ctx.XosoStats;
for (const [a, b] of [['TP HCM', 'TP Hồ Chí Minh'], ['TP. Hồ Chí Minh', 'TP Hồ Chí Minh'], ['Thừa Thiên Huế', 'Huế'], ['Đắc Nông', 'Đắk Nông'], ['Đắc Lắc', 'Đắk Lắk']])
  assert.equal(station(a), station(b), a);
assert.equal(station('Vĩnh Long'), 'Vĩnh Long');
const p = { db: ['123456'], g1: ['12345'], g2: ['12345'], g3: Array(2).fill('12345'), g4: Array(7).fill('12345'), g5: ['1234'], g6: Array(3).fill('1234'), g7: ['123'], g8: ['12'] };
const rows = ['Huế', 'Thừa Thiên Huế'].map((province, i) => ({ region: 'MT', draw_date: '2026-10-1' + i, data: { data: [{ province, prizes: p }] } }));
assert.equal(new Set(draws(rows).map(x => x.data.province)).size, 1);

const lich = read('lich-mo-thuong-do-ve.html').match(/function norm\(s\)\{.*\}/)[0];
const norm = vm.runInNewContext('(' + lich.replace('function norm', 'function') + ')');
for (const [a, b] of [['Đắk Lắk', 'Đắc Lắc'], ['Đắk Nông', 'Đắc Nông'], ['TP. Hồ Chí Minh', 'TP HCM'], ['Thừa Thiên Huế', 'Huế']]) assert.equal(norm(a), norm(b), a);

const loop = read('thong-ke-xoso.html').match(/const pairs=\[\];(for\(let i=0;.*?\]\);\})/)[1];
const by2 = new Map(Array.from({ length: 100 }, (_, i) => [String(i).padStart(2, '0'), 1])), pairs = [];
vm.runInNewContext(loop, { by2, pairs, String });
assert.equal(pairs.length, 55);
assert.equal(pairs.reduce((s, x) => s + Number(x[1]), 0), 100);

const four = read('thong-ke-4-so.html'), run = four.slice(four.indexOf("async function run(){const btn=$('top4Go')"), four.indexOf("$('top4Go').addEventListener"));
assert.ok(run.length > 500 && !run.includes('requestGeneration'), 'top4 run() dùng biến chưa khai báo');
console.log('statistics correctness checks OK');
