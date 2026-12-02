# Quản lý GitHub và CMS

- Tài khoản sở hữu: `tramnmdongtam408-cell`
- Kho mã nguồn và nội dung: https://github.com/tramnmdongtam408-cell/trai-ran-dong-tam
- Nhánh xuất bản: `main`
- Nội dung CMS: `content/content.json`; ảnh CMS tải lên nằm trong `public/assets/images/uploads/`
- Website và CMS chính: https://trairandongtam.vn/ và https://trairandongtam.vn/admin/

CMS trên VPS dùng `CMS_GITHUB_TOKEN` trong `.env.admin.local` để ghi nội dung vào kho. Tệp này được Git bỏ qua và không được đưa vào commit. Token phải thuộc tài khoản sở hữu kho và có quyền ghi nội dung. Thay riêng token bằng cách truyền qua stdin cho `scripts/rotate-cms-github-token.mjs`; script kiểm tra chủ tài khoản và quyền ghi trước khi thay, đồng thời giữ nguyên mật khẩu Admin và khóa phiên.

Sau khi thay token trên VPS, khởi động lại `trairandongtam-cms.service`. Kiểm tra CMS đọc được nội dung và token thuộc đúng tài khoản mới trước khi gỡ quyền cộng tác của tài khoản GitHub cũ. Bộ hẹn giờ `trairandongtam-sync.timer` lấy nhánh `main` mỗi 5 phút, build lại website và khởi động lại CMS khi có commit mới.

GitHub Actions xuất bản thêm một bản GitHub Pages tại https://tramnmdongtam408-cell.github.io/trai-ran-dong-tam/. Tên miền chính dùng VPS và HTTPS riêng.

Bản Vercel cũ tại https://trai-ran-dong-tam.vercel.app/ không còn liên kết Git. Trang `/admin/` của bản đó chuyển đến CMS chính trên VPS; những thay đổi nội dung trên website chính không phụ thuộc Vercel.
