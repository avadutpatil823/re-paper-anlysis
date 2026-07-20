package com.localpaperanalyzer.api.controller;

import com.localpaperanalyzer.api.dto.DashboardDtos.DashboardSummaryResponse;
import com.localpaperanalyzer.application.service.DashboardService;
import com.localpaperanalyzer.infrastructure.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public DashboardSummaryResponse summary(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.summary(principal.id());
    }
}

