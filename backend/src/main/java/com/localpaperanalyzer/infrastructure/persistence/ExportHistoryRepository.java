package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.ExportHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExportHistoryRepository extends JpaRepository<ExportHistory, Long> {

    void deleteByUserId(Long userId);
}


