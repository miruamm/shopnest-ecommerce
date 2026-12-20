package com.ecommerce.backend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

/** What the admin sends to create or edit a product. Checked before it reaches the service. */
public record ProductRequest(
        @NotBlank(message = "Name is required") @Size(max = 150) String name,
        @Size(max = 2000) String description,
        @NotBlank(message = "Category is required") @Size(max = 60) String category,
        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        @Digits(integer = 8, fraction = 2, message = "Price can have at most 2 decimals")
        BigDecimal price,
        @NotNull(message = "Stock is required")
        @Min(value = 0, message = "Stock cannot be negative")
        @Max(value = 100000, message = "Stock is too large")
        Integer stock,
        @Size(max = 500) String imageUrl) {
}
