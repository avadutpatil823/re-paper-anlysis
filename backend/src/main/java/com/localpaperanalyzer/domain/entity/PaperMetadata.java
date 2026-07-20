package com.localpaperanalyzer.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "paper_metadata")
public class PaperMetadata {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paper_id", nullable = false, unique = true)
    private Paper paper;

    @Column(columnDefinition = "TEXT")
    private String authors;

    @Column(name = "abstract_text", columnDefinition = "LONGTEXT")
    private String abstractText;

    @Column(length = 255)
    private String journal;

    @Column(name = "conference_name", length = 255)
    private String conferenceName;

    @Column(name = "publication_year")
    private Integer publicationYear;

    @Column(length = 255)
    private String doi;

    @Column(name = "arxiv_id", length = 120)
    private String arxivId;

    @Column(length = 255)
    private String publisher;

    @Column(columnDefinition = "TEXT")
    private String keywords;

    @Column(name = "references_text", columnDefinition = "LONGTEXT")
    private String referencesText;

    @Column(name = "extracted_metadata_json", columnDefinition = "JSON")
    private String extractedMetadataJson;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

