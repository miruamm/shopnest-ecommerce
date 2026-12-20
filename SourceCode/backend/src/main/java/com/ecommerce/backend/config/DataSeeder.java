package com.ecommerce.backend.config;

import com.ecommerce.backend.dto.ProductRequest;
import com.ecommerce.backend.repository.ProductRepository;
import com.ecommerce.backend.service.ProductService;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Puts a few demo products in an empty database, so the shop is not empty on first start. */
@Component
@ConditionalOnProperty(name = "app.seed-demo-data", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository products;
    private final ProductService productService;

    public DataSeeder(ProductRepository products, ProductService productService) {
        this.products = products;
        this.productService = productService;
    }

    @Override
    public void run(String... args) {
        if (products.count() > 0) {
            return;
        }
        List.of(
                p("Wireless Headphones", "Over-ear Bluetooth headphones with noise cancelling and 30 hours of battery.", "Electronics", "1499.90", 25),
                p("Smart Watch", "Fitness tracking, heart-rate sensor and notifications from your phone.", "Electronics", "2299.00", 12),
                p("USB-C Fast Charger", "65W charger for laptop and phone, compact travel size.", "Electronics", "449.50", 40),
                p("Clean Code", "A Handbook of Agile Software Craftsmanship by Robert C. Martin.", "Books", "389.00", 18),
                p("JavaScript: The Good Parts", "The classic short guide to the best parts of JavaScript.", "Books", "259.00", 3),
                p("Ceramic Coffee Mug", "350 ml handmade mug, dishwasher safe.", "Home", "129.90", 60),
                p("Desk Lamp", "LED desk lamp with 3 colour temperatures and USB port.", "Home", "549.00", 0),
                p("Cotton Hoodie", "Soft unisex hoodie, 100% organic cotton.", "Fashion", "699.00", 30),
                p("Running Shoes", "Lightweight running shoes with breathable mesh.", "Sports", "1899.00", 9),
                p("Yoga Mat", "6 mm non-slip mat with carrying strap.", "Sports", "349.00", 22)
        ).forEach(productService::create);
    }

    private static ProductRequest p(String name, String desc, String category, String price, int stock) {
        return new ProductRequest(name, desc, category, new BigDecimal(price), stock, null);
    }
}
