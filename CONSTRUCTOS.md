**CONSTRUCTOS**

Nền tảng Quản lý Dự án & Công việc Tập trung

**TÀI LIỆU ĐẶC TẢ SẢN PHẨM & NGHIỆP VỤ**

_Software Requirements Specification + Business Analysis_

**Phiên bản 2.0** | **06/2026** | **Dành cho DHH (Client)**

Triển khai trong 1 tháng · Web Application

**Thông tin tài liệu**

| **Mục**                  | **Nội dung**                                    |
| ------------------------ | ----------------------------------------------- |
| **Phiên bản**            | 2.0                                             |
| **Ngày**                 | 06/2026                                         |
| **Đối tượng**            | DHH — Khách hàng doanh nghiệp                   |
| **Trạng thái**           | Bản đặc tả yêu cầu                              |
| **Thời gian triển khai** | 1 tháng                                         |
| **Nền tảng**             | Web Application (mở rộng lên Windows/macOS sau) |

**MỤC LỤC**

**1\. TỔNG QUAN SẢN PHẨM 4**

1.1 Giới thiệu 4

1.2 Giải pháp 4

1.3 Đối tượng sử dụng 4

1.4 Nền tảng 4

**2\. PHÂN TÍCH NGHIỆP VỤ 4**

2.1 Bên liên quan (Stakeholders) 4

2.2 Quy trình nghiệp vụ chính 5

2.3 Use Cases chính 6

2.4 Quy tắc nghiệp vụ (Business Rules) 7

**3\. MODULE NGHIỆP VỤ CHI TIẾT 7**

Module 1: Quản lý Công việc & Giao việc 7

Module 2: Quản lý Dự án & Tiến độ Thi công 9

Module 3: Quản lý Tài liệu & Lọc thông minh 10

Module 4: Quản lý Thanh toán & Nghiệm thu 12

Module 5: Quản lý Đa bên & Phân quyền 13

**4\. ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS) 15**

4.1 Yêu cầu chức năng (Functional Requirements) 15

4.2 Yêu cầu phi chức năng (Non-Functional Requirements) 19

**5\. KẾ HOẠCH TRIỂN KHAI 1 THÁNG 19**

Tổng quan lộ trình 19

# 1\. TỔNG QUAN SẢN PHẨM

## 1.1 Giới thiệu

ConstructOS là nền tảng quản lý dự án và công việc tập trung, được thiết kế chuyên biệt cho các doanh nghiệp xây dựng và triển khai dự án. Hệ thống giải quyết triệt để bài toán phân tán thông tin — thay thế hoàn toàn việc quản lý qua Zalo, Excel, và các công cụ rời rạc bằng một nền tảng duy nhất, nơi mọi công việc, tài liệu, tiến độ đều được tập trung và hiển thị theo thời gian thực.

## 1.2 Giải pháp

ConstructOS cung cấp một nền tảng tập trung duy nhất với đầy đủ các khả năng:

- **Giao việc & theo dõi công việc:** Giao task cho cá nhân/nhóm, hiển thị trực quan trên Kanban, tự động nhắc deadline
- **Quản lý tiến độ dự án:** WBS phân cấp, Gantt chart, theo dõi % hoàn thành từng hạng mục
- **Quản lý tài liệu tập trung:** Upload, phân loại, lọc thông minh, version control — tìm đúng tài liệu trong vài giây
- **Quản lý đa bên:** Chủ đầu tư, PM, nhà thầu phụ — mỗi bên có quyền và góc nhìn riêng
- **Thanh toán & nghiệm thu:** Theo dõi các mốc thanh toán theo tiến độ, liên kết với khối lượng hoàn thành

## 1.3 Đối tượng sử dụng

Hệ thống phục vụ 4 nhóm người dùng chính, mỗi nhóm có quyền và giao diện riêng:

- **Chủ đầu tư / Ban Giám đốc:** Dashboard tổng quan đa dự án, theo dõi tiến độ thực tế, phê duyệt các mốc quan trọng
- **Quản lý dự án (PM):** Thiết lập WBS, giao việc, điều phối nhà thầu phụ, theo dõi tiến độ chi tiết, phê duyệt nghiệm thu
- **Nhân viên / Kỹ sư:** Nhận công việc được giao, cập nhật tiến độ hàng ngày, xem tài liệu và bản vẽ
- **Nhà thầu phụ / Đối tác:** Đăng nhập với quyền giới hạn, chỉ xem và báo cáo tiến độ cho các hạng mục được giao

## 1.4 Nền tảng

- **Phiên bản 1.0:** Web Application — truy cập qua trình duyệt (Chrome, Firefox, Safari, Edge)
- **Lộ trình mở rộng:** Desktop App cho Windows và macOS (đóng gói từ web app)
- **Thiết kế:** Giao diện responsive, sử dụng tốt trên cả máy tính và máy tính bảng

# 2\. PHÂN TÍCH NGHIỆP VỤ

## 2.1 Bên liên quan (Stakeholders)

| **Nhóm**                | **Vai trò**                   | **Quyền lợi chính**                       | **Mức ảnh hưởng** |
| ----------------------- | ----------------------------- | ----------------------------------------- | ----------------- |
| **Chủ đầu tư**          | Theo dõi tổng quan, phê duyệt | Tiến độ, chất lượng, thanh toán           | Rất cao           |
| **PM / Giám đốc dự án** | Điều hành dự án               | Lập kế hoạch, giao việc, kiểm soát        | Rất cao           |
| **Kỹ sư / Nhân viên**   | Thực thi công việc            | Nhận task, báo cáo, xem tài liệu          | Cao               |
| **Nhà thầu phụ**        | Thi công hạng mục được giao   | Nhận việc, báo cáo tiến độ, nghiệm thu    | Trung bình        |
| **Kế toán**             | Quản lý thanh toán            | Theo dõi mốc thanh toán, hồ sơ nghiệm thu | Trung bình        |
| **Admin hệ thống**      | Quản trị nền tảng             | Cấu hình, phân quyền, bảo mật             | Cao               |

## 2.2 Quy trình nghiệp vụ chính

### 2.2.1 Quy trình Giao việc & Theo dõi công việc

PM tạo task → Gán người thực hiện + Deadline → Hệ thống gửi thông báo  
**→** Người được giao nhận việc, bắt đầu thực hiện  
**→** Hệ thống tự động nhắc trước deadline  
**→** Người thực hiện cập nhật trạng thái (Đang làm → Chờ duyệt → Hoàn thành)  
**→** PM kiểm tra và duyệt hoặc yêu cầu chỉnh sửa  
**→** Hệ thống ghi nhận toàn bộ lịch sử

