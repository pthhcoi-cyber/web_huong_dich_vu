package vn.edu.soa.model;

public class OrderRecord {
    private String orderId;
    private String productId;
    private String productName;
    private int quantity;
    private long totalAmountVnd;
    private String address;
    private String trackingCode;
    private String status; // COMPLETED | REFUNDED
    private String createdAt;

    public OrderRecord() {
    }

    public OrderRecord(
            String orderId,
            String productId,
            String productName,
            int quantity,
            long totalAmountVnd,
            String address,
            String trackingCode,
            String status,
            String createdAt) {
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

    public String getOrderId() {
        return orderId;
    }

    public String getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public int getQuantity() {
        return quantity;
    }

    public long getTotalAmountVnd() {
        return totalAmountVnd;
    }

    public String getAddress() {
        return address;
    }

    public String getTrackingCode() {
        return trackingCode;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCreatedAt() {
        return createdAt;
    }
}
