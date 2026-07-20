package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.FavoritePaper;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoritePaperRepository extends JpaRepository<FavoritePaper, Long> {

    long countByUserId(Long userId);

    boolean existsByUserIdAndPaperId(Long userId, Long paperId);

    void deleteByUserId(Long userId);
}


