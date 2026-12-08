package vn.edu.soa.model;

import java.util.List;

public class ServiceMetadata {
    private String id;
    private String name;
    private String category;
    private String providerName;
    private String version;
    private List<String> protocols;
    private String endpoint;
    private String actualEndpoint;
    private String backupEndpoint;
    private boolean registered;
    private String status;
    private boolean staleEndpoint;
    private boolean requiresAuth;
    private String costPerCall;
    private String description;
    private ServiceContract contract;
    private ServiceEvaluation evaluation;

    public ServiceMetadata() {
    }

    public ServiceMetadata copy() {
        ServiceMetadata c = new ServiceMetadata();
        c.id = id;
        c.name = name;
        c.category = category;
        c.providerName = providerName;
        c.version = version;
        c.protocols = protocols == null ? null : List.copyOf(protocols);
        c.endpoint = endpoint;
        c.actualEndpoint = actualEndpoint;
        c.backupEndpoint = backupEndpoint;
        c.registered = registered;
        c.status = status;
        c.staleEndpoint = staleEndpoint;
        c.requiresAuth = requiresAuth;
        c.costPerCall = costPerCall;
        c.description = description;
        c.contract = contract == null ? null : contract.copy();
        c.evaluation = evaluation == null ? null : evaluation.copy();
        return c;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getProviderName() {
        return providerName;
    }

    public void setProviderName(String providerName) {
        this.providerName = providerName;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public List<String> getProtocols() {
        return protocols;
    }

    public void setProtocols(List<String> protocols) {
        this.protocols = protocols;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public void setEndpoint(String endpoint) {
        this.endpoint = endpoint;
    }

    public String getActualEndpoint() {
        return actualEndpoint;
    }

    public void setActualEndpoint(String actualEndpoint) {
        this.actualEndpoint = actualEndpoint;
    }

    public String getBackupEndpoint() {
        return backupEndpoint;
    }

    public void setBackupEndpoint(String backupEndpoint) {
        this.backupEndpoint = backupEndpoint;
    }

    public boolean isRegistered() {
        return registered;
    }

    public void setRegistered(boolean registered) {
        this.registered = registered;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isStaleEndpoint() {
        return staleEndpoint;
    }

    public void setStaleEndpoint(boolean staleEndpoint) {
        this.staleEndpoint = staleEndpoint;
    }

    public boolean isRequiresAuth() {
        return requiresAuth;
    }

    public void setRequiresAuth(boolean requiresAuth) {
        this.requiresAuth = requiresAuth;
    }

    public String getCostPerCall() {
        return costPerCall;
    }

    public void setCostPerCall(String costPerCall) {
        this.costPerCall = costPerCall;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ServiceContract getContract() {
        return contract;
    }

    public void setContract(ServiceContract contract) {
        this.contract = contract;
    }

    public ServiceEvaluation getEvaluation() {
        return evaluation;
    }

    public void setEvaluation(ServiceEvaluation evaluation) {
        this.evaluation = evaluation;
    }
}
