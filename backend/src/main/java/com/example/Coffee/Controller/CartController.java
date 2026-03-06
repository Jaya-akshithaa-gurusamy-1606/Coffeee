package com.example.Coffee.Controller;

import com.example.Coffee.DTO.AddCartItemRequest;
import com.example.Coffee.Entity.Cart;
import com.example.Coffee.Entity.CartItem;
import com.example.Coffee.Service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    @Autowired
    private CartService cartService;

    // GET /api/cart/{userId} — get the cart for a user (frontend calls this)
    @GetMapping("/{userId}")
    public Cart getCartByUserId(@PathVariable Long userId) {
        return cartService.getOrCreateCart(userId);
    }

    // POST /api/cart/{userId}/items — add item to cart (userId-based lookup)
    @PostMapping("/{userId}/items")
    public CartItem addCartItem(@PathVariable Long userId, @RequestBody AddCartItemRequest request) {
        return cartService.addCartItem(userId, request.getProductId(), request.getQuantity());
    }

    // GET /api/cart/{userId}/items — get all items in cart
    @GetMapping("/{userId}/items")
    public List<CartItem> getCartItems(@PathVariable Long userId) {
        return cartService.getCartItemsByUserId(userId);
    }

    // DELETE /api/cart/items/{itemId} — delete a single item
    @DeleteMapping("/items/{itemId}")
    public String deleteCartItem(@PathVariable Long itemId) {
        cartService.deleteCartItem(itemId);
        return "Item deleted successfully";
    }

    // DELETE /api/cart/{userId}/items — clear all items
    @DeleteMapping("/{userId}/items")
    public String clearCart(@PathVariable Long userId) {
        cartService.clearCartByUserId(userId);
        return "Cart cleared successfully";
    }
}