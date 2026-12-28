# Nocturne — Amazfit Active 2 Round

Watchface Zepp OS cho **Amazfit Active 2 (Round)**, màn tròn 466×466
(API 4.2). Đã xác minh chạy thật trên đồng hồ: hiển thị đầy đủ ở Normal
và AOD.

## Thiết kế

- Nền đen tuyệt đối; vạch phút + baton + số La Mã `XII` / `IX` / `VI`.
- 2 kim giờ/phút kiểu lá thuôn + hub vành tròn rỗng ở tâm.
- Trái: pin chỉ phần trăm (`%`), không icon.
- Phải: cửa sổ 1 hàng — thứ tiếng Việt `T2..T7, CN` | ngày `DD` hai chữ số
  có số 0 đầu (`01`–`31`). Không tháng, không dấu `/`.
- AOD: nền đen, chỉ 2 kim + hub với cùng hình học như Normal
  (pixel sáng tối đa ~2,3% vòng tròn).

## Cấu trúc

```text
app.js / app.json          cấu hình v3 (target active-2-round, sr w466)
package.json               @zeppos/zeus-cli 1.10.3 (devDependency)
watchface/round/index.js   logic WatchFace (import @zos/ui, px() hằng số)
assets/active-2-round.w466-r/images/*.png   33 ảnh (tên ngắn <= 29 ký tự)
dist/*.zab                 gói cài sẵn bản 0.1.1 (appId 1000006, code 2)
```

## Build & cài thử trên thiết bị thật (cloud preview)

```bash
npm install                 # cài zeus-cli theo package.json
npx zeus preview -t "Amazfit Active 2 (Round)"
```

- Tên target phải là **tên thiết bị hiển thị** (`Amazfit Active 2 (Round)`),
  không phải slug `active-2-round`.
- `zeus preview` yêu cầu đăng nhập Zepp một lần (lưu ở `~/.zepp/.zeus` —
  không commit file này). Sau khi build, quét QR bằng mục Scan trong
  Zepp App (Developer Mode) rồi chọn mặt **Nocturne** trong danh sách
  mặt đồng hồ trên đồng hồ.
- QR dạng chữ trong chat hay bị vỡ ký tự: xuất ảnh QR PNG và mở link
  ảnh toàn màn hình trên điện thoại rồi quét.

## Lưu ý bắt buộc khi sửa code

Đọc kỹ [`docs/WATCHFACE-DEVELOPMENT-GUIDE.md`](../../../docs/WATCHFACE-DEVELOPMENT-GUIDE.md).
Ba lỗi đã trả giá trong dự án này:

1. `path: watchface/index` (thay vì `watchface/round/index`) + appId cũ →
   thiết bị báo **“Failed to unzip the package”** ngay khi cài.
2. `px(BIẾN)` không được transform lúc build → crash runtime, **màn đen thui**
   dù cài thành công. Chỉ dùng `px(<số hằng>)`.
3. Global `hmSetting`/`hmUI` không có ở API 4.2 nếu không import —
   dùng `import ui from '@zos/ui'` và `getScene()` từ `@zos/app`.