### 2.2.2 Quy trình Quản lý tiến độ dự án

PM thiết lập cấu trúc dự án (WBS) → Gán thời gian cho từng hạng mục  
**→** Gán nhà thầu/đội thi công cho từng hạng mục  
**→** Kỹ sư/Nhà thầu cập nhật % hoàn thành hàng ngày  
**→** Hệ thống tự động tổng hợp tiến độ lên cấp hạng mục và dự án  
**→** Gantt chart hiển thị trực quan: đúng tiến độ (xanh), có nguy cơ (vàng), chậm (đỏ)  
**→** Cảnh báo tự động khi hạng mục trên critical path bị chậm  
**→** Chủ đầu tư xem dashboard tổng quan

### 2.2.3 Quy trình Quản lý tài liệu

Upload tài liệu/bản vẽ → Hệ thống tự động tạo phiên bản (version)  
**→** Phân loại theo danh mục (Bản vẽ, Hợp đồng, Nhật ký, Nghiệm thu...)  
**→** Gắn thẻ (tag) và metadata để lọc  
**→** Thông báo cho các bên liên quan về tài liệu mới  
**→** Người dùng tìm kiếm/lọc theo nhiều tiêu chí  
**→** Xem trực tuyến, tải về khi cần

### 2.2.4 Quy trình Thanh toán & Nghiệm thu

PM thiết lập các mốc thanh toán gắn với hạng mục  
**→** Khi hạng mục đạt 100% hoặc đủ điều kiện → PM tạo đề nghị nghiệm thu  
**→** Kỹ sư/Nhà thầu upload hồ sơ nghiệm thu (ảnh, biên bản)  
**→** PM / Chủ đầu tư kiểm tra và phê duyệt  
**→** Hệ thống cập nhật trạng thái thanh toán  
**→** Theo dõi lịch sử thanh toán theo từng hạng mục và dự án

## 2.3 Use Cases chính

| **UC-ID** | **Use Case**                               | **Người dùng**   | **Mức ưu tiên** |
| --------- | ------------------------------------------ | ---------------- | --------------- |
| **UC-01** | Đăng nhập & phân quyền                     | Tất cả           | Bắt buộc        |
| **UC-02** | Tạo và cấu hình dự án                      | PM, Admin        | Bắt buộc        |
| **UC-03** | Thiết lập WBS & Gantt                      | PM               | Bắt buộc        |
| **UC-04** | Giao task cho cá nhân/nhóm                 | PM               | Bắt buộc        |
| **UC-05** | Nhận và cập nhật tiến độ công việc         | Kỹ sư, Nhân viên | Bắt buộc        |
| **UC-06** | Nhắc deadline tự động (email + in-app)     | Hệ thống tự động | Bắt buộc        |
| **UC-07** | Lọc và tìm kiếm tài liệu                   | Tất cả           | Bắt buộc        |
| **UC-08** | Upload & quản lý phiên bản tài liệu        | PM, Kỹ sư        | Bắt buộc        |
| **UC-09** | Dashboard & báo cáo tiến độ                | PM, Chủ đầu tư   | Bắt buộc        |
| **UC-10** | Quản lý nhà thầu phụ (phân quyền giới hạn) | PM               | Bắt buộc        |
| **UC-11** | Quản lý mốc thanh toán & nghiệm thu        | PM, Kế toán      | Bắt buộc        |
| **UC-12** | Phê duyệt nghiệm thu                       | PM, Chủ đầu tư   | Bắt buộc        |
| **UC-13** | Xem báo cáo đa dự án (Portfolio)           | Chủ đầu tư       | Quan trọng      |
| **UC-14** | Phân quyền chi tiết theo vai trò           | Admin            | Quan trọng      |

## 2.4 Quy tắc nghiệp vụ (Business Rules)

**BR-01: Phân cấp quyền truy cập**

Mọi thao tác trong hệ thống đều được kiểm tra quyền theo role của người dùng trong dự án đó. Nhà thầu phụ chỉ nhìn thấy hạng mục được giao, không xem được thông tin của nhà thầu khác hoặc thông tin tài chính dự án.

**BR-02: Nhắc deadline thông minh**

Hệ thống tự động nhắc việc theo 3 mức: trước deadline 1 ngày, trước deadline 1 giờ, và khi quá hạn. Người dùng có thể cấu hình khung giờ nhận nhắc nhở (ví dụ: 8:00 sáng hàng ngày). Hình thức nhắc: email và thông báo trong ứng dụng.

**BR-03: Version control tài liệu**

Khi upload tài liệu mới vào cùng một danh mục, hệ thống tự động tạo phiên bản mới (v1, v2...). Phiên bản cũ được lưu trữ làm lịch sử, không bị xóa. Tài liệu ở trạng thái "Đã phát hành" không thể sửa, chỉ có thể tạo phiên bản thay thế.

**BR-04: Audit trail (dấu vết kiểm toán)**

Mọi hành động (tạo, sửa, xóa, phê duyệt) đều được ghi log với đầy đủ thông tin: người thực hiện, thời gian, nội dung thay đổi. Log không thể bị sửa hoặc xóa.

**BR-05: Tổng hợp tiến độ tự động**

% hoàn thành của hạng mục cha được tự động tính toán từ % hoàn thành của các công việc con. % hoàn thành của dự án được tổng hợp từ các hạng mục.

**BR-06: Cảnh báo critical path**

Khi một công việc trên đường găng (critical path) của dự án bị chậm, hệ thống gửi cảnh báo ngay lập tức cho PM và Chủ đầu tư.

# 3\. MODULE NGHIỆP VỤ CHI TIẾT

## Module 1: Quản lý Công việc & Giao việc (Task Management)

_Không gian làm việc số cho từng cá nhân — thay thế hoàn toàn việc giao việc qua Zalo và Excel._

### 3.1.1 Khởi tạo & Phân bổ công việc

Tạo thẻ công việc (Task) với đầy đủ thông tin:

