package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "inventory_items")
public class InventoryEntity {
    @Id
    @Column(length = 32)
    private String productId;

    @Column(nullable = false, length = 128)
    private String name;

    private int stock;
    private long priceVnd;

    public InventoryEntity() {
    }

    public InventoryEntity(String productId, String name, int stock, long priceVnd) {
        this.productId = productId;
        this.name = name;
        this.stock = stock;
        this.priceVnd = priceVnd;
    }

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public long getPriceVnd() { return priceVnd; }
    public void setPriceVnd(long priceVnd) { this.priceVnd = priceVnd; }
}
