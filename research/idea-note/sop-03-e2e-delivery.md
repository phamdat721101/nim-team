# SOP-03: Giao thức End-to-End (E2E) Delivery

Giao thức kiểm soát toàn bộ vòng đời của một tính năng từ lúc nhận task đến khi bàn giao production, biến agent từ một coding-generator vô thức thành một Senior Software Engineer có tư duy hệ thống.

---

## 1. Tầng 1: System Mapping (Bản đồ Trạng thái)

**Ngưng gõ Code (15 Phút Đầu).** Lỗi lớn nhất là nhận Task xong mở IDE bắt AI code ngay mà không nắm toàn cảnh luồng dữ liệu.

- **Thực thi:** Dùng Excalidraw hoặc file Markdown vẽ một State Machine (Máy trạng thái) đơn giản.
- **Input (Đầu vào):** User bắt đầu từ màn hình nào? Dữ liệu truyền xuống là gì?
- **Processing (Xử lý):** Hệ thống đi qua mấy API? Chạm vào những Table nào trong Database?
- **Output (Đầu ra):** UI thay đổi thế nào? Dữ liệu trả về hình thù ra sao?
- **Tiêu chuẩn:** Chỉ khi bạn nhìn thấy toàn bộ flow này trên 1 trang giấy, bạn mới thực sự "hiểu" sản phẩm.

---

## 2. Tầng 2: Reverse Prompting (Kỹ thuật Prompt Ngược)

**Ép AI tìm Lỗ hổng trước khi viết code.**

- Thay vì bảo AI: *"Viết cho tôi hàm API thanh toán."*
- Hãy bảo AI: *"Đây là luồng tính năng thanh toán tôi sắp viết (dán flow ở Tầng 1 vào). Với tư cách là một Senior QA Engineer, hãy liệt kê cho tôi 5 Edge Cases (Trường hợp góc) khiến luồng này thất bại (VD: Rớt mạng giữa chừng, Timeout, Dữ liệu không đồng bộ). Không cần viết code vội."*
- **Quy trình:** Sau khi AI trả ra danh sách rủi ro và các failure vectors, bạn mới yêu cầu viết code bao gồm cả các lớp phòng thủ (`try...catch`, classified error handling, fallback, rollback) cho các rủi ro đó.

---

## 3. Tầng 3: The 'Done' Definition (Định nghĩa Hoàn tất)

**Trách nhiệm Vòng đời.** Một tính năng E2E chưa xong khi bạn gõ xong dòng code cuối cùng. Nó chỉ được gọi là "Done" khi:

1. **Self-QA (Tự kiểm thử):** Bạn đã tự đóng vai kẻ phá hoại (Chaos Monkey) để test chủ động các case lỗi, rớt mạng, boundary input.
2. **Observability (Khả năng quan sát):** Bạn đã chèn các dòng structured log hoặc hệ thống tracking một cách có ý thức, để khi code lên Production mà có lỗi, bạn biết chính xác dòng nào chết và seam nào bị hở thay vì ngồi mò mẫm.
3. **Handover (Bàn giao):** Viết 3 dòng note cực ngắn gọn gửi cho PM/QA:
   - *"Tính năng X đã xong."*
   - *"Flow hoạt động như sau: ... "*
   - *"Đã cover và test các case rớt mạng / timeout / rollbacks."*
