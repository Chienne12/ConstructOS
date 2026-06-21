# Requirements Document
Thiết kế lại toàn bộ bố cục theo triết lý: "Mọi pixel đều phải phục vụ người dùng". Lấy cảm hứng từ Linear (compact density), Notion (collapsible panels), Figma (maximized canvas), Stripe Dashboard (information density).
## Introduction

ConstructOS là nền tảng web tập trung phục vụ quản lý dự án và công việc xây dựng cho khách hàng DHH, thay thế cho cách quản lý phân mảnh qua Zalo và Excel. Nền tảng cung cấp một không gian làm việc thống nhất cho nhiều bên tham gia (chủ đầu tư, giám đốc dự án, kỹ sư, nhà thầu phụ, kế toán, khách mời) với các năng lực: quản lý công việc và giao việc theo Kanban, quản lý dự án theo cấu trúc WBS và tiến độ theo Gantt, quản lý tài liệu có kiểm soát phiên bản, quản lý thanh toán và nghiệm thu theo cột mốc, phân quyền đa bên (multi-tenant, RBAC 8 vai trò), cổng nội bộ NexusWork (mạng nội bộ kiểu mạng xã hội doanh nghiệp), cùng hệ thống nhắc việc và thông báo theo yêu cầu đặc thù của DHH.

Sản phẩm được triển khai dưới dạng ứng dụng web responsive (về sau có thể mở rộng thành ứng dụng desktop Windows/macOS). Giao diện sử dụng tiếng Việt, định dạng ngày DD/MM/YYYY, múi giờ UTC+7. Khả năng hiển thị responsive là một ưu tiên của giai đoạn MVP.

**Mô hình triển khai:** ConstructOS được triển khai trên hạ tầng của nhà cung cấp trước, sau đó cài đặt cho từng khách hàng. Hệ thống phải có khả năng triển khai trên hạ tầng riêng của khách hàng theo mô hình self-hosted/on-premise, dưới dạng gói cài đặt chạy trên máy chủ của khách hàng, để mỗi khách hàng vận hành nền tảng trong môi trường của riêng mình.

**Phạm vi MVP:** Giai đoạn MVP tập trung vào Module 1-5 (Quản lý Công việc & Giao việc, Quản lý Dự án & Tiến độ, Quản lý Tài liệu & Lọc thông minh, Quản lý Thanh toán & Nghiệm thu, Phân quyền đa bên & Multi-tenant), Module 7 (Hạch toán & Chi phí dự án) và Module 8 (Công nợ & Hóa đơn), cùng hệ thống Thông báo và Nhắc việc. Cổng nội bộ NexusWork (Module 6) được xếp vào giai đoạn sau (Phase 2), ngoài phạm vi MVP. Giao diện MVP chỉ hỗ trợ đầy đủ tiếng Việt; khả năng đa ngôn ngữ được xếp vào giai đoạn sau.

**Loại trừ khỏi MVP (giai đoạn sau):** Xác thực 2 lớp (2FA), cổng nội bộ NexusWork (Module 6), và hỗ trợ đa ngôn ngữ được lên kế hoạch cho giai đoạn sau, ngoài phạm vi MVP.

**Tiêu chí lựa chọn công nghệ:** Tài liệu yêu cầu này giữ trung lập về công nghệ và không ràng buộc một stack cụ thể; các quyết định công nghệ được dành cho giai đoạn thiết kế (design). Tiêu chí ưu tiên khi lựa chọn công nghệ là: dễ sử dụng, dễ bảo trì, dễ phát triển và hiệu suất ổn định. Các yêu cầu liên quan thời gian thực được mô tả ở mức trung lập công nghệ ("thông báo/cập nhật theo thời gian thực") mà không chốt cơ chế kỹ thuật cụ thể.

Tài liệu này đặc tả các yêu cầu chức năng (FR) và phi chức năng (NFR) theo mẫu EARS, làm cơ sở cho các giai đoạn thiết kế (design) và lập kế hoạch công việc (tasks).

## Glossary

