package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.PaperMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaperMetadataRepository extends JpaRepository<PaperMetadata, Long> {

    Optional<PaperMetadata> findByPaperId(Long paperId);

    void deleteByPaperUserId(Long userId);
}


