package com.ecommerce.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

/** A user's question (message) about a product, and the admin's answer. */
@Entity
@Table(name = "product_questions")
public class ProductQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private AppUser askedBy;

    @Column(nullable = false, length = 1000)
    private String questionText;

    @Column(length = 2000)
    private String answerText;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "answered_by_id")
    private AppUser answeredBy;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    private Instant answeredAt;

    public boolean isAnswered() { return answerText != null; }

    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public AppUser getAskedBy() { return askedBy; }
    public void setAskedBy(AppUser askedBy) { this.askedBy = askedBy; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public String getAnswerText() { return answerText; }
    public void setAnswerText(String answerText) { this.answerText = answerText; }
    public AppUser getAnsweredBy() { return answeredBy; }
    public void setAnsweredBy(AppUser answeredBy) { this.answeredBy = answeredBy; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getAnsweredAt() { return answeredAt; }
    public void setAnsweredAt(Instant answeredAt) { this.answeredAt = answeredAt; }
}
