# AGENTS.md — Quy tắc nghiệp vụ & kiểm thử trên web

Tài liệu này quy định các nguyên tắc nghiệp vụ, luồng dữ liệu và tiêu chí kiểm thử cốt lõi của `app-b`. Các quy tắc chi tiết về giao diện (màu sắc, bố cục thẻ, đối chiếu `docs/design/rooms.png` và `docs/design/my-bookings.png`) được tách riêng tại `.agents/rules/ui-design.md` và tự động áp dụng khi chỉnh sửa các tệp UI (`src/**/*.jsx`, `src/**/*.tsx`, `src/**/*.css`).

1. **Điều hướng & luồng đặt nhanh:** Ứng dụng có 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`). Bấm `Đặt phòng này` trên một thẻ phòng ở `Phòng họp` phải chuyển sang `Đặt phòng` với phòng đó và ngày đang xem được chọn sẵn; bấm trực tiếp mục `Đặt phòng` trên thanh điều hướng không giữ lại dữ liệu phòng chọn sẵn từ lượt trước.
2. **Định dạng ngày ở API & dữ liệu:** Mọi ngày truyền nhận qua API (`/api/bookings`) và lưu trong SQLite (`server/data.db`) luôn giữ chuẩn `YYYY-MM-DD` (trong khi giao diện hiển thị `dd/mm/yyyy`).
3. **Không thêm, sửa, xóa phòng họp:** Ứng dụng chỉ phục vụ xem danh sách phòng và đặt/hủy lịch; tuyệt đối không tạo giao diện hay endpoint thêm, sửa, xóa phòng họp.
4. **Người dùng mặc định `Nam` (không đăng nhập):** Không xây dựng màn hình đăng nhập hay ô đổi người dùng; màn `Lịch của tôi` chỉ truy vấn và hiển thị các lịch có `owner` là `Nam` (không hiện lịch của người khác như `Hà`).
5. **Không chép dữ liệu giả từ mockup:** Không đưa dữ liệu minh họa chỉ có trong ảnh mẫu (ví dụ `"Ôn tập sprint"`), tên người hay ảnh giả vào giao diện hoặc dữ liệu khởi tạo (`server/db.js`).
6. **Hủy lịch đổi trạng thái `Đã hủy` & giải phóng khung giờ:** Hủy lịch không xóa bản ghi khỏi cơ sở dữ liệu mà cập nhật `status = 'cancelled'` (chỉ thực hiện sau khi người dùng xác nhận ở bước hỏi lại); bản ghi đã hủy vẫn lưu và hiển thị sau khi tải lại trang (F5), đồng thời giải phóng khung giờ để màn `Phòng họp` không còn báo `đã đặt` và cho phép đặt lại không bị báo trùng giờ (`409`).
7. **Thông báo tiếng Việt & kiểm chứng trực tiếp:** Mọi phản hồi tạo lịch, hủy lịch hoặc báo lỗi từ API/UI đều phải dùng tiếng Việt và mọi thay đổi phải kiểm chứng được trực tiếp trên trình duyệt (kèm kiểm tra tải lại trang F5).
