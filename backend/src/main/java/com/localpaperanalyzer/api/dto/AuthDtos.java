package com.localpaperanalyzer.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Set;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
        @NotBlank @Size(max = 150) String fullName,
        @NotBlank @Email @Size(max = 180) String email,
        @NotBlank @Size(min = 8, max = 100) String password,
        @Size(max = 30) String phone
    ) {
    }

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {
    }

    public record ForgotPasswordRequest(
        @NotBlank @Email String email
    ) {
    }

    public record ForgotPasswordResponse(
        String message,
        String resetToken
    ) {
    }

    public record ResetPasswordRequest(
        @NotBlank String resetToken,
        @NotBlank @Size(min = 8, max = 100) String newPassword
    ) {
    }

    public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserProfileResponse user
    ) {
    }

    public record UserProfileResponse(
        Long id,
        String fullName,
        String email,
        Set<String> roles,
        Instant createdAt
    ) {
    }
}
