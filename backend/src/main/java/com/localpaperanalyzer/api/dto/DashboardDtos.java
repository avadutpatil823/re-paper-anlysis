package com.localpaperanalyzer.api.dto;

import java.time.Instant;
import java.util.List;

public final class DashboardDtos {

    private DashboardDtos() {
    }

    public record DashboardSummaryResponse(
        long totalUploadedPapers,
        long favoritePapers,
        long analysisHistoryCount,
        long totalAiTokens,
        List<RecentPaperResponse> recentUploads
    ) {
    }

    public record RecentPaperResponse(
        Long id,
        String title,
        String originalFilename,
        String processingStatus,
        Instant uploadedAt
    ) {
    }
}

