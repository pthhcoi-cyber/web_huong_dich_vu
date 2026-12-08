package vn.edu.soa.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.soa.model.ProviderConfig;
import vn.edu.soa.model.StudentRecord;
import vn.edu.soa.model.WeatherInfo;
import vn.edu.soa.service.SoaStateService;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/workflows")
public class WorkflowController {

    private final SoaStateService stateService;

    public WorkflowController(SoaStateService stateService) {
        this.stateService = stateService;
    }

    @SuppressWarnings("unchecked")
    @PostMapping("/execute")
    public ResponseEntity<Map<String, Object>> executeWorkflow(
            @RequestBody(required = false) Map<String, Object> body,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        Map<String, Object> req = body == null ? Map.of() : body;
        List<String> stepIds = req.get("steps") instanceof List<?> rawList
                ? rawList.stream().map(String::valueOf).toList()
                : List.of("auth", "payment", "shipping", "notification");

        if (stepIds.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Cần chọn ít nhất 1 dịch vụ trong chuỗi điều phối."));
        }

        String channel = request.getHeader("X-Consumer-Channel");
        if (channel == null || channel.isBlank()) channel = "Workflow Composer";

        String city = strOr(req.get("city"), "Ha Noi");
        String recipient = strOr(req.get("recipient"), "khachhang@example.com");
        String payMethod = strOr(req.get("paymentMethod"), "VNPAY");
        long amountVnd = parseLong(req.get("amountVnd"), 450_000L);
        String studentId = strOr(req.get("studentId"), "SV001").toUpperCase();

        ProviderConfig cfg = stateService.snapshotProviderConfig();
        List<Map<String, Object>> results = new ArrayList<>();
        String contextToken = null;
        String contextSummary = "";
        boolean overallSuccess = true;

        for (String step : stepIds) {
            long stepStart = System.currentTimeMillis();
            Map<String, Object> stepOut = new LinkedHashMap<>();
            stepOut.put("service", step);

            switch (step) {
                case "auth" -> {
                    contextToken = stateService.issueToken("consumer");
                    stepOut.put("serviceName", "Auth Service");
                    stepOut.put("status", "SUCCESS");
                    stepOut.put("httpStatus", 200);
                    stepOut.put("detail", "Cấp Token xác thực: " + contextToken.substring(0, 12) + "...");
                    stepOut.put("latencyMs", System.currentTimeMillis() - stepStart + 4);
                }
                case "payment" -> {
                    stepOut.put("serviceName", "Payment Gateway (" + payMethod + ")");
                    if (cfg.isAuthEnforced() && contextToken == null) {
                        overallSuccess = false;
                        stepOut.put("status", "FAILED");
                        stepOut.put("httpStatus", 401);
                        stepOut.put("detail", "Thiếu bước Auth! Bị chặn 401 Unauthorized.");
                    } else if (cfg.isOrderPaymentFail()) {
                        overallSuccess = false;
                        stepOut.put("status", "FAILED");
                        stepOut.put("httpStatus", 402);
                        stepOut.put("detail", "Cổng thanh toán " + payMethod + " từ chối giao dịch " + amountVnd + "đ.");
                    } else {
                        String txId = "TXN-" + Long.toHexString(System.currentTimeMillis()).toUpperCase();
                        contextSummary = "Đã thanh toán " + amountVnd + "đ (" + txId + ")";
                        stepOut.put("status", "SUCCESS");
                        stepOut.put("httpStatus", 200);
                        stepOut.put("detail", contextSummary);
                    }
                    stepOut.put("latencyMs", System.currentTimeMillis() - stepStart + 12);
                }
                case "shipping" -> {
                    stepOut.put("serviceName", "Shipping Service (GHN)");
                    String code = "GHN-" + (100_000 + new Random().nextInt(900_000));
                    contextSummary = (contextSummary.isEmpty() ? "" : contextSummary + " · ") + "Vận đơn " + code + " đi " + city;
                    stepOut.put("status", "SUCCESS");
                    stepOut.put("httpStatus", 200);
                    stepOut.put("detail", "Tạo vận đơn " + code + " tới " + city);
                    stepOut.put("latencyMs", System.currentTimeMillis() - stepStart + 9);
                }
                case "weather" -> {
                    stepOut.put("serviceName", "Weather Service");
                    WeatherInfo w = stateService.findWeatherByCity(city);
                    if (w == null) {
                        overallSuccess = false;
                        stepOut.put("status", "FAILED");
                        stepOut.put("httpStatus", 404);
                        stepOut.put("detail", "Không hỗ trợ thành phố " + city);
                    } else if (!cfg.isWeatherPrimaryUp() && !cfg.isWeatherSelfHealing()) {
                        overallSuccess = false;
                        stepOut.put("status", "FAILED");
                        stepOut.put("httpStatus", 504);
                        stepOut.put("detail", "Node-1 mất kết nối & tắt Self-Healing (504).");
                    } else {
                        String node = cfg.isWeatherPrimaryUp() ? "Node-1" : "Node-2 (Failover)";
                        contextSummary = (contextSummary.isEmpty() ? "" : contextSummary + " · ") + w.getCity() + " " + w.getTemperatureC() + "°C";
                        stepOut.put("status", "SUCCESS");
                        stepOut.put("httpStatus", 200);
                        stepOut.put("detail", w.getCity() + ": " + w.getTemperatureC() + "°C (" + node + ")");
                    }
                    stepOut.put("latencyMs", System.currentTimeMillis() - stepStart + 8);
                }
                case "student" -> {
                    stepOut.put("serviceName", "Profile / Student Service");
                    StudentRecord s = stateService.getStudent(studentId);
                    if (cfg.isAuthEnforced() && contextToken == null) {
                        overallSuccess = false;
                        stepOut.put("status", "FAILED");
                        stepOut.put("httpStatus", 401);
                        stepOut.put("detail", "Thiếu Token xác thực từ Auth Service (401).");
                    } else if (s == null) {
                        overallSuccess = false;
                        stepOut.put("status", "FAILED");
                        stepOut.put("httpStatus", 404);
                        stepOut.put("detail", "Không tìm thấy hồ sơ " + studentId);
                    } else {
                        contextSummary = (contextSummary.isEmpty() ? "" : contextSummary + " · ") + s.getFullName();
                        stepOut.put("status", "SUCCESS");
                        stepOut.put("httpStatus", 200);
                        stepOut.put("detail", s.getFullName() + " (" + cfg.getStudentStorageEngine() + ")");
                    }
                    stepOut.put("latencyMs", System.currentTimeMillis() - stepStart + 7);
                }
                case "notification" -> {
                    stepOut.put("serviceName", "Notification Hub (Email)");
                    String msg = contextSummary.isEmpty() ? "Thông báo từ SOA Workflow" : contextSummary;
                    stepOut.put("status", "SUCCESS");
                    stepOut.put("httpStatus", 200);
                    stepOut.put("detail", "Đã gửi Email tới " + recipient + ": [" + msg + "]");
                    stepOut.put("latencyMs", System.currentTimeMillis() - stepStart + 6);
                }
                default -> {
                    overallSuccess = false;
                    stepOut.put("status", "FAILED");
                    stepOut.put("httpStatus", 400);
                    stepOut.put("detail", "Bước không xác định: " + step);
                    stepOut.put("latencyMs", 1);
                }
            }

            results.add(stepOut);
            if (!overallSuccess) {
                break;
            }
        }

        long totalMs = Math.max(1, System.currentTimeMillis() - startMs);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("workflowId", "WF-" + String.valueOf(System.currentTimeMillis()).substring(7));
        response.put("status", overallSuccess ? "COMPLETED" : "STOPPED_ON_ERROR");
        response.put("stepsExecuted", results.size());
        response.put("totalSteps", stepIds.size());
        response.put("results", results);
        response.put("timestamp", Instant.now().toString());

        stateService.addTraceLog(
                overallSuccess ? "BIND_EXECUTE" : "ERROR",
                "Workflow Composer (" + channel + ")",
                "Orchestrator (" + String.join(" -> ", stepIds) + ")",
                "REST/JSON",
                overallSuccess ? 200 : 422,
                totalMs,
                "Thực thi chuỗi điều phối " + stepIds.size() + " bước -> " + response.get("status"),
                req,
                response
        );

        return ResponseEntity.status(overallSuccess ? 200 : 422).body(response);
    }

    private String strOr(Object v, String fallback) {
        if (v == null) return fallback;
        String s = String.valueOf(v).trim();
        return s.isEmpty() ? fallback : s;
    }

    private long parseLong(Object v, long fallback) {
        if (v == null) return fallback;
        if (v instanceof Number n) return n.longValue();
        try {
            return Long.parseLong(String.valueOf(v).trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
