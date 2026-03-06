package com.example.Coffee.DTO;

public class AddCartItemRequest {
    private Long productId;
    private int quantity = 1; // default quantity

    // getters and setters
    public Long getProductId() {
        return productId;
    }
    public void setProductId(Long productId) {
        this.productId = productId;
    }
    public int getQuantity() {
        return quantity;
    }
    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }
}
