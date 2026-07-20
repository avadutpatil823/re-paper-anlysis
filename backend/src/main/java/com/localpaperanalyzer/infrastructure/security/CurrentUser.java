package com.localpaperanalyzer.infrastructure.security;

import com.localpaperanalyzer.domain.entity.User;

import java.util.Set;

public record CurrentUser(
    Long id,
    String email,
    String fullName,
    Set<String> roles
) {
    public static CurrentUser from(User user) {
        Set<String> roleNames = user.getRoles().stream()
            .map(role -> role.getName())
            .collect(java.util.stream.Collectors.toUnmodifiableSet());
        return new CurrentUser(user.getId(), user.getEmail(), user.getFullName(), roleNames);
    }
}

