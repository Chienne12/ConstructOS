# Design Document

## Overview

ConstructOS là nền tảng web đa tenant phục vụ quản lý dự án và công việc xây dựng cho khách hàng DHH. Tài liệu thiết kế này đặc tả kiến trúc, thành phần, mô hình dữ liệu và các thuộc tính đúng đắn (correctness properties) cho phạm vi **MVP**: Module 1-5 (Công việc & Giao việc, Dự án & Tiến độ, Tài liệu & Lọc thông minh, Thanh toán & Nghiệm thu, Phân quyền đa bên & Multi-tenant), **Module 7 (Costing_Module — Hạch toán & Chi phí dự án)** và **Module 8 (Receivables_Module — Công nợ & Hóa đơn)**, cùng hệ thống Thông báo và Nhắc việc (FR-04).

> **Làm rõ phạm vi tài chính:** Module 7 là **kế toán quản trị chi phí ở mức quản lý** (dự toán vs thực tế, ghi nhận doanh thu, báo cáo lãi/lỗ và dòng tiền) — **KHÔNG** phải kế toán kép (double-entry bookkeeping), **KHÔNG** phải kế toán thuế/luật định Việt Nam. Module 8 quản lý **công nợ phải thu (AR), công nợ phải trả (AP) và hóa đơn VAT**. Mọi giá trị tiền của hai module này biểu diễn bằng **VND dưới dạng số nguyên** (không phần thập phân), hiển thị DD/MM/YYYY và xử lý thời gian theo UTC+7.

Cổng nội bộ NexusWork (Module 6 — Requirements 14-17) được xếp vào **Phase 2** và nằm ngoài phạm vi thiết kế MVP này. Thiết kế chừa sẵn các điểm mở rộng (extension points) để bổ sung NexusWork về sau mà không phá vỡ kiến trúc lõi.

### Mục tiêu thiết kế

- **Cô lập dữ liệu đa tenant** chặt chẽ (Requirement 2, 23).
- **Phân quyền 3 cấp** (Tổ chức → Dự án → Hạng mục WBS) với 8 vai trò (Requirement 2, 19).
- **Khả năng triển khai self-hosted/on-premise** dưới dạng gói cài đặt độc lập cho từng khách hàng (Requirement 23).
- **Hiệu năng và khả năng mở rộng ngang** (Requirement 18, 20).
- **Giao diện tiếng Việt, DD/MM/YYYY, UTC+7, responsive 13"-27"** (Requirement 21).

### Tiêu chí lựa chọn công nghệ

Theo yêu cầu (dễ sử dụng, dễ bảo trì, dễ phát triển, hiệu suất ổn định) và ràng buộc self-hosted, thiết kế ưu tiên:

1. **Một ngôn ngữ xuyên suốt (TypeScript)** cho cả frontend và backend → giảm chi phí bảo trì, chia sẻ mô hình dữ liệu và logic kiểm tra.
2. **Số lượng phụ thuộc hạ tầng tối thiểu** → đóng gói on-premise dễ dàng bằng Docker Compose.
3. **Thành phần mã nguồn mở, có thể tự lưu trữ** (PostgreSQL, Redis, MinIO) → không phụ thuộc dịch vụ đám mây độc quyền.

| Hạng mục | Lựa chọn | Lý do |
|---|---|---|
| Frontend | React + TypeScript, Vite | Hệ sinh thái lớn cho Kanban/Gantt, i18n, responsive |
| Backend | Node.js + NestJS (TypeScript) | Kiến trúc module hóa rõ ràng, DI, dễ bảo trì |
| CSDL | PostgreSQL 15+ | Recursive CTE cho WBS, Row-Level Security cho multi-tenant, full-text search, JSONB |
| Cache / Hàng đợi / Pub-Sub | Redis | Phiên đăng nhập, rate limiting, lập lịch nhắc việc, real-time |
| Hàng đợi tác vụ nền | BullMQ (trên Redis) | Lập lịch nhắc việc, daily digest, roll-up bất đồng bộ |
| Real-time | WebSocket (Socket.IO) | Thông báo/cập nhật theo thời gian thực (trung lập cơ chế) |
| Lưu trữ tệp | S3-compatible (MinIO khi self-hosted) | Tệp tài liệu lớn, on-premise, mã hóa at-rest |
| Tìm kiếm toàn văn | PostgreSQL `tsvector` | Tránh thêm Elasticsearch, đơn giản hóa gói on-premise |
| Email | SMTP của Google (Gmail) | Bắt buộc theo Requirement 13.11 |
| Đóng gói triển khai | Docker + Docker Compose | Gói cài đặt self-hosted độc lập (Requirement 23) |

> Quyết định: chọn PostgreSQL full-text search thay vì Elasticsearch để giảm tải vận hành cho mô hình self-hosted. Nếu khách hàng cần tìm kiếm quy mô rất lớn, có thể bật adapter tìm kiếm ngoài qua một interface trừu tượng (`SearchProvider`).

## Architecture

### Kiến trúc tổng thể

ConstructOS theo kiến trúc **modular monolith** (một deployable backend chia thành các module nghiệp vụ tách biệt) phía sau một API Gateway nội bộ, kèm các worker xử lý tác vụ nền. Modular monolith được chọn thay vì microservices để giảm độ phức tạp vận hành cho mô hình self-hosted, đồng thời ranh giới module rõ ràng cho phép tách thành dịch vụ riêng về sau nếu cần.

```mermaid
graph TB
    subgraph Client["Trình duyệt (React SPA - tiếng Việt, responsive)"]
        UI[Kanban / Gantt / Tài liệu / Thanh toán]
        WS[WebSocket client]
    end

    subgraph Backend["ConstructOS Backend (NestJS, modular monolith)"]
        GW[API Gateway / HTTP + WS]
        AUTH[Auth_Service]
        RBAC[RBAC_Service - middleware 3 cấp]
        TASK[Task_Module]
        PROJ[Project_Module]
        DOC[Document_Module]
        PAY[Payment_Module]
        COST[Costing_Module]
        AR[Receivables_Module]
        NOTIF[Notification_Service]
        AUDIT[Audit_Service]
    end

    subgraph Workers["Worker tác vụ nền (BullMQ)"]
        SCHED[Bộ lập lịch nhắc việc]
        DIGEST[Daily digest]
        ROLLUP[Roll-up % & Critical Path]
        MAIL[Email sender - SMTP Google]
    end

    subgraph Data["Tầng dữ liệu (per-tenant isolation)"]
        PG[(PostgreSQL + RLS)]
        REDIS[(Redis - session, queue, pubsub)]
        OBJ[(MinIO / S3 - tệp tài liệu)]
    end

    UI -->|HTTPS/TLS| GW
    WS <-->|WSS| GW
    GW --> AUTH --> RBAC
    RBAC --> TASK & PROJ & DOC & PAY & COST & AR & NOTIF
    TASK & PROJ & DOC & PAY & COST & AR --> AUDIT
    TASK & PROJ & PAY & COST & AR --> NOTIF
    PAY -->|cột mốc đã duyệt/đã thanh toán → ghi nhận doanh thu| COST
    PAY -->|nghiệm thu/hóa đơn → phát sinh công nợ| AR
    NOTIF --> REDIS
    SCHED & DIGEST & ROLLUP --> PG
    SCHED --> MAIL
    NOTIF -.pub/sub.-> WS
    TASK & PROJ & DOC & PAY & COST & AR & AUTH & AUDIT --> PG
    DOC --> OBJ
    AUTH --> REDIS
```

