package com.localpaperanalyzer.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "analysis_history")
public class AnalysisHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paper_id", nullable = false)
    private Paper paper;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "analysis_type", nullable = false, length = 60)
    private String analysisType;

    @Column(name = "executive_summary", columnDefinition = "LONGTEXT")
    private String executiveSummary;

    @Column(name = "detailed_summary", columnDefinition = "LONGTEXT")
    private String detailedSummary;

    @Column(columnDefinition = "LONGTEXT")
    private String objectives;

    @Column(columnDefinition = "LONGTEXT")
    private String methodology;

    @Column(name = "dataset_used", columnDefinition = "LONGTEXT")
    private String datasetUsed;

    @Column(columnDefinition = "LONGTEXT")
    private String algorithms;

    @Column(name = "experimental_setup", columnDefinition = "LONGTEXT")
    private String experimentalSetup;

    @Column(columnDefinition = "LONGTEXT")
    private String results;

    @Column(name = "performance_metrics", columnDefinition = "LONGTEXT")
    private String performanceMetrics;

    @Column(columnDefinition = "LONGTEXT")
    private String advantages;

    @Column(columnDefinition = "LONGTEXT")
    private String limitations;

    @Column(name = "research_gap", columnDefinition = "LONGTEXT")
    private String researchGap;

    @Column(name = "future_work", columnDefinition = "LONGTEXT")
    private String futureWork;

    @Column(name = "novel_contributions", columnDefinition = "LONGTEXT")
    private String novelContributions;

    @Column(columnDefinition = "TEXT")
    private String keywords;

    @Column(columnDefinition = "LONGTEXT")
    private String conclusion;

    @Column(name = "raw_response_json", columnDefinition = "JSON")
    private String rawResponseJson;

    @Column(name = "model_name", length = 120)
    private String modelName;

    @Column(name = "prompt_tokens", nullable = false)
    private int promptTokens;

    @Column(name = "completion_tokens", nullable = false)
    private int completionTokens;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}

