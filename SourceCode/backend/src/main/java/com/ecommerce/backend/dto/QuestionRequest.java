package com.ecommerce.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record QuestionRequest(
        @NotBlank(message = "Question is required")
        @Size(min = 5, max = 1000, message = "Question must be 5-1000 characters") String question) {
}
