package vn.edu.soa.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.soa.service.SoaStateService;
import vn.edu.soa.util.SoapXmlHelper;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/provider")
public class ProviderController {

    private final SoaStateService stateService;
    private final SoapXmlHelper soapXmlHelper;
    private final ObjectMapper objectMapper;

    public ProviderController(SoaStateService stateService, SoapXmlHelper soapXmlHelper, ObjectMapper objectMapper) {
        this.stateService = stateService;
        this.soapXmlHelper = soapXmlHelper;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/health")
    public ResponseEntity<String> health(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("status", "UP");
        info.put("service", "soa-demo-backend");
        info.put("framework", "Spring Boot 3");
        info.put("javaVersion", System.getProperty("java.version"));
        return soapXmlHelper.buildResponse(
                200,
                info,
                soapXmlHelper.detectFormat(request, formatParam),
                "HealthCheck"
        );
    }

    @GetMapping("/state")
    public ResponseEntity<String> getState(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        return soapXmlHelper.buildResponse(
                200,
                stateService.getProviderStateSnapshot(),
                soapXmlHelper.detectFormat(request, formatParam),
                "ProviderState"
        );
    }

    @PostMapping("/config")
    public ResponseEntity<String> updateConfig(
            @RequestBody(required = false) Map<String, Object> patch,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        Map<String, Object> safePatch = patch == null ? Map.of() : patch;
        Map<String, Object> updated = stateService.updateProviderConfig(safePatch);

        String patchStr;
        try {
            patchStr = objectMapper.writeValueAsString(safePatch);
        } catch (Exception e) {
            patchStr = safePatch.toString();
        }

        stateService.addTraceLog(
                "REGISTER",
                "Service Provider Admin",
                "Provider Runtime Config",
                "INTERNAL",
                200,
                System.currentTimeMillis() - startMs,
                "Cập nhật cấu hình mô phỏng Provider: " + patchStr,
                safePatch,
                updated.get("providerConfig")
        );

        return soapXmlHelper.buildResponse(
                200,
                updated,
                soapXmlHelper.detectFormat(request, formatParam),
                "ProviderConfig"
        );
    }

    @PostMapping("/restock")
    public ResponseEntity<String> restockInventory(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        return soapXmlHelper.buildResponse(
                200,
                Map.of("ok", true, "inventory", stateService.restockInventory()),
                soapXmlHelper.detectFormat(request, formatParam),
                "ProviderRestock"
        );
    }

    @PostMapping("/circuit/{id}/control")
    public ResponseEntity<String> controlCircuit(
            @PathVariable("id") String id,
            @RequestBody(required = false) Map<String, Object> body,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        String action = body != null && body.get("action") != null ? String.valueOf(body.get("action")) : "RESET";
        Map<String, Object> updated = stateService.controlCircuitBreaker(id, action);
        return soapXmlHelper.buildResponse(
                200,
                Map.of("ok", true, "circuit", updated, "circuitBreakers", stateService.getCircuitBreakersSnapshot()),
                soapXmlHelper.detectFormat(request, formatParam),
                "CircuitControl"
        );
    }

    @PostMapping("/cache/clear")
    public ResponseEntity<String> clearCache(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        stateService.clearServiceCache();
        return soapXmlHelper.buildResponse(
                200,
                Map.of("ok", true, "cleared", true, "cacheStats", stateService.getCacheStatsSnapshot()),
                soapXmlHelper.detectFormat(request, formatParam),
                "CacheClear"
        );
    }

    @PostMapping("/reset")
    public ResponseEntity<String> resetAll(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        stateService.resetAllState(true);
        Map<String, Object> snapshot = stateService.getProviderStateSnapshot();
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("ok", true);
        resp.put("providerConfig", snapshot.get("providerConfig"));
        resp.put("services", snapshot.get("services"));
        resp.put("inventory", snapshot.get("inventory"));
        return soapXmlHelper.buildResponse(
                200,
                resp,
                soapXmlHelper.detectFormat(request, formatParam),
                "ProviderReset"
        );
    }
}
