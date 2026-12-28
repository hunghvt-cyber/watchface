# Quy trình làm watchface — bài học đã kiểm chứng trên thiết bị thật

Tài liệu này đúc kết từ dự án Nocturne (Amazfit Active 2 Round, Zepp OS),
nơi một gói cài được nhưng hiện màn đen và một gói bị báo
“Failed to unzip the package”. Cứ theo checklist này từ đầu thay vì
thử–sai lại.

## 0. Nguyên tắc vàng: bắt đầu từ mẫu chạy được, đổi từng nhóm một

1. Lấy sample chính thức chạy được trên đúng thiết bị đích làm mốc
   (vd `zepp-health/zeppos-samples` → `watchface/3.0/timer`, sửa target
   sang thiết bị của mình, build cloud preview, cài thử). Sample cài được
   mới là nền để chẩn đoán.
2. Mỗi lần quét QR chỉ đổi **một nhóm biến**: cấu hình gói / JS / asset.
   Đổi nhiều thứ cùng lúc thì quét thành công cũng không biết vì sao.
3. Mỗi bản test dùng **appId mới chưa từng dùng** (tăng dần, vd 1000003,
   1000004…) và khi cập nhật cùng appId thì **tăng version.code**.
   Bản lỗi cũ đã nằm trên đồng hồ sẽ che mất bản sửa nếu không làm vậy.

## 1. Cấu hình gói — tránh “Failed to unzip the package”

Lỗi này là mã 86 (`UNZIP_FAILED`) thiết bị trả về khi nhận gói, không phải
lỗi giải nén ở điện thoại. ZIP sạch (CRC đúng, `unzip -t` pass) vẫn bị.
Nguyên nhân đã xác minh gián tiếp: **nhóm cấu hình gói cũ** gồm

- `module.watchface.path: "watchface/index"` — máy tròn cần
  `"watchface/round/index"` (file đi kèm ở `watchface/round/index.js`);
- appId từng dùng cho bản lỗi / version code thấp.

Cách làm đúng từ đầu:

- Copy nguyên pattern cấu hình của mẫu chạy được: `configVersion: "v3"`,
  target đúng thiết bị, `platforms: [{st: "r", sr: "w466"}]` cho màn tròn
  466, `designWidth` bằng độ phân giải thiết bị, `path` trỏ
  `watchface/<shape>/index` (`round` cho máy tròn).
- Sau build, giải nén kiểm tra: `.zab` → `.zpk` → `device.zip` →
  `app.json` đúng `path`, có `watchface/<shape>/index.bin`, đủ asset,
  `zipfile.testzip()` = None. Kiểm tra offline kiểu này là bắt buộc
  nhưng **không thay được** việc quét cài thật.
- Tên file trong ZIP dài >31 ký tự từng bị nghi ngờ; đã thử rút toàn bộ
  xuống ≤29 ký tự mà vẫn lỗi → không phải nguyên nhân chính. Vẫn giữ
  tên ngắn (≤29) cho chắc ăn, nhưng đừng dùng nó làm chẩn đoán đầu tiên.

## 2. JS runtime — tránh màn hình đen thui

Cài thành công mà đen toàn màn thường là **JS crash trước khi tạo widget**
hoặc widget đầu tiên không vẽ được. Ba bẫy đã dính:

### 2.1 `px()` chỉ nhận hằng số

- Zeus transform `px(466)` lúc build; `px(SCREEN_SIZE)`, `px(CENTER_X)`
  (biến) **không** được transform, sót lại lời gọi `px()` tới runtime
  trong bytecode → crash → đen toàn màn.
- Quy tắc: mọi `px(...)` trong code phải là số nguyên viết thẳng
  (`px(233)`, `px(12)`…). Không dùng biến, không dùng biểu thức.
- Kiểm chứng offline trước khi gửi quét: trích strings của
  `watchface/round/index.bin`, atom `px` phải bằng **0** (như gói mẫu).
  Còn atom `px` là còn nguy cơ.

### 2.2 Không dùng global legacy ở API mới

- Ở API 4.2, `hmSetting` / `hmUI` không tự có nếu không import
  device-polyfill như template cũ. Dùng chuẩn hiện tại:

  ```js
  import ui from '@zos/ui'
  import { getScene, SCENE_AOD } from '@zos/app'
  ```

  rồi `ui.createWidget(ui.widget.IMG, {...})`,
  `ui.show_level.ONLY_NORMAL`, `ui.align.CENTER_H`, `ui.data_type.BATTERY`.
- `console.log()` dùng được; muốn log đẹp thì `log.getLogger()` từ
  `@zos/utils` như sample.

### 2.3 Cấu trúc WatchFace theo mẫu

```js
WatchFace({
  initView() { /* toàn bộ createWidget ở đây */ },
  onInit() { console.log('onInit') },
  build() { this.initView() },
  onDestroy() {},
})
```

Đừng tạo widget trực tiếp trong `build()` theo kiểu tự chế khi chưa rõ
lifecycle — theo mẫu chạy được là an toàn nhất.

### 2.4 Widget hệ thống: bọc try/catch từng cái

`TEXT_IMG`, `IMG_WEEK`, `IMG_DATE` dễ lỗi tham số. Bọc từng
`createWidget` trong `try/catch` + `console.log` để một widget lỗi không
giết cả mặt đồng hồ, và khi test sẽ biết đúng widget nào thiếu:

