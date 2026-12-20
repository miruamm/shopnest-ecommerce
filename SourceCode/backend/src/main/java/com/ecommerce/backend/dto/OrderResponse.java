package com.ecommerce.backend.dto;

import com.ecommerce.backend.entity.CustomerOrder;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id, Instant createdAt, String status, BigDecimal totalAmount,
        String shippingAddress, List<OrderItemResponse> items) {

    public static OrderResponse from(CustomerOrder o) {
        return new OrderResponse(o.getId(), o.getCreatedAt(), o.getStatus().name(), o.getTotalAmount(),
                o.getShippingAddress(), o.getItems().stream().map(OrderItemResponse::from).toList());
    }
}
