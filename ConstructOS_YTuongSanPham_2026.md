# CONSTRUCTOS FIELD — ĐỀ XUẤT SẢN PHẨM ĐẦU TIÊN 2026

**Tên làm việc:** ConstructOS Field  
**Lời hứa sản phẩm:** *5 phút chốt một ngày công trường.*  
**Phạm vi:** Nhật ký hiện trường, ảnh có ngữ cảnh, báo cáo ngày và theo dõi vấn đề  
**Phiên bản tài liệu:** 1.0 — 17/08/2026

---

## 1. Kết luận điều hành

Không nên tiếp tục xây ConstructOS theo đặc tả cũ như một “hệ điều hành doanh nghiệp xây dựng” gồm Gantt, WBS, task, tài liệu, thanh toán, chấm công, mạng xã hội nội bộ và tám vai trò. Đó là phạm vi của nhiều sản phẩm ghép lại, khó hoàn thành tốt, khó hướng dẫn sử dụng và chưa chứng minh được khách hàng sẽ trả tiền.

Sản phẩm đầu tiên nên là **ConstructOS Field**: ứng dụng mobile-first giúp kỹ sư hiện trường ghi nhận nhân lực, công việc, ảnh, vật tư/thiết bị, sự cố và chậm trễ trong ngày; cuối ngày tạo báo cáo PDF chuẩn, gửi quản lý/chủ đầu tư và lưu thành hồ sơ có thể truy vết. **Báo cáo ngày là cửa vào; giá trị giữ chân phải là các vấn đề từ ảnh được giao đúng người, có hạn xử lý, ảnh before/after và được đóng có xác nhận.** Nếu chỉ tạo album/PDF đẹp, sản phẩm rất dễ trở thành tiện ích ít willingness-to-pay.

### Khách hàng đầu tiên

Nhà thầu xây dựng dân dụng, hoàn thiện hoặc MEP quy mô nhỏ và vừa:

- 10–100 nhân sự;
- đang vận hành 2–15 công trường;
- mỗi công trường có chỉ huy trưởng/kỹ sư hiện trường;
- hiện trao đổi ảnh và diễn biến qua nhóm chat, sau đó tổng hợp lại bằng Word/Excel/PDF;
- giám đốc hoặc PM phải hỏi nhiều lần mới biết hôm nay công trường đã làm gì và đang vướng gì.

### Giá trị cốt lõi

1. **Người ở công trường:** báo cáo trong dưới 5 phút, không phải làm lại ở văn phòng.
2. **PM/giám đốc:** nhận thông tin đồng nhất hằng ngày, không phải lục nhóm chat hoặc đuổi theo từng người.
3. **Doanh nghiệp:** có hồ sơ theo ngày, theo vị trí và theo người tạo để đối chiếu tiến độ, chậm trễ, nghiệm thu hoặc tranh chấp.
4. **Chủ đầu tư/tư vấn:** xem bản tóm tắt đẹp, rõ và đáng tin mà không phải học một hệ thống quản lý phức tạp.

### Nguyên tắc chiến lược

- Bán **một kết quả** (“báo cáo ngày đầy đủ, đúng giờ”), không bán danh sách module.
- Tính phí theo **công trường đang hoạt động**, không tính theo mọi người dùng; cộng tác viên/nhà thầu phụ được nhập liệu miễn phí để giảm cản trở sử dụng.
- PWA/mobile web trước, desktop dashboard sau; chưa làm native app nếu PWA đáp ứng camera và offline.
- AI chỉ hỗ trợ viết tóm tắt/đọc giọng nói; không phải lý do chính để mua.
- Chỉ mở rộng sang nghiệm thu, lỗi tồn đọng hoặc vật tư sau khi vòng lặp báo cáo ngày được dùng đều.

---

## 2. Những gì rút ra từ tài liệu cũ

### 2.1 Điểm đúng

Tài liệu `CONSTRUCTOS.md` đã nhận ra đúng một số hiện tượng:

- thông tin dự án bị phân tán;
- công việc, ảnh, tài liệu và trao đổi không gắn với một ngữ cảnh chung;
- PM cần nhìn thấy tiến độ và vấn đề mà không chờ báo cáo thủ công;
- cần lịch sử thao tác và phân quyền giữa nhiều bên.

