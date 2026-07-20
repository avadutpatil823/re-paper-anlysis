package com.localpaperanalyzer.application.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.localpaperanalyzer.infrastructure.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class GroqClient {

    private final AppProperties appProperties;
    private final RestClient.Builder restClientBuilder;

    public boolean isConfigured() {
        AppProperties.Groq groq = appProperties.groq();
        return groq != null
            && groq.apiKey() != null
            && !groq.apiKey().isBlank()
            && !"change_me".equals(groq.apiKey());
    }

    public GeneratedText generate(String prompt) {
        ensureConfigured();
        JsonNode response = restClientBuilder
            .baseUrl(appProperties.groq().baseUrl())
            .build()
            .post()
            .uri("/chat/completions")
            .header(HttpHeaders.AUTHORIZATION, "Bearer " + appProperties.groq().apiKey())
            .body(Map.of(
                "model", appProperties.groq().model(),
                "messages", List.of(Map.of("role", "user", "content", prompt))
            ))
            .retrieve()
            .body(JsonNode.class);

        String text = response.path("choices").path(0).path("message").path("content").asText();
        int promptTokens = response.path("usage").path("prompt_tokens").asInt(estimateTokens(prompt));
        int completionTokens = response.path("usage").path("completion_tokens").asInt(estimateTokens(text));
        return new GeneratedText(text, promptTokens, completionTokens, appProperties.groq().model());
    }

    private int estimateTokens(String text) {
        if (text == null || text.isBlank()) {
            return 0;
        }
        return Math.max(1, text.length() / 4);
    }

    private void ensureConfigured() {
        if (!isConfigured()) {
            throw new IllegalStateException("Groq API key is not configured");
        }
    }

    public record GeneratedText(String text, int promptTokens, int completionTokens, String modelName) {
    }
}