- `TEXT_IMG`: `font_array` đủ 10 ảnh `0–9` (`type: ui.data_type.BATTERY`
  cho pin), kèm `unit_sc/unit_tc/unit_en` nếu có ký hiệu `%`.
- `IMG_DATE` chỉ ngày: chỉ truyền `day_*` với `day_follow: 0`,
  `day_zero: 1` (đã chạy thật), không cần `month_*`.
- `TIME_POINTER`: `hour_/minute_centerX/Y` là tâm quay trên màn,
  `hour_/minute_posX/Y` là pivot trong ảnh kim, `*_path` là ảnh kim.
- `show_level`: `ONLY_NORMAL`=1, `ONAL_AOD`=2 (`ONLY_AOD` cũng =2);
  hiện cả Normal + AOD thì `ONLY_NORMAL | ONAL_AOD` hoặc bỏ `show_level`.

## 3. Asset

- PNG RGBA 8-bit, không interlace. Zeus tự chuyển PNG → ZPM lúc build
  (`[PNG2TGA] Converting...` trong log) — lo ảnh hỏng thì giải mã ZPM
  (header 64 byte + palette 1024 byte + dữ liệu index theo chiều rộng
  padded) so pixel với PNG gốc; Nocturne khớp 99,3%.
- Tên file ngắn, tránh ký tự lạ. Đường dẫn trong JS là tương đối theo
  thư mục ảnh của target, vd `images/dial_bg.png` ↔
  `assets/active-2-round.w466-r/images/dial_bg.png`.
- Đừng kết luận “asset hỏng” chỉ vì màn đen: hãy test bản chỉ gồm 1 IMG
  nền trước (như bản F của Nocturne) để tách bạch JS/asset/widget khác.

## 4. Build, preview và cài trên thiết bị thật

```bash
npm install    # theo package.json (@zeppos/zeus-cli)
npx zeus preview -t "Amazfit Active 2 (Round)"
```

- `-t` nhận **tên thiết bị hiển thị**, không nhận slug
  (`active-2-round` bị từ chối).
- Đăng nhập Zepp một lần bằng `zeus` (token ở `~/.zepp/.zeus`):
  không in ra, không commit, không gửi cho worker review.
- Cloud preview hết hạn theo QR (thường ~2 ngày thực tế hiển thị trong
  log là 2027 — đọc dòng “will expire” trong log build).
- QR dạng khối ký tự trong chat hay vỡ; cách làm việc: xuất QR PNG →
  phục vụ qua HTTP nội bộ (LAN/Tailscale) → mở link toàn màn hình trên
  điện thoại → quét bằng Zepp (Developer Mode → Scan).
- Cài xong phải **chọn lại mặt mới** trong danh sách mặt đồng hồ trên
  đồng hồ; nếu có nhiều bản cùng tên (appId khác nhau) thì nhận diện
  bằng tên riêng cho bản test (vd `NocturneFix`) để không chọn nhầm
  bản đen cũ.

## 5. Khi lỗi: thứ tự chẩn đoán đã dùng (đừng quay lại từ đầu)

1. Chuỗi lỗi điện thoại ↔ mã lỗi thiết bị: trace APK Zepp
   (`resources.arsc` tìm chuỗi, map sang enum lỗi) để biết tầng nào báo
   (vd 86 = `UNZIP_FAILED` ở khâu nhận gói trên đồng hồ).
2. So gói mẫu chạy được với gói lỗi ở **mọi tầng**: `app.json` trong
   `device.zip`, cấu trúc ZIP, bytecode (strings/atom), asset ZPM.
3. Khoanh bằng bản tối thiểu: chỉ 1 widget → thêm dần
   (dial → kim → hub → widget hệ thống), mỗi bước 1 lần quét.
4. `logcat` điện thoại thường **không** có log JS của watchface ở bản
   release; cần log thiết bị thì dùng log screen của Developer Mode
   trong app Zepp, hoặc suy luận bằng cách trên.
5. Chỉ sửa source chính sau khi đã khoanh được nguyên nhân bằng bản
   chẩn đoán; giữ backup gói trước đó để quay lui được.

## 6. Trước khi báo “xong”

- [ ] Gói build từ source chính (không phải thư mục chẩn đoán).
- [ ] Quét cài thật: hiện đúng ở Normal **và** AOD, kim chạy đúng,
      widget hệ thống đúng dữ liệu (pin/thứ/ngày…).
- [ ] Kiểm tra offline gói cuối: `testzip` pass, `path` đúng,
      atom `px` = 0 trong `index.bin`, đủ asset JS tham chiếu.
- [ ] Ghi lại vào README/PROGRESS: appId + version đã dùng trên thiết bị.

## 7. Hệ sinh thái khác trong repo này

`redmi-watch-5-lite/dai-ca-minimal/` là hệ Gadgetbridge/EasyFace
(gói `.bin` từ FPRJ, build trên Windows bằng `Build-Windows.ps1`) —
quy trình và bẫy của hệ Zepp ở trên **không** áp dụng. Đừng trộn hai hệ:
khác định dạng gói, khác cách cài, khác toolchain.