> **Liên kết tài chính:** Khi `Payment_Module` chuyển một `Payment_Milestone` sang trạng thái **đã duyệt/đã thanh toán**, sự kiện này được phát tới `Costing_Module` để **ghi nhận doanh thu** dự án và tới `Receivables_Module` để **phát sinh công nợ phải thu/phải trả**. Cả `Costing_Module` và `Receivables_Module` đều đọc/ghi PostgreSQL (RLS theo tenant), ghi `Audit_Service` (bất biến), và gọi `Notification_Service` để gửi cảnh báo **vượt chi phí** (over-budget) cũng như **công nợ đến hạn/quá hạn** (debt due/overdue).

### Phân cấp xử lý một yêu cầu (request pipeline)

Mọi yêu cầu đi qua một pipeline thống nhất để đảm bảo bảo mật và cô lập dữ liệu:

```mermaid
sequenceDiagram
    participant C as Client
    participant GW as API Gateway
    participant A as Auth_Service
    participant R as RBAC_Service
    participant M as Module nghiệp vụ
    participant Au as Audit_Service
    participant DB as PostgreSQL (RLS)

    C->>GW: HTTPS request + session token
    GW->>A: Xác thực phiên
    A-->>GW: Danh tính + tenant_id (hoặc 401)
    GW->>R: Kiểm tra quyền 3 cấp (Org→Project→WBS)
    R-->>GW: Cho phép / 403
    GW->>M: Chuyển yêu cầu (kèm tenant context)
    M->>DB: Truy vấn (RLS lọc theo tenant_id)
    M->>Au: Ghi nhật ký nếu thay đổi dữ liệu
    M-->>C: Phản hồi
```

### Cô lập đa tenant (Multi-tenant isolation)

- Mỗi bản ghi nghiệp vụ mang cột `tenant_id` không null.
- **PostgreSQL Row-Level Security (RLS)** được bật trên mọi bảng tenant-scoped. Mỗi kết nối thiết lập `SET app.current_tenant = <tenant_id>` và policy RLS chỉ trả về hàng khớp. Đây là lớp phòng vệ chiều sâu (defense-in-depth) bổ sung cho kiểm tra ở tầng ứng dụng.
- Mô hình self-hosted (Requirement 23): mỗi khách hàng chạy một instance độc lập (CSDL, Redis, MinIO riêng) → cô lập vật lý tuyệt đối. Mô hình nhà cung cấp dùng chung dùng RLS để cô lập logic.

### Mô hình triển khai (Requirement 23)

- Toàn bộ hệ thống đóng gói thành các container Docker, điều phối bằng một file `docker-compose.yml` duy nhất → gói cài đặt chạy độc lập trên máy chủ khách hàng.
- Cấu hình qua biến môi trường (`.env`): thông tin SMTP Google, khóa mã hóa, kết nối CSDL.
- Script khởi tạo chạy migration + seed cây thư mục/vai trò chuẩn.
- Mỗi instance self-hosted hoạt động độc lập, không phụ thuộc hạ tầng dùng chung của khách hàng khác (Requirement 23.4).

## Components and Interfaces

### Auth_Service (Requirement 1, 19)

Trách nhiệm: xác thực email/mật khẩu và Google SSO, quản lý phiên, rate limiting, nhật ký đăng nhập.

Giao diện chính:

```typescript
interface AuthService {
  // 1.1, 1.2: trả lỗi mơ hồ không tiết lộ trường sai
  login(email: string, password: string, ctx: RequestContext): Promise<Session | AuthError>;
  // 1.3: Google SSO
  loginWithGoogle(idToken: string, ctx: RequestContext): Promise<Session | AuthError>;
  // 1.6, 1.7: duy trì phiên, hết hạn sau 5 ngày không hoạt động
  validateSession(token: string): Promise<UserIdentity | null>;
  logout(token: string): Promise<void>;
}

interface RequestContext {
  ipAddress: string;
  device: string;
  timestamp: ZonedDateTime; // UTC+7
}
```

- **Rate limiting (1.4):** đếm số lần đăng nhập thất bại theo IP và theo tài khoản trong cửa sổ trượt (Redis). Khi vượt ngưỡng → làm chậm phản hồi (exponential backoff) hoặc tạm từ chối, **không khóa tài khoản**.
- **Login log (1.5):** mỗi lần đăng nhập (dù thành công/thất bại) ghi `LoginLog{timestamp(UTC+7), ip, device, outcome}`.
- **Mật khẩu (19.2):** băm bằng **bcrypt**. So sánh bằng `bcrypt.compare`.
- **Phiên (1.6, 1.7):** lưu trong Redis với TTL trượt 5 ngày; mỗi yêu cầu hợp lệ làm mới TTL. Không hoạt động 5 ngày → phiên hết hạn.

### RBAC_Service (Requirement 2, 19.5)

Trách nhiệm: cô lập tenant, giải quyết quyền 3 cấp với 8 vai trò, mời/quản lý thành viên.

```typescript
type Role = 'Super_Admin' | 'Admin' | 'Owner' | 'PM' | 'Engineer'
          | 'Subcontractor' | 'Accountant' | 'Viewer';

type Level = 'org' | 'project' | 'wbs';
type Action = 'view' | 'create' | 'update' | 'delete' | 'approve' | 'confirm_payment'
            | 'upload' | 'download';

interface RbacService {
  // 2.3: cho phép CHỈ KHI cả ba cấp đều cho phép (logic AND)
  can(user: UserIdentity, action: Action, resource: ResourceRef): boolean;
  // 2.6: mời qua email, gán vai trò khi kích hoạt
  inviteMember(email: string, role: Role, projectId: ID, inviter: UserIdentity): Promise<Invitation>;
  activateInvitation(token: string): Promise<Membership>;
  // 2.7: thêm/gỡ thành viên
  setProjectMembership(projectId: ID, userId: ID, role: Role | null): Promise<void>;
  // 2.8: liệt kê thành viên + vai trò theo dự án
  listMembers(projectId: ID): Promise<Membership[]>;
}

interface ResourceRef {
  tenantId: ID;
  projectId?: ID;
  wbsItemId?: ID;
}
```

Quy tắc giải quyết quyền (2.3, 2.5, 19.5):

1. **Cấp Tổ chức:** người dùng phải thuộc cùng `tenantId` của tài nguyên (nếu không → từ chối ngay, cô lập tenant 2.1).
2. **Cấp Dự án:** vai trò của người dùng tại dự án phải cho phép `action`.
3. **Cấp Hạng mục WBS:** với Subcontractor, chỉ cho phép nếu `wbsItemId` (hoặc tổ tiên của nó) nằm trong tập hạng mục được giao (2.5).
4. Quyết định cuối = **AND** của ba cấp. Thiếu bất kỳ cấp nào → từ chối (2.9).

Ma trận quyền (rút gọn — đầy đủ trong cấu hình `permission-matrix.ts`):

| Hành động \ Vai trò | Super_Admin | Admin | Owner | PM | Engineer | Subcontractor | Accountant | Viewer |
|---|---|---|---|---|---|---|---|---|
| Xem | ✓ (mọi tenant) | ✓ | ✓ | ✓ | ✓ | chỉ WBS được giao | ✓ | ✓ |
| Tạo/sửa dự án | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Tạo/sửa công việc | ✓ | ✓ | ✓ | ✓ | ✓ | chỉ WBS được giao | ✗ | ✗ |
| Phê duyệt nghiệm thu | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Xác nhận thanh toán | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ |

`Super_Admin` là vai trò duy nhất xuyên tenant.

### Task_Module (Requirement 3, 4)