### 2.2 Điểm khiến đề xuất cũ khó bán và khó làm

1. **Quá nhiều bài toán trong một lần bán:** task manager, Gantt, kho tài liệu, phê duyệt thanh toán, portal nhân sự, Reels, GPS/Wi-Fi chấm công và SSO.
2. **Không có “wedge” rõ:** khách hàng không biết nên mua vì lợi ích cấp bách nào.
3. **Đối tượng quá rộng:** chủ đầu tư, PM, kỹ sư, kế toán, nhà thầu phụ, HR và nhân viên nội bộ có hành vi khác nhau.
4. **Lộ trình một tháng không khả thi:** riêng WBS/Gantt/critical path, document versioning, multi-tenant RBAC và payment workflow đã là nhiều sản phẩm lớn.
5. **Giá theo user cản adoption:** công trường có nhiều người chỉ cần nhập hoặc xác nhận vài lần; thu tiền từng user khiến doanh nghiệp hạn chế mời họ.
6. **Báo giá trước khi discovery:** tính năng và giá được định nghĩa trước khi xác nhận tần suất đau, quy trình thực tế, người có ngân sách và điều kiện đổi thói quen.
7. **Nhiều hạng mục không liên quan đến giá trị xây dựng cốt lõi:** News Feed, Reels, People và Timeline làm loãng định vị.

### 2.3 Tình trạng `search.txt`

Tại thời điểm lập tài liệu này, `D:\Work_Khoa\search.txt` là file rỗng (0 byte), vì vậy chưa có dữ liệu nghiên cứu bổ sung để tổng hợp. Đây là khoảng trống cần được bù bằng phỏng vấn và quan sát thực địa, không nên thay bằng giả định.

---

## 3. Bối cảnh thị trường và căn cứ thực tế

Nghị định 207/2026/NĐ-CP về quản lý chất lượng, thi công và bảo trì công trình xây dựng đòi hỏi quy trình giám sát, lập và lưu trữ hồ sơ hiện trường ngày càng chặt chẽ. Khi phát triển tính năng, sản phẩm cần bám sát các quy chuẩn và biểu mẫu thực tế của ngành.

Báo cáo nghiên cứu ngành xây dựng của Autodesk chỉ ra rằng kiểm soát chi phí và tối ưu năng suất là ưu tiên hàng đầu của các nhà thầu. Doanh nghiệp số hóa quy trình thu thập dữ liệu nội bộ có khả năng hoàn thành dự án nhanh và giảm thiểu sai sót tốt hơn.

Mẫu sản phẩm quốc tế đã được kiểm chứng về mặt hành vi: Raken tập trung vào báo cáo ngày trên mobile, ảnh/video có dấu thời gian, voice-to-text, dữ liệu nhân lực/vật tư/thiết bị, xuất PDF chuẩn hóa và cộng tác với nhà thầu phụ; họ nhấn mạnh việc ghi nhận ngay tại hiện trường và chuyển dữ liệu tức thì về văn phòng. ConstructOS có thể kế thừa bài học này để phát triển giải pháp báo cáo hiện trường tinh gọn.

Ở Việt Nam đã có các bộ giải pháp rộng như IBOM bao phủ quản lý đầu tư, công trình, cung ứng, kho, tài sản, nhân sự, văn bản, công việc và tài chính. Do đó ConstructOS không nên đối đầu bằng số lượng module; lợi thế ban đầu phải là **nhanh hơn, dễ dùng hơn và triển khai trong một ngày cho một tình huống cụ thể**.

Khảo sát của Q&Me cho thấy Zalo là công cụ giao tiếp công việc rất phổ biến tại Việt Nam. Đây là tiền đề thuận lợi để thiết kế cơ chế chia sẻ link/PDF báo cáo qua Zalo giúp người dùng dễ tiếp cận.

Thị trường xây dựng vẫn duy trì đà tăng trưởng ổn định, là cơ hội tốt cho các giải pháp chuyển đổi số tập trung giải quyết bài toán thực tế.

### Điều chưa được chứng minh

