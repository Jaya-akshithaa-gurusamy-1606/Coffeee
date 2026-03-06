package com.example.Coffee.Repository;

import com.example.Coffee.Entity.CartItem;
import com.example.Coffee.Entity.Cart;
import com.example.Coffee.Entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    // Get all cart items for a cart
    List<CartItem> findByCart(Cart cart);

    // Optional: find a specific item by cart and product
    Optional<CartItem> findByCartAndProduct(Cart cart, Product product);
}