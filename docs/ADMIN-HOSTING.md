# Hosting và đăng nhập Admin

- Website chính trên VPS: https://trairandongtam.vn/
- Đăng nhập quản trị trên VPS: https://trairandongtam.vn/admin/
- Kho nội dung: https://github.com/tramnmdongtam408-cell/trai-ran-dong-tam
- Bản Vercel cũ: https://trai-ran-dong-tam.vercel.app/ (trang `/admin/` chuyển tới CMS chính trên VPS).

Trang `/admin/` trên GitHub Pages và Vercel chuyển sang trang quản trị trên VPS. Website chính được VPS đồng bộ từ nhánh `main` mỗi 5 phút; GitHub Actions xuất bản thêm bản GitHub Pages. Project Vercel cũ hiện không liên kết Git và chỉ được triển khai thủ công.

## Đăng nhập

Tài khoản **Admin**, dùng mật khẩu đã được chủ dự án thiết lập. Mật khẩu không được ghi trong tài liệu hoặc repository. Chưa đăng nhập chỉ có form đăng nhập; nội dung CMS được tải từ endpoint riêng sau khi máy chủ xác nhận phiên.

Mật khẩu dùng scrypt N=32768, r=8, p=1, salt ngẫu nhiên. Cookie phiên 8 giờ có chữ ký HMAC; production dùng `__Host-`, `Secure`, `HttpOnly`, `SameSite=Strict`, không đặt Domain. Phiên được giữ khi tải lại trang. Mật khẩu được thay thì các phiên cũ không còn hợp lệ. Đăng xuất xóa cookie của trình duyệt. Cookie không chứa khóa GitHub.

Các request ghi kiểm tra cùng origin và CSRF. Login trả cùng một lỗi cho sai tài khoản/sai mật khẩu. Có giới hạn số lần thử theo IP trong từng tiến trình CMS.

## Biến môi trường riêng của server

- `CMS_ADMIN_USERNAME`
- `CMS_PASSWORD_HASH`
- `CMS_SESSION_SECRET`
- `CMS_GITHUB_TOKEN`

Các giá trị thật đã được thiết lập dưới dạng biến bí mật trên hosting. Chỉ `CMS_ADMIN_USERNAME` là tên tài khoản; trình duyệt không nhận ba biến bí mật còn lại. Không dùng tiền tố `NEXT_PUBLIC_` cho bí mật. Không thêm file môi trường vào Git. `.vercelignore` loại file môi trường, công cụ nội bộ và artifact khỏi source upload.

`NEXT_PUBLIC_ADMIN_URL` trỏ bản GitHub Pages và Vercel cũ về CMS chính trên VPS. `CMS_ORIGIN` khóa origin chính thức cho API trên VPS.

## Thay mật khẩu hoặc khóa GitHub

Dùng `scripts/configure-admin.mjs` với một dòng JSON qua stdin có `username`, `password` và tùy chọn `githubToken`. Không truyền mật khẩu trong tham số lệnh. Nếu không đưa token vào stdin, script lấy phiên GitHub CLI trên máy quản lý. Script tạo `.env.admin.local` được Git bỏ qua, chứa hash thay cho mật khẩu gốc và khóa phiên ngẫu nhiên.

Cập nhật `.env.admin.local` trên VPS rồi khởi động lại `trairandongtam-cms.service`. Không đặt mật khẩu/khóa trong mã nguồn hoặc bình luận commit. Thay cả hash và khóa phiên sẽ vô hiệu các phiên trước đó. Có thể thay riêng khóa GitHub bằng `scripts/rotate-cms-github-token.mjs` để giữ nguyên mật khẩu và khóa phiên.

## Chạy và kiểm tra cục bộ

```sh
npm run build
npm run admin:local
```

Mở `http://127.0.0.1:3004/admin/`. Cần cấu hình `.env.admin.local` trước. Phần public vẫn có thể chạy riêng bằng `npm run dev`; login và CMS cần server API.

`npm test` kiểm tra mật khẩu, phiên hết hạn/sửa chữ ký, cookie, quyền truy cập API, CSRF, khóa GitHub không lộ trong response và giữ nguyên quy trình xuất bản nguyên tử.

`scripts/admin-browser-check.cjs` nhận thông tin đăng nhập qua stdin tắt echo. Chạy với `ADMIN_TEST_ORIGIN` để kiểm tra local hoặc hosting thật. Script chỉ đăng nhập, đọc và đăng xuất; không xuất bản bài thử. Kiểm tra ảnh và trạng thái được lưu trong `artifacts/` đã bỏ qua khỏi Git.

## Bản Vercel cũ

Project `birbirthday-bao-na/trai-ran-dong-tam` không còn liên kết Git sau khi repository chuyển sang tài khoản mới. CMS API trên bản Vercel đã được cấp token của `tramnmdongtam408-cell`, nhưng trang quản trị mới mở sẽ chuyển tới VPS. Nội dung và website chính được quản lý qua repository mới và VPS; không dựa vào Vercel để tự xuất bản.