| **Trường thông tin**    | **Mô tả**                                                       |
| ----------------------- | --------------------------------------------------------------- |
| **Tiêu đề**             | Tên công việc ngắn gọn, rõ ràng                                 |
| **Mô tả chi tiết**      | Mô tả đầy đủ yêu cầu công việc                                  |
| **Người thực hiện**     | Gán cho 1 hoặc nhiều người                                      |
| **Người theo dõi**      | Những người cần biết tiến độ (không trực tiếp làm)              |
| **Ngày bắt đầu**        | Khi nào bắt đầu thực hiện                                       |
| **Deadline**            | Ngày giờ cụ thể phải hoàn thành                                 |
| **Mức ưu tiên**         | Quan trọng & Khẩn cấp / Quan trọng / Bình thường / Thấp         |
| **Thẻ phân loại (Tag)** | Gắn thẻ tùy chỉnh (ví dụ: "Thi công", "Thiết kế", "Nghiệm thu") |
| **File đính kèm**       | Bản vẽ, tài liệu, hình ảnh liên quan                            |
| **Công việc cha**       | Liên kết với hạng mục WBS                                       |

### 3.1.2 Bảng công việc trực quan (Kanban Board)

Hiển thị công việc theo các cột trạng thái, kéo thả trực quan:

Việc mới (To-do) → Đang thực hiện (In Progress) → Chờ duyệt (Review) → Hoàn thành (Done)

Mỗi cá nhân có bảng Kanban riêng, chỉ hiển thị công việc của mình. PM có thể xem bảng của từng thành viên và toàn bộ dự án.

### 3.1.3 Bộ lọc thông minh cho cá nhân

Hệ thống tự động gợi ý và cho phép lọc:

- **Việc cần làm hôm nay:** Các task có deadline trong ngày hoặc đang dang dở
- **Việc quá hạn:** Task đã quá deadline nhưng chưa hoàn thành
- **Việc sắp đến hạn:** Task có deadline trong 3 ngày tới
- **Theo mức ưu tiên:** Lọc theo Quan trọng & Khẩn cấp, Quan trọng, v.v.
- **Theo dự án:** Lọc task thuộc từng dự án cụ thể
- **Theo người giao:** Ai đã giao việc này
- **Theo trạng thái:** Đang làm, Chờ duyệt, Hoàn thành

### 3.1.4 Hệ thống nhắc việc (Reminders) — NÂNG CAO THEO YÊU CẦU DHH

_Đây là tính năng được thiết kế đặc biệt theo yêu cầu của DHH:_

**A. Nhắc theo deadline từng task**

| **Mốc nhắc**              | **Hình thức**               | **Cấu hình**                           |
| ------------------------- | --------------------------- | -------------------------------------- |
| **Trước deadline 1 ngày** | Email + Thông báo trong app | Mặc định bật                           |
| **Trước deadline 3 giờ**  | Thông báo trong app         | Có thể tùy chỉnh                       |
| **Trước deadline 1 giờ**  | Email + Thông báo trong app | Mặc định bật                           |
| **Khi quá hạn (Overdue)** | Email + Thông báo trong app | Bắt buộc, không thể tắt                |
| **Định kỳ hàng ngày**     | Thông báo trong app         | Mỗi ngày vào khung giờ người dùng chọn |

**B. Nhắc theo khung giờ trong ngày**

Người dùng có thể cấu hình:

- Nhận thông báo tổng hợp công việc trong ngày vào một khung giờ cố định (ví dụ: 8:00 sáng)
- Nhận nhắc nhở các task sắp đến hạn vào một khung giờ cố định (ví dụ: 16:00 chiều)
- Chọn ngày trong tuần để nhận thông báo (Thứ 2 - Thứ 6, hoặc tất cả các ngày)

**C. Hình thức nhắc nhở**

| **Kênh**                | **Mô tả**                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| **Email**               | Gửi email với danh sách công việc cần làm, deadline, mức ưu tiên. Có liên kết trực tiếp đến task. |
| **In-app Notification** | Thông báo đẩy hiển thị ngay trong ứng dụng. Có badge số lượng task chưa đọc.                      |
| **Tổng hợp hàng ngày**  | Email digest tóm tắt tất cả công việc trong ngày, gửi vào khung giờ người dùng chọn.              |

### 3.1.5 Tương tác & Lịch sử công việc

- Ghi chú (Note) và bình luận (Comment) trực tiếp trên từng task
- Mọi trao đổi được lưu trữ gắn với task, không bị thất lạc
- Activity log: Hệ thống tự động ghi nhận mọi thay đổi — ai đổi trạng thái, sửa deadline, thêm file vào lúc nào
- Lịch sử đầy đủ giúp truy vết trách nhiệm và tiến trình xử lý

## Module 2: Quản lý Dự án & Tiến độ Thi công (Project & Progress)

_Phân hệ xương sống — kết nối công việc cá nhân thành bức tranh tổng thể, giúp PM và Chủ đầu tư nắm được toàn cảnh dự án._

### 3.2.1 Cấu trúc phân rã công việc (WBS)

Phân rã dự án theo cấu trúc cây, không giới hạn độ sâu:

Dự án  
├── Giai đoạn 1: Thi công móng  
│ ├── Hạng mục 1.1: Đào đất  
│ │ ├── Công việc 1.1.1: Đào hố móng khu A  
│ │ └── Công việc 1.1.2: Đào hố móng khu B  
│ └── Hạng mục 1.2: Đổ bê tông móng  
│ ├── Công việc 1.2.1: Lắp cốt thép  
│ └── Công việc 1.2.2: Đổ bê tông  
├── Giai đoạn 2: Thi công thân  
│ └── ...  
└── Giai đoạn 3: Hoàn thiện  
└── ...

### 3.2.2 Sơ đồ Gantt

Gantt chart trực quan hiển thị toàn bộ tiến trình dự án trên trục thời gian:

- Mỗi công việc hiển thị dưới dạng thanh ngang, độ dài = thời gian thực hiện
- Mũi tên chỉ mối quan hệ phụ thuộc giữa các công việc
- Màu sắc phân biệt trạng thái: đúng tiến độ (xanh), có nguy cơ (vàng), chậm (đỏ)
- Đường găng (critical path) được highlight — giúp PM biết những việc nào không được phép chậm
- Hỗ trợ các kiểu phụ thuộc: Hoàn thành-đến-Bắt đầu (FS), Bắt đầu-đến-Bắt đầu (SS), Hoàn thành-đến-Hoàn thành (FF)

### 3.2.3 Quản lý nhà thầu phụ & Đa bên

- Gán toàn bộ một Hạng mục hoặc Giai đoạn cho tài khoản của Nhà thầu phụ
- Nhà thầu phụ đăng nhập vào hệ thống chỉ nhìn thấy công việc của mình
- Không thể xem thông tin của nhà thầu khác hoặc các dữ liệu nhạy cảm của dự án
- PM có thể xem tổng hợp tiến độ của tất cả các nhà thầu trên cùng một màn hình