Các giả thuyết sau **chưa phải sự thật thị trường** cho tới khi phỏng vấn/pilot:

- doanh nghiệp Việt Nam sẵn sàng trả tiền riêng cho báo cáo ngày;
- người hiện trường sẽ bỏ cách gửi ảnh tự do trong nhóm chat;
- thời gian tổng hợp báo cáo là nỗi đau lớn hơn vật tư, nghiệm thu hoặc thu hồi công nợ;
- mức giá đề xuất trong tài liệu phù hợp;
- mẫu PDF điện tử được các bên dự án chấp nhận thay thế quy trình hiện tại.

---

## 4. Vì sao chọn bài toán “nhật ký + ảnh + báo cáo ngày”

### 4.1 So sánh ba hướng MVP

Thang điểm 1–5; điểm cạnh tranh cao nghĩa là dễ tạo khác biệt hơn, điểm kỹ thuật cao nghĩa là dễ triển khai hơn. Trọng số: mức đau 25%, tần suất 15%, người trả tiền 15%, adoption 15%, kỹ thuật 10%, cạnh tranh 10%, khả năng mở rộng 10%.

| Hướng | Đau | Tần suất | Người trả tiền | Adoption | Kỹ thuật | Cạnh tranh | Mở rộng | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A. Nhật ký, ảnh, báo cáo ngày | 5 | 5 | 4 | 5 | 5 | 3 | 5 | **4,65** |
| B. Yêu cầu vật tư, giao nhận, đối soát | 5 | 5 | 5 | 3 | 3 | 3 | 5 | **4,30** |
| C. Nghiệm thu, lỗi tồn đọng, punch list | 4 | 4 | 4 | 4 | 4 | 4 | 4 | **4,00** |

Điểm số là đánh giá chiến lược ban đầu, không phải kết quả khảo sát định lượng.

### 4.2 Lý do A phù hợp làm sản phẩm đầu tiên

- xảy ra mỗi ngày nên vòng phản hồi và đo retention nhanh;
- một kỹ sư có thể tự bắt đầu, ít phụ thuộc tích hợp kế toán/ERP;
- đầu vào tự nhiên là camera, giọng nói và lựa chọn nhanh — phù hợp mobile;
- đầu ra nhìn thấy ngay là báo cáo PDF/link chia sẻ;
- dữ liệu tạo ra là nền móng để mở rộng sang issue, nghiệm thu, tiến độ, vật tư;
- có thể chạy pilot song song với quy trình hiện tại, giảm rủi ro đổi hệ thống.

**Lưu ý quyết định:** một cách chấm khác, đặt trọng số willingness-to-pay và thời điểm nghiệm thu cao hơn, có thể xếp punch list/defect nhỉnh hơn nhật ký thuần. Vì khoảng cách giữa hai hướng nhỏ, MVP này bắt buộc có vòng đời issue từ ảnh ngay từ đầu. Discovery phải đo hai outcome riêng: (1) tiết kiệm thời gian lập báo cáo; (2) rút ngắn thời gian giao–sửa–xác nhận vấn đề. Nếu khách dùng báo cáo nhưng không trả tiền, không bổ sung Gantt/ERP; hãy đổi thông điệp và beachhead sang **đóng defect nhanh để nghiệm thu/bàn giao**, dùng cùng lõi ảnh–issue–audit–PDF.

---

## 5. Product concept

### 5.1 Job-to-be-done

> Khi kết thúc một ngày thi công, tôi muốn ghi lại đầy đủ ai đã làm gì, ở đâu, có ảnh chứng minh và vướng mắc gì trong vài phút, để quản lý nắm tình hình ngay và công ty có hồ sơ tra cứu mà không phải tổng hợp lại từ nhóm chat.

### 5.2 Vai trò MVP

| Vai trò | Nhu cầu | Quyền MVP |
|---|---|---|
| Người báo cáo (kỹ sư/chỉ huy) | Nhập cực nhanh tại công trường | Tạo, sửa bản nháp, gửi báo cáo, tạo issue |
| Quản lý dự án/giám đốc | Biết công trường nào báo cáo thiếu/chậm/có rủi ro | Xem dashboard, phản hồi, duyệt/trả lại, xuất dữ liệu |
| Người xem ngoài (chủ đầu tư/tư vấn) | Xem báo cáo rõ ràng mà không cần học app | Xem link an toàn hoặc PDF; chưa cần tài khoản ở MVP |

