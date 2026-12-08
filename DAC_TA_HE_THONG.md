# BẢNG ĐẶC TẢ HỆ THỐNG MINH HỌA LẬP TRÌNH HƯỚNG DỊCH VỤ (SOA)

Tài liệu này tập hợp đầy đủ thiết kế kiến trúc, bảng đặc tả vai trò, bảng đặc tả chức năng, hợp đồng dịch vụ (REST/JSON & SOAP/WSDL), tiêu chí đánh giá tích hợp và ma trận kiểm thử lỗi cho hệ thống **SOA Interactive Studio** (dựa trên **Chương 2: Phương pháp lập trình hướng dịch vụ**).

---

## 1. Kiến trúc tổng thể hệ thống

Hệ thống được triển khai tách biệt **Frontend (Web Studio - cổng `3000`)** và **Backend (Spring Boot 3 / Java 17 - cổng `8080`)**, tổ chức theo mô hình SOA chuẩn gồm 3 thành phần tương tác (**Register – Find – Bind, Execute**) kết hợp lớp quản trị/giám sát thông điệp:

```
                   ┌─────────────────────────────┐
                   │      Service Registry       │
                   │  (Danh mục & Hợp đồng SOA)  │
                   └──────────▲─────────▲────────┘
                              │         │
           2. Find (Tìm kiếm) │         │ 1. Register (Đăng ký)
                              │         │
┌─────────────────────────────┴──┐   ┌──┴─────────────────────────────┐
│        Service Consumer        │   │        Service Provider        │
│ (Web / Mobile / Desktop Client)├───► (Auth, Student, Weather, Order)│
└────────────────────────────────┘   └────────────────────────────────┘
                      3. Bind & Execute (REST/JSON hoặc SOAP/XML)
```

---

## 2. Bảng đặc tả Vai trò (Actors / Roles Specification - Bảng 2.3)

| Mã vai trò | Tên vai trò | Mô tả trách nhiệm theo SOA (Bảng 2.3) | Quyền hạn & Chức năng trong Web Demo |
| :--- | :--- | :--- | :--- |
| **R01** | **Service Provider** *(Nhà cung cấp dịch vụ)* | Xây dựng logic nghiệp vụ, đóng gói dịch vụ, công bố hợp đồng, xử lý yêu cầu và bảo đảm chất lượng/bảo mật. | • Công bố (Register) hoặc hủy đăng ký dịch vụ lên Registry.<br>• Cung cấp 4 dịch vụ lõi (`auth-service`, `student-service`, `weather-service`, `order-composite-service`) và cho phép đăng ký dịch vụ mới động.<br>• Chuyển đổi cài đặt nội bộ (SQL v1 ↔ NoSQL v2) để chứng minh che giấu cài đặt.<br>• Quản lý Node dự phòng (`Node-1`, `Node-2`, `Self-Healing`), bật/tắt kiểm tra Token, nhập kho và cơ chế xử lý bù Saga. |
| **R02** | **Service Registry** *(Bộ đăng ký dịch vụ)* | Lưu trữ thông tin mô tả, hợp đồng dịch vụ, điểm cuối mạng (Endpoint) và hỗ trợ tra cứu. | • Lưu danh mục dịch vụ kèm phiên bản, giao thức, trạng thái (`UP`, `DEGRADED`, `DOWN`).<br>• Tiếp nhận đăng ký/gỡ bỏ dịch vụ từ Provider.<br>• Cung cấp API tìm kiếm (`Find`) theo từ khóa, trạng thái, bảo mật cho Consumer.<br>• Hiển thị Hợp đồng dịch vụ (JSON Schema, WSDL XML, Mã lỗi, SLA) và 6 tiêu chí đánh giá (Bảng 2.4). |
| **R03** | **Service Consumer** *(Bên sử dụng dịch vụ)* | Tìm kiếm dịch vụ phù hợp, thiết lập kết nối (Bind) theo hợp đồng, gửi yêu cầu (Execute) và nhận kết quả. | • Mô phỏng nhiều kênh ứng dụng khác nhau (Web Portal, Mobile App, Desktop Client) gọi cùng 1 dịch vụ (gọi đơn lẻ hoặc đồng loạt 3 kênh).<br>• Lựa chọn hoặc so sánh song song 2 định dạng thông điệp liên thông (`REST/JSON` vs `SOAP/XML Envelope`).<br>• Thực hiện tuần tự Find → Bind → Execute, đăng nhập lấy Bearer Token (`consumer`, `admin`, `student`), xem lịch sử gọi và Request/Response thực tế. |
| **R04** | **Service Governance / Tester** *(Quản trị & Kiểm thử)* | Giám sát vận hành, kiểm soát bảo mật và kiểm thử các lỗi thiết kế/cài đặt. | • Theo dõi Nhật ký thông điệp trực tiếp (Live Message Trace) ở dạng Bảng hoặc Sequence Flow, lọc/tìm kiếm và xuất JSON.<br>• Thực nghiệm trong **Fault & Resilience Lab**: kích hoạt 5 kịch bản lỗi (Bảng 2.6) và áp dụng giải pháp khắc phục để đối chiếu Trước / Sau. |