- **ConstructOS_System**: Toàn bộ nền tảng web ConstructOS, bao gồm tất cả các module dưới đây.
- **Auth_Service**: Thành phần xử lý xác thực, đăng nhập, SSO, giới hạn tần suất đăng nhập (rate limiting) và nhật ký đăng nhập.
- **RBAC_Service**: Thành phần kiểm soát truy cập theo vai trò ở 3 cấp (Tổ chức → Dự án → Hạng mục WBS) và cô lập dữ liệu đa tenant.
- **Task_Module**: Module Quản lý Công việc & Giao việc (Module 1).
- **Project_Module**: Module Quản lý Dự án & Tiến độ (Module 2).
- **Document_Module**: Module Quản lý Tài liệu & Lọc thông minh (Module 3).
- **Payment_Module**: Module Quản lý Thanh toán & Nghiệm thu (Module 4).
- **Costing_Module**: Module Hạch toán & Chi phí dự án (Module 7) — kế toán quản trị chi phí dự án ở mức quản lý (không phải kế toán kép, không phải kế toán thuế/luật định Việt Nam).
- **Receivables_Module (Công nợ Module / AR_AP)**: Module Công nợ & Hóa đơn (Module 8) — quản lý công nợ phải thu, công nợ phải trả và hóa đơn.
- **Notification_Service**: Thành phần Thông báo và Nhắc việc (FR-04).
- **NexusWork_Portal**: Cổng nội bộ và trải nghiệm nhân sự (Module 6) — thuộc giai đoạn sau (Phase 2), ngoài phạm vi MVP.
- **Tenant**: Không gian dữ liệu được cô lập của một khách hàng (một Chủ đầu tư/tổ chức).
- **WBS (Work Breakdown Structure)**: Cấu trúc phân rã công việc phân cấp không giới hạn độ sâu: Dự án → Giai đoạn (Phase) → Hạng mục (Item) → Công việc (Task).
- **Kanban_Board**: Bảng trực quan hóa công việc theo cột trạng thái: To-do → In Progress → Review → Done.
- **Gantt_Chart**: Biểu đồ tiến độ thể hiện thời gian, phụ thuộc và đường găng (critical path).
- **Critical_Path (Đường găng)**: Chuỗi công việc quyết định thời gian hoàn thành tối thiểu của dự án.
- **Payment_Milestone (Cột mốc thanh toán)**: Mốc thanh toán gắn với một hạng mục WBS, có điều kiện kích hoạt theo % hoàn thành và có giá trị tiền (giá trị mốc thanh toán) tính bằng VND.
- **Contract_Value (Giá trị hợp đồng)**: Tổng giá trị hợp đồng của một dự án tính bằng VND, làm cơ sở đối chiếu với tổng giá trị các cột mốc thanh toán.
- **Acceptance_Dossier (Hồ sơ nghiệm thu)**: Tập tài liệu nghiệm thu (biên bản, hình ảnh) gắn với một cột mốc thanh toán.
- **Super_Admin**: Quản trị toàn nền tảng (xuyên tenant).
- **Admin**: Quản trị viên của một tenant/khách hàng.
- **Owner (Chủ đầu tư)**: Người sở hữu/đầu tư dự án trong một tenant.
- **PM (Giám đốc dự án)**: Người quản lý điều hành một hoặc nhiều dự án.
- **Engineer (Kỹ sư/Nhân viên)**: Người thực hiện công việc.
- **Subcontractor (Nhà thầu phụ)**: Bên thực hiện các hạng mục được giao, bị giới hạn phạm vi truy cập.
- **Accountant (Kế toán)**: Người xác nhận và theo dõi thanh toán.
- **Viewer (Khách mời)**: Người chỉ có quyền xem.
- **Watcher (Người theo dõi)**: Người được thêm vào công việc để theo dõi mà không phải người thực hiện.
- **Published_Document (Tài liệu đã phát hành)**: Phiên bản tài liệu ở trạng thái "Đã phát hành", không thể chỉnh sửa, chỉ thay thế bằng phiên bản mới.
- **Budget (Ngân sách/Dự toán)**: Dự toán chi phí theo từng hạng mục WBS và theo từng khoản mục chi phí, tính bằng VND.
- **Cost_Category (Khoản mục chi phí)**: Phân loại chi phí gồm: vật tư, nhân công, máy thi công, thầu phụ, chi phí chung.
- **Cost_Entry (Bản ghi chi phí thực tế)**: Bản ghi chi phí thực tế phát sinh (phiếu chi) gắn với một hạng mục WBS và một khoản mục chi phí.
- **Invoice (Hóa đơn)**: Hóa đơn có thuế giá trị gia tăng (VAT), gồm các dòng hàng, thuế suất, tiền thuế và tổng tiền sau thuế, tính bằng VND.
- **Receivable (Công nợ phải thu)**: Khoản công nợ phải thu phát sinh với Owner (Chủ đầu tư).
- **Payable (Công nợ phải trả)**: Khoản công nợ phải trả phát sinh với nhà thầu phụ (Subcontractor) hoặc nhà cung cấp.
- **Partner_Ledger (Sổ công nợ theo đối tác)**: Sổ theo dõi công nợ theo từng đối tác gồm số dư đầu kỳ, phát sinh trong kỳ và số dư cuối kỳ.
- **Aging (Tuổi nợ)**: Phân nhóm công nợ theo độ tuổi: chưa đến hạn, quá hạn 1–30 ngày, 31–60 ngày, 61–90 ngày, trên 90 ngày.

## Requirements

### Requirement 1: Xác thực và Đăng nhập (FR-01)

**User Story:** Là một người dùng nền tảng, tôi muốn đăng nhập an toàn bằng email/mật khẩu hoặc tài khoản Google, để truy cập vào không gian làm việc của mình.

#### Acceptance Criteria

1. WHEN người dùng gửi email và mật khẩu hợp lệ, THE Auth_Service SHALL xác thực thành công và tạo phiên đăng nhập cho người dùng.
2. IF người dùng gửi email hoặc mật khẩu không hợp lệ, THEN THE Auth_Service SHALL từ chối đăng nhập và trả về thông báo lỗi không tiết lộ trường nào bị sai.
3. WHERE người dùng chọn đăng nhập bằng Google, THE Auth_Service SHALL xác thực qua Google SSO và tạo phiên đăng nhập khi nhận được danh tính hợp lệ từ Google.
4. IF một địa chỉ IP hoặc một tài khoản gửi nhiều yêu cầu đăng nhập thất bại liên tiếp trong một khoảng thời gian ngắn, THEN THE Auth_Service SHALL áp dụng giới hạn tần suất (rate limiting) bằng cách làm chậm phản hồi hoặc tạm thời từ chối các yêu cầu đăng nhập mới mà không khóa tài khoản người dùng.
5. WHEN một lần đăng nhập (thành công hoặc thất bại) xảy ra, THE Auth_Service SHALL ghi vào nhật ký đăng nhập gồm thời điểm (UTC+7), địa chỉ IP và thông tin thiết bị.
6. WHILE một phiên đăng nhập đang hoạt động, THE Auth_Service SHALL duy trì danh tính người dùng cho các yêu cầu tiếp theo cho đến khi người dùng đăng xuất hoặc phiên hết hạn.
7. IF một phiên đăng nhập không có hoạt động trong 5 ngày liên tục, THEN THE Auth_Service SHALL cho phiên đó hết hạn và yêu cầu người dùng đăng nhập lại.

### Requirement 2: Phân quyền đa bên và Multi-tenant (Module 5)

**User Story:** Là một Admin của tổ chức, tôi muốn cô lập dữ liệu giữa các khách hàng và phân quyền theo vai trò ở nhiều cấp, để mỗi bên chỉ truy cập đúng phạm vi được phép.

#### Acceptance Criteria

1. THE RBAC_Service SHALL cô lập dữ liệu của mỗi Tenant sao cho người dùng thuộc một Tenant không truy cập được dữ liệu của Tenant khác.
2. THE RBAC_Service SHALL hỗ trợ 8 vai trò: Super_Admin, Admin, Owner, PM, Engineer, Subcontractor, Accountant, Viewer.
3. WHEN một người dùng truy cập một tài nguyên, THE RBAC_Service SHALL kiểm tra quyền ở 3 cấp theo thứ tự Tổ chức → Dự án → Hạng mục WBS và chỉ cho phép khi cả ba cấp đều cho phép.
4. THE RBAC_Service SHALL cho phép một người dùng có vai trò khác nhau ở các dự án khác nhau.
5. WHERE một người dùng có vai trò Subcontractor trong một dự án, THE RBAC_Service SHALL giới hạn quyền truy cập của người dùng đó chỉ trong các hạng mục WBS được giao.
6. WHEN một Admin hoặc PM mời thành viên qua email, THE RBAC_Service SHALL gửi email chứa liên kết kích hoạt và gán vai trò được chỉ định khi thành viên kích hoạt tài khoản.
7. WHEN một Admin hoặc PM thêm hoặc gỡ một thành viên khỏi dự án, THE RBAC_Service SHALL cập nhật danh sách thành viên và quyền truy cập tương ứng của dự án đó.
8. THE RBAC_Service SHALL hiển thị danh sách thành viên cùng vai trò của họ trong từng dự án.
9. IF một người dùng yêu cầu một hành động vượt quá quyền được cấp, THEN THE RBAC_Service SHALL từ chối hành động và trả về thông báo từ chối truy cập.