```typescript
interface TaskModule {
  createTask(input: TaskInput, user: UserIdentity): Promise<Task | ValidationError>; // 3.1-3.5
  addComment(taskId: ID, body: string, user: UserIdentity): Promise<Comment>;        // 3.6
  moveTask(taskId: ID, toStatus: TaskStatus, user: UserIdentity): Promise<Task>;     // 4.2
  getKanbanForUser(user: UserIdentity, filter?: TaskFilter): Promise<KanbanBoard>;   // 4.1,4.3,4.4,4.5
}
```

- **Validation (3.3, 3.4):** thiếu tiêu đề → từ chối; `dueDate < startDate` → từ chối (so sánh theo UTC+7, hạn chót gồm ngày + giờ).
- **Priority (3.2):** giới hạn enum `{Quan trọng & Khẩn cấp, Quan trọng, Bình thường, Thấp}`.
- **Giao việc (3.5):** sau khi tạo có assignee → gọi `Notification_Service` gửi real-time.
- **Kanban (4.1):** cột cố định thứ tự `To-do → In Progress → Review → Done`. Bảng theo người dùng (4.3) chỉ chứa công việc người dùng là assignee/watcher/người giao.
- **Lọc (4.4, 4.5):** các tiêu chí lọc kết hợp bằng **AND**. Tập tiêu chí: đến hạn hôm nay, quá hạn, sắp đến hạn ≤ 3 ngày, mức ưu tiên, dự án, người giao việc, trạng thái.
- **Activity log (3.7, 4.2):** mọi thay đổi ghi `ActivityLog{action, actor, timestamp(UTC+7)}`.

### Project_Module (Requirement 5, 6, 7)

```typescript
interface ProjectModule {
  createProject(input: ProjectInput, user: UserIdentity): Promise<Project | ValidationError>; // 5.1,5.4
  addWbsNode(parentId: ID, node: WbsInput, user: UserIdentity): Promise<WbsNode>;              // 5.3
  assignToSubcontractor(wbsId: ID, subId: ID, user: UserIdentity): Promise<void>;              // 5.5
  addDependency(fromId: ID, toId: ID, type: DepType, lag: Duration): Promise<Dep | CycleError>;// 6.2,6.5
  computeCriticalPath(projectId: ID): Promise<CriticalPathResult>;                             // 6.3
  rollupCompletion(wbsId: ID): Promise<void>;                                                  // 7.1
  getGantt(projectId: ID): Promise<GanttView>;                                                 // 6.1,6.4
  getDashboard(scope: 'project'|'portfolio'|'subcontractors', user: UserIdentity): Promise<Dashboard>; // 7.2-7.4
}

type DepType = 'FS' | 'SS' | 'FF';
```

- **WBS (5.3):** cây phân cấp không giới hạn độ sâu (Dự án → Giai đoạn → Hạng mục → Công việc). Dùng **closure table** để truy vấn tổ tiên/hậu duệ hiệu quả và roll-up.
- **Validation (5.4):** `endDate < startDate` → từ chối.
- **Dependencies (6.2):** hỗ trợ FS/SS/FF kèm lag/lead.
- **Cycle detection (6.5):** trước khi thêm phụ thuộc, kiểm tra đồ thị có chu trình → nếu có thì từ chối.
- **Critical Path (6.3):** thuật toán CPM (forward/backward pass) tính lại khi thời gian/phụ thuộc đổi; làm nổi bật trên Gantt.
- **Màu trạng thái (6.4):** xanh (đúng tiến độ), vàng (rủi ro), đỏ (trễ) — suy ra từ so sánh tiến độ thực tế vs kế hoạch.
- **Roll-up % (7.1):** % hoàn thành của con tổng hợp lên cha (trung bình có trọng số) và lên dự án; chạy đệ quy lên gốc.

### Document_Module (Requirement 8, 9, 10)

```typescript
interface DocumentModule {
  upload(folderId: ID, file: FileUpload, user: UserIdentity): Promise<Document | UploadError>; // 8.1-8.4,9.1
  replace(documentId: ID, file: FileUpload, user: UserIdentity): Promise<DocumentVersion>;     // 9.2,9.3
  initStandardTree(projectId: ID): Promise<FolderTree>;                                         // 8.5
  setFolderPermission(folderId: ID, role: Role, perms: FolderPerm[]): Promise<void>;            // 8.8
  filter(criteria: DocFilter): Promise<Document[]>;                                             // 10.1,10.2
  saveFilter(name: string, criteria: DocFilter, user: UserIdentity): Promise<SavedFilter>;      // 10.3
  search(query: string): Promise<SearchResult[]>;                                               // 10.4
  getViewer(documentId: ID, user: UserIdentity): Promise<ViewerPayload>;                        // 10.5,10.6
}

type FolderPerm = 'view' | 'download' | 'upload' | 'delete';
```

- **Định dạng (8.1, 8.2):** chấp nhận `PDF, DWG, DXF, DOCX, XLSX, JPG, PNG, MP4`; ngoài danh sách → từ chối.
- **Giới hạn dung lượng (8.3, 8.4):** tệp tài liệu (PDF/DWG/DXF/DOCX/XLSX/JPG/PNG) ≤ 100 MB; video MP4 ≤ 500 MB; vượt → từ chối.
- **Cây thư mục chuẩn (8.5):** khi tạo dự án khởi tạo: Pháp lý; Bản vẽ (Kiến trúc, Kết cấu, MEP); Nhật ký thi công; Nghiệm thu; Hợp đồng thầu phụ.
- **Versioning (9.1-9.4):** tải mới → v1; thay thế → v(n+1), giữ bản cũ; `Published_Document` không sửa được, chỉ thay bằng phiên bản mới (9.3).
- **Lọc/tìm kiếm (10.1-10.4):** tiêu chí AND; saved filter; tìm toàn văn trên tên/mô tả/thẻ + highlight (PostgreSQL `tsvector` + `ts_headline`).
- **Xem trực tuyến (10.5, 10.6):** PDF/ảnh/DOCX/XLSX và DWG/DXF với zoom/xoay.

### Payment_Module (Requirement 11, 12)

```typescript
interface PaymentModule {
  createMilestone(input: MilestoneInput, user: UserIdentity): Promise<PaymentMilestone>; // 11.1,11.2
  onCompletionChanged(wbsId: ID, percent: number): Promise<void>;                        // 11.3
  createAcceptanceRequest(milestoneId: ID, dossier: Dossier, user: UserIdentity): Promise<AcceptanceRequest>; // 12.1,12.2
  approve(requestId: ID, user: UserIdentity): Promise<PaymentMilestone | PermissionError>;// 12.3,12.6
  confirmPayment(milestoneId: ID, user: UserIdentity): Promise<PaymentMilestone | PermissionError>; // 12.4,12.6
  getOverview(projectId: ID): Promise<PaymentOverview>;                                   // 11.4,11.5
}
```

- **Máy trạng thái cột mốc (11.2, 11.3, 12.3, 12.4):**
  `chưa đến hạn → đủ điều kiện → đã yêu cầu → đã duyệt → đã thanh toán`.
- Khi % hoàn thành hạng mục ≥ điều kiện tối thiểu → chuyển sang `đủ điều kiện` (11.3).
- PM/Subcontractor tạo yêu cầu nghiệm thu (12.1) + tải Acceptance_Dossier (12.2) → `đã yêu cầu`.
- PM phê duyệt → `đã duyệt` (12.3); Owner/Accountant xác nhận → `đã thanh toán` (12.4).
- **Kiểm soát quyền (12.6):** phê duyệt/xác nhận vượt vai trò → từ chối.
- **Lịch sử (12.5):** mọi chuyển trạng thái ghi `{action, actor, timestamp(UTC+7)}`.
- **Cảnh báo đến hạn/quá hạn (11.6):** gọi Notification_Service.

