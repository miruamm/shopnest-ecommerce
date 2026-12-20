package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.*;
import com.ecommerce.backend.service.ProductService;
import com.ecommerce.backend.service.QuestionService;
import com.ecommerce.backend.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

/** Only ADMIN can reach these (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProductService productService;
    private final QuestionService questionService;
    private final UserService userService;

    public AdminController(ProductService productService, QuestionService questionService, UserService userService) {
        this.productService = productService;
        this.questionService = questionService;
        this.userService = userService;
    }

    // Tab 1: add product
    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest req) {
        return productService.create(req);
    }

    @PutMapping("/products/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return productService.update(id, req);
    }

    // Tab 2: change stock
    @PatchMapping("/products/{id}/stock")
    public ProductResponse updateStock(@PathVariable Long id, @Valid @RequestBody StockUpdateRequest req) {
        return productService.updateStock(id, req.stock());
    }

    // Tab 3: user messages (product questions)
    @GetMapping("/questions")
    public List<QuestionResponse> questions(@RequestParam(defaultValue = "false") boolean unansweredOnly) {
        return questionService.forAdmin(unansweredOnly);
    }

    @PutMapping("/questions/{id}/answer")
    public QuestionResponse answer(@PathVariable Long id, @Valid @RequestBody AnswerRequest req,
                                   @AuthenticationPrincipal Jwt jwt) {
        return questionService.answer(id, userService.currentUser(jwt), req.answer());
    }
}
