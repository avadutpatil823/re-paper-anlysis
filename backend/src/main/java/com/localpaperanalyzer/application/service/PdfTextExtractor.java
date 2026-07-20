package com.localpaperanalyzer.application.service;

import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PdfTextExtractor {

    public ExtractedPdf extract(Path pdfPath) {
        try (PDDocument document = Loader.loadPDF(pdfPath.toFile())) {
            PDFTextStripper stripper = new PDFTextStripper();
            List<PageText> pages = new ArrayList<>();
            for (int page = 1; page <= document.getNumberOfPages(); page++) {
                stripper.setStartPage(page);
                stripper.setEndPage(page);
                String text = stripper.getText(document).trim();
                if (!text.isBlank()) {
                    pages.add(new PageText(page, text));
                }
            }
            return new ExtractedPdf(document.getNumberOfPages(), pages);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not extract text from PDF", ex);
        }
    }

    public record ExtractedPdf(int pageCount, List<PageText> pages) {
    }

    public record PageText(int pageNumber, String text) {
    }
}
