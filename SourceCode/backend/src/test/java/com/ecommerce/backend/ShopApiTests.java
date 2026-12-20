package com.ecommerce.backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.ecommerce.backend.entity.Product;
import com.ecommerce.backend.repository.ProductRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * End-to-end tests of the REST API against the real PostgreSQL database.
 * Every test is rolled back afterwards (@Transactional), so the database stays clean.
 * jwt() pretends a Firebase token was already verified.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ShopApiTests {

    @Autowired
    MockMvc mvc;

    @Autowired
    ProductRepository products;

    Product mug;

    @BeforeEach
    void setUp() {
        mug = new Product();
        mug.setName("Test Mug");
        mug.setCategory("Home");
        mug.setPrice(new BigDecimal("10.50"));
        mug.setStock(5);
        mug = products.save(mug);
    }

    static JwtRequestPostProcessor customer() {
        return jwt().jwt(j -> j.subject("test-customer").claim("email", "customer@test.local"))
                .authorities(new SimpleGrantedAuthority("ROLE_USER"));
    }

    static JwtRequestPostProcessor admin() {
        return jwt().jwt(j -> j.subject("test-admin").claim("email", "admin@test.local").claim("name", "Shop Admin"))
                .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"));
    }

    @Test
    void anyoneCanBrowseProducts() throws Exception {
        mvc.perform(get("/api/products")).andExpect(status().isOk());
        mvc.perform(get("/api/products/" + mug.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Test Mug"));
        mvc.perform(get("/api/products/999999")).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Product not found: 999999"));
    }

    @Test
    void ordersNeedLogin() throws Exception {
        mvc.perform(get("/api/orders/my")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void customerCannotUseAdminPages() throws Exception {
        mvc.perform(patch("/api/admin/products/" + mug.getId() + "/stock").with(customer())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"stock\":99}"))
                .andExpect(status().isForbidden());
        assertThat(products.findById(mug.getId()).orElseThrow().getStock()).isEqualTo(5);
    }

    @Test
    void adminAddsProductAndInvalidInputIsRejected() throws Exception {
        mvc.perform(post("/api/admin/products").with(admin()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"category\":\"Books\",\"price\":-1,\"stock\":3}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.price").value("Price must be greater than 0"));

        mvc.perform(post("/api/admin/products").with(admin()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"New Book\",\"category\":\"Books\",\"price\":99.90,\"stock\":3}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.price").value(99.90));
    }

    @Test
    void adminChangesStock() throws Exception {
        mvc.perform(patch("/api/admin/products/" + mug.getId() + "/stock").with(admin())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"stock\":42}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(42));
    }

    @Test
    void checkoutReducesStockAndShowsInHistory() throws Exception {
        String cart = "{\"shippingAddress\":\"Main St 1, Istanbul\",\"items\":["
                + "{\"productId\":" + mug.getId() + ",\"quantity\":1},"
                + "{\"productId\":" + mug.getId() + ",\"quantity\":1}]}";
        mvc.perform(post("/api/orders").with(customer()).contentType(MediaType.APPLICATION_JSON).content(cart))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(21.00))
                .andExpect(jsonPath("$.items[0].quantity").value(2));

        assertThat(products.findById(mug.getId()).orElseThrow().getStock()).isEqualTo(3);

        mvc.perform(get("/api/orders/my").with(customer()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].items[0].productName").value("Test Mug"))
                .andExpect(jsonPath("$[0].createdAt").exists());

        // another user does not see this order
        mvc.perform(get("/api/orders/my").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void cannotBuyMoreThanStock() throws Exception {
        String cart = "{\"shippingAddress\":\"Main St 1\",\"items\":[{\"productId\":" + mug.getId() + ",\"quantity\":6}]}";
        mvc.perform(post("/api/orders").with(customer()).contentType(MediaType.APPLICATION_JSON).content(cart))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Not enough stock for \"Test Mug\" (available: 5)"));
        assertThat(products.findById(mug.getId()).orElseThrow().getStock()).isEqualTo(5);
    }

    @Test
    void customerAsksAndAdminAnswers() throws Exception {
        String body = mvc.perform(post("/api/products/" + mug.getId() + "/questions").with(customer())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"question\":\"Is it microwave safe?\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.askedBy").value("cu***"))
                .andReturn().getResponse().getContentAsString();
        String id = body.replaceAll(".*\"id\":(\\d+).*", "$1");

        mvc.perform(get("/api/admin/questions?unansweredOnly=true").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + id + ")]").exists());

        mvc.perform(put("/api/admin/questions/" + id + "/answer").with(admin())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"answer\":\"Yes, it is.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").value("Yes, it is."))
                .andExpect(jsonPath("$.answeredAt").exists());

        mvc.perform(get("/api/products/" + mug.getId() + "/questions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].answer").value("Yes, it is."));
    }
}
