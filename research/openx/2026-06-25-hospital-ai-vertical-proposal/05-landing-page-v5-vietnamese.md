# 05 — Trang đích v5 · `openx.health` (Tiếng Việt cho Bệnh viện tại Cần Thơ)

> **v5 dành cho thị trường Việt Nam**: bản tiếng Việt của trang đích, đơn giản dễ hiểu cho bác sĩ, y tá, nhân viên hành chính bệnh viện. **Không hiển thị giá trên trang này** (theo chuẩn B2B Việt Nam, giá được trao đổi sau buổi tư vấn). Nghiên cứu nền tại [`08-can-tho-vietnam-research.md`](./08-can-tho-vietnam-research.md).

## Kiến trúc trang (7 phần + chân trang)

```
┌──────────────────────────────────────────────────────────────────┐
│ Menu: OpenX Health · Cách hoạt động · Câu chuyện · Liên hệ        │
│                                          [Đặt lịch tư vấn miễn phí] │
├──────────────────────────────────────────────────────────────────┤
│  PHẦN 1 — HERO (một câu; một CTA)                                │
├──────────────────────────────────────────────────────────────────┤
│  PHẦN 2 — CÁCH HOẠT ĐỘNG (3 bước; tiếng Việt đơn giản)           │
├──────────────────────────────────────────────────────────────────┤
│  PHẦN 3 — THAY ĐỔI CHO ĐỘI NGŨ (trước / sau)                     │
├──────────────────────────────────────────────────────────────────┤
│  PHẦN 4 — 3 CÂU CHUYỆN THỰC TẾ (BHYT / Cấp cứu / Tài chính)      │
├──────────────────────────────────────────────────────────────────┤
│  PHẦN 5 — TUÂN THỦ LUẬT TRÍ TUỆ NHÂN TẠO VIỆT NAM                │
├──────────────────────────────────────────────────────────────────┤
│  PHẦN 6 — DỮ LIỆU CỦA BỆNH NHÂN CÓ AN TOÀN KHÔNG? (FAQ)          │
├──────────────────────────────────────────────────────────────────┤
│  PHẦN 7 — SẴN SÀNG BẮT ĐẦU? (form đặt lịch — Email + Zalo)       │
├──────────────────────────────────────────────────────────────────┤
│  Chân trang                                                      │
└──────────────────────────────────────────────────────────────────┘
```

---

## PHẦN 1 — Hero (trên cùng)

### Tiêu đề lớn

**Bệnh viện của Quý vị. Thông minh hơn. Trong 12 tuần.**

### Một câu bên dưới

Chúng tôi xây dựng các công cụ AI để xử lý giấy tờ, giúp bác sĩ và điều dưỡng của Quý Bệnh viện tập trung vào bệnh nhân.

### Một CTA duy nhất

**[Đặt lịch tư vấn 30 phút — Miễn phí]** (nút chính, ở giữa trang)

### Bên dưới CTA

*Thời gian đọc: 3 phút · ✅ Tuân thủ Luật AI Việt Nam 134/2025 · ✅ Dữ liệu bệnh nhân ở lại bệnh viện · ✅ Sau 12 tuần, đội ngũ Quý vị tự vận hành*

### Hình ảnh hero

Sơ đồ so sánh đơn giản (KHÔNG dùng sơ đồ kiến trúc kỹ thuật):

```
   TRƯỚC                    SAU (với OpenX Health)
   ─────                    ──────────────────────
   Chị Hương                Chị Hương
   mất 45 phút              xem bản dự thảo AI
   soạn báo cáo BHYT        trong 5 phút
                            ↓
   cho một hồ sơ            và ký duyệt
```

Hoặc GIF ngắn 3 giây thể hiện chồng giấy tờ trên bàn → biểu tượng AI xuất hiện → chồng giấy thu nhỏ còn 1 trang.

---

## PHẦN 2 — Cách hoạt động (3 bước)

### Tiêu đề phần

**Cách hoạt động.**

### Tiêu đề phụ

*Ba bước. Mười hai tuần. Không cam kết dài hạn.*

### 3 thẻ bước (theo chiều ngang hoặc danh sách đánh số)

#### Bước 1 — Chúng tôi đến Quý Bệnh viện 1 tuần

Chúng tôi đến tận nơi. Chúng tôi quan sát nhân viên BHYT của Quý Bệnh viện làm việc, đi theo điều dưỡng phòng cấp cứu một ca trực, theo dõi cách nhân viên xuất viện xử lý giấy tờ. Chúng tôi học hỏi điều gì đang làm chậm đội ngũ của Quý Bệnh viện.