---

## 3. Bảng đặc tả Chức năng chi tiết (Functional Specification)

| Mã CN | Tên chức năng | Vai trò tham gia | Mô tả nghiệp vụ & Luồng xử lý | Đầu vào (Input) | Đầu ra (Output) | Đặc trưng / Nguyên lý SOA minh họa |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UC-01** | **Đăng ký / Hủy đăng ký dịch vụ** | R01 → R02 | Provider gửi metadata và hợp đồng dịch vụ lên Registry để công bố, hoặc gỡ bỏ khi bảo trì. Cho phép tạo dịch vụ mới động. | `id`, `name`, `endpoint`, `providerName`, `requiresAuth` | Trạng thái đăng ký (`registered: true/false`), cập nhật danh mục Registry | Cơ chế **Register**, **Khả năng phát hiện (Discoverability)** |
| **UC-02** | **Tra cứu & Xem hợp đồng dịch vụ** | R03 → R02 | Consumer tìm kiếm dịch vụ theo từ khóa/trạng thái trên Registry, xem JSON Schema / WSDL XML, mã lỗi và bảng đánh giá 6 tiêu chí. | Từ khóa `q`, bộ lọc trạng thái/bảo mật | Danh sách dịch vụ + Service Contract (JSON/WSDL) + Bảng 2.4 | Cơ chế **Find**, **Hợp đồng dịch vụ**, Tiêu chí tích hợp (Bảng 2.4) |
| **UC-03** | **Xác thực dùng chung (Auth Service)** | R03 → R01 (`auth-service`) | Consumer gửi thông tin đăng nhập tới dịch vụ hạ tầng dùng chung để nhận Bearer Token có thời hạn. | `username`, `password` (`consumer/123456`, `admin/admin123`, `student/sv123`) | `token`, `username`, `role`, `expiresInSec` (hoặc `401`) | **Shared Infrastructure Service**, **Bảo mật tầng ứng dụng** |
| **UC-04** | **Tra cứu hồ sơ sinh viên** | R03 → R01 (`student-service`) | Consumer gửi `studentId` kèm Token; Provider truy xuất dữ liệu từ SQL v1 hoặc NoSQL v2 và trả về theo đúng hợp đồng. | `studentId` (`SV001`–`SV005`), `Authorization: Bearer <token>` | Hồ sơ sinh viên (`fullName`, `className`, `major`, `gpa`, `status`, `internalStorageUsed`) | **Ẩn thông tin**, **Liên kết lỏng (Loose Coupling)**, **Quản lý phiên bản** |
| **UC-05** | **Dự báo thời tiết đa kênh & Tự phục hồi** | R03 → R01 (`weather-service`) | Web/Mobile/Desktop cùng gọi 1 dịch vụ theo tên thành phố. Nếu Node-1 lỗi và bật Self-Healing, hệ thống tự chuyển sang Node-2. | `city`, `X-Consumer-Channel` | `temperatureC`, `humidityPercent`, `condition`, `servedByNode`, `failoverTriggered` | **Tái sử dụng đa nền tảng**, **Trong suốt vị trí**, **Tự phục hồi (Self-healing)** |
| **UC-06** | **Đặt hàng tổng hợp & Xử lý bù** | R03 → R01 (`order-composite-service`) | Đóng gói quy trình gồm 3 dịch vụ con: *Inventory (giữ hàng)* → *Payment (thanh toán)* → *Shipping (vận đơn)*. Nếu Payment lỗi và bật Compensation, tự động hoàn kho. | `productId`, `quantity`, `address`, Bearer Token | `orderId`, `status`, `steps[]`, `trackingCode` / `402 Compensated` | **Đóng gói mức cao (Coarse-grained)**, **Ứng dụng tổng hợp**, **Xử lý bù giao dịch (Saga)** |
| **UC-07** | **Liên thông REST/JSON & SOAP/XML** | R03 ↔ R01 | Cho phép Consumer chọn hoặc so sánh song song JSON và SOAP XML Envelope ở mọi lời gọi dịch vụ; Provider phân tích và phản hồi đúng chuẩn tương ứng. | `Accept` / `Content-Type` (`json` hoặc `xml`) hoặc `?format=xml` | Payload JSON hoặc `<soap:Envelope>...</soap:Envelope>` | **Khả năng liên thông (Interoperability)**, **Chuẩn hóa giao tiếp** |
| **UC-08** | **Giám sát thông điệp & Phòng thí nghiệm lỗi** | R04 | Ghi nhận toàn bộ thông điệp Register/Find/Bind/Execute/Failover/Compensation/Error theo thời gian thực và đối chiếu Lỗi ↔ Giải pháp theo Bảng 2.6. | Tham số cấu hình lỗi từ Provider Control / Fault Lab | Live Trace Log (Bảng / Sequence), xuất JSON & HTTP Codes (`401`, `404`, `422`, `500`, `504`) | **Giám sát & Bảo trì**, **Phân tích lỗi SOA (Bảng 2.6)** |