Không cần tám vai trò trong phiên bản đầu.

### 5.3 Vòng lặp giá trị hằng ngày

1. Buổi sáng, kỹ sư mở **Hôm nay**; thời tiết/ngày/công trình được điền sẵn.
2. Trong ngày, bấm nút **Ghi nhận** để chụp ảnh, nói ghi chú hoặc tạo vấn đề.
3. Cuối ngày, bổ sung nhân lực theo tổ đội, công việc đã làm, thiết bị/vật tư chính, sự cố và kế hoạch ngày mai.
4. App tự sắp ảnh theo thời gian/khu vực, gợi ý tóm tắt; người dùng kiểm tra và bấm **Gửi báo cáo**.
5. PM nhận digest, thấy công trường chưa báo cáo và vấn đề cần xử lý.
6. Báo cáo được duyệt, khóa phiên bản, xuất PDF có logo và lưu để tìm lại.

### 5.4 “Aha moment”

Người dùng chụp 4–6 ảnh, nói vài câu, nhập tổ đội và nhận một bản PDF đẹp, có cấu trúc trong dưới 5 phút. Nếu khoảnh khắc này không thuyết phục trong buổi demo đầu tiên, sản phẩm chưa đạt.

---

## 6. Phạm vi MVP bắt buộc

### 6.1 Ứng dụng hiện trường

1. Đăng nhập bằng số điện thoại/email; mời vào công trình bằng link hoặc QR.
2. Màn hình **Hôm nay** với một hành động chính: “Ghi nhận hiện trường”.
3. Chụp nhiều ảnh/video ngắn; tự lưu ngày giờ; GPS là tùy chọn và phải xin phép rõ ràng.
4. Ghi chú bằng gõ hoặc voice-to-text tiếng Việt; luôn cho phép sửa trước khi lưu.
5. Nhật ký gồm:
   - thời tiết;
   - tổ đội và số lượng nhân công;
   - công việc thực hiện và khu vực;
   - thiết bị/vật tư chính đã dùng hoặc giao nhận (chỉ ghi nhận, chưa quản lý kho);
   - ảnh hiện trường;
   - an toàn/sự cố/chậm trễ;
   - yêu cầu hỗ trợ;
   - kế hoạch ngày mai.
6. Tạo **Vấn đề cần xử lý** từ một ảnh: người phụ trách, hạn xử lý, mức độ, trạng thái.
7. Nháp tự động; hàng đợi offline; đồng bộ lại khi có mạng.
8. Xem trước báo cáo trước khi gửi.

### 6.2 Dashboard quản lý

1. Danh sách công trường theo trạng thái: đã gửi, chưa gửi, gửi muộn, có vấn đề đỏ.
2. Timeline báo cáo theo ngày.
3. Duyệt hoặc trả lại kèm nhận xét.
4. Bộ lọc theo công trình, ngày, người báo cáo và trạng thái.
5. Xuất PDF có logo; tải ZIP ảnh; xuất Excel/CSV danh sách báo cáo.
6. Link chia sẻ có thời hạn, có thể thu hồi; không để public URL vĩnh viễn.
7. Nhắc báo cáo qua email/in-app; Zalo OA là thử nghiệm sau khi xác minh chính sách và hiệu quả.

### 6.3 Tính toàn vẹn hồ sơ

- mọi ảnh giữ timestamp máy chủ và thông tin người tải lên;
- báo cáo sau khi duyệt bị khóa; sửa phải tạo phiên bản mới;
- audit trail: ai tạo, gửi, trả lại, duyệt, xuất và chia sẻ;
- lưu múi giờ Việt Nam và hiển thị DD/MM/YYYY;
- hash file/PDF có thể bổ sung để phát hiện thay đổi;
- chữ ký điện tử có giá trị pháp lý **không** nằm trong MVP nếu chưa tích hợp nhà cung cấp và chưa rà soát quy định.

---

## 7. Những thứ cố ý không làm