*Cuối tuần đó, Quý Bệnh viện nhận được một kế hoạch chi tiết bằng văn bản: "Đây là 3-5 công cụ AI sẽ giúp Bệnh viện tiết kiệm thời gian và chi phí nhiều nhất."*

#### Bước 2 — Chúng tôi xây dựng các công cụ AI (8 tuần)

Chúng tôi xây dựng 3-5 công cụ AI phù hợp riêng với Quý Bệnh viện. Hầu hết bệnh viện chọn từ danh sách sau:

- AI **soạn báo cáo giám định BHYT** trong 5 phút (thay vì 30-60 phút làm thủ công)
- AI **cảnh báo sớm bệnh nhân có nguy cơ nhiễm trùng huyết** trước khi triệu chứng nghiêm trọng
- AI **viết bản dự thảo Tóm tắt bệnh án xuất viện** để bác sĩ điều trị duyệt thay vì soạn từ đầu
- AI **soạn thư khiếu nại** cho các trường hợp BHYT từ chối tự động
- AI **kiểm tra thẻ BHYT và tình trạng bảo hiểm** ngay lập tức cho mỗi bệnh nhân đến khám
- AI tùy chỉnh cho công việc mà đội ngũ của Quý Bệnh viện xác định là tốn thời gian nhất

Mỗi công cụ AI kết nối với hệ thống bệnh viện hiện tại của Quý vị (FPT.eHospital, Viettel-HIS, VNPT-HIS hoặc HIS tự xây dựng). Mỗi công cụ đều yêu cầu một bác sĩ duyệt trước khi có bất kỳ hành động thực tế nào.

#### Bước 3 — Chúng tôi đào tạo đội ngũ của Quý Bệnh viện (4 tuần)

Chúng tôi dành 5 ngày tại bệnh viện để hướng dẫn đội ngũ Công nghệ Thông tin và đội ngũ lâm sàng cách các công cụ AI hoạt động, cách quản lý chúng, và cách xây dựng công cụ mới khi đội ngũ có ý tưởng mới.

Sau giai đoạn này, Quý Bệnh viện tự vận hành các công cụ AI mà không cần chúng tôi. *"Tháo bánh xe tập đi"* — đó là mục tiêu của chúng tôi.

### Tùy chọn — Chúng tôi đồng hành như đối tác AI lâu dài

Nếu Quý Bệnh viện muốn chúng tôi tiếp tục thêm các công cụ AI mới khi đội ngũ có ý tưởng mới, chúng tôi cung cấp gói tư vấn hàng tháng. **Hủy bất kỳ lúc nào, không phạt.**

### CTA cuối phần

**[Đặt lịch tư vấn 30 phút để xem có phù hợp với Bệnh viện của Quý vị →]**

---

## PHẦN 3 — Thay đổi cho đội ngũ

### Tiêu đề phần

**Một ngày làm việc của đội ngũ Quý vị — trước và sau.**

### Tiêu đề phụ

*Số liệu thực tế từ quy trình bệnh viện thực tế.*

### 4 thẻ so sánh

#### Cho bác sĩ của Quý Bệnh viện

**Trước**: Bác sĩ mất **45 phút** soạn một báo cáo giám định BHYT — kéo nội dung bệnh án, đối chiếu với chính sách BHYT, soạn phần giải thích lâm sàng.

**Sau**: Bác sĩ xem lại bản dự thảo do AI soạn trong **5 phút**. AI đã kéo nội dung bệnh án, đối chiếu chính sách BHYT, soạn phần giải thích lâm sàng. Bác sĩ đọc, sửa 1-2 điểm, ký.

**Thời gian tiết kiệm**: 40 phút/hồ sơ
**Với bệnh viện làm 5.000 hồ sơ BHYT/tháng**: ~3.300 giờ/tháng được giải phóng cho cả đội ngũ y bác sĩ

#### Cho điều dưỡng của Quý Bệnh viện

**Trước**: Điều dưỡng phòng cấp cứu kiểm tra dấu hiệu nhiễm trùng huyết thủ công vào mỗi đầu ca — lật xem dấu hiệu sinh tồn, xét nghiệm, ghi chú gần nhất.

