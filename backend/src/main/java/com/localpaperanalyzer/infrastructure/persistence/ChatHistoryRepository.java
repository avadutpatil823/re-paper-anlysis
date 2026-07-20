package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.ChatHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {

    List<ChatHistory> findByUserIdAndPaperIdOrderByCreatedAtAsc(Long userId, Long paperId);

    void deleteByUserId(Long userId);
}