### Costing_Module (Requirement 24)

Trách nhiệm: lập dự toán (Budget) theo hạng mục WBS và khoản mục chi phí, ghi nhận chi phí thực tế (Cost_Entry), ghi nhận doanh thu theo cột mốc nghiệm thu, tính chênh lệch dự toán-thực tế, cảnh báo vượt chi phí, báo cáo lãi/lỗ và dòng tiền. **Kế toán quản trị ở mức quản lý — không phải kế toán kép/luật định.** Mọi giá trị tiền là **số nguyên VND**.

```typescript
type CostCategory = 'vật tư' | 'nhân công' | 'máy thi công' | 'thầu phụ' | 'chi phí chung';

interface CostingModule {
  // 24.1: lập dự toán theo (WBS, Cost_Category); Budget là số nguyên không âm VND (0..999_999_999_999)
  setBudget(input: BudgetInput, user: UserIdentity): Promise<Budget | PermissionError | ValidationError>;
  // 24.2, 24.10: tạo phiếu chi; validation: VND nguyên dương (1..999_999_999_999), bắt buộc WBS + Cost_Category, ≤10 chứng từ
  createCostEntry(input: CostEntryInput, user: UserIdentity): Promise<CostEntry | PermissionError | ValidationError>;
  // 24.3: ghi nhận doanh thu khi cột mốc "đã duyệt"/"đã thanh toán"
  onMilestoneRecognized(milestoneId: ID, acceptanceValueVnd: number): Promise<RevenueEntry>;
  // 24.4: tính lại chênh lệch budget-vs-actual (tuyệt đối VND + %) cho từng WBS và toàn dự án (≤ 5s)
  computeVariance(projectId: ID, user: UserIdentity): Promise<VarianceReport | PermissionError>;
  // 24.5, 24.11: cấu hình ngưỡng vượt chi phí (% của Budget, 0..100, mặc định 0%)
  setOverBudgetThreshold(wbsItemId: ID, thresholdPercent: number, user: UserIdentity): Promise<void>;
  // 24.6: báo cáo lãi/lỗ (= doanh thu − chi phí) và dòng tiền (thu/chi), ≤ 10s
  getProfitAndLoss(projectId: ID, user: UserIdentity): Promise<PnLReport | PermissionError>;
  getCashFlow(projectId: ID, user: UserIdentity): Promise<CashFlowReport | PermissionError>;
}

interface BudgetInput { tenantId: ID; projectId: ID; wbsItemId: ID; category: CostCategory; amountVnd: number; }
interface CostEntryInput {
  tenantId: ID; projectId: ID; wbsItemId: ID; category: CostCategory;
  amountVnd: number; attachments?: AttachmentRef[]; // tối đa 10
}
```

- **Gating quyền tài chính (24.8):** vai trò **Subcontractor bị từ chối** mọi yêu cầu xem dữ liệu tài chính dự án — không trả về bất kỳ giá trị tài chính nào, hiển thị thông báo từ chối, giữ nguyên dữ liệu. Quyết định quyền tài chính tái sử dụng `RbacService.can` (nhất quán Requirement 2).
- **Validation Cost_Entry (24.2, 24.10):** từ chối nếu `amountVnd ≤ 0`, thiếu `wbsItemId`, hoặc thiếu `category`; nêu rõ trường không hợp lệ; không lưu bản ghi.
- **Ghi nhận doanh thu (24.3):** doanh thu dự án = tổng giá trị nghiệm thu của các cột mốc ở trạng thái `đã duyệt`/`đã thanh toán`.
- **Variance (24.4):** `variance = budget − actual` cho từng node WBS và toàn dự án; trả cả giá trị tuyệt đối VND và phần trăm.
- **Cảnh báo vượt chi phí (24.5, 24.11):** khi chi phí thực tế của một WBS vượt `Budget × (1 + threshold%)` → gọi Notification_Service (≤ 60s). Ngưỡng mặc định **0%** khi chưa cấu hình.
- **Audit bất biến (24.9):** mọi thay đổi Budget/Cost_Entry ghi Audit_Service (append-only) theo Requirement 22.
- **VND số nguyên (24.7):** mọi giá trị tiền lưu và hiển thị dạng số nguyên VND.

### Receivables_Module (Requirement 25)

Trách nhiệm: tạo hóa đơn VAT, quản lý công nợ phải thu (AR) với Owner và công nợ phải trả (AP) với nhà thầu phụ/nhà cung cấp, sổ công nợ theo đối tác (Partner_Ledger), ghi nhận thu/chi, phân nhóm tuổi nợ (Aging), cảnh báo đến hạn/quá hạn, báo cáo công nợ tổng hợp. Mọi giá trị tiền là **số nguyên VND** (làm tròn tới đơn vị đồng).

```typescript
type VatRate = 0 | 5 | 8 | 10; // phần trăm
type AgingBucket = 'chưa đến hạn' | '1-30' | '31-60' | '61-90' | '>90';

interface ReceivablesModule {
  // 25.1, 25.13: tạo hóa đơn VAT; vatRate ∈ {0,5,8,10}; vatAmount làm tròn VND; grossTotal = Σ line + vatAmount (1..999_999_999_999); bắt buộc projectId
  createInvoice(input: InvoiceInput, user: UserIdentity): Promise<Invoice | PermissionError | ValidationError>;
  // 25.2: phát sinh phải thu (từ cột mốc nghiệm thu/hóa đơn gửi Owner); balance ≥ 0
  generateReceivable(input: ReceivableInput, user: UserIdentity): Promise<Receivable>;
  // 25.3: phát sinh phải trả (với Subcontractor/nhà cung cấp); balance ≥ 0
  generatePayable(input: PayableInput, user: UserIdentity): Promise<Payable>;
  // 25.5, 25.14: ghi nhận thu/chi; hợp lệ khi amount > 0 và ≤ số dư còn lại; ≤ 5s
  recordReceipt(invoiceId: ID, amountVnd: number, user: UserIdentity): Promise<LedgerEntry | ValidationError>;
  recordPayment(invoiceId: ID, amountVnd: number, user: UserIdentity): Promise<LedgerEntry | ValidationError>;
  // 25.6: phân nhóm tuổi nợ căn theo ngày hiện tại UTC+7; mỗi khoản nợ thuộc đúng một nhóm
  computeAging(partnerId: ID, asOf: ZonedDateTime): Promise<Record<AgingBucket, Money[]>>;
  // 25.8: báo cáo công nợ tổng hợp theo đối tác và theo dự án (≤ 5s)
  getDebtReport(scope: { partnerId?: ID; projectId?: ID }, user: UserIdentity): Promise<DebtReport | PermissionError>;
  // 25.4, 25.10: sổ công nợ theo đối tác (đầu kỳ/phát sinh/cuối kỳ)
  getPartnerLedger(partnerId: ID, period: Period, user: UserIdentity): Promise<PartnerLedger | PermissionError>;
}

interface InvoiceInput {
  tenantId: ID; projectId: ID; partnerId: ID;
  lineItems: InvoiceLineItem[]; vatRate: VatRate;
  milestoneId?: ID; subcontractorId?: ID;
}
```

