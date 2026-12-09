package vn.edu.soa.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.soa.model.UserAccount;
import vn.edu.soa.service.SoaStateService;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final SoaStateService stateService;

    public AuthController(SoaStateService stateService) {
        this.stateService = stateService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> req = body == null ? Map.of() : body;
        SoaStateService.StudioAuthResult result = stateService.registerStudioUser(
                str(req.get("username")),
                str(req.get("password")),
                str(req.get("fullName")),
                str(req.get("role")),
                str(req.get("organization"))
        );
        if (!result.ok()) {
            return ResponseEntity.status(result.statusCode()).body(Map.of("error", result.error()));
        }
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("message", "Đăng ký tài khoản thành công!");
        resp.put("token", result.token());
        resp.put("user", result.user());
        return ResponseEntity.status(201).body(resp);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> req = body == null ? Map.of() : body;
        SoaStateService.StudioAuthResult result = stateService.loginStudioUser(
                str(req.get("username")),
                str(req.get("password")),
                str(req.get("expectedRole"))
        );
        if (!result.ok()) {
            return ResponseEntity.status(result.statusCode()).body(Map.of("error", result.error()));
        }
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("message", "Đăng nhập thành công!");
        resp.put("token", result.token());
        resp.put("user", result.user());
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> currentUser(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        UserAccount user = stateService.getStudioUserByToken(authHeader);
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Phiên đăng nhập không hợp lệ hoặc đã hết hạn."));
        }
        return ResponseEntity.ok(Map.of("user", user));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> req = body == null ? Map.of() : body;
        UserAccount updated = stateService.updateStudioUserProfile(authHeader, str(req.get("fullName")), str(req.get("organization")));
        if (updated == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Phiên đăng nhập không hợp lệ."));
        }
        return ResponseEntity.ok(Map.of("message", "Đã cập nhật hồ sơ vào MySQL!", "user", updated));
    }

    @PutMapping("/password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> req = body == null ? Map.of() : body;
        SoaStateService.StudioAuthResult result = stateService.changeStudioPassword(
                authHeader, str(req.get("currentPassword")), str(req.get("newPassword")));
        if (!result.ok()) {
            return ResponseEntity.status(result.statusCode()).body(Map.of("error", result.error()));
        }
        return ResponseEntity.ok(Map.of("message", "Đã cập nhật mật khẩu mới vào MySQL!", "user", result.user()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        stateService.logoutStudioSession(authHeader);
        return ResponseEntity.ok(Map.of("loggedOut", true));
    }

    @GetMapping("/accounts")
    public ResponseEntity<Map<String, Object>> accounts() {
        return ResponseEntity.ok(Map.of("accounts", stateService.listStudioAccounts()));
    }

    @GetMapping("/check-username")
    public ResponseEntity<Map<String, Object>> checkUsername(@RequestParam(name = "username", defaultValue = "") String username) {
        String norm = username.trim().toLowerCase();
        boolean validFormat = norm.length() >= 3 && norm.matches("[a-z0-9_.-]+");
        boolean available = validFormat && stateService.isStudioUsernameAvailable(norm);
        return ResponseEntity.ok(Map.of(
                "username", norm,
                "validFormat", validFormat,
                "available", available
        ));
    }

    private String str(Object v) {
        return v == null ? "" : String.valueOf(v);
    }
}