---

## 4. Bảng đặc tả Hợp đồng dịch vụ (Service Contracts)

| Dịch vụ | Endpoint | Method | Giao thức | Bảo mật | Input Schema | Output Schema chính | Mã lỗi chuẩn |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Auth Service** | `/services/auth/v1/token` | `POST` | JSON / SOAP XML | Công khai | `{ username, password }` | `{ token, username, role, expiresInSec }` | `400`, `401` |
| **Student Lookup (v1)** | `/services/student/v1/lookup` | `POST` | JSON / SOAP XML | Bearer Token | `{ studentId }` | `{ studentId, fullName, className, major, gpa, status }` | `400`, `401`, `404`, `422`, `429` |
| **Student Lookup (v2)** | `/services/student/v2/lookup` | `POST` | JSON / SOAP XML | Bearer Token | `{ studentId }` | `{ maSinhVien, hoVaTen, lopHoc, chuyenNganh, diemTrungBinh, trangThai, contractVersion }` | `400`, `401`, `404`, `429` |
| **Weather Forecast** | `/services/weather/v1/forecast` | `POST` | JSON / SOAP XML | Công khai | `{ city }` | `{ city, temperatureC, humidityPercent, condition, servedByNode }` | `400`, `404`, `504` |
| **Order Orchestrator** | `/services/order/v1/checkout` | `POST` | JSON / SOAP XML | Bearer Token | `{ productId, quantity, address }` | `{ orderId, status, totalAmountVnd, trackingCode, steps }` | `400`, `401`, `402`, `409`, `500` |

### Các API Quản trị & Registry nội bộ (Spring Boot Backend - `:8080`)

- `GET /api/provider/health` — Kiểm tra tình trạng Spring Boot Backend (`status: UP`, `framework`, `javaVersion`).
- `GET /api/provider/state` — Lấy cấu hình Provider hiện tại, danh sách dịch vụ, tồn kho và số token hoạt động.
- `POST /api/provider/config` — Cập nhật cờ giả lập runtime (`studentStorageEngine`, `studentBreakingChange`, `studentStaleEndpoint`, `weatherPrimaryUp`, `weatherBackupUp`, `weatherSelfHealing`, `authEnforced`, `orderPaymentFail`, `orderEnableCompensation`, `simulatedLatencyMs`, `rateLimitEnabled`).
- `POST /api/provider/restock` — Khôi phục tồn kho mặc định (`SP01: 10`, `SP02: 5`, `SP03: 15`).
- `POST /api/provider/reset` — Khôi phục toàn bộ trạng thái mặc định của hệ thống.
- `GET /api/registry/services` — Tra cứu dịch vụ (`?q=...&onlyRegistered=true&logFind=1`).
- `GET /api/registry/wsdl/{id}` — Sinh tài liệu WSDL XML cho dịch vụ theo ID.
- `POST /api/registry/register` | `POST /api/registry/deregister` | `DELETE /api/registry/services/{id}` — Đăng ký / hủy đăng ký / xóa dịch vụ mở rộng.
- `GET /api/logs` | `POST /api/logs/clear` — Đọc / xóa Live Trace Logs.
- `POST /services/shipping/v1/track` | `POST /services/shipping/v1/advance` — Tra cứu & chuyển trạng thái vận đơn (`READY_FOR_PICKUP` → `IN_TRANSIT` → `DELIVERED`) lưu trên MySQL.
- `GET /api/data/summary` — Tổng hợp toàn bộ dữ liệu thực từ MySQL (`soa_service_hub`): `students`, `inventory_items`, `payment_transactions`, `shipments`, `notification_logs`, `orders`, `users`.
- `POST /api/data/students` | `DELETE /api/data/students/{id}` — Thêm/cập nhật/xóa hồ sơ sinh viên trong MySQL.
- `POST /api/data/products` | `DELETE /api/data/products/{id}` — Thêm/cập nhật/xóa sản phẩm & tồn kho trong bảng `inventory_items` trên MySQL.

