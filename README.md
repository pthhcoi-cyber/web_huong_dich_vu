# SOA Service Hub — Demo Kiến trúc Hướng Dịch vụ (Spring Boot & Web Frontend)

Ứng dụng web tương tác minh họa kiến trúc hướng dịch vụ (**SOA**) với các dịch vụ thực tế thường gặp: **Auth**, **Payment Gateway (VNPay/MoMo)**, **Notification (Email/SMS/Push)**, **Shipping (GHN/GHTK/Viettel Post)**, **Weather Forecast**, **User/Student Profile (v1/v2)** và **Order Checkout (điều phối 4 bước + hoàn kho Saga)**.

Hệ thống được tách thành **2 thư mục độc lập**:
- `backend/`: **Spring Boot 3 (Java 17)** — cổng `8080`
- `frontend/`: **Web Frontend (HTML/CSS/JS + Node Static Server)** — cổng `3000`

---

## Yêu cầu môi trường

- **Backend**: Java 17+ và Apache Maven 3.8+
- **Cơ sở dữ liệu**: MySQL Server 8.0+ (cổng `3306`, xem được trực tiếp trên **MySQL Workbench**)
- **Frontend**: Node.js (không cần `npm install` thêm thư viện ngoài)

### Kết nối MySQL Workbench

- **Schema**: `soa_service_hub` (tự động khởi tạo bảng và dữ liệu mẫu khi chạy Backend)
- **Host / Port**: `localhost:3306`
- **Username / Password**: `root` / `root` (cấu hình trong `backend/src/main/resources/application.properties`)
- **9 bảng dữ liệu**: `users`, `students`, `inventory_items`, `orders`, `payment_transactions`, `shipments`, `notification_logs`, `registry_services`, `trace_logs`
- Khi chạy `mvn test`, backend dùng **H2 in-memory** riêng (`backend/src/test/resources/application.properties`) nên không ảnh hưởng dữ liệu thật trong MySQL.

---

## 1. Lệnh chạy Backend (Spring Boot - cổng `8080`)

Mở terminal thứ nhất và chạy:

```bash
cd backend
mvn spring-boot:run
```

Hoặc build file `.jar` rồi chạy:

```bash
cd backend
mvn clean package
java -jar target/soa-demo-backend-1.0.0.jar
```

Chạy kiểm thử tự động Backend:

```bash
cd backend
mvn test
```

> Backend khởi chạy tại: `http://localhost:8080`

---

## 2. Lệnh chạy Frontend (Web UI - cổng `3000`)

Mở terminal thứ hai và chạy:

```bash
cd frontend
node server.js
```

Hoặc dùng `npm.cmd` (trên Windows PowerShell nếu bị chặn `npm.ps1`):

```bash
cd frontend
npm.cmd start
```

> Sau đó mở trình duyệt tại: `http://localhost:3000`

---

## 3. Tài khoản đăng nhập nhanh theo từng vai trò

Mật khẩu chung cho các tài khoản mẫu là `123456` (hoặc tự đăng ký tài khoản mới ngay trên màn hình Đăng ký):

| Vai trò | Tên đăng nhập | Mật khẩu | Không gian màn hình riêng (3 mục / vai trò) |
| :--- | :--- | :--- | :--- |
| **Nhà cung cấp (Provider)** | `provider` | `123456` | `Vận hành Dịch vụ` · `Quản trị Dữ liệu MySQL` · `Thống kê & Doanh thu` |
| **Quản trị Danh mục (Registry)** | `registry` | `123456` | `Danh mục & Tìm kiếm` · `Hợp đồng JSON / WSDL` · `Nhật ký Register & Find` |
| **Ứng dụng Khách (Consumer)** | `consumer` | `123456` | `Gọi & Sử dụng Dịch vụ` · `Đặt hàng & Điều phối` · `Biên lai & Vận đơn` |
| **Giám sát & Kiểm thử (Operations)** | `tester` | `123456` | `Giả lập 6 Sự cố & Phục hồi` · `Giám sát SLA & Live Trace` · `Kiểm thử Tải & QoS` |

> Mỗi vai trò sở hữu thanh Sidebar, bảng màu nhận diện và các màn hình nghiệp vụ tách biệt hoàn toàn (không trùng lặp nội dung). Để chuyển vai trò trực tiếp, nhấn thẻ tài khoản ở Sidebar hoặc nút **⇄ Đổi vai trò** trên thanh tiêu đề.

---

## 4. Cấu trúc thư mục

```text
web_huong_dich_vu/
├── backend/                          # Backend Spring Boot 3 (Java 17, cổng 8080)
│   ├── pom.xml
│   └── src/
│       ├── main/java/vn/edu/soa/
│       │   ├── SoaApplication.java
│       │   ├── config/CorsConfig.java
│       │   ├── controller/
│       │   │   ├── AuthController.java
│       │   │   ├── DataManagementController.java
│       │   │   ├── LogsController.java
│       │   │   ├── ProviderController.java
│       │   │   ├── RegistryController.java
│       │   │   └── SoaServicesController.java
│       │   ├── entity/               # 9 JPA Entities ánh xạ MySQL (users, students, inventory_items, ...)
│       │   ├── model/
│       │   ├── repository/           # 9 Spring Data JPA Repositories
│       │   ├── service/SoaStateService.java
│       │   └── util/SoapXmlHelper.java
│       ├── main/resources/application.properties  # Kết nối MySQL soa_service_hub
│       ├── test/resources/application.properties  # H2 in-memory cho mvn test
│       └── test/java/vn/edu/soa/SoaBackendTests.java
├── frontend/                         # Frontend Web UI (cổng 3000)
│   ├── package.json
│   ├── server.js
│   └── public/
│       ├── index.html
│       ├── styles.css
│       └── app.js
├── DAC_TA_HE_THONG.md                # Tài liệu đặc tả hệ thống tách riêng
└── README.md
```
