---
trigger: glob
globs:
  - src/**/*.jsx
  - src/**/*.tsx
  - src/**/*.css
description: Quy tắc giao diện (màu sắc, bố cục thẻ, đối chiếu docs/design/, định dạng hiển thị) cho các tệp UI trong app-b.
---

# Quy tắc giao diện (UI) — app-b

Khi chỉnh sửa hoặc tạo mới component/CSS trong `src/`, tuân thủ đầy đủ các quy tắc sau và đối chiếu trực quan với `docs/design/rooms.png` và `docs/design/my-bookings.png`:

1. **Thanh điều hướng 3 màn hình:** Thanh điều hướng trên cùng gồm tên ứng dụng `Đặt phòng họp` bên trái và 3 mục chuyển màn hình: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`. Mục đang chọn có chữ và đường gạch chân `#b3121b` nằm sát dưới chữ (khớp `docs/design/`).
2. **Màu nhận diện `#b3121b`:** Tên ứng dụng `Đặt phòng họp`, mục điều hướng đang chọn và các nút hành động chính (`Đặt phòng`, `Đặt phòng này`, `Xác nhận hủy`) dùng màu đỏ `#b3121b`; nút `Hủy lịch` dùng viền và chữ `#b3121b` trên nền sáng `#ffffff`.
3. **Danh sách bằng thẻ & hỗ trợ di động:** Trên `Phòng họp` và `Lịch của tôi`, mọi danh sách trình bày bằng thẻ (card), tuyệt đối không dùng `<table>`; bố cục responsive hợp lý trên màn hình điện thoại (375px không tràn ngang).
4. **Định dạng hiển thị ngày `dd/mm/yyyy` & thuộc tính form:** Mọi ngày hiển thị trên giao diện dùng dạng `dd/mm/yyyy` (qua `formatDateVN`); mọi trường nhập liệu (`input`, `select`) đều phải có `id` và `name` gắn với `<label htmlFor=...>`.
5. **Bố cục thẻ `Phòng họp`:** Hiển thị bộ chọn ngày dạng `Ngày: dd/mm/yyyy`; mỗi thẻ phòng gồm tên phòng, `Sức chứa: <N> người`, các khung giờ `HH:MM–HH:MM đã đặt` hoặc `Còn trống cả ngày`, và nút `Đặt phòng này`.
6. **Bố cục thẻ `Lịch của tôi` và phản hồi tiếng Việt:** Mỗi thẻ gồm tiêu đề cuộc họp, tên phòng, `dd/mm/yyyy · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` xanh lá `#d1fae5`/`#065f46`, `Đã hủy` xám `#e2e8f0`/`#475569`) và nút `Hủy lịch` (ẩn khi `Đã hủy`). Bấm `Hủy lịch` phải mở hộp thoại hỏi xác nhận trước khi thực hiện. Mọi thông báo tạo lịch, lỗi và xác nhận hủy thành công (`Đã hủy lịch đặt phòng`) đều hiển thị bằng tiếng Việt.
