package com.localpaperanalyzer.api.controller;

import com.localpaperanalyzer.api.dto.AiDtos.AnalysisRequest;
import com.localpaperanalyzer.api.dto.AiDtos.AnalysisResponse;
import com.localpaperanalyzer.api.dto.AiDtos.ChatRequest;
import com.localpaperanalyzer.api.dto.AiDtos.ChatResponse;
import com.localpaperanalyzer.api.dto.AiDtos.CitationRequest;
import com.localpaperanalyzer.api.dto.AiDtos.CitationResponse;
import com.localpaperanalyzer.api.dto.AiDtos.CompareRequest;
import com.localpaperanalyzer.api.dto.AiDtos.CompareResponse;
import com.localpaperanalyzer.api.dto.AiDtos.LiteratureReviewRequest;
import com.localpaperanalyzer.api.dto.AiDtos.LiteratureReviewResponse;
import com.localpaperanalyzer.api.dto.AiDtos.SemanticSearchRequest;
import com.localpaperanalyzer.api.dto.AiDtos.SemanticSearchResult;
import com.localpaperanalyzer.application.service.AiWorkflowService;
import com.localpaperanalyzer.infrastructure.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiWorkflowService aiWorkflowService;

    @PostMapping("/analysis")
    public AnalysisResponse analyze(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody AnalysisRequest request) {
        return aiWorkflowService.analyze(principal.id(), request.paperId());
    }

    @PostMapping("/chat")
    public ChatResponse chat(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody ChatRequest request) {
        return aiWorkflowService.chat(principal.id(), request.paperId(), request.question());
    }

    @PostMapping("/search")
    public List<SemanticSearchResult> search(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody SemanticSearchRequest request) {
        return aiWorkflowService.search(principal.id(), request.query());
    }

    @PostMapping("/compare")
    public CompareResponse compare(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody CompareRequest request) {
        return aiWorkflowService.compare(principal.id(), request.paperIds());
    }

    @PostMapping("/literature-review")
    public LiteratureReviewResponse literatureReview(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody LiteratureReviewRequest request) {
        return aiWorkflowService.literatureReview(principal.id(), request.paperIds());
    }

    @PostMapping("/citations")
    public CitationResponse cite(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody CitationRequest request) {
        if (request.rawCitationText() != null && !request.rawCitationText().isBlank()) {
            return aiWorkflowService.convertCitation(request.rawCitationText(), request.style());
        }
        return aiWorkflowService.cite(principal.id(), request.paperId(), request.style());
    }
}