Trong MVP không xây:

- Gantt, critical path, WBS không giới hạn;
- BOQ, dự toán, kế toán, thanh toán và công nợ;
- quản lý kho/vật tư đầy đủ;
- document management/CAD/DWG/version control tổng quát;
- HRM, bảng tin, Reels, chấm công GPS/Wi-Fi;
- SSO doanh nghiệp, on-premise, custom workflow engine;
- chatbot AI trả lời toàn bộ dự án;
- dashboard portfolio phức tạp;
- native Windows/macOS.

Quy tắc: một tính năng chỉ vào MVP nếu giúp **ghi nhận nhanh hơn**, **báo cáo đáng tin hơn** hoặc **quản lý phản ứng sớm hơn**.

---

## 8. Thiết kế trải nghiệm

### 8.1 Mobile-first cho công trường

- nút lớn, tương phản cao, thao tác bằng một tay;
- tối đa bốn tab: **Hôm nay – Vấn đề – Báo cáo – Tôi**;
- nút camera nổi là hành động rõ nhất;
- dùng ngôn ngữ công trường, tránh thuật ngữ phần mềm như entity, workflow, WBS;
- biểu mẫu chia thành các thẻ ngắn; hiển thị phần trăm hoàn thành báo cáo;
- chọn tổ đội từ danh sách hôm qua thay vì nhập lại;
- sao chép nhật ký hôm trước nhưng bắt buộc xác nhận từng phần nhạy cảm;
- ảnh nén nền, upload tiếp tục khi mạng trở lại;
- trạng thái đồng bộ luôn nhìn thấy: “Đã lưu trên máy / Đang đồng bộ / Đã đồng bộ”.

### 8.2 Desktop cho quản lý

- trang đầu trả lời ba câu: công trường nào chưa báo cáo, công trường nào có rủi ro, ai đang chờ phản hồi;
- không dùng dashboard đầy biểu đồ trang trí;
- mở một báo cáo trong một click;
- digest sáng/chiều ngắn, chỉ đẩy ngoại lệ thay vì spam mọi hoạt động.

### 8.3 Chuẩn thẩm mỹ

- phong cách sạch, chắc, chuyên nghiệp; nền sáng, màu than + cam an toàn làm accent;
- typography tiếng Việt rõ trên màn hình rẻ và ngoài trời;
- card ảnh lớn, caption ngắn, badge vị trí/trạng thái;
- skeleton loading, empty state có hướng dẫn, lỗi có cách xử lý;
- PDF cũng là “giao diện sản phẩm” và phải đẹp khi in A4.

---

## 9. Mô hình dữ liệu tối thiểu

- `Organization`
- `Project`
- `ProjectMember`
- `Crew`
- `DailyReport`
- `WorkActivity`
- `LaborEntry`
- `EquipmentMaterialEntry`
- `Media`
- `Issue`
- `ReviewAction`
- `ReportVersion`
- `AuditEvent`
- `ShareLink`

Trạng thái báo cáo: `Draft → Submitted → Returned hoặc Approved → Locked`.

Trạng thái issue: `Open → In progress → Waiting verification → Closed`.

---

## 10. Kiến trúc sản phẩm đề xuất

### 10.1 Giả định đội ngũ nhỏ

- Frontend PWA responsive;
- API backend dạng modular monolith, chưa dùng microservices;
- PostgreSQL cho dữ liệu nghiệp vụ;
- object storage tương thích S3 cho ảnh/PDF;
- job queue cho nén ảnh, tạo PDF và gửi thông báo;
- local cache/IndexedDB cho nháp và offline queue;
- dịch vụ monitoring, backup hằng ngày, error tracking;
- multi-tenant isolation ở mọi truy vấn và test bắt buộc chống rò dữ liệu chéo tổ chức.

Công nghệ cụ thể nên theo năng lực đội hiện có; không chọn stack chỉ để chạy theo xu hướng.

### 10.2 Yêu cầu phi chức năng thực tế cho MVP

