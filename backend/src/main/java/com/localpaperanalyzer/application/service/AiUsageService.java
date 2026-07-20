package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.domain.entity.AiUsageStatistic;
import com.localpaperanalyzer.domain.entity.Paper;
import com.localpaperanalyzer.domain.entity.User;
import com.localpaperanalyzer.infrastructure.persistence.AiUsageStatisticRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AiUsageService {

    private final AiUsageStatisticRepository repository;

    public void record(User user, Paper paper, String operationType, String modelName, int promptTokens, int completionTokens) {
        AiUsageStatistic usage = new AiUsageStatistic();
        usage.setUser(user);
        usage.setPaper(paper);
        usage.setOperationType(operationType);
        usage.setModelName(modelName);
        usage.setPromptTokens(promptTokens);
        usage.setCompletionTokens(completionTokens);
        usage.setTotalTokens(promptTokens + completionTokens);
        repository.save(usage);
    }
}
