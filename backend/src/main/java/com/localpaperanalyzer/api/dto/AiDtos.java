package com.localpaperanalyzer.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AiDtos {

    private AiDtos() {
    }

    public record AnalysisRequest(@NotNull Long paperId) {
    }

    public record AnalysisResponse(
        Long id,
        Long paperId,
        Map<String, String> sections,
        String modelName,
        Instant createdAt
    ) {
    }

    public record ChatRequest(@NotNull Long paperId, @NotBlank String question) {
    }

    public record ChatResponse(
        Long id,
        Long paperId,
        String answer,
        Integer pageNumber,
        String sourceParagraph,
        BigDecimal confidenceScore,
        String citation,
        List<Long> retrievedChunkIds,
        Instant createdAt
    ) {
    }

    public record SemanticSearchRequest(@NotBlank String query) {
    }

    public record SemanticSearchResult(
        Long paperId,
        Long chunkId,
        String title,
        int pageNumber,
        String preview,
        double score
    ) {
    }

    public record CompareRequest(@NotEmpty List<Long> paperIds) {
    }

    public record CompareResponse(String comparisonMarkdown) {
    }

    public record LiteratureReviewRequest(@NotEmpty List<Long> paperIds) {
    }

    public record LiteratureReviewResponse(String reviewMarkdown) {
    }

    public record CitationRequest(Long paperId, @NotBlank String style, String rawCitationText) {
    }

    public record CitationResponse(Long id, Long paperId, String style, String citationText, Instant createdAt) {
    }
}
