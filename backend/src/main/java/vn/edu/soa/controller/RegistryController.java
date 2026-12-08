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

    private String escapeXml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private String nonEmptyHeader(HttpServletRequest req, String name, String fallback) {
        String val = req.getHeader(name);
        return (val == null || val.isBlank()) ? fallback : val;
    }
}