### Requirement 3: Tạo và Cấu hình Công việc (Module 1)

**User Story:** Là một PM hoặc Engineer, tôi muốn tạo công việc với đầy đủ thuộc tính và giao cho người thực hiện, để công việc được theo dõi và thực thi rõ ràng.

#### Acceptance Criteria

1. WHEN người dùng được cấp quyền tạo công việc, THE Task_Module SHALL tạo công việc với các thuộc tính: tiêu đề, mô tả, một hoặc nhiều người thực hiện (assignees), người theo dõi (watchers), ngày bắt đầu, hạn chót gồm ngày và giờ, mức ưu tiên, thẻ tùy chỉnh, tệp đính kèm và liên kết tới hạng mục WBS cha.
2. THE Task_Module SHALL giới hạn giá trị mức ưu tiên trong tập: "Quan trọng & Khẩn cấp", "Quan trọng", "Bình thường", "Thấp".
3. IF người dùng tạo công việc mà thiếu tiêu đề, THEN THE Task_Module SHALL từ chối lưu và hiển thị thông báo yêu cầu nhập tiêu đề.
4. IF hạn chót được nhập sớm hơn ngày bắt đầu, THEN THE Task_Module SHALL từ chối lưu và hiển thị thông báo về mâu thuẫn thời gian.
5. WHEN một công việc được tạo và có người thực hiện, THE Task_Module SHALL yêu cầu Notification_Service gửi thông báo giao việc theo thời gian thực tới từng người thực hiện.
6. WHEN người dùng được cấp quyền thêm bình luận trên một công việc, THE Task_Module SHALL lưu bình luận kèm tác giả và thời điểm (UTC+7).
7. WHEN bất kỳ thay đổi nào xảy ra trên một công việc, THE Task_Module SHALL ghi vào nhật ký hoạt động của công việc gồm hành động, người thực hiện và thời điểm (UTC+7).

### Requirement 4: Bảng Kanban và Lọc Công việc (Module 1)

**User Story:** Là một người dùng, tôi muốn quản lý công việc trên bảng Kanban cá nhân và lọc nhanh theo nhiều tiêu chí, để tập trung vào việc cần làm.

#### Acceptance Criteria

1. THE Task_Module SHALL hiển thị bảng Kanban với các cột trạng thái theo thứ tự: To-do, In Progress, Review, Done.
2. WHEN người dùng kéo-thả một công việc sang cột trạng thái khác, THE Task_Module SHALL cập nhật trạng thái của công việc theo cột đích và ghi thay đổi vào nhật ký hoạt động.
3. THE Task_Module SHALL hiển thị bảng Kanban riêng theo từng người dùng, chỉ chứa các công việc liên quan đến người dùng đó.
4. WHEN người dùng áp dụng một bộ lọc, THE Task_Module SHALL hiển thị các công việc khớp với tiêu chí lọc trong tập: đến hạn hôm nay, quá hạn, sắp đến hạn trong vòng 3 ngày, theo mức ưu tiên, theo dự án, theo người giao việc, theo trạng thái.
5. WHEN người dùng kết hợp nhiều tiêu chí lọc, THE Task_Module SHALL hiển thị các công việc thỏa mãn đồng thời tất cả tiêu chí đã chọn.

### Requirement 5: Quản lý Dự án và Cấu trúc WBS (Module 2)

**User Story:** Là một PM, tôi muốn tạo dự án và phân rã công việc theo WBS phân cấp, để tổ chức công việc theo cấu trúc rõ ràng.

#### Acceptance Criteria

1. WHEN người dùng được cấp quyền tạo dự án, THE Project_Module SHALL tạo dự án với các thuộc tính: tên, địa điểm, mô tả, ngày bắt đầu, ngày kết thúc.
2. THE Project_Module SHALL cho phép cập nhật và xóa dự án bởi người dùng có quyền tương ứng.
3. THE Project_Module SHALL hỗ trợ cấu trúc WBS phân cấp không giới hạn độ sâu theo các cấp: Dự án → Giai đoạn → Hạng mục → Công việc.
4. IF ngày kết thúc dự án sớm hơn ngày bắt đầu, THEN THE Project_Module SHALL từ chối lưu và hiển thị thông báo về mâu thuẫn thời gian.
5. WHEN người dùng được cấp quyền gán một hạng mục hoặc giai đoạn WBS cho một Subcontractor, THE Project_Module SHALL ghi nhận phân công đó và giới hạn phạm vi của Subcontractor theo Requirement 2.

### Requirement 6: Biểu đồ Gantt, Phụ thuộc và Đường găng (Module 2)

**User Story:** Là một PM, tôi muốn xem tiến độ trên biểu đồ Gantt với quan hệ phụ thuộc và đường găng, để nhận biết rủi ro chậm tiến độ.

#### Acceptance Criteria

1. THE Project_Module SHALL hiển thị biểu đồ Gantt thể hiện các hạng mục/công việc theo trục thời gian.
2. THE Project_Module SHALL hỗ trợ các loại phụ thuộc Finish-to-Start (FS), Start-to-Start (SS) và Finish-to-Finish (FF), kèm độ trễ (lag) hoặc độ sớm (lead).
3. WHEN dữ liệu thời gian hoặc phụ thuộc của các công việc thay đổi, THE Project_Module SHALL tính lại đường găng (Critical_Path) và làm nổi bật đường găng trên biểu đồ Gantt.
4. THE Project_Module SHALL hiển thị màu trạng thái tiến độ: xanh (đúng tiến độ), vàng (có rủi ro), đỏ (trễ).
5. IF người dùng tạo một phụ thuộc gây ra vòng lặp (circular dependency), THEN THE Project_Module SHALL từ chối tạo phụ thuộc đó và hiển thị thông báo lỗi.

### Requirement 7: Tổng hợp Tiến độ và Bảng điều khiển (Module 2)

**User Story:** Là một PM hoặc Owner, tôi muốn % hoàn thành được tự động tổng hợp và xem bảng điều khiển, để nắm tình hình toàn cảnh.

