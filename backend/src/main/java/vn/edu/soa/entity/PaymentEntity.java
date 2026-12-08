package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "payment_transactions")
public class PaymentEntity {
    @Id
    @Column(length = 64)
    private String transactionId;

    @Column(length = 64)
    private String orderRef;

    @Column(nullable = false, length = 32)
    private String method;

    private long amountVnd;
    private long feeVnd;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(length = 64)
    private String paidAt;

    public PaymentEntity() {
    }

    public PaymentEntity(String transactionId, String orderRef, String method, long amountVnd, long feeVnd, String status, String paidAt) {
        this.transactionId = transactionId;
        this.orderRef = orderRef;
        this.method = method;
        this.amountVnd = amountVnd;
        this.feeVnd = feeVnd;
        this.status = status;
        this.paidAt = paidAt;
    }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
    public String getOrderRef() { return orderRef; }
    public void setOrderRef(String orderRef) { this.orderRef = orderRef; }
    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }
    public long getAmountVnd() { return amountVnd; }
    public void setAmountVnd(long amountVnd) { this.amountVnd = amountVnd; }
    public long getFeeVnd() { return feeVnd; }
    public void setFeeVnd(long feeVnd) { this.feeVnd = feeVnd; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPaidAt() { return paidAt; }
    public void setPaidAt(String paidAt) { this.paidAt = paidAt; }
}
