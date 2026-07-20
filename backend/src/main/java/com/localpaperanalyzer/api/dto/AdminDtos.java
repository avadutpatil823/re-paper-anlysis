package com.localpaperanalyzer.api.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public final class AdminDtos {

    private AdminDtos() {
    }

    public record AdminOverviewResponse(
        long totalUsers,
        long totalPapers,
        long activeUsers,
        long blockedUsers,
        List<AdminUserResponse> latestUsers,
        List<DailyUserActivityResponse> dailyUserActivity
    ) {
    }

    public record AdminUserResponse(
        Long id,
        String fullName,
        String email,
        Set<String> roles,
        long uploadedPapers,
        boolean enabled,
        boolean accountNonLocked,
        Instant lastLoginAt,
        Instant createdAt
    ) {
    }

    public record DailyUserActivityResponse(LocalDate day, long users) {
    }
}
