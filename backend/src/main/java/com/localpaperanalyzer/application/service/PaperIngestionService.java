package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.api.dto.PaperDtos.PaperResponse;
import com.localpaperanalyzer.domain.entity.Paper;
import com.localpaperanalyzer.domain.entity.PaperChunk;
import com.localpaperanalyzer.domain.entity.PaperMetadata;
import com.localpaperanalyzer.domain.entity.User;
import com.localpaperanalyzer.domain.enumtype.ProcessingStatus;
import com.localpaperanalyzer.domain.exception.DuplicateResourceException;
import com.localpaperanalyzer.domain.exception.ResourceNotFoundException;
import com.localpaperanalyzer.infrastructure.config.AppProperties;
import com.localpaperanalyzer.infrastructure.persistence.PaperChunkRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperMetadataRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperRepository;
import com.localpaperanalyzer.infrastructure.persistence.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaperIngestionService {

    private final AppProperties appProperties;
    private final UserRepository userRepository;
    private final PaperRepository paperRepository;
    private final PaperChunkRepository paperChunkRepository;
    private final PaperMetadataRepository paperMetadataRepository;
    private final PdfTextExtractor pdfTextExtractor;
    private final TextChunker textChunker;
    private final GroqClient groqClient;

    @Transactional
    public PaperResponse upload(Long userId, MultipartFile file) {
        validatePdf(file);
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String sha256 = sha256(file);
        if (paperRepository.existsByUserIdAndSha256Hash(userId, sha256)) {
            throw new DuplicateResourceException("This PDF has already been uploaded");
        }

        Path storedPath = store(file);
        Paper paper = new Paper();
        paper.setUser(user);
        paper.setTitle(titleFromFilename(file.getOriginalFilename()));
        paper.setOriginalFilename(file.getOriginalFilename());
        paper.setStoredFilename(storedPath.getFileName().toString());
        paper.setStoragePath(storedPath.toString());
        paper.setContentType(file.getContentType() == null ? "application/pdf" : file.getContentType());
        paper.setFileSizeBytes(file.getSize());
        paper.setSha256Hash(sha256);
        paper.setProcessingStatus(ProcessingStatus.EXTRACTING_TEXT);
        paper.setChromaCollection(appProperties.chroma().collectionName());
        paper = paperRepository.save(paper);

        try {
            PdfTextExtractor.ExtractedPdf extracted = pdfTextExtractor.extract(storedPath);
            paper.setPageCount(extracted.pageCount());
            paper.setProcessingStatus(ProcessingStatus.INDEXING);
            paperRepository.save(paper);
            paperMetadataRepository.save(metadataFromExtraction(paper, extracted));

            Paper savedPaper = paper;
            List<PaperChunk> chunks = textChunker.chunk(extracted.pages()).stream()
                .map(draft -> toChunk(savedPaper, draft))
                .toList();
            chunks = paperChunkRepository.saveAll(chunks);

            paper.setProcessingStatus(ProcessingStatus.READY);
            paper.setProcessedAt(Instant.now());
            return toResponse(paperRepository.save(paper));
        } catch (RuntimeException ex) {
            log.error("Paper upload processing failed for userId={}, filename={}", userId, file.getOriginalFilename(), ex);
            paper.setProcessingStatus(ProcessingStatus.FAILED);
            paperRepository.save(paper);
            throw ex;
        }
    }

    private PaperChunk toChunk(Paper paper, TextChunker.ChunkDraft draft) {
        PaperChunk chunk = new PaperChunk();
        chunk.setPaper(paper);
        chunk.setChunkIndex(draft.index());
        chunk.setPageNumber(draft.pageNumber());
        chunk.setSectionTitle(draft.sectionTitle());
        chunk.setContent(draft.content());
        chunk.setTokenCount(draft.tokenCount());
        chunk.setChromaDocumentId("paper-" + paper.getId() + "-chunk-" + draft.index());
        chunk.setEmbeddingModel("lexical");
        return chunk;
    }

    private Path store(MultipartFile file) {
        try {
            Path directory = Path.of(appProperties.storage().papersDir()).toAbsolutePath().normalize();
            Files.createDirectories(directory);
            String storedFilename = UUID.randomUUID() + ".pdf";
            Path target = directory.resolve(storedFilename);
            file.transferTo(target);
            return target;
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store uploaded PDF", ex);
        }
    }

    private String sha256(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(inputStream.readAllBytes()));
        } catch (IOException | NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Could not hash uploaded PDF", ex);
        }
    }

    private void validatePdf(MultipartFile file) {
        String filename = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        if (file.isEmpty() || !filename.endsWith(".pdf")) {
            throw new IllegalArgumentException("Only non-empty PDF files are accepted");
        }
        try (InputStream inputStream = file.getInputStream()) {
            byte[] signature = inputStream.readNBytes(4);
            String header = new String(signature);
            if (!"%PDF".equals(header)) {
                throw new IllegalArgumentException("Uploaded file is not a valid PDF");
            }
        } catch (IOException ex) {
            throw new IllegalArgumentException("Could not validate uploaded PDF", ex);
        }
    }

    private String titleFromFilename(String filename) {
        if (filename == null || filename.isBlank()) {
            return "Untitled paper";
        }
        return filename.replaceFirst("(?i)\\.pdf$", "").replace('_', ' ').replace('-', ' ').trim();
    }

    private PaperResponse toResponse(Paper paper) {
        return new PaperResponse(
            paper.getId(),
            paper.getTitle(),
            paper.getOriginalFilename(),
            paper.getFileSizeBytes(),
            paper.getPageCount(),
            paper.getProcessingStatus().name(),
            paper.getUploadedAt()
        );
    }

    private PaperMetadata metadataFromExtraction(Paper paper, PdfTextExtractor.ExtractedPdf extracted) {
        String firstPage = extracted.pages().isEmpty() ? "" : extracted.pages().getFirst().text();
        PaperMetadata metadata = new PaperMetadata();
        metadata.setPaper(paper);
        metadata.setAbstractText(extractAbstract(firstPage));
        metadata.setKeywords(extractKeywords(firstPage));
        metadata.setExtractedMetadataJson("""
            {"source":"pdfbox","metadataQuality":"basic","note":"Detailed bibliographic extraction is refined during AI analysis."}
            """.trim());
        return metadata;
    }

    private String extractAbstract(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        String normalized = text.replaceAll("\\s+", " ");
        java.util.regex.Matcher matcher = java.util.regex.Pattern
            .compile("(?i)abstract\\s*[:.-]?\\s*(.{100,1600}?)(keywords|index terms|introduction|1\\.?\\s+introduction)")
            .matcher(normalized);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return normalized.substring(0, Math.min(normalized.length(), 900)).trim();
    }

    private String extractKeywords(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        java.util.regex.Matcher matcher = java.util.regex.Pattern
            .compile("(?i)(keywords|index terms)\\s*[:.-]?\\s*(.{20,400}?)(introduction|1\\.?\\s+introduction)")
            .matcher(text.replaceAll("\\s+", " "));
        return matcher.find() ? matcher.group(2).trim() : null;
    }
}
