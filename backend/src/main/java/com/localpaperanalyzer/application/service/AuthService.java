package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.api.dto.AuthDtos.AuthResponse;
import com.localpaperanalyzer.api.dto.AuthDtos.ForgotPasswordRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.ForgotPasswordResponse;
import com.localpaperanalyzer.api.dto.AuthDtos.LoginRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.RegisterRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.ResetPasswordRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.UserProfileResponse;
import com.localpaperanalyzer.api.dto.CommonDtos.MessageResponse;
import com.localpaperanalyzer.domain.entity.Role;
import com.localpaperanalyzer.domain.entity.User;
import com.localpaperanalyzer.domain.exception.DuplicateResourceException;
import com.localpaperanalyzer.domain.exception.ResourceNotFoundException;
import com.localpaperanalyzer.infrastructure.persistence.RoleRepository;
import com.localpaperanalyzer.infrastructure.persistence.UserRepository;
import com.localpaperanalyzer.infrastructure.security.CurrentUser;
import com.localpaperanalyzer.infrastructure.security.JwtService;
import com.localpaperanalyzer.infrastructure.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String ROLE_USER = "ROLE_USER";

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Email is already registered");
        }

        Role userRole = roleRepository.findByName(ROLE_USER)
            .orElseThrow(() -> new ResourceNotFoundException("ROLE_USER is missing. Run seed SQL first."));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        if (request.phone() != null && !request.phone().isBlank()) {
            user.setPhoneNumber(request.phone().trim());
        }
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.getRoles().add(userRole);

        User saved = userRepository.save(user);
        UserPrincipal principal = new UserPrincipal(saved);
        return authResponse(principal);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setLastLoginAt(Instant.now());
        return authResponse(new UserPrincipal(user));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse profile(CurrentUser currentUser) {
        User user = userRepository.findById(currentUser.id())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return profileResponse(user);
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase();
        return userRepository.findByEmail(email)
            .map(user -> {
                String token = UUID.randomUUID().toString();
                user.setPasswordResetToken(token);
                user.setPasswordResetExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
                return new ForgotPasswordResponse("Password reset token generated for local development", token);
            })
            .orElseGet(() -> new ForgotPasswordResponse("If the email exists, a reset token was generated", null));
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByPasswordResetToken(request.resetToken())
            .orElseThrow(() -> new ResourceNotFoundException("Invalid password reset token"));

        if (user.getPasswordResetExpiresAt() == null || user.getPasswordResetExpiresAt().isBefore(Instant.now())) {
            throw new ResourceNotFoundException("Password reset token has expired");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setPasswordResetToken(null);
        user.setPasswordResetExpiresAt(null);
        return new MessageResponse("Password reset successfully");
    }

    private AuthResponse authResponse(UserPrincipal principal) {
        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, "Bearer", 86_400_000, profileResponse(principal.user()));
    }

    private UserProfileResponse profileResponse(User user) {
        Set<String> roles = user.getRoles().stream()
            .map(Role::getName)
            .collect(Collectors.toUnmodifiableSet());
        return new UserProfileResponse(user.getId(), user.getFullName(), user.getEmail(), roles, user.getCreatedAt());
    }
}
