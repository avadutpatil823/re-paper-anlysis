package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.Citation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CitationRepository extends JpaRepository<Citation, Long> {

    List<Citation> findByUserIdAndPaperIdOrderByCreatedAtDesc(Long userId, Long paperId);

    void deleteByUserId(Long userId);
}