- **Tính hóa đơn (25.1, 25.9, 25.13):** `vatAmount = round(Σ lineItems.amount × vatRate/100)` (làm tròn tới đồng); `grossTotal = Σ lineItems.amount + vatAmount`; từ chối nếu thiếu `projectId`, `vatRate ∉ {0,5,8,10}`, hoặc `grossTotal` ngoài khoảng `1..999_999_999_999`.
- **Số dư không âm (25.2, 25.3):** số phải thu = giá trị nghiệm thu/hóa đơn − đã thu; số phải trả = giá trị − đã trả; cả hai luôn `≥ 0`.
- **Sổ công nợ (25.4, 25.10):** Partner_Ledger giữ bất biến `số dư cuối kỳ = số dư đầu kỳ + phát sinh tăng − phát sinh giảm`.
- **Thu/chi có ràng buộc (25.5, 25.14):** chỉ chấp nhận khi `0 < amount ≤ số dư còn lại`; ngược lại từ chối, giữ nguyên số dư, hiển thị lỗi.
- **Tuổi nợ (25.6):** căn theo ngày hiện tại UTC+7, phân đúng một nhóm trong `{chưa đến hạn, 1-30, 31-60, 61-90, >90}`.
- **Cảnh báo (25.7):** mỗi lần chuyển trạng thái đến hạn/quá hạn → đúng một cảnh báo qua Notification_Service (≤ 24h).
- **Cô lập theo vai trò (25.11):** Subcontractor chỉ xem được công nợ phải trả của **chính mình**, không thấy công nợ đối tác khác (nhất quán Requirement 2).
- **Audit bất biến (25.12):** mọi thay đổi Invoice/Receivable/Payable/Partner_Ledger ghi Audit_Service theo Requirement 22.

### Notification_Service (Requirement 13)

```typescript
interface NotificationService {
  scheduleTaskReminders(task: Task): Promise<void>;        // 13.1-13.4
  notifyRealtime(userId: ID, event: NotificationEvent): Promise<void>; // 13.10
  sendDailyDigest(userId: ID): Promise<void>;              // 13.8
  getUnreadBadge(userId: ID): Promise<number>;             // 13.9
  setPreferences(userId: ID, prefs: ReminderPrefs): Promise<void>; // 13.6,13.7
}

interface ReminderPrefs {
  dailyTime?: string;       // "08:00" UTC+7
  daysOfWeek?: number[];    // chỉ gửi vào các ngày đã chọn
}
```

- **Mốc nhắc việc (13.1-13.4):** 1 ngày trước (Email + in-app); 3 giờ trước (in-app); 1 giờ trước (Email + in-app); quá hạn (cảnh báo đỏ Email + in-app).
- **Cảnh báo quá hạn không thể tắt (13.5).**
- **Daily digest + khung giờ/ngày trong tuần (13.6-13.8):** worker BullMQ chạy theo lịch UTC+7.
- **Unread badge (13.9).**
- **Email qua SMTP Google (13.11).**
- Lập lịch bằng BullMQ delayed jobs; gửi real-time qua Redis pub/sub → WebSocket.

### Audit_Service (Requirement 22.3, 22.4)

Ghi nhật ký kiểm toán **bất biến** (append-only) cho mọi thay đổi dữ liệu: `{action, actor, timestamp(UTC+7), entityRef, before/after}`. Bảng audit không cấp quyền UPDATE/DELETE ở tầng CSDL (chỉ INSERT/SELECT).

### Common / Cross-cutting

- **DateTimeService:** chuẩn hóa hiển thị DD/MM/YYYY và xử lý UTC+7 (Requirement 21.4, 21.5). Lưu trữ ở UTC trong CSDL, quy đổi UTC+7 ở biên.
- **i18n:** chuỗi tiếng Việt qua từ điển khóa-giá trị; kiến trúc sẵn sàng đa ngôn ngữ (Phase 2).
- **Performance (Requirement 18):** phân trang + virtualization cho danh sách ≥ 1000 mục; chỉ mục CSDL phù hợp; mục tiêu API < 200ms, tải trang < 3s.

## Data Models

```mermaid
erDiagram
    TENANT ||--o{ USER : has
    TENANT ||--o{ PROJECT : owns
    USER ||--o{ MEMBERSHIP : has
    PROJECT ||--o{ MEMBERSHIP : grants
    PROJECT ||--o{ WBS_NODE : contains
    WBS_NODE ||--o{ WBS_NODE : parent_of
    WBS_NODE ||--o{ TASK : contains
    WBS_NODE ||--o{ DEPENDENCY : from
    WBS_NODE ||--o{ PAYMENT_MILESTONE : has
    TASK ||--o{ COMMENT : has
    TASK ||--o{ ACTIVITY_LOG : logs
    PROJECT ||--o{ FOLDER : has
    FOLDER ||--o{ DOCUMENT : holds
    DOCUMENT ||--o{ DOCUMENT_VERSION : versions
    PAYMENT_MILESTONE ||--o{ ACCEPTANCE_REQUEST : has
    ACCEPTANCE_REQUEST ||--o{ DOSSIER_FILE : includes
    USER ||--o{ NOTIFICATION : receives
    PROJECT ||--o{ BUDGET : budgets
    WBS_NODE ||--o{ BUDGET : per_category
    PROJECT ||--o{ COST_ENTRY : incurs
    WBS_NODE ||--o{ COST_ENTRY : charged_to
    PROJECT ||--o{ REVENUE_ENTRY : recognizes
    PAYMENT_MILESTONE ||--o{ REVENUE_ENTRY : recognized_from
    TENANT ||--o{ PARTNER : has
    PROJECT ||--o{ INVOICE : bills
    PARTNER ||--o{ INVOICE : addressed_to
    INVOICE ||--o{ INVOICE_LINE_ITEM : contains
    INVOICE ||--o{ RECEIVABLE : generates_ar
    INVOICE ||--o{ PAYABLE : generates_ap
    PARTNER ||--o{ PARTNER_LEDGER : tracked_by
    PARTNER_LEDGER ||--o{ LEDGER_ENTRY : movements
    INVOICE ||--o{ LEDGER_ENTRY : receipts_payments
```

### Thực thể cốt lõi