#### Acceptance Criteria

1. WHEN % hoàn thành của một hạng mục con thay đổi, THE Project_Module SHALL tự động tổng hợp (roll-up) % hoàn thành lên hạng mục cha và lên dự án.
2. THE Project_Module SHALL hiển thị bảng điều khiển dự án cho PM với tiến độ và trạng thái của dự án được quản lý.
3. THE Project_Module SHALL hiển thị bảng điều khiển danh mục đa dự án (portfolio) cho Owner gồm tất cả dự án thuộc Tenant của Owner.
4. THE Project_Module SHALL hiển thị tiến độ của tất cả Subcontractor trên một màn hình cho PM.

### Requirement 8: Tải lên và Cây thư mục Tài liệu (Module 3)

**User Story:** Là một thành viên dự án, tôi muốn tải lên tài liệu nhiều định dạng vào cây thư mục chuẩn hóa, để tổ chức hồ sơ dự án nhất quán.

#### Acceptance Criteria

1. WHEN người dùng được cấp quyền tải lên, THE Document_Module SHALL chấp nhận các định dạng tệp: PDF, DWG, DXF, DOCX, XLSX, JPG, PNG, MP4.
2. IF người dùng tải lên tệp có định dạng ngoài danh sách được hỗ trợ, THEN THE Document_Module SHALL từ chối tải lên và hiển thị thông báo về định dạng không được hỗ trợ.
3. IF người dùng tải lên một tệp tài liệu định dạng PDF, DWG, DXF, DOCX, XLSX, JPG hoặc PNG có dung lượng vượt quá 100 MB, THEN THE Document_Module SHALL từ chối tải lên và hiển thị thông báo vượt giới hạn dung lượng.
4. IF người dùng tải lên một tệp video MP4 có dung lượng vượt quá 500 MB, THEN THE Document_Module SHALL từ chối tải lên và hiển thị thông báo vượt giới hạn dung lượng.
5. WHEN một dự án được tạo, THE Document_Module SHALL khởi tạo cây thư mục chuẩn gồm: Pháp lý, Bản vẽ (Kiến trúc, Kết cấu, MEP), Nhật ký thi công, Nghiệm thu, Hợp đồng thầu phụ.
6. THE Document_Module SHALL cho phép người dùng có quyền tạo thêm thư mục tùy chỉnh trong một dự án.
7. THE Document_Module SHALL cho phép gán thẻ (tags) và siêu dữ liệu (metadata) cho tài liệu.
8. THE Document_Module SHALL áp dụng quyền theo từng thư mục ở các mức: Xem, Tải xuống, Tải lên, Xóa.

### Requirement 9: Kiểm soát Phiên bản Tài liệu (Module 3)

**User Story:** Là một thành viên dự án, tôi muốn tài liệu được tự động quản lý phiên bản, để luôn truy xuất được lịch sử và không mất bản cũ.

#### Acceptance Criteria

1. WHEN một tài liệu mới được tải lên, THE Document_Module SHALL gán số phiên bản bắt đầu từ v1.
2. WHEN một tài liệu đang tồn tại được thay thế bằng tệp mới, THE Document_Module SHALL tạo phiên bản kế tiếp (v2, v3, …) và giữ lại các phiên bản cũ.
3. IF người dùng cố chỉnh sửa một Published_Document, THEN THE Document_Module SHALL từ chối chỉnh sửa và chỉ cho phép thay thế bằng một phiên bản mới.
4. THE Document_Module SHALL hiển thị lịch sử phiên bản của mỗi tài liệu kèm người tải lên và thời điểm (UTC+7).

### Requirement 10: Lọc thông minh, Tìm kiếm và Xem trực tuyến Tài liệu (Module 3)

**User Story:** Là một thành viên dự án, tôi muốn lọc, tìm kiếm và xem tài liệu trực tuyến, để tìm đúng tài liệu nhanh chóng.

#### Acceptance Criteria

1. WHEN người dùng áp dụng bộ lọc nâng cao, THE Document_Module SHALL lọc tài liệu theo các tiêu chí: loại tài liệu, danh mục, trạng thái (nháp, đang duyệt, đã phát hành, đã thay thế), thời gian (hôm nay, tuần này, tháng này, khoảng tùy chọn), người tải lên, hạng mục WBS liên quan, phiên bản, thẻ.
2. WHEN người dùng kết hợp nhiều tiêu chí lọc, THE Document_Module SHALL hiển thị các tài liệu thỏa mãn đồng thời tất cả tiêu chí.
3. WHEN người dùng lưu một bộ lọc (Saved Filter), THE Document_Module SHALL lưu cấu hình bộ lọc đó để người dùng áp dụng lại sau này.
4. WHEN người dùng nhập từ khóa tìm kiếm, THE Document_Module SHALL tìm toàn văn trên tên tệp, mô tả và thẻ, đồng thời làm nổi bật (highlight) phần khớp.
5. WHEN người dùng được cấp quyền Xem mở một tài liệu PDF, hình ảnh, DOCX hoặc XLSX, THE Document_Module SHALL hiển thị nội dung trực tuyến với khả năng phóng to/thu nhỏ và xoay.
6. WHEN người dùng được cấp quyền Xem mở một bản vẽ định dạng DWG hoặc DXF, THE Document_Module SHALL hiển thị bản vẽ trực tuyến với khả năng phóng to/thu nhỏ và xoay.

### Requirement 11: Cột mốc Thanh toán (Module 4)

**User Story:** Là một PM hoặc Accountant, tôi muốn định nghĩa cột mốc thanh toán gắn với hạng mục WBS, để kiểm soát điều kiện và tiến độ chi trả.

#### Acceptance Criteria

