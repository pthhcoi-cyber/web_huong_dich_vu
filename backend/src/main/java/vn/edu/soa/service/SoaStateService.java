package vn.edu.soa.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.soa.entity.*;
import vn.edu.soa.model.*;
import vn.edu.soa.repository.*;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * SOA domain state & persistence service backed by MySQL 8.0 via Spring Data JPA.
 */
@Service
public class SoaStateService {

    private static final int MAX_TRACE_LOGS = 80;
    private static final int RATE_LIMIT_MAX_PER_10S = 5;
    private static final int CB_FAILURE_THRESHOLD = 3;
    private static final long CB_OPEN_COOLDOWN_MS = 15_000L;
    private static final long CACHE_TTL_MS = 30_000L;
    private static final Set<String> CORE_SERVICE_IDS = Set.of(
            "auth-service",
            "student-service",
            "weather-service",
            "payment-service",
            "notification-service",
            "shipping-service",
            "order-composite-service"
    );
    public static final Set<String> VALID_ROLES = Set.of(
            "PROVIDER", "REGISTRY", "CONSUMER", "GOVERNANCE"
    );

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final InventoryRepository inventoryRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationRepository notificationRepository;
    private final ShipmentRepository shipmentRepository;
    private final TraceLogRepository traceLogRepository;
    private final ServiceRegistryRepository serviceRegistryRepository;
    private final ObjectMapper objectMapper;

    private final SecureRandom secureRandom = new SecureRandom();
    private final ProviderConfig providerConfig = new ProviderConfig();
    private final Map<String, WeatherInfo> weatherDb = new LinkedHashMap<>();
    private final Map<String, TokenInfo> issuedTokens = new ConcurrentHashMap<>();
    private final Map<String, String> studioSessions = new ConcurrentHashMap<>();
    private final Map<String, CircuitBreakerState> circuitBreakers = new ConcurrentHashMap<>();
    private final Map<String, CachedServiceResponse> responseCache = new ConcurrentHashMap<>();
    private final Map<String, List<ServiceLine>> serviceLines = new ConcurrentHashMap<>();
    private final AtomicLong cacheHits = new AtomicLong(0);
    private final AtomicLong cacheMisses = new AtomicLong(0);
    private final Deque<Long> rateLimitWindow = new ArrayDeque<>();
    private final AtomicLong traceSeq = new AtomicLong(System.currentTimeMillis());

