package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "registry_services")
public class ServiceRegistryEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 128)
    private String category;

    @Column(length = 128)
    private String providerName;

    @Column(length = 32)
    private String version;

    @Column(length = 256)
    private String endpoint;

    @Column(length = 256)
    private String actualEndpoint;

    @Column(length = 256)
    private String backupEndpoint;

    private boolean registered;

    @Column(length = 32)
    private String status;

    private boolean staleEndpoint;
    private boolean requiresAuth;

    @Column(length = 64)
    private String costPerCall;

    @Column(length = 512)
    private String description;

    @Lob
    private String contractJson;

    @Lob
    private String evaluationJson;

    private int callCount;

    public ServiceRegistryEntity() {
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getProviderName() { return providerName; }
    public void setProviderName(String providerName) { this.providerName = providerName; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public String getEndpoint() { return endpoint; }
    public void setEndpoint(String endpoint) { this.endpoint = endpoint; }
    public String getActualEndpoint() { return actualEndpoint; }
    public void setActualEndpoint(String actualEndpoint) { this.actualEndpoint = actualEndpoint; }
    public String getBackupEndpoint() { return backupEndpoint; }
    public void setBackupEndpoint(String backupEndpoint) { this.backupEndpoint = backupEndpoint; }
    public boolean isRegistered() { return registered; }
    public void setRegistered(boolean registered) { this.registered = registered; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isStaleEndpoint() { return staleEndpoint; }
    public void setStaleEndpoint(boolean staleEndpoint) { this.staleEndpoint = staleEndpoint; }
    public boolean isRequiresAuth() { return requiresAuth; }
    public void setRequiresAuth(boolean requiresAuth) { this.requiresAuth = requiresAuth; }
    public String getCostPerCall() { return costPerCall; }
    public void setCostPerCall(String costPerCall) { this.costPerCall = costPerCall; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getContractJson() { return contractJson; }
    public void setContractJson(String contractJson) { this.contractJson = contractJson; }
    public String getEvaluationJson() { return evaluationJson; }
    public void setEvaluationJson(String evaluationJson) { this.evaluationJson = evaluationJson; }
    public int getCallCount() { return callCount; }
    public void setCallCount(int callCount) { this.callCount = callCount; }
}