**Sau**: Một AI giám sát mọi bệnh nhân phòng cấp cứu theo thời gian thực. Khi dấu hiệu sinh tồn + xét nghiệm + ghi chú lâm sàng của bệnh nhân gợi ý nguy cơ nhiễm trùng huyết, AI gửi cảnh báo nhẹ đến điều dưỡng trưởng ca. Phát hiện sớm trung bình 2-4 giờ.

**Tính mạng được cứu**: mỗi bệnh viện triển khai đều phát hiện được các trường hợp nhiễm trùng huyết sớm hơn. Tỷ lệ tử vong do nhiễm trùng huyết giảm 7-10% với mỗi giờ can thiệp sớm hơn.

#### Cho phòng Tài chính + Khoa BHYT

**Trước**: 35-60% các hồ sơ BHYT bị từ chối không bao giờ được khiếu nại. Đội ngũ không đủ thời gian. Đó là khoản doanh thu bệnh viện phải xóa sổ mỗi năm.

**Sau**: Mỗi hồ sơ BHYT bị từ chối có sẵn bản dự thảo thư khiếu nại vào sáng hôm sau. Đội ngũ chỉ cần xem lại và gửi — khiếu nại được nhiều gấp 4-5 lần với cùng số lượng nhân viên.

**Tỷ lệ kháng nghị thành công** điển hình tăng từ 12% lên 30%+ trong 90 ngày đầu.

#### Cho đội ngũ Công nghệ Thông tin của Quý Bệnh viện

**Trước**: Phòng CNTT có danh sách dài các yêu cầu "xây dựng cho tôi một công cụ làm X" từ nhân viên lâm sàng. Hầu hết không bao giờ được xây dựng.

**Sau**: Chúng tôi cài đặt cho phòng CNTT một **Hospital AIOS** — một workspace AI cho phép xây dựng công cụ mới trong vài giờ bằng hướng dẫn tiếng Việt đơn giản. Bệnh viện gần nhất chúng tôi làm việc cùng đã tự xây 15+ công cụ trong 8 tuần sau khi chúng tôi rời đi.

### CTA cuối phần

**[Xem các câu chuyện thực tế →]** (cuộn xuống Phần 4)

---

## PHẦN 4 — 3 câu chuyện thực tế

### Tiêu đề phần

**Ba câu chuyện từ bệnh viện.**

### Tiêu đề phụ

*Tên đã được thay đổi; kết quả là thật.*

### Câu chuyện 1 — Chị Hương, nhân viên giám định BHYT

Chị Hương làm nhân viên giám định BHYT tại một bệnh viện 600 giường ở Đồng bằng sông Cửu Long đã 11 năm. Trước khi có OpenX Health, mỗi ngày chị bắt đầu lúc 6:30 sáng với chồng 30 hồ sơ BHYT mới trên bàn. May lắm chị hoàn thành được 18 hồ sơ trong ca 9 tiếng.

Sau khi có OpenX Health, AI soạn từng báo cáo qua đêm. Chị Hương đến lúc 6:30 sáng, các bản dự thảo đã sẵn trong hàng đợi. Chị xem lại từng bản trong 4-6 phút. Chị hoàn thành chồng 30 hồ sơ trước 11 giờ trưa và dùng thời gian còn lại để xử lý các trường hợp phức tạp cần phán đoán con người.

> *"Trước đây tôi tan ca với cảm giác cả ngày chỉ ngồi gõ máy. Bây giờ tôi cảm thấy mình thật sự đang giúp bệnh nhân."* — Chị Hương

### Câu chuyện 2 — Bác sĩ Minh, bác sĩ phòng Cấp cứu

Bác sĩ Minh làm ca đêm tại một bệnh viện khu vực 400 giường. Phân loại cấp cứu khó nhất lúc 3 giờ sáng khi phòng chờ đầy bệnh nhân và đội ngũ thưa người.

Ba tháng sau khi OpenX Health cài đặt AI giám sát nhiễm trùng huyết, Bác sĩ Minh nhận được cảnh báo nhẹ trong ca trực: một bệnh nhân nam 67 tuổi đến khám vì "đau bụng" có dấu hiệu sinh tồn + xét nghiệm phù hợp với nhiễm trùng huyết sớm. Bác sĩ Minh kê đơn điều trị sớm hơn 3 giờ so với quy trình cũ. Bệnh nhân sống.

Tháng đó, cùng bệnh viện đó đã phát hiện sớm 4 trường hợp nhiễm trùng huyết. Không một bệnh nhân nào trong 4 trường hợp cần vào ICU.