---

## 5. Bảng 6 tiêu chí đánh giá dịch vụ trước khi tích hợp (Bảng 2.4)

| STT | Tiêu chí | Nội dung đánh giá trong hệ thống |
| :---: | :--- | :--- |
| 1 | **Chức năng (Functionality)** | Dịch vụ giải quyết đúng bài toán nghiệp vụ độc lập, có khả năng tái sử dụng cao. |
| 2 | **Hợp đồng (Contract)** | Input/Output Schema, SLA (ms), mã lỗi chuẩn và phiên bản được công bố minh bạch trên Registry. |
| 3 | **Liên thông (Interoperability)** | Giao tiếp qua HTTP chuẩn với cả 2 định dạng `REST/JSON` và `SOAP/XML Envelope`. |
| 4 | **Bảo mật (Security)** | Tách dịch vụ xác thực dùng chung (`auth-service`) cấp Bearer Token cho các dịch vụ nghiệp vụ. |
| 5 | **Chất lượng (QoS & Resilience)** | Đảm bảo độ trễ theo SLA, có cơ chế tự phục hồi (`Self-Healing`) và toàn vẹn giao dịch (`Saga Compensation`). |
| 6 | **Bảo trì (Maintainability)** | Che giấu thay đổi cài đặt bên trong (`SQL v1 ↔ NoSQL v2`) và quản lý phiên bản an toàn. |

---

## 6. Ma trận kiểm thử lỗi thiết kế & vận hành (Theo Bảng 2.6)

| STT | Loại lỗi (Bảng 2.6) | Mức độ | Cách kích hoạt trong Demo | Kết quả quan sát khi Lỗi | Giải pháp khắc phục & Kết quả sau sửa |
| :---: | :--- | :---: | :--- | :--- | :--- |
| 1 | **Thiếu xác thực / phân quyền** | Nghiêm trọng | Gọi `student-service` hoặc `order-composite-service` khi chưa có Bearer Token. | `401 UNAUTHORIZED` (nếu bật bảo mật); nếu tắt kiểm tra Auth ở Provider sẽ bị cảnh báo lỗ hổng bypass. | Đăng nhập `auth-service` lấy Bearer Token và bật kiểm tra Token ở tầng dịch vụ → `200 OK`. |
| 2 | **Xử lý giao dịch không đầy đủ** | Nghiêm trọng | Bật *Payment thất bại* và **tắt** *Xử lý bù (Compensation)* khi gọi `order-composite-service`. | `500 PARTIAL_TRANSACTION_INCONSISTENT`; tồn kho bị trừ nhưng thanh toán hỏng. | Bật cơ chế Saga Compensation hoàn trả số lượng tồn kho tự động → `402 PAYMENT_FAILED_COMPENSATED` (tồn kho giữ nguyên). |
| 3 | **Không xử lý mất kết nối** | Nặng | Tắt `Weather-Node-1` và **tắt** `Self-Healing`. | `504 GATEWAY_TIMEOUT`. | Bật `Self-Healing` định tuyến tự động sang `Weather-Node-2` → `200 OK` (trong suốt với Consumer). |
| 4 | **Thay đổi giao diện không tương thích** | Nặng | Bật *Breaking Change* ở `student-service` (đổi `fullName` → `hoVaTen`). | `422 CONTRACT_MISMATCH` cảnh báo phá vỡ hợp đồng Consumer. | Giữ tương thích hợp đồng `v1` (hoặc phát hành endpoint phiên bản `v2` riêng) → `200 OK`. |
| 5 | **Thông tin đăng ký lỗi thời** | Nặng | Bật *Stale Endpoint* làm Registry trỏ tới `/services/student/v0/deprecated-endpoint`. | Consumer Bind theo Registry và bị lỗi `404 STALE_ENDPOINT`. | Đồng bộ cập nhật địa chỉ `/services/student/v1/lookup` trên Service Registry → `200 OK`. |
| 6 | **Quá tải / Thiếu kiểm soát QoS** | QoS | Bật *Rate Limit* (5 req/10s) và gửi 6 request liên tiếp (`Stress Test`). | Gateway chặn request vượt ngưỡng bằng `429 TOO_MANY_REQUESTS`. | Giới hạn tốc độ bảo vệ tài nguyên dịch vụ, tắt/nới ngưỡng khi bình thường → `200 OK`. |
