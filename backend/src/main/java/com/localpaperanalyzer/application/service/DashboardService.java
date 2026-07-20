package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.api.dto.DashboardDtos.DashboardSummaryResponse;
import com.localpaperanalyzer.api.dto.DashboardDtos.RecentPaperResponse;
import com.localpaperanalyzer.infrastructure.persistence.AiUsageStatisticRepository;
import com.localpaperanalyzer.infrastructure.persistence.AnalysisHistoryRepository;
import com.localpaperanalyzer.infrastructure.persistence.FavoritePaperRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final PaperRepository paperRepository;
    private final FavoritePaperRepository favoritePaperRepository;
    private final AnalysisHistoryRepository analysisHistoryRepository;
    private final AiUsageStatisticRepository aiUsageStatisticRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse summary(Long userId) {
        var recent = paperRepository.findByUserIdOrderByUploadedAtDesc(userId, PageRequest.of(0, 5))
            .stream()
            .map(paper -> new RecentPaperResponse(
                paper.getId(),
                paper.getTitle(),
                paper.getOriginalFilename(),
                paper.getProcessingStatus().name(),
                paper.getUploadedAt()
            ))
            .toList();

        return new DashboardSummaryResponse(
            paperRepository.countByUserId(userId),
            favoritePaperRepository.countByUserId(userId),
            analysisHistoryRepository.countByUserId(userId),
            aiUsageStatisticRepository.sumTotalTokensByUserId(userId),
            recent
        );
    }
}

