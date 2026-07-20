package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.Paper;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaperRepository extends JpaRepository<Paper, Long> {

    long countByUserId(Long userId);

    List<Paper> findByUserIdOrderByUploadedAtDesc(Long userId, Pageable pageable);

    List<Paper> findByUserId(Long userId);

    Optional<Paper> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndSha256Hash(Long userId, String sha256Hash);

    void deleteByUserId(Long userId);
}
