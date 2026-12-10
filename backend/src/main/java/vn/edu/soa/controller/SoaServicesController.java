package vn.edu.soa.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.soa.model.*;
import vn.edu.soa.service.SoaStateService;
import vn.edu.soa.util.SoapXmlHelper;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

@RestController
public class SoaServicesController {

    private final SoaStateService stateService;
    private final SoapXmlHelper soapXmlHelper;

    public SoaServicesController(SoaStateService stateService, SoapXmlHelper soapXmlHelper) {
        this.stateService = stateService;
        this.soapXmlHelper = soapXmlHelper;
    }

    // 0. Service Hotline / Line Directory (Check Busy vs Available)
    @GetMapping("/api/services/{id}/lines")
    public ResponseEntity<Map<String, Object>> getServiceLines(@PathVariable("id") String id) {
        return ResponseEntity.ok(Map.of(
                "serviceId", id,
                "lines", stateService.getServiceLines(id)
        ));
    }

    @PostMapping("/api/services/{id}/lines/dial")
    public ResponseEntity<Map<String, Object>> dialServiceLine(
            @PathVariable("id") String id,
            @RequestBody(required = false) Map<String, Object> body) {
        String number = body != null && body.get("number") != null ? String.valueOf(body.get("number")) : "";
        Map<String, Object> result = stateService.dialServiceLine(id, number);
        if (!Boolean.TRUE.equals(result.get("found"))) {
            return ResponseEntity.status(404).body(result);
        }
        if (Boolean.TRUE.equals(result.get("busy"))) {
            return ResponseEntity.status(409).body(result);
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/api/services/{id}/lines/toggle")
    public ResponseEntity<Map<String, Object>> toggleServiceLine(
            @PathVariable("id") String id,
            @RequestBody(required = false) Map<String, Object> body) {
        String number = body != null && body.get("number") != null ? String.valueOf(body.get("number")) : "";
        return ResponseEntity.ok(Map.of(
                "serviceId", id,
                "lines", stateService.toggleServiceLineBusy(id, number)
        ));
    }

    // 1. Auth Service (Shared Infrastructure Service)
    @PostMapping("/services/auth/v1/token")
    public ResponseEntity<String> issueToken(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, Map.of("error", "Dữ liệu đầu vào sai định dạng"), format, "IssueToken");
        }

        String username = str(payload.get("username"));
        String password = str(payload.get("password"));
        if (username.isEmpty() || password.isEmpty()) {
            stateService.addTraceLog(
                    "ERROR",
                    "Consumer (" + consumerChannel + ")",
                    "Auth Service",
                    protocol,
                    400,
                    System.currentTimeMillis() - startMs,
                    "Thiếu username hoặc password khi gọi Auth Service",
                    payload,
                    Map.of("error", "MISSING_CREDENTIALS")
            );
            return soapXmlHelper.buildResponse(
                    400,
                    ordered("code", "400 BAD_REQUEST", "error", "Vui lòng nhập username và password."),
                    format,
                    "IssueToken"
            );
        }

        if (!stateService.isValidCredentials(username, password)) {
            stateService.addTraceLog(
                    "AUTH",
                    "Consumer (" + consumerChannel + ")",
                    "Auth Service",
                    protocol,
                    401,
                    System.currentTimeMillis() - startMs,
                    "Xác thực thất bại cho tài khoản \"" + username + "\"",
                    ordered("username", username, "password", "***"),
                    Map.of("code", "401 INVALID_CREDENTIALS")
            );
            return soapXmlHelper.buildResponse(
                    401,
                    ordered("code", "401 INVALID_CREDENTIALS", "error", "Sai tên đăng nhập hoặc mật khẩu (thử consumer / 123456)."),
                    format,
                    "IssueToken"
            );
        }

        String token = stateService.issueToken(username);
        String role = "admin".equals(username) ? "ADMIN" : "CONSUMER";
        Map<String, Object> respData = new LinkedHashMap<>();
        respData.put("token", token);
        respData.put("username", username);
        respData.put("role", role);
        respData.put("expiresInSec", 3600);
        respData.put("issuedBy", "IAM Security Provider (Shared Infrastructure Service)");

        stateService.addTraceLog(
                "AUTH",
                "Consumer (" + consumerChannel + ")",
                "Auth Service (/services/auth/v1/token)",
                protocol,
                200,
                System.currentTimeMillis() - startMs,
                "Cấp Token thành công cho \"" + username + "\" (" + role + ")",
                ordered("username", username, "password", "***"),
                respData
        );
        return soapXmlHelper.buildResponse(200, respData, format, "IssueToken");
    }

    // Stale endpoint simulation (Bảng 2.6: Thông tin đăng ký lỗi thời)
    @PostMapping("/services/student/v0/deprecated-endpoint")
    public ResponseEntity<String> staleStudentEndpoint(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        Map<String, Object> errPayload = ordered(
                "code", "404 STALE_ENDPOINT",
                "error", "Lỗi thông tin đăng ký lỗi thời (Bảng 2.6): Service Registry trỏ tới endpoint cũ không còn tồn tại trên Provider!"
        );
        stateService.addTraceLog(
                "ERROR",
                "Consumer (" + consumerChannel + ")",
                "/services/student/v0/deprecated-endpoint",
                protocol,
                404,
                System.currentTimeMillis() - startMs,
                "Lỗi 404 do Registry lưu địa chỉ dịch vụ lỗi thời (Stale Registry Entry)",
                Map.of(),
                errPayload
        );
        return soapXmlHelper.buildResponse(404, errPayload, format, "StudentLookup");
    }

