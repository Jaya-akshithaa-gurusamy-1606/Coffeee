package com.example.Coffee.Controller;

import com.example.Coffee.Entity.*;
import com.example.Coffee.Repository.*;
import com.example.Coffee.Service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderService orderService;

    // POST /api/orders — place a new order
    // Body: { "userId": 1, "items": [ { "productId": 5, "quantity": 2, "price":
    // 180.0 }, ... ] }
    @PostMapping
    public Order placeOrder(@RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> items = (List<Map<String, Object>>) body.get("items");
        return orderService.placeOrder(userId, items);
    }

    // GET /api/orders/user/{userId} — get all orders for a user
    @GetMapping("/user/{userId}")
    public List<Order> getUserOrders(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return orderRepository.findByUser(user);
    }
}