### 3.2.4 Báo cáo tiến độ (Progress Tracking)

- Kỹ sư/Nhà thầu cập nhật % hoàn thành từng công việc
- Hệ thống tự động cộng dồn (roll-up) % hoàn thành từ công việc con lên hạng mục cha và toàn dự án
- PM thấy ngay bức tranh tổng thể mà không cần đợi báo cáo thủ công
- Lịch sử cập nhật tiến độ được lưu trữ đầy đủ

### 3.2.5 Dashboard tổng quan dự án

- **Cho PM:** Dashboard hiển thị tổng quan 1 dự án — % hoàn thành, task sắp đến hạn, task quá hạn, tiến độ vs kế hoạch
- **Cho Chủ đầu tư:** Portfolio dashboard hiển thị tất cả các dự án trên một màn hình — so sánh tiến độ giữa các dự án, phát hiện ngay dự án nào đang có vấn đề
- **Cảnh báo sớm:** Hệ thống tự động đánh dấu các hạng mục có nguy cơ chậm tiến độ

## Module 3: Quản lý Tài liệu & Lọc thông minh (Document Management)

_Giải pháp cho bài toán lưu trữ phân tán — đảm bảo mọi người luôn dùng đúng tài liệu mới nhất và tìm thấy tài liệu cần trong vài giây._

### 3.3.1 Cấu trúc lưu trữ theo dự án

Mỗi dự án có cây thư mục chuẩn hóa:

Dự án ABC  
├── Pháp lý  
│ ├── Giấy phép xây dựng  
│ └── Hợp đồng  
├── Bản vẽ  
│ ├── Kiến trúc  
│ ├── Kết cấu  
│ └── Cơ điện (MEP)  
├── Nhật ký thi công  
│ ├── Nhật ký hàng ngày  
│ └── Biên bản họp  
├── Nghiệm thu  
│ ├── Biên bản nghiệm thu  
│ └── Hồ sơ thanh toán  
└── Hợp đồng thầu phụ

Người dùng có thể tạo thêm thư mục tùy chỉnh theo nhu cầu từng dự án.

### 3.3.2 Hệ thống lọc tài liệu nâng cao — THEO YÊU CẦU DHH

_Đây là tính năng được thiết kế đặc biệt để giải quyết nhu cầu "khả năng lọc tài liệu" của DHH:_

**A. Bộ lọc đa tiêu chí**

| **Tiêu chí lọc**       | **Mô tả**                                                      |
| ---------------------- | -------------------------------------------------------------- |
| **Theo loại tài liệu** | Bản vẽ, Hợp đồng, Nhật ký, Biên bản, Hồ sơ nghiệm thu, Ảnh...  |
| **Theo danh mục**      | Kiến trúc, Kết cấu, Cơ điện, Hoàn thiện...                     |
| **Theo trạng thái**    | Bản nháp, Đang duyệt, Đã phát hành, Đã thay thế                |
| **Theo ngày**          | Upload hôm nay, Tuần này, Tháng này, Khoảng thời gian tùy chọn |
| **Theo người upload**  | Lọc theo người đã tải tài liệu lên                             |
| **Theo hạng mục**      | Tài liệu liên quan đến hạng mục WBS cụ thể                     |
| **Theo phiên bản**     | Xem tất cả phiên bản, hoặc chỉ phiên bản mới nhất              |
| **Theo thẻ (Tag)**     | Lọc theo thẻ tùy chỉnh được gắn cho tài liệu                   |

**B. Lưu bộ lọc (Saved Filters)**

Người dùng có thể lưu lại các bộ lọc thường dùng:

- Ví dụ: "Bản vẽ kết cấu đã phát hành trong tháng này"
- Ví dụ: "Hồ sơ nghiệm thu do tôi upload"
- Ví dụ: "Tất cả tài liệu MEP của nhà thầu phụ X"
- Bộ lọc đã lưu xuất hiện ở menu nhanh, truy cập chỉ với 1 click

**C. Tìm kiếm toàn văn**

- Tìm kiếm theo tên file, nội dung mô tả, thẻ, người upload
- Kết quả hiển thị theo thời gian thực khi gõ
- Đánh dấu (highlight) từ khóa trong kết quả

### 3.3.3 Quản lý phiên bản (Version Control)

- Khi upload tài liệu mới, hệ thống kiểm tra và tự động tạo phiên bản mới
- Tất cả phiên bản cũ được lưu trữ làm lịch sử — không bao giờ bị mất
- Hiển thị rõ phiên bản nào là mới nhất, phiên bản nào đã được phát hành chính thức
- Người dùng có thể xem và tải về bất kỳ phiên bản cũ nào nếu cần
- Tránh triệt để tình trạng "thi công theo bản vẽ cũ"

### 3.3.4 Xem tài liệu trực tuyến

- Xem trực tiếp các định dạng phổ biến trên trình duyệt: PDF, ảnh (JPG, PNG), văn bản (DOCX, XLSX)
- Không cần tải về, không cần cài phần mềm
- Phóng to, thu nhỏ, xoay trang khi xem bản vẽ

### 3.3.5 Phân quyền tài liệu

- Quyền Xem / Tải về / Upload / Xóa được cấu hình riêng cho từng thư mục
- Ví dụ: Nhà thầu phụ chỉ có quyền Xem bản vẽ thi công, không xem được hợp đồng thương mại
- Ví dụ: Chỉ PM và Kỹ sư trưởng mới có quyền Upload vào thư mục "Bản vẽ đã phát hành"

## Module 4: Quản lý Thanh toán & Nghiệm thu (Payment & Acceptance)

_Module mới theo yêu cầu DHH — giúp theo dõi các mốc thanh toán gắn liền với tiến độ thực tế của dự án._

### 3.4.1 Thiết lập mốc thanh toán

Mỗi dự án có thể thiết lập các mốc thanh toán gắn với hạng mục công việc:

| **Thông tin mốc thanh toán** | **Mô tả**                                                           |
| ---------------------------- | ------------------------------------------------------------------- |
| **Tên mốc**                  | Ví dụ: "Thanh toán đợt 1 — Hoàn thành móng"                         |
| **Hạng mục liên quan**       | Gắn với hạng mục WBS cụ thể                                         |
| **Điều kiện**                | % hoàn thành tối thiểu để đủ điều kiện thanh toán                   |
| **Ngày dự kiến**             | Ngày dự kiến đến mốc thanh toán                                     |
| **Trạng thái**               | Chưa đến hạn / Đủ điều kiện / Đã đề nghị / Đã duyệt / Đã thanh toán |

