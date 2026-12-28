# Watchface

Repo dùng chung cho các dự án watchface. Trước đây repo này có tên cũ là
`redmi5lite` (Redmi Watch 5 Lite); nay đổi tên thành `watchface` và chia
folder theo hãng / thiết bị để thêm watchface mới không lẫn hệ sinh thái.

## Cấu trúc theo khu vực

| Khu vực | Thiết bị | Watchface | Hệ sinh thái |
| --- | --- | --- | --- |
| [`amazfit/active-2-round/`](amazfit/active-2-round/nocturne/) | Amazfit Active 2 Round (466×466) | **Nocturne** — đen, La Mã, 2 kim, pin `%`, ngày `DD`, thứ `T2..CN`, AOD chỉ kim + hub | Zepp OS (`zeus-cli`, gói `.zab`) |
| [`redmi-watch-5-lite/`](redmi-watch-5-lite/dai-ca-minimal/) | Redmi Watch 5 Lite (410×502) | **Dai Ca Minimal** (cũ, từ thời tên `redmi5lite`) — 12h xếp lớp, AOD outline | Gadgetbridge / EasyFace (gói `.bin`, build Windows) |

- Tài liệu quy trình + bài học đã kiểm chứng trên thiết bị thật:
  [`docs/WATCHFACE-DEVELOPMENT-GUIDE.md`](docs/WATCHFACE-DEVELOPMENT-GUIDE.md) —
  đọc trước khi làm watchface Zepp OS mới (có sẵn các bẫy khiến cài đặt lỗi
  “Failed to unzip the package” và màn hình đen).

## Thêm watchface mới

1. Tạo folder `<hang>/<thiet-bi>/<ten-watchface>/` (vd `amazfit/active-2-round/ten-moi/`).
2. Đặt source + `README.md` riêng cho từng watchface (thiết bị, cách build, cách cài).
3. Thêm dòng vào bảng ở trên.
4. Không commit `node_modules/`, file tạm build, token đăng nhập hay nhật ký
   thô — xem `.gitignore`.