1. WHEN người dùng được cấp quyền tạo cột mốc thanh toán, THE Payment_Module SHALL tạo Payment_Milestone với các thuộc tính: tên, hạng mục WBS liên quan, điều kiện (% hoàn thành tối thiểu), giá trị mốc thanh toán (tính bằng VND), ngày dự kiến, trạng thái.
2. THE Payment_Module SHALL giới hạn trạng thái cột mốc trong tập: chưa đến hạn, đủ điều kiện, đã yêu cầu, đã duyệt, đã thanh toán.
3. WHEN % hoàn thành của hạng mục liên quan đạt hoặc vượt điều kiện tối thiểu của một cột mốc, THE Payment_Module SHALL chuyển trạng thái cột mốc đó sang "đủ điều kiện".
4. THE Payment_Module SHALL hiển thị bảng tổng quan thanh toán với màu trạng thái cho từng cột mốc.
5. THE Payment_Module SHALL hiển thị lịch sử thanh toán theo từng hạng mục và theo từng dự án.
6. WHEN một cột mốc đến hạn hoặc quá hạn, THE Payment_Module SHALL yêu cầu Notification_Service gửi cảnh báo tương ứng.
7. WHEN người dùng được cấp quyền tạo hoặc cập nhật một dự án, THE Payment_Module SHALL ghi nhận giá trị hợp đồng (Contract_Value) của dự án tính bằng VND, làm cơ sở để suy ra hạch toán chi phí và công nợ.
8. THE Payment_Module SHALL biểu diễn mọi giá trị tiền của Payment_Milestone và Contract_Value bằng đơn vị tiền tệ VND.
9. IF người dùng nhập giá trị mốc thanh toán nhỏ hơn 0, THEN THE Payment_Module SHALL từ chối lưu và hiển thị thông báo yêu cầu giá trị không âm.
10. WHEN người dùng xem tổng quan thanh toán của một dự án, THE Payment_Module SHALL hiển thị tổng giá trị các Payment_Milestone đối chiếu với Contract_Value của dự án và làm nổi bật chênh lệch nếu tổng giá trị các mốc khác với giá trị hợp đồng.

### Requirement 12: Quy trình Nghiệm thu và Yêu cầu Thanh toán (Module 4)

**User Story:** Là một PM, Subcontractor, Owner hoặc Accountant, tôi muốn thực hiện quy trình nghiệm thu và phê duyệt thanh toán có kiểm soát, để chi trả đúng và lưu vết đầy đủ.

#### Acceptance Criteria

1. WHEN một hạng mục đạt % hoàn thành theo điều kiện, THE Payment_Module SHALL cho phép PM hoặc Subcontractor tạo yêu cầu nghiệm thu cho cột mốc tương ứng.
2. WHEN người dùng tạo yêu cầu nghiệm thu, THE Payment_Module SHALL cho phép tải lên Acceptance_Dossier gồm biên bản và hình ảnh, và lưu hồ sơ gắn với cột mốc.
3. WHEN PM kiểm tra và phê duyệt một yêu cầu nghiệm thu, THE Payment_Module SHALL chuyển trạng thái cột mốc sang "đã duyệt".
4. WHEN Owner hoặc Accountant xác nhận một cột mốc đã duyệt, THE Payment_Module SHALL chuyển trạng thái cột mốc sang "đã thanh toán".
5. WHEN trạng thái của một cột mốc thay đổi trong quy trình nghiệm thu, THE Payment_Module SHALL ghi lại lịch sử đầy đủ gồm hành động, người thực hiện và thời điểm (UTC+7).
6. IF một người dùng cố phê duyệt hoặc xác nhận thanh toán vượt quá vai trò được cấp, THEN THE Payment_Module SHALL từ chối hành động và hiển thị thông báo từ chối truy cập.

### Requirement 13: Thông báo và Nhắc việc (FR-04)

**User Story:** Là một người dùng, tôi muốn nhận nhắc việc và thông báo theo cấu hình của mình, để không bỏ lỡ hạn chót công việc.

#### Acceptance Criteria

1. WHEN còn đúng 1 ngày trước hạn chót của một công việc, THE Notification_Service SHALL gửi nhắc việc qua Email và thông báo trong ứng dụng (in-app).
2. WHEN còn đúng 3 giờ trước hạn chót của một công việc, THE Notification_Service SHALL gửi nhắc việc qua thông báo trong ứng dụng (in-app).
3. WHEN còn đúng 1 giờ trước hạn chót của một công việc, THE Notification_Service SHALL gửi nhắc việc qua Email và thông báo trong ứng dụng.
4. WHEN một công việc trở nên quá hạn, THE Notification_Service SHALL gửi cảnh báo đỏ qua Email và thông báo trong ứng dụng.
5. THE Notification_Service SHALL luôn gửi cảnh báo quá hạn và không cho phép người dùng tắt cảnh báo này.
6. WHERE người dùng cấu hình khung giờ nhắc việc hằng ngày, THE Notification_Service SHALL gửi nhắc việc tổng hợp vào khung giờ đã chọn (ví dụ 8:00, theo UTC+7).
7. WHERE người dùng chọn các ngày trong tuần để nhận nhắc việc, THE Notification_Service SHALL chỉ gửi nhắc việc hằng ngày vào các ngày đã chọn.
8. THE Notification_Service SHALL gửi bản tóm tắt công việc hằng ngày (daily digest) qua Email theo cấu hình của người dùng.
9. WHEN có thông báo chưa đọc, THE Notification_Service SHALL hiển thị huy hiệu số lượng chưa đọc (unread badge) trong ứng dụng.
10. WHEN một công việc được giao cho một người dùng, THE Notification_Service SHALL gửi thông báo theo thời gian thực cho người dùng đó.
11. WHEN cần gửi thông báo qua Email, THE Notification_Service SHALL gửi email thông qua dịch vụ SMTP của Google (Gmail/Google).

### Requirement 14: Cổng NexusWork và News Feed (Module 6) (Phase 2 - ngoài MVP)

**User Story:** Là một nhân viên, tôi muốn vào cổng nội bộ sau khi đăng nhập và tương tác trên bảng tin, để kết nối và trao đổi nội bộ.

> Lưu ý phạm vi: Yêu cầu này thuộc Cổng nội bộ NexusWork (Module 6), được xếp vào giai đoạn sau (Phase 2) và nằm ngoài phạm vi MVP.

#### Acceptance Criteria

1. WHEN người dùng đăng nhập thành công, THE NexusWork_Portal SHALL hiển thị trang cổng trung tâm chứa các phân hệ con: News Feed, Reels, Documents, People, Groups, Check-in/Check-out, Profile.
2. WHEN người dùng được cấp quyền đăng bài, THE NexusWork_Portal SHALL tạo bài đăng và hiển thị trên News Feed.
3. WHEN người dùng thích (like) hoặc bình luận một bài đăng, THE NexusWork_Portal SHALL lưu tương tác kèm tác giả và thời điểm (UTC+7) và cập nhật hiển thị.
4. THE NexusWork_Portal SHALL hiển thị khu vực Moments/Stories ở đầu News Feed.

### Requirement 15: Reels và Tài liệu cá nhân NexusWork (Module 6) (Phase 2 - ngoài MVP)

**User Story:** Là một nhân viên, tôi muốn đăng video ngắn và quản lý tài liệu cá nhân, để chia sẻ và lưu trữ nội dung của mình.