```typescript
type ID = string; // UUID

interface Tenant { id: ID; name: string; isolationMode: 'shared' | 'self_hosted'; }

interface User {
  id: ID; tenantId: ID; email: string; passwordHash: string; // bcrypt
  displayName: string; googleSub?: string;
}

interface Membership {
  id: ID; tenantId: ID; userId: ID; projectId: ID; role: Role;
  // Subcontractor scope: danh sách WBS được giao
  assignedWbsIds?: ID[];
}

interface Project {
  id: ID; tenantId: ID; name: string; location: string; description: string;
  startDate: Date; endDate: Date; completionPercent: number; // roll-up
  contractValueVnd: number; // Giá trị hợp đồng (VND, số nguyên) — Requirement 11.7, 11.8
}

interface WbsNode {
  id: ID; tenantId: ID; projectId: ID; parentId: ID | null;
  kind: 'phase' | 'item' | 'task_group'; name: string;
  startDate?: Date; endDate?: Date; completionPercent: number; weight: number;
}

interface Task {
  id: ID; tenantId: ID; projectId: ID; wbsParentId: ID;
  title: string; description: string;
  assigneeIds: ID[]; watcherIds: ID[];
  startDate: Date; dueDate: DateTime; // hạn chót gồm ngày + giờ
  priority: 'Quan trọng & Khẩn cấp' | 'Quan trọng' | 'Bình thường' | 'Thấp';
  tags: string[]; attachments: AttachmentRef[];
  status: 'To-do' | 'In Progress' | 'Review' | 'Done';
}

interface Dependency {
  id: ID; tenantId: ID; projectId: ID;
  fromId: ID; toId: ID; type: 'FS' | 'SS' | 'FF'; lag: number; // phút; âm = lead
}

interface Folder {
  id: ID; tenantId: ID; projectId: ID; parentId: ID | null;
  name: string; isStandard: boolean;
  permissions: { role: Role; perms: FolderPerm[] }[];
}

interface Document {
  id: ID; tenantId: ID; folderId: ID; name: string;
  tags: string[]; metadata: Record<string, string>;
  status: 'nháp' | 'đang duyệt' | 'đã phát hành' | 'đã thay thế';
  currentVersion: number; searchVector: string; // tsvector
}

interface DocumentVersion {
  id: ID; documentId: ID; version: number; // bắt đầu v1
  objectKey: string; mimeType: string; sizeBytes: number;
  uploadedBy: ID; uploadedAt: DateTime; // UTC+7
}

interface PaymentMilestone {
  id: ID; tenantId: ID; projectId: ID; wbsItemId: ID;
  name: string; minCompletionPercent: number; expectedDate: Date;
  amountVnd: number; // Giá trị mốc thanh toán (VND, số nguyên ≥ 0) — Requirement 11.1, 11.8, 11.9
  status: 'chưa đến hạn' | 'đủ điều kiện' | 'đã yêu cầu' | 'đã duyệt' | 'đã thanh toán';
}

interface AcceptanceRequest {
  id: ID; milestoneId: ID; createdBy: ID; createdAt: DateTime;
  dossierFiles: AttachmentRef[]; // biên bản + hình ảnh
}

interface AuditLog { // bất biến, append-only
  id: ID; tenantId: ID; action: string; actorId: ID;
  entityType: string; entityId: ID; timestamp: DateTime; // UTC+7
  before?: Json; after?: Json;
}

interface LoginLog { id: ID; userId?: ID; email: string; ip: string; device: string; outcome: 'success'|'fail'; timestamp: DateTime; }
```

### Thực thể tài chính — Costing_Module (Requirement 24)

Mọi giá trị tiền là **số nguyên VND** (`amountVnd`, khoảng hợp lệ nêu trong từng yêu cầu).

```typescript
type CostCategory = 'vật tư' | 'nhân công' | 'máy thi công' | 'thầu phụ' | 'chi phí chung';

interface Budget { // dự toán theo (WBS node, Cost_Category) — 24.1
  id: ID; tenantId: ID; projectId: ID; wbsItemId: ID;
  category: CostCategory; amountVnd: number; // 0..999_999_999_999
  overBudgetThresholdPercent: number; // 0..100, mặc định 0 — 24.5, 24.11
}

interface CostEntry { // phiếu chi thực tế — 24.2, 24.10
  id: ID; tenantId: ID; projectId: ID; wbsItemId: ID;
  category: CostCategory; amountVnd: number; // 1..999_999_999_999 (dương)
  incurredAt: DateTime; // UTC+7
  attachments: AttachmentRef[]; // tối đa 10
  createdBy: ID;
}

interface RevenueEntry { // ghi nhận doanh thu theo cột mốc nghiệm thu — 24.3
  id: ID; tenantId: ID; projectId: ID; milestoneId: ID;
  amountVnd: number; // = giá trị nghiệm thu của cột mốc
  recognizedAt: DateTime; // UTC+7, khi cột mốc "đã duyệt"/"đã thanh toán"
}
```

### Thực thể tài chính — Receivables_Module (Requirement 25)

```typescript
type VatRate = 0 | 5 | 8 | 10; // phần trăm
type PartnerKind = 'Owner' | 'Subcontractor' | 'Supplier';

interface Partner { // đối tác công nợ — 25.x
  id: ID; tenantId: ID; kind: PartnerKind; name: string;
  userId?: ID; // tham chiếu User nếu là Owner/Subcontractor trong hệ thống
}

interface InvoiceLineItem { description: string; amountVnd: number; } // số nguyên VND

interface Invoice { // hóa đơn VAT — 25.1, 25.13
  id: ID; tenantId: ID; projectId: ID; partnerId: ID;
  milestoneId?: ID; subcontractorId?: ID;
  lineItems: InvoiceLineItem[];
  vatRate: VatRate;
  vatAmountVnd: number; // = round(Σ lineItems × vatRate/100)
  grossTotalVnd: number; // = Σ lineItems + vatAmountVnd, 1..999_999_999_999
  issuedAt: DateTime; // UTC+7
  dueDate: Date;
}

interface Receivable { // công nợ phải thu với Owner — 25.2
  id: ID; tenantId: ID; projectId: ID; partnerId: ID; invoiceId?: ID; milestoneId?: ID;
  originalAmountVnd: number; collectedVnd: number;
  balanceVnd: number; // = originalAmountVnd − collectedVnd, luôn ≥ 0
  dueDate: Date;
}

interface Payable { // công nợ phải trả với Subcontractor/Supplier — 25.3
  id: ID; tenantId: ID; projectId: ID; partnerId: ID; invoiceId?: ID; milestoneId?: ID;
  originalAmountVnd: number; paidVnd: number;
  balanceVnd: number; // = originalAmountVnd − paidVnd, luôn ≥ 0
  dueDate: Date;
}

interface PartnerLedger { // sổ công nợ theo đối tác — 25.4, 25.10
  id: ID; tenantId: ID; partnerId: ID; period: Period;
  openingBalanceVnd: number;
  closingBalanceVnd: number; // = opening + Σ increases − Σ decreases
  entries: LedgerEntry[];
}

interface LedgerEntry { // phát sinh / khoản thu / khoản chi — 25.5, 25.14
  id: ID; tenantId: ID; ledgerId: ID; partnerId: ID; invoiceId?: ID;
  kind: 'increase' | 'decrease'; // phát sinh tăng / giảm (thu hoặc chi)
  amountVnd: number; // > 0 và ≤ số dư còn lại khi là thu/chi
  occurredAt: DateTime; // UTC+7
  recordedBy: ID;
}

interface Period { from: Date; to: Date; }
```

### Quyết định lưu trữ WBS

Dùng **closure table** `wbs_closure(ancestor_id, descendant_id, depth)` bên cạnh `parentId`:
- Truy vấn hậu duệ/tổ tiên O(1) join → roll-up % và kiểm tra phạm vi Subcontractor hiệu quả.
- Không giới hạn độ sâu (5.3).

### Chỉ mục và hiệu năng

- Chỉ mục `(tenant_id, project_id, status)` cho Task; `(tenant_id, due_date)` cho lọc theo hạn.
- GIN index trên `search_vector` của Document.
- Chỉ mục `(tenant_id, project_id)` và `(tenant_id, wbs_item_id, category)` cho Cost_Entry và Budget (truy vấn chi phí và variance theo dự án/hạng mục).
- Chỉ mục `(tenant_id, project_id, milestone_id)` cho Revenue_Entry (ghi nhận doanh thu theo cột mốc).
- Chỉ mục `(tenant_id, partner_id)` cho Partner_Ledger và Ledger_Entry; `(tenant_id, project_id, partner_id)` cho Invoice.
- Chỉ mục `(tenant_id, due_date)` cho Receivable/Payable phục vụ tính tuổi nợ (Aging) và cảnh báo đến hạn/quá hạn.
- RLS policy theo `tenant_id` trên mọi bảng tenant-scoped.

## Error Handling

Hệ thống dùng chiến lược xử lý lỗi nhất quán theo tầng, trả mã HTTP và payload lỗi chuẩn hóa (i18n tiếng Việt).

