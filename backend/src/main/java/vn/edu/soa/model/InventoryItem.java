package vn.edu.soa.model;

public class InventoryItem {
    private String productId;
    private String name;
    private int stock;
    private long priceVnd;

    public InventoryItem() {
    }

    public InventoryItem(String productId, String name, int stock, long priceVnd) {
        this.productId = productId;
        this.name = name;
        this.stock = stock;
        this.priceVnd = priceVnd;
    }

    public String getProductId() {
        return productId;
    }

    public String getName() {
        return name;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }

    public long getPriceVnd() {
        return priceVnd;
    }
}
