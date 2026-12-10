package vn.edu.soa;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SoaBackendTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void resetState() throws Exception {
        mockMvc.perform(post("/api/provider/reset"))
                .andExpect(status().isOk());
    }

    private String loginAndGetToken() throws Exception {
        MvcResult result = mockMvc.perform(post("/services/auth/v1/token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"consumer\",\"password\":\"123456\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", startsWith("soa_")))
                .andExpect(jsonPath("$.role").value("CONSUMER"))
                .andReturn();
        JsonNode node = objectMapper.readTree(result.getResponse().getContentAsString());
        return node.get("token").asText();
    }

    @Test
    void healthEndpointReturnsSpringBootUp() throws Exception {
        mockMvc.perform(get("/api/provider/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.framework").value("Spring Boot 3"));
    }

    @Test
    void registryFindRegisterDeregisterAndDynamicCustomService() throws Exception {
        mockMvc.perform(get("/api/registry/services")
                        .param("onlyRegistered", "true")
                        .param("logFind", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(7));

        mockMvc.perform(get("/api/registry/wsdl/weather-service"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-SOA-Protocol", "WSDL/XML"))
                .andExpect(content().string(containsString("<definitions name=\"weather-serviceService\"")));

        // Register dynamic custom service
        mockMvc.perform(post("/api/registry/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"library-service\",\"name\":\"Library Service\",\"endpoint\":\"/services/library/v1/search\",\"requiresAuth\":false}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.service.registered").value(true));

        // Execute dynamic custom service
        mockMvc.perform(post("/services/library/v1/search")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Clean Architecture\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceId").value("library-service"))
                .andExpect(jsonPath("$.reply", containsString("Clean Architecture")));

        // Deregister and verify 404 on execution
        mockMvc.perform(post("/api/registry/deregister")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"library-service\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.service.registered").value(false));

        mockMvc.perform(post("/services/library/v1/search")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"test\"}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void studentLookupAuthAndFaultMatrixScenarios() throws Exception {
        // 1. Missing auth -> 401
        mockMvc.perform(post("/services/student/v1/lookup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV001\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("401 UNAUTHORIZED"));

        String token = loginAndGetToken();

        // 2. Valid lookup with SQL_LEGACY_V1
        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV003\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Lê Thị Thu Hà"))
                .andExpect(jsonPath("$.internalStorageUsed").value("SQL_LEGACY_V1"));

        // 3. Switch storage to NOSQL_CLOUD_V2 (loose coupling)
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentStorageEngine\":\"NOSQL_CLOUD_V2\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Nguyễn Minh Anh"))
                .andExpect(jsonPath("$.internalStorageUsed").value("NOSQL_CLOUD_V2"));

        // 4. Breaking change -> 422
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentBreakingChange\":true}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV001\"}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.hoVaTen").value("Nguyễn Minh Anh"));

        // 5. Stale endpoint -> 404
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentStaleEndpoint\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.services[?(@.id=='student-service')].endpoint").value("/services/student/v0/deprecated-endpoint"));

        mockMvc.perform(post("/services/student/v0/deprecated-endpoint")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV001\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("404 STALE_ENDPOINT"));
    }

    @Test
    void weatherSoapXmlSelfHealingAndTimeout() throws Exception {
        String soapReq = """
                <?xml version="1.0" encoding="UTF-8"?>
                <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:soa="http://soa-demo.edu.vn/contract">
                  <soap:Body>
                    <soa:weather-serviceRequest>
                      <soa:city>Da Nang</soa:city>
                    </soa:weather-serviceRequest>
                  </soap:Body>
                </soap:Envelope>
                """;

        mockMvc.perform(post("/services/weather/v1/forecast")
                        .param("format", "xml")
                        .header("X-Consumer-Channel", "Mobile App")
                        .contentType(MediaType.APPLICATION_XML)
                        .accept(MediaType.APPLICATION_XML)
                        .content(soapReq))
                .andExpect(status().isOk())
                .andExpect(header().string("X-SOA-Protocol", "SOAP/XML"))
                .andExpect(content().string(containsString("<soap:Envelope")))
                .andExpect(content().string(containsString("<city>Da Nang</city>")))
                .andExpect(content().string(containsString("<servedByNode>Weather-Node-1 (Primary)</servedByNode>")));

        // Self-healing failover to Node-2
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"weatherPrimaryUp\":false,\"weatherSelfHealing\":true}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/weather/v1/forecast")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"Ha Noi\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.servedByNode").value("Weather-Node-2 (Backup Replica)"))
                .andExpect(jsonPath("$.failoverTriggered").value(true));

        // Disable self-healing -> 504 GATEWAY_TIMEOUT
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"weatherPrimaryUp\":false,\"weatherSelfHealing\":false}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/weather/v1/forecast")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"Ha Noi\"}"))
                .andExpect(status().isGatewayTimeout())
                .andExpect(jsonPath("$.code").value("504 GATEWAY_TIMEOUT"));
    }

    @Test
    void orderCompositeSuccessSagaCompensationAndPartialFailure() throws Exception {
        String token = loginAndGetToken();

        // 1. Successful checkout
        mockMvc.perform(post("/services/order/v1/checkout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":\"SP01\",\"quantity\":2,\"address\":\"Hà Nội\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.remainingStock").value(8))
                .andExpect(jsonPath("$.steps", hasSize(4)));

        // 2. Payment fail WITH compensation -> 402 & stock restored to 8
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"orderPaymentFail\":true,\"orderEnableCompensation\":true}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/order/v1/checkout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":\"SP01\",\"quantity\":2,\"address\":\"TP.HCM\"}"))
                .andExpect(status().isPaymentRequired())
                .andExpect(jsonPath("$.code").value("402 PAYMENT_FAILED_COMPENSATED"))
                .andExpect(jsonPath("$.currentStock").value(8));

        // 3. Payment fail WITHOUT compensation -> 500 & stock leaked to 6
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"orderPaymentFail\":true,\"orderEnableCompensation\":false}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/order/v1/checkout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":\"SP01\",\"quantity\":2,\"address\":\"Đà Nẵng\"}"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("500 PARTIAL_TRANSACTION_INCONSISTENT"))
                .andExpect(jsonPath("$.currentStock").value(6));

        // Logs should be recorded
        mockMvc.perform(get("/api/logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.logs", not(empty())));

        // Restock restores SP01 back to 10
        mockMvc.perform(post("/api/provider/restock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inventory[?(@.productId=='SP01')].stock").value(10));
    }

    @Test
    void studentV2VersioningAndGatewayRateLimit() throws Exception {
        String token = loginAndGetToken();

        // Side-by-side v2 endpoint uses Vietnamese fields without breaking v1
        mockMvc.perform(post("/services/student/v2/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maSinhVien").value("SV001"))
                .andExpect(jsonPath("$.hoVaTen").value("Nguyễn Minh Anh"))
                .andExpect(jsonPath("$.contractVersion").value("v2.0.0"));

        // Enable rate limiting (5 req / 10s) and verify 6th call returns 429
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rateLimitEnabled\":true,\"simulatedLatencyMs\":10}"))
                .andExpect(status().isOk());

        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/services/weather/v1/forecast")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"city\":\"Ha Noi\"}"))
                    .andExpect(status().isOk());
        }

        mockMvc.perform(post("/services/weather/v1/forecast")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"Ha Noi\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("429 TOO_MANY_REQUESTS"));
    }

    @Test
    void studioUserRegistrationLoginRoleValidationAndLogout() throws Exception {
        // 1. Register new PROVIDER account
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"new_provider\",\"password\":\"pass123\",\"fullName\":\"Trần Minh Đức\",\"role\":\"PROVIDER\",\"organization\":\"FPT Lab\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", startsWith("studio_")))
                .andExpect(jsonPath("$.user.role").value("PROVIDER"))
                .andReturn();

        String regToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        // 2. Duplicate username -> 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"new_provider\",\"password\":\"pass123\",\"fullName\":\"Dup\",\"role\":\"PROVIDER\"}"))
                .andExpect(status().isConflict());

        // 3. Session /me works with Bearer token
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + regToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("new_provider"));

        // 4. Role mismatch on login -> 403 Forbidden
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"consumer\",\"password\":\"123456\",\"expectedRole\":\"PROVIDER\"}"))
                .andExpect(status().isForbidden());

        // 5. Valid login with matching role -> 200
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"new_provider\",\"password\":\"pass123\",\"expectedRole\":\"PROVIDER\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.fullName").value("Trần Minh Đức"));

        // 5b. Update profile via PUT /api/auth/profile
        mockMvc.perform(put("/api/auth/profile")
                        .header("Authorization", "Bearer " + regToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Trần Minh Đức (Updated)\",\"organization\":\"SOA Cloud Lab\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.fullName").value("Trần Minh Đức (Updated)"))
                .andExpect(jsonPath("$.user.organization").value("SOA Cloud Lab"));

        // 6. Logout invalidates token
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + regToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + regToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void studioAuthValidationAndUsernameCheck() throws Exception {
        // Existing seeded username is unavailable
        mockMvc.perform(get("/api/auth/check-username").param("username", "provider"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.validFormat").value(true))
                .andExpect(jsonPath("$.available").value(false));

        // Fresh valid username is available
        mockMvc.perform(get("/api/auth/check-username").param("username", "fresh_soa_user"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.validFormat").value(true))
                .andExpect(jsonPath("$.available").value(true));

        // Invalid short username format
        mockMvc.perform(get("/api/auth/check-username").param("username", "ab"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.validFormat").value(false))
                .andExpect(jsonPath("$.available").value(false));

        // Blank-only password and single-char fullName rejected
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"valid_u1\",\"password\":\"    \",\"fullName\":\"Valid Name\",\"role\":\"CONSUMER\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"valid_u2\",\"password\":\"123456\",\"fullName\":\"A\",\"role\":\"CONSUMER\"}"))
                .andExpect(status().isBadRequest());

        // Wrong password login -> 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"provider\",\"password\":\"wrongpw\"}"))
                .andExpect(status().isUnauthorized());

        // Change password flow: register -> wrong current -> update -> login with new password
        MvcResult reg = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"pw_tester\",\"password\":\"old123\",\"fullName\":\"PW User\",\"role\":\"CONSUMER\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        String tok = objectMapper.readTree(reg.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(put("/api/auth/password")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"wrong\",\"newPassword\":\"new456\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/auth/password")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"old123\",\"newPassword\":\"new456\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("pw_tester"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"pw_tester\",\"password\":\"new456\"}"))
                .andExpect(status().isOk());

        // Accounts list includes seeded demo accounts
        mockMvc.perform(get("/api/auth/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accounts.length()", greaterThanOrEqualTo(4)));
    }

    @Test
    void paymentNotificationAndShippingRealWorldServices() throws Exception {
        String token = loginAndGetToken();

        // Payment charge
        mockMvc.perform(post("/services/payment/v1/charge")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amountVnd\":500000,\"method\":\"VNPAY\",\"orderRef\":\"ORD-999\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAID"))
                .andExpect(jsonPath("$.transactionId", startsWith("TXN-")));

        // Notification send
        mockMvc.perform(post("/services/notification/v1/send")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"channel\":\"EMAIL\",\"recipient\":\"khach@example.com\",\"title\":\"Xác nhận\",\"message\":\"Đơn hàng đã thanh toán\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DELIVERED"))
                .andExpect(jsonPath("$.channel").value("EMAIL"));

        // Shipping quote
        mockMvc.perform(post("/services/shipping/v1/quote")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"TP.HCM\",\"weightKg\":2.0,\"carrier\":\"GHN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.carrier").value("GHN"))
                .andExpect(jsonPath("$.status").value("READY_FOR_PICKUP"));
    }

    @Test
    void orderRefundWorkflowComposerAndServiceStats() throws Exception {
        String token = loginAndGetToken();

        // Place an order -> saved in /api/orders, SP01 drops from 10 to 8
        MvcResult orderRes = mockMvc.perform(post("/services/order/v1/checkout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":\"SP01\",\"quantity\":2,\"address\":\"Hà Nội\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String orderId = objectMapper.readTree(orderRes.getResponse().getContentAsString()).get("orderId").asText();

        mockMvc.perform(get("/api/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orders[0].orderId").value(orderId))
                .andExpect(jsonPath("$.orders[0].status").value("COMPLETED"));

        // Refund order -> status REFUNDED & SP01 restored to 10
        mockMvc.perform(post("/services/order/v1/refund")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"orderId\":\"" + orderId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.order.status").value("REFUNDED"));

        mockMvc.perform(get("/api/provider/state"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inventory[?(@.productId=='SP01')].stock").value(10))
                .andExpect(jsonPath("$.serviceStats.order-composite-service", greaterThanOrEqualTo(1)));

        // Custom workflow success: auth -> payment -> shipping -> notification (persists real records + increments stats)
        MvcResult wfRes = mockMvc.perform(post("/api/workflows/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"steps\":[\"auth\",\"payment\",\"shipping\",\"notification\"],\"city\":\"Da Nang\",\"amountVnd\":300000,\"carrier\":\"GHTK\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.results", hasSize(4)))
                .andExpect(jsonPath("$.artifacts.transactionId", startsWith("TXN-")))
                .andExpect(jsonPath("$.artifacts.trackingCode", startsWith("GHTK-")))
                .andExpect(jsonPath("$.artifacts.messageId", startsWith("MSG-")))
                .andReturn();

        JsonNode wfJson = objectMapper.readTree(wfRes.getResponse().getContentAsString());
        String wfTxId = wfJson.path("artifacts").path("transactionId").asText();
        String wfTracking = wfJson.path("artifacts").path("trackingCode").asText();

        mockMvc.perform(get("/api/data/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.payments[?(@.transactionId=='" + wfTxId + "')]").isNotEmpty())
                .andExpect(jsonPath("$.shipments[?(@.trackingCode=='" + wfTracking + "')]").isNotEmpty())
                .andExpect(jsonPath("$.notifications", not(empty())));

        mockMvc.perform(get("/api/provider/state"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceStats.payment-service", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.serviceStats.shipping-service", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.serviceStats.notification-service", greaterThanOrEqualTo(1)));

        // Custom workflow stops with 422 when calling payment without auth
        mockMvc.perform(post("/api/workflows/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"steps\":[\"payment\",\"notification\"]}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value("STOPPED_ON_ERROR"))
                .andExpect(jsonPath("$.results[0].httpStatus").value(401));
    }

    @Test
    void databaseCrudSummaryAndShipmentLifecycle() throws Exception {
        String token = loginAndGetToken();

        // 1. Summary reports seeded database tables
        mockMvc.perform(get("/api/data/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.students", not(empty())))
                .andExpect(jsonPath("$.inventory", not(empty())))
                .andExpect(jsonPath("$.users", not(empty())));

        // 2. Create student SV100 -> query via Student Service -> delete SV100
        mockMvc.perform(post("/api/data/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV100\",\"fullName\":\"Ngô Bảo Châu Demo\",\"className\":\"KHMT-K20\",\"major\":\"Khoa học dữ liệu\",\"gpa\":3.95,\"status\":\"Đang học\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.student.studentId").value("SV100"));

        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV100\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Ngô Bảo Châu Demo"));

        mockMvc.perform(delete("/api/data/students/SV100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted").value(true));

        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV100\"}"))
                .andExpect(status().isNotFound());

        // 3. Upsert product SP99 and check in summary
        mockMvc.perform(post("/api/data/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":\"SP99\",\"name\":\"Switch SOA 24-Port\",\"stock\":12,\"priceVnd\":4200000}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.product.productId").value("SP99"));

        mockMvc.perform(get("/api/data/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inventory[?(@.productId=='SP99')].stock").value(12));

        mockMvc.perform(delete("/api/data/products/SP99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted").value(true));

        // 4. Create shipment and advance READY_FOR_PICKUP -> IN_TRANSIT -> DELIVERED
        MvcResult quoteRes = mockMvc.perform(post("/services/shipping/v1/quote")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"Da Nang\",\"weightKg\":3.0,\"carrier\":\"GHTK\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READY_FOR_PICKUP"))
                .andReturn();

        String trackingCode = objectMapper.readTree(quoteRes.getResponse().getContentAsString()).get("trackingCode").asText();

        mockMvc.perform(post("/services/shipping/v1/advance")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"trackingCode\":\"" + trackingCode + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_TRANSIT"));

        mockMvc.perform(post("/services/shipping/v1/advance")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"trackingCode\":\"" + trackingCode + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DELIVERED"));
    }

    @Test
    void dynamicCurrencyAndCrmServices() throws Exception {
        String token = loginAndGetToken();

        // Register currency-service and verify conversion logic
        mockMvc.perform(post("/api/registry/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"currency-service\",\"name\":\"Currency FX\",\"endpoint\":\"/services/currency/v1/convert\",\"providerName\":\"FX\",\"requiresAuth\":false}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/services/currency/v1/convert")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fromCurrency\":\"USD\",\"amount\":10}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exchangeRate").value(25450))
                .andExpect(jsonPath("$.convertedVnd").value(254500));

        // Verify dynamic service hit stats are tracked
        mockMvc.perform(get("/api/provider/state"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceStats.currency-service", greaterThanOrEqualTo(1)));

        mockMvc.perform(post("/services/currency/v1/convert")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fromCurrency\":\"USD\",\"amount\":-10}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("400 INVALID_AMOUNT"));

        // Register crm-service (auth required) and verify tier lookup
        mockMvc.perform(post("/api/registry/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"crm-service\",\"name\":\"CRM Profile\",\"endpoint\":\"/services/crm/v1/profile\",\"providerName\":\"CRM\",\"requiresAuth\":true}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/services/crm/v1/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerId\":\"KH001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tier").value("PLATINUM"))
                .andExpect(jsonPath("$.discountPercent").value(12));

        // Delete custom service works; deleting core service is blocked
        mockMvc.perform(delete("/api/registry/services/currency-service"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted").value(true));

        mockMvc.perform(delete("/api/registry/services/auth-service"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shippingTrackEndpointReturnsLiveStatus() throws Exception {
        MvcResult quoteRes = mockMvc.perform(post("/services/shipping/v1/quote")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"Ha Noi\",\"weightKg\":1.5,\"carrier\":\"GHN\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String code = objectMapper.readTree(quoteRes.getResponse().getContentAsString()).get("trackingCode").asText();

        mockMvc.perform(post("/services/shipping/v1/track")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"trackingCode\":\"" + code + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READY_FOR_PICKUP"))
                .andExpect(jsonPath("$.stageNote", not(emptyString())));

        mockMvc.perform(post("/services/shipping/v1/track")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"trackingCode\":\"UNKNOWN-999\"}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void paymentRefundAnalyticsAndClearTransactionsWork() throws Exception {
        String token = loginAndGetToken();

        // 0. Unauthenticated refund should return 401
        mockMvc.perform(post("/services/payment/v1/refund")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionId\":\"TXN-NO-AUTH\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("401 UNAUTHORIZED"));

        // 1. Charge payment
        MvcResult chargeRes = mockMvc.perform(post("/services/payment/v1/charge")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"method\":\"VNPAY\",\"amountVnd\":450000,\"orderRef\":\"ORD-REF-01\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAID"))
                .andReturn();
        String txId = objectMapper.readTree(chargeRes.getResponse().getContentAsString()).get("transactionId").asText();

        // 2. Analytics reflects paid revenue and SLA/percentile metrics
        mockMvc.perform(get("/api/data/analytics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paidRevenueVnd").value(greaterThanOrEqualTo(450000)))
                .andExpect(jsonPath("$.totalRequests").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.slaCompliancePct").isNumber())
                .andExpect(jsonPath("$.p95LatencyMs").isNumber())
                .andExpect(jsonPath("$.maxLatencyMs").isNumber())
                .andExpect(jsonPath("$.error4xxCount").isNumber())
                .andExpect(jsonPath("$.error5xxCount").isNumber());

        // 3. Refund payment -> 200 REFUNDED
        mockMvc.perform(post("/services/payment/v1/refund")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionId\":\"" + txId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REFUNDED"))
                .andExpect(jsonPath("$.refundedAmountVnd").value(450000));

        // 4. Duplicate refund -> 409 CONFLICT, unknown -> 404
        mockMvc.perform(post("/services/payment/v1/refund")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionId\":\"" + txId + "\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("409 ALREADY_REFUNDED"));

        mockMvc.perform(post("/services/payment/v1/refund")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transactionId\":\"TXN-MISSING\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("404 TRANSACTION_NOT_FOUND"));

        // 5. Clear demo transactions
        mockMvc.perform(post("/api/data/clear-transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clearedPayments").value(greaterThanOrEqualTo(1)));
    }

    @Test
    void dataManagementUserRoleUpdateAndProtectedDeletion() throws Exception {
        // Register temp user
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"temp_mgr_u1\",\"password\":\"123456\",\"fullName\":\"Temp Manager\",\"role\":\"CONSUMER\"}"))
                .andExpect(status().isCreated());

        // Update role CONSUMER -> REGISTRY
        mockMvc.perform(put("/api/data/users/temp_mgr_u1/role")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"REGISTRY\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("REGISTRY"));

        // Protected account cannot be modified or deleted
        mockMvc.perform(put("/api/data/users/provider/role")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"CONSUMER\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/data/users/provider"))
                .andExpect(status().isBadRequest());

        // Delete temp user cleanly
        mockMvc.perform(delete("/api/data/users/temp_mgr_u1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted").value(true));
    }

    @Test
    void circuitBreakerTripsOpenAfterThreeFailuresAndRecoversViaHalfOpen() throws Exception {
        // 1. Enable Circuit Breaker + force weather node failure (504)
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"circuitBreakerEnabled\":true,\"weatherPrimaryUp\":false,\"weatherSelfHealing\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.providerConfig.circuitBreakerEnabled").value(true));

        // 2. Three consecutive 504 failures trip weather-service circuit to OPEN
        for (int i = 0; i < 3; i++) {
            mockMvc.perform(post("/services/weather/v1/forecast")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"city\":\"Ha Noi\"}"))
                    .andExpect(status().isGatewayTimeout())
                    .andExpect(jsonPath("$.code").value("504 GATEWAY_TIMEOUT"));
        }

        // 3. Fourth call fails fast with 503 CIRCUIT_OPEN even after restoring primary node
        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"weatherPrimaryUp\":true,\"weatherSelfHealing\":true}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/weather/v1/forecast")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"Ha Noi\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("503 CIRCUIT_OPEN"))
                .andExpect(jsonPath("$.circuitState").value("OPEN"));

        // 4. Transition circuit to HALF_OPEN, then probe succeeds (200) and closes back to CLOSED
        mockMvc.perform(post("/api/provider/circuit/weather-service/control")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"action\":\"HALF_OPEN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.circuit.state").value("HALF_OPEN"));

        mockMvc.perform(post("/services/weather/v1/forecast")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"city\":\"Ha Noi\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city").value("Ha Noi"));

        mockMvc.perform(get("/api/provider/state"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.circuitBreakers[?(@.serviceId=='weather-service')].state").value("CLOSED"));
    }

    @Test
    void gatewayResponseCacheHitMissAndAutoInvalidation() throws Exception {
        String token = loginAndGetToken();

        // 1. Create temp student SV_CACHE and enable Gateway Response Cache
        mockMvc.perform(post("/api/data/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV_CACHE\",\"fullName\":\"Trần Cache V1\",\"className\":\"CNTT-K20\",\"major\":\"SOA\",\"gpa\":3.7,\"status\":\"Đang học\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/provider/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"responseCacheEnabled\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.providerConfig.responseCacheEnabled").value(true));

        // 2. First call -> Cache MISS
        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV_CACHE\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-SOA-Cache", "MISS"))
                .andExpect(jsonPath("$.fullName").value("Trần Cache V1"));

        // 3. Second identical call -> Cache HIT
        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV_CACHE\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-SOA-Cache", "HIT"))
                .andExpect(jsonPath("$.fullName").value("Trần Cache V1"));

        // 4. Mutating student data in MySQL auto-invalidates cache -> next lookup is fresh Cache MISS
        mockMvc.perform(post("/api/data/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV_CACHE\",\"fullName\":\"Trần Cache V2\",\"className\":\"CNTT-K20\",\"major\":\"SOA\",\"gpa\":3.9,\"status\":\"Đang học\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/services/student/v1/lookup")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":\"SV_CACHE\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-SOA-Cache", "MISS"))
                .andExpect(jsonPath("$.fullName").value("Trần Cache V2"));

        // 5. Manual cache clear endpoint empties cache entries & clean up temp student
        mockMvc.perform(post("/api/provider/cache/clear"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cacheStats.activeEntries").value(0));

        mockMvc.perform(delete("/api/data/students/SV_CACHE"))
                .andExpect(status().isOk());
    }

    @Test
    void registryOpenApiProbeAndWorkflowSagaRollbackWork() throws Exception {
        // 1. OpenAPI 3.0 export matches service contract & security
        mockMvc.perform(get("/api/registry/openapi/student-service"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-SOA-Protocol", "OpenAPI/3.0"))
                .andExpect(jsonPath("$.openapi").value("3.0.3"))
                .andExpect(jsonPath("$.paths['/services/student/v1/lookup'].post.operationId").value("student-service"))
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"));

        // 2. Registry Active Health Probe returns all registered services
        mockMvc.perform(get("/api/registry/probe"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(7)))
                .andExpect(jsonPath("$.healthy", greaterThanOrEqualTo(7)))
                .andExpect(jsonPath("$.checks", not(empty())));

        // 3. Workflow Saga Rollback refunds MySQL payment automatically when a later step fails
        MvcResult rbRes = mockMvc.perform(post("/api/workflows/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"steps\":[\"auth\",\"payment\",\"weather\",\"notification\"],\"city\":\"InvalidCity\",\"amountVnd\":280000,\"enableSaga\":true}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value("ROLLED_BACK"))
                .andExpect(jsonPath("$.rolledBack").value(true))
                .andExpect(jsonPath("$.artifacts.paymentStatus").value("REFUNDED"))
                .andReturn();

        String refundedTx = objectMapper.readTree(rbRes.getResponse().getContentAsString())
                .path("artifacts").path("transactionId").asText();

        mockMvc.perform(get("/api/data/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.payments[?(@.transactionId=='" + refundedTx + "')].status").value(hasItem("REFUNDED")));
    }

    @Test
    void serviceHotlineLinesBusyAndAvailableFlow() throws Exception {
        // 1. Fetch hotline list for weather-service (2 available + 2 busy lines)
        mockMvc.perform(get("/api/services/weather-service/lines"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceId").value("weather-service"))
                .andExpect(jsonPath("$.lines", hasSize(4)))
                .andExpect(jsonPath("$.lines[0].number").value("1900 3001"))
                .andExpect(jsonPath("$.lines[0].busy").value(false))
                .andExpect(jsonPath("$.lines[0].statusText").value("Không bận"))
                .andExpect(jsonPath("$.lines[1].number").value("1900 3002"))
                .andExpect(jsonPath("$.lines[1].busy").value(true))
                .andExpect(jsonPath("$.lines[1].statusText").value("Đang bận"));

        // 2. Dial busy number -> returns 409 with busy=true
        mockMvc.perform(post("/api/services/weather-service/lines/dial")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"number\":\"1900 3002\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.found").value(true))
                .andExpect(jsonPath("$.busy").value(true))
                .andExpect(jsonPath("$.connected").value(false))
                .andExpect(jsonPath("$.statusText").value("Đang bận"));

        // 3. Dial available number -> returns 200 with connected=true
        mockMvc.perform(post("/api/services/weather-service/lines/dial")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"number\":\"1900 3001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.found").value(true))
                .andExpect(jsonPath("$.busy").value(false))
                .andExpect(jsonPath("$.connected").value(true))
                .andExpect(jsonPath("$.statusText").value("Không bận"));

        // 4. Toggle line busy state -> 1900 3002 becomes available, then toggle back
        mockMvc.perform(post("/api/services/weather-service/lines/toggle")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"number\":\"1900 3002\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lines[1].busy").value(false))
                .andExpect(jsonPath("$.lines[1].statusText").value("Không bận"));

        mockMvc.perform(post("/api/services/weather-service/lines/toggle")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"number\":\"1900 3002\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lines[1].busy").value(true));
    }
}