    // 2. Student Lookup Service (v1)
    @PostMapping("/services/student/v1/lookup")
    public ResponseEntity<String> studentLookup(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = checkGatewayGuards("Student Service v1", consumerChannel, protocol, format, "StudentLookup", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        SoaStateService.AuthCheckResult authCheck = stateService.verifyBearerToken(request.getHeader("Authorization"));
        if (!authCheck.valid()) {
            Map<String, Object> errData = ordered("code", "401 UNAUTHORIZED", "error", authCheck.error());
            String shownAuth = nonEmptyHeader(request, "Authorization", "(none)");
            stateService.addTraceLog(
                    "ERROR",
                    "Consumer (" + consumerChannel + ")",
                    "Student Service",
                    protocol,
                    401,
                    System.currentTimeMillis() - startMs,
                    "Bị từ chối truy cập Student Service vì thiếu/sai Token (Bảo mật tầng dịch vụ)",
                    Map.of("headers", Map.of("Authorization", shownAuth)),
                    errData
            );
            return soapXmlHelper.buildResponse(401, errData, format, "StudentLookup");
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(
                    400,
                    ordered("code", "400 BAD_REQUEST", "error", "Sai cấu trúc dữ liệu gửi lên"),
                    format,
                    "StudentLookup"
            );
        }

        String sid = str(payload.get("studentId")).toUpperCase();
        if (sid.isEmpty()) {
            return soapXmlHelper.buildResponse(
                    400,
                    ordered("code", "400 MISSING_ID", "error", "Thiếu mã sinh viên (studentId)"),
                    format,
                    "StudentLookup"
            );
        }

        String cacheKey = "student-service:v1:" + format + ":" + sid;
        ResponseEntity<String> cached = tryServeFromCache(cacheKey, "Student Service (/services/student/v1/lookup)", "student-service", consumerChannel, protocol, payload, startMs);
        if (cached != null) {
            return cached;
        }
        applySimulatedLatency();

        StudentRecord record = stateService.getStudent(sid);
        if (record == null) {
            stateService.addTraceLog(
                    "BIND_EXECUTE",
                    "Consumer (" + consumerChannel + ")",
                    "Student Service",
                    protocol,
                    404,
                    System.currentTimeMillis() - startMs,
                    "Không tìm thấy sinh viên " + sid,
                    payload,
                    Map.of("code", "404 STUDENT_NOT_FOUND")
            );
            return soapXmlHelper.buildResponse(
                    404,
                    ordered("code", "404 STUDENT_NOT_FOUND", "error", "Không tồn tại mã sinh viên " + sid),
                    format,
                    "StudentLookup"
            );
        }

        ProviderConfig cfg = stateService.snapshotProviderConfig();
        if (cfg.isStudentBreakingChange()) {
            stateService.recordCircuitOutcome("student-service", false);
            Map<String, Object> brokenResp = new LinkedHashMap<>();
            brokenResp.put("maSinhVien", record.getStudentId());
            brokenResp.put("hoVaTen", record.getFullName());
            brokenResp.put("diemTrungBinh", record.getGpa());
            brokenResp.put("warning", "BREAKING CHANGE: Provider đã tự ý đổi tên trường từ fullName -> hoVaTen mà không giữ tương thích hợp đồng!");

            stateService.addTraceLog(
                    "ERROR",
                    "Consumer (" + consumerChannel + ")",
                    "Student Service (Breaking Change v2)",
                    protocol,
                    422,
                    System.currentTimeMillis() - startMs,
                    "Cảnh báo vi phạm hợp đồng: Provider trả schema đổi tên trường gây lỗi phía Consumer!",
                    payload,
                    brokenResp
            );
            return soapXmlHelper.buildResponse(422, brokenResp, format, "StudentLookup");
        }

        Map<String, Object> respData = new LinkedHashMap<>();
        respData.put("studentId", record.getStudentId());
        respData.put("fullName", record.getFullName());
        respData.put("className", record.getClassName());
        respData.put("major", record.getMajor());
        respData.put("gpa", record.getGpa());
        respData.put("status", record.getStatus());
        respData.put("internalStorageUsed", cfg.getStudentStorageEngine());
        respData.put("securityNote", authCheck.warning() != null
                ? authCheck.warning()
                : "Đã xác thực hợp lệ (" + authCheck.user().getUsername() + ")");

        stateService.recordCircuitOutcome("student-service", true);
        stateService.addTraceLog(
                "BIND_EXECUTE",
                "Consumer (" + consumerChannel + ")",
                "Student Service (/services/student/v1/lookup)",
                protocol,
                200,
                System.currentTimeMillis() - startMs,
                "Tra cứu " + sid + " thành công qua " + cfg.getStudentStorageEngine() + " (giữ nguyên hợp đồng)",
                payload,
                respData
        );
        return cacheAndRespond(cacheKey, soapXmlHelper.buildResponse(200, respData, format, "StudentLookup"), cfg.isResponseCacheEnabled());
    }

    // 2b. Student Lookup Service (v2 - Side-by-side non-breaking version)
    @PostMapping("/services/student/v2/lookup")
    public ResponseEntity<String> studentLookupV2(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = checkGatewayGuards("Student Service v2", consumerChannel, protocol, format, "StudentLookupV2", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        SoaStateService.AuthCheckResult authCheck = stateService.verifyBearerToken(request.getHeader("Authorization"));
        if (!authCheck.valid()) {
            return soapXmlHelper.buildResponse(401, ordered("code", "401 UNAUTHORIZED", "error", authCheck.error()), format, "StudentLookupV2");
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Sai cấu trúc dữ liệu"), format, "StudentLookupV2");
        }

        String sid = str(payload.get("studentId")).toUpperCase();
        if (sid.isEmpty()) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 MISSING_ID", "error", "Thiếu mã sinh viên (studentId)"), format, "StudentLookupV2");
        }

        String cacheKey = "student-service:v2:" + format + ":" + sid;
        ResponseEntity<String> cached = tryServeFromCache(cacheKey, "Student Service (/services/student/v2/lookup)", "student-service", consumerChannel, protocol, payload, startMs);
        if (cached != null) {
            return cached;
        }
        applySimulatedLatency();

        StudentRecord record = stateService.getStudent(sid);
        if (record == null) {
            return soapXmlHelper.buildResponse(404, ordered("code", "404 STUDENT_NOT_FOUND", "error", "Không tồn tại mã sinh viên " + sid), format, "StudentLookupV2");
        }

        ProviderConfig cfg = stateService.snapshotProviderConfig();
        Map<String, Object> respData = new LinkedHashMap<>();
        respData.put("maSinhVien", record.getStudentId());
        respData.put("hoVaTen", record.getFullName());
        respData.put("lopHoc", record.getClassName());
        respData.put("chuyenNganh", record.getMajor());
        respData.put("diemTrungBinh", record.getGpa());
        respData.put("trangThai", record.getStatus());
        respData.put("contractVersion", "v2.0.0");
        respData.put("internalStorageUsed", cfg.getStudentStorageEngine());

        stateService.addTraceLog(
                "BIND_EXECUTE",
                "Consumer (" + consumerChannel + ")",
                "Student Service (/services/student/v2/lookup)",
                protocol,
                200,
                System.currentTimeMillis() - startMs,
                "Tra cứu " + sid + " qua phiên bản hợp đồng mới v2 (không làm hỏng v1)",
                payload,
                respData
        );
        return cacheAndRespond(cacheKey, soapXmlHelper.buildResponse(200, respData, format, "StudentLookupV2"), cfg.isResponseCacheEnabled());
    }

    // 3. Weather Forecast Service (Location Transparency + Self-Healing Failover)
    @PostMapping("/services/weather/v1/forecast")
    public ResponseEntity<String> weatherForecast(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = checkGatewayGuards("Weather Service", consumerChannel, protocol, format, "WeatherForecast", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(
                    400,
                    ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng dữ liệu"),
                    format,
                    "WeatherForecast"
            );
        }

        String cityInput = str(payload.get("city"));
        WeatherInfo weather = stateService.findWeatherByCity(cityInput);
        if (weather == null) {
            return soapXmlHelper.buildResponse(
                    404,
                    ordered("code", "404 CITY_NOT_SUPPORTED", "error", "Chỉ hỗ trợ: Ha Noi, TP.HCM, Da Nang, Can Tho, Hai Phong"),
                    format,
                    "WeatherForecast"
            );
        }

        String cacheKey = "weather-service:v1:" + format + ":" + weather.getCity().toLowerCase();
        ResponseEntity<String> cached = tryServeFromCache(cacheKey, "Weather Service (Gateway Cache)", "weather-service", consumerChannel, protocol, payload, startMs);
        if (cached != null) {
            return cached;
        }
        applySimulatedLatency();

        ProviderConfig cfg = stateService.snapshotProviderConfig();
        if (!cfg.isWeatherPrimaryUp()) {
            if (cfg.isWeatherSelfHealing() && cfg.isWeatherBackupUp()) {
                stateService.recordCircuitOutcome("weather-service", true);
                Map<String, Object> data = weatherBaseMap(weather);
                data.put("servedByNode", "Weather-Node-2 (Backup Replica)");
                data.put("failoverTriggered", true);
                data.put("note", "Node-1 đang gặp sự cố -> Hệ thống tự phục hồi (Self-healing) định tuyến sang Node-2 trong suốt với Consumer!");

                stateService.addTraceLog(
                        "FAILOVER",
                        "Consumer (" + consumerChannel + ")",
                        "Weather Service -> Node-2 Replica",
                        protocol,
                        200,
                        System.currentTimeMillis() - startMs + 35,
                        "Self-Healing: Node-1 lỗi -> tự động chuyển sang Weather-Node-2 cho " + weather.getCity(),
                        payload,
                        data
                );
                return soapXmlHelper.buildResponse(200, data, format, "WeatherForecast");
            }

            stateService.recordCircuitOutcome("weather-service", false);
            Map<String, Object> timeoutErr = ordered(
                    "code", "504 GATEWAY_TIMEOUT",
                    "error", "Lỗi mất kết nối (Bảng 2.6): Weather-Node-1 không phản hồi và cơ chế dự phòng/tự phục hồi đang TẮT!"
            );
            stateService.addTraceLog(
                    "ERROR",
                    "Consumer (" + consumerChannel + ")",
                    "Weather-Node-1 (DOWN)",
                    protocol,
                    504,
                    System.currentTimeMillis() - startMs + 120,
                    "Lỗi 504 Timeout khi gọi Weather Service (" + weather.getCity() + ") do không có dự phòng",
                    payload,
                    timeoutErr
            );
            return soapXmlHelper.buildResponse(504, timeoutErr, format, "WeatherForecast");
        }

        stateService.recordCircuitOutcome("weather-service", true);
        Map<String, Object> respData = weatherBaseMap(weather);
        respData.put("servedByNode", "Weather-Node-1 (Primary)");
        respData.put("failoverTriggered", false);
        respData.put("consumedByChannel", consumerChannel);

        stateService.addTraceLog(
                "BIND_EXECUTE",
                "Consumer (" + consumerChannel + ")",
                "Weather Service (Node-1)",
                protocol,
                200,
                System.currentTimeMillis() - startMs,
                "[" + consumerChannel + "] lấy dự báo thời tiết " + weather.getCity() + " (" + weather.getTemperatureC() + "°C)",
                payload,
                respData
        );
        return cacheAndRespond(cacheKey, soapXmlHelper.buildResponse(200, respData, format, "WeatherForecast"), cfg.isResponseCacheEnabled());
    }

    // 4. Composite Order Orchestrator Service (Inventory -> Payment -> Shipping + Compensation)
    @PostMapping("/services/order/v1/checkout")
    public ResponseEntity<String> orderCheckout(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = applyGatewayPolicies("Order Composite Service", consumerChannel, protocol, format, "OrderCheckout", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        SoaStateService.AuthCheckResult authCheck = stateService.verifyBearerToken(request.getHeader("Authorization"));
        if (!authCheck.valid()) {
            Map<String, Object> errData = ordered("code", "401 UNAUTHORIZED", "error", authCheck.error());
            stateService.addTraceLog(
                    "ERROR",
                    "Consumer (" + consumerChannel + ")",
                    "Order Composite Service",
                    protocol,
                    401,
                    System.currentTimeMillis() - startMs,
                    "Từ chối thực thi chuỗi đặt hàng vì chưa xác thực Auth Service",
                    Map.of(),
                    errData
            );
            return soapXmlHelper.buildResponse(401, errData, format, "OrderCheckout");
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(
                    400,
                    ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng dữ liệu"),
                    format,
                    "OrderCheckout"
            );
        }

        String productId = str(payload.get("productId")).toUpperCase();
        if (productId.isEmpty()) {
            productId = "SP01";
        }
        int quantity = parseInt(payload.get("quantity"), 1);
        String address = str(payload.get("address"));
        if (address.isEmpty()) {
            address = "Hà Nội";
        }

        SoaStateService.OrderExecutionResult result = stateService.processOrder(productId, quantity, address);

        switch (result.outcome()) {
            case "INVALID":
                return soapXmlHelper.buildResponse(
                        400,
                        ordered("code", "400 INVALID_ORDER", "error", "Mã sản phẩm không hợp lệ hoặc số lượng <= 0"),
                        format,
                        "OrderCheckout"
                );

            case "OUT_OF_STOCK":
                stateService.addTraceLog(
                        "ERROR",
                        "Order Orchestrator",
                        "Inventory Service",
                        "INTERNAL_SOA",
                        409,
                        System.currentTimeMillis() - startMs,
                        "Đặt hàng thất bại ở bước Tồn kho (" + productId + ")",
                        payload,
                        Map.of("steps", result.steps())
                );
                Map<String, Object> outOfStock = new LinkedHashMap<>();
                outOfStock.put("code", "409 OUT_OF_STOCK");
                outOfStock.put("error", "Hết hàng trong kho");
                outOfStock.put("steps", result.steps());
                return soapXmlHelper.buildResponse(409, outOfStock, format, "OrderCheckout");

            case "COMPENSATED":
                stateService.recordCircuitOutcome("order-composite-service", false);
                Map<String, Object> compResp = new LinkedHashMap<>();
                compResp.put("code", "402 PAYMENT_FAILED_COMPENSATED");
                compResp.put("orderStatus", "ROLLED_BACK_SAFELY");
                compResp.put("message", "Thanh toán thất bại nhưng đã chạy xử lý bù hoàn kho toàn vẹn dữ liệu.");
                compResp.put("steps", result.steps());
                compResp.put("currentStock", result.remainingStock());
                stateService.addTraceLog(
                        "COMPENSATION",
                        "Order Orchestrator",
                        "Payment -> Inventory Compensation",
                        protocol,
                        402,
                        System.currentTimeMillis() - startMs,
                        "Thanh toán lỗi -> Đã thực hiện Xử lý bù (Saga Rollback) hoàn trả " + quantity + " " + productId,
                        payload,
                        compResp
                );
                return soapXmlHelper.buildResponse(402, compResp, format, "OrderCheckout");

            case "PARTIAL_FAILURE":
                stateService.recordCircuitOutcome("order-composite-service", false);
                Map<String, Object> bugResp = new LinkedHashMap<>();
                bugResp.put("code", "500 PARTIAL_TRANSACTION_INCONSISTENT");
                bugResp.put("orderStatus", "INCONSISTENT_DATA");
                bugResp.put("message", "Lỗi nghiêm trọng (Bảng 2.6): Thanh toán thất bại nhưng KHÔNG có xử lý bù -> Hàng trong kho đã bị trừ mất!");
                bugResp.put("steps", result.steps());
                bugResp.put("currentStock", result.remainingStock());
                stateService.addTraceLog(
                        "ERROR",
                        "Order Orchestrator",
                        "Payment Service (No Compensation)",
                        protocol,
                        500,
                        System.currentTimeMillis() - startMs,
                        "LỖI NGHIÊM TRỌNG: Thanh toán lỗi nhưng không hoàn kho -> dữ liệu mất đồng bộ!",
                        payload,
                        bugResp
                );
                return soapXmlHelper.buildResponse(500, bugResp, format, "OrderCheckout");

            default:
                stateService.recordCircuitOutcome("order-composite-service", true);
                Map<String, Object> orderResp = new LinkedHashMap<>();
                orderResp.put("orderId", result.orderId());
                orderResp.put("status", "COMPLETED");
                orderResp.put("product", result.productName());
                orderResp.put("quantity", result.quantity());
                orderResp.put("totalAmountVnd", result.totalAmountVnd());
                orderResp.put("trackingCode", result.trackingCode());
                orderResp.put("remainingStock", result.remainingStock());
                orderResp.put("securityNote", authCheck.warning() != null
                        ? authCheck.warning()
                        : "Xác thực chuỗi dịch vụ hợp lệ (" + authCheck.user().getUsername() + ")");
                orderResp.put("steps", result.steps());

                stateService.addTraceLog(
                        "BIND_EXECUTE",
                        "Consumer (" + consumerChannel + ")",
                        "Order Orchestrator (Inventory -> Payment -> Shipping -> Notification)",
                        protocol,
                        200,
                        System.currentTimeMillis() - startMs,
                        "Đặt hàng tổng hợp " + result.orderId() + " thành công (" + quantity + " x " + productId + ")",
                        payload,
                        orderResp
                );
                return soapXmlHelper.buildResponse(200, orderResp, format, "OrderCheckout");
        }
    }

    // 5. Payment Gateway Service
    @PostMapping("/services/payment/v1/charge")
    public ResponseEntity<String> paymentCharge(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = applyGatewayPolicies("Payment Gateway", consumerChannel, protocol, format, "PaymentCharge", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        SoaStateService.AuthCheckResult authCheck = stateService.verifyBearerToken(request.getHeader("Authorization"));
        if (!authCheck.valid()) {
            Map<String, Object> errData = ordered("code", "401 UNAUTHORIZED", "error", authCheck.error());
            return soapXmlHelper.buildResponse(401, errData, format, "PaymentCharge");
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng dữ liệu"), format, "PaymentCharge");
        }

        long amountVnd = parseLong(payload.get("amountVnd"), 0L);
        String method = str(payload.get("method")).toUpperCase();
        if (method.isEmpty()) method = "VNPAY";
        String orderRef = str(payload.get("orderRef"));
        if (orderRef.isEmpty()) orderRef = "ORD-LIVE";

        if (amountVnd <= 0) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 INVALID_AMOUNT", "error", "Số tiền thanh toán phải > 0"), format, "PaymentCharge");
        }

        ProviderConfig cfg = stateService.snapshotProviderConfig();
        if (cfg.isOrderPaymentFail()) {
            stateService.recordCircuitOutcome("payment-service", false);
            Map<String, Object> declined = ordered("code", "402 PAYMENT_DECLINED", "error", "Cổng thanh toán từ chối giao dịch (" + method + ")");
            stateService.addTraceLog("ERROR", "Consumer (" + consumerChannel + ")", "Payment Gateway (" + method + ")", protocol, 402,
                    System.currentTimeMillis() - startMs, "Giao dịch " + orderRef + " bị từ chối qua " + method, payload, declined);
            return soapXmlHelper.buildResponse(402, declined, format, "PaymentCharge");
        }

        stateService.recordCircuitOutcome("payment-service", true);
        var savedPay = stateService.processDirectPayment(orderRef, method, amountVnd);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("transactionId", savedPay.getTransactionId());
        resp.put("orderRef", savedPay.getOrderRef());
        resp.put("status", savedPay.getStatus());
        resp.put("method", savedPay.getMethod());
        resp.put("amountVnd", savedPay.getAmountVnd());
        resp.put("feeVnd", savedPay.getFeeVnd());
        resp.put("gateway", savedPay.getMethod() + " Gateway v1");
        resp.put("paidAt", savedPay.getPaidAt());

        stateService.addTraceLog("BIND_EXECUTE", "Consumer (" + consumerChannel + ")", "Payment Gateway (" + savedPay.getMethod() + ")", protocol, 200,
                System.currentTimeMillis() - startMs, "Thanh toán " + amountVnd + "đ qua " + savedPay.getMethod() + " thành công (" + savedPay.getTransactionId() + ")", payload, resp);
        return soapXmlHelper.buildResponse(200, resp, format, "PaymentCharge");
    }

    // 5b. Payment Service - Refund Transaction
    @PostMapping("/services/payment/v1/refund")
    public ResponseEntity<String> paymentRefund(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = applyGatewayPolicies("Payment Gateway (Refund)", consumerChannel, protocol, format, "PaymentRefund", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        SoaStateService.AuthCheckResult authCheck = stateService.verifyBearerToken(request.getHeader("Authorization"));
        if (!authCheck.valid()) {
            Map<String, Object> errData = ordered("code", "401 UNAUTHORIZED", "error", authCheck.error());
            return soapXmlHelper.buildResponse(401, errData, format, "PaymentRefund");
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Payload không đúng chuẩn JSON/XML"), format, "PaymentRefund");
        }

        String txId = str(payload.get("transactionId"));
        if (txId.isEmpty()) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 MISSING_TRANSACTION_ID", "error", "Vui lòng nhập mã giao dịch (transactionId) cần hoàn tiền."), format, "PaymentRefund");
        }

        SoaStateService.PaymentRefundResult result = stateService.refundPaymentTransaction(txId);
        if ("NOT_FOUND".equals(result.status())) {
            Map<String, Object> notFound = new LinkedHashMap<>();
            notFound.put("code", "404 TRANSACTION_NOT_FOUND");
            notFound.put("error", result.error());
            notFound.put("transactionId", txId);
            stateService.addTraceLog("ERROR", "Consumer (" + consumerChannel + ")", "Payment Gateway (Refund)", protocol, 404,
                    System.currentTimeMillis() - startMs, "Không tìm thấy giao dịch " + txId + " để hoàn tiền", payload, notFound);
            return soapXmlHelper.buildResponse(404, notFound, format, "PaymentRefund");
        }
        if ("ALREADY_REFUNDED".equals(result.status())) {
            Map<String, Object> conflict = new LinkedHashMap<>();
            conflict.put("code", "409 ALREADY_REFUNDED");
            conflict.put("error", result.error());
            conflict.put("transactionId", txId);
            stateService.addTraceLog("ERROR", "Consumer (" + consumerChannel + ")", "Payment Gateway (Refund)", protocol, 409,
                    System.currentTimeMillis() - startMs, "Giao dịch " + txId + " đã hoàn tiền trước đó", payload, conflict);
            return soapXmlHelper.buildResponse(409, conflict, format, "PaymentRefund");
        }

        var p = result.payment();
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("transactionId", p.getTransactionId());
        resp.put("orderRef", p.getOrderRef());
        resp.put("method", p.getMethod());
        resp.put("refundedAmountVnd", p.getAmountVnd());
        resp.put("status", p.getStatus());
        resp.put("refundedAt", Instant.now().toString());
        resp.put("message", "Đã hoàn tiền thành công " + p.getAmountVnd() + " đ cho giao dịch " + p.getTransactionId());

        stateService.addTraceLog("COMPENSATION", "Consumer (" + consumerChannel + ")", "Payment Gateway (Refund)", protocol, 200,
                System.currentTimeMillis() - startMs, "Hoàn tiền giao dịch " + p.getTransactionId() + " (" + p.getAmountVnd() + " đ)", payload, resp);
        return soapXmlHelper.buildResponse(200, resp, format, "PaymentRefund");
    }

    // 6. Notification Service (Email / SMS / Push)
    @PostMapping("/services/notification/v1/send")
    public ResponseEntity<String> sendNotification(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = applyGatewayPolicies("Notification Hub", consumerChannel, protocol, format, "SendNotification", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng dữ liệu"), format, "SendNotification");
        }

        String channel = str(payload.get("channel")).toUpperCase();
        if (channel.isEmpty()) channel = "EMAIL";
        String recipient = str(payload.get("recipient"));
        String title = str(payload.get("title"));
        if (title.isEmpty()) title = "Thông báo từ SOA Service Hub";
        String message = str(payload.get("message"));

        if (recipient.isEmpty() || message.isEmpty()) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 MISSING_RECIPIENT", "error", "Vui lòng nhập người nhận (recipient) và nội dung (message)"), format, "SendNotification");
        }

        stateService.recordCircuitOutcome("notification-service", true);
        var savedMsg = stateService.sendAndSaveNotification(channel, recipient, title, message);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("messageId", savedMsg.getMessageId());
        resp.put("channel", savedMsg.getChannel());
        resp.put("recipient", savedMsg.getRecipient());
        resp.put("title", savedMsg.getTitle());
        resp.put("status", savedMsg.getStatus());
        resp.put("provider", "OmniNotify (" + savedMsg.getChannel() + ")");
        resp.put("deliveredAt", savedMsg.getDeliveredAt());

        stateService.addTraceLog("BIND_EXECUTE", "Consumer (" + consumerChannel + ")", "Notification Hub (" + savedMsg.getChannel() + ")", protocol, 200,
                System.currentTimeMillis() - startMs, "Đã gửi " + savedMsg.getChannel() + " tới " + recipient + " (" + savedMsg.getMessageId() + ")", payload, resp);
        return soapXmlHelper.buildResponse(200, resp, format, "SendNotification");
    }

    // 7. Shipping & Tracking Service
    @PostMapping("/services/shipping/v1/quote")
    public ResponseEntity<String> shippingQuote(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ResponseEntity<String> policyBlocked = applyGatewayPolicies("Shipping & Tracking", consumerChannel, protocol, format, "ShippingQuote", startMs);
        if (policyBlocked != null) {
            return policyBlocked;
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng dữ liệu"), format, "ShippingQuote");
        }

        String city = str(payload.get("city"));
        if (city.isEmpty()) city = "Ha Noi";
        double weightKg = parseDouble(payload.get("weightKg"), 1.5);
        String carrier = str(payload.get("carrier")).toUpperCase();
        if (carrier.isEmpty()) carrier = "GHN";

        if (weightKg <= 0) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 INVALID_SHIPPING_REQUEST", "error", "Khối lượng hàng phải > 0 kg"), format, "ShippingQuote");
        }

        stateService.recordCircuitOutcome("shipping-service", true);
        var savedShip = stateService.createAndSaveShipment(carrier, city, weightKg);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("trackingCode", savedShip.getTrackingCode());
        resp.put("carrier", savedShip.getCarrier());
        resp.put("destinationCity", savedShip.getDestinationCity());
        resp.put("weightKg", savedShip.getWeightKg());
        resp.put("shippingFeeVnd", savedShip.getShippingFeeVnd());
        resp.put("estimatedDays", savedShip.getEstimatedDays());
        resp.put("status", savedShip.getStatus());

        stateService.addTraceLog("BIND_EXECUTE", "Consumer (" + consumerChannel + ")", "Shipping Service (" + savedShip.getCarrier() + ")", protocol, 200,
                System.currentTimeMillis() - startMs, "Báo giá & tạo vận đơn " + savedShip.getTrackingCode() + " đi " + savedShip.getDestinationCity() + " (" + savedShip.getShippingFeeVnd() + "đ)", payload, resp);
        return soapXmlHelper.buildResponse(200, resp, format, "ShippingQuote");
    }

