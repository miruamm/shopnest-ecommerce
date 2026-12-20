package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.QuestionResponse;
import com.ecommerce.backend.entity.AppUser;
import com.ecommerce.backend.entity.ProductQuestion;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.repository.ProductQuestionRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuestionService {

    private final ProductQuestionRepository questions;
    private final ProductService productService;

    public QuestionService(ProductQuestionRepository questions, ProductService productService) {
        this.questions = questions;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> forProduct(Long productId) {
        productService.getEntity(productId); // 404 if the product does not exist
        return questions.findByProductIdOrderByCreatedAtDesc(productId).stream().map(QuestionResponse::from).toList();
    }

    @Transactional
    public QuestionResponse ask(Long productId, AppUser user, String text) {
        ProductQuestion q = new ProductQuestion();
        q.setProduct(productService.getEntity(productId));
        q.setAskedBy(user);
        q.setQuestionText(text.trim());
        return QuestionResponse.from(questions.save(q));
    }

    /** Admin inbox: unanswered first (oldest waiting longest), or everything. */
    @Transactional(readOnly = true)
    public List<QuestionResponse> forAdmin(boolean onlyUnanswered) {
        List<ProductQuestion> list = onlyUnanswered
                ? questions.findByAnswerTextIsNullOrderByCreatedAtAsc()
                : questions.findAllByOrderByCreatedAtDesc();
        return list.stream().map(QuestionResponse::from).toList();
    }

    @Transactional
    public QuestionResponse answer(Long questionId, AppUser admin, String text) {
        ProductQuestion q = questions.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question", questionId));
        q.setAnswerText(text.trim());
        q.setAnsweredBy(admin);
        q.setAnsweredAt(Instant.now());
        return QuestionResponse.from(q);
    }
}