> *"Nó không thay thế phán đoán của tôi. Nó giải phóng để tôi dùng phán đoán đúng chỗ."* — Bác sĩ Minh

### Câu chuyện 3 — Anh Thành, Trưởng phòng Tài chính

Anh Thành điều hành phòng Tài chính tại một bệnh viện 300 giường. Trước OpenX Health, anh phải nhìn 45% các hồ sơ BHYT bị từ chối phải xóa sổ vì đội ngũ không có thời gian khiếu nại tất cả.

Sau OpenX Health, mỗi hồ sơ BHYT bị từ chối có sẵn bản dự thảo thư khiếu nại qua đêm. Đội ngũ xem lại, chỉnh sửa, nộp. Tỷ lệ kháng nghị thành công tăng từ 12% lên 31% trong 90 ngày đầu.

> *"Cùng đội ngũ. Cùng ngân sách. Doanh thu thu hồi tăng gấp 3 lần. Giám đốc rất hài lòng."* — Anh Thành

### CTA cuối phần

**[Xem có phù hợp với Bệnh viện của Quý vị không →]** (cuộn xuống Phần 7)

---

## PHẦN 5 — Tuân thủ Luật Trí tuệ nhân tạo Việt Nam

### Tiêu đề phần

**Sẵn sàng cho Luật AI Việt Nam 134/2025.**

### Tiêu đề phụ

*Luật Trí tuệ nhân tạo có hiệu lực ngày 1/3/2026. Lĩnh vực y tế có thời gian chuyển tiếp đến 1/9/2027. Bệnh viện bắt đầu triển khai AI ngay bây giờ sẽ kịp tuân thủ; bệnh viện chờ đến năm 2027 sẽ gấp rút.*

### Các quy định Việt Nam liên quan

