# Tủ sách xóm: tập test API bằng Postman

Máy chủ một tệp, không cần cài thêm thư viện. Trong đó có **ba lỗi cài sẵn** để bạn tập tìm.

1. Cài [Node.js](https://nodejs.org) bản mới, rồi mở terminal ở thư mục này.
2. `node may-chu.mjs`, tủ sách mở ở `http://localhost:4000`.
3. Trong Postman bấm Import, chọn `tu-sach.postman_collection.json` và `moi-truong.postman_environment.json`. Chọn môi trường **Máy mình** ở góc trên bên phải.
4. Bấm vào tên bộ, chọn Run: 12 câu kiểm, 5 câu đỏ. Tìm đủ ba lỗi rồi hãy coi bước 5.
5. Sửa ba lỗi ngay trong `may-chu.mjs`, mỗi lỗi một dòng. Lưu, Ctrl+C, rồi `node may-chu.mjs` lại. Run, xanh hết. Kẹt thì so với `may-chu-da-sua.mjs`.

| Gửi | Để làm gì |
| --- | --- |
| `GET /sach`, `GET /sach?con=true` | xem sách, xem sách còn trên tủ |
| `POST /dang-nhap` với `{"ten":"Lan"}` hoặc `{"ten":"Minh"}` | lấy token |
| `POST /sach/2/muon`, `POST /sach/2/tra` kèm Bearer token | mượn, trả cuốn số 2 |

## Mấy dòng kiểm trong video, để so lại khi gõ sai

Gõ vào mục Scripts, After response của phiếu.

Phiếu đăng nhập của Lan, cất token (phiếu của Minh thì đổi thành `token_minh`):

```js
pm.environment.set("token_lan", pm.response.json().token);
```

Kiểm mã trả lời, đổi hai chỗ: tên câu kiểm và con số:

```js
pm.test("Mã là 400", () => pm.response.to.have.status(400));
```

Kiểm cuốn sổ, đặt ở phiếu xem đủ bốn cuốn sách (`GET {{goc}}/sach`, bỏ chọn `con` trong Params), đổi số cuốn sách và cái tên:

```js
pm.test("Vẫn đứng tên Lan", () => {
  const s = pm.response.json().find((x) => x.id === 2);
  pm.expect(s.nguoi_muon).to.eql("Lan");
});
```

Token ở đây ngắn và dễ đoán vì chỉ để học, đừng làm vậy ở máy chủ thật. Tệp `tao-bo.mjs` sinh ra hai tệp Postman, chạy lại khi bạn muốn có bộ gốc.

Kênh YouTube: [TechNewLife](https://www.youtube.com/@TechNewLife)
