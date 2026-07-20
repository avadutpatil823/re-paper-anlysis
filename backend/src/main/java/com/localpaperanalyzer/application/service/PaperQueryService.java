package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.api.dto.PaperDtos.PaperResponse;
import com.localpaperanalyzer.infrastructure.persistence.PaperRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaperQueryService {

    private final PaperRepository paperRepository;

    @Transactional(readOnly = true)
    public List<PaperResponse> recentPapers(Long userId) {
        return paperRepository.findByUserIdOrderByUploadedAtDesc(userId, PageRequest.of(0, 20))
            .stream()
            .map(paper -> new PaperResponse(
                paper.getId(),
                paper.getTitle(),
                paper.getOriginalFilename(),
                paper.getFileSizeBytes(),
                paper.getPageCount(),
                paper.getProcessingStatus().name(),
                paper.getUploadedAt()
            ))
            .toList();
    }
}

