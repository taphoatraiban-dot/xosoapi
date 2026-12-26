/* Ghi sẵn kết quả mới nhất và thống kê riêng của từng đài vào 36 trang đài.
   Chạy: node scripts/noi-dung-dai.cjs   (GitHub Actions chạy mỗi tối sau giờ quay) */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const API = 'https://zigpqddlhvjbjrwhfhaa.supabase.co/rest/v1/lottery_results';
const KEY = 'sb_publishable_U8VKihgNe0M7ff5KHB3Mvg_04ifZ7ni'; // khóa công khai, đã có sẵn trong các trang
const SITE = 'https://xosothantaiapi.info/';
const S = (slug, name, region, days, ...alias) => ({ slug, name, region, days, alias: [name, ...alias] });
const DAI = [
  S('tien-giang', 'Tiền Giang', 'MN', [0]), S('kien-giang', 'Kiên Giang', 'MN', [0]), S('da-lat', 'Đà Lạt', 'MN', [0], 'Lâm Đồng'),
  S('tp-ho-chi-minh', 'TP. Hồ Chí Minh', 'MN', [1, 6], 'TP HCM', 'TPHCM', 'Hồ Chí Minh'), S('dong-thap', 'Đồng Tháp', 'MN', [1]), S('ca-mau', 'Cà Mau', 'MN', [1]),
  S('ben-tre', 'Bến Tre', 'MN', [2]), S('vung-tau', 'Vũng Tàu', 'MN', [2]), S('bac-lieu', 'Bạc Liêu', 'MN', [2]),
  S('dong-nai', 'Đồng Nai', 'MN', [3]), S('can-tho', 'Cần Thơ', 'MN', [3]), S('soc-trang', 'Sóc Trăng', 'MN', [3]),
  S('tay-ninh', 'Tây Ninh', 'MN', [4]), S('an-giang', 'An Giang', 'MN', [4]), S('binh-thuan', 'Bình Thuận', 'MN', [4]),
  S('vinh-long', 'Vĩnh Long', 'MN', [5]), S('binh-duong', 'Bình Dương', 'MN', [5]), S('tra-vinh', 'Trà Vinh', 'MN', [5]),
  S('long-an', 'Long An', 'MN', [6]), S('binh-phuoc', 'Bình Phước', 'MN', [6]), S('hau-giang', 'Hậu Giang', 'MN', [6]),
  S('khanh-hoa', 'Khánh Hòa', 'MT', [0, 3], 'Khánh Hoà'), S('kon-tum', 'Kon Tum', 'MT', [0]), S('hue', 'Huế', 'MT', [0, 1], 'Thừa Thiên Huế'),
  S('phu-yen', 'Phú Yên', 'MT', [1]), S('dak-lak', 'Đắk Lắk', 'MT', [2], 'Đắc Lắc'), S('quang-nam', 'Quảng Nam', 'MT', [2]),
  S('da-nang', 'Đà Nẵng', 'MT', [3, 6]), S('binh-dinh', 'Bình Định', 'MT', [4]), S('quang-tri', 'Quảng Trị', 'MT', [4]), S('quang-binh', 'Quảng Bình', 'MT', [4]),
  S('gia-lai', 'Gia Lai', 'MT', [5]), S('ninh-thuan', 'Ninh Thuận', 'MT', [5]), S('quang-ngai', 'Quảng Ngãi', 'MT', [6]), S('dak-nong', 'Đắk Nông', 'MT', [6], 'Đắc Nông'),
  S('mien-bac', 'Miền Bắc', 'MB', [0, 1, 2, 3, 4, 5, 6], 'Hà Nội'),
];
const MIEN = { MN: ['miền Nam', '16h15'], MT: ['miền Trung', '17h15'], MB: ['miền Bắc', '18h15'] };
const THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
const GIAI = { db: 'Đặc biệt', g1: 'Giải nhất', g2: 'Giải nhì', g3: 'Giải ba', g4: 'Giải tư', g5: 'Giải năm', g6: 'Giải sáu', g7: 'Giải bảy', g8: 'Giải tám' };
const SO_GIAI = { MN: 18, MT: 18, MB: 27 };
const clean = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ngay = d => d.split('-').reverse().join('/');
const thu = d => THU[new Date(d + 'T12:00:00Z').getUTCDay()];
const nums = p => Object.values(p).flat().map(String);

/** Kho có hai kiểu lưu: {data:[...]} và danh sách trực tiếp (đôi khi là chuỗi JSON). */
function bangCua(row) {
  let d = row.data;
  if (typeof d === 'string') d = JSON.parse(d);
  if (d && !Array.isArray(d)) d = d.data;
  return Array.isArray(d) ? d : [];
}