    public SoaStateService(
            UserRepository userRepository,
            StudentRepository studentRepository,
            InventoryRepository inventoryRepository,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            NotificationRepository notificationRepository,
            ShipmentRepository shipmentRepository,
            TraceLogRepository traceLogRepository,
            ServiceRegistryRepository serviceRegistryRepository,
            ObjectMapper objectMapper) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.inventoryRepository = inventoryRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.notificationRepository = notificationRepository;
        this.shipmentRepository = shipmentRepository;
        this.traceLogRepository = traceLogRepository;
        this.serviceRegistryRepository = serviceRegistryRepository;
        this.objectMapper = objectMapper;
        initWeatherData();
    }

    private void initWeatherData() {
        weatherDb.put("Ha Noi", new WeatherInfo("Ha Noi", 24, 72, "Mây rải rác, gió nhẹ", 12));
        weatherDb.put("TP.HCM", new WeatherInfo("TP.HCM", 33, 68, "Nắng ấm, chiều có mưa dông nhẹ", 15));
        weatherDb.put("Da Nang", new WeatherInfo("Da Nang", 29, 75, "Trời quang, nắng dịu", 18));
        weatherDb.put("Can Tho", new WeatherInfo("Can Tho", 31, 80, "Ẩm, có nắng xen kẽ", 10));
        weatherDb.put("Hai Phong", new WeatherInfo("Hai Phong", 25, 78, "Mát mẻ, gió biển", 20));
    }

    @PostConstruct
    @Transactional
    public void seedDatabaseOnStartup() {
        if (userRepository.count() == 0) {
            String now = Instant.now().toString();
            userRepository.saveAll(List.of(
                    new UserEntity("provider", "123456", "Nguyễn Văn An", "PROVIDER", "University & IAM Provider", now),
                    new UserEntity("registry", "123456", "Trần Thị Bình", "REGISTRY", "SOA Registry Authority", now),
                    new UserEntity("consumer", "123456", "Lê Minh Châu", "CONSUMER", "Web & Mobile Portal", now),
                    new UserEntity("tester", "123456", "Phạm Hoàng Dũng", "GOVERNANCE", "SOA Governance & QA Lab", now),
                    new UserEntity("admin", "admin123", "Quản trị viên Hệ thống", "GOVERNANCE", "SOA Governance Admin", now),
                    new UserEntity("student", "sv123", "Sinh viên Tra cứu", "CONSUMER", "Student Self-Service", now)
            ));
        }
        if (studentRepository.count() == 0) {
            seedDefaultStudents();
        }
        if (inventoryRepository.count() == 0) {
            seedDefaultInventory();
        }
        if (serviceRegistryRepository.count() == 0) {
            for (ServiceMetadata svc : buildInitialServices()) {
                serviceRegistryRepository.save(toEntity(svc, 0));
            }
        }
    }

    private void seedDefaultStudents() {
        studentRepository.saveAll(List.of(
                new StudentEntity("SV001", "Nguyễn Minh Anh", "CNTT-K18A", "Kỹ thuật phần mềm", 3.68, "Đang học"),
                new StudentEntity("SV002", "Trần Quốc Bảo", "CNTT-K18B", "Hệ thống thông tin", 3.42, "Đang học"),
                new StudentEntity("SV003", "Lê Thị Thu Hà", "KTPM-K19", "Kiến trúc hướng dịch vụ", 3.85, "Đang học"),
                new StudentEntity("SV004", "Phạm Hoàng Nam", "ATBM-K18", "An toàn thông tin", 3.15, "Bảo lưu"),
                new StudentEntity("SV005", "Vũ Ngọc Khánh", "CNTT-K19C", "Khoa học dữ liệu", 3.74, "Đang học")
        ));
    }

    private void seedDefaultInventory() {
        inventoryRepository.saveAll(List.of(
                new InventoryEntity("SP01", "Laptop SOA Workstation", 10, 22_000_000L),
                new InventoryEntity("SP02", "Server Edge Node Mini", 5, 15_000_000L),
                new InventoryEntity("SP03", "Gateway Security Appliance", 15, 4_500_000L)
        ));
    }

    private List<ServiceMetadata> buildInitialServices() {
        List<ServiceMetadata> list = new ArrayList<>();

        ServiceMetadata auth = new ServiceMetadata();
        auth.setId("auth-service");
        auth.setName("Dịch vụ Xác thực dùng chung (Auth Service)");
        auth.setCategory("Hạ tầng dùng chung");
        auth.setProviderName("IAM Security Provider");
        auth.setVersion("1.0.0");
        auth.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        auth.setEndpoint("/services/auth/v1/token");
        auth.setActualEndpoint("/services/auth/v1/token");
        auth.setRegistered(true);
        auth.setStatus("UP");
        auth.setRequiresAuth(false);
        auth.setCostPerCall("0 VND (Nội bộ)");
        auth.setDescription("Đăng nhập, cấp phát Bearer Token và xác minh quyền truy cập dùng chung cho các dịch vụ khác.");
        auth.setContract(new ServiceContract(
                "POST",
                orderedMap("username", "string (consumer | admin | guest)", "password", "string"),
                orderedMap("token", "string", "role", "string", "expiresInSec", "number"),
                List.of("400 BAD_REQUEST", "401 INVALID_CREDENTIALS"),
                80
        ));
        auth.setEvaluation(new ServiceEvaluation(
                "Đạt - Cấp và xác minh token tập trung",
                "Rõ ràng - Schema đầu vào/ra và mã lỗi chuẩn",
                "Hỗ trợ REST/JSON và SOAP/XML",
                "Token kèm phân quyền RBAC",
                "Độ trễ < 80ms, xử lý lỗi 401 rõ ràng",
                "Quản lý tập trung tại IAM Provider v1.0.0"
        ));
        list.add(auth);

        ServiceMetadata student = new ServiceMetadata();
        student.setId("student-service");
        student.setName("Dịch vụ Tra cứu hồ sơ (Profile / Student)");
        student.setCategory("Quản lý hồ sơ");
        student.setProviderName("University Core Provider");
        student.setVersion("1.0.0");
        student.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        student.setEndpoint("/services/student/v1/lookup");
        student.setActualEndpoint("/services/student/v1/lookup");
        student.setRegistered(true);
        student.setStatus("UP");
        student.setRequiresAuth(true);
        student.setCostPerCall("100 VND / lượt");
        student.setDescription("Truy xuất hồ sơ từ MySQL, hỗ trợ song song phiên bản v1 và v2.");
        Map<String, String> studentOut = new LinkedHashMap<>();
        studentOut.put("studentId", "string");
        studentOut.put("fullName", "string");
        studentOut.put("className", "string");
        studentOut.put("major", "string");
        studentOut.put("gpa", "number");
        studentOut.put("status", "string");
        student.setContract(new ServiceContract(
                "POST",
                orderedMap("studentId", "string (SV001 - SV005)"),
                studentOut,
                List.of("400 MISSING_ID", "401 UNAUTHORIZED", "404 STUDENT_NOT_FOUND", "422 CONTRACT_MISMATCH"),
                120
        ));
        student.setEvaluation(new ServiceEvaluation(
                "Đạt - Tra cứu đúng hồ sơ theo mã",
                "Đạt - Có schema dữ liệu & 4 mã lỗi chuẩn",
                "Hỗ trợ đa nền tảng JSON & SOAP XML",
                "Yêu cầu Bearer Token từ Auth Service",
                "Phản hồi ổn định từ MySQL",
                "Hỗ trợ nâng cấp phiên bản v1 và v2 song song"
        ));
        list.add(student);

        ServiceMetadata weather = new ServiceMetadata();
        weather.setId("weather-service");
        weather.setName("Dịch vụ Dự báo thời tiết (Weather Forecast)");
        weather.setCategory("Dịch vụ công cộng (Đa kênh)");
        weather.setProviderName("Meteo Open Provider");
        weather.setVersion("1.2.0");
        weather.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        weather.setEndpoint("/services/weather/v1/forecast");
        weather.setActualEndpoint("/services/weather/v1/forecast");
        weather.setBackupEndpoint("/services/weather/v1/forecast-replica");
        weather.setRegistered(true);
        weather.setStatus("UP");
        weather.setRequiresAuth(false);
        weather.setCostPerCall("Miễn phí (Public)");
        weather.setDescription("Cung cấp nhiệt độ, độ ẩm, thời tiết cho Web, Mobile, Desktop với Node dự phòng tự phục hồi.");
        Map<String, String> weatherOut = new LinkedHashMap<>();
        weatherOut.put("city", "string");
        weatherOut.put("temperatureC", "number");
        weatherOut.put("humidityPercent", "number");
        weatherOut.put("condition", "string");
        weatherOut.put("servedByNode", "string");
        weather.setContract(new ServiceContract(
                "POST",
                orderedMap("city", "string (Ha Noi | TP.HCM | Da Nang | Can Tho | Hai Phong)"),
                weatherOut,
                List.of("400 MISSING_CITY", "404 CITY_NOT_SUPPORTED", "504 GATEWAY_TIMEOUT"),
                150
        ));
        weather.setEvaluation(new ServiceEvaluation(
                "Đạt - Phục vụ đồng thời Web, Mobile, Desktop",
                "Đạt - Hợp đồng ổn định cho bên sử dụng",
                "Chuẩn HTTP + JSON / XML",
                "Dữ liệu công khai, bảo vệ bằng Rate Limit",
                "Có Node-2 dự phòng tự phục hồi khi Node-1 lỗi",
                "Theo dõi sức khỏe định kỳ qua Registry"
        ));
        list.add(weather);

        ServiceMetadata order = new ServiceMetadata();
        order.setId("order-composite-service");
        order.setName("Dịch vụ Đặt hàng tổng hợp (Order Orchestrator)");
        order.setCategory("Nghiệp vụ tổng hợp");
        order.setProviderName("E-Commerce Orchestrator");
        order.setVersion("1.1.0");
        order.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        order.setEndpoint("/services/order/v1/checkout");
        order.setActualEndpoint("/services/order/v1/checkout");
        order.setRegistered(true);
        order.setStatus("UP");
        order.setRequiresAuth(true);
        order.setCostPerCall("500 VND / giao dịch");
        order.setDescription("Điều phối 4 bước: Kho -> Thanh toán -> Vận đơn -> Thông báo và hoàn kho tự động khi thanh toán lỗi.");
        Map<String, String> orderIn = new LinkedHashMap<>();
        orderIn.put("productId", "string (SP01 | SP02 | SP03)");
        orderIn.put("quantity", "number (> 0)");
        orderIn.put("address", "string");
        Map<String, String> orderOut = new LinkedHashMap<>();
        orderOut.put("orderId", "string");
        orderOut.put("status", "string");
        orderOut.put("steps", "array");
        orderOut.put("totalAmountVnd", "number");
        order.setContract(new ServiceContract(
                "POST",
                orderIn,
                orderOut,
                List.of("400 INVALID_ORDER", "401 UNAUTHORIZED", "409 OUT_OF_STOCK", "402 PAYMENT_FAILED_COMPENSATED", "500 PARTIAL_TRANSACTION_INCONSISTENT"),
                300
        ));
        order.setEvaluation(new ServiceEvaluation(
                "Đạt - Điều phối 4 dịch vụ thành phần",
                "Đạt - Mô tả rõ trạng thái từng bước & hoàn tiền",
                "REST/JSON & SOAP/XML",
                "Truyền xác thực xuyên suốt chuỗi gọi",
                "Đảm bảo toàn vẹn giao dịch lưu MySQL",
                "Tách biệt logic điều phối khỏi dịch vụ con"
        ));
        list.add(order);

        ServiceMetadata payment = new ServiceMetadata();
        payment.setId("payment-service");
        payment.setName("Dịch vụ Cổng thanh toán (Payment Gateway)");
        payment.setCategory("Tài chính & Thanh toán");
        payment.setProviderName("VNPay / MoMo Gateway");
        payment.setVersion("1.0.0");
        payment.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        payment.setEndpoint("/services/payment/v1/charge");
        payment.setActualEndpoint("/services/payment/v1/charge");
        payment.setRegistered(true);
        payment.setStatus("UP");
        payment.setRequiresAuth(true);
        payment.setCostPerCall("0.5% phí giao dịch");
        payment.setDescription("Thanh toán trực tuyến qua VNPay, MoMo, Visa hoặc Ví nội bộ và lưu biên lai giao dịch vào MySQL.");
        payment.setContract(new ServiceContract(
                "POST",
                orderedMap("amountVnd", "number (> 0)", "method", "string (VNPAY | MOMO | VISA | WALLET)", "orderRef", "string"),
                orderedMap("transactionId", "string", "status", "string", "method", "string", "amountVnd", "number", "feeVnd", "number"),
                List.of("400 INVALID_AMOUNT", "401 UNAUTHORIZED", "402 PAYMENT_DECLINED"),
                120
        ));
        payment.setEvaluation(new ServiceEvaluation(
                "Đạt - Hỗ trợ đa phương thức thanh toán",
                "Rõ ràng - Có mã lỗi 402 khi giao dịch bị từ chối",
                "REST/JSON & SOAP/XML",
                "Bắt buộc Bearer Token xác thực",
                "SLA < 120ms, lưu lịch sử giao dịch MySQL",
                "Tách biệt cổng thanh toán qua adapter chuẩn"
        ));
        list.add(payment);

        ServiceMetadata notify = new ServiceMetadata();
        notify.setId("notification-service");
        notify.setName("Dịch vụ Thông báo đa kênh (Notification Hub)");
        notify.setCategory("Hạ tầng giao tiếp");
        notify.setProviderName("OmniNotify Provider");
        notify.setVersion("1.0.0");
        notify.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        notify.setEndpoint("/services/notification/v1/send");
        notify.setActualEndpoint("/services/notification/v1/send");
        notify.setRegistered(true);
        notify.setStatus("UP");
        notify.setRequiresAuth(false);
        notify.setCostPerCall("20 VND / tin");
        notify.setDescription("Gửi thông báo xác nhận đơn hàng, OTP, cảnh báo qua Email, SMS hoặc Push Notification.");
        notify.setContract(new ServiceContract(
                "POST",
                orderedMap("channel", "string (EMAIL | SMS | PUSH)", "recipient", "string", "title", "string", "message", "string"),
                orderedMap("messageId", "string", "channel", "string", "recipient", "string", "status", "string", "deliveredAt", "string"),
                List.of("400 MISSING_RECIPIENT"),
                90
        ));
        notify.setEvaluation(new ServiceEvaluation(
                "Đạt - Gửi Email, SMS, Push qua 1 API thống nhất",
                "Rõ ràng - Schema đầu vào/ra ngắn gọn",
                "REST/JSON & SOAP/XML",
                "Lưu nhật ký tin nhắn đã gửi vào MySQL",
                "Độ trễ < 90ms",
                "Dễ mở rộng thêm kênh mới"
        ));
        list.add(notify);

        ServiceMetadata shipping = new ServiceMetadata();
        shipping.setId("shipping-service");
        shipping.setName("Dịch vụ Vận chuyển & Theo dõi (Shipping & Tracking)");
        shipping.setCategory("Logistics & Giao nhận");
        shipping.setProviderName("VietLogistics Hub");
        shipping.setVersion("1.0.0");
        shipping.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        shipping.setEndpoint("/services/shipping/v1/quote");
        shipping.setActualEndpoint("/services/shipping/v1/quote");
        shipping.setRegistered(true);
        shipping.setStatus("UP");
        shipping.setRequiresAuth(false);
        shipping.setCostPerCall("Miễn phí tra cứu");
        shipping.setDescription("Tính cước, tạo mã vận đơn cho GHN, GHTK, Viettel Post và theo dõi hành trình giao hàng.");
        Map<String, String> shipIn = new LinkedHashMap<>();
        shipIn.put("city", "string (Ha Noi | TP.HCM | Da Nang | Can Tho | Hai Phong)");
        shipIn.put("weightKg", "number (> 0)");
        shipIn.put("carrier", "string (GHN | GHTK | VIETTEL_POST)");
        Map<String, String> shipOut = new LinkedHashMap<>();
        shipOut.put("trackingCode", "string");
        shipOut.put("carrier", "string");
        shipOut.put("shippingFeeVnd", "number");
        shipOut.put("estimatedDays", "number");
        shipOut.put("status", "string");
        shipping.setContract(new ServiceContract(
                "POST",
                shipIn,
                shipOut,
                List.of("400 INVALID_SHIPPING_REQUEST"),
                110
        ));
        shipping.setEvaluation(new ServiceEvaluation(
                "Đạt - Báo giá và tạo vận đơn tức thì",
                "Rõ ràng - Chuẩn hóa đầu ra mã vận đơn",
                "REST/JSON & SOAP/XML",
                "Dữ liệu báo giá công khai",
                "Độ trễ < 110ms",
                "Lưu vận đơn & cập nhật trạng thái giao hàng"
        ));
        list.add(shipping);

        return list;
    }

    private Map<String, String> orderedMap(String... kv) {
        Map<String, String> m = new LinkedHashMap<>();
        for (int i = 0; i + 1 < kv.length; i += 2) {
            m.put(kv[i], kv[i + 1]);
        }
        return m;
    }

    @Transactional
    public synchronized void resetAllState(boolean logReset) {
        serviceRegistryRepository.deleteAll();
        for (ServiceMetadata svc : buildInitialServices()) {
            serviceRegistryRepository.save(toEntity(svc, 0));
        }
        providerConfig.resetDefaults();
        rateLimitWindow.clear();
        circuitBreakers.clear();
        clearServiceCache();
        orderRepository.deleteAll();
        inventoryRepository.deleteAll();
        seedDefaultInventory();

        if (logReset) {
            addTraceLog(
                    "REGISTER",
                    "System Reset",
                    "All SOA Components",
                    "INTERNAL",
                    200,
                    1,
                    "Khôi phục trạng thái mặc định của hệ thống trong MySQL",
                    Map.of(),
                    Map.of("reset", true)
            );
        }
    }

    @Transactional
    public synchronized List<InventoryItem> restockInventory() {
        for (InventoryEntity item : inventoryRepository.findAll()) {
            if ("SP01".equals(item.getProductId())) item.setStock(10);
            else if ("SP02".equals(item.getProductId())) item.setStock(5);
            else if ("SP03".equals(item.getProductId())) item.setStock(15);
            else if (item.getStock() < 10) item.setStock(10);
            inventoryRepository.save(item);
        }
        addTraceLog(
                "REGISTER",
                "Inventory Provider",
                "MySQL Inventory Table",
                "INTERNAL",
                200,
                2,
                "Nhập bổ sung tồn kho trong MySQL",
                Map.of(),
                Map.of("restocked", true)
        );
        return getInventorySnapshot();
    }

    @Transactional
    public synchronized TraceLogEntry addTraceLog(
            String stepType,
            String actor,
            String target,
            String protocol,
            int statusCode,
            long latencyMs,
            String summary,
            Object requestPayload,
            Object responsePayload) {
        TraceLogEntity entity = new TraceLogEntity();
        entity.setId("LOG-" + System.currentTimeMillis() + "-" + secureRandom.nextInt(1000));
        entity.setTimestamp(Instant.now().toString());
        entity.setStepType(stepType);
        entity.setActor(actor);
        entity.setTarget(target);
        entity.setProtocol(protocol);
        entity.setStatusCode(statusCode);
        entity.setLatencyMs(latencyMs);
        entity.setSummary(summary != null && summary.length() > 500 ? summary.substring(0, 500) : summary);
        entity.setRequestPayloadJson(toJsonSafe(requestPayload));
        entity.setResponsePayloadJson(toJsonSafe(responsePayload));
        entity.setSeqOrder(traceSeq.incrementAndGet());
        traceLogRepository.save(entity);
        recordServiceCallStat(target);
        return toTraceModel(entity);
    }

    @Transactional
    public synchronized void incrementServiceCallStat(String serviceId) {
        if (serviceId == null || serviceId.isBlank()) return;
        serviceRegistryRepository.findById(serviceId.trim()).ifPresent(e -> {
            e.setCallCount(e.getCallCount() + 1);
            serviceRegistryRepository.save(e);
        });
    }

    private void recordServiceCallStat(String target) {
        if (target == null) return;
        String lower = target.toLowerCase();
        String svcId = null;
        if (lower.contains("order")) svcId = "order-composite-service";
        else if (lower.contains("auth")) svcId = "auth-service";
        else if (lower.contains("student")) svcId = "student-service";
        else if (lower.contains("weather")) svcId = "weather-service";
        else if (lower.contains("payment")) svcId = "payment-service";
        else if (lower.contains("notification")) svcId = "notification-service";
        else if (lower.contains("shipping")) svcId = "shipping-service";
        if (svcId != null) {
            incrementServiceCallStat(svcId);
            return;
        }
        // Match dynamically registered services by id or display name
        for (ServiceRegistryEntity e : serviceRegistryRepository.findAll()) {
            String eid = e.getId() == null ? "" : e.getId().toLowerCase();
            String ename = e.getName() == null ? "" : e.getName().toLowerCase();
            if ((!eid.isEmpty() && lower.contains(eid)) || (!ename.isEmpty() && lower.contains(ename))) {
                e.setCallCount(e.getCallCount() + 1);
                serviceRegistryRepository.save(e);
                return;
            }
        }
    }

    public List<TraceLogEntry> getLogs() {
        List<TraceLogEntity> entities = traceLogRepository.findTop80ByOrderBySeqOrderDesc();
        List<TraceLogEntry> list = new ArrayList<>(entities.size());
        for (TraceLogEntity e : entities) {
            list.add(toTraceModel(e));
        }
        return list;
    }

    @Transactional
    public void clearLogs() {
        traceLogRepository.deleteAll();
    }

    public List<ServiceMetadata> findServices(String query, boolean onlyRegistered) {
        String q = query == null ? "" : query.trim().toLowerCase();
        List<ServiceMetadata> result = new ArrayList<>();
        for (ServiceRegistryEntity e : serviceRegistryRepository.findAll()) {
            if (onlyRegistered && !e.isRegistered()) continue;
            if (!q.isEmpty()) {
                boolean matches = containsIgnoreCase(e.getName(), q)
                        || containsIgnoreCase(e.getCategory(), q)
                        || containsIgnoreCase(e.getDescription(), q)
                        || containsIgnoreCase(e.getId(), q);
                if (!matches) continue;
            }
            result.add(toMetadataModel(e));
        }
        return result;
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase().contains(lowerQuery);
    }

    public ServiceMetadata findById(String id) {
        if (id == null) return null;
        return serviceRegistryRepository.findById(id).map(this::toMetadataModel).orElse(null);
    }

    public ServiceMetadata findCustomServiceByEndpoint(String endpoint) {
        for (ServiceRegistryEntity e : serviceRegistryRepository.findAll()) {
            if (Objects.equals(e.getEndpoint(), endpoint) && !CORE_SERVICE_IDS.contains(e.getId())) {
                return toMetadataModel(e);
            }
        }
        return null;
    }

    @Transactional
    public synchronized RegisterResult registerOrCreateService(Map<String, Object> body) {
        String id = str(body.get("id"));
        Optional<ServiceRegistryEntity> existingOpt = serviceRegistryRepository.findById(id);
        if (existingOpt.isPresent()) {
            ServiceRegistryEntity existing = existingOpt.get();
            existing.setRegistered(true);
            String status = str(body.get("status"));
            existing.setStatus(status.isEmpty() ? "UP" : status);
            serviceRegistryRepository.save(existing);
            return new RegisterResult(false, toMetadataModel(existing));
        }

        String name = str(body.get("name"));
        String endpoint = str(body.get("endpoint"));
        if (id.isEmpty() || name.isEmpty() || endpoint.isEmpty()) {
            return null;
        }

        String category = nonEmptyOr(str(body.get("category")), "Dịch vụ mở rộng");
        String providerName = nonEmptyOr(str(body.get("providerName")), "Custom Provider");
        String version = nonEmptyOr(str(body.get("version")), "1.0.0");
        boolean requiresAuth = Boolean.TRUE.equals(body.get("requiresAuth"))
                || "true".equalsIgnoreCase(str(body.get("requiresAuth")));
        String costPerCall = nonEmptyOr(str(body.get("costPerCall")), "Miễn phí");
        String description = nonEmptyOr(str(body.get("description")), "Dịch vụ đăng ký động lưu trong MySQL.");

        ServiceMetadata newSvc = new ServiceMetadata();
        newSvc.setId(id);
        newSvc.setName(name);
        newSvc.setCategory(category);
        newSvc.setProviderName(providerName);
        newSvc.setVersion(version);
        newSvc.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        newSvc.setEndpoint(endpoint);
        newSvc.setActualEndpoint(endpoint);
        newSvc.setRegistered(true);
        newSvc.setStatus("UP");
        newSvc.setRequiresAuth(requiresAuth);
        newSvc.setCostPerCall(costPerCall);
        newSvc.setDescription(description);
        newSvc.setContract(new ServiceContract(
                "POST",
                orderedMap("message", "string"),
                orderedMap("reply", "string", "provider", "string"),
                List.of("400 BAD_REQUEST"),
                100
        ));
        newSvc.setEvaluation(new ServiceEvaluation(
                "Dịch vụ tùy biến mới đăng ký",
                "Đã công bố trên Registry",
                "REST/JSON & SOAP/XML",
                requiresAuth ? "Yêu cầu Bearer Token" : "Mở công khai",
                "Đang theo dõi",
                "Quản lý bởi " + providerName
        ));
        serviceRegistryRepository.save(toEntity(newSvc, 0));
        return new RegisterResult(true, newSvc);
    }

    @Transactional
    public synchronized ServiceMetadata deregisterService(String id) {
        Optional<ServiceRegistryEntity> opt = serviceRegistryRepository.findById(id);
        if (opt.isEmpty()) return null;
        ServiceRegistryEntity e = opt.get();
        e.setRegistered(false);
        serviceRegistryRepository.save(e);
        return toMetadataModel(e);
    }

    @Transactional
    public synchronized String deleteCustomService(String id) {
        if (id == null || id.isBlank()) return "NOT_FOUND";
        String cleanId = id.trim();
        if (CORE_SERVICE_IDS.contains(cleanId)) return "CORE_PROTECTED";
        if (!serviceRegistryRepository.existsById(cleanId)) return "NOT_FOUND";
        serviceRegistryRepository.deleteById(cleanId);
        return "DELETED";
    }

    public synchronized Map<String, Object> getProviderStateSnapshot() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("providerConfig", snapshotProviderConfig());
        result.put("inventory", getInventorySnapshot());
        result.put("services", findServices(null, false));
        result.put("orders", getOrdersSnapshot());

        Map<String, Integer> stats = new LinkedHashMap<>();
        for (ServiceRegistryEntity e : serviceRegistryRepository.findAll()) {
            if (e.getCallCount() > 0) stats.put(e.getId(), e.getCallCount());
        }
        result.put("serviceStats", stats);
        result.put("activeTokensCount", issuedTokens.size());
        result.put("circuitBreakers", getCircuitBreakersSnapshot());
        result.put("cacheStats", getCacheStatsSnapshot());
        return result;
    }

    public synchronized ProviderConfig snapshotProviderConfig() {
        ProviderConfig copy = new ProviderConfig();
        copy.setStudentStorageEngine(providerConfig.getStudentStorageEngine());
        copy.setStudentBreakingChange(providerConfig.isStudentBreakingChange());
        copy.setWeatherPrimaryUp(providerConfig.isWeatherPrimaryUp());
        copy.setWeatherBackupUp(providerConfig.isWeatherBackupUp());
        copy.setWeatherSelfHealing(providerConfig.isWeatherSelfHealing());
        copy.setAuthEnforced(providerConfig.isAuthEnforced());
        copy.setOrderPaymentFail(providerConfig.isOrderPaymentFail());
        copy.setOrderEnableCompensation(providerConfig.isOrderEnableCompensation());
        copy.setSimulatedLatencyMs(providerConfig.getSimulatedLatencyMs());
        copy.setRateLimitEnabled(providerConfig.isRateLimitEnabled());
        copy.setCircuitBreakerEnabled(providerConfig.isCircuitBreakerEnabled());
        copy.setResponseCacheEnabled(providerConfig.isResponseCacheEnabled());
        return copy;
    }

    public List<InventoryItem> getInventorySnapshot() {
        List<InventoryItem> list = new ArrayList<>();
        for (InventoryEntity e : inventoryRepository.findAll()) {
            list.add(new InventoryItem(e.getProductId(), e.getName(), e.getStock(), e.getPriceVnd()));
        }
        list.sort(Comparator.comparing(InventoryItem::getProductId));
        return list;
    }

    public List<OrderRecord> getOrdersSnapshot() {
        List<OrderRecord> list = new ArrayList<>();
        for (OrderEntity o : orderRepository.findAllByOrderByCreatedAtDesc()) {
            list.add(new OrderRecord(o.getOrderId(), o.getProductId(), o.getProductName(),
                    o.getQuantity(), o.getTotalAmountVnd(), o.getAddress(), o.getTrackingCode(),
                    o.getStatus(), o.getCreatedAt()));
        }
        return list;
    }

    @Transactional
    public synchronized OrderRecord refundOrder(String orderId) {
        Optional<OrderEntity> opt = orderRepository.findById(orderId);
        if (opt.isEmpty()) return null;
        OrderEntity o = opt.get();
        if (!"REFUNDED".equals(o.getStatus())) {
            o.setStatus("REFUNDED");
            orderRepository.save(o);
            inventoryRepository.findById(o.getProductId()).ifPresent(item -> {
                item.setStock(item.getStock() + o.getQuantity());
                inventoryRepository.save(item);
            });
            addTraceLog(
                    "COMPENSATION",
                    "Order Orchestrator",
                    "Payment Refund + MySQL Restock",
                    "REST/JSON",
                    200,
                    4,
                    "Hoàn tiền đơn " + orderId + " và cộng lại " + o.getQuantity() + " " + o.getProductId() + " vào MySQL",
                    Map.of("orderId", orderId),
                    Map.of("status", "REFUNDED", "restoredQty", o.getQuantity())
            );
        }
        return new OrderRecord(o.getOrderId(), o.getProductId(), o.getProductName(),
                o.getQuantity(), o.getTotalAmountVnd(), o.getAddress(), o.getTrackingCode(),
                o.getStatus(), o.getCreatedAt());
    }

    @Transactional
    public synchronized Map<String, Object> updateProviderConfig(Map<String, Object> patch) {
        if (patch.containsKey("studentStorageEngine") && patch.get("studentStorageEngine") != null) {
            providerConfig.setStudentStorageEngine(String.valueOf(patch.get("studentStorageEngine")));
        }
        if (patch.containsKey("studentBreakingChange")) {
            providerConfig.setStudentBreakingChange(Boolean.TRUE.equals(patch.get("studentBreakingChange")));
        }
        if (patch.containsKey("weatherPrimaryUp")) {
            providerConfig.setWeatherPrimaryUp(Boolean.TRUE.equals(patch.get("weatherPrimaryUp")));
        }
        if (patch.containsKey("weatherBackupUp")) {
            providerConfig.setWeatherBackupUp(Boolean.TRUE.equals(patch.get("weatherBackupUp")));
        }
        if (patch.containsKey("weatherSelfHealing")) {
            providerConfig.setWeatherSelfHealing(Boolean.TRUE.equals(patch.get("weatherSelfHealing")));
        }
        if (patch.containsKey("authEnforced")) {
            providerConfig.setAuthEnforced(Boolean.TRUE.equals(patch.get("authEnforced")));
        }
        if (patch.containsKey("orderPaymentFail")) {
            providerConfig.setOrderPaymentFail(Boolean.TRUE.equals(patch.get("orderPaymentFail")));
        }
        if (patch.containsKey("orderEnableCompensation")) {
            providerConfig.setOrderEnableCompensation(Boolean.TRUE.equals(patch.get("orderEnableCompensation")));
        }
        if (patch.containsKey("simulatedLatencyMs") && patch.get("simulatedLatencyMs") instanceof Number n) {
            providerConfig.setSimulatedLatencyMs(Math.max(0, Math.min(2000, n.intValue())));
        }
        if (patch.containsKey("rateLimitEnabled")) {
            boolean enabled = Boolean.TRUE.equals(patch.get("rateLimitEnabled"));
            providerConfig.setRateLimitEnabled(enabled);
            if (!enabled) rateLimitWindow.clear();
        }
        if (patch.containsKey("circuitBreakerEnabled")) {
            boolean cbEnabled = Boolean.TRUE.equals(patch.get("circuitBreakerEnabled"));
            providerConfig.setCircuitBreakerEnabled(cbEnabled);
            if (!cbEnabled) circuitBreakers.clear();
        }
        if (patch.containsKey("responseCacheEnabled")) {
            boolean cacheEnabled = Boolean.TRUE.equals(patch.get("responseCacheEnabled"));
            providerConfig.setResponseCacheEnabled(cacheEnabled);
            if (!cacheEnabled) clearServiceCache();
        }
        // Invalidate cache if storage engine, breaking change, or node failover switches
        if (patch.containsKey("studentStorageEngine") || patch.containsKey("studentBreakingChange")
                || patch.containsKey("weatherPrimaryUp") || patch.containsKey("weatherSelfHealing")) {
            responseCache.clear();
        }

        serviceRegistryRepository.findById("weather-service").ifPresent(w -> {
            if (providerConfig.isWeatherPrimaryUp()) w.setStatus("UP");
            else if (providerConfig.isWeatherSelfHealing() && providerConfig.isWeatherBackupUp()) w.setStatus("DEGRADED");
            else w.setStatus("DOWN");
            serviceRegistryRepository.save(w);
        });

        if (patch.containsKey("studentStaleEndpoint") && patch.get("studentStaleEndpoint") instanceof Boolean stale) {
            serviceRegistryRepository.findById("student-service").ifPresent(s -> {
                s.setStaleEndpoint(stale);
                s.setEndpoint(stale ? "/services/student/v0/deprecated-endpoint" : "/services/student/v1/lookup");
                serviceRegistryRepository.save(s);
            });
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("providerConfig", snapshotProviderConfig());
        result.put("services", findServices(null, false));
        return result;
    }

    public synchronized boolean allowServiceCallWithRateLimit() {
        if (!providerConfig.isRateLimitEnabled()) return true;
        long now = System.currentTimeMillis();
        while (!rateLimitWindow.isEmpty() && now - rateLimitWindow.peekFirst() > 10_000L) {
            rateLimitWindow.removeFirst();
        }
        if (rateLimitWindow.size() >= RATE_LIMIT_MAX_PER_10S) return false;
        rateLimitWindow.addLast(now);
        return true;
    }

    // ==================== CIRCUIT BREAKER STATE MACHINE ====================

    public synchronized Map<String, Object> checkCircuitBeforeCall(String serviceId) {
        if (!providerConfig.isCircuitBreakerEnabled() || serviceId == null || serviceId.isBlank()) {
            return Map.of("allowed", true, "state", "CLOSED");
        }
        CircuitBreakerState cb = circuitBreakers.computeIfAbsent(serviceId, k -> new CircuitBreakerState());
        long now = System.currentTimeMillis();
        if ("OPEN".equals(cb.state)) {
            long elapsed = now - cb.openedAtMs;
            if (elapsed >= CB_OPEN_COOLDOWN_MS) {
                cb.state = "HALF_OPEN";
                return Map.of("allowed", true, "state", "HALF_OPEN", "failureCount", cb.failureCount, "tripCount", cb.tripCount);
            }
            long retrySec = Math.max(1L, (long) Math.ceil((CB_OPEN_COOLDOWN_MS - elapsed) / 1000.0));
            return Map.of(
                    "allowed", false,
                    "state", "OPEN",
                    "failureCount", cb.failureCount,
                    "tripCount", cb.tripCount,
                    "retryAfterSec", retrySec
            );
        }
        return Map.of("allowed", true, "state", cb.state, "failureCount", cb.failureCount, "tripCount", cb.tripCount);
    }

    public synchronized void recordCircuitOutcome(String serviceId, boolean success) {
        if (!providerConfig.isCircuitBreakerEnabled() || serviceId == null || serviceId.isBlank()) {
            return;
        }
        CircuitBreakerState cb = circuitBreakers.computeIfAbsent(serviceId, k -> new CircuitBreakerState());
        if (success) {
            boolean recovered = !"CLOSED".equals(cb.state);
            cb.failureCount = 0;
            cb.openedAtMs = 0L;
            cb.state = "CLOSED";
            if (recovered) {
                addTraceLog("FAILOVER", "Circuit Breaker", serviceId, "GATEWAY", 200, 1,
                        "Thăm dò thành công -> Mạch " + serviceId + " đóng lại về CLOSED (Hoạt động bình thường)",
                        Map.of("serviceId", serviceId), Map.of("circuitState", "CLOSED"));
            }
            return;
        }

        cb.failureCount++;
        if ("HALF_OPEN".equals(cb.state) || cb.failureCount >= CB_FAILURE_THRESHOLD) {
            boolean newlyOpened = !"OPEN".equals(cb.state);
            cb.state = "OPEN";
            cb.openedAtMs = System.currentTimeMillis();
            if (newlyOpened) {
                cb.tripCount++;
                addTraceLog("FAILOVER", "Circuit Breaker", serviceId, "GATEWAY", 503, 1,
                        "Ngắt mạch tự động (TRIP): " + serviceId + " vượt ngưỡng " + CB_FAILURE_THRESHOLD + " lỗi -> OPEN (Fail-Fast " + (CB_OPEN_COOLDOWN_MS / 1000) + "s)",
                        Map.of("serviceId", serviceId, "failures", cb.failureCount), Map.of("circuitState", "OPEN", "tripCount", cb.tripCount));
            }
        }
    }

    public synchronized Map<String, Object> controlCircuitBreaker(String serviceId, String action) {
        if (serviceId == null || serviceId.isBlank()) {
            return Map.of("error", "Thiếu mã dịch vụ");
        }
        CircuitBreakerState cb = circuitBreakers.computeIfAbsent(serviceId.trim(), k -> new CircuitBreakerState());
        String act = action == null ? "RESET" : action.trim().toUpperCase();
        switch (act) {
            case "HALF_OPEN" -> {
                cb.state = "HALF_OPEN";
                cb.failureCount = 0;
            }
            case "TRIP" -> {
                cb.state = "OPEN";
                cb.failureCount = CB_FAILURE_THRESHOLD;
                cb.openedAtMs = System.currentTimeMillis();
                cb.tripCount++;
            }
            default -> {
                cb.state = "CLOSED";
                cb.failureCount = 0;
                cb.openedAtMs = 0L;
            }
        }
        return toCircuitMap(serviceId.trim(), cb);
    }

    public synchronized List<Map<String, Object>> getCircuitBreakersSnapshot() {
        List<String> watchedIds = List.of(
                "weather-service",
                "student-service",
                "payment-service",
                "shipping-service",
                "notification-service",
                "order-composite-service"
        );
        List<Map<String, Object>> list = new ArrayList<>();
        for (String id : watchedIds) {
            CircuitBreakerState cb = circuitBreakers.computeIfAbsent(id, k -> new CircuitBreakerState());
            if ("OPEN".equals(cb.state) && System.currentTimeMillis() - cb.openedAtMs >= CB_OPEN_COOLDOWN_MS) {
                cb.state = "HALF_OPEN";
            }
            list.add(toCircuitMap(id, cb));
        }
        return list;
    }

    private Map<String, Object> toCircuitMap(String serviceId, CircuitBreakerState cb) {
        long retrySec = 0L;
        if ("OPEN".equals(cb.state)) {
            long remain = CB_OPEN_COOLDOWN_MS - (System.currentTimeMillis() - cb.openedAtMs);
            retrySec = Math.max(0L, (long) Math.ceil(remain / 1000.0));
        }
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("serviceId", serviceId);
        m.put("state", cb.state);
        m.put("failureCount", cb.failureCount);
        m.put("threshold", CB_FAILURE_THRESHOLD);
        m.put("tripCount", cb.tripCount);
        m.put("retryAfterSec", retrySec);
        return m;
    }

    private static final class CircuitBreakerState {
        String state = "CLOSED";
        int failureCount = 0;
        int tripCount = 0;
        long openedAtMs = 0L;
    }

    // ==================== GATEWAY RESPONSE CACHE (TTL 30s) ====================

    public synchronized CachedServiceResponse getCachedResponse(String cacheKey) {
        if (!providerConfig.isResponseCacheEnabled() || cacheKey == null) {
            return null;
        }
        CachedServiceResponse entry = responseCache.get(cacheKey);
        if (entry == null) {
            cacheMisses.incrementAndGet();
            return null;
        }
        if (System.currentTimeMillis() - entry.cachedAtMs() > CACHE_TTL_MS) {
            responseCache.remove(cacheKey);
            cacheMisses.incrementAndGet();
            return null;
        }
        cacheHits.incrementAndGet();
        return entry;
    }

    public synchronized void putCachedResponse(String cacheKey, String body, String contentType, String protocolHeader) {
        if (!providerConfig.isResponseCacheEnabled() || cacheKey == null || body == null) {
            return;
        }
        responseCache.put(cacheKey, new CachedServiceResponse(body, contentType, protocolHeader, System.currentTimeMillis()));
    }

    public synchronized void clearServiceCache() {
        responseCache.clear();
        cacheHits.set(0);
        cacheMisses.set(0);
    }

    public synchronized Map<String, Object> getCacheStatsSnapshot() {
        long now = System.currentTimeMillis();
        responseCache.entrySet().removeIf(e -> now - e.getValue().cachedAtMs() > CACHE_TTL_MS);
        long hits = cacheHits.get();
        long misses = cacheMisses.get();
        long total = hits + misses;
        double hitRatePct = total == 0 ? 0.0 : Math.round((hits * 1000.0) / total) / 10.0;
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("enabled", providerConfig.isResponseCacheEnabled());
        m.put("activeEntries", responseCache.size());
        m.put("hits", hits);
        m.put("misses", misses);
        m.put("hitRatePct", hitRatePct);
        m.put("ttlSec", (int) (CACHE_TTL_MS / 1000L));
        return m;
    }

    public record CachedServiceResponse(String body, String contentType, String protocolHeader, long cachedAtMs) {}

    // ==================== SERVICE HOTLINE DIRECTORY (BUSY / AVAILABLE) ====================

    private static final class ServiceLine {
        final String number;
        final String label;
        final String region;
        boolean busy;

        ServiceLine(String number, String label, String region, boolean busy) {
            this.number = number;
            this.label = label;
            this.region = region;
            this.busy = busy;
        }

        Map<String, Object> toMap() {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("number", number);
            m.put("label", label);
            m.put("region", region);
            m.put("busy", busy);
            m.put("statusText", busy ? "Đang bận" : "Không bận");
            return m;
        }
    }

    private List<ServiceLine> ensureServiceLines(String serviceId) {
        String sid = (serviceId == null || serviceId.isBlank()) ? "default-service" : serviceId.trim();
        return serviceLines.computeIfAbsent(sid, k -> {
            String basePrefix = switch (k) {
                case "auth-service" -> "1900 100";
                case "student-service" -> "1900 200";
                case "weather-service" -> "1900 300";
                case "payment-service" -> "1900 400";
                case "notification-service" -> "1900 500";
                case "shipping-service" -> "1900 600";
                case "order-composite-service" -> "1900 700";
                default -> "1900 800";
            };
            String svcLabel = switch (k) {
                case "auth-service" -> "Tổng đài Xác thực";
                case "student-service" -> "Tổng đài Tra cứu Hồ sơ";
                case "weather-service" -> "Trạm Dự báo Thời tiết";
                case "payment-service" -> "Cổng Thanh toán";
                case "notification-service" -> "Trung tâm Thông báo";
                case "shipping-service" -> "Điều phối Vận chuyển";
                case "order-composite-service" -> "Tổng đài Đặt hàng";
                default -> "Đầu số Dịch vụ";
            };
            List<ServiceLine> list = new ArrayList<>();
            list.add(new ServiceLine(basePrefix + "1", svcLabel + " - Kênh chính", "Hà Nội", false));
            list.add(new ServiceLine(basePrefix + "2", svcLabel + " - Kênh cao điểm", "TP.HCM", true));
            list.add(new ServiceLine(basePrefix + "3", svcLabel + " - Kênh dự phòng", "Đà Nẵng", false));
            list.add(new ServiceLine(basePrefix + "4", svcLabel + " - Kênh bảo trì", "Cần Thơ", true));
            return list;
        });
    }

    public synchronized List<Map<String, Object>> getServiceLines(String serviceId) {
        return ensureServiceLines(serviceId).stream().map(ServiceLine::toMap).toList();
    }

    public synchronized Map<String, Object> dialServiceLine(String serviceId, String number) {
        String num = number == null ? "" : number.trim();
        List<ServiceLine> lines = ensureServiceLines(serviceId);
        for (ServiceLine line : lines) {
            if (line.number.equalsIgnoreCase(num)) {
                Map<String, Object> res = new LinkedHashMap<>(line.toMap());
                res.put("found", true);
                res.put("connected", !line.busy);
                res.put("message", line.busy
                        ? "Số " + line.number + " (" + line.label + ") hiện ĐANG BẬN. Vui lòng chọn số khác!"
                        : "Số " + line.number + " (" + line.label + ") KHÔNG BẬN — Kết nối thành công!");
                return res;
            }
        }
        return Map.of("found", false, "connected", false, "busy", false, "error", "Không tìm thấy đầu số " + num);
    }

    public synchronized List<Map<String, Object>> toggleServiceLineBusy(String serviceId, String number) {
        String num = number == null ? "" : number.trim();
        for (ServiceLine line : ensureServiceLines(serviceId)) {
            if (line.number.equalsIgnoreCase(num)) {
                line.busy = !line.busy;
                break;
            }
        }
        return getServiceLines(serviceId);
    }

    public AuthCheckResult verifyBearerToken(String authHeader) {
        if (!providerConfig.isAuthEnforced()) {
            return AuthCheckResult.bypass(
                    "Cảnh báo: Provider đang TẮT kiểm tra xác thực!",
                    new TokenInfo("unauthenticated-bypass", "bypass", System.currentTimeMillis() + 3600_000L)
            );
        }
        String token = (authHeader != null && authHeader.startsWith("Bearer ")) ? authHeader.substring(7).trim() : "";
        if (token.isEmpty() || !issuedTokens.containsKey(token)) {
            return AuthCheckResult.fail("Thiếu hoặc sai Bearer Token. Vui lòng gọi Auth Service để đăng nhập trước.");
        }
        TokenInfo info = issuedTokens.get(token);
        if (System.currentTimeMillis() > info.getExpiresAtEpochMs()) {
            issuedTokens.remove(token);
            return AuthCheckResult.fail("Token đã hết hạn. Vui lòng lấy token mới.");
        }
        return AuthCheckResult.ok(info);
    }

    public boolean isValidCredentials(String username, String password) {
        if (username == null || password == null) return false;
        return userRepository.findById(username.trim().toLowerCase())
                .map(u -> password.equals(u.getPassword()))
                .orElse(false);
    }

    @Transactional
    public synchronized StudioAuthResult registerStudioUser(String username, String password, String fullName, String role, String organization) {
        String uname = username == null ? "" : username.trim().toLowerCase();
        String fname = fullName == null ? "" : fullName.trim();
        String r = role == null ? "" : role.trim().toUpperCase();
        String org = organization == null || organization.isBlank() ? "SOA Service Hub" : organization.trim();

        if (uname.length() < 3 || !uname.matches("[a-z0-9_.-]+")) {
            return StudioAuthResult.error(400, "Tên đăng nhập phải từ 3 ký tự (chữ thường, số, ., _, -).");
        }
        if (password == null || password.isBlank() || password.length() < 4) {
            return StudioAuthResult.error(400, "Mật khẩu phải có ít nhất 4 ký tự và không chỉ gồm khoảng trắng.");
        }
        if (fname.length() < 2) {
            return StudioAuthResult.error(400, "Vui lòng nhập họ và tên hợp lệ (tối thiểu 2 ký tự).");
        }
        if (!VALID_ROLES.contains(r)) {
            return StudioAuthResult.error(400, "Vai trò không hợp lệ.");
        }
        if (userRepository.existsById(uname)) {
            return StudioAuthResult.error(409, "Tên đăng nhập '" + uname + "' đã tồn tại.");
        }

        UserEntity entity = new UserEntity(uname, password, fname, r, org, Instant.now().toString());
        userRepository.save(entity);
        String sessionToken = createStudioSession(uname);

        addTraceLog("AUTH", "Studio Auth (" + r + ")", "MySQL Users Table", "REST/JSON", 201, 3,
                "Lưu tài khoản mới \"" + uname + "\" (" + r + ") vào MySQL",
                Map.of("username", uname, "role", r), Map.of("registered", true));
        return StudioAuthResult.ok(sessionToken, toUserModel(entity));
    }

    public StudioAuthResult loginStudioUser(String username, String password, String expectedRole) {
        String uname = username == null ? "" : username.trim().toLowerCase();
        if (uname.isEmpty() || password == null || password.isEmpty()) {
            return StudioAuthResult.error(400, "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
        }
        Optional<UserEntity> opt = userRepository.findById(uname);
        if (opt.isEmpty() || !password.equals(opt.get().getPassword())) {
            return StudioAuthResult.error(401, "Sai tên đăng nhập hoặc mật khẩu.");
        }
        UserEntity acc = opt.get();
        if (expectedRole != null && !expectedRole.isBlank() && !acc.getRole().equalsIgnoreCase(expectedRole.trim())) {
            return StudioAuthResult.error(403, "Tài khoản \"" + uname + "\" thuộc vai trò " + acc.getRole()
                    + ", không khớp vai trò " + expectedRole.toUpperCase() + " đang chọn!");
        }

        String sessionToken = createStudioSession(uname);
        addTraceLog("AUTH", acc.getFullName() + " (" + acc.getRole() + ")", "SOA Auth", "REST/JSON", 200, 2,
                "Đăng nhập thành công: \"" + uname + "\" (" + acc.getRole() + ")",
                Map.of("username", uname, "role", acc.getRole()), Map.of("authenticated", true));
        return StudioAuthResult.ok(sessionToken, toUserModel(acc));
    }

    public boolean isStudioUsernameAvailable(String username) {
        String uname = username == null ? "" : username.trim().toLowerCase();
        if (uname.length() < 3 || !uname.matches("[a-z0-9_.-]+")) return false;
        return !userRepository.existsById(uname);
    }

    public UserAccount getStudioUserByToken(String authHeader) {
        String token = extractBearer(authHeader);
        if (token.isEmpty()) return null;
        String uname = studioSessions.get(token);
        if (uname == null) return null;
        return userRepository.findById(uname).map(this::toUserModel).orElse(null);
    }

    @Transactional
    public UserAccount updateStudioUserProfile(String authHeader, String fullName, String organization) {
        String token = extractBearer(authHeader);
        if (token.isEmpty()) return null;
        String uname = studioSessions.get(token);
        if (uname == null) return null;
        Optional<UserEntity> opt = userRepository.findById(uname);
        if (opt.isEmpty()) return null;
        UserEntity entity = opt.get();
        if (fullName != null && !fullName.trim().isEmpty()) {
            entity.setFullName(fullName.trim());
        }
        if (organization != null && !organization.trim().isEmpty()) {
            entity.setOrganization(organization.trim());
        }
        return toUserModel(userRepository.save(entity));
    }

    @Transactional
    public StudioAuthResult changeStudioPassword(String authHeader, String currentPassword, String newPassword) {
        String token = extractBearer(authHeader);
        if (token.isEmpty()) {
            return StudioAuthResult.error(401, "Phiên đăng nhập không hợp lệ.");
        }
        String uname = studioSessions.get(token);
        if (uname == null) {
            return StudioAuthResult.error(401, "Phiên đăng nhập đã hết hạn.");
        }
        Optional<UserEntity> opt = userRepository.findById(uname);
        if (opt.isEmpty()) {
            return StudioAuthResult.error(401, "Không tìm thấy tài khoản.");
        }
        UserEntity entity = opt.get();
        if (currentPassword == null || !currentPassword.equals(entity.getPassword())) {
            return StudioAuthResult.error(400, "Mật khẩu hiện tại không chính xác.");
        }
        if (newPassword == null || newPassword.isBlank() || newPassword.length() < 4) {
            return StudioAuthResult.error(400, "Mật khẩu mới phải có ít nhất 4 ký tự và không chỉ gồm khoảng trắng.");
        }
        entity.setPassword(newPassword);
        userRepository.save(entity);
        addTraceLog("AUTH", entity.getFullName() + " (" + entity.getRole() + ")", "MySQL Users Table", "REST/JSON", 200, 3,
                "Đổi mật khẩu thành công cho \"" + uname + "\"",
                Map.of("username", uname), Map.of("passwordUpdated", true));
        return StudioAuthResult.ok(token, toUserModel(entity));
    }

    public void logoutStudioSession(String authHeader) {
        String token = extractBearer(authHeader);
        if (!token.isEmpty()) studioSessions.remove(token);
    }

    public List<UserAccount> listStudioAccounts() {
        List<UserAccount> list = new ArrayList<>();
        for (UserEntity u : userRepository.findAll()) {
            list.add(toUserModel(u));
        }
        list.sort(Comparator.comparing(UserAccount::getRole).thenComparing(UserAccount::getUsername));
        return list;
    }

    private static final Set<String> PROTECTED_USERNAMES = Set.of("provider", "registry", "consumer", "tester", "admin", "student");

    @Transactional
    public StudioAuthResult updateStudioUserRole(String username, String newRole) {
        String uname = str(username).toLowerCase();
        String role = str(newRole).toUpperCase();
        if (!VALID_ROLES.contains(role)) {
            return StudioAuthResult.error(400, "Vai trò không hợp lệ (chọn PROVIDER, REGISTRY, CONSUMER hoặc GOVERNANCE).");
        }
        Optional<UserEntity> opt = userRepository.findById(uname);
        if (opt.isEmpty()) {
            return StudioAuthResult.error(404, "Không tìm thấy tài khoản '" + uname + "'.");
        }
        if (PROTECTED_USERNAMES.contains(uname)) {
            return StudioAuthResult.error(400, "Không thể đổi vai trò của tài khoản mẫu '" + uname + "'.");
        }
        UserEntity entity = opt.get();
        String oldRole = entity.getRole();
        entity.setRole(role);
        userRepository.save(entity);
        addTraceLog("AUTH", "Database Admin", "MySQL Users (" + uname + ")", "SQL/JPA", 200, 3,
                "Cập nhật vai trò tài khoản \"" + uname + "\": " + oldRole + " -> " + role,
                Map.of("username", uname, "newRole", role), Map.of("updated", true));
        return StudioAuthResult.ok(null, toUserModel(entity));
    }

    @Transactional
    public StudioAuthResult deleteStudioUser(String username) {
        String uname = str(username).toLowerCase();
        if (PROTECTED_USERNAMES.contains(uname)) {
            return StudioAuthResult.error(400, "Không thể xóa tài khoản mẫu hệ thống '" + uname + "'.");
        }
        if (!userRepository.existsById(uname)) {
            return StudioAuthResult.error(404, "Không tìm thấy tài khoản '" + uname + "'.");
        }
        userRepository.deleteById(uname);
        studioSessions.entrySet().removeIf(e -> uname.equals(e.getValue()));
        addTraceLog("AUTH", "Database Admin", "MySQL Users (" + uname + ")", "SQL/JPA", 200, 3,
                "Xóa tài khoản mở rộng \"" + uname + "\" khỏi MySQL",
                Map.of("username", uname), Map.of("deleted", true));
        return StudioAuthResult.ok(null, null);
    }

    private String createStudioSession(String username) {
        byte[] bytes = new byte[16];
        secureRandom.nextBytes(bytes);
        StringBuilder hex = new StringBuilder("studio_");
        for (byte b : bytes) hex.append(String.format("%02x", b));
        String token = hex.toString();
        studioSessions.put(token, username);
        return token;
    }

    private String extractBearer(String authHeader) {
        return (authHeader != null && authHeader.startsWith("Bearer ")) ? authHeader.substring(7).trim() : "";
    }

    public String issueToken(String username) {
        byte[] bytes = new byte[12];
        secureRandom.nextBytes(bytes);
        StringBuilder hex = new StringBuilder("soa_");
        for (byte b : bytes) hex.append(String.format("%02x", b));
        String token = hex.toString();
        String role = "admin".equals(username) ? "ADMIN" : "CONSUMER";
        issuedTokens.put(token, new TokenInfo(username, role, System.currentTimeMillis() + 3600_000L));
        return token;
    }

    // ==================== DOMAIN DATA CRUD & PERSISTENCE ====================

    public StudentRecord getStudent(String studentId) {
        return studentRepository.findById(studentId)
                .map(s -> new StudentRecord(s.getStudentId(), s.getFullName(), s.getClassName(), s.getMajor(), s.getGpa(), s.getStatus()))
                .orElse(null);
    }

    public List<StudentRecord> getAllStudents() {
        List<StudentRecord> list = new ArrayList<>();
        for (StudentEntity s : studentRepository.findAll()) {
            list.add(new StudentRecord(s.getStudentId(), s.getFullName(), s.getClassName(), s.getMajor(), s.getGpa(), s.getStatus()));
        }
        list.sort(Comparator.comparing(StudentRecord::getStudentId));
        return list;
    }

    @Transactional
    public StudentRecord upsertStudent(String studentId, String fullName, String className, String major, double gpa, String status) {
        StudentEntity entity = new StudentEntity(studentId.toUpperCase().trim(), fullName.trim(), className.trim(), major.trim(), gpa, status.trim());
        studentRepository.save(entity);
        responseCache.clear(); // Auto-invalidate stale student lookups
        return new StudentRecord(entity.getStudentId(), entity.getFullName(), entity.getClassName(), entity.getMajor(), entity.getGpa(), entity.getStatus());
    }

    @Transactional
    public boolean deleteStudent(String studentId) {
        String id = studentId.toUpperCase().trim();
        if (!studentRepository.existsById(id)) return false;
        studentRepository.deleteById(id);
        responseCache.clear();
        return true;
    }

    @Transactional
    public InventoryItem upsertProduct(String productId, String name, int stock, long priceVnd) {
        InventoryEntity entity = new InventoryEntity(productId.toUpperCase().trim(), name.trim(), Math.max(0, stock), Math.max(0, priceVnd));
        inventoryRepository.save(entity);
        return new InventoryItem(entity.getProductId(), entity.getName(), entity.getStock(), entity.getPriceVnd());
    }

    @Transactional
    public boolean deleteProduct(String productId) {
        String id = productId.toUpperCase().trim();
        if (!inventoryRepository.existsById(id)) return false;
        inventoryRepository.deleteById(id);
        return true;
    }

    @Transactional
    public void savePaymentRecord(String txId, String orderRef, String method, long amountVnd, long feeVnd, String status, String paidAt) {
        paymentRepository.save(new PaymentEntity(txId, orderRef, method, amountVnd, feeVnd, status, paidAt));
    }

    /** Creates, computes fee, and persists a PaymentEntity transaction to MySQL. */
    @Transactional
    public PaymentEntity processDirectPayment(String orderRef, String method, long amountVnd) {
        String cleanMethod = (method == null || method.isBlank()) ? "VNPAY" : method.trim().toUpperCase();
        String cleanRef = (orderRef == null || orderRef.isBlank()) ? "ORD-LIVE" : orderRef.trim();
        long feeVnd = Math.round(amountVnd * 0.005);
        String txId = "TXN-" + Long.toHexString(System.currentTimeMillis()).toUpperCase() + "-" + (10 + secureRandom.nextInt(90));
        String paidAt = Instant.now().toString();
        return paymentRepository.save(new PaymentEntity(txId, cleanRef, cleanMethod, amountVnd, feeVnd, "PAID", paidAt));
    }

    @Transactional
    public void saveNotificationRecord(String msgId, String channel, String recipient, String title, String message, String status, String deliveredAt) {
        notificationRepository.save(new NotificationEntity(msgId, channel, recipient, title, message, status, deliveredAt));
    }

    /** Generates message id and persists a DELIVERED notification log to MySQL. */
    @Transactional
    public NotificationEntity sendAndSaveNotification(String channel, String recipient, String title, String message) {
        String cleanChannel = (channel == null || channel.isBlank()) ? "EMAIL" : channel.trim().toUpperCase();
        String cleanTitle = (title == null || title.isBlank()) ? "Thông báo từ SOA Service Hub" : title.trim();
        String msgId = "MSG-" + Long.toHexString(System.currentTimeMillis()).toUpperCase() + "-" + (10 + secureRandom.nextInt(90));
        String deliveredAt = Instant.now().toString();
        return notificationRepository.save(new NotificationEntity(msgId, cleanChannel, recipient, cleanTitle, message, "DELIVERED", deliveredAt));
    }

    @Transactional
    public ShipmentEntity saveShipmentRecord(String trackingCode, String carrier, String city, double weightKg, long feeVnd, int days, String status) {
        return shipmentRepository.save(new ShipmentEntity(trackingCode, carrier, city, weightKg, feeVnd, days, status, Instant.now().toString()));
    }

    /** Calculates shipping fee + ETA by carrier/destination and persists a new ShipmentEntity. */
    @Transactional
    public ShipmentEntity createAndSaveShipment(String carrier, String city, double weightKg) {
        String cleanCarrier = (carrier == null || carrier.isBlank()) ? "GHN" : carrier.trim().toUpperCase();
        String cleanCity = (city == null || city.isBlank()) ? "Ha Noi" : city.trim();
        long baseFee = switch (cleanCarrier) {
            case "GHTK" -> 22_000L;
            case "VIETTEL_POST" -> 28_000L;
            default -> 25_000L;
        };
        long extraRegion = cleanCity.equalsIgnoreCase("Ha Noi") ? 0L : 12_000L;
        long shippingFeeVnd = baseFee + extraRegion + Math.round(Math.max(0, weightKg - 1.0) * 8_000L);
        int estimatedDays = cleanCity.equalsIgnoreCase("Ha Noi") ? 1 : (cleanCity.equalsIgnoreCase("Da Nang") ? 2 : 3);
        String trackingCode = cleanCarrier + "-" + (100_000 + secureRandom.nextInt(900_000));
        return saveShipmentRecord(trackingCode, cleanCarrier, cleanCity, weightKg, shippingFeeVnd, estimatedDays, "READY_FOR_PICKUP");
    }

    @Transactional
    public ShipmentEntity advanceShipmentStatus(String trackingCode) {
        Optional<ShipmentEntity> opt = shipmentRepository.findById(trackingCode);
        if (opt.isEmpty()) return null;
        ShipmentEntity s = opt.get();
        if ("READY_FOR_PICKUP".equals(s.getStatus())) s.setStatus("IN_TRANSIT");
        else if ("IN_TRANSIT".equals(s.getStatus())) s.setStatus("DELIVERED");
        return shipmentRepository.save(s);
    }

    public ShipmentEntity findShipmentByTrackingCode(String trackingCode) {
        if (trackingCode == null || trackingCode.isBlank()) return null;
        return shipmentRepository.findById(trackingCode.trim()).orElse(null);
    }

    public ShipmentEntity findShipment(String trackingCode) {
        return shipmentRepository.findById(trackingCode).orElse(null);
    }

    @Transactional
    public PaymentRefundResult refundPaymentTransaction(String txId) {
        String id = str(txId);
        if (id.isEmpty()) {
            return new PaymentRefundResult("NOT_FOUND", null, "Cần cung cấp mã giao dịch (transactionId).");
        }
        Optional<PaymentEntity> opt = paymentRepository.findById(id);
        if (opt.isEmpty()) {
            return new PaymentRefundResult("NOT_FOUND", null, "Không tìm thấy giao dịch " + id + " trong MySQL.");
        }
        PaymentEntity p = opt.get();
        if ("REFUNDED".equalsIgnoreCase(p.getStatus())) {
            return new PaymentRefundResult("ALREADY_REFUNDED", p, "Giao dịch " + id + " đã được hoàn tiền trước đó.");
        }
        p.setStatus("REFUNDED");
        paymentRepository.save(p);
        return new PaymentRefundResult("OK", p, null);
    }

    @Transactional
    public Map<String, Object> clearDemoTransactions() {
        long ordersRemoved = orderRepository.count();
        long paymentsRemoved = paymentRepository.count();
        long shipmentsRemoved = shipmentRepository.count();
        long notificationsRemoved = notificationRepository.count();

        orderRepository.deleteAll();
        paymentRepository.deleteAll();
        shipmentRepository.deleteAll();
        notificationRepository.deleteAll();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("clearedOrders", ordersRemoved);
        summary.put("clearedPayments", paymentsRemoved);
        summary.put("clearedShipments", shipmentsRemoved);
        summary.put("clearedNotifications", notificationsRemoved);
        addTraceLog("COMPENSATION", "Database Admin", "MySQL Transactions", "SQL/JPA", 200, 4,
                "Dọn giao dịch thử nghiệm: " + ordersRemoved + " đơn, " + paymentsRemoved + " thanh toán, " + shipmentsRemoved + " vận đơn, " + notificationsRemoved + " thông báo",
                Map.of("action", "CLEAR_DEMO_TRANSACTIONS"), summary);
        return summary;
    }

    public Map<String, Object> getAnalyticsOverview() {
        List<TraceLogEntity> logs = traceLogRepository.findAll();
        long totalRequests = logs.size();
        long errorCount = 0;
        long error4xxCount = 0;
        long error5xxCount = 0;
        long slaBreachCount = 0;
        long totalLatency = 0;
        long maxLatencyMs = 0;
        List<Long> latencies = new ArrayList<>(logs.size());
        Map<String, Long> protocolBreakdown = new LinkedHashMap<>();

        for (TraceLogEntity log : logs) {
            int sc = log.getStatusCode();
            if (sc >= 400) {
                errorCount++;
                if (sc >= 500) error5xxCount++;
                else error4xxCount++;
            }
            long lat = log.getLatencyMs();
            if (lat > 150) slaBreachCount++;
            if (lat > maxLatencyMs) maxLatencyMs = lat;
            latencies.add(lat);
            totalLatency += lat;
            String proto = nonEmptyOr(str(log.getProtocol()), "REST/JSON");
            protocolBreakdown.merge(proto, 1L, Long::sum);
        }

        long p95LatencyMs = 0;
        if (!latencies.isEmpty()) {
            Collections.sort(latencies);
            int idx = Math.min(latencies.size() - 1, (int) Math.ceil(latencies.size() * 0.95) - 1);
            p95LatencyMs = latencies.get(Math.max(0, idx));
        }

        double errorRatePct = totalRequests == 0 ? 0.0 : Math.round((errorCount * 1000.0) / totalRequests) / 10.0;
        double slaCompliancePct = totalRequests == 0
                ? 100.0
                : Math.round(((totalRequests - slaBreachCount) * 1000.0) / totalRequests) / 10.0;
        long avgLatencyMs = totalRequests == 0 ? 0L : Math.round((double) totalLatency / totalRequests);

        List<PaymentEntity> payments = paymentRepository.findAllByOrderByPaidAtDesc();
        long paidRevenueVnd = 0;
        long refundedAmountVnd = 0;
        for (PaymentEntity p : payments) {
            if ("REFUNDED".equalsIgnoreCase(p.getStatus())) {
                refundedAmountVnd += p.getAmountVnd();
            } else if ("PAID".equalsIgnoreCase(p.getStatus()) || "SUCCESS".equalsIgnoreCase(p.getStatus())) {
                paidRevenueVnd += p.getAmountVnd();
            }
        }

        List<ShipmentEntity> shipments = shipmentRepository.findAllByOrderByCreatedAtDesc();
        long shippingRevenueVnd = 0;
        long activeShipments = 0;
        for (ShipmentEntity s : shipments) {
            shippingRevenueVnd += s.getShippingFeeVnd();
            if (!"DELIVERED".equalsIgnoreCase(s.getStatus())) activeShipments++;
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("totalRequests", totalRequests);
        res.put("errorCount", errorCount);
        res.put("error4xxCount", error4xxCount);
        res.put("error5xxCount", error5xxCount);
        res.put("errorRatePct", errorRatePct);
        res.put("slaBreachCount", slaBreachCount);
        res.put("slaCompliancePct", slaCompliancePct);
        res.put("avgLatencyMs", avgLatencyMs);
        res.put("p95LatencyMs", p95LatencyMs);
        res.put("maxLatencyMs", maxLatencyMs);
        res.put("protocolBreakdown", protocolBreakdown);
        res.put("paidRevenueVnd", paidRevenueVnd);
        res.put("refundedAmountVnd", refundedAmountVnd);
        res.put("shippingRevenueVnd", shippingRevenueVnd);
        res.put("totalOrders", orderRepository.count());
        res.put("activeShipments", activeShipments);
        return res;
    }

    public Map<String, Object> getDatabaseSummary() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("database", "MySQL 8.0 (soa_service_hub)");
        m.put("users", listStudioAccounts());
        m.put("students", getAllStudents());
        m.put("inventory", getInventorySnapshot());
        m.put("orders", getOrdersSnapshot());
        m.put("payments", paymentRepository.findAllByOrderByPaidAtDesc());
        m.put("shipments", shipmentRepository.findAllByOrderByCreatedAtDesc());
        m.put("notifications", notificationRepository.findAllByOrderByDeliveredAtDesc());
        return m;
    }

    public WeatherInfo findWeatherByCity(String cityInput) {
        if (cityInput == null) return null;
        for (Map.Entry<String, WeatherInfo> entry : weatherDb.entrySet()) {
            if (entry.getKey().equalsIgnoreCase(cityInput.trim())) return entry.getValue();
        }
        return null;
    }

    @Transactional
    public synchronized OrderExecutionResult processOrder(String productId, int quantity, String address) {
        Optional<InventoryEntity> itemOpt = inventoryRepository.findById(productId);
        if (itemOpt.isEmpty() || quantity <= 0) {
            return OrderExecutionResult.invalid();
        }
        InventoryEntity item = itemOpt.get();

        List<Map<String, Object>> steps = new ArrayList<>();
        if (item.getStock() < quantity) {
            steps.add(stepMap("Inventory Service", "FAILED",
                    "Tồn kho chỉ còn " + item.getStock() + ", không đủ " + quantity));
            return OrderExecutionResult.outOfStock(steps);
        }

        item.setStock(item.getStock() - quantity);
        inventoryRepository.save(item);
        steps.add(stepMap("Inventory Service", "SUCCESS",
                "Đã giữ " + quantity + " x " + item.getName() + " (tồn kho tạm còn " + item.getStock() + ")"));

        long totalAmountVnd = item.getPriceVnd() * (long) quantity;
        String formattedTotal = String.format(Locale.forLanguageTag("vi-VN"), "%,d", totalAmountVnd);

        if (providerConfig.isOrderPaymentFail()) {
            steps.add(stepMap("Payment Service", "FAILED",
                    "Thanh toán " + formattedTotal + " đ bị từ chối bởi cổng thanh toán!"));

            if (providerConfig.isOrderEnableCompensation()) {
                item.setStock(item.getStock() + quantity);
                inventoryRepository.save(item);
                steps.add(stepMap("Inventory Service (Compensation)", "COMPENSATED",
                        "Xử lý bù: Đã hoàn trả " + quantity + " sản phẩm vào kho MySQL (tồn kho phục hồi về " + item.getStock() + ")"));
                return OrderExecutionResult.compensated(steps, item.getStock());
            } else {
                return OrderExecutionResult.partialFailure(steps, item.getStock());
            }
        }

        String orderId = "ORD-" + String.valueOf(System.currentTimeMillis()).substring(Math.max(0, String.valueOf(System.currentTimeMillis()).length() - 6));
        String txId = "TXN-" + Long.toHexString(System.currentTimeMillis()).toUpperCase();
        savePaymentRecord(txId, orderId, "VNPAY", totalAmountVnd, Math.round(totalAmountVnd * 0.005), "PAID", Instant.now().toString());
        steps.add(stepMap("Payment Service", "SUCCESS",
                "Đã thanh toán thành công " + formattedTotal + " đ (Mã GD: " + txId + ")"));

        String trackingCode = "SHIP-" + (100_000 + secureRandom.nextInt(900_000));
        saveShipmentRecord(trackingCode, "GHN", address, 1.5 * quantity, 30_000L, 2, "READY_FOR_PICKUP");
        steps.add(stepMap("Shipping Service", "SUCCESS",
                "Đã tạo vận đơn " + trackingCode + " giao tới \"" + address + "\""));

        String msgId = "MSG-" + Long.toHexString(System.currentTimeMillis()).toUpperCase();
        saveNotificationRecord(msgId, "EMAIL", "khachhang@example.com", "Xác nhận đơn " + orderId,
                "Đơn hàng " + orderId + " (" + trackingCode + ") đã được xác nhận.", "DELIVERED", Instant.now().toString());
        steps.add(stepMap("Notification Service", "SUCCESS",
                "Đã gửi thông báo xác nhận đơn hàng & mã vận đơn " + trackingCode + " qua Email"));

        orderRepository.save(new OrderEntity(
                orderId, item.getProductId(), item.getName(), quantity, totalAmountVnd,
                address, trackingCode, "COMPLETED", Instant.now().toString()
        ));

        return OrderExecutionResult.completed(orderId, item.getName(), quantity, totalAmountVnd, trackingCode, item.getStock(), steps);
    }

    private Map<String, Object> stepMap(String service, String status, String detail) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("service", service);
        m.put("status", status);
        m.put("detail", detail);
        return m;
    }

    private ServiceRegistryEntity toEntity(ServiceMetadata m, int callCount) {
        ServiceRegistryEntity e = new ServiceRegistryEntity();
        e.setId(m.getId());
        e.setName(m.getName());
        e.setCategory(m.getCategory());
        e.setProviderName(m.getProviderName());
        e.setVersion(m.getVersion());
        e.setEndpoint(m.getEndpoint());
        e.setActualEndpoint(m.getActualEndpoint());
        e.setBackupEndpoint(m.getBackupEndpoint());
        e.setRegistered(m.isRegistered());
        e.setStatus(m.getStatus());
        e.setStaleEndpoint(m.isStaleEndpoint());
        e.setRequiresAuth(m.isRequiresAuth());
        e.setCostPerCall(m.getCostPerCall());
        e.setDescription(m.getDescription());
        e.setContractJson(toJsonSafe(m.getContract()));
        e.setEvaluationJson(toJsonSafe(m.getEvaluation()));
        e.setCallCount(callCount);
        return e;
    }

    private ServiceMetadata toMetadataModel(ServiceRegistryEntity e) {
        ServiceMetadata m = new ServiceMetadata();
        m.setId(e.getId());
        m.setName(e.getName());
        m.setCategory(e.getCategory());
        m.setProviderName(e.getProviderName());
        m.setVersion(e.getVersion());
        m.setProtocols(List.of("REST/JSON", "SOAP/XML"));
        m.setEndpoint(e.getEndpoint());
        m.setActualEndpoint(e.getActualEndpoint());
        m.setBackupEndpoint(e.getBackupEndpoint());
        m.setRegistered(e.isRegistered());
        m.setStatus(e.getStatus());
        m.setStaleEndpoint(e.isStaleEndpoint());
        m.setRequiresAuth(e.isRequiresAuth());
        m.setCostPerCall(e.getCostPerCall());
        m.setDescription(e.getDescription());
        try {
            if (e.getContractJson() != null) m.setContract(objectMapper.readValue(e.getContractJson(), ServiceContract.class));
            if (e.getEvaluationJson() != null) m.setEvaluation(objectMapper.readValue(e.getEvaluationJson(), ServiceEvaluation.class));
        } catch (Exception ignored) {
        }
        return m;
    }

    private TraceLogEntry toTraceModel(TraceLogEntity e) {
        TraceLogEntry t = new TraceLogEntry();
        t.setId(e.getId());
        t.setTimestamp(e.getTimestamp());
        t.setStepType(e.getStepType());
        t.setActor(e.getActor());
        t.setTarget(e.getTarget());
        t.setProtocol(e.getProtocol());
        t.setStatusCode(e.getStatusCode());
        t.setLatencyMs(e.getLatencyMs());
        t.setSummary(e.getSummary());
        t.setRequestPayload(fromJsonSafe(e.getRequestPayloadJson()));
        t.setResponsePayload(fromJsonSafe(e.getResponsePayloadJson()));
        return t;
    }

    private UserAccount toUserModel(UserEntity u) {
        return new UserAccount(u.getUsername(), null, u.getFullName(), u.getRole(), u.getOrganization(), u.getCreatedAt());
    }

    private String toJsonSafe(Object obj) {
        if (obj == null) return "{}";
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }

    private Object fromJsonSafe(String json) {
        if (json == null || json.isBlank()) return Map.of();
        try {
            return objectMapper.readValue(json, new TypeReference<Object>() {});
        } catch (Exception e) {
            return Map.of();
        }
    }

    private String str(Object val) {
        return val == null ? "" : String.valueOf(val).trim();
    }

    private String nonEmptyOr(String val, String fallback) {
        return val.isEmpty() ? fallback : val;
    }

    public record RegisterResult(boolean created, ServiceMetadata service) {
    }

    public record PaymentRefundResult(String status, PaymentEntity payment, String error) {
    }

    public record AuthCheckResult(boolean valid, String error, String warning, TokenInfo user) {
        static AuthCheckResult ok(TokenInfo user) { return new AuthCheckResult(true, null, null, user); }
        static AuthCheckResult bypass(String warning, TokenInfo user) { return new AuthCheckResult(true, null, warning, user); }
        static AuthCheckResult fail(String error) { return new AuthCheckResult(false, error, null, null); }
    }

    public record StudioAuthResult(boolean ok, int statusCode, String error, String token, UserAccount user) {
        static StudioAuthResult ok(String token, UserAccount user) { return new StudioAuthResult(true, 200, null, token, user); }
        static StudioAuthResult error(int statusCode, String error) { return new StudioAuthResult(false, statusCode, error, null, null); }
    }

    public record OrderExecutionResult(
            String outcome,
            String orderId,
            String productName,
            int quantity,
            long totalAmountVnd,
            String trackingCode,
            int remainingStock,
            List<Map<String, Object>> steps
    ) {
        static OrderExecutionResult invalid() { return new OrderExecutionResult("INVALID", null, null, 0, 0, null, 0, List.of()); }
        static OrderExecutionResult outOfStock(List<Map<String, Object>> steps) { return new OrderExecutionResult("OUT_OF_STOCK", null, null, 0, 0, null, 0, steps); }
        static OrderExecutionResult compensated(List<Map<String, Object>> steps, int currentStock) { return new OrderExecutionResult("COMPENSATED", null, null, 0, 0, null, currentStock, steps); }
        static OrderExecutionResult partialFailure(List<Map<String, Object>> steps, int currentStock) { return new OrderExecutionResult("PARTIAL_FAILURE", null, null, 0, 0, null, currentStock, steps); }
        static OrderExecutionResult completed(String orderId, String productName, int quantity, long totalAmountVnd,
                                              String trackingCode, int remainingStock, List<Map<String, Object>> steps) {
            return new OrderExecutionResult("COMPLETED", orderId, productName, quantity, totalAmountVnd, trackingCode, remainingStock, steps);
        }
    }
}
