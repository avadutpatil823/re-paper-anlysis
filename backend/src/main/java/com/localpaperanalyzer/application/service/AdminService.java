package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.api.dto.AdminDtos.AdminOverviewResponse;
import com.localpaperanalyzer.api.dto.AdminDtos.AdminUserResponse;
import com.localpaperanalyzer.api.dto.AdminDtos.DailyUserActivityResponse;
import com.localpaperanalyzer.domain.entity.Role;
import com.localpaperanalyzer.domain.entity.User;
import com.localpaperanalyzer.domain.exception.ResourceNotFoundException;
import com.localpaperanalyzer.infrastructure.persistence.AiUsageStatisticRepository;
import com.localpaperanalyzer.infrastructure.persistence.AnalysisHistoryRepository;
import com.localpaperanalyzer.infrastructure.persistence.ChatHistoryRepository;
import com.localpaperanalyzer.infrastructure.persistence.CitationRepository;
import com.localpaperanalyzer.infrastructure.persistence.ExportHistoryRepository;
import com.localpaperanalyzer.infrastructure.persistence.FavoritePaperRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperChunkRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperMetadataRepository;
import com.localpaperanalyzer.infrastructure.persistence.PaperRepository;
import com.localpaperanalyzer.infrastructure.persistence.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PaperRepository paperRepository;
    private final FavoritePaperRepository favoritePaperRepository;
    private final AnalysisHistoryRepository analysisHistoryRepository;
    private final ChatHistoryRepository chatHistoryRepository;
    private final CitationRepository citationRepository;
    private final ExportHistoryRepository exportHistoryRepository;
    private final AiUsageStatisticRepository aiUsageStatisticRepository;
    private final PaperMetadataRepository paperMetadataRepository;
    private final PaperChunkRepository paperChunkRepository;

    @Transactional(readOnly = true)
    public Map<String, Long> statistics() {
        return Map.of(
            "totalUsers", userRepository.count(),
            "totalPapers", paperRepository.count(),
            "activeUsers", userRepository.countByEnabledTrueAndAccountNonLockedTrue(),
            "blockedUsers", userRepository.countByEnabledFalseOrAccountNonLockedFalse()
        );
    }

    @Transactional(readOnly = true)
    public AdminOverviewResponse overview() {
        List<AdminUserResponse> latestUsers = userRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 20))
            .stream()
            .map(this::userResponse)
            .toList();

        List<DailyUserActivityResponse> dailyActivity = userRepository.countDailyUserActivity()
            .stream()
            .map(row -> new DailyUserActivityResponse(row.getDay().toLocalDate(), row.getUsers()))
            .toList();

        return new AdminOverviewResponse(
            userRepository.count(),
            paperRepository.count(),
            userRepository.countByEnabledTrueAndAccountNonLockedTrue(),
            userRepository.countByEnabledFalseOrAccountNonLockedFalse(),
            latestUsers,
            dailyActivity
        );
    }

    @Transactional
    public AdminUserResponse blockUser(Long adminUserId, Long userId) {
        User user = managedUser(adminUserId, userId);
        user.setAccountNonLocked(false);
        user.setEnabled(false);
        return userResponse(user);
    }

    @Transactional
    public AdminUserResponse unblockUser(Long adminUserId, Long userId) {
        User user = managedUser(adminUserId, userId);
        user.setAccountNonLocked(true);
        user.setEnabled(true);
        return userResponse(user);
    }

    @Transactional
    public void deleteUser(Long adminUserId, Long userId) {
        User user = managedUser(adminUserId, userId);
        favoritePaperRepository.deleteByUserId(userId);
        analysisHistoryRepository.deleteByUserId(userId);
        chatHistoryRepository.deleteByUserId(userId);
        citationRepository.deleteByUserId(userId);
        exportHistoryRepository.deleteByUserId(userId);
        aiUsageStatisticRepository.deleteByUserId(userId);
        paperMetadataRepository.deleteByPaperUserId(userId);
        paperChunkRepository.deleteByPaperUserId(userId);
        paperRepository.deleteByUserId(userId);
        user.getRoles().clear();
        userRepository.delete(user);
    }

    private User managedUser(Long adminUserId, Long userId) {
        if (adminUserId.equals(userId)) {
            throw new AccessDeniedException("Admins cannot manage their own account from this panel");
        }
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private AdminUserResponse userResponse(User user) {
        Set<String> roles = user.getRoles().stream()
            .map(Role::getName)
            .collect(Collectors.toUnmodifiableSet());
        return new AdminUserResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            roles,
            paperRepository.countByUserId(user.getId()),
            user.isEnabled(),
            user.isAccountNonLocked(),
            user.getLastLoginAt(),
            user.getCreatedAt()
        );
    }
}
