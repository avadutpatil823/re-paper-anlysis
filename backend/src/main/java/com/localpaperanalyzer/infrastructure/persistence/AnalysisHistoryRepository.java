package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.AnalysisHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AnalysisHistoryRepository extends JpaRepository<AnalysisHistory, Long> {

    long countByUserId(Long userId);

    List<AnalysisHistory> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    void deleteByUserId(Long userId);
}
