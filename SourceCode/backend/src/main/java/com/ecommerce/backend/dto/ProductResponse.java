package com.ecommerce.backend.dto;

import com.ecommerce.backend.entity.Product;
import java.math.BigDecimal;
import java.time.Instant;

public record ProductResponse(
        Long id, String name, String description, String category,
        BigDecimal price, int stock, String imageUrl, Instant createdAt) {

    public static ProductResponse from(Product p) {
        return new ProductResponse(p.getId(), p.getName(), p.getDescription(), p.getCategory(),
                p.getPrice(), p.getStock(), p.getImageUrl(), p.getCreatedAt());
    }
}
