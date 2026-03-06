package com.example.Coffee.Repository;
import java.util.Optional;
import com.example.Coffee.Entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<Cart, Long> {
    // No findByUser needed
    Optional<Cart> findByUserId(Long userId);
}