- mở màn hình Hôm nay dưới 2,5 giây trên 4G phổ thông sau lần tải đầu;
- không mất dữ liệu khi app bị đóng giữa lúc nhập;
- upload ảnh có retry và resume;
- PDF tạo dưới 30 giây cho báo cáo thông thường;
- phân quyền server-side, URL file có thời hạn;
- backup và kiểm thử khôi phục;
- nhật ký audit không sửa từ UI;
- consent rõ cho GPS/camera/microphone.

---

## 11. Lộ trình thực hiện theo cổng kiểm chứng

### Giai đoạn 0 — Discovery, 2 tuần

**Không code production.**

- phỏng vấn 15–20 người thuộc ít nhất 8 doanh nghiệp;
- quan sát trực tiếp 5 ca kết thúc ngày tại công trường;
- thu thập 20 báo cáo thật đã ẩn dữ liệu nhạy cảm;
- đo thời gian từ chụp ảnh đến bản báo cáo cuối;
- xác định ai yêu cầu báo cáo, ai làm, ai duyệt, ai trả tiền;
- dựng prototype clickable và test năm tác vụ chính;
- xin ít nhất 3 thư đồng ý pilot, trong đó có điều kiện trả phí nếu đạt KPI.

**Cổng đi tiếp:** ít nhất 10/15 người mô tả cùng một pain lặp lại hằng tuần; ít nhất 3 doanh nghiệp cho dữ liệu/pilot; người mua xác nhận một ngân sách cụ thể hoặc chấp nhận mức giá thử nghiệm.

### Giai đoạn 1 — Concierge pilot, 2 tuần

- chưa cần đủ app;
- dùng form/prototype để kỹ sư gửi dữ liệu;
- đội sáng lập tự tạo PDF và digest phía sau;
- kiểm tra xem PM có đọc, phản hồi và dùng báo cáo để điều hành hay không;
- điều chỉnh template theo từng phân khúc nhưng tìm phần chung tối thiểu.

**Cổng đi tiếp:** ít nhất 70% ngày công có báo cáo; PM mở digest ít nhất 3 ngày/tuần; ít nhất 2/5 pilot đồng ý trả tiền.

### Giai đoạn 2 — MVP production, 6–8 tuần

- mobile capture + offline draft;
- report workflow;
- dashboard ngoại lệ;
- PDF/link chia sẻ;
- issue từ ảnh;
- audit và export;
- instrumentation analytics.

### Giai đoạn 3 — Paid beta, 4–6 tuần

- 5–10 doanh nghiệp, tối đa 30 công trường;
- onboarding trực tiếp;
- sửa UX, hiệu năng camera, đồng bộ và mẫu báo cáo;
- không nhận custom feature nếu chỉ một khách hàng cần.

### Giai đoạn 4 — Mở rộng có điều kiện

Thứ tự hợp lý:

1. checklist an toàn/chất lượng và biên bản;
2. punch list/nghiệm thu từ issue + ảnh before/after;
3. ghi nhận giao nhận vật tư và đối soát chứng từ;
4. liên kết tiến độ mức hạng mục đơn giản;
5. API/export sang phần mềm quản lý tổng thể.

Không quay lại kế hoạch sáu module cho đến khi có retention và doanh thu lặp lại.

---

## 12. Mô hình giá cần kiểm chứng

Không dùng lại giá 150.000–250.000 đồng/user/tháng ngay từ đầu. Mô hình giả thuyết:

### Pilot

- 1 công trường, 30 ngày: miễn phí hoặc phí cam kết nhỏ;
- đổi lại khách hàng cho phép đo quy trình, phỏng vấn và dùng dữ liệu ẩn danh để cải tiến;
- không kéo dài miễn phí quá một chu kỳ pilot.

### Founder plan — giả thuyết A/B

- **490.000–790.000 đồng/công trường hoạt động/tháng**;
- không giới hạn người xem và cộng tác viên nhập liệu hợp lý;
- gồm báo cáo ngày, ảnh, PDF, issue, dashboard và lưu trữ theo hạn mức.

### Company plan — sau khi có tín hiệu

- khoảng **2,5–4,9 triệu đồng/doanh nghiệp/tháng** cho 5–10 công trường;
- onboarding, branding PDF, phân quyền nâng cao và export;
- dung lượng bổ sung tính riêng.

