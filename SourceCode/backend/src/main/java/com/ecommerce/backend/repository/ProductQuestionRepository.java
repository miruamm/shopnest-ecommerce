package com.ecommerce.backend.repository;

import com.ecommerce.backend.entity.ProductQuestion;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {

    @EntityGraph(attributePaths = {"product", "askedBy"})
    List<ProductQuestion> findByProductIdOrderByCreatedAtDesc(Long productId);

    @EntityGraph(attributePaths = {"product", "askedBy"})
    List<ProductQuestion> findByAnswerTextIsNullOrderByCreatedAtAsc();

    @EntityGraph(attributePaths = {"product", "askedBy"})
    List<ProductQuestion> findAllByOrderByCreatedAtDesc();
}