### Phân loại lỗi

| Loại | HTTP | Ví dụ | Hành vi |
|---|---|---|---|
| `AuthError` | 401 | Sai thông tin đăng nhập (1.1, 1.2) | Thông báo mơ hồ, không tiết lộ trường nào sai; ghi LoginLog |
| `RateLimitError` | 429 | Vượt ngưỡng đăng nhập thất bại (1.4) | Backoff lũy tiến, không khóa tài khoản |
| `PermissionError` | 403 | Hành động vượt vai trò / sai tenant (2.9, 12.6, 19.5) | Từ chối, ghi AuditLog; không tiết lộ sự tồn tại tài nguyên ngoài tenant |
| `ValidationError` | 422 | Thiếu tiêu đề, dueDate < startDate, endDate < startDate (3.3, 3.4, 5.4) | Trả danh sách field + thông điệp tiếng Việt |
| `CycleError` | 409 | Phụ thuộc tạo chu trình (6.5) | Từ chối thêm dependency, nêu cạnh gây chu trình |
| `UploadError` | 422/413 | Sai định dạng (8.1) hoặc quá dung lượng (8.3, 8.4) | Nêu định dạng/giới hạn cho phép |
| `StateTransitionError` | 409 | Chuyển trạng thái cột mốc/công việc không hợp lệ | Từ chối, nêu trạng thái hiện tại và các chuyển hợp lệ |
| `NotFoundError` | 404 | Tài nguyên không tồn tại hoặc ngoài tenant | Trả 404 thống nhất để tránh rò rỉ tồn tại (2.1) |

### Nguyên tắc

- **Cô lập tenant ưu tiên:** tài nguyên khác tenant luôn trả `404` (không phải `403`) để không tiết lộ sự tồn tại (Requirement 2.1, 23).
- **Giao dịch nguyên tử:** thao tác ghi nhiều bảng (tạo dự án + cây thư mục chuẩn, chuyển trạng thái + ghi audit) chạy trong một transaction; lỗi → rollback toàn bộ.
- **Idempotency:** lập lịch nhắc việc và gửi email dùng khóa idempotent để tránh gửi trùng khi worker retry (13.x).
- **Bất biến audit:** mọi nhánh lỗi làm thay đổi dữ liệu vẫn ghi AuditLog trước khi trả lỗi nếu thay đổi đã commit; thao tác bị rollback không ghi.
- **Suy biến nhẹ nhàng:** lỗi gửi email/SMTP không chặn luồng nghiệp vụ chính; thông báo in-app vẫn được tạo và email được đưa vào hàng đợi retry.

## Testing Strategy

Kết hợp kiểm thử ví dụ (example-based) và **kiểm thử dựa trên thuộc tính (property-based testing — PBT)** cho các bất biến lõi. Mỗi module có unit test; luồng xuyên module có integration test; cô lập tenant và phân quyền có test bảo mật chuyên biệt.

### Mức kiểm thử

- **Unit:** logic thuần (giải quyết quyền, máy trạng thái cột mốc, validation, roll-up %, CPM, phát hiện chu trình, tính VAT/tổng hóa đơn, variance dự toán-thực tế, bất biến số dư sổ công nợ).
- **Integration:** pipeline yêu cầu (Auth → RBAC → Module → Audit) trên CSDL thật với RLS bật; liên kết Payment_Module → Costing_Module (ghi nhận doanh thu) và Payment_Module → Receivables_Module (phát sinh công nợ).
- **Bảo mật/cô lập:** truy cập chéo tenant, leo thang quyền, RLS bypass; gating dữ liệu tài chính cho vai trò Subcontractor (Module 7, 8).
- **E2E (chọn lọc):** luồng nghiệp vụ chính (tạo dự án → giao việc → nghiệm thu → thanh toán).

### Sinh dữ liệu cho PBT

- Sinh ngẫu nhiên cây WBS (độ sâu/nhánh biến thiên) để kiểm tra roll-up và phạm vi Subcontractor.
- Sinh đồ thị dependency ngẫu nhiên để kiểm tra phát hiện chu trình và CPM.
- Sinh chuỗi chuyển trạng thái ngẫu nhiên (hợp lệ + không hợp lệ) cho máy trạng thái cột mốc.
- Sinh cặp (người dùng, vai trò, tài nguyên, hành động) ngẫu nhiên cho ma trận quyền và cô lập tenant.
- Sinh Budget + Cost_Entry ngẫu nhiên (giá trị hợp lệ/không hợp lệ, ngưỡng cảnh báo biến thiên) để kiểm tra variance, cảnh báo vượt chi phí và validation phiếu chi.
- Sinh Invoice ngẫu nhiên (dòng hàng, thuế suất VAT trong/ngoài tập, tổng tiền trong/ngoài khoảng) để kiểm tra tính đúng tổng hóa đơn.
- Sinh Partner_Ledger với phát sinh tăng/giảm ngẫu nhiên và các khoản thu/chi (hợp lệ/vượt số dư) để kiểm tra bất biến số dư, ràng buộc thu/chi và phân hoạch tuổi nợ.

## Correctness Properties

Các thuộc tính bất biến dưới đây được kiểm chứng bằng property-based testing (PBT) và phải đúng với mọi đầu vào hợp lệ được sinh ngẫu nhiên:

### Property 1: Cô lập tenant
Với mọi người dùng `u` và tài nguyên `r`, nếu `u.tenantId ≠ r.tenantId` thì mọi thao tác đọc/ghi đều bị từ chối (trả 404).

**Validates: Requirements 2.1, 23.1**

### Property 2: Quyền AND 3 cấp
`can(u, a, r)` đúng khi và chỉ khi cả ba cấp (org, project, wbs) đều cho phép. Thiếu bất kỳ cấp nào ⇒ từ chối.

**Validates: Requirements 2.3, 2.9**

### Property 3: Phạm vi Subcontractor
Subcontractor chỉ thao tác được trên WBS được giao hoặc hậu duệ của nó; ngoài phạm vi ⇒ từ chối.

**Validates: Requirements 2.5**

### Property 4: Bất biến ngày
Không tồn tại Task có `dueDate < startDate`, không Project nào có `endDate < startDate` sau khi tạo/sửa thành công.

**Validates: Requirements 3.4, 5.4**

### Property 5: Không chu trình phụ thuộc
Đồ thị dependency luôn là DAG sau mọi `addDependency` thành công.

**Validates: Requirements 6.5**

### Property 6: Roll-up đơn điệu & chặn
`0 ≤ completionPercent ≤ 100` cho mọi node; % của cha = trung bình có trọng số của con; cập nhật con luôn lan truyền tới gốc.

**Validates: Requirements 7.1**

### Property 7: Đơn điệu phiên bản tài liệu
Số phiên bản bắt đầu từ 1 và tăng nghiêm ngặt; bản đã phát hành không bị sửa, chỉ thay bằng phiên bản mới; phiên bản cũ luôn truy hồi được.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4**

### Property 8: Hợp lệ chuyển trạng thái cột mốc
Mọi chuyển trạng thái phải nằm trong tập cạnh hợp lệ `chưa đến hạn → đủ điều kiện → đã yêu cầu → đã duyệt → đã thanh toán`; chuyển ngoài tập ⇒ từ chối.

**Validates: Requirements 11.2, 12.3, 12.4**

### Property 9: Cổng quyền thanh toán
Chỉ vai trò được phép mới phê duyệt/xác nhận; mọi nỗ lực khác ⇒ từ chối và ghi audit.

**Validates: Requirements 12.6**