> Lưu ý phạm vi: Yêu cầu này thuộc Cổng nội bộ NexusWork (Module 6), được xếp vào giai đoạn sau (Phase 2) và nằm ngoài phạm vi MVP.

#### Acceptance Criteria

1. WHEN người dùng tải lên một video từ thiết bị, THE NexusWork_Portal SHALL lưu và hiển thị video đó trong khu vực Reels dạng video dọc.
2. THE NexusWork_Portal SHALL phân tách tài liệu cá nhân thành hai khu vực: "Tài liệu của tôi" và "Được chia sẻ với tôi".
3. WHEN người dùng được cấp quyền, THE NexusWork_Portal SHALL cho phép tạo thư mục, tải lên, đổi tên và xóa tài liệu cá nhân.
4. WHEN người dùng nhập từ khóa trong khu vực tài liệu cá nhân, THE NexusWork_Portal SHALL hiển thị các tài liệu khớp với từ khóa.
5. WHEN người dùng chia sẻ một tài liệu nội bộ với người dùng khác, THE NexusWork_Portal SHALL cấp quyền truy cập tài liệu đó cho người được chia sẻ.
6. THE NexusWork_Portal SHALL cho phép người dùng tải xuống tài liệu mà họ có quyền truy cập.

### Requirement 16: People và Groups NexusWork (Module 6) (Phase 2 - ngoài MVP)

**User Story:** Là một nhân viên, tôi muốn tra cứu danh bạ nhân sự và tham gia nhóm làm việc, để kết nối và phối hợp.

> Lưu ý phạm vi: Yêu cầu này thuộc Cổng nội bộ NexusWork (Module 6), được xếp vào giai đoạn sau (Phase 2) và nằm ngoài phạm vi MVP.

#### Acceptance Criteria

1. THE NexusWork_Portal SHALL hiển thị danh bạ nhân viên (People).
2. WHEN người dùng tìm kiếm trong danh bạ, THE NexusWork_Portal SHALL lọc theo tên, email, chức danh hoặc phòng ban.
3. WHEN người dùng chọn một nhân viên trong danh bạ, THE NexusWork_Portal SHALL cho phép trò chuyện nhanh (chat) hoặc xem hồ sơ nhân viên đó.
4. THE NexusWork_Portal SHALL hiển thị danh sách các nhóm làm việc đang hoạt động và cho phép tìm kiếm nhóm.
5. WHEN người dùng gửi yêu cầu tham gia một nhóm, THE NexusWork_Portal SHALL ghi nhận yêu cầu và gửi tới quản trị viên/trưởng nhóm để duyệt.
6. WHERE người dùng là quản trị viên hoặc trưởng nhóm, THE NexusWork_Portal SHALL cho phép người dùng đó tạo nhóm mới.

### Requirement 17: Check-in/Check-out và Hồ sơ Cá nhân NexusWork (Module 6) (Phase 2 - ngoài MVP)

**User Story:** Là một nhân viên, tôi muốn chấm công có xác thực vị trí và quản lý hồ sơ cá nhân, để ghi nhận giờ làm việc chính xác.

> Lưu ý phạm vi: Yêu cầu này thuộc Cổng nội bộ NexusWork (Module 6), được xếp vào giai đoạn sau (Phase 2) và nằm ngoài phạm vi MVP.

#### Acceptance Criteria

1. WHEN người dùng thực hiện check-in hoặc check-out, THE NexusWork_Portal SHALL xác thực bằng GPS và mạng WiFi nội bộ trước khi ghi nhận.
2. IF việc xác thực GPS hoặc WiFi nội bộ không đạt, THEN THE NexusWork_Portal SHALL từ chối ghi nhận chấm công và hiển thị thông báo lý do.
3. THE NexusWork_Portal SHALL hiển thị lịch sử chấm công hằng tháng gồm số giờ làm việc, số lần đi muộn và số lần về sớm.
4. THE NexusWork_Portal SHALL hiển thị hồ sơ cá nhân gồm: mã nhân viên, số điện thoại, email, ngày sinh, phòng ban, ngôn ngữ hiển thị, và dòng thời gian (Timeline) các bài đăng cá nhân.
5. WHEN người dùng cập nhật thông tin liên hệ hoặc đổi mật khẩu, THE NexusWork_Portal SHALL lưu thay đổi và áp dụng cho lần sử dụng tiếp theo.
6. IF người dùng đổi mật khẩu với mật khẩu hiện tại không đúng, THEN THE NexusWork_Portal SHALL từ chối đổi mật khẩu và hiển thị thông báo lỗi.

### Requirement 18: Hiệu năng (NFR - Performance)

**User Story:** Là một người dùng, tôi muốn hệ thống phản hồi nhanh kể cả với dữ liệu lớn, để làm việc mượt mà.

#### Acceptance Criteria

1. WHEN người dùng mở một trang, THE ConstructOS_System SHALL hoàn tất tải trang trong vòng 3 giây ở điều kiện mạng bình thường.
2. WHEN một yêu cầu API được gửi, THE ConstructOS_System SHALL trả về phản hồi trong vòng 200 mili-giây cho các thao tác đọc/ghi thông thường.
3. WHEN một danh sách chứa từ 1000 công việc trở lên được hiển thị, THE ConstructOS_System SHALL kết xuất danh sách mà không gây giật/lag (ví dụ qua phân trang hoặc kết xuất ảo hóa).

### Requirement 19: Bảo mật (NFR - Security)

**User Story:** Là một bên liên quan, tôi muốn dữ liệu được bảo vệ, để đảm bảo an toàn và tuân thủ.

#### Acceptance Criteria

1. THE ConstructOS_System SHALL truyền toàn bộ dữ liệu qua HTTPS/TLS.
2. WHEN một mật khẩu được lưu trữ, THE ConstructOS_System SHALL băm mật khẩu bằng thuật toán bcrypt.
3. THE ConstructOS_System SHALL mã hóa dữ liệu lưu trữ (at rest) bằng AES-256.
4. THE ConstructOS_System SHALL áp dụng các biện pháp bảo vệ chống các rủi ro trong OWASP Top 10.
5. THE ConstructOS_System SHALL thực thi kiểm soát truy cập theo vai trò (RBAC) cho mọi thao tác đọc/ghi dữ liệu.

### Requirement 20: Khả năng mở rộng (NFR - Scalability)

