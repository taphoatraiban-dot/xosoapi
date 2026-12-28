const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const c = {}; c.globalThis = c; vm.createContext(c);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../dai-khac.js'), 'utf8'), c);
const K = c.DaiKhac, d = (region, province, date, db, tail) => ({ region, province, date, prizes: region === 'MB' ? { db: ['000' + db], g7: tail } : { db: ['0000' + db], g8: [tail] } });
const rows = [
  d('MN', 'A', '2026-12-26', '11', '22'), d('MT', 'B', '2026-12-26', '33', '44'), d('MB', 'Miền Bắc', '2026-12-26', '55', ['66', '66', '66', '66']),
  d('MT', 'C', '2026-12-23', '11', '77'), d('MN', 'D', '2026-12-22', '88', '88'), d('MT', 'B', '2026-12-24', '22', '99')];
const get = (r, p, x) => [...K.pick(rows, { region: r, province: p }, x)].map(y => y.s).join();
// Miền Trung thấy Miền Nam cùng ngày, không thấy chính miền mình và Miền Bắc; bỏ số đài B đã ra; bỏ ngày cũ hơn 3 ngày.
assert.equal(get('MT', 'B', '2026-12-26'), '11,77');
assert.equal(get('MN', 'A', '2026-12-26'), '11,22,77,99');
assert.equal(get('MB', 'Miền Bắc', '2026-12-26'), '11,22,33,44,77,99');
assert.ok(K.complete(rows[0]) && K.complete(rows[2]));
assert.ok(!K.complete({ region: 'MN', province: 'A', prizes: { db: [], g8: ['12'] } }));
const own = [d('MN', 'A', '2026-12-19', '01', '02'), d('MN', 'A', '2026-12-12', '01', '02')];
assert.equal(K.nextDate(own, { region: 'MN', province: 'A' }, '2026-12-26'), '2026-12-26');
assert.equal(K.nextDate([...own, rows[0]], { region: 'MN', province: 'A' }, '2026-12-26'), '2027-01-02');
assert.equal(K.nextDate(own, { region: 'MN', province: 'A' }, '2026-12-21'), '2026-12-26');
assert.equal(K.nextDate([], { region: 'MN', province: 'A' }, '2026-12-21'), null);
// Đài quay hai thứ (thứ Hai và thứ Bảy): kỳ tới phải theo đúng thứ đã chọn.
const hai=[d('MN','A','2026-12-21','01','02'),d('MN','A','2026-12-26','03','04')],A={region:'MN',province:'A'};
assert.equal(K.nextDate(hai,A,'2026-12-28',1),'2026-12-28');
assert.equal(K.nextDate(hai,A,'2026-12-28',6),'2027-01-02');
assert.equal(K.nextDate(hai,A,'2026-12-28',3),null);
assert.equal(K.lastDraw(hai,A,'2026-12-28',1).date,'2026-12-21');
assert.equal(K.lastDraw(hai,A,'2026-12-28',6).date,'2026-12-26');
assert.equal(K.lastDraw(hai,A,'2026-12-28').date,'2026-12-26');
console.log('other-station filter checks OK');