    @PostMapping("/services/shipping/v1/advance")
    public ResponseEntity<String> advanceShipment(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        String format = soapXmlHelper.detectFormat(request, formatParam);
        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng"), format, "ShippingAdvance");
        }
        String trackingCode = str(payload.get("trackingCode"));
        vn.edu.soa.entity.ShipmentEntity updated = stateService.advanceShipmentStatus(trackingCode);
        if (updated == null) {
            return soapXmlHelper.buildResponse(404, ordered("code", "404 SHIPMENT_NOT_FOUND", "error", "Không tìm thấy mã vận đơn " + trackingCode), format, "ShippingAdvance");
        }
        stateService.addTraceLog("BIND_EXECUTE", "Logistics Carrier", "Shipping (" + trackingCode + ")", "REST/JSON", 200, 3,
                "Cập nhật hành trình " + trackingCode + " -> " + updated.getStatus(), payload, updated);
        return soapXmlHelper.buildResponse(200, updated, format, "ShippingAdvance");
    }

    @PostMapping("/services/shipping/v1/track")
    public ResponseEntity<String> trackShipment(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");
        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng"), format, "ShippingTrack");
        }
        String trackingCode = str(payload.get("trackingCode"));
        if (trackingCode.isEmpty()) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 MISSING_TRACKING", "error", "Cần cung cấp mã vận đơn (trackingCode)"), format, "ShippingTrack");
        }
        vn.edu.soa.entity.ShipmentEntity ship = stateService.findShipmentByTrackingCode(trackingCode);
        if (ship == null) {
            return soapXmlHelper.buildResponse(404, ordered("code", "404 SHIPMENT_NOT_FOUND", "error", "Không tìm thấy vận đơn " + trackingCode), format, "ShippingTrack");
        }
        String stageNote = switch (ship.getStatus()) {
            case "DELIVERED" -> "Đã giao hàng thành công tới người nhận";
            case "IN_TRANSIT" -> "Đang trung chuyển tới kho " + ship.getDestinationCity();
            default -> "Đơn vị " + ship.getCarrier() + " đang chờ lấy hàng";
        };
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("trackingCode", ship.getTrackingCode());
        resp.put("carrier", ship.getCarrier());
        resp.put("destinationCity", ship.getDestinationCity());
        resp.put("weightKg", ship.getWeightKg());
        resp.put("shippingFeeVnd", ship.getShippingFeeVnd());
        resp.put("estimatedDays", ship.getEstimatedDays());
        resp.put("status", ship.getStatus());
        resp.put("stageNote", stageNote);
        resp.put("createdAt", ship.getCreatedAt());

        stateService.addTraceLog("BIND_EXECUTE", "Consumer (" + consumerChannel + ")", "Shipping Track (" + trackingCode + ")", protocol, 200,
                System.currentTimeMillis() - startMs, "Tra cứu vận đơn " + trackingCode + " (" + ship.getStatus() + ")", payload, resp);
        return soapXmlHelper.buildResponse(200, resp, format, "ShippingTrack");
    }

    // 7b. Order Ledger & Refund Compensation
    @GetMapping("/api/orders")
    public ResponseEntity<String> listOrders(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        return soapXmlHelper.buildResponse(
                200,
                Map.of("orders", stateService.getOrdersSnapshot()),
                soapXmlHelper.detectFormat(request, formatParam),
                "ListOrders"
        );
    }

    @PostMapping("/services/order/v1/refund")
    public ResponseEntity<String> refundOrder(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        String format = soapXmlHelper.detectFormat(request, formatParam);
        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 BAD_REQUEST", "error", "Sai định dạng dữ liệu"), format, "OrderRefund");
        }
        String orderId = str(payload.get("orderId"));
        if (orderId.isEmpty()) {
            return soapXmlHelper.buildResponse(400, ordered("code", "400 MISSING_ORDER_ID", "error", "Thiếu mã đơn hàng (orderId)"), format, "OrderRefund");
        }
        OrderRecord updated = stateService.refundOrder(orderId);
        if (updated == null) {
            return soapXmlHelper.buildResponse(404, ordered("code", "404 ORDER_NOT_FOUND", "error", "Không tìm thấy đơn hàng " + orderId), format, "OrderRefund");
        }
        return soapXmlHelper.buildResponse(200, Map.of("message", "Đã hoàn tiền & hoàn kho thành công", "order", updated), format, "OrderRefund");
    }

    // 8. Generic handler for dynamically registered custom services
    @PostMapping("/services/**")
    public ResponseEntity<String> dynamicCustomService(
            @RequestBody(required = false) String rawBody,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String pathname = request.getRequestURI();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String protocol = protocolLabel(format);
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");

        ServiceMetadata customSvc = stateService.findCustomServiceByEndpoint(pathname);
        if (customSvc == null) {
            return soapXmlHelper.buildResponse(
                    404,
                    Map.of("error", "Không tìm thấy endpoint: " + pathname),
                    format,
                    "Service"
            );
        }
        if (!customSvc.isRegistered()) {
            return soapXmlHelper.buildResponse(
                    404,
                    Map.of("error", "Dịch vụ đã bị hủy đăng ký"),
                    format,
                    "CustomService"
            );
        }
        if (customSvc.isRequiresAuth()) {
            SoaStateService.AuthCheckResult authCheck = stateService.verifyBearerToken(request.getHeader("Authorization"));
            if (!authCheck.valid()) {
                return soapXmlHelper.buildResponse(
                        401,
                        ordered("code", "401 UNAUTHORIZED", "error", authCheck.error()),
                        format,
                        "CustomService"
                );
            }
        }

        Map<String, Object> payload;
        try {
            payload = soapXmlHelper.parsePayload(rawBody, format);
        } catch (Exception e) {
            return soapXmlHelper.buildResponse(400, Map.of("error", "Sai định dạng dữ liệu"), format, "CustomService");
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("serviceId", customSvc.getId());
        if (pathname.contains("/currency/")) {
            double amount = parseDouble(payload.get("amount"), 100.0);
            if (amount <= 0) {
                Map<String, Object> err = ordered("code", "400 INVALID_AMOUNT", "error", "Số tiền quy đổi (amount) phải lớn hơn 0.");
                stateService.addTraceLog("ERROR", "Consumer (" + consumerChannel + ")", customSvc.getName(), protocol, 400,
                        System.currentTimeMillis() - startMs, "Số tiền quy đổi không hợp lệ: " + amount, payload, err);
                return soapXmlHelper.buildResponse(400, err, format, "CurrencyConvert");
            }
            String from = str(payload.get("fromCurrency")).toUpperCase();
            if (from.isEmpty()) from = "USD";
            if (!Set.of("USD", "EUR", "JPY", "GBP").contains(from)) {
                Map<String, Object> err = ordered("code", "400 UNSUPPORTED_CURRENCY", "error", "Không hỗ trợ loại tiền tệ: " + from);
                stateService.addTraceLog("ERROR", "Consumer (" + consumerChannel + ")", customSvc.getName(), protocol, 400,
                        System.currentTimeMillis() - startMs, "Mã tiền tệ không được hỗ trợ: " + from, payload, err);
                return soapXmlHelper.buildResponse(400, err, format, "CurrencyConvert");
            }
            long rate = switch (from) {
                case "EUR" -> 27_200L;
                case "JPY" -> 168L;
                case "GBP" -> 32_100L;
                default -> 25_450L;
            };
            long convertedVnd = Math.round(amount * rate);
            resp.put("fromCurrency", from);
            resp.put("toCurrency", "VND");
            resp.put("amount", amount);
            resp.put("exchangeRate", rate);
            resp.put("convertedVnd", convertedVnd);
            resp.put("reply", amount + " " + from + " = " + convertedVnd + " VND (Tỉ giá " + rate + ")");
        } else if (pathname.contains("/crm/")) {
            String custId = str(payload.get("customerId")).toUpperCase();
            if (custId.isEmpty()) custId = "KH001";
            boolean vip = custId.endsWith("1") || custId.endsWith("9") || custId.contains("VIP");
            resp.put("customerId", custId);
            resp.put("tier", vip ? "PLATINUM" : "GOLD");
            resp.put("loyaltyPoints", vip ? 12_800 : 4_250);
            resp.put("discountPercent", vip ? 12 : 5);
            resp.put("reply", "Hồ sơ CRM " + custId + " · Hạng " + (vip ? "PLATINUM" : "GOLD") + " (" + (vip ? "12.800" : "4.250") + " điểm)");
        } else {
            Object messageVal = payload.get("message");
            String replyDetail = messageVal != null ? String.valueOf(messageVal) : String.valueOf(payload);
            resp.put("reply", "Dịch vụ \"" + customSvc.getName() + "\" đã xử lý thông điệp: " + replyDetail);
        }
        resp.put("provider", customSvc.getProviderName());
        resp.put("timestamp", Instant.now().toString());

        stateService.addTraceLog(
                "BIND_EXECUTE",
                "Consumer (" + consumerChannel + ")",
                customSvc.getName(),
                protocol,
                200,
                System.currentTimeMillis() - startMs,
                "Gọi dịch vụ tùy biến \"" + customSvc.getName() + "\" thành công",
                payload,
                resp
        );
        return soapXmlHelper.buildResponse(200, resp, format, "CustomService");
    }

    private String resolveCircuitServiceId(String operationName) {
        return switch (operationName) {
            case "StudentLookup", "StudentLookupV2" -> "student-service";
            case "WeatherForecast" -> "weather-service";
            case "OrderCheckout" -> "order-composite-service";
            case "PaymentCharge", "PaymentRefund" -> "payment-service";
            case "SendNotification" -> "notification-service";
            case "ShippingQuote" -> "shipping-service";
            default -> null;
        };
    }

    private ResponseEntity<String> applyGatewayPolicies(
            String targetName,
            String consumerChannel,
            String protocol,
            String format,
            String operationName,
            long startMs) {
        ResponseEntity<String> blocked = checkGatewayGuards(targetName, consumerChannel, protocol, format, operationName, startMs);
        if (blocked != null) {
            return blocked;
        }
        applySimulatedLatency();
        return null;
    }

    private ResponseEntity<String> checkGatewayGuards(
            String targetName,
            String consumerChannel,
            String protocol,
            String format,
            String operationName,
            long startMs) {
        String cbServiceId = resolveCircuitServiceId(operationName);
        Map<String, Object> cbCheck = stateService.checkCircuitBeforeCall(cbServiceId);
        if (!Boolean.TRUE.equals(cbCheck.get("allowed"))) {
            long retryAfter = cbCheck.get("retryAfterSec") instanceof Number n ? n.longValue() : 15L;
            Map<String, Object> openErr = new LinkedHashMap<>();
            openErr.put("code", "503 CIRCUIT_OPEN");
            openErr.put("circuitState", "OPEN");
            openErr.put("serviceId", cbServiceId);
            openErr.put("retryAfterSec", retryAfter);
            openErr.put("error", "Circuit Breaker đang ngắt mạch (" + cbServiceId + ") sau "
                    + cbCheck.get("failureCount") + " lỗi liên tiếp. Chặn gọi ngay (Fail-Fast), thử lại sau " + retryAfter + "s.");
            stateService.addTraceLog(
                    "ERROR",
                    "Consumer (" + consumerChannel + ")",
                    targetName + " (Circuit OPEN)",
                    protocol,
                    503,
                    System.currentTimeMillis() - startMs,
                    "Circuit Breaker OPEN: Chặn tức thì 503 SERVICE_UNAVAILABLE (" + cbServiceId + ")",
                    Map.of("serviceId", cbServiceId),
                    openErr
            );
            return soapXmlHelper.buildResponse(503, openErr, format, operationName);
        }
        if (!stateService.allowServiceCallWithRateLimit()) {
            Map<String, Object> rateErr = ordered(
                    "code", "429 TOO_MANY_REQUESTS",
                    "error", "Gateway Rate Limit (QoS): Vượt quá 5 lượt gọi / 10 giây! Vui lòng chờ hoặc tắt giới hạn tốc độ."
            );
            stateService.addTraceLog(
                    "ERROR",
                    "Consumer (" + consumerChannel + ")",
                    targetName + " (Rate Limiter)",
                    protocol,
                    429,
                    System.currentTimeMillis() - startMs,
                    "Bị chặn 429 Too Many Requests do vượt ngưỡng QoS (5 req/10s)",
                    Map.of(),
                    rateErr
            );
            return soapXmlHelper.buildResponse(429, rateErr, format, operationName);
        }
        return null;
    }

    private void applySimulatedLatency() {
        int delayMs = stateService.snapshotProviderConfig().getSimulatedLatencyMs();
        if (delayMs > 0) {
            try {
                Thread.sleep(delayMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    private ResponseEntity<String> tryServeFromCache(
            String cacheKey,
            String targetName,
            String serviceId,
            String consumerChannel,
            String protocol,
            Map<String, Object> payload,
            long startMs) {
        SoaStateService.CachedServiceResponse hit = stateService.getCachedResponse(cacheKey);
        if (hit == null) {
            return null;
        }
        stateService.recordCircuitOutcome(serviceId, true);
        stateService.addTraceLog(
                "BIND_EXECUTE",
                "Consumer (" + consumerChannel + ")",
                targetName,
                protocol,
                200,
                Math.max(1L, System.currentTimeMillis() - startMs),
                "[Cache HIT] Phục vụ tức thì từ Gateway Cache cho " + serviceId,
                payload,
                Map.of("cache", "HIT", "cacheKey", cacheKey)
        );
        return ResponseEntity.status(200)
                .header("Content-Type", hit.contentType())
                .header("X-SOA-Protocol", hit.protocolHeader())
                .header("X-SOA-Cache", "HIT")
                .body(hit.body());
    }

    private ResponseEntity<String> cacheAndRespond(String cacheKey, ResponseEntity<String> response, boolean cacheEnabled) {
        String body = response.getBody();
        String cType = response.getHeaders().getFirst("Content-Type");
        String proto = response.getHeaders().getFirst("X-SOA-Protocol");
        if (cacheEnabled && response.getStatusCode().value() == 200 && body != null) {
            stateService.putCachedResponse(cacheKey, body, cType != null ? cType : "application/json; charset=utf-8", proto != null ? proto : "REST/JSON");
        }
        return ResponseEntity.status(response.getStatusCode())
                .headers(response.getHeaders())
                .header("X-SOA-Cache", cacheEnabled ? "MISS" : "BYPASS")
                .body(body);
    }

    private Map<String, Object> weatherBaseMap(WeatherInfo w) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("city", w.getCity());
        m.put("temperatureC", w.getTemperatureC());
        m.put("humidityPercent", w.getHumidityPercent());
        m.put("condition", w.getCondition());
        m.put("windKmh", w.getWindKmh());
        return m;
    }

    private Map<String, Object> ordered(String k1, Object v1, String k2, Object v2) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put(k1, v1);
        m.put(k2, v2);
        return m;
    }

    private String protocolLabel(String format) {
        return "xml".equalsIgnoreCase(format) ? "SOAP/XML" : "REST/JSON";
    }

    private String nonEmptyHeader(HttpServletRequest req, String name, String fallback) {
        String val = req.getHeader(name);
        return (val == null || val.isBlank()) ? fallback : val;
    }

    private String str(Object val) {
        return val == null ? "" : String.valueOf(val).trim();
    }

    private long parseLong(Object val, long fallback) {
        if (val == null) return fallback;
        if (val instanceof Number n) return n.longValue();
        try {
            return Long.parseLong(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private double parseDouble(Object val, double fallback) {
        if (val == null) return fallback;
        if (val instanceof Number n) return n.doubleValue();
        try {
            return Double.parseDouble(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private int parseInt(Object val, int fallback) {
        if (val == null) {
            return fallback;
        }
        if (val instanceof Number n) {
            return n.intValue();
        }
        try {
            return Integer.parseInt(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
