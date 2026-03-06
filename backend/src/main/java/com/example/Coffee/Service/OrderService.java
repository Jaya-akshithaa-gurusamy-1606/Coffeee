package com.example.Coffee.Service;

import com.example.Coffee.Entity.*;
import com.example.Coffee.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private CartRepository cartRepository;

    /**
     * Place an order for a user.
     * Expected items format: [ { productId: Long, quantity: int, price: double },
     * ... ]
     */
    public Order placeOrder(Long userId, List<Map<String, Object>> itemsPayload) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);

        List<OrderItem> orderItems = new ArrayList<>();
        double total = 0.0;

        for (Map<String, Object> itemMap : itemsPayload) {
            Long productId = Long.valueOf(itemMap.get("productId").toString());
            int quantity = Integer.parseInt(itemMap.get("quantity").toString());
            double price = Double.parseDouble(itemMap.getOrDefault("price", "0").toString());

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

            // Use the product's base price if the caller didn't send a price
            if (price <= 0) {
                price = product.getBasePrice() != null ? product.getBasePrice() : 0.0;
            }

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(product);
            oi.setQuantity(quantity);
            oi.setPrice(price);
            orderItems.add(oi);

            total += price * quantity;
        }

        order.setTotalAmount(total);
        order.setOrderItems(orderItems);

        // Persist order (cascade saves OrderItems too)
        Order saved = orderRepository.save(order);

        // Clear the user's cart after a successful order
        cartRepository.findByUserId(userId).ifPresent(cart -> {
            List<CartItem> cartItems = cartItemRepository.findByCart(cart);
            cartItemRepository.deleteAll(cartItems);
        });

        return saved;
    }
}
