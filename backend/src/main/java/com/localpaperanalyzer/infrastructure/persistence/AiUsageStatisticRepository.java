package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.AiUsageStatistic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AiUsageStatisticRepository extends JpaRepository<AiUsageStatistic, Long> {

    @Query("select coalesce(sum(a.totalTokens), 0) from AiUsageStatistic a where a.user.id = :userId")
    long sumTotalTokensByUserId(Long userId);

    void deleteByUserId(Long userId);
}


