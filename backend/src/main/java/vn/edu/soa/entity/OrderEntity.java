package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "orders")
public class OrderEntity {
    @Id
    @Column(length = 64)
    private String orderId;

    @Column(nullable = false, length = 32)
    private String productId;

    @Column(nullable = false, length = 128)
    private String productName;

    private int quantity;
    private long totalAmountVnd;

    @Column(length = 256)
    private String address;

    @Column(length = 64)
    private String trackingCode;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(length = 64)
    private String createdAt;

    public OrderEntity() {
    }

    public OrderEntity(String orderId, String productId, String productName, int quantity, long totalAmountVnd,
                       String address, String trackingCode, String status, String createdAt) {
        this.orderId = orderId;
        this.productId = productId;
        this.productName = productName;
        this.quantity = quantity;
        this.totalAmountVnd = totalAmountVnd;
        this.address = address;
        this.trackingCode = trackingCode;
        this.status = status;
        this.createdAt = createdAt;
    }

    public String getOrderId() { return orderId; }
    public void setOrderId(String orderId) { this.orderId = orderId; }
    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public long getTotalAmountVnd() { return totalAmountVnd; }
    public void setTotalAmountVnd(long totalAmountVnd) { this.totalAmountVnd = totalAmountVnd; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getTrackingCode() { return trackingCode; }
    public void setTrackingCode(String trackingCode) { this.trackingCode = trackingCode; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