### Property 10: Ràng buộc tải tệp
Mọi tệp được chấp nhận đều thuộc danh sách định dạng cho phép và ≤ giới hạn dung lượng theo loại; ngược lại ⇒ từ chối.

**Validates: Requirements 8.1, 8.2, 8.3, 8.4**

### Property 11: Lọc theo AND
Kết quả lọc công việc/tài liệu đúng bằng giao của các tập con theo từng tiêu chí.

**Validates: Requirements 4.4, 10.1**

### Property 12: Tính bất biến của audit
Với mọi thao tác thay đổi dữ liệu đã commit, tồn tại đúng một bản ghi AuditLog tương ứng; không bản ghi audit nào bị sửa/xóa.

**Validates: Requirements 22.3, 22.4**

### Property 13: Bất biến múi giờ
Mọi thời điểm lưu ở UTC và hiển thị ở UTC+7 định dạng DD/MM/YYYY; vòng quy đổi UTC→UTC+7→UTC bảo toàn giá trị.

**Validates: Requirements 21.4, 21.5**

### Property 14: Hết hạn phiên
Phiên hết hạn sau đúng 5 ngày không hoạt động; mỗi yêu cầu hợp lệ làm mới TTL.

**Validates: Requirements 1.6, 1.7**

### Property 15: Chênh lệch dự toán-thực tế
Với mọi dự án và mọi node WBS, `variance = budget − actual` (cả giá trị tuyệt đối VND và phần trăm) đúng cho từng node WBS và cho tổng dự án.

**Validates: Requirements 24.4**

### Property 16: Kích hoạt cảnh báo vượt chi phí
Với mọi Budget, ngưỡng cấu hình (mặc định 0%) và chi phí thực tế, cảnh báo vượt chi phí được yêu cầu khi và chỉ khi chi phí thực tế vượt `Budget × (1 + ngưỡng%)`.

**Validates: Requirements 24.5, 24.11**

### Property 17: Hợp lệ phiếu chi (Cost_Entry)
Với mọi Cost_Entry được lưu, giá trị là số nguyên dương VND, có đúng một hạng mục WBS và đúng một Cost_Category; mọi đầu vào vi phạm (≤ 0, thiếu WBS, hoặc thiếu Cost_Category) đều bị từ chối và không được lưu.

**Validates: Requirements 24.2, 24.10**

### Property 18: Cô lập dữ liệu tài chính theo vai trò
Với mọi yêu cầu xem dữ liệu tài chính dự án từ một người dùng vai trò Subcontractor, hệ thống không trả về bất kỳ giá trị tài chính nào (Subcontractor chỉ xem được công nợ phải trả của chính mình) và dữ liệu tài chính giữ nguyên không đổi.

**Validates: Requirements 24.8, 25.11**

### Property 19: Tính đúng tổng hóa đơn
Với mọi Invoice, `grossTotal = Σ(dòng hàng) + vatAmount`, `vatRate ∈ {0, 5, 8, 10}%`, và `grossTotal` nằm trong khoảng `1..999.999.999.999` VND; hóa đơn vi phạm (thiếu dự án, VAT ngoài tập, tổng ngoài khoảng) đều bị từ chối.

**Validates: Requirements 25.1, 25.13**

### Property 20: Số dư công nợ không âm
Với mọi Receivable và Payable, số dư công nợ (`balanceVnd`) luôn lớn hơn hoặc bằng 0.

**Validates: Requirements 25.2, 25.3**

### Property 21: Bất biến số dư sổ công nợ
Với mọi Partner_Ledger, `số dư cuối kỳ = số dư đầu kỳ + Σ phát sinh tăng − Σ phát sinh giảm`.

**Validates: Requirements 25.10**

### Property 22: Ràng buộc khoản thu/chi
Với mọi khoản thu/chi, khoản được chấp nhận khi và chỉ khi `0 < amount ≤ số dư công nợ còn lại` (và số dư được cập nhật tương ứng); ngược lại bị từ chối và số dư giữ nguyên không đổi.

**Validates: Requirements 25.5, 25.14**

### Property 23: Phân hoạch tuổi nợ
Với mọi khoản công nợ còn dư, nó được phân vào đúng một nhóm tuổi nợ trong tập `{chưa đến hạn, 1–30, 31–60, 61–90, >90}` căn theo ngày hiện tại (UTC+7).

**Validates: Requirements 25.6**

### Property 24: Ghi nhận doanh thu
Với mọi dự án, doanh thu của dự án bằng tổng giá trị nghiệm thu của các Payment_Milestone ở trạng thái "đã duyệt" hoặc "đã thanh toán".

**Validates: Requirements 24.3**

## Frontend Component Architecture (Cấu trúc thư mục Component)

Hệ thống frontend của ConstructOS áp dụng mô hình tổ chức **Feature-Based Folder Structure (Cấu trúc theo tính năng)** định hướng tới **Vertical Slice Architecture (Kiến trúc lát cắt dọc)**. Thay vì tổ chức theo các tầng kỹ thuật (Horizontal Layers), mã nguồn giao diện được phân tách thành các module độc lập theo miền nghiệp vụ trong thư mục `src/components/constructos/`.

### 1. Sơ đồ cấu trúc thư mục
Mỗi thư mục nghiệp vụ lớn hoạt động độc lập và chứa toàn bộ logic cần thiết cho tính năng đó:

```text
src/components/constructos/
├── app-shell/                 # Khung ứng dụng chính, menu điều hướng và thanh topbar
├── dashboard/                 # Bảng tổng quan dự án, tiến độ Mini-Gantt & chỉ số tài chính
├── projects/                  # Quản lý tiến độ WBS và biểu đồ Gantt tương tác
├── tasks/                     # Bảng Kanban quản lý công việc và gán việc
├── documents/                 # Hệ thống quản lý thư mục và lưu trữ tài liệu
├── payments/                  # Quản lý mốc thanh toán và nghiệm thu khối lượng
├── costing/                   # Báo cáo chi phí dự toán (Budget) vs thực tế (Cost_Entry)
├── receivables/               # Theo dõi công nợ phải thu (AR) & công nợ phải trả (AP)
├── team/                      # Quản lý nhân sự và ma trận phân quyền hệ thống
├── notifications/             # Trung tâm cảnh báo nhắc việc và cài đặt Daily Digest
├── role-switcher/             # Component chuyển đổi nhanh tài khoản giả lập vai trò
├── ui-bits.tsx                # Các component UI nguyên tử dùng chung (Avatar, Badge, Pills)
└── data.ts                    # Dữ liệu mô phỏng nghiệp vụ và các hàm định dạng chung
```

### 2. Thiết kế chi tiết cho từng Module (Vertical Slice)
Mỗi module (ví dụ: `tasks/`) tuân thủ cấu trúc phân rã nhằm đảm bảo nguyên tắc co-location, giữ các file ngắn gọn dưới 200–300 dòng:
- **Component Cha (`tasks-view.tsx`):** Đóng vai trò là entrypoint chính của module, quản lý trạng thái cốt lõi và luồng dữ liệu.
- **Thư mục con `components/`:** Chứa các component phụ độc lập, chỉ phục vụ cho module nghiệp vụ đó (ví dụ: `task-card.tsx`, `kanban-column.tsx`).
- **Thư mục con `hooks/` / `api/` (Định hướng tương lai):** Khi kết nối hệ thống backend thực tế, các truy vấn mạng và React Query hooks tương ứng sẽ được cô lập hoàn toàn bên trong module đó để sẵn sàng chuyển đổi thành các dịch vụ độc lập.
```
