package vn.edu.soa.util;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Handles protocol detection, JSON / SOAP-XML payload parsing, and dual-protocol response formatting.
 */
@Component
public class SoapXmlHelper {

    private static final Pattern BODY_PATTERN =
            Pattern.compile("<(?:\\w+:)?Body[^>]*>([\\s\\S]*?)</(?:\\w+:)?Body>", Pattern.CASE_INSENSITIVE);
    private static final Pattern TAG_PATTERN =
            Pattern.compile("<([a-zA-Z0-9_:-]+)>([^<]+)</\\1>");
    private static final Pattern NUMERIC_PATTERN = Pattern.compile("^\\d+(\\.\\d+)?$");

    private final ObjectMapper objectMapper;

    public SoapXmlHelper(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper.copy().enable(SerializationFeature.INDENT_OUTPUT);
    }

    public String detectFormat(HttpServletRequest request, String formatParam) {
        if ("xml".equalsIgnoreCase(formatParam)) {
            return "xml";
        }
        String accept = safeLower(request.getHeader("Accept"));
        String contentType = safeLower(request.getHeader("Content-Type"));
        if (accept.contains("xml") || contentType.contains("xml")) {
            return "xml";
        }
        return "json";
    }

    public Map<String, Object> parsePayload(String rawBody, String format) throws Exception {
        if (rawBody == null || rawBody.isBlank()) {
            return new LinkedHashMap<>();
        }
        String trimmed = rawBody.trim();
        if ("xml".equalsIgnoreCase(format) || trimmed.startsWith("<")) {
            return parseXmlFlatParams(trimmed);
        }
        return objectMapper.readValue(trimmed, new TypeReference<LinkedHashMap<String, Object>>() {});
    }

    public Map<String, Object> parseXmlFlatParams(String xmlText) {
        Map<String, Object> params = new LinkedHashMap<>();
        Matcher bodyMatcher = BODY_PATTERN.matcher(xmlText);
        String inner = bodyMatcher.find() ? bodyMatcher.group(1) : xmlText;
        Matcher tagMatcher = TAG_PATTERN.matcher(inner);
        while (tagMatcher.find()) {
            String rawTag = tagMatcher.group(1);
            String tag = rawTag.contains(":") ? rawTag.substring(rawTag.indexOf(':') + 1) : rawTag;
            String val = tagMatcher.group(2).trim();
            if (NUMERIC_PATTERN.matcher(val).matches() && !"studentId".equals(tag) && !"password".equals(tag)) {
                if (val.contains(".")) {
                    params.put(tag, Double.parseDouble(val));
                } else {
                    params.put(tag, Long.parseLong(val));
                }
            } else {
                params.put(tag, val);
            }
        }
        return params;
    }

    public ResponseEntity<String> buildResponse(int statusCode, Object data, String format, String operationName) {
        HttpHeaders headers = new HttpHeaders();
        if ("xml".equalsIgnoreCase(format)) {
            headers.set("Content-Type", "application/xml; charset=utf-8");
            headers.set("X-SOA-Protocol", "SOAP/XML");
            String xml = toSoapEnvelope(operationName, data, statusCode >= 400);
            return ResponseEntity.status(statusCode).headers(headers).body(xml);
        }
        headers.set("Content-Type", "application/json; charset=utf-8");
        headers.set("X-SOA-Protocol", "REST/JSON");
        try {
            String json = objectMapper.writeValueAsString(data);
            return ResponseEntity.status(statusCode).headers(headers).body(json);
        } catch (Exception e) {
            return ResponseEntity.status(500).headers(headers).body("{\"error\":\"JSON serialization failed\"}");
        }
    }

    public String toSoapEnvelope(String operationName, Object payload, boolean isError) {
        String op = (operationName == null || operationName.isBlank()) ? "Service" : operationName;
        String tag = isError ? "soap:Fault" : "soa:" + op + "Response";
        String bodyXml = objectToXml(convertToSerializable(payload), "      ");
        return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
                + "<soap:Envelope xmlns:soap=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:soa=\"http://soa-demo.edu.vn/contract\">\n"
                + "  <soap:Header>\n"
                + "    <soa:Timestamp>" + Instant.now() + "</soa:Timestamp>\n"
                + "  </soap:Header>\n"
                + "  <soap:Body>\n"
                + "    <" + tag + ">\n"
                + bodyXml + "\n"
                + "    </" + tag + ">\n"
                + "  </soap:Body>\n"
                + "</soap:Envelope>";
    }

    private Object convertToSerializable(Object payload) {
        if (payload == null || payload instanceof Map || payload instanceof Collection || payload instanceof String || payload instanceof Number || payload instanceof Boolean) {
            return payload;
        }
        return objectMapper.convertValue(payload, new TypeReference<LinkedHashMap<String, Object>>() {});
    }

    @SuppressWarnings("unchecked")
    private String objectToXml(Object obj, String indent) {
        if (obj == null) {
            return "";
        }
        if (obj instanceof Collection<?> col) {
            StringBuilder sb = new StringBuilder();
            boolean first = true;
            for (Object item : col) {
                if (!first) sb.append('\n');
                first = false;
                sb.append(indent).append("<item>\n")
                        .append(objectToXml(convertToSerializable(item), indent + "  ")).append('\n')
                        .append(indent).append("</item>");
            }
            return sb.toString();
        }
        if (obj instanceof Map<?, ?> map) {
            StringBuilder sb = new StringBuilder();
            boolean first = true;
            for (Map.Entry<?, ?> entry : map.entrySet()) {
                if (!first) sb.append('\n');
                first = false;
                String k = String.valueOf(entry.getKey());
                Object v = convertToSerializable(entry.getValue());
                if (v instanceof Map || v instanceof Collection) {
                    sb.append(indent).append('<').append(k).append(">\n")
                            .append(objectToXml(v, indent + "  ")).append('\n')
                            .append(indent).append("</").append(k).append('>');
                } else {
                    sb.append(indent).append('<').append(k).append('>')
                            .append(escapeXml(v == null ? "" : String.valueOf(v)))
                            .append("</").append(k).append('>');
                }
            }
            return sb.toString();
        }
        return indent + escapeXml(String.valueOf(obj));
    }

    private String escapeXml(String str) {
        return str.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

    private String safeLower(String val) {
        return val == null ? "" : val.toLowerCase();
    }
}