Giá cuối cùng phải dựa vào: thời gian tiết kiệm, số người tham gia, số công trường, giá trị hồ sơ và ngân sách của người mua. Câu hỏi đúng không phải “anh thấy giá này cao không?” mà là “hiện nay quy trình này làm mất bao nhiêu giờ, ai chịu chi phí và một sự cố thiếu hồ sơ tốn bao nhiêu?”.

---

## 13. Go-to-market đầu tiên

### 13.1 Beachhead

Chọn **một** nhóm trong 90 ngày đầu:

- nhà thầu hoàn thiện/nội thất có 3–15 công trường; hoặc
- nhà thầu dân dụng quy mô vừa; hoặc
- nhà thầu MEP phải bàn giao nhiều ảnh/biên bản.

Khuyến nghị bắt đầu với nhà thầu hoàn thiện/dân dụng tại một địa bàn mà đội sáng lập có thể đến công trường mỗi tuần. Khả năng quan sát và hỗ trợ quan trọng hơn TAM trên slide.

### 13.2 Thông điệp bán hàng

Không nói: “Nền tảng quản lý dự án toàn diện tích hợp AI”.

Nói:

> “Kỹ sư chụp ảnh và nói vài câu tại công trường. Cuối ngày công ty có báo cáo PDF đúng mẫu, biết ngay công trình nào vướng và không phải tổng hợp lại từ nhóm chat.”

### 13.3 Kênh

- founder-led sales qua quan hệ nhà thầu, tư vấn giám sát, kiến trúc sư;
- demo bằng dữ liệu chính công trường của khách;
- workshop nhỏ “chuẩn hóa báo cáo ngày trong 30 phút”;
- template nhật ký miễn phí để thu lead;
- referral từ chỉ huy trưởng/PM sang doanh nghiệp khác;
- case study đo trước/sau, không chỉ testimonial cảm tính.

### 13.4 Onboarding 30 phút

1. Tạo công trình và logo.
2. Chọn mẫu báo cáo.
3. Mời một kỹ sư bằng QR.
4. Chụp ba ảnh và nói một ghi chú.
5. Tạo báo cáo đầu tiên.
6. PM nhận PDF/link.

Nếu onboarding cần nhiều hơn một buổi, phạm vi hoặc UX đang quá phức tạp.

---

## 14. Chỉ số sản phẩm

### North Star

**Số báo cáo ngày đã gửi đúng hạn trên mỗi công trường hoạt động mỗi tuần.**

### Activation

- tạo công trình;
- mời người báo cáo;
- gửi báo cáo đầu tiên trong 24 giờ;
- PM mở hoặc phản hồi báo cáo.

### KPI beta đề xuất

- ≥70% ngày thi công có báo cáo trong tuần thứ nhất;
- ≥85% vào tuần thứ tư;
- thời gian trung vị tạo báo cáo ≤5 phút;
- ≥60% báo cáo có ít nhất 3 ảnh có caption/ngữ cảnh;
- ≥50% issue quan trọng được gán người phụ trách trong ngày;
- retention công trường tuần 4 ≥60%;
- ít nhất 40% doanh nghiệp pilot chuyển trả phí;
- số ticket “mất nháp/không upload được ảnh” gần bằng 0.

### Chỉ số chống vanity

Không lấy số tài khoản, số ảnh upload hoặc lượt mở app làm thành công nếu báo cáo không được hoàn thành, quản lý không đọc và doanh nghiệp không trả tiền.

---

## 15. Rủi ro và cách giảm

