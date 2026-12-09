package vn.edu.soa.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.soa.model.InventoryItem;
import vn.edu.soa.model.StudentRecord;
import vn.edu.soa.service.SoaStateService;

import java.util.Map;

@RestController
@RequestMapping("/api/data")
public class DataManagementController {

    private final SoaStateService stateService;

    public DataManagementController(SoaStateService stateService) {
        this.stateService = stateService;
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary() {
        return ResponseEntity.ok(stateService.getDatabaseSummary());
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> analytics() {
        return ResponseEntity.ok(stateService.getAnalyticsOverview());
    }

    @PostMapping("/clear-transactions")
    public ResponseEntity<Map<String, Object>> clearTransactions() {
        return ResponseEntity.ok(stateService.clearDemoTransactions());
    }

    @PostMapping("/payments/{id}/refund")
    public ResponseEntity<Map<String, Object>> adminRefundPayment(@PathVariable("id") String id) {
        SoaStateService.PaymentRefundResult result = stateService.refundPaymentTransaction(id);
        if ("NOT_FOUND".equals(result.status())) {
            return ResponseEntity.status(404).body(Map.of("error", result.error()));
        }
        if ("ALREADY_REFUNDED".equals(result.status())) {
            return ResponseEntity.status(409).body(Map.of("error", result.error()));
        }
        var p = result.payment();
        stateService.addTraceLog("COMPENSATION", "Database Admin", "MySQL Payments (" + p.getTransactionId() + ")", "SQL/JPA", 200, 4,
                "Hoàn tiền trực tiếp giao dịch " + p.getTransactionId() + " (" + p.getAmountVnd() + " đ)",
                Map.of("transactionId", p.getTransactionId()), Map.of("status", p.getStatus()));
        return ResponseEntity.ok(Map.of("transactionId", p.getTransactionId(), "status", p.getStatus()));
    }

    @PutMapping("/users/{username}/role")
    public ResponseEntity<Map<String, Object>> updateUserRole(
            @PathVariable("username") String username,
            @RequestBody(required = false) Map<String, Object> body) {
        String role = str(body == null ? null : body.get("role"));
        SoaStateService.StudioAuthResult result = stateService.updateStudioUserRole(username, role);
        if (!result.ok()) {
            return ResponseEntity.status(result.statusCode()).body(Map.of("error", result.error()));
        }
        return ResponseEntity.ok(Map.of("user", result.user()));
    }

    @DeleteMapping("/users/{username}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable("username") String username) {
        SoaStateService.StudioAuthResult result = stateService.deleteStudioUser(username);
        if (!result.ok()) {
            return ResponseEntity.status(result.statusCode()).body(Map.of("error", result.error()));
        }
        return ResponseEntity.ok(Map.of("deleted", true, "username", username));
    }

    @PostMapping("/students")
    public ResponseEntity<Map<String, Object>> upsertStudent(@RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> req = body == null ? Map.of() : body;
        String id = str(req.get("studentId"));
        String fullName = str(req.get("fullName"));
        String className = strOr(req.get("className"), "CNTT-K20");
        String major = strOr(req.get("major"), "Kỹ thuật phần mềm");
        double gpa = parseDouble(req.get("gpa"), 3.5);
        String status = strOr(req.get("status"), "Đang học");

        if (id.isEmpty() || fullName.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Cần nhập mã hồ sơ (studentId) và họ tên (fullName)."));
        }

        StudentRecord saved = stateService.upsertStudent(id, fullName, className, major, gpa, status);
        stateService.addTraceLog("REGISTER", "Database Admin", "MySQL Students Table", "SQL/JPA", 200, 3,
                "Lưu hồ sơ " + saved.getStudentId() + " (" + saved.getFullName() + ") vào MySQL", req, saved);
        return ResponseEntity.ok(Map.of("student", saved));
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<Map<String, Object>> deleteStudent(@PathVariable("id") String id) {
        boolean deleted = stateService.deleteStudent(id);
        if (!deleted) {
            return ResponseEntity.status(404).body(Map.of("error", "Không tìm thấy hồ sơ " + id));
        }
        return ResponseEntity.ok(Map.of("deleted", true, "studentId", id));
    }

    @PostMapping("/products")
    public ResponseEntity<Map<String, Object>> upsertProduct(@RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> req = body == null ? Map.of() : body;
        String id = str(req.get("productId"));
        String name = str(req.get("name"));
        int stock = parseInt(req.get("stock"), 10);
        long price = parseLong(req.get("priceVnd"), 1_000_000L);

        if (id.isEmpty() || name.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Cần nhập mã sản phẩm (productId) và tên sản phẩm (name)."));
        }

        InventoryItem saved = stateService.upsertProduct(id, name, stock, price);
        stateService.addTraceLog("REGISTER", "Inventory Admin", "MySQL Inventory Table", "SQL/JPA", 200, 3,
                "Lưu sản phẩm " + saved.getProductId() + " (" + saved.getName() + ") vào MySQL", req, saved);
        return ResponseEntity.ok(Map.of("product", saved));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Map<String, Object>> deleteProduct(@PathVariable("id") String id) {
        boolean deleted = stateService.deleteProduct(id);
        if (!deleted) {
            return ResponseEntity.status(404).body(Map.of("error", "Không tìm thấy sản phẩm " + id));
        }
        return ResponseEntity.ok(Map.of("deleted", true, "productId", id));
    }

    private String str(Object v) {
        return v == null ? "" : String.valueOf(v).trim();
    }

    private String strOr(Object v, String fallback) {
        String s = str(v);
        return s.isEmpty() ? fallback : s;
    }

    private double parseDouble(Object v, double fallback) {
        if (v instanceof Number n) return n.doubleValue();
        try { return Double.parseDouble(str(v)); } catch (Exception e) { return fallback; }
    }

    private int parseInt(Object v, int fallback) {
        if (v instanceof Number n) return n.intValue();
        try { return Integer.parseInt(str(v)); } catch (Exception e) { return fallback; }
    }

    private long parseLong(Object v, long fallback) {
        if (v instanceof Number n) return n.longValue();
        try { return Long.parseLong(str(v)); } catch (Exception e) { return fallback; }
    }
}
