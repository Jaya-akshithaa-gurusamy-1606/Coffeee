package com.example.Coffee.Repository;

import com.example.Coffee.Entity.Order;
import com.example.Coffee.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUser(User user);

    List<Order> findByStatus(String status);
}