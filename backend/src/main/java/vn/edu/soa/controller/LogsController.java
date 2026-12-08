package vn.edu.soa.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.soa.service.SoaStateService;
import vn.edu.soa.util.SoapXmlHelper;

import java.util.Map;

@RestController
@RequestMapping("/api/logs")
public class LogsController {

    private final SoaStateService stateService;
    private final SoapXmlHelper soapXmlHelper;

    public LogsController(SoaStateService stateService, SoapXmlHelper soapXmlHelper) {
        this.stateService = stateService;
        this.soapXmlHelper = soapXmlHelper;
    }

    @GetMapping
    public ResponseEntity<String> getLogs(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        return soapXmlHelper.buildResponse(
                200,
                Map.of("logs", stateService.getLogs()),
                soapXmlHelper.detectFormat(request, formatParam),
                "TraceLogs"
        );
    }

    @PostMapping("/clear")
    public ResponseEntity<String> clearLogs(
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        stateService.clearLogs();
        return soapXmlHelper.buildResponse(
                200,
                Map.of("cleared", true),
                soapXmlHelper.detectFormat(request, formatParam),
                "ClearLogs"
        );
    }
}
