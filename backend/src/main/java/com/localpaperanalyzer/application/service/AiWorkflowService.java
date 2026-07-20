package com.localpaperanalyzer.application.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import java.time.Instant;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.localpaperanalyzer.api.dto.AiDtos.AnalysisResponse;
import com.localpaperanalyzer.api.dto.AiDtos.ChatResponse;
import com.localpaperanalyzer.api.dto.AiDtos.CitationResponse;
import com.localpaperanalyzer.api.dto.AiDtos.CompareResponse;
import com.localpaperanalyzer.api.dto.AiDtos.LiteratureReviewResponse;
import com.localpaperanalyzer.api.dto.AiDtos.SemanticSearchResult;
import com.localpaperanalyzer.domain.entity.AnalysisHistory;
import com.localpaperanalyzer.domain.entity.ChatHistory;
import com.localpaperanalyzer.domain.entity.Citation;
import com.localpaperanalyzer.domain.entity.Paper;
import com.localpaperanalyzer.domain.entity.PaperChunk;
import com.localpaperanalyzer.domain.exception.ResourceNotFoundException;
import com.localpaperanalyzer.infrastructure.persistence.AnalysisHistoryRepository;
import com.localpaperanalyzer.infrastructure.persistence.ChatHistoryRepository;
import com.localpaperanalyzer.infrastructure.persistence.CitationRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperChunkRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AiWorkflowService {

    private static final List<String> ANALYSIS_KEYS = List.of(
        "executiveSummary", "detailedSummary", "objectives", "methodology", "datasetUsed", "algorithms",
        "experimentalSetup", "results", "performanceMetrics", "advantages", "limitations", "researchGap",
        "futureWork", "novelContributions", "keywords", "conclusion"
    );

    private final PaperRepository paperRepository;
    private final PaperChunkRepository paperChunkRepository;
    private final AnalysisHistoryRepository analysisHistoryRepository;
    private final ChatHistoryRepository chatHistoryRepository;
    private final CitationRepository citationRepository;
    private final GroqClient groqClient;
    private final AiUsageService aiUsageService;
    private final ObjectMapper objectMapper;

    @Transactional
    public AnalysisResponse analyze(Long userId, Long paperId) {
        Paper paper = paper(userId, paperId);
        List<PaperChunk> chunks = chunks(paperId);
        String context = context(chunks, 35000);
        String prompt = """
            You are an expert peer-reviewer and academic AI researcher. Perform an in-depth, thorough, and highly detailed analysis of this research paper.
            Return only valid JSON, with no markdown fences and no extra prose outside the JSON object.
            
            Use these exact keys:
            executiveSummary, detailedSummary, objectives, methodology, datasetUsed, algorithms,
            experimentalSetup, results, performanceMetrics, advantages, limitations, researchGap,
            futureWork, novelContributions, keywords, conclusion.

            CRITICAL REQUIREMENTS FOR MAXIMUM DETAIL:
            1. Provide extensive, source-grounded content for EVERY single parameter. Do NOT give brief one-liner answers.
            2. For 'executiveSummary' and 'detailedSummary': Write comprehensive, multi-paragraph evaluations explaining the background, core problem, core methodology, and main takeaways.
            3. For 'objectives', 'methodology', 'algorithms', 'experimentalSetup', 'results', 'advantages', 'limitations', 'researchGap', 'futureWork', and 'novelContributions': Provide 4 to 8 detailed, bullet-point strings (or itemized lines) with thorough technical explanations.
            4. For 'performanceMetrics': Extract exact numerical values, percentages, F1-scores, accuracy, parameters, latency, or baseline comparison metrics mentioned in the paper text.
            5. For 'datasetUsed': Detail dataset name, size, sample count, classes, domains, preprocessing steps, and split ratios if available.
            6. If a specific parameter is missing from the source text, state clearly: "Not specified in the paper."

            Paper title: %s
            Source text:
            %s
            """.formatted(paper.getTitle(), context);
        GroqClient.GeneratedText generated = generate(prompt);
        Map<String, String> sections = parseSections(generated.text());

        AnalysisHistory entity = new AnalysisHistory();
        entity.setPaper(paper);
        entity.setUser(paper.getUser());
        entity.setAnalysisType("FULL");
        entity.setExecutiveSummary(sections.get("executiveSummary"));
        entity.setDetailedSummary(sections.get("detailedSummary"));
        entity.setObjectives(sections.get("objectives"));
        entity.setMethodology(sections.get("methodology"));
        entity.setDatasetUsed(sections.get("datasetUsed"));
        entity.setAlgorithms(sections.get("algorithms"));
        entity.setExperimentalSetup(sections.get("experimentalSetup"));
        entity.setResults(sections.get("results"));
        entity.setPerformanceMetrics(sections.get("performanceMetrics"));
        entity.setAdvantages(sections.get("advantages"));
        entity.setLimitations(sections.get("limitations"));
        entity.setResearchGap(sections.get("researchGap"));
        entity.setFutureWork(sections.get("futureWork"));
        entity.setNovelContributions(sections.get("novelContributions"));
        entity.setKeywords(sections.get("keywords"));
        entity.setConclusion(sections.get("conclusion"));
        entity.setRawResponseJson(toJson(sections));
        entity.setModelName(generated.modelName());
        entity.setPromptTokens(generated.promptTokens());
        entity.setCompletionTokens(generated.completionTokens());
        entity = analysisHistoryRepository.save(entity);
        aiUsageService.record(paper.getUser(), paper, "ANALYSIS", generated.modelName(), generated.promptTokens(), generated.completionTokens());
        return new AnalysisResponse(entity.getId(), paper.getId(), sections, entity.getModelName(), entity.getCreatedAt());
    }

    @Transactional
    public ChatResponse chat(Long userId, Long paperId, String question) {
        Paper paper = paper(userId, paperId);
        List<PaperChunk> retrieved = retrieve(userId, paperId, question, 4);
        String prompt = """
            Answer the question using only the source excerpts. If the excerpts do not support an answer, say so.
            Include concise academic wording.

            Paper: %s
            Question: %s
            Excerpts:
            %s
            """.formatted(paper.getTitle(), question, context(retrieved, 9000));
        GroqClient.GeneratedText generated = generate(prompt);
        PaperChunk source = retrieved.isEmpty() ? null : retrieved.getFirst();

        ChatHistory entity = new ChatHistory();
        entity.setPaper(paper);
        entity.setUser(paper.getUser());
        entity.setQuestion(question);
        entity.setAnswer(generated.text());
        entity.setPageNumber(source == null ? null : source.getPageNumber());
        entity.setSourceParagraph(source == null ? null : excerpt(source.getContent(), 900));
        entity.setConfidenceScore(confidence(retrieved));
        entity.setCitation(source == null ? null : paper.getTitle() + ", p. " + source.getPageNumber());
        entity.setRetrievedChunkIds(toJson(retrieved.stream().map(PaperChunk::getId).toList()));
        entity.setModelName(generated.modelName());
        entity.setPromptTokens(generated.promptTokens());
        entity.setCompletionTokens(generated.completionTokens());
        entity = chatHistoryRepository.save(entity);
        aiUsageService.record(paper.getUser(), paper, "CHAT", generated.modelName(), generated.promptTokens(), generated.completionTokens());
        return new ChatResponse(entity.getId(), paperId, entity.getAnswer(), entity.getPageNumber(), entity.getSourceParagraph(), entity.getConfidenceScore(), entity.getCitation(), retrieved.stream().map(PaperChunk::getId).toList(), entity.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<SemanticSearchResult> search(Long userId, String query) {
        List<PaperChunk> chunks = retrieve(userId, null, query, 10);
        return chunks.stream()
            .map(chunk -> new SemanticSearchResult(
                chunk.getPaper().getId(),
                chunk.getId(),
                chunk.getPaper().getTitle(),
                chunk.getPageNumber(),
                excerpt(chunk.getContent(), 420),
                lexicalScore(chunk.getContent(), query)
            ))
            .toList();
    }

    @Transactional
    public CompareResponse compare(Long userId, List<Long> paperIds) {
        List<Paper> papers = paperIds.stream().map(id -> paper(userId, id)).toList();
        StringBuilder source = new StringBuilder();
        for (Paper paper : papers) {
            source.append("\n\n## ").append(paper.getTitle()).append("\n").append(context(chunks(paper.getId()), 5000));
        }
        GroqClient.GeneratedText generated = generate("""
            Create a concise markdown comparison table across objectives, methodology, algorithms, dataset,
            results, advantages, limitations, and research gaps. Use only the source text.
            %s
            """.formatted(source));
        aiUsageService.record(papers.getFirst().getUser(), papers.getFirst(), "COMPARISON", generated.modelName(), generated.promptTokens(), generated.completionTokens());
        return new CompareResponse(generated.text());
    }

    @Transactional
    public LiteratureReviewResponse literatureReview(Long userId, List<Long> paperIds) {
        List<Paper> papers = paperIds.stream().map(id -> paper(userId, id)).toList();
        StringBuilder source = new StringBuilder();
        for (Paper paper : papers) {
            source.append("\n\n## ").append(paper.getTitle()).append("\n").append(context(chunks(paper.getId()), 5000));
        }
        GroqClient.GeneratedText generated = generate("""
            Write a structured literature review in markdown using these sections:
            Introduction, Related Work, Comparison, Research Gap, Future Scope, References.
            Use only the provided paper excerpts and cite paper titles inline.
            %s
            """.formatted(source));
        aiUsageService.record(papers.getFirst().getUser(), papers.getFirst(), "LITERATURE_REVIEW", generated.modelName(), generated.promptTokens(), generated.completionTokens());
        return new LiteratureReviewResponse(generated.text());
    }

    @Transactional
    public CitationResponse cite(Long userId, Long paperId, String style) {
        Paper paper = paper(userId, paperId);
        String prompt = """
            Generate a %s citation for this research paper from the available metadata and extracted text.
            If metadata is missing, use the title and filename. Return only the citation text.
            Title: %s
            Filename: %s
            First page text: %s
            """.formatted(style, paper.getTitle(), paper.getOriginalFilename(), context(chunks(paperId), 2500));
        GroqClient.GeneratedText generated = generate(prompt);
        Citation citation = new Citation();
        citation.setPaper(paper);
        citation.setUser(paper.getUser());
        citation.setCitationStyle(style);
        citation.setCitationText(generated.text());
        citation.setBibtexKey(paper.getTitle().replaceAll("[^A-Za-z0-9]+", "").toLowerCase());
        citation = citationRepository.save(citation);
        aiUsageService.record(paper.getUser(), paper, "CITATION", generated.modelName(), generated.promptTokens(), generated.completionTokens());
        return new CitationResponse(citation.getId(), paperId, style, citation.getCitationText(), citation.getCreatedAt());
    }

    public CitationResponse convertCitation(String rawCitationText, String style) {
        String prompt = """
            Convert the following academic citation or reference string into standard %s format.
            Return ONLY the converted citation text without markdown code blocks, quotes, or extra prose.

            Input Citation:
            %s
            """.formatted(style, rawCitationText);
        GroqClient.GeneratedText generated = generate(prompt);
        return new CitationResponse(null, null, style, generated.text(), Instant.now());
    }

    private Paper paper(Long userId, Long paperId) {
        return paperRepository.findByIdAndUserId(paperId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Paper not found"));
    }

    private GroqClient.GeneratedText generate(String prompt) {
        return groqClient.generate(prompt);
    }

    private List<PaperChunk> chunks(Long paperId) {
        List<PaperChunk> chunks = paperChunkRepository.findByPaperIdOrderByChunkIndexAsc(paperId);
        if (chunks.isEmpty()) {
            throw new ResourceNotFoundException("Paper chunks not found. Upload and process a PDF first.");
        }
        return chunks;
    }

    private List<PaperChunk> retrieve(Long userId, Long paperId, String query, int limit) {
        List<PaperChunk> candidates = paperId == null
            ? paperChunkRepository.findByPaperUserIdOrderByPaperUploadedAtDescChunkIndexAsc(userId)
            : paperChunkRepository.findByPaperIdOrderByChunkIndexAsc(paperId);
        return candidates.stream()
            .filter(chunk -> paperId == null || chunk.getPaper().getUser().getId().equals(userId))
            .sorted(Comparator.comparingDouble((PaperChunk chunk) -> lexicalScore(chunk.getContent(), query)).reversed())
            .limit(limit)
            .toList();
    }

    Map<String, String> parseSections(String text) {
        String json = extractJson(text);
        try {
            JsonNode parsed = objectMapper.readTree(json);
            if (parsed.isTextual()) {
                parsed = objectMapper.readTree(extractJson(parsed.asText()));
            }
            Map<String, String> sections = new LinkedHashMap<>();
            JsonNode root = parsed;
            ANALYSIS_KEYS.forEach(key -> sections.put(key, sectionText(root.path(key))));
            return sections;
        } catch (JsonProcessingException ex) {
            Map<String, String> fallback = new LinkedHashMap<>();
            ANALYSIS_KEYS.forEach(key -> fallback.put(key, ""));
            fallback.put("detailedSummary", text);
            return fallback;
        }
    }

    private String extractJson(String text) {
        if (text == null) {
            return "{}";
        }
        String cleaned = text
            .replaceFirst("(?is)^\\s*```json\\s*", "")
            .replaceFirst("(?is)^\\s*```\\s*", "")
            .replaceFirst("(?is)```\\s*$", "")
            .trim();
        int start = cleaned.indexOf('{');
        int end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            return cleaned.substring(start, end + 1);
        }
        return cleaned;
    }

    private String sectionText(JsonNode node) {
        if (node == null || node.isMissingNode() || node.isNull()) {
            return "";
        }
        if (node.isTextual()) {
            return node.asText().trim();
        }
        if (node.isArray()) {
            StringBuilder builder = new StringBuilder();
            node.forEach(item -> {
                String value = sectionText(item);
                if (!value.isBlank()) {
                    if (!builder.isEmpty()) {
                        builder.append('\n');
                    }
                    builder.append("- ").append(value);
                }
            });
            return builder.toString();
        }
        if (node.isObject()) {
            StringBuilder builder = new StringBuilder();
            node.fields().forEachRemaining(entry -> {
                String value = sectionText(entry.getValue());
                if (!value.isBlank()) {
                    if (!builder.isEmpty()) {
                        builder.append('\n');
                    }
                    builder.append(label(entry.getKey())).append(": ").append(value);
                }
            });
            return builder.toString();
        }
        return node.asText("").trim();
    }

    private String label(String key) {
        String spaced = key.replaceAll("([a-z])([A-Z])", "$1 $2").replace('_', ' ');
        return Character.toUpperCase(spaced.charAt(0)) + spaced.substring(1);
    }

    private String context(List<PaperChunk> chunks, int maxChars) {
        StringBuilder builder = new StringBuilder();
        for (PaperChunk chunk : chunks) {
            if (builder.length() >= maxChars) {
                break;
            }
            builder.append("\n[chunk ").append(chunk.getId()).append(", page ").append(chunk.getPageNumber()).append("]\n")
                .append(excerpt(chunk.getContent(), Math.min(1800, maxChars - builder.length())));
        }
        return builder.toString();
    }

    private String excerpt(String text, int maxChars) {
        if (text == null || text.length() <= maxChars) {
            return text;
        }
        return text.substring(0, maxChars).trim() + "...";
    }

    private BigDecimal confidence(List<PaperChunk> retrieved) {
        double value = Math.min(0.92, 0.45 + (retrieved.size() * 0.12));
        return BigDecimal.valueOf(value).setScale(4, RoundingMode.HALF_UP);
    }

    private double lexicalScore(String content, String query) {
        String lower = content.toLowerCase();
        long matches = List.of(query.toLowerCase().split("\\s+")).stream()
            .filter(term -> term.length() > 2)
            .filter(lower::contains)
            .count();
        return matches / Math.max(1.0, query.split("\\s+").length);
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Could not serialize JSON", ex);
        }
    }
}


