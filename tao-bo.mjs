// Sinh bộ request để nhập vào Postman: tu-sach.postman_collection.json và moi-truong.postman_environment.json
import { writeFileSync } from 'node:fs';
const r = (name, method, path, { body, token, test, truoc } = {}) => ({
  name,
  request: { method, header: body ? [{ key: 'Content-Type', value: 'application/json' }] : [], url: `{{goc}}${path}`,
    ...(body ? { body: { mode: 'raw', raw: JSON.stringify(body, null, 2), options: { raw: { language: 'json' } } } } : {}),
    auth: token ? { type: 'bearer', bearer: [{ key: 'token', value: `{{${token}}}`, type: 'string' }] } : { type: 'noauth' } },
  event: [{ listen: 'test', script: { type: 'text/javascript', exec: test.trim().split('\n') } }],
});
const ma = (n) => `pm.test("Mã là ${n}", () => pm.response.to.have.status(${n}));`;
const don = process.argv.includes('--khong-don') ? [] : [
  r('Lan trả sách, để lần sau chạy lại được', 'POST', '/sach/2/tra', { token: 'token_lan', test: ma(200) })];
const item = [
  r('Lan đăng nhập', 'POST', '/dang-nhap', { body: { ten: 'Lan' }, test: `${ma(200)}\npm.environment.set("token_lan", pm.response.json().token);` }),
  r('Minh đăng nhập', 'POST', '/dang-nhap', { body: { ten: 'Minh' }, test: `${ma(200)}\npm.environment.set("token_minh", pm.response.json().token);` }),
  r('Đăng nhập mà quên tên', 'POST', '/dang-nhap', { body: {}, test: ma(400) }),
  r('Xem sách còn trên tủ', 'GET', '/sach?con=true', { test: `${ma(200)}
pm.test("Cuốn nào cũng đang rảnh", () => {
  for (const s of pm.response.json()) pm.expect(s.nguoi_muon).to.eql(null);
});` }),
  r('Mượn mà chưa đăng nhập', 'POST', '/sach/2/muon', { test: ma(401) }),
  r('Lan mượn cuốn số 2', 'POST', '/sach/2/muon', { token: 'token_lan', test: `${ma(200)}\npm.test("Đứng tên Lan", () => pm.expect(pm.response.json().nguoi_muon).to.eql("Lan"));` }),
  r('Minh mượn lại đúng cuốn đó', 'POST', '/sach/2/muon', { token: 'token_minh', test: ma(409) }),
  r('Xem lại cuốn số 2', 'GET', '/sach', { test: `pm.test("Vẫn đứng tên Lan", () => {
  const s = pm.response.json().find((x) => x.id === 2);
  pm.expect(s.nguoi_muon).to.eql("Lan");
});` }),
  r('Mượn cuốn không có', 'POST', '/sach/999/muon', { token: 'token_lan', test: ma(404) }),
  ...don,
];
writeFileSync('tu-sach.postman_collection.json', JSON.stringify({ info: { name: 'Tủ sách xóm', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' }, item }, null, 2));
writeFileSync('moi-truong.postman_environment.json', JSON.stringify({ name: 'Máy mình', values: [{ key: 'goc', value: 'http://localhost:4000', enabled: true }] }, null, 2));
