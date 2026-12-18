# Cường Phát — bản nâng cấp

Tên miền dự kiến: https://vesinhcuongphat.com/. Chưa thay đổi DNS hay triển khai thực tế.

## Chạy trên Windows
1. Giải nén vào thư mục mới. Mở VS Code tại thư mục chứa package.json.
2. Dùng Node.js 22.12+ hoặc 24 LTS, chạy `npm ci` (nếu lỗi optional dependencies, chạy `npm install`).
3. `npm run dev` để xem giao diện; `npm run build` để tạo dist; `npm run preview` để kiểm tra bản build.
4. Nếu tiếp tục dùng GitHub Pages, xác minh quyền sở hữu tên miền, cấu hình custom domain và DNS theo hướng dẫn GitHub. CNAME đã có trong public. Chỉ deploy sau khi build thành công.

## Thay đổi
Banner toàn chiều rộng, header hotline, thông tin thành lập, danh mục dịch vụ có ảnh, typography và CSS responsive, thông tin pháp lý thu gọn, CTA gọi điện. Giữ menu, FAQ, ảnh minh họa, liên hệ và trang 404. SEO giữ prerender, canonical, sitemap, Open Graph và đổi schema thành LocalBusiness. Base đặt / cho tên miền riêng.

## Giới hạn
Source gốc chỉ có trang chủ và 404; không có Supabase/Admin. Bản này nâng cấp tất cả section hiện có, chưa tạo trang con độc lập. Không thêm dự án, khách hàng, email hoặc năng lực chưa xác minh. Ảnh hiện có cần xác minh quyền sử dụng trước khi công bố. Build trong môi trường Linux bị chặn do node_modules gốc chỉ chứa native binding Windows. Chưa kiểm thử giao diện trình duyệt hoặc triển khai. ZIP không chứa node_modules, dist hoặc .git.
