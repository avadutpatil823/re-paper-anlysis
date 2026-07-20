package com.localpaperanalyzer.api.controller;

import com.localpaperanalyzer.api.dto.AdminDtos.AdminOverviewResponse;
import com.localpaperanalyzer.api.dto.AdminDtos.AdminUserResponse;
import com.localpaperanalyzer.api.dto.CommonDtos.MessageResponse;
import com.localpaperanalyzer.application.service.AdminService;
import com.localpaperanalyzer.infrastructure.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/statistics")
    public Map<String, Long> statistics() {
        return adminService.statistics();
    }

    @GetMapping("/overview")
    public AdminOverviewResponse overview() {
        return adminService.overview();
    }

    @PostMapping("/users/{userId}/block")
    public AdminUserResponse blockUser(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long userId) {
        return adminService.blockUser(principal.id(), userId);
    }

    @PostMapping("/users/{userId}/unblock")
    public AdminUserResponse unblockUser(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long userId) {
        return adminService.unblockUser(principal.id(), userId);
    }

    @DeleteMapping("/users/{userId}")
    public MessageResponse deleteUser(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long userId) {
        adminService.deleteUser(principal.id(), userId);
        return new MessageResponse("User deleted");
    }
}
