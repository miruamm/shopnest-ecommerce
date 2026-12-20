package com.ecommerce.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

/** The cart sent at checkout. Only ids and quantities: the price always comes from the database. */
public record OrderRequest(
        @NotEmpty(message = "Cart is empty") @Size(max = 50) List<@Valid OrderItemRequest> items,
        @NotBlank(message = "Shipping address is required") @Size(max = 300) String shippingAddress) {
}
