// API của tủ sách cho mượn trong xóm. Không cần cài gì thêm: node may-chu.mjs
// Có ba lỗi cài sẵn để tập tìm. Bản đã sửa để so lại: may-chu-da-sua.mjs
import { createServer } from 'node:http';
const sach = [
  { id: 1, ten: 'Dế Mèn phiêu lưu ký', nguoi_muon: null },
  { id: 2, ten: 'Đất rừng phương Nam', nguoi_muon: null },
  { id: 3, ten: 'Số đỏ', nguoi_muon: 'Bác Sáu' },
  { id: 4, ten: 'Tắt đèn', nguoi_muon: null },
];
const the = { 'the-cua-lan': 'Lan', 'the-cua-minh': 'Minh' };          // thẻ để dạy, máy chủ thật phải khác

const docBody = async (req) => { let s = ''; for await (const c of req) s += c; return s; };
createServer(async (req, res) => {
  const tra = (ma, du) => { res.writeHead(ma, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(du)); };
  const url = new URL(req.url, 'http://may'); const body = await docBody(req);
  let du = {};
  if (body) {
    if (!(req.headers['content-type'] || '').includes('json')) return tra(415, { loi: 'Body phải là JSON' });
    try { du = JSON.parse(body); } catch { return tra(400, { loi: 'JSON viết sai' }); }
  }
  if (req.method === 'GET' && url.pathname === '/sach') {
    const con = url.searchParams.get('con');
    return tra(200, con === 'true' ? sach.filter((s) => !s.nguoi_muon) : sach);
  }
  if (req.method === 'POST' && url.pathname === '/dang-nhap') {
    const ma = Object.keys(the).find((k) => the[k] === du.ten);
    if (!ma && du.ten) return tra(401, { loi: 'Không có thành viên này' });
    return tra(200, { token: ma });                                      // LỖI 1: quên gửi tên vẫn báo 200
  }
  const khop = url.pathname.match(/^\/sach\/(\d+)\/(muon|tra)$/);
  if (req.method === 'POST' && khop) {
    const ai = the[(req.headers.authorization || '').replace('Bearer ', '')];
    if (!ai) return tra(401, { loi: 'Chưa đăng nhập' });
    const s = sach.find((x) => x.id === Number(khop[1]));
    if (!s) return tra(200, { ok: true });                               // LỖI 3: sách không có vẫn báo 200
    if (khop[2] === 'muon') {
      s.nguoi_muon = ai;                                                 // LỖI 2: có người mượn rồi vẫn cho mượn, ghi đè tên
    } else {
      if (s.nguoi_muon !== ai) return tra(403, { loi: 'Bạn không mượn cuốn này' });
      s.nguoi_muon = null;
    }
    return tra(200, s);
  }
  tra(404, { loi: 'Không có đường này' });
}).listen(4000, '127.0.0.1', () => console.log('Tủ sách mở ở http://localhost:4000'));
