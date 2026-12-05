# Dùng máy Mac để phát triển website Trại Rắn Đồng Tâm

## 1. Mở dự án trong VS Code

Trong VS Code chọn **Clone Git Repository**, dán URL:

```text
https://github.com/tramnmdongtam408-cell/trai-ran-dong-tam.git
```

Chọn thư mục `Documents`, rồi bấm **Open** sau khi clone xong. Đăng nhập Gmail trong Safari không tự đăng nhập GitHub trong VS Code; khi cần push, dùng **Sign in to GitHub** của VS Code và hoàn tất xác thực trên máy Mac.

## 2. Chạy thử và sửa website

Dự án cần Node.js **22.14 trở lên** và npm. Mở Terminal trong VS Code tại thư mục dự án:

```sh
node --version
npm ci
npm run dev
```

Xem website tại `http://localhost:3001`. Trước khi đẩy thay đổi lên GitHub:

```sh
npm test
npm run build
npm run check
```

Trước mỗi lần sửa, chạy `git pull --ff-only`. Sau khi sửa, kiểm tra `git status`, commit và push lên nhánh `main`. VPS đồng bộ từ `main` theo chu kỳ. Xem thêm [quản lý GitHub](GITHUB-MANAGEMENT.md) và [hosting](ADMIN-HOSTING.md).

## 3. Kết nối VPS

Khóa riêng đã được chuyển riêng qua AnyDesk vào máy Mac, **không nằm trong repository**:

```text
/Users/mongtram/.ssh/CS-Linux-20261130132643659 (1).pem
```

Trên chính máy Mac, đặt quyền đọc khóa rồi kết nối:

```sh
chmod 700 ~/.ssh
chmod 600 ~/.ssh/'CS-Linux-20261130132643659 (1).pem'
ssh -i ~/.ssh/'CS-Linux-20261130132643659 (1).pem' -p 24700 root@103.56.162.36
```

Nếu SSH yêu cầu xác nhận khóa máy chủ, đối chiếu fingerprint với nhà cung cấp VPS trước khi chấp nhận. Nếu hỏi mật khẩu hoặc passphrase, nhập trực tiếp trên máy Mac. Không lưu mật khẩu, token hoặc nội dung PEM trong tài liệu, mã nguồn hay commit.

- Website chính: https://trairandongtam.vn/
- CMS: https://trairandongtam.vn/admin/