### 3.4.2 Quy trình đề nghị thanh toán

Hạng mục đạt % hoàn thành theo điều kiện  
**→** PM/Nhà thầu tạo đề nghị nghiệm thu & thanh toán  
**→** Upload hồ sơ nghiệm thu (biên bản, ảnh hoàn thiện)  
**→** PM kiểm tra và phê duyệt  
**→** Gửi cho Chủ đầu tư / Kế toán xác nhận  
**→** Cập nhật trạng thái "Đã thanh toán"  
**→** Lưu toàn bộ lịch sử

### 3.4.3 Theo dõi tổng quan thanh toán

- Dashboard hiển thị tất cả các mốc thanh toán của dự án
- Trạng thái màu sắc: Chưa đến hạn (xám), Đủ điều kiện (xanh), Đang chờ duyệt (vàng), Đã duyệt (xanh lá), Quá hạn chưa thanh toán (đỏ)
- Tổng hợp số mốc đã thanh toán / tổng số mốc
- Lịch sử thanh toán đầy đủ theo từng hạng mục

### 3.4.4 Hồ sơ nghiệm thu

- Upload và lưu trữ toàn bộ hồ sơ nghiệm thu theo từng mốc
- Biên bản nghiệm thu, ảnh hiện trạng, chữ ký xác nhận
- Liên kết hồ sơ với mốc thanh toán tương ứng
- Dễ dàng tra cứu khi cần đối chiếu sau này

## Module 5: Quản lý Đa bên & Phân quyền (Multi-party & RBAC)

_Module nền tảng đảm bảo mỗi bên tham gia có trải nghiệm và quyền hạn phù hợp — đặc biệt quan trọng khi có nhiều khách hàng và đối tác cùng tham gia._

### 3.5.1 Mô hình đa khách hàng (Multi-Client Portal)

Hệ thống được thiết kế để phục vụ nhiều khách hàng độc lập:

Nền tảng ConstructOS  
├── Khách hàng A (Chủ đầu tư A)  
│ ├── Dự án A1  
│ │ ├── PM: Nguyễn Văn X  
│ │ ├── Nhà thầu chính: Công ty Xây dựng XYZ  
│ │ ├── Nhà thầu phụ MEP: Công ty Cơ điện ABC  
│ │ └── Nhà thầu phụ Nội thất: Công ty Nội thất DEF  
│ └── Dự án A2  
│ └── ...  
├── Khách hàng B (Chủ đầu tư B)  
│ └── Dự án B1  
│ └── ...  
└── Khách hàng C (Chủ đầu tư C)  
└── ...

Mỗi khách hàng (Chủ đầu tư) có không gian riêng biệt, dữ liệu được cách ly hoàn toàn.

### 3.5.2 Hệ thống vai trò & phân quyền chi tiết

| **Vai trò**                | **Quyền chính**                                                           |
| -------------------------- | ------------------------------------------------------------------------- |
| **Super Admin (Nền tảng)** | Quản trị toàn bộ hệ thống, tạo khách hàng mới, cấu hình toàn cục          |
| **Admin (Khách hàng)**     | Quản trị trong phạm vi khách hàng của mình, tạo dự án, quản lý người dùng |
| **Chủ đầu tư (Owner)**     | Xem dashboard đa dự án, phê duyệt nghiệm thu & thanh toán, xem báo cáo    |
| **Giám đốc dự án (PM)**    | Toàn quyền trong dự án: tạo WBS, giao việc, quản lý nhà thầu, phê duyệt   |
| **Kỹ sư / Nhân viên**      | Nhận và cập nhật task, upload tài liệu, xem bản vẽ, báo cáo tiến độ       |
| **Nhà thầu phụ**           | Chỉ xem hạng mục được giao, cập nhật tiến độ, upload hồ sơ nghiệm thu     |
| **Kế toán**                | Theo dõi mốc thanh toán, xác nhận thanh toán                              |
| **Khách mời (Viewer)**     | Chỉ xem, không chỉnh sửa — dành cho bên thứ 3 cần theo dõi                |

### 3.5.3 Phân quyền theo dự án

- Một người dùng có thể có vai trò khác nhau trong các dự án khác nhau
- Ví dụ: Anh A là PM của dự án X nhưng chỉ là Viewer của dự án Y
- Quyền được kiểm tra ở 3 cấp: Tổ chức → Dự án → Hạng mục
- Nhà thầu phụ có quyền giới hạn ở cấp Hạng mục được giao

### 3.5.4 Quản lý thành viên

- Mời thành viên qua email với liên kết kích hoạt
- Thêm/xóa thành viên khỏi dự án
- Gán vai trò khi mời tham gia
- Xem danh sách tất cả thành viên trong dự án và vai trò của họ

## 14\. Module 6: NexusWork Portal & Trải nghiệm Nhân sự Nội bộ

_Phân hệ cổng thông tin nội bộ sau đăng nhập, kết hợp mạng xã hội doanh nghiệp, kho tài liệu, danh bạ nhân sự, nhóm làm việc, chấm công và hồ sơ cá nhân trên cùng một giao diện thống nhất._

### a. 3.6.1 Không gian làm việc chính sau đăng nhập

- - - - **NexusWork Portal:** Trang điều hướng trung tâm sau đăng nhập, hiển thị các phân hệ làm việc chính cho nhân sự - **Bảng tin / News Feed:** Kênh truyền thông nội bộ và tương tác xã hội trong doanh nghiệp - **Reels / Khoảnh khắc:** Không gian video ngắn giúp tăng tính kết nối giữa các nhân sự - **Tài liệu / Documents:** Kho lưu trữ số với khả năng upload, chia sẻ, tìm kiếm và quản lý tệp - **Nhân sự / People:** Danh bạ số phục vụ tìm kiếm, xem hồ sơ và liên hệ nhanh trong tổ chức - **Nhóm / Groups:** Không gian thảo luận và cộng tác theo dự án, phòng ban hoặc chủ đề - **Chấm công / Check-in:** Ghi nhận thời gian làm việc với xác thực GPS và Wi-Fi nội bộ - **Cá nhân / Profile:** Quản lý thông tin tài khoản, bảo mật và dòng thời gian nội dung đã đăng

### b. 3.6.2 Bảng tin (News Feed) & Reels

**News Feed là trang chủ nội bộ:** Hiển thị thông báo, chia sẻ kiến thức, tin tức nội bộ và bài viết từ đồng nghiệp

