package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.PaperChunk;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaperChunkRepository extends JpaRepository<PaperChunk, Long> {

    List<PaperChunk> findByPaperIdOrderByChunkIndexAsc(Long paperId);

    List<PaperChunk> findByPaperUserIdOrderByPaperUploadedAtDescChunkIndexAsc(Long userId);

    void deleteByPaperId(Long paperId);

    void deleteByPaperUserId(Long userId);
}

