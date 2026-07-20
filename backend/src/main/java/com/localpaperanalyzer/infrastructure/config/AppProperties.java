package com.localpaperanalyzer.infrastructure.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(
    Jwt jwt,
    Storage storage,
    Chroma chroma,
    Groq groq
) {
    public record Jwt(@NotBlank String secret, @Positive long expirationMs) {
    }

    public record Storage(@NotBlank String papersDir, @NotBlank String exportsDir) {
    }

    public record Chroma(@NotBlank String baseUrl, @NotBlank String collectionName) {
    }

    public record Groq(@NotBlank String apiKey, @NotBlank String baseUrl, @NotBlank String model) {
    }
}