| Rủi ro | Dấu hiệu | Cách giảm |
|---|---|---|
| Kỹ sư vẫn chỉ gửi nhóm chat | Báo cáo được làm hộ vào cuối tuần | Capture cực nhanh, voice, offline; digest/link có thể chia sẻ lại vào kênh cũ |
| Báo cáo được dùng nhưng không ai trả tiền | Retention nhập liệu có nhưng pilot từ chối gói trả phí | Đo riêng issue closure; chuyển beachhead sang QA/QC–hoàn thiện–bàn giao thay vì thêm module |
| Biểu mẫu mỗi khách một kiểu | Yêu cầu custom tăng liên tục | 80% template chuẩn + trường tùy chỉnh giới hạn; không làm workflow engine |
| PM không đọc | Nhiều báo cáo nhưng không có phản hồi | Dashboard ngoại lệ, digest ngắn, issue cần hành động |
| Ảnh thiếu ngữ cảnh | Kho ảnh lớn nhưng không tra cứu được | Bắt buộc chọn khu vực/hạng mục bằng thao tác nhanh, gợi ý caption |
| Khẳng định pháp lý quá sớm | Khách hỏi giá trị chữ ký/hồ sơ | Rà soát NĐ 207/2026 và quy định liên quan; wording “hỗ trợ lập/lưu hồ sơ” trước khi được xác nhận |
| Mạng yếu | Nháp mất hoặc upload thất bại | Offline-first, queue, retry, trạng thái đồng bộ rõ |
| Scope creep quay lại | Roadmap đầy Gantt/ERP/HR | Mọi yêu cầu phải gắn North Star và được ít nhất 3 khách hàng trả phí yêu cầu |
| Khách lớn kéo đội đi custom | Một hợp đồng chi phối sản phẩm | Giới hạn dịch vụ, tách phí triển khai, ưu tiên repeatable product |

---

## 16. Kịch bản phỏng vấn discovery

Không giới thiệu giải pháp trong 20 phút đầu.

1. Hãy kể lại ngày làm việc gần nhất ở công trường từ sáng đến lúc gửi báo cáo.
2. Ai yêu cầu báo cáo? Mẫu ở đâu? Hạn gửi lúc nào?
3. Cho xem báo cáo gần nhất và các tin nhắn/ảnh dùng để tạo nó.
4. Phần nào phải nhập lại? Mất bao lâu? Ai thường làm muộn?
5. Khi thiếu ảnh hoặc thông tin, điều gì xảy ra?
6. Lần gần nhất có tranh cãi về tiến độ/khối lượng/sự cố, mọi người tìm bằng chứng thế nào?
7. Báo cáo được ai đọc và họ ra quyết định gì từ đó?
8. Công ty đã thử phần mềm nào? Vì sao bỏ hoặc còn dùng?
9. Ai phê duyệt mua? Ngân sách thuộc bộ phận nào?
10. Nếu quy trình này biến mất ngày mai, công ty có bỏ tiền để lấy lại không? Vì sao?
11. Có thể cho đội sáng lập quan sát một ca làm báo cáo thật không?
12. Nếu pilot đạt [KPI cụ thể], công ty có ký gói [mức giá] không?

Ghi lại hành vi và bằng chứng, không chỉ ý kiến “có vẻ hay”.

---

## 17. Quyết định đề xuất

### Nên làm ngay

1. Đổi định vị từ **ConstructOS — quản lý mọi thứ** sang **ConstructOS Field — chốt báo cáo ngày công trường trong 5 phút**.
2. Dừng phát triển các module portal nội bộ, Gantt, thanh toán và document management tổng quát.
3. Thực hiện discovery 2 tuần trước khi viết production code.
4. Thiết kế prototype mobile và một mẫu PDF thật đẹp.
5. Tìm ba công trường pilot có dữ liệu thật và người mua cam kết điều kiện trả phí.
6. Rà soát Nghị định 207/2026/NĐ-CP và các quy định/biểu mẫu liên quan với chuyên gia trước khi dùng thông điệp “đúng chuẩn pháp lý”.

### Không nên làm

- viết lại ngay báo giá 30/100 user;
- hứa triển khai một tháng cho một bộ ERP xây dựng;
- dùng AI, blockchain hoặc BIM như điểm bán khi workflow cơ bản chưa tốt;
- lấy một khách enterprise làm đại diện cho toàn thị trường;
- gọi pilot miễn phí là validation nếu khách không cam kết thời gian, dữ liệu và điều kiện mua.

---

## 18. Một câu mô tả định vị sản phẩm

> **ConstructOS Field giúp nhà thầu biến ảnh và ghi chú tại công trường thành báo cáo ngày có cấu trúc trong dưới 5 phút, để quản lý nắm vướng mắc ngay và doanh nghiệp luôn có hồ sơ truy vết.**
