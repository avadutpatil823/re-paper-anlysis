package com.localpaperanalyzer.api.controller;

import com.localpaperanalyzer.api.dto.PaperDtos.PaperResponse;
import com.localpaperanalyzer.application.service.PaperIngestionService;
import com.localpaperanalyzer.application.service.PaperQueryService;
import com.localpaperanalyzer.infrastructure.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/papers")
@RequiredArgsConstructor
public class PaperController {

    private final PaperQueryService paperQueryService;
    private final PaperIngestionService paperIngestionService;

    @GetMapping
    public List<PaperResponse> list(@AuthenticationPrincipal UserPrincipal principal) {
        return paperQueryService.recentPapers(principal.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaperResponse upload(@AuthenticationPrincipal UserPrincipal principal, @RequestParam("file") MultipartFile file) {
        return paperIngestionService.upload(principal.id(), file);
    }
}
