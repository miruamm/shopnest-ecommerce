package com.ecommerce.backend.dto;

import com.ecommerce.backend.entity.AppUser;
import com.ecommerce.backend.entity.ProductQuestion;
import java.time.Instant;

public record QuestionResponse(
        Long id, Long productId, String productName, String askedBy,
        String question, String answer, Instant createdAt, Instant answeredAt) {

    public static QuestionResponse from(ProductQuestion q) {
        return new QuestionResponse(q.getId(), q.getProduct().getId(), q.getProduct().getName(),
                publicName(q.getAskedBy()), q.getQuestionText(), q.getAnswerText(),
                q.getCreatedAt(), q.getAnsweredAt());
    }

    /** Never show a customer's full e-mail to other visitors: only the display name, or the part before @. */
    private static String publicName(AppUser u) {
        if (u.getDisplayName() != null && !u.getDisplayName().isBlank()) {
            return u.getDisplayName();
        }
        if (u.getEmail() != null && u.getEmail().contains("@")) {
            String local = u.getEmail().substring(0, u.getEmail().indexOf('@'));
            return local.length() <= 2 ? local + "***" : local.substring(0, 2) + "***";
        }
        return "Customer";
    }
}
