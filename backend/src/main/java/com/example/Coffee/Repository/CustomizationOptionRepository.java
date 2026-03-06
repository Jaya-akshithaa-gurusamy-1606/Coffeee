package com.example.Coffee.Repository;

import com.example.Coffee.Entity.CustomizationOption;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CustomizationOptionRepository extends JpaRepository<CustomizationOption, Long> {

    List<CustomizationOption> findByProductId(Long productId);
}