/** Tách các kỳ đã đủ giải của một đài, cũ trước mới sau. */
function kyCuaDai(dai, rows) {
  const ten = new Set(dai.alias.map(clean));
  const out = [];
  for (const row of rows) {
    const draw = bangCua(row).find(x => ten.has(clean(x.province || x.station || x.name || (dai.region === 'MB' ? 'Miền Bắc' : ''))));
    if (!draw || !draw.prizes) continue;
    const all = nums(draw.prizes);
    if (all.length !== SO_GIAI[dai.region] || !all.every(x => /^\d{2,6}$/.test(x))) continue; // bỏ kỳ đang quay dở
    out.push({ date: row.draw_date, prizes: draw.prizes });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

function thongKe(ky) {
  const dem = Array(100).fill(0), cuoi = Array(100).fill(-1);
  ky.forEach((k, i) => nums(k.prizes).forEach(x => { const n = +x.slice(-2); dem[n]++; cuoi[n] = i; }));
  const so = [...Array(100).keys()], f = n => String(n).padStart(2, '0');
  return {
    tb: dem.reduce((a, b) => a + b, 0) / 100,
    nhieu: [...so].sort((a, b) => dem[b] - dem[a] || a - b).slice(0, 5).map(n => [f(n), dem[n]]),
    it: [...so].sort((a, b) => dem[a] - dem[b] || a - b).slice(0, 5).map(n => [f(n), dem[n]]),
    lau: [...so].sort((a, b) => cuoi[a] - cuoi[b] || a - b).slice(0, 5).map(n => [f(n), ky.length - 1 - cuoi[n], cuoi[n] < 0 ? null : ky[cuoi[n]].date]),
  };
}

function khoi(dai, ky) {
  const moi = ky[ky.length - 1], t = thongKe(ky), [mien, gio] = MIEN[dai.region], ten = esc(dai.name);
  const lich = dai.days.length === 7 ? 'tất cả các ngày trong tuần' : dai.days.map(d => THU[d]).join(' và ') + ' hằng tuần';
  const cungNgay = dai.region === 'MB' ? [] : DAI.filter(x => x !== dai && x.region === dai.region && x.days.some(d => dai.days.includes(d)));
  const tr = Object.keys(GIAI).filter(k => (moi.prizes[k] || []).length).map(k => `<tr><td>${GIAI[k]}</td><td class="${k === 'db' ? 'db' : 'nums'}">${moi.prizes[k].map(esc).join('  ·  ')}</td></tr>`).join('');
  const cuoiBang = dai.region === 'MB' ? ['Giải nhất', 'g1'] : ['Giải tám', 'g8'];
  const gan = ky.slice(-10).reverse().map(k => `<tr><td>${ngay(k.date)}</td><td class="nums">${esc(k.prizes.db[0])}</td><td class="nums">${esc(k.prizes[cuoiBang[1]][0])}</td></tr>`).join('');
  const lt = a => a.map(([n, c]) => `<b>${n}</b> (${c} lần)`).join(', ');
  const [dau, sau] = [t.nhieu[0], t.lau[0]];
  return `<!--NOI-DUNG-DAI--><section class="panel" id="ky-moi-nhat"><h2>Kết quả ${ten} kỳ mới nhất: ${thu(moi.date)} ngày ${ngay(moi.date)}</h2><table><caption>Bảng kết quả ${ten} ${ngay(moi.date)}</caption><tbody>${tr}</tbody></table></section>`
    + `<section class="panel"><h2>10 kỳ gần nhất của đài ${ten}</h2><table><thead><tr><th>Ngày quay</th><th>Đặc biệt</th><th>${cuoiBang[0]}</th></tr></thead><tbody>${gan}</tbody></table></section>`
    + `<section class="panel"><h2>Thống kê hai số cuối đài ${ten}</h2><p>Tính trên ${ky.length} kỳ đủ giải trong kho, từ ${ngay(ky[0].date)} đến ${ngay(moi.date)}, đếm hai số cuối của cả ${SO_GIAI[dai.region]} giải mỗi kỳ. Trung bình mỗi số từ 00 đến 99 xuất hiện ${t.tb.toFixed(1).replace('.', ',')} lần.</p>`
    + `<ul><li>Xuất hiện nhiều nhất: ${lt(t.nhieu)}.</li><li>Xuất hiện ít nhất: ${lt(t.it)}.</li><li>Lâu chưa xuất hiện nhất: ${t.lau.map(([n, c, d]) => `<b>${n}</b> (${d ? `${c} kỳ, lần cuối ${ngay(d)}` : 'chưa có trong kho'})`).join(', ')}.</li></ul>`
    + `<p>Số ${dau[0]} đứng đầu với ${dau[1]} lần, số ${sau[0]} vắng mặt lâu nhất. Đây là số liệu đã qua: mỗi kỳ quay độc lập, nên số ra nhiều hay vắng lâu đều không có khả năng xuất hiện cao hơn ở kỳ sau. Xem <a href="/kiem-chung-so-lau-chua-ra.html">phần kiểm chứng trên toàn bộ kho dữ liệu</a>.</p></section>`
    + `<section class="panel"><h2>Lịch quay và cách dò vé ${ten}</h2><p>Đài ${ten} thuộc khu vực ${mien}, mở thưởng ${lich}, bắt đầu khoảng ${gio}.${cungNgay.length ? ` Các đài ${mien} quay cùng ngày: ${cungNgay.map(x => `<a href="/xo-so-${x.slug}.html">${esc(x.name)}</a>`).join(', ')}. Khi dò vé cần xem đúng tên đài in trên vé để không nhầm sang các đài này.` : ''}</p>`
    + (dai.region === 'MB'
      ? '<p>Vé miền Bắc có 5 chữ số và ký hiệu riêng. Muốn trúng giải đặc biệt, vé phải trùng cả 5 số và có ký hiệu trùng với một trong các ký hiệu được công bố. <a href="/cach-do-ve-so-mien-bac.html">Xem cách dò vé miền Bắc</a>.</p>'
      : `<p>Vé có 6 chữ số. Dò từ giải tám (2 số cuối) lên giải đặc biệt (đủ 6 số); một vé trùng nhiều giải được lĩnh đủ. <a href="/cach-do-ve-so-mien-nam-mien-trung.html">Xem cách dò từng giải kèm ví dụ</a> hoặc <a href="/do-ve-so.html">dùng công cụ dò vé</a>.</p>`)
    + `<p><a href="/thu-tuc-linh-thuong-xo-so.html">Thủ tục lĩnh thưởng</a> · <a href="/co-cau-giai-thuong-xo-so.html">Cơ cấu giải thưởng</a> · <a href="/lich-quay-xo-so-3-mien.html">Lịch quay cả tuần</a> · <a href="/thong-ke-2-so.html">Thống kê 2 số</a> · <a href="/tra-cuu-lich-su-so.html">Tra cứu một con số</a></p></section><!--/NOI-DUNG-DAI-->`;
}

const RE = /<!--NOI-DUNG-DAI-->[\s\S]*?<!--\/NOI-DUNG-DAI-->/;
function chen(html, block) {
  if (RE.test(html)) return html.replace(RE, () => block);
  const i = html.indexOf('</section>', html.indexOf('id="ket-qua"'));
  if (i < 0) throw Error('Không tìm thấy chỗ chèn nội dung');
  return html.slice(0, i + 10) + block + html.slice(i + 10);
}

async function tai(region) {
  const out = [];
  for (let from = 0; ; from += 500) {
    const r = await fetch(`${API}?select=draw_date,data&region=eq.${region}&order=draw_date.asc&limit=500&offset=${from}`, { headers: { apikey: KEY } });
    if (!r.ok) throw Error(`Supabase ${region}: HTTP ${r.status}`);
    const rows = await r.json(); out.push(...rows);
    if (rows.length < 500) return out;
  }
}

async function main() {
  const [MN, MT, MB] = await Promise.all(['MN', 'MT', 'MB'].map(tai)), kho = { MN, MT, MB };
  const viet = [];
  let sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  for (const dai of DAI) {
    const file = `xo-so-${dai.slug}.html`, ky = kyCuaDai(dai, kho[dai.region]);
    if (ky.length < 30) throw Error(`${dai.name}: chỉ có ${ky.length} kỳ, dừng để không ghi nội dung thiếu`);
    viet.push([file, chen(fs.readFileSync(path.join(root, file), 'utf8'), khoi(dai, ky))]);
    const re = new RegExp(`(<loc>${SITE}${file}</loc>)(?:<lastmod>[^<]*</lastmod>)?`);
    sitemap = sitemap.replace(re, `$1<lastmod>${ky[ky.length - 1].date}</lastmod>`);
  }
  for (const [file, html] of viet) fs.writeFileSync(path.join(root, file), html); // chỉ ghi khi cả 36 đài đều hợp lệ
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
  console.log('Đã cập nhật', viet.length, 'trang đài');
}
module.exports = { DAI, kyCuaDai, thongKe, khoi, chen };
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
