package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "menu_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal basePrice;

    @Column(nullable = false)
    private boolean isVeg;

    @Column(nullable = false)
    @Builder.Default
    private boolean available = true;

    @Builder.Default
    private String spiceLevel = "MEDIUM";

    @Column(nullable = false)
    @Builder.Default
    private boolean isTestItem = false;

    @Column(nullable = false)
    @Builder.Default
    private boolean zeroGst = false;

    private String imageUrl;

    @OneToMany(mappedBy = "menuItem", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<MenuVariant> variants = new ArrayList<>();

    public void addVariant(MenuVariant variant) {
        variant.setMenuItem(this);
        this.variants.add(variant);
    }
}