**Tương tác bài viết:** Người dùng có thể thích, bình luận và tham gia thảo luận ngay trên từng bài đăng

**Soạn bài nhanh:** Cung cấp ô nhập nội dung với câu gợi ý "Bạn đang nghĩ gì?" để khuyến khích chia sẻ

**Khoảnh khắc ở đầu trang:** Khu vực Reels/Stories xuất hiện nổi bật phía trên News Feed để tăng mức độ tương tác

**Reels dạng video dọc:** Nhân sự xem danh sách video ngắn do đồng nghiệp đăng tải theo trải nghiệm cuộn liên tục

**Tạo Reel từ thiết bị cá nhân:** Cho phép tải lên video ngắn từ điện thoại hoặc máy tính của người dùng

### c. 3.6.3 Documents, People & Groups

**Documents:** Phân tách rõ "Tài liệu của tôi" và "Được chia sẻ với tôi", hỗ trợ tạo thư mục mới, upload, tìm kiếm nhanh theo tên file và các thao tác tải xuống, chia sẻ nội bộ, đổi tên, xóa tệp

**People:** Hiển thị danh sách nhân sự của doanh nghiệp, hỗ trợ tìm kiếm theo tên, email, vị trí công việc và phòng ban, đồng thời có hành động nhanh để chat hoặc xem hồ sơ chi tiết

**Groups:** Liệt kê các nhóm công việc đang hoạt động, cho phép tìm kiếm nhóm, gửi yêu cầu tham gia nhóm mới và hỗ trợ quản trị viên/trưởng nhóm tạo nhóm làm việc mới

### d. 3.6.4 Check-in & Profile

**Check-in / Check-out nhanh:** Cho phép nhân sự ghi nhận thời gian vào/ra ca làm việc chỉ với một thao tác.

**Xác thực hiện diện:** Chức năng chấm công yêu cầu quyền truy cập GPS của trình duyệt và kiểm tra kết nối tới mạng Wi‑Fi nội bộ hợp lệ để xác minh người dùng có mặt tại địa điểm làm việc.

**Lịch sử chấm công theo tháng:** Hiển thị số giờ làm việc thực tế, thời gian đi muộn, về sớm và trạng thái của từng ca làm việc.

**Profile cá nhân:** Quản lý mã nhân viên, số điện thoại, email liên hệ, ngày sinh, phòng ban, ngôn ngữ hiển thị, đồng thời hỗ trợ đổi mật khẩu và cập nhật thông tin liên hệ.

**Timeline cá nhân:** Lưu giữ và hiển thị toàn bộ bài viết mà nhân sự đã đăng tải lên Bảng tin để phục vụ tra cứu và theo dõi lịch sử hoạt động.

# 4\. ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)

## 4.1 Yêu cầu chức năng (Functional Requirements)

**FR-01: Xác thực & Phân quyền**

| **ID**       | **Yêu cầu**                                                                        | **Mức ưu tiên** |
| ------------ | ---------------------------------------------------------------------------------- | --------------- |
| **FR-01-01** | Đăng nhập bằng email và mật khẩu                                                   | Bắt buộc        |
| **FR-01-02** | Đăng nhập bằng tài khoản Google (SSO)                                              | Quan trọng      |
| **FR-01-03** | Phân quyền theo 8 vai trò (RBAC)                                                   | Bắt buộc        |
| **FR-01-04** | Phân quyền theo dự án (một user có thể có vai trò khác nhau ở các dự án khác nhau) | Bắt buộc        |
| **FR-01-05** | Mời thành viên qua email với liên kết kích hoạt                                    | Bắt buộc        |
| **FR-01-06** | Khóa tài khoản sau 5 lần đăng nhập sai liên tiếp                                   | Bắt buộc        |
| **FR-01-07** | Ghi log đăng nhập (thời gian, IP, thiết bị)                                        | Bắt buộc        |

**FR-02: Quản lý Dự án**

| **ID**       | **Yêu cầu**                                                          | **Mức ưu tiên** |
| ------------ | -------------------------------------------------------------------- | --------------- |
| **FR-02-01** | Tạo dự án với thông tin: tên, địa điểm, mô tả, ngày bắt đầu/kết thúc | Bắt buộc        |
| **FR-02-02** | WBS phân cấp không giới hạn độ sâu                                   | Bắt buộc        |
| **FR-02-03** | Gantt chart trực quan hiển thị toàn bộ công việc trên trục thời gian | Bắt buộc        |
| **FR-02-04** | Các kiểu phụ thuộc: FS, SS, FF với thời gian trễ/đệm                 | Bắt buộc        |
| **FR-02-05** | Tự động tính và highlight đường găng (Critical Path)                 | Bắt buộc        |
| **FR-02-06** | Tự động cộng dồn % hoàn thành từ công việc con lên hạng mục cha      | Bắt buộc        |
| **FR-02-07** | Dashboard tổng quan dự án cho PM                                     | Bắt buộc        |
| **FR-02-08** | Portfolio dashboard đa dự án cho Chủ đầu tư                          | Quan trọng      |

**FR-03: Quản lý Công việc**

| **ID**       | **Yêu cầu**                                                                                      | **Mức ưu tiên** |
| ------------ | ------------------------------------------------------------------------------------------------ | --------------- |
| **FR-03-01** | Tạo task với đầy đủ: tiêu đề, mô tả, người thực hiện, deadline, mức ưu tiên, file đính kèm       | Bắt buộc        |
| **FR-03-02** | Gán task cho một hoặc nhiều người                                                                | Bắt buộc        |
| **FR-03-03** | Kanban board kéo thả với các cột: Việc mới → Đang làm → Chờ duyệt → Hoàn thành                   | Bắt buộc        |
| **FR-03-04** | Bộ lọc task thông minh: hôm nay, quá hạn, sắp đến hạn, theo ưu tiên, theo dự án, theo trạng thái | Bắt buộc        |
| **FR-03-05** | Gắn thẻ phân loại (tag) tùy chỉnh cho task                                                       | Bắt buộc        |
| **FR-03-06** | Comment và ghi chú trên từng task                                                                | Bắt buộc        |
| **FR-03-07** | Activity log ghi nhận mọi thay đổi (ai, làm gì, lúc nào)                                         | Bắt buộc        |

**FR-04: Nhắc việc & Thông báo — THEO YÊU CẦU DHH**

