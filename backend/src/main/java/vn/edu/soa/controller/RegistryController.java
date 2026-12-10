package vn.edu.soa.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.soa.model.ServiceMetadata;
import vn.edu.soa.service.SoaStateService;
import vn.edu.soa.util.SoapXmlHelper;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/registry")
public class RegistryController {

    private final SoaStateService stateService;
    private final SoapXmlHelper soapXmlHelper;

    public RegistryController(SoaStateService stateService, SoapXmlHelper soapXmlHelper) {
        this.stateService = stateService;
        this.soapXmlHelper = soapXmlHelper;
    }

    @GetMapping("/services")
    public ResponseEntity<String> listServices(
            @RequestParam(name = "q", required = false, defaultValue = "") String query,
            @RequestParam(name = "onlyRegistered", required = false, defaultValue = "false") boolean onlyRegistered,
            @RequestParam(name = "logFind", required = false, defaultValue = "0") String logFind,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String consumerChannel = nonEmptyHeader(request, "X-Consumer-Channel", "Web Portal");
        List<ServiceMetadata> list = stateService.findServices(query, onlyRegistered);

        if ("1".equals(logFind)) {
            String qLabel = query.trim().isEmpty() ? "*" : query.trim();
            List<String> matchedIds = list.stream().map(ServiceMetadata::getId).toList();
            stateService.addTraceLog(
                    "FIND",
                    "Service Consumer (" + consumerChannel + ")",
                    "Service Registry",
                    "REST/JSON",
                    200,
                    System.currentTimeMillis() - startMs,
                    "Tìm kiếm dịch vụ với từ khóa \"" + qLabel + "\" -> tìm thấy " + list.size() + " dịch vụ",
                    Map.of("query", qLabel),
                    Map.of("matchedIds", matchedIds)
            );
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("services", list);
        body.put("total", list.size());
        return soapXmlHelper.buildResponse(200, body, soapXmlHelper.detectFormat(request, formatParam), "RegistryFind");
    }

    @PostMapping("/register")
    public ResponseEntity<String> registerService(
            @RequestBody(required = false) Map<String, Object> body,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        Map<String, Object> payload = body == null ? Map.of() : body;
        String format = soapXmlHelper.detectFormat(request, formatParam);

        SoaStateService.RegisterResult result = stateService.registerOrCreateService(payload);
        if (result == null) {
            return soapXmlHelper.buildResponse(
                    400,
                    Map.of("error", "Cần cung cấp id, name và endpoint để đăng ký dịch vụ mới."),
                    format,
                    "RegistryRegister"
            );
        }

        ServiceMetadata svc = result.service();
        if (!result.created()) {
            stateService.addTraceLog(
                    "REGISTER",
                    "Service Provider (" + svc.getProviderName() + ")",
                    "Service Registry",
                    "REST/JSON",
                    200,
                    System.currentTimeMillis() - startMs,
                    "Đăng ký lại dịch vụ \"" + svc.getName() + "\" lên Service Registry",
                    Map.of("id", svc.getId(), "endpoint", svc.getEndpoint(), "version", svc.getVersion()),
                    Map.of("message", "Registered successfully", "status", svc.getStatus())
            );
            return soapXmlHelper.buildResponse(
                    200,
                    Map.of("message", "Đã đăng ký dịch vụ lên Registry", "service", svc),
                    format,
                    "RegistryRegister"
            );
        }

        stateService.addTraceLog(
                "REGISTER",
                "Service Provider (" + svc.getProviderName() + ")",
                "Service Registry",
                "REST/JSON",
                201,
                System.currentTimeMillis() - startMs,
                "Công bố dịch vụ mới \"" + svc.getName() + "\" (" + svc.getEndpoint() + ")",
                svc.getContract(),
                Map.of("id", svc.getId(), "registered", true)
        );
        return soapXmlHelper.buildResponse(
                201,
                Map.of("message", "Đã công bố dịch vụ mới lên Registry", "service", svc),
                format,
                "RegistryRegister"
        );
    }

    @PostMapping("/deregister")
    public ResponseEntity<String> deregisterService(
            @RequestBody(required = false) Map<String, Object> body,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String id = body == null || body.get("id") == null ? "" : String.valueOf(body.get("id")).trim();

        ServiceMetadata svc = stateService.deregisterService(id);
        if (svc == null) {
            return soapXmlHelper.buildResponse(404, Map.of("error", "Không tìm thấy dịch vụ"), format, "RegistryDeregister");
        }

        stateService.addTraceLog(
                "REGISTER",
                "Service Provider (" + svc.getProviderName() + ")",
                "Service Registry",
                "REST/JSON",
                200,
                System.currentTimeMillis() - startMs,
                "Hủy đăng ký dịch vụ \"" + svc.getName() + "\" khỏi Registry",
                Map.of("id", id),
                Map.of("registered", false)
        );
        return soapXmlHelper.buildResponse(
                200,
                Map.of("message", "Đã gỡ dịch vụ khỏi Registry", "service", svc),
                format,
                "RegistryDeregister"
        );
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<String> deleteCustomService(
            @PathVariable("id") String id,
            @RequestParam(name = "format", required = false) String formatParam,
            HttpServletRequest request) {
        long startMs = System.currentTimeMillis();
        String format = soapXmlHelper.detectFormat(request, formatParam);
        String outcome = stateService.deleteCustomService(id);
        if ("CORE_PROTECTED".equals(outcome)) {
            return soapXmlHelper.buildResponse(400, Map.of("error", "Không thể xóa 7 dịch vụ lõi của hệ thống."), format, "RegistryDelete");
        }
        if ("NOT_FOUND".equals(outcome)) {
            return soapXmlHelper.buildResponse(404, Map.of("error", "Không tìm thấy dịch vụ " + id), format, "RegistryDelete");
        }
        stateService.addTraceLog(
                "REGISTER",
                "Service Provider",
                "Service Registry",
                "REST/JSON",
                200,
                System.currentTimeMillis() - startMs,
                "Xóa dịch vụ mở rộng \"" + id + "\" khỏi Registry & MySQL",
                Map.of("id", id),
                Map.of("deleted", true)
        );
        return soapXmlHelper.buildResponse(200, Map.of("deleted", true, "id", id), format, "RegistryDelete");
    }

    @GetMapping(value = "/wsdl/{id}", produces = "application/xml; charset=utf-8")
    public ResponseEntity<String> getServiceWsdl(@PathVariable("id") String id) {
        ServiceMetadata svc = stateService.findById(id);
        if (svc == null) {
            return ResponseEntity.status(404)
                    .header("Content-Type", "application/xml; charset=utf-8")
                    .body("<error>Service not found: " + escapeXml(id) + "</error>");
        }
        StringBuilder inputs = new StringBuilder();
        if (svc.getContract() != null && svc.getContract().getInputSchema() != null) {
            svc.getContract().getInputSchema().forEach((k, v) ->
                    inputs.append("          <xsd:element name=\"").append(escapeXml(k))
                            .append("\" type=\"xsd:string\" /><!-- ").append(escapeXml(v)).append(" -->\n"));
        }
        StringBuilder outputs = new StringBuilder();
        if (svc.getContract() != null && svc.getContract().getOutputSchema() != null) {
            svc.getContract().getOutputSchema().forEach((k, v) ->
                    outputs.append("          <xsd:element name=\"").append(escapeXml(k))
                            .append("\" type=\"xsd:string\" /><!-- ").append(escapeXml(v)).append(" -->\n"));
        }
        String wsdl = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
                + "<definitions name=\"" + escapeXml(svc.getId()) + "Service\"\n"
                + "             targetNamespace=\"http://soa-demo.edu.vn/contract/" + escapeXml(svc.getId()) + "\"\n"
                + "             xmlns=\"http://schemas.xmlsoap.org/wsdl/\"\n"
                + "             xmlns:soap=\"http://schemas.xmlsoap.org/wsdl/soap/\"\n"
                + "             xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\">\n"
                + "  <documentation>" + escapeXml(svc.getDescription()) + "</documentation>\n"
                + "  <types>\n"
                + "    <xsd:schema targetNamespace=\"http://soa-demo.edu.vn/contract\">\n"
                + "      <xsd:element name=\"" + escapeXml(svc.getId()) + "Request\">\n"
                + "        <xsd:complexType><xsd:sequence>\n"
                + inputs
                + "        </xsd:sequence></xsd:complexType>\n"
                + "      </xsd:element>\n"
                + "      <xsd:element name=\"" + escapeXml(svc.getId()) + "Response\">\n"
                + "        <xsd:complexType><xsd:sequence>\n"
                + outputs
                + "        </xsd:sequence></xsd:complexType>\n"
                + "      </xsd:element>\n"
                + "    </xsd:schema>\n"
                + "  </types>\n"
                + "  <service name=\"" + escapeXml(svc.getId()) + "\">\n"
                + "    <port name=\"HttpSoapPort\" binding=\"tns:SoapBinding\">\n"
                + "      <soap:address location=\"http://localhost:8080" + escapeXml(svc.getEndpoint()) + "?format=xml\" />\n"
                + "    </port>\n"
                + "  </service>\n"
                + "</definitions>";
        return ResponseEntity.ok()
                .header("Content-Type", "application/xml; charset=utf-8")
                .header("X-SOA-Protocol", "WSDL/XML")
                .body(wsdl);
    }

    @GetMapping("/openapi/{id}")
    public ResponseEntity<Map<String, Object>> getServiceOpenApi(@PathVariable("id") String id) {
        ServiceMetadata svc = stateService.findById(id);
        if (svc == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Service not found: " + id));
        }
        Map<String, Object> reqProps = new LinkedHashMap<>();
        if (svc.getContract() != null && svc.getContract().getInputSchema() != null) {
            svc.getContract().getInputSchema().forEach((k, v) ->
                    reqProps.put(k, Map.of("type", inferJsonType(v), "description", String.valueOf(v))));
        }
        Map<String, Object> respProps = new LinkedHashMap<>();
        if (svc.getContract() != null && svc.getContract().getOutputSchema() != null) {
            svc.getContract().getOutputSchema().forEach((k, v) ->
                    respProps.put(k, Map.of("type", inferJsonType(v), "description", String.valueOf(v))));
        }

        Map<String, Object> postOp = new LinkedHashMap<>();
        postOp.put("summary", svc.getName());
        postOp.put("description", svc.getDescription());
        postOp.put("operationId", svc.getId());
        if (svc.isRequiresAuth()) {
            postOp.put("security", List.of(Map.of("bearerAuth", List.of())));
        }
        postOp.put("requestBody", Map.of(
                "required", true,
                "content", Map.of("application/json", Map.of("schema", Map.of("type", "object", "properties", reqProps)))
        ));
        postOp.put("responses", Map.of(
                "200", Map.of(
                        "description", "Successful SOA Response",
                        "content", Map.of("application/json", Map.of("schema", Map.of("type", "object", "properties", respProps)))
                )
        ));

        Map<String, Object> spec = new LinkedHashMap<>();
        spec.put("openapi", "3.0.3");
        spec.put("info", Map.of(
                "title", svc.getName(),
                "version", svc.getVersion(),
                "description", svc.getDescription()
        ));
        spec.put("servers", List.of(Map.of("url", "http://localhost:8080")));
        spec.put("paths", Map.of(svc.getEndpoint(), Map.of("post", postOp)));
        if (svc.isRequiresAuth()) {
            spec.put("components", Map.of(
                    "securitySchemes", Map.of("bearerAuth", Map.of("type", "http", "scheme", "bearer"))
            ));
        }

        return ResponseEntity.ok()
                .header("X-SOA-Protocol", "OpenAPI/3.0")
                .body(spec);
    }

    @GetMapping("/probe")
    public ResponseEntity<Map<String, Object>> probeRegistryServices() {
        List<ServiceMetadata> services = stateService.findServices("", true);
        Map<String, Map<String, Object>> cbById = new LinkedHashMap<>();
        for (Map<String, Object> cb : stateService.getCircuitBreakersSnapshot()) {
            cbById.put(String.valueOf(cb.get("serviceId")), cb);
        }
        int healthy = 0;
        int degraded = 0;
        int stale = 0;
        List<Map<String, Object>> checks = new java.util.ArrayList<>();
        for (ServiceMetadata s : services) {
            Map<String, Object> cb = cbById.getOrDefault(s.getId(), Map.of("state", "CLOSED"));
            boolean isOpen = "OPEN".equals(cb.get("state"));
            boolean isStale = s.isStaleEndpoint();
            boolean ok = "UP".equalsIgnoreCase(s.getStatus()) && !isOpen && !isStale;
            if (ok) healthy++;
            else degraded++;
            if (isStale) stale++;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", s.getId());
            row.put("name", s.getName());
            row.put("endpoint", s.getEndpoint());
            row.put("status", isOpen ? "CIRCUIT_OPEN" : s.getStatus());
            row.put("staleEndpoint", isStale);
            row.put("healthy", ok);
            checks.add(row);
        }
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("total", services.size());
        summary.put("healthy", healthy);
        summary.put("degraded", degraded);
        summary.put("stale", stale);
        summary.put("checks", checks);
        return ResponseEntity.ok(summary);
    }

    private String inferJsonType(String desc) {
        String lower = desc == null ? "" : desc.toLowerCase();
        if (lower.startsWith("number") || lower.contains("integer")) return "number";
        if (lower.startsWith("boolean")) return "boolean";
        return "string";
    }

    private String escapeXml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private String nonEmptyHeader(HttpServletRequest req, String name, String fallback) {
        String val = req.getHeader(name);
        return (val == null || val.isBlank()) ? fallback : val;
    }
}
