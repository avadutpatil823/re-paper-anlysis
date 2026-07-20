package com.localpaperanalyzer.api.dto;

import java.time.Instant;

public final class PaperDtos {

    private PaperDtos() {
    }

    public record PaperResponse(
        Long id,
        String title,
        String originalFilename,
        long fileSizeBytes,
        int pageCount,
        String processingStatus,
        Instant uploadedAt
    ) {
    }
}