| **ID**       | **Yêu cầu**                                                              | **Mức ưu tiên** |
| ------------ | ------------------------------------------------------------------------ | --------------- |
| **FR-04-01** | Tự động nhắc trước deadline 1 ngày (Email + In-app)                      | Bắt buộc        |
| **FR-04-02** | Tự động nhắc trước deadline 1 giờ (Email + In-app)                       | Bắt buộc        |
| **FR-04-03** | Cảnh báo đỏ khi task quá hạn (Email + In-app) — không thể tắt            | Bắt buộc        |
| **FR-04-04** | Người dùng cấu hình khung giờ nhận nhắc nhở hàng ngày (ví dụ: 8:00 sáng) | Bắt buộc        |
| **FR-04-05** | Người dùng chọn ngày trong tuần để nhận thông báo                        | Bắt buộc        |
| **FR-04-06** | Email digest tổng hợp công việc hàng ngày                                | Quan trọng      |
| **FR-04-07** | Thông báo trong ứng dụng (in-app notification) với badge số lượng        | Bắt buộc        |
| **FR-04-08** | Thông báo real-time khi có task mới được giao                            | Bắt buộc        |

**FR-05: Quản lý Tài liệu — THEO YÊU CẦU DHH**

| **ID**       | **Yêu cầu**                                                                                              | **Mức ưu tiên** |
| ------------ | -------------------------------------------------------------------------------------------------------- | --------------- |
| **FR-05-01** | Upload file đa định dạng: PDF, DWG, DXF, DOCX, XLSX, JPG, PNG, MP4                                       | Bắt buộc        |
| **FR-05-02** | Cây thư mục phân cấp theo dự án (Pháp lý, Bản vẽ, Nhật ký, Nghiệm thu, Hợp đồng)                         | Bắt buộc        |
| **FR-05-03** | Người dùng tự tạo thư mục tùy chỉnh                                                                      | Bắt buộc        |
| **FR-05-04** | Version control tự động khi upload file mới                                                              | Bắt buộc        |
| **FR-05-05** | Gắn thẻ (tag) và metadata cho tài liệu để lọc                                                            | Bắt buộc        |
| **FR-05-06** | Bộ lọc nâng cao: loại tài liệu, danh mục, trạng thái, ngày upload, người upload, hạng mục liên quan, thẻ | Bắt buộc        |
| **FR-05-07** | Lưu bộ lọc (Saved Filters) — lưu lại bộ lọc thường dùng để truy cập nhanh                                | Bắt buộc        |
| **FR-05-08** | Tìm kiếm toàn văn theo tên file, mô tả, thẻ                                                              | Bắt buộc        |
| **FR-05-09** | Xem trực tuyến PDF, ảnh trên trình duyệt                                                                 | Bắt buộc        |
| **FR-05-10** | Phân quyền Xem/Tải/Upload/Xóa riêng cho từng thư mục                                                     | Bắt buộc        |

**FR-06: Thanh toán & Nghiệm thu — THEO YÊU CẦU DHH**

| **ID**       | **Yêu cầu**                                                | **Mức ưu tiên** |
| ------------ | ---------------------------------------------------------- | --------------- |
| **FR-06-01** | Thiết lập mốc thanh toán gắn với hạng mục WBS              | Bắt buộc        |
| **FR-06-02** | Cấu hình điều kiện thanh toán (% hoàn thành, ngày dự kiến) | Bắt buộc        |
| **FR-06-03** | Tạo đề nghị nghiệm thu & thanh toán khi đủ điều kiện       | Bắt buộc        |
| **FR-06-04** | Upload hồ sơ nghiệm thu (biên bản, ảnh)                    | Bắt buộc        |
| **FR-06-05** | Quy trình phê duyệt thanh toán (PM → Chủ đầu tư/Kế toán)   | Bắt buộc        |
| **FR-06-06** | Dashboard theo dõi trạng thái các mốc thanh toán           | Bắt buộc        |
| **FR-06-07** | Lịch sử thanh toán theo hạng mục và dự án                  | Bắt buộc        |
| **FR-06-08** | Cảnh báo mốc thanh toán đến hạn hoặc quá hạn               | Quan trọng      |

**FR-07: Quản lý Đa bên & Nhà thầu phụ**

| **ID**       | **Yêu cầu**                                                        | **Mức ưu tiên** |
| ------------ | ------------------------------------------------------------------ | --------------- |
| **FR-07-01** | Mỗi khách hàng có không gian dữ liệu riêng biệt, cách ly hoàn toàn | Bắt buộc        |
| **FR-07-02** | Gán hạng mục cho nhà thầu phụ với quyền giới hạn                   | Bắt buộc        |
| **FR-07-03** | Nhà thầu phụ chỉ xem được hạng mục mình được giao                  | Bắt buộc        |
| **FR-07-04** | Nhà thầu phụ cập nhật tiến độ và upload hồ sơ nghiệm thu           | Bắt buộc        |
| **FR-07-05** | PM xem tổng hợp tiến độ tất cả nhà thầu trên cùng một màn hình     | Bắt buộc        |
| **FR-07-06** | Quản lý danh sách thành viên theo dự án với vai trò cụ thể         | Bắt buộc        |

**FR-08: NexusWork Portal, Nhân sự & Truyền thông Nội bộ**

| **ID**       | **Yêu cầu**                                                                                                                                                   | **Mức ưu tiên** |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| **FR-08-01** | Sau khi đăng nhập thành công, người dùng truy cập giao diện NexusWork Portal với các phân hệ News Feed, Reels, Documents, People, Groups, Check-in và Profile | Bắt buộc        |
| **FR-08-02** | News Feed hỗ trợ xem bài viết, đăng bài mới, thích, bình luận, thảo luận và hiển thị khu vực Khoảnh khắc ở đầu trang                                          | Bắt buộc        |
| **FR-08-03** | Reels cho phép xem và tải lên video ngắn dạng dọc từ thiết bị cá nhân                                                                                         | Quan trọng      |
| **FR-08-04** | Documents hỗ trợ thư mục cá nhân và chia sẻ, upload, tìm kiếm nhanh, tải xuống, chia sẻ nội bộ, đổi tên và xóa tệp                                            | Bắt buộc        |
| **FR-08-05** | People hiển thị danh sách nhân sự, tìm kiếm theo tên, email, vị trí, phòng ban và có hành động nhanh để chat hoặc xem hồ sơ                                   | Bắt buộc        |
| **FR-08-06** | Groups cho phép liệt kê nhóm làm việc, tìm kiếm nhóm, gửi yêu cầu tham gia và tạo nhóm mới cho quản trị viên hoặc trưởng nhóm                                 | Quan trọng      |
| **FR-08-07** | Chấm công yêu cầu xác thực GPS và kết nối Wi‑Fi nội bộ hợp lệ; hiển thị lịch sử chấm công theo tháng, số giờ làm việc, đi muộn và về sớm                      | Bắt buộc        |
| **FR-08-08** | Profile hiển thị thông tin hồ sơ, hỗ trợ đổi mật khẩu, chỉnh sửa thông tin liên hệ và quản lý Timeline cá nhân                                                | Bắt buộc        |