**User Story:** Là một chủ sản phẩm, tôi muốn hệ thống đáp ứng quy mô lớn, để phục vụ nhiều dự án và người dùng.

#### Acceptance Criteria

1. THE ConstructOS_System SHALL hỗ trợ tối thiểu 1000 người dùng đồng thời.
2. THE ConstructOS_System SHALL hỗ trợ tối thiểu 100 dự án và tối thiểu 10000 công việc trên mỗi dự án.
3. THE ConstructOS_System SHALL hỗ trợ mở rộng theo chiều ngang (horizontal scaling) để tăng năng lực xử lý khi tải tăng.

### Requirement 21: Tương thích và Bản địa hóa (NFR - Compatibility & Localization)

**User Story:** Là một người dùng tại Việt Nam, tôi muốn dùng hệ thống trên trình duyệt phổ biến với giao diện tiếng Việt, để sử dụng thuận tiện.

#### Acceptance Criteria

1. THE ConstructOS_System SHALL hoạt động đúng trên hai phiên bản gần nhất của các trình duyệt Chrome, Firefox, Safari và Edge.
2. THE ConstructOS_System SHALL hiển thị responsive trên màn hình từ 13 inch đến 27 inch.
3. THE ConstructOS_System SHALL hiển thị giao diện bằng tiếng Việt.
4. THE ConstructOS_System SHALL hiển thị ngày theo định dạng DD/MM/YYYY.
5. THE ConstructOS_System SHALL xử lý và hiển thị thời gian theo múi giờ UTC+7.

### Requirement 22: Tính sẵn sàng và Nhật ký kiểm toán (NFR - Availability & Audit)

**User Story:** Là một quản trị viên, tôi muốn hệ thống sẵn sàng cao và lưu vết đầy đủ, để vận hành tin cậy và truy vết được.

#### Acceptance Criteria

1. THE ConstructOS_System SHALL đạt mức sẵn sàng (uptime) tối thiểu 99,9% theo chu kỳ tháng.
2. THE ConstructOS_System SHALL thực hiện sao lưu dữ liệu hằng ngày.
3. WHEN bất kỳ hành động thay đổi dữ liệu nào xảy ra, THE ConstructOS_System SHALL ghi vào nhật ký kiểm toán gồm hành động, người thực hiện, thời điểm (UTC+7).
4. THE ConstructOS_System SHALL lưu nhật ký kiểm toán ở dạng bất biến (không cho phép chỉnh sửa hoặc xóa các bản ghi nhật ký).

### Requirement 23: Mô hình Triển khai (NFR - Deployment)

**User Story:** Là một khách hàng/quản trị viên, tôi muốn nền tảng có thể cài đặt và vận hành trên hạ tầng riêng của tổ chức, để kiểm soát dữ liệu và môi trường vận hành.

#### Acceptance Criteria

1. THE ConstructOS_System SHALL hỗ trợ triển khai theo mô hình self-hosted/on-premise trên hạ tầng riêng của khách hàng.
2. THE ConstructOS_System SHALL được cung cấp dưới dạng gói cài đặt có thể cài đặt và chạy trên máy chủ của khách hàng.
3. THE ConstructOS_System SHALL hỗ trợ triển khai trên hạ tầng của nhà cung cấp trước, sau đó cài đặt riêng cho từng khách hàng.
4. WHERE một khách hàng vận hành theo mô hình self-hosted, THE ConstructOS_System SHALL hoạt động độc lập trong môi trường của khách hàng đó mà không phụ thuộc vào hạ tầng dùng chung của khách hàng khác.

### Requirement 24: Hạch toán & Chi phí dự án (Module 7)

**User Story:** Là một PM, Owner hoặc Accountant, tôi muốn lập dự toán chi phí, ghi nhận chi phí thực tế và theo dõi lãi/lỗ của dự án ở mức quản trị, để kiểm soát hiệu quả tài chính của từng dự án.

> Lưu ý phạm vi: Yêu cầu này là kế toán quản trị chi phí ở mức quản lý (management cost accounting), KHÔNG phải kế toán kép (double-entry bookkeeping), KHÔNG phải kế toán thuế/luật định Việt Nam.

#### Acceptance Criteria

1. WHEN người dùng được cấp quyền lập dự toán, THE Costing_Module SHALL cho phép định nghĩa Budget (dự toán) cho từng hạng mục WBS và cho từng Cost_Category (vật tư, nhân công, máy thi công, thầu phụ, chi phí chung), với mỗi giá trị Budget là số nguyên không âm tính bằng VND trong khoảng từ 0 đến 999.999.999.999 VND.
2. WHEN người dùng được cấp quyền ghi nhận chi phí, THE Costing_Module SHALL tạo Cost_Entry (phiếu chi) gắn với đúng một hạng mục WBS, đúng một Cost_Category, một giá trị là số nguyên dương tính bằng VND trong khoảng từ 1 đến 999.999.999.999 VND, và cho phép đính kèm tối đa 10 tài liệu chứng từ tùy chọn.
3. WHEN một Payment_Milestone chuyển sang trạng thái "đã duyệt" hoặc "đã thanh toán", THE Costing_Module SHALL ghi nhận doanh thu của dự án bằng đúng giá trị nghiệm thu (tính bằng VND) của cột mốc đó.
4. WHEN dữ liệu Budget hoặc Cost_Entry của một dự án thay đổi, THE Costing_Module SHALL tính lại chênh lệch dự toán so với thực tế (budget-vs-actual variance) cho từng hạng mục WBS và cho toàn dự án, thể hiện cả giá trị tuyệt đối bằng VND và tỷ lệ phần trăm, trong vòng tối đa 5 giây kể từ khi thay đổi được lưu.
5. WHEN tổng chi phí thực tế của một hạng mục WBS vượt Budget tương ứng quá một ngưỡng cấu hình được (biểu diễn bằng phần trăm của Budget, trong khoảng từ 0% đến 100%), THE Costing_Module SHALL yêu cầu Notification_Service gửi cảnh báo vượt chi phí trong vòng tối đa 60 giây kể từ khi điều kiện vượt ngưỡng được phát hiện.
6. WHEN người dùng được cấp quyền xem báo cáo tài chính yêu cầu báo cáo, THE Costing_Module SHALL tạo báo cáo lãi/lỗ của dự án (lãi/lỗ = doanh thu − chi phí, tính bằng VND) và báo cáo dòng tiền (thu/chi, tính bằng VND) trong vòng tối đa 10 giây.
7. THE Costing_Module SHALL biểu diễn mọi giá trị tiền bằng đơn vị tiền tệ VND dưới dạng số nguyên (không có phần thập phân).
8. IF một người dùng có vai trò Subcontractor yêu cầu xem dữ liệu tài chính của dự án, THEN THE Costing_Module SHALL từ chối truy cập, không hiển thị bất kỳ giá trị tài chính nào, hiển thị thông báo từ chối truy cập, và giữ nguyên dữ liệu tài chính không thay đổi, nhất quán với giới hạn quyền truy cập tài chính theo Requirement 2.
9. WHEN bất kỳ thay đổi nào trên Budget hoặc Cost_Entry xảy ra, THE Costing_Module SHALL ghi vào nhật ký kiểm toán bất biến (không cho phép sửa hoặc xóa) gồm hành động, định danh người thực hiện và thời điểm theo định dạng DD/MM/YYYY HH:MM:SS (UTC+7), theo Requirement 22.
10. IF một Cost_Entry được gửi với giá trị nhỏ hơn hoặc bằng 0 VND, hoặc thiếu hạng mục WBS, hoặc thiếu Cost_Category, THEN THE Costing_Module SHALL từ chối tạo Cost_Entry, không lưu bản ghi, và hiển thị thông báo lỗi cho biết trường dữ liệu nào không hợp lệ.
11. IF ngưỡng cảnh báo vượt chi phí của một hạng mục WBS chưa được cấu hình, THEN THE Costing_Module SHALL áp dụng ngưỡng mặc định là 0% (tức bất kỳ mức vượt Budget nào cũng kích hoạt cảnh báo theo Criterion 5).

