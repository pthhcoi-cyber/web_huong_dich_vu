package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "shipments")
public class ShipmentEntity {
    @Id
    @Column(length = 64)
    private String trackingCode;

    @Column(nullable = false, length = 32)
    private String carrier;

    @Column(nullable = false, length = 128)
    private String destinationCity;

    private double weightKg;
    private long shippingFeeVnd;
    private int estimatedDays;

    @Column(nullable = false, length = 32)
    private String status; // READY_FOR_PICKUP | IN_TRANSIT | DELIVERED

    @Column(length = 64)
    private String createdAt;

    public ShipmentEntity() {
    }

    public ShipmentEntity(String trackingCode, String carrier, String destinationCity, double weightKg,
                          long shippingFeeVnd, int estimatedDays, String status, String createdAt) {
        this.trackingCode = trackingCode;
        this.carrier = carrier;
        this.destinationCity = destinationCity;
        this.weightKg = weightKg;
        this.shippingFeeVnd = shippingFeeVnd;
        this.estimatedDays = estimatedDays;
        this.status = status;
        this.createdAt = createdAt;
    }

    public String getTrackingCode() { return trackingCode; }
    public void setTrackingCode(String trackingCode) { this.trackingCode = trackingCode; }
    public String getCarrier() { return carrier; }
    public void setCarrier(String carrier) { this.carrier = carrier; }
    public String getDestinationCity() { return destinationCity; }
    public void setDestinationCity(String destinationCity) { this.destinationCity = destinationCity; }
    public double getWeightKg() { return weightKg; }
    public void setWeightKg(double weightKg) { this.weightKg = weightKg; }
    public long getShippingFeeVnd() { return shippingFeeVnd; }
    public void setShippingFeeVnd(long shippingFeeVnd) { this.shippingFeeVnd = shippingFeeVnd; }
    public int getEstimatedDays() { return estimatedDays; }
    public void setEstimatedDays(int estimatedDays) { this.estimatedDays = estimatedDays; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