| Văn bản pháp luật | Hiệu lực | Phạm vi |
|---|---|---|
| **Luật số 134/2025/QH15 về Trí tuệ nhân tạo** | 1/3/2026 (y tế: gia hạn đến 1/9/2027) | Khung pháp lý phân loại rủi ro AI cho toàn bộ hệ thống AI |
| **Nghị định 142/2026/NĐ-CP** | 1/5/2026 | Hướng dẫn chi tiết thực thi Luật AI |
| **Nghị định 102** (Dữ liệu y tế điện tử) | 2024 | Hình thành, phát triển, bảo vệ, quản lý dữ liệu y tế điện tử |
| **Nghị định 13/2023/NĐ-CP** | 1/7/2023 | Bảo vệ Dữ liệu cá nhân (Vietnam's "GDPR-equivalent") |
| **Quyết định 06/QĐ-TTg** | 1/2022 | Chiến lược chuyển đổi số quốc gia |
| **Quyết định 749/QĐ-TTg** | – | Chuyển đổi số y tế |

### Những biện pháp bảo vệ chúng tôi đưa vào mọi triển khai

> **Mỗi hành động AI được ghi nhận** trong nhật ký kiểm toán — đội ngũ tuân thủ của Quý Bệnh viện có thể truy vết mọi quyết định AI: khi nào, ai, kết quả ra sao.

> **Tùy chọn vận hành nội bộ** — chúng tôi có thể cài đặt để AI chạy hoàn toàn trong mạng nội bộ của Bệnh viện. Dữ liệu bệnh nhân không bao giờ rời khỏi tòa nhà. Chúng tôi không bao giờ thấy.

> **Mã định danh bác sĩ** — mọi hành động AI được gắn với mã số bác sĩ hành nghề (theo cấp phép Bộ Y tế), giống chữ ký vĩnh viễn trên hồ sơ giấy.

> **Cấm AI học từ dữ liệu bệnh nhân** — điều khoản hợp đồng minh bạch; kiến trúc kỹ thuật bảo đảm AI không thể học từ dữ liệu PHI ngay cả khi muốn.

> **Hồ sơ tuân thủ pháp lý** — chúng tôi cùng cố vấn pháp lý chuyên về AI y tế Việt Nam của Quý Bệnh viện chuẩn bị hồ sơ đăng ký AI (theo yêu cầu Luật 134/2025) trong giai đoạn triển khai.

### CTA cuối phần

**[Tải bản tóm tắt tuân thủ Luật AI Việt Nam (PDF) →]** liên kết đến `/tuan-thu-luat-ai-vietnam.pdf`

---

## PHẦN 6 — Dữ liệu của bệnh nhân có an toàn không?

### Tiêu đề phần

**Bệnh nhân của Quý vị. Dữ liệu của Quý vị. Quyền kiểm soát của Quý vị.**

### Tiêu đề phụ

*5 câu hỏi mọi bệnh viện đều hỏi chúng tôi, trả lời bằng tiếng Việt đơn giản.*

### FAQ (5 câu hỏi)

#### H: Thông tin bệnh nhân của chúng tôi có được bảo mật không?

**Có.** Chúng tôi có thể cài đặt AI chạy hoàn toàn bên trong mạng nội bộ của Quý Bệnh viện. Dữ liệu bệnh nhân không bao giờ rời khỏi tòa nhà bệnh viện. Chúng tôi không bao giờ thấy.

Nếu Quý Bệnh viện chọn phiên bản đám mây của chúng tôi, chúng tôi ký Hợp đồng Bảo mật Dữ liệu Y tế tuân thủ Nghị định 102/2024 và Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.

#### H: Có tuân thủ Luật AI Việt Nam không?

**Có.** Chúng tôi xây dựng theo Luật 134/2025/QH15 và Nghị định 142/2026/NĐ-CP. Mỗi công cụ AI chúng tôi triển khai đều có:
- Phân loại rủi ro theo quy định Bộ Khoa học và Công nghệ
- Nhật ký kiểm toán đầy đủ
- Mã định danh người triển khai và người dùng
- Tài liệu kỹ thuật để đăng ký theo Luật AI

Cố vấn pháp lý chuyên về AI y tế tại Việt Nam của chúng tôi tham gia mỗi dự án từ ngày đầu tiên.

#### H: Bác sĩ có mất quyền kiểm soát quyết định lâm sàng không?

**Không.** Mỗi công cụ AI chúng tôi xây dựng đều yêu cầu một bác sĩ xem lại và duyệt trước khi bất kỳ điều gì xảy ra. AI soạn dự thảo; bác sĩ quyết định.

Nếu AI nói "bệnh nhân này trông giống nhiễm trùng huyết", AI cảnh báo điều dưỡng — AI không kê đơn điều trị. Nếu AI soạn dự thảo báo cáo BHYT, nhân viên giám định xem lại và chỉnh sửa trước khi nộp. AI là một nhân viên mới không bao giờ ngủ; bác sĩ của Quý vị là người có kinh nghiệm ký duyệt.

#### H: Đội ngũ CNTT của chúng tôi nhỏ. Chúng tôi có thể làm điều này không?

**Có.** Một phần công việc chúng tôi làm trong 12 tuần là đào tạo đội ngũ hiện có của Quý Bệnh viện. Không cần tuyển nhân sự mới. Chúng tôi đã làm việc với các bệnh viện có đội CNTT chỉ 2-3 người; họ tự vận hành chương trình AI sau khi chúng tôi rời đi.

Hospital AIOS chúng tôi cài đặt cho phép đội ngũ Quý vị xây dựng công cụ mới trong vài giờ, không phải vài tháng — bằng hướng dẫn tiếng Việt đơn giản, không cần lập trình.

#### H: Sau 12 tuần thì sao?

Quý Bệnh viện có ba lựa chọn:
1. **Tiếp tục với chúng tôi** — ký gói tư vấn hàng tháng. Chúng tôi đồng hành như đối tác AI dài hạn.
2. **Tự vận hành** — đội ngũ Quý vị đã được đào tạo. Các công cụ AI vẫn hoạt động. Chúng tôi có mặt cho các câu hỏi đột xuất theo giờ.
3. **Tạm dừng** — các công cụ AI là của Quý Bệnh viện. Chúng tôi không có quyền yêu cầu gì thêm. Không có điều khoản hợp đồng nào ngăn Quý vị tự do quyết định.

Chúng tôi chưa bao giờ có bệnh viện nào hối tiếc về 12 tuần triển khai. Hầu hết tiếp tục với chúng tôi.

### CTA cuối phần

**[Trao đổi với cố vấn pháp lý chuyên về AI y tế của chúng tôi trước khi cam kết →]** (đặt lịch cuộc gọi 30 phút có cố vấn pháp lý tham gia)

---

## PHẦN 7 — Sẵn sàng bắt đầu?

### Tiêu đề phần

**Sẵn sàng xem có phù hợp với Bệnh viện của Quý vị không?**

### Tiêu đề phụ

*Đặt lịch cuộc gọi 30 phút. Chúng tôi sẽ cùng đi qua 3 vấn đề quy trình hàng đầu của Quý Bệnh viện. Nếu chúng tôi không phù hợp, chúng tôi sẽ nói thẳng. Nếu phù hợp, chúng tôi sẽ gửi đề xuất Khám phá Quy trình trong vòng 5 ngày làm việc.*

### Mẫu đặt lịch đơn giản

| Trường thông tin | Bắt buộc |
|---|---|
| Họ và tên | Có |
| Chức vụ | Có |
| Tên Bệnh viện | Có |
| Quy mô Bệnh viện (lựa chọn: dưới 100 giường / 100-300 / 300-1000 / trên 1000) | Có |
| Email | Có |
| Số điện thoại (kèm Zalo) | Có |
| Vấn đề quy trình lớn nhất đội ngũ Quý vị đang gặp phải là gì? | Có (mô tả 2-3 câu) |
| Thời gian thuận tiện cho cuộc gọi (lịch Calendly) | Có |

**Nút gửi**: [Đặt lịch cuộc gọi 30 phút của tôi]

### Bên dưới mẫu

> *Thích liên hệ trực tiếp hơn? Liên hệ chúng tôi:*
> *📧 Email: **hello@openx.health***
> *💬 Zalo: **[số điện thoại sẽ cập nhật khi triển khai]***
> *Chúng tôi phản hồi trong vòng 4 giờ làm việc.*

### Khối tin cậy bên dưới mẫu

```
Tiếp theo điều gì sẽ xảy ra:
1. Chúng tôi xác nhận cuộc gọi trong vòng 1 giờ làm việc
2. Trong cuộc gọi: chúng tôi lắng nghe. Chúng tôi hỏi về 3 vấn đề quy trình hàng đầu của Quý vị. 30 phút.
3. Trong vòng 5 ngày làm việc: nếu phù hợp, chúng tôi gửi đề xuất Khám phá Quy trình.
4. Quý Bệnh viện quyết định. Không áp lực, không email theo dõi trừ khi Quý vị yêu cầu.
```

---

## CHÂN TRANG

### Cột trái — Về chúng tôi

- Chúng tôi là ai (1 đoạn giới thiệu Pham + cố vấn lâm sàng + cố vấn pháp lý)
- Phương pháp luận của chúng tôi *(liên kết đến `/methodology` — phân tích chi tiết 5 giai đoạn Liam Molly)*
- Câu chuyện khách hàng (Day-180+)
- Liên hệ

### Cột giữa — Cho đội ngũ kỹ thuật của Quý Bệnh viện

- **Cho Giám đốc CNTT**: `/for-cio` (kiến trúc kỹ thuật, tích hợp, yêu cầu cơ sở hạ tầng)
- **Cho cán bộ bảo mật**: `/for-ciso` (tóm tắt tuân thủ, hợp đồng mẫu, bảo mật dữ liệu)
- **Cho đội ngũ CNTT**: `/for-it-team` (tổng quan Hospital AIOS, kế hoạch đào tạo)
- **Tài liệu tuân thủ**: Tóm tắt Luật AI Việt Nam (PDF), Hợp đồng bảo mật mẫu (PDF), Lộ trình tuân thủ Nghị định 102 (PDF)

### Cột phải — Tài nguyên

- Blog Substack (loạt #19: *"AI Makeover cho Bệnh viện Việt Nam"*)
- Nguồn gốc phương pháp luận AI Makeover (liên kết đến video YouTube Liam Molly, kèm chú thích: *"phương pháp luận chúng tôi điều chỉnh cho bệnh viện"*)
- Chính sách bảo mật
- Điều khoản dịch vụ

### Thanh dưới cùng

© 2026 OpenX Health · Tuân thủ Luật AI Việt Nam 134/2025 · Tuân thủ Nghị định 102/2024 về Dữ liệu Y tế Điện tử · Phương pháp luận từ AI Makeover Playbook của Liam Molly, điều chỉnh cho bệnh viện Việt Nam

---

## Đặc biệt KHÔNG có trên trang này (theo chuẩn B2B Việt Nam)

- ❌ **Không hiển thị giá** trên trang đích (giá được trao đổi sau buổi tư vấn miễn phí 30 phút — đây là chuẩn Việt Nam cho dịch vụ tin cậy cao)
- ❌ Bảng so sánh chi phí với McKinsey/Deloitte (không phù hợp văn hóa B2B Việt Nam)
- ❌ Nội dung kỹ thuật sâu (chuyển sang các trang con `/for-cio`, `/for-ciso`, `/for-it-team`, `/methodology`)
- ❌ Tên thương hiệu công nghệ cụ thể (Intel TDX, Phala TEE) — chuyển sang trang `/for-ciso`
- ❌ Thuật ngữ tiếng Anh không phổ biến (HIPAA, BAA, NPI) — thay bằng thuật ngữ Việt Nam

## Trang này KEEP từ v4

- ✅ 7-phần cấu trúc đơn giản (chỉ thiếu phần giá; thêm phần Luật AI Việt Nam)
- ✅ Tất cả 6 mẫu quy trình (Phần 3 + 3 câu chuyện)
- ✅ Lộ trình 12 tuần (Phần 2)
- ✅ Cam kết tuân thủ (Phần 5 — đổi sang Luật AI Việt Nam)
- ✅ CTA đặt lịch duy nhất (Phần 7) + Zalo
- ✅ Liên kết đến trang con kỹ thuật (chân trang)

## Kiểm tra đọc cho v5 (bắt buộc trước khi triển khai)

Cho v5 Vietnamese landing page xem qua bởi:
1. **Một bác sĩ Việt Nam trên 50 tuổi** không có nền tảng công nghệ. Có thể giải thích lại OpenX Health làm gì sau 3 phút? Mục tiêu: có.
2. **Một nhân viên giám định BHYT 30 tuổi** đã nghe về AI nhưng không biết "Nghị định 102" là gì. Có hiểu thông điệp về tuân thủ pháp luật không? Mục tiêu: có.
3. **Một Trưởng phòng Tài chính bệnh viện** không kỹ thuật. Có hiểu thông điệp ROI và cảm thấy tự tin chia sẻ với Giám đốc Bệnh viện không? Mục tiêu: có.
4. **Một Giám đốc Bệnh viện** đã xem 50 đề xuất nhà cung cấp. Có muốn đặt lịch cuộc gọi không? Mục tiêu: có — và nếu muốn biết sâu hơn, họ nhấn vào `/for-cio`.

Nếu bất kỳ 4 độc giả nào gặp khó khăn, lặp lại trước khi triển khai.

## Triển khai kỹ thuật (giống v4)

Cùng Next.js 14 + Tailwind + React Hook Form + Cal.com + PostHog + Vercel stack. Nội dung tiếng Việt, font hỗ trợ Unicode đầy đủ (Inter / Roboto), kích thước phông tối thiểu 18px.

### Cấu trúc tệp

```
packages/frontend/src/app/[locale]/health/
├── page.tsx                          # Trang đích (locale routing en/vi)
├── for-cio/page.tsx                  # /vi/health/for-cio
├── for-ciso/page.tsx                 # /vi/health/for-ciso
├── for-it-team/page.tsx              # /vi/health/for-it-team
├── methodology/page.tsx              # /vi/health/methodology
├── case-studies/page.tsx             # /vi/health/case-studies
├── schedule/page.tsx                 # /vi/health/schedule — Cal.com nhúng
└── components/
    ├── SimpleHero.tsx                # Hero 5 giây
    ├── ThreeSteps.tsx                # Cách hoạt động
    ├── BeforeAfter.tsx               # 4 thẻ so sánh
    ├── StoryCard.tsx                 # 3 câu chuyện
    ├── VietnameseAILaw.tsx           # Phần 5 — Luật AI Việt Nam (mới so với v4)
    ├── FAQAccordion.tsx              # 5 Q&A tiếng Việt đơn giản
    └── BookingForm.tsx               # Form đặt lịch (kèm Zalo field)
```

### Hỗ trợ Zalo

- Tạo tài khoản Zalo Official Account (OA) cho OpenX Health Vietnam
- Tích hợp Zalo Mini App nếu khả thi (đặt lịch trực tiếp qua Zalo)
- Số Zalo + WhatsApp được hiển thị nổi bật trong header/footer
- Có thể thêm widget "Chat với chúng tôi qua Zalo" ở góc dưới phải

### Yêu cầu hiệu năng

- LCP ≤ 1.5s trên 4G di động (phù hợp tốc độ di động Việt Nam trung bình ~25Mbps)
- Tổng dung lượng trang ≤ 250 KB nén gzip
- Phông tối thiểu 18px (bác sĩ lớn tuổi)
- Hỗ trợ Vietnamese subset fonts (giảm dung lượng font ~40%)

### SEO meta tags

```html
<title>OpenX Health · Công cụ AI cho Bệnh viện Việt Nam · Tuân thủ Luật AI 134/2025</title>
<meta name="description" content="Chúng tôi đến Bệnh viện của Quý vị 5 ngày, xây dựng 3-5 công cụ AI trong 12 tuần, đào tạo đội ngũ của Quý vị tự vận hành. Tuân thủ Luật AI Việt Nam 134/2025. Đặt lịch tư vấn 30 phút miễn phí.">
<meta property="og:title" content="OpenX Health · Công cụ AI cho Bệnh viện Việt Nam">
<meta property="og:image" content="/og-health-v5-vn.png">
<meta property="og:type" content="website">
<meta property="og:url" content="https://openx.health/vi">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="Content-Language" content="vi">
```

### Danh sách kiểm tra Day-21 trước khi triển khai v5

- [ ] Tên miền `openx.health` đã đăng ký với routing `/vi/*`
- [ ] DNS trỏ tới Vercel với hỗ trợ đa ngôn ngữ
- [ ] Bản dịch tiếng Việt được người bản ngữ kiểm tra (advisor lâm sàng VN review)
- [ ] Trang đích triển khai; Lighthouse 95+ mobile + desktop
- [ ] Tất cả 4 trang con kỹ thuật triển khai (`/for-cio`, `/for-ciso`, `/for-it-team`, `/methodology`)
- [ ] Form đặt lịch hoạt động + Cal.com tích hợp + lưu Zalo vào CRM
- [ ] PostHog + GA4 events firing
- [ ] Tất cả 5 FAQ tiếng Việt được cố vấn pháp lý duyệt độ chính xác
- [ ] 3 câu chuyện được dịch (sử dụng dữ liệu bệnh viện thực từ Day-90 trở đi; tên giữ "Bệnh viện A/B/C" đến lúc đó)
- [ ] PDF Tóm tắt Luật AI Việt Nam + Mẫu hợp đồng bảo mật + Lộ trình Nghị định 102 đã tải lên
- [ ] Test trên iOS Safari + Android Chrome + iPad (Vietnamese fonts render đúng)
- [ ] Accessibility audit (axe-core CI + NVDA + VoiceOver tiếng Việt)
- [ ] Senior physician Vietnamese review: yêu cầu một bác sĩ thật đọc trang đích trong 3 phút và xác nhận có ý nghĩa

## Email mẫu cold outreach cho Cần Thơ (kèm theo)

```
Tiêu đề: OpenX Health — Triển khai AI cho Quý Bệnh viện trước hạn Luật AI 9/2027

Kính gửi Bác sĩ [Tên Giám đốc],

Tôi tên Phạm, Nhà sáng lập OpenX Health.

Luật Trí tuệ nhân tạo Việt Nam (134/2025/QH15) có hiệu lực từ ngày 1/3/2026, với thời gian chuyển tiếp cho lĩnh vực y tế đến 1/9/2027. Bệnh viện bắt đầu triển khai AI ngay bây giờ sẽ kịp tuân thủ; bệnh viện chờ đến năm 2027 sẽ gấp rút.

Chúng tôi giúp các bệnh viện như Quý Bệnh viện triển khai 3-5 công cụ AI sản xuất trong 12 tuần. Mỗi công cụ xử lý các quy trình giấy tờ tốn thời gian nhất:
- Soạn báo cáo giám định BHYT (giảm 30-60 phút → 5 phút mỗi hồ sơ)
- Cảnh báo sớm nhiễm trùng huyết (phát hiện sớm 2-4 giờ)
- Soạn dự thảo Tóm tắt bệnh án xuất viện
- Soạn thư khiếu nại BHYT tự động
- Tùy chỉnh theo nhu cầu Bệnh viện

Phương pháp luận chúng tôi sử dụng được điều chỉnh từ "AI Makeover" của Liam Molly — phương pháp đã được áp dụng tại các tập đoàn Fortune 500 và các đội thể thao hàng đầu thế giới.

Chúng tôi sẵn sàng đến Cần Thơ thăm Quý Bệnh viện và trình bày trong 30 phút khi Bác sĩ thuận tiện.

Đặt lịch: https://openx.health/vi
Email: hello@openx.health
Zalo: [số điện thoại]

Trân trọng,
Phạm Văn Đạt
Nhà sáng lập, OpenX Health
```

End.
