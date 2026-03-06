package com.example.Coffee.Entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomizationOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type;       // SIZE, MILK, TOPPING
    private String name;       // Large, Almond Milk
    private Double extraPrice;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;
}