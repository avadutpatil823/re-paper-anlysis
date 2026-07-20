package com.localpaperanalyzer.application.service;

import com.localpaperanalyzer.api.dto.AuthDtos.LoginRequest;
import com.localpaperanalyzer.api.dto.AuthDtos.RegisterRequest;
import com.localpaperanalyzer.domain.entity.Role;
import com.localpaperanalyzer.domain.entity.User;
import com.localpaperanalyzer.domain.exception.DuplicateResourceException;
import com.localpaperanalyzer.infrastructure.persistence.RoleRepository;
import com.localpaperanalyzer.infrastructure.persistence.UserRepository;
import com.localpaperanalyzer.infrastructure.security.JwtService;
import com.localpaperanalyzer.infrastructure.security.UserPrincipal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerCreatesUserWithNormalizedEmailAndUserRole() {
        Role role = new Role();
        role.setName("ROLE_USER");
        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(roleRepository.findByName("ROLE_USER")).thenReturn(Optional.of(role));
        when(passwordEncoder.encode("password123")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(10L);
            return user;
        });
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("jwt-token");

        var response = authService.register(new RegisterRequest(" Test User ", " TEST@Example.COM ", "password123", "1234567890"));

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertThat(saved.getFullName()).isEqualTo("Test User");
        assertThat(saved.getEmail()).isEqualTo("test@example.com");
        assertThat(saved.getPasswordHash()).isEqualTo("encoded");
        assertThat(saved.getRoles()).extracting(Role::getName).containsExactly("ROLE_USER");
        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.user().email()).isEqualTo("test@example.com");
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmail("test@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(new RegisterRequest("Test", "test@example.com", "password123", null)))
            .isInstanceOf(DuplicateResourceException.class)
            .hasMessageContaining("already registered");
    }

    @Test
    void loginAuthenticatesAndReturnsJwt() {
        User user = new User();
        user.setId(7L);
        user.setFullName("Test User");
        user.setEmail("test@example.com");
        user.setPasswordHash("encoded");
        Role role = new Role();
        role.setName("ROLE_USER");
        user.getRoles().add(role);

        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("jwt-token");

        var response = authService.login(new LoginRequest(" TEST@example.com ", "password123"));

        verify(authenticationManager).authenticate(any());
        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(user.getLastLoginAt()).isNotNull();
        assertThat(response.user().roles()).containsExactly("ROLE_USER");
    }
}

