package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.QuestionRequest;
import com.ecommerce.backend.dto.QuestionResponse;
import com.ecommerce.backend.service.QuestionService;
import com.ecommerce.backend.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products/{productId}/questions")
public class QuestionController {

    private final QuestionService questionService;
    private final UserService userService;

    public QuestionController(QuestionService questionService, UserService userService) {
        this.questionService = questionService;
        this.userService = userService;
    }

    @GetMapping
    public List<QuestionResponse> list(@PathVariable Long productId) {
        return questionService.forProduct(productId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionResponse ask(@PathVariable Long productId, @Valid @RequestBody QuestionRequest req,
                                @AuthenticationPrincipal Jwt jwt) {
        return questionService.ask(productId, userService.currentUser(jwt), req.question());
    }
}
