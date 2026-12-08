package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "trace_logs")
public class TraceLogEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(length = 64)
    private String timestamp;

    @Column(length = 32)
    private String stepType;

    @Column(length = 128)
    private String actor;

    @Column(length = 256)
    private String target;

    @Column(length = 32)
    private String protocol;

    private int statusCode;
    private long latencyMs;

    @Column(length = 512)
    private String summary;

    @Lob
    private String requestPayloadJson;

    @Lob
    private String responsePayloadJson;

    private long seqOrder;

    public TraceLogEntity() {
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
    public String getStepType() { return stepType; }
    public void setStepType(String stepType) { this.stepType = stepType; }
    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }
    public String getTarget() { return target; }
    public void setTarget(String target) { this.target = target; }
    public String getProtocol() { return protocol; }
    public void setProtocol(String protocol) { this.protocol = protocol; }
    public int getStatusCode() { return statusCode; }
    public void setStatusCode(int statusCode) { this.statusCode = statusCode; }
    public long getLatencyMs() { return latencyMs; }
    public void setLatencyMs(long latencyMs) { this.latencyMs = latencyMs; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getRequestPayloadJson() { return requestPayloadJson; }
    public void setRequestPayloadJson(String requestPayloadJson) { this.requestPayloadJson = requestPayloadJson; }
    public String getResponsePayloadJson() { return responsePayloadJson; }
    public void setResponsePayloadJson(String responsePayloadJson) { this.responsePayloadJson = responsePayloadJson; }
    public long getSeqOrder() { return seqOrder; }
    public void setSeqOrder(long seqOrder) { this.seqOrder = seqOrder; }
}
