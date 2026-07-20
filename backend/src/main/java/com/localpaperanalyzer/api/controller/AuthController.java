package com.localpaperanalyzer.api.controller;

import com.localpaperanalyzer.api.dto.AuthDtos.AuthResponse;
import com.localpaperanalyzer.api.dto.AuthDtos.ForgotPasswordRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.ForgotPasswordResponse;
import com.localpaperanalyzer.api.dto.AuthDtos.LoginRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.RegisterRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.ResetPasswordRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.UserProfileResponse;
import com.localpaperanalyzer.api.dto.CommonDtos.MessageResponse;
import com.localpaperanalyzer.application.service.AuthService;
import com.localpaperanalyzer.infrastructure.security.CurrentUser;
import com.localpaperanalyzer.infrastructure.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/profile")
    public UserProfileResponse profile(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.profile(CurrentUser.from(principal.user()));
    }

    @PostMapping("/forgot-password")
    public ForgotPasswordResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return authService.forgotPassword(request);
    }

    @PostMapping("/reset-password")
    public MessageResponse resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return authService.resetPassword(request);
    }
}