### Requirement 25: Công nợ & Hóa đơn (Module 8)

**User Story:** Là một Accountant, Owner hoặc PM, tôi muốn quản lý hóa đơn, công nợ phải thu và công nợ phải trả theo từng đối tác và dự án, để kiểm soát dòng tiền và thu hồi/thanh toán công nợ đúng hạn.

#### Acceptance Criteria

1. WHEN người dùng được cấp quyền tạo hóa đơn, THE Receivables_Module SHALL tạo Invoice với các dòng hàng, thuế suất VAT thuộc tập {0%, 5%, 8%, 10%}, tiền thuế VAT được tính và làm tròn tới đơn vị đồng (VND), tổng tiền sau thuế = tổng tiền các dòng hàng + tiền thuế VAT (trong khoảng từ 1 đến 999.999.999.999 VND), gắn với đúng một dự án và tùy chọn gắn với một Payment_Milestone hoặc một Subcontractor.
2. WHEN một Payment_Milestone được nghiệm thu hoặc một Invoice gửi tới Owner được phát hành, THE Receivables_Module SHALL phát sinh một Receivable với số phải thu = giá trị nghiệm thu/hóa đơn − số tiền đã thu, và bảo đảm số phải thu luôn lớn hơn hoặc bằng 0 VND.
3. WHEN một giá trị nghiệm thu hoặc một Invoice phát sinh với một Subcontractor hoặc nhà cung cấp, THE Receivables_Module SHALL phát sinh một Payable với số phải trả = giá trị nghiệm thu/hóa đơn − số tiền đã trả, và bảo đảm số phải trả luôn lớn hơn hoặc bằng 0 VND.
4. THE Receivables_Module SHALL duy trì Partner_Ledger (sổ công nợ theo đối tác) gồm số dư đầu kỳ, phát sinh trong kỳ và số dư cuối kỳ.
5. WHEN người dùng được cấp quyền ghi nhận một khoản thu hoặc khoản chi đối với một Invoice với giá trị lớn hơn 0 và nhỏ hơn hoặc bằng số dư công nợ còn lại, THE Receivables_Module SHALL ghi nhận khoản thu/chi đó và cập nhật số dư công nợ tương ứng trong vòng tối đa 5 giây.
6. THE Receivables_Module SHALL tính phân nhóm tuổi nợ (Aging) căn theo ngày hiện tại (UTC+7) gồm các nhóm: chưa đến hạn, quá hạn 1–30 ngày, 31–60 ngày, 61–90 ngày, trên 90 ngày, sao cho mỗi khoản công nợ thuộc đúng một nhóm.
7. WHEN một khoản công nợ chuyển trạng thái sang đến hạn hoặc quá hạn, THE Receivables_Module SHALL yêu cầu Notification_Service gửi đúng một cảnh báo cho mỗi lần chuyển trạng thái, trong vòng tối đa 24 giờ kể từ thời điểm chuyển trạng thái.
8. WHEN người dùng được cấp quyền xem báo cáo công nợ yêu cầu báo cáo, THE Receivables_Module SHALL tạo báo cáo công nợ tổng hợp theo từng đối tác và theo từng dự án trong vòng tối đa 5 giây.
9. THE Receivables_Module SHALL biểu diễn mọi giá trị tiền bằng đơn vị tiền tệ VND, làm tròn tới đơn vị đồng (không có phần thập phân).
10. THE Receivables_Module SHALL duy trì bất biến số dư: số dư cuối kỳ = số dư đầu kỳ + phát sinh tăng − phát sinh giảm.
11. WHERE một người dùng có vai trò Subcontractor, THE Receivables_Module SHALL chỉ cho phép người dùng đó xem số dư công nợ phải trả của chính mình và không cho xem công nợ của đối tác khác, nhất quán với Requirement 2.
12. WHEN bất kỳ thay đổi nào trên Invoice, Receivable, Payable hoặc Partner_Ledger xảy ra, THE Receivables_Module SHALL ghi vào nhật ký kiểm toán bất biến (không cho phép sửa hoặc xóa) gồm hành động, định danh người thực hiện và thời điểm theo định dạng DD/MM/YYYY HH:MM:SS (UTC+7), theo Requirement 22.
13. IF một Invoice được gửi mà thiếu dự án liên kết, hoặc có thuế suất VAT ngoài tập {0%, 5%, 8%, 10%}, hoặc có tổng tiền sau thuế ngoài khoảng từ 1 đến 999.999.999.999 VND, THEN THE Receivables_Module SHALL từ chối tạo Invoice, không lưu bản ghi, và hiển thị thông báo lỗi cho biết trường dữ liệu nào không hợp lệ.
14. IF một khoản thu hoặc khoản chi được gửi với giá trị nhỏ hơn hoặc bằng 0, hoặc lớn hơn số dư công nợ còn lại, THEN THE Receivables_Module SHALL từ chối ghi nhận, giữ nguyên số dư công nợ không thay đổi, và hiển thị thông báo lỗi.
