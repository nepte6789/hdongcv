# HTCV QR Preview Studio

Ứng dụng web một trang, dựa trên bố cục ảnh tham khảo: bên trái nhập thông tin, bên phải xem trước phiếu với 4 bước, ngày giờ, QR và thông tin hồ sơ.

## Chức năng

- Nhập tên hệ thống, trang nguồn, tài khoản, máy chủ, VIP, ghi chú.
- Tích chọn hoàn thành/chưa hoàn thành cho 4 bước, thanh tiến độ tự cập nhật.
- Giờ địa phương theo định dạng `dd/MM/yyyy HH:mm:ss`.
- Nút **Tạo mã QR mới** tạo mã ngẫu nhiên bằng `crypto.getRandomValues` (12 bytes).
- QR trỏ đến `https://nepte6789.github.io/hdongcv/?verify=<mã>`.
- Nút **Tải ảnh PNG**, **Copy ảnh**, **In / Lưu PDF**.
- Không cần backend để thử thiết kế. QR và xuất ảnh cần Internet tải thư viện CDN (qrcodejs, html2canvas).

## Chạy Local

```powershell
git clone https://github.com/nepte6789/hdongcv.git
cd hdongcv
py -3.10 -m http.server 8081
```

Truy cập http://localhost:8081 trong Chrome hoặc Edge. Copy ảnh cần trang HTTPS hoặc localhost.

## Quét QR từ điện thoại

Repo phải được triển khai trên GitHub Pages: Settings → Pages → Deploy from branch → main → /(root).

**Quan trọng:** Trang tra cứu chỉ hiển thị mã được quét và cảnh báo **chưa xác thực**. Mã QR là duy nhất mỗi lần tạo nhưng **không chứng minh một hồ sơ có thật**. Để QR tra cứu hồ sơ đã phát hành, cần backend/database, định danh bản ghi, kiểm soát quyền, cơ chế kiểm tra chữ ký chống giả mạo, khả năng thu hồi và HTTPS. Không nhúng khóa bí mật vào mã JS phía trình duyệt.

## Giới hạn / sử dụng phù hợp

Đây là công cụ **thiết kế giao diện**, không liên kết với V79, PP88, Isle of Man GSC hoặc bất kỳ cơ quan cấp phép nào. Mẫu không phải chứng nhận pháp lý, xác nhận VIP, giao dịch hoặc giải ngân. Giao diện và ảnh xuất luôn có dòng **BẢN THIẾT KẾ · KHÔNG PHẢI CHỨNG NHẬN CHÍNH THỨC**. Không dùng để gây hiểu nhầm rằng bên thứ ba đã xác nhận hồ sơ.
