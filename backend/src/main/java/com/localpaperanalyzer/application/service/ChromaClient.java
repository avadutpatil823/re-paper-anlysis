package com.localpaperanalyzer.application.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.localpaperanalyzer.domain.entity.PaperChunk;
import com.localpaperanalyzer.infrastructure.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

@Component
@RequiredArgsConstructor
public class ChromaClient {

    private static final String TENANT = "default_tenant";
    private static final String DATABASE = "default_database";

    private final AppProperties appProperties;
    private final RestClient.Builder restClientBuilder;
    private final AtomicReference<String> collectionId = new AtomicReference<>();

    public void upsert(List<PaperChunk> chunks, List<List<Double>> embeddings) {
        if (chunks.isEmpty() || embeddings.isEmpty()) {
            return;
        }
        String id = ensureCollectionId();
        List<String> ids = chunks.stream().map(PaperChunk::getChromaDocumentId).toList();
        List<String> documents = chunks.stream().map(PaperChunk::getContent).toList();
        List<Map<String, Object>> metadatas = chunks.stream()
            .map(chunk -> Map.<String, Object>of(
                "paperId", chunk.getPaper().getId(),
                "userId", chunk.getPaper().getUser().getId(),
                "chunkId", chunk.getId(),
                "pageNumber", chunk.getPageNumber(),
                "chunkIndex", chunk.getChunkIndex(),
                "title", chunk.getPaper().getTitle()
            ))
            .toList();

        client().post()
            .uri(v2Path("/collections/" + id + "/upsert"))
            .body(Map.of("ids", ids, "embeddings", embeddings, "documents", documents, "metadatas", metadatas))
            .retrieve()
            .toBodilessEntity();
    }

    public List<Long> query(List<Double> embedding, Map<String, Object> where, int limit) {
        String id = ensureCollectionId();
        JsonNode response = client().post()
            .uri(v2Path("/collections/" + id + "/query"))
            .body(Map.of(
                "query_embeddings", List.of(embedding),
                "n_results", limit,
                "where", where,
                "include", List.of("metadatas", "distances")
            ))
            .retrieve()
            .body(JsonNode.class);

        return response.path("metadatas").path(0)
            .findValues("chunkId")
            .stream()
            .map(JsonNode::asLong)
            .toList();
    }

    private String ensureCollectionId() {
        String existing = collectionId.get();
        if (existing != null) {
            return existing;
        }
        JsonNode created = client().post()
            .uri(v2Path("/collections"))
            .body(Map.of(
                "name", appProperties.chroma().collectionName(),
                "get_or_create", true
            ))
            .retrieve()
            .body(JsonNode.class);
        String id = created.path("id").asText();
        if (id.isBlank()) {
            id = created.path("name").asText(appProperties.chroma().collectionName());
        }
        collectionId.compareAndSet(null, id);
        return collectionId.get();
    }

    private RestClient client() {
        return restClientBuilder.baseUrl(appProperties.chroma().baseUrl()).build();
    }

    private String v2Path(String path) {
        return "/api/v2/tenants/" + TENANT + "/databases/" + DATABASE + path;
    }
}
