package com.localpaperanalyzer.application.service;

import dev.langchain4j.data.segment.TextSegment;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class TextChunker {

    private static final int TARGET_WORDS = 900;
    private static final int OVERLAP_WORDS = 140;

    public List<ChunkDraft> chunk(List<PdfTextExtractor.PageText> pages) {
        List<ChunkDraft> chunks = new ArrayList<>();
        int chunkIndex = 0;
        for (PdfTextExtractor.PageText page : pages) {
            List<String> words = Arrays.stream(page.text().split("\\s+"))
                .filter(word -> !word.isBlank())
                .toList();
            if (words.isEmpty()) {
                continue;
            }
            for (int start = 0; start < words.size(); start += TARGET_WORDS - OVERLAP_WORDS) {
                int end = Math.min(start + TARGET_WORDS, words.size());
                String content = String.join(" ", words.subList(start, end)).trim();
                if (!content.isBlank()) {
                    TextSegment segment = TextSegment.from(content);
                    chunks.add(new ChunkDraft(chunkIndex++, page.pageNumber(), detectSectionTitle(segment.text()), segment.text(), end - start));
                }
                if (end == words.size()) {
                    break;
                }
            }
        }
        return chunks;
    }

    private String detectSectionTitle(String content) {
        String firstLine = content.lines().findFirst().orElse("").trim();
        if (firstLine.length() <= 80 && firstLine.matches("(?i)^\\d*\\.?\\s*(abstract|introduction|method|methodology|results|discussion|conclusion|references).*")) {
            return firstLine;
        }
        return null;
    }

    public record ChunkDraft(int index, int pageNumber, String sectionTitle, String content, int tokenCount) {
    }
}
