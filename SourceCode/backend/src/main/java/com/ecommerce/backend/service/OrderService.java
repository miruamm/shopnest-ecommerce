package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.OrderItemRequest;
import com.ecommerce.backend.dto.OrderRequest;
import com.ecommerce.backend.dto.OrderResponse;
import com.ecommerce.backend.entity.AppUser;
import com.ecommerce.backend.entity.CustomerOrder;
import com.ecommerce.backend.entity.OrderItem;
import com.ecommerce.backend.entity.Product;
import com.ecommerce.backend.exception.BusinessException;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.repository.CustomerOrderRepository;
import com.ecommerce.backend.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final CustomerOrderRepository orders;
    private final ProductRepository products;

    public OrderService(CustomerOrderRepository orders, ProductRepository products) {
        this.orders = orders;
        this.products = products;
    }

    /**
     * Checkout. Everything happens in ONE transaction: if any product is out of stock,
     * nothing is saved and no stock is changed (all or nothing).
     */
    @Transactional
    public OrderResponse placeOrder(AppUser user, OrderRequest req) {
        // Same product twice in the cart -> add the quantities. TreeMap sorts by id,
        // so rows are always locked in the same order (prevents deadlocks).
        Map<Long, Integer> quantities = new TreeMap<>();
        for (OrderItemRequest item : req.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        CustomerOrder order = new CustomerOrder();
        order.setUser(user);
        order.setShippingAddress(req.shippingAddress().trim());
        BigDecimal total = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> e : quantities.entrySet()) {
            Product product = products.findByIdForUpdate(e.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Product", e.getKey()));
            int qty = e.getValue();
            if (product.getStock() < qty) {
                throw new BusinessException(HttpStatus.CONFLICT,
                        "Not enough stock for \"" + product.getName() + "\" (available: " + product.getStock() + ")");
            }
            product.setStock(product.getStock() - qty);

            OrderItem line = new OrderItem();
            line.setProduct(product);
            line.setProductName(product.getName());
            line.setUnitPrice(product.getPrice()); // price from DB, never from the browser
            line.setQuantity(qty);
            order.addItem(line);
            total = total.add(line.getLineTotal());
        }
        order.setTotalAmount(total);
        return OrderResponse.from(orders.save(order));
    }

    /** Transaction history for one user, newest first. */
    @Transactional(readOnly = true)
    public List<OrderResponse> historyOf(AppUser user) {
        return orders.findByUserIdOrderByCreatedAtDesc(user.getId()).stream().map(OrderResponse::from).toList();
    }
}