## 4.2 Yêu cầu phi chức năng (Non-Functional Requirements)

| **Lĩnh vực**         | **Yêu cầu**                                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Hiệu năng**        | Trang tải trong < 3 giây; API phản hồi trong < 200ms; hiển thị 1000+ task mượt mà                                             |
| **Bảo mật**          | HTTPS/TLS toàn bộ; Mật khẩu mã hóa bcrypt; Phân quyền RBAC; Chống tấn công OWASP Top 10; Mã hóa dữ liệu AES-256               |
| **Khả năng mở rộng** | Hỗ trợ 1,000+ người dùng đồng thời; 100+ dự án; 10,000+ task mỗi dự án; Kiến trúc sẵn sàng mở rộng ngang (horizontal scaling) |
| **Tương thích**      | Chrome, Firefox, Safari, Edge (2 phiên bản gần nhất); Thiết kế responsive cho màn hình từ 13" đến 27"                         |
| **Ngôn ngữ**         | Giao diện tiếng Việt; Định dạng ngày DD/MM/YYYY; Múi giờ UTC+7                                                                |
| **Tính khả dụng**    | Uptime 99.9%; Sao lưu dữ liệu hàng ngày                                                                                       |
| **Audit**            | Ghi log toàn bộ hành động; Log không thể sửa hoặc xóa                                                                         |

# 5\. KẾ HOẠCH TRIỂN KHAI 1 THÁNG

Dự án được triển khai theo mô hình Agile, bàn giao từng phần để DHH có thể bắt đầu sử dụng và phản hồi ngay.

## Tổng quan lộ trình

| **Tuần**   | **Giai đoạn**         | **Mục tiêu chính**                                           |
| ---------- | --------------------- | ------------------------------------------------------------ |
| **Tuần 1** | Nền tảng & Phân quyền | Hệ thống đăng nhập, phân quyền, cấu trúc dự án               |
| **Tuần 2** | Quản lý Công việc     | Giao việc, Kanban, nhắc deadline, bộ lọc task                |
| **Tuần 3** | Dự án & Tài liệu      | WBS, Gantt, tiến độ, quản lý tài liệu, lọc tài liệu nâng cao |
| **Tuần 4** | Thanh toán & Bàn giao | Nghiệm thu, thanh toán, kiểm thử, triển khai chính thức      |

**Tuần 1: Nền tảng & Phân quyền**

**Khối lượng công việc:**

- Thiết kế giao diện tổng thể (UI/UX Design)
- Thiết lập cơ sở dữ liệu và cấu trúc hệ thống
- Xây dựng module Đăng nhập & Xác thực (Email/Password + Google SSO)
- Xây dựng hệ thống phân quyền 8 vai trò (RBAC)
- Xây dựng mô hình Multi-Client (nhiều khách hàng độc lập)
- Tính năng mời thành viên qua email

**Kết quả bàn giao:**

- Bản thiết kế giao diện (Figma)
- Hệ thống hoạt động với đầy đủ các vai trò phân quyền
- Có thể tạo tài khoản, đăng nhập, mời thành viên

**Tuần 2: Quản lý Công việc**

**Khối lượng công việc:**

- Phát triển Module Quản lý Công việc:
- Tạo task với đầy đủ thông tin (tiêu đề, mô tả, deadline, ưu tiên, file đính kèm)
- Gán task cho cá nhân/nhóm
- Kanban board kéo thả (Việc mới → Đang làm → Chờ duyệt → Hoàn thành)
- Bộ lọc thông minh cho cá nhân (hôm nay, quá hạn, sắp đến hạn, theo ưu tiên)
- Gắn thẻ phân loại (tag) tùy chỉnh
- Phát triển Hệ thống Nhắc việc:
- Nhắc theo deadline từng task (trước 1 ngày, 1 giờ, quá hạn)
- Nhắc theo khung giờ trong ngày
- Gửi qua Email và Thông báo trong ứng dụng
- Comment và Activity log trên task

**Kết quả bàn giao:**

- Chức năng Giao việc hoàn chỉnh
- Hệ thống nhắc việc tự động hoạt động
- Người dùng có thể nhận task, cập nhật trạng thái, xem lịch sử

**Tuần 3: Quản lý Dự án & Tài liệu**

**Khối lượng công việc:**

- Phát triển Module Quản lý Dự án:
- WBS phân cấp (Dự án → Giai đoạn → Hạng mục → Công việc)
- Gantt chart với Critical Path và dependency
- Gán hạng mục cho nhà thầu phụ (phân quyền giới hạn)
- Cập nhật % hoàn thành và tự động roll-up
- Dashboard tổng quan và Portfolio đa dự án
- Phát triển Module Quản lý Tài liệu:
- Upload file, cây thư mục theo dự án
- Version control tự động
- Bộ lọc nâng cao (đa tiêu chí) + Saved Filters
- Phân quyền Xem/Tải/Upload theo thư mục
- Xem PDF/ảnh trực tuyến

**Kết quả bàn giao:**

- Toàn bộ Gantt chart và WBS hoạt động
- PM có thể theo dõi tiến độ tất cả hạng mục và nhà thầu
- Hệ thống quản lý tài liệu với bộ lọc nâng cao hoạt động

**Tuần 4: Thanh toán, Kiểm thử & Bàn giao**

**Khối lượng công việc:**

- Phát triển Module Thanh toán & Nghiệm thu:
- Thiết lập mốc thanh toán gắn với hạng mục
- Quy trình đề nghị → phê duyệt → xác nhận thanh toán
- Dashboard theo dõi và lịch sử thanh toán
- Kiểm thử người dùng (UAT) với dữ liệu thực tế
- Sửa lỗi, tối ưu hiệu năng
- Viết tài liệu hướng dẫn sử dụng
- Triển khai lên server chính thức
- Đào tạo người dùng

**Kết quả bàn giao:**

- Hệ thống Go-live sẵn sàng sử dụng
- Tài liệu HDSD đầy đủ
- Đào tạo cho các nhóm người dùng chính
- Toàn bộ source code và tài liệu kỹ thuật