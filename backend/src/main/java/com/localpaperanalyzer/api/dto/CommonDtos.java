package com.localpaperanalyzer.api.dto;

import java.time.Instant;
import java.util.Map;

public final class CommonDtos {

    private CommonDtos() {
    }

    public record ApiErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> validationErrors
    ) {
    }

    public record MessageResponse(String message) {
    }
}

