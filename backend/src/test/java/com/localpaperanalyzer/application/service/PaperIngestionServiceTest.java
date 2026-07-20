package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.domain.entity.Paper;
import com.localpaperanalyzer.domain.entity.User;
import com.localpaperanalyzer.domain.enumtype.ProcessingStatus;
import com.localpaperanalyzer.domain.exception.DuplicateResourceException;
import com.localpaperanalyzer.infrastructure.config.AppProperties;
import com.localpaperanalyzer.infrastructure.persistence.PaperChunkRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperMetadataRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperRepository;
import com.localpaperanalyzer.infrastructure.persistence.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaperIngestionServiceTest {

    @TempDir
    private Path tempDir;

    @Mock
    private AppProperties appProperties;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PaperRepository paperRepository;

    @Mock
    private PaperChunkRepository paperChunkRepository;

    @Mock
    private PaperMetadataRepository paperMetadataRepository;

    @Mock
    private PdfTextExtractor pdfTextExtractor;

    @Mock
    private TextChunker textChunker;

    @Mock
    private GroqClient groqClient;

    @InjectMocks
    private PaperIngestionService service;

    @BeforeEach
    void setUpProperties() {
        lenient().when(appProperties.storage()).thenReturn(new AppProperties.Storage(tempDir.toString(), tempDir.toString()));
        lenient().when(appProperties.chroma()).thenReturn(new AppProperties.Chroma("http://localhost:8000", "research_paper_chunks_local"));
        lenient().when(appProperties.groq()).thenReturn(new AppProperties.Groq("gsk_test_key", "https://api.groq.com/openai/v1", "llama-3.3-70b-versatile"));
    }

    @Test
    void uploadRejectsNonPdfSignature() {
        MockMultipartFile file = new MockMultipartFile("file", "paper.pdf", "application/pdf", "not-pdf".getBytes());

        assertThatThrownBy(() -> service.upload(1L, file))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("valid PDF");

        verify(userRepository, never()).findById(anyLong());
    }

    @Test
    void uploadRejectsDuplicatePdfHash() {
        MockMultipartFile file = pdfFile();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user()));
        when(paperRepository.existsByUserIdAndSha256Hash(anyLong(), any())).thenReturn(true);

        assertThatThrownBy(() -> service.upload(1L, file))
            .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void uploadStoresExtractsChunksAndMarksPaperReady() {
        MockMultipartFile file = pdfFile();
        User user = user();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(paperRepository.existsByUserIdAndSha256Hash(anyLong(), any())).thenReturn(false);
        when(paperRepository.save(any(Paper.class))).thenAnswer(invocation -> {
            Paper paper = invocation.getArgument(0);
            if (paper.getId() == null) {
                paper.setId(99L);
            }
            return paper;
        });
        when(pdfTextExtractor.extract(any())).thenReturn(new PdfTextExtractor.ExtractedPdf(
            1,
            List.of(new PdfTextExtractor.PageText(1, "Abstract This paper studies local AI systems. Introduction content."))
        ));
        when(textChunker.chunk(any())).thenReturn(List.of(new TextChunker.ChunkDraft(0, 1, "Abstract", "chunk text", 2)));
        when(paperChunkRepository.saveAll(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.upload(1L, file);

        assertThat(response.id()).isEqualTo(99L);
        assertThat(response.processingStatus()).isEqualTo(ProcessingStatus.READY.name());
        assertThat(response.pageCount()).isEqualTo(1);
        verify(paperMetadataRepository).save(any());
        verify(paperChunkRepository).saveAll(any());
    }

    private MockMultipartFile pdfFile() {
        return new MockMultipartFile("file", "test-paper.pdf", "application/pdf", "%PDF-1.7\nbody".getBytes());
    }

    private User user() {
        User user = new User();
        user.setId(1L);
        user.setFullName("Test User");
        user.setEmail("test@example.com");
        return user;
    }
}
