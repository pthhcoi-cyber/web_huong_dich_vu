package vn.edu.soa.model;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ServiceContract {
    private String method;
    private Map<String, String> inputSchema;
    private Map<String, String> outputSchema;
    private List<String> errorCodes;
    private int slaMs;

    public ServiceContract() {
    }

    public ServiceContract(
            String method,
            Map<String, String> inputSchema,
            Map<String, String> outputSchema,
            List<String> errorCodes,
            int slaMs) {
        this.method = method;
        this.inputSchema = inputSchema;
        this.outputSchema = outputSchema;
        this.errorCodes = errorCodes;
        this.slaMs = slaMs;
    }

    public ServiceContract copy() {
        return new ServiceContract(
                method,
                inputSchema == null ? null : Collections.unmodifiableMap(new LinkedHashMap<>(inputSchema)),
                outputSchema == null ? null : Collections.unmodifiableMap(new LinkedHashMap<>(outputSchema)),
                errorCodes == null ? null : List.copyOf(errorCodes),
                slaMs
        );
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public Map<String, String> getInputSchema() {
        return inputSchema;
    }

    public void setInputSchema(Map<String, String> inputSchema) {
        this.inputSchema = inputSchema;
    }

    public Map<String, String> getOutputSchema() {
        return outputSchema;
    }

    public void setOutputSchema(Map<String, String> outputSchema) {
        this.outputSchema = outputSchema;
    }

    public List<String> getErrorCodes() {
        return errorCodes;
    }

    public void setErrorCodes(List<String> errorCodes) {
        this.errorCodes = errorCodes;
    }

    public int getSlaMs() {
        return slaMs;
    }

    public void setSlaMs(int slaMs) {
        this.slaMs = slaMs;
    }